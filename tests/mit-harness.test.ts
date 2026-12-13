/**
 * TEST mit-harness (CR-GC-1142) — `mitHarness`, der eine Weg, auf dem ein Verb der CLI den Store benutzt.
 *
 * Ein echtes Temp-Repo mit committetem Snapshot, echter Disk-Kuzu über `createHarness`. Geprüft wird am
 * Store selbst: Nach dem Lauf lässt er sich neu öffnen, auch wenn die Arbeit des Verbs einen Fehler warf.
 * Ein nicht geschlossener Store hält `owner.lock`, und das zweite Öffnen scheitert.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mitHarness, MitHarnessAnfrageSchema } from '../src/surface/mit-harness.js';

const SNAPSHOT = {
  elements: [
    { id: 'SYS-paketstation', type: 'SYS', name: 'Paketstation', description: 'Empfänger holen Pakete ohne Personal ab.' },
    { id: 'UC-abholen', type: 'UC', name: 'Paket abholen', description: 'Der Empfänger holt sein Paket mit einem Code ab.' },
  ],
  traces: [{ source: 'SYS-paketstation', target: 'UC-abholen', type: 'compose' }],
};

/** Zahl der Knoten, die ein neuer Lauf im Store vorfindet. Scheitert, wenn der Store noch belegt ist. */
async function zaehle(repoRoot: string): Promise<number> {
  let anzahl = -1;
  await mitHarness({
    repoRoot,
    fn: async (harness) => {
      anzahl = harness.getGraph().nodes.length;
    },
  });
  return anzahl;
}

describe('mitHarness (CR-GC-1142)', () => {
  let repo: string;

  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'graphcode-mit-harness-'));
    writeFileSync(join(repo, 'package.json'), JSON.stringify({ name: 'paketstation' }));
    mkdirSync(join(repo, 'docs', 'graph'), { recursive: true });
    writeFileSync(join(repo, 'docs', 'graph', 'paketstation.graph.json'), JSON.stringify(SNAPSHOT, null, 1));
  });

  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it('füllt einen leeren Store aus dem Snapshot und reicht der Arbeit den geöffneten Harness', async () => {
    let ids: string[] = [];
    await mitHarness({
      repoRoot: repo,
      fn: async (harness) => {
        ids = harness.getGraph().nodes.map((n) => n.uid).sort();
      },
    });
    expect(ids).toEqual(['SYS-paketstation', 'UC-abholen']);
  });

  it('schließt den Store nach dem Lauf: ein zweiter Lauf öffnet ihn neu und liest denselben Stand von der Platte', async () => {
    await mitHarness({ repoRoot: repo, fn: async () => undefined });
    expect(existsSync(join(repo, '.graphcode'))).toBe(true);
    const anzahl = await zaehle(repo);
    expect(anzahl).toBe(2);
  });

  it('schließt den Store auch, wenn die Arbeit einen Fehler wirft, und reicht den Fehler durch', async () => {
    await expect(
      mitHarness({
        repoRoot: repo,
        fn: async () => {
          throw new Error('Arbeit des Verbs scheitert');
        },
      }),
    ).rejects.toThrow('Arbeit des Verbs scheitert');
    const anzahl = await zaehle(repo);
    expect(anzahl).toBe(2);
  });

  it('Positivkontrolle: solange die Arbeit läuft, ist der Store belegt und ein zweites Öffnen scheitert', async () => {
    await mitHarness({
      repoRoot: repo,
      fn: async () => {
        await expect(mitHarness({ repoRoot: repo, fn: async () => undefined })).rejects.toThrow();
      },
    });
  });

  it('ein Repo ohne Snapshot ergibt den leeren Stand, keinen Fehler', async () => {
    rmSync(join(repo, 'docs'), { recursive: true, force: true });
    const anzahl = await zaehle(repo);
    expect(anzahl).toBe(0);
  });

  it('Vertrag MitHarnessAnfrageSchema (SCHEMA-mit-harness-anfrage): lehnt fehlendes Repo, fehlende Arbeit und fremde Felder ab', async () => {
    const fn = async (): Promise<void> => undefined;
    expect(MitHarnessAnfrageSchema.safeParse({ repoRoot: repo, fn }).success).toBe(true);
    expect(MitHarnessAnfrageSchema.safeParse({ repoRoot: '', fn }).success).toBe(false);
    expect(MitHarnessAnfrageSchema.safeParse({ repoRoot: repo }).success).toBe(false);
    expect(MitHarnessAnfrageSchema.safeParse({ repoRoot: repo, fn: 'kein Aufruf' }).success).toBe(false);
    expect(MitHarnessAnfrageSchema.safeParse({ repoRoot: repo, fn, fremd: 1 }).success).toBe(false);
    await expect(mitHarness({ repoRoot: '', fn })).rejects.toThrow();
  });
});
