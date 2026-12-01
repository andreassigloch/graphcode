/**
 * TEST-store-zwei-schreiber — zwei Prozesse, ein Kuzu-Store (CR-GC-1042).
 *
 * Der Befund: Kanten fehlten im Live-Graph, ohne dass ein auditierter Zug sie gelöscht hatte.
 * Die Hypothese: Ein Host, der seinen owner.lock verlor, schrieb weiter, während ein zweiter den Lock
 * hielt. Kuzu verweigert den zweiten Schreiber nicht (`harness.initialize` im zweiten Prozess
 * gelingt), also schützt allein der Lock.
 *
 * Echte Prozesse (`tests/helpers/schreiber-prozess.mjs` über `dist/`), echter Store im Wegwerf-Repo.
 * Ablauf: A hält den Lock und schreibt. Der Puls von A bleibt aus (die Lock-Datei wird 200 s alt, das
 * Alter, ab dem `StoreLock` einen Lock als frei ansieht). B übernimmt den Lock und schreibt. Dann
 * schreibt A noch einmal — A weiß noch nicht, dass der Lock weg ist (der nächste Puls kommt erst in
 * bis zu 30 s).
 *
 * Erwartung: Der Schreibzug von A wird abgewiesen, und alles, was der Store danach hält, ist das, was ein
 * Schreibzug als angenommen gemeldet hat.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, afterEach } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { createInterface } from 'node:readline';
import { mkdtempSync, rmSync, utimesSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHarness } from '../src/surface/create-harness.js';

const worker = join(__dirname, 'helpers', 'schreiber-prozess.mjs');

interface Schreiber {
  proc: ChildProcess;
  /** Schickt einen Auftrag und wartet auf die nächste Antwortzeile mit `ok`. */
  auftrag(zeile: string): Promise<{ ok: boolean; fehler?: string }>;
  ereignisse: string[];
  ende(): Promise<void>;
}

function starte(repo: string, tag: string): Promise<Schreiber> {
  const proc = spawn(process.execPath, [worker, repo, tag], { stdio: ['pipe', 'pipe', 'pipe'] });
  const ereignisse: string[] = [];
  const wartende: Array<(o: { ok: boolean; fehler?: string }) => void> = [];
  let bereit!: () => void;
  const istBereit = new Promise<void>((r) => (bereit = r));
  let stderr = '';
  proc.stderr!.on('data', (d) => (stderr += String(d)));
  createInterface({ input: proc.stdout! }).on('line', (l) => {
    const o = JSON.parse(l);
    if (o.ereignis === 'bereit') bereit();
    else if (o.ereignis) ereignisse.push(o.ereignis);
    else wartende.shift()?.(o);
  });
  const s: Schreiber = {
    proc,
    ereignisse,
    auftrag: (zeile) =>
      new Promise((res) => {
        wartende.push(res);
        proc.stdin!.write(`${zeile}\n`);
      }),
    ende: async () => {
      if (proc.exitCode !== null) return;
      const zu = new Promise<void>((r) => proc.once('exit', () => r()));
      proc.stdin!.write('ende\n');
      await zu;
    },
  };
  return Promise.race([
    istBereit.then(() => s),
    new Promise<Schreiber>((_, rej) => proc.once('exit', () => rej(new Error(`Prozess ${tag} endete vor dem Start: ${stderr}`)))),
  ]);
}

describe('TEST-store-zwei-schreiber', () => {
  let repo = '';
  const prozesse: ChildProcess[] = [];

  afterEach(() => {
    for (const p of prozesse) if (p.exitCode === null) p.kill('SIGKILL');
    prozesse.length = 0;
    if (repo) rmSync(repo, { recursive: true, force: true });
  });

  it('ein Host, dessen Lock ein anderer übernommen hat, schreibt nicht mehr; der Store hält jede gemeldete Kante', async () => {
    repo = mkdtempSync(join(tmpdir(), 'gc-zwei-schreiber-'));
    mkdirSync(join(repo, '.graphcode'), { recursive: true });

    const a = await starte(repo, 'A');
    prozesse.push(a.proc);
    expect((await a.auftrag('hub')).ok).toBe(true);
    expect((await a.auftrag('schreibe 5')).ok).toBe(true);

    // A bleibt ohne Puls: die Lock-Datei ist 200 s alt, StoreLock gilt sie ab 90 s als frei.
    const alt = new Date(Date.now() - 200_000);
    utimesSync(join(repo, '.graphcode', 'owner.lock'), alt, alt);

    const b = await starte(repo, 'B');
    prozesse.push(b.proc);
    expect((await b.auftrag('schreibe 5')).ok).toBe(true);

    // A weiß vom Verlust noch nichts (nächster Puls in bis zu 30 s) und schreibt.
    const nachVerlust = await a.auftrag('schreibe 5');

    await a.ende();
    await b.ende();

    const harness = await createHarness({
      repoRoot: repo,
      scope: { workspaceId: 'w', systemId: 'sys' },
      consumerType: 'system',
      preCommitTimeout: 5000,
    });
    await harness.initialize();
    const kanten = harness.getGraph().edges.filter((e) => e.sourceId === 'MOD-hub');
    const von = (tag: string) => kanten.filter((e) => e.targetId.startsWith(`MOD-${tag}-`)).length;
    await harness.close();

    // Jede als angenommen gemeldete Kante steht im Store: 5 (A vorher) + 5 (B) + 5 (A nachher, falls gemeldet).
    const gemeldet = 10 + (nachVerlust.ok ? 5 : 0);
    expect(kanten.length, 'gemeldet angenommen, im Store vorhanden').toBe(gemeldet);
    // Und A schreibt nach dem Verlust des Locks nicht mehr.
    expect(nachVerlust.ok, `Schreibzug von A ohne Lock: ${JSON.stringify(nachVerlust)}`).toBe(false);
    expect({ A: von('A'), B: von('B') }).toEqual({ A: 5, B: 5 });
  }, 60_000);
});
