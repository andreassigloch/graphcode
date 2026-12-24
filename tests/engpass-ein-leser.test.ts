/**
 * TEST-engpass — ein benannter Engpass hat die Zahl Aufrufer, die er haben darf (CR-GC-634).
 *
 * BEFUND, gemessen am 2026-09-23: CR-GC-631 loeschte `GraphCodeCodec.decode()` und stellte 13
 * Teststellen auf einen Helfer um, der **selbst** `FORMAT_E_CODEC.parse` rief und die
 * Operationen **selbst** abbildete — ein zweiter Leser derselben Sprache, und zwar in den
 * Tests, also genau dort, wo das Auseinanderlaufen niemandem auffaellt.
 *
 * WARUM KEIN AEHNLICHKEITSMASS. Am selben Paar gemessen, mit den Routinen aus
 * `@sigloch/contracts/se` (dieselben, die ND-01/ND-02 fahren):
 *
 *   Name-Jaccard    `knotenAus` ↔ `formatEToCommands`   0,000
 *   Rumpf-Jaccard   16 Zeilen ↔ 183 Zeilen              0,164     (ND-Schwelle: 0,85)
 *
 * Ein zweiter Pfad ist dem ersten nie aehnlich: er ist kuerzer, anders benannt und kann
 * weniger. Aehnlichkeitsmasse finden Copy-Paste, nicht eine zweite Auslegung derselben
 * Sprache. Und ND haette hier ohnehin nichts sehen koennen — Testhilfen tragen keinen Knoten
 * (117 Dateien im Modell mit `testRefs`, davon 0 unter `tests/helpers/`).
 *
 * Was beide teilten, war der EINGANG. Also wird der Eingang gezaehlt, nicht der Rumpf.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();

/**
 * Die Engpaesse: Stellen, an denen eine Sprache oder ein Vertrag das Repo BETRITT, und die
 * Aufrufer, die sie haben duerfen. Eine Ratsche — die Liste darf schrumpfen, nicht wachsen.
 * Ein neuer Aufrufer ist keine Kleinigkeit, sondern eine zweite Auslegung.
 */
const ENGPAESSE: Array<{ name: string; muster: RegExp; erlaubt: string[]; warum: string; nurSrc?: boolean }> = [
  {
    name: 'Format-E lesen',
    muster: /FORMAT_E_CODEC\.parse\s*\(|\.inner\.parse\s*\(|new FormatECodec\([^)]*\)\.parse\s*\(|FormatEInputSchema\.(safeParse|parse)\s*\(|\bleseFormatE\s*\(/,
    erlaubt: ['src/kernel/format-e-commands.ts'],
    warum:
      'Format-E-Text wird an GENAU EINER Stelle zu Operationen — `formatEToCommands`, gefahren ' +
      'von graph_mutate UND bootstrap (CR-GC-630/631/632), ueber die Tuer der Familie ' +
      '(`FormatEInputSchema`, graph-api-core, CR-SM-359). Wer daneben selbst parst, legt die ' +
      'Sprache ein zweites Mal aus. Fuer src/ prueft das seit CR-GC-641 auch RC-09 am Modell; ' +
      'diese Ratsche deckt zusaetzlich tests/ ab.',
  },
  {
    name: 'Format-E-Codec bauen',
    muster: /new FormatECodec\s*\(/,
    erlaubt: [],
    warum:
      'Die eine SE-Instanz gehoert der Familie (`SE_FORMAT_E_CODEC`, graph-api-core, CR-SM-359). ' +
      'graphcode baut keinen Codec — eine eigene Instanz waere eine zweite Stelle, an der jemand ' +
      'einen anderen Deskriptor unterschiebt (CR-GC-631).',
  },
  // CR-GC-1173: Sichtung der Kandidaten (Werte mit mindestens zwei Importeuren), Urteil je Kandidat im CR.
  // `nurSrc`: Tests duerfen den Speicher zum Aufbau ihrer Lage selbst anfassen; gezaehlt wird src/.
  {
    name: 'Store oeffnen',
    muster: /new (KuzuAdapter|GraphCodeHarness)\s*\(/,
    erlaubt: ['src/surface/create-harness.ts'],
    nurSrc: true,
    warum:
      'Den einen Kuzu-Store des Repos oeffnet `createHarness` — mit Schloss, Config und Hooks. Wer daneben ' +
      'einen Adapter oder Harness baut, oeffnet denselben Speicher ein zweites Mal, an Schloss und Gate vorbei ' +
      '(REQ-single-kuzu-owner).',
  },
  {
    name: 'Lock-Owner lesen',
    muster: /LockOwner\.(safeParse|parse)\s*\(/,
    erlaubt: ['src/kernel/store-lock.ts'],
    nurSrc: true,
    warum:
      '`owner.lock` wird an GENAU EINER Stelle gelesen — `readLockOwner`. status.ts hatte eine eigene ' +
      '`typeof`-Pruefung; sie ist geloescht (CR-GC-420): ein Vertrag mit zwei Auslegungen ist ein Parallelpfad.',
  },
  {
    name: 'Lock-Datei-Pfad',
    muster: /join\([^)]*['"]owner\.lock['"]/,
    erlaubt: ['src/kernel/harness.ts', 'src/surface/status.ts', 'src/surface/upgrade.ts'],
    nurSrc: true,
    warum:
      'Der Pfad der Lock-Datei steht heute an drei Stellen (harness.ts baut ihn, status.ts und upgrade.ts ' +
      'bauen ihn nach). Das ist ein bestehender zweiter Weg (Item-Vorschlag im CR-GC-1173); die Liste darf nur ' +
      'schrumpfen.',
  },
  {
    name: 'Config lesen',
    muster: /stripJsonComments\s*\(/,
    erlaubt: ['src/kernel/config.ts', 'src/surface/config-nachziehen.ts', 'src/surface/wissensdatei.ts'],
    nurSrc: true,
    warum:
      '`graphcode.config.jsonc` liest `loadGraphcodeConfig` (config.ts). config-nachziehen.ts schreibt die Datei ' +
      'und prueft das Ergebnis; wissensdatei.ts liest `knowledgeFile` selbst — ein bestehender zweiter Weg ' +
      '(Item-Vorschlag im CR-GC-1173). Ein weiterer Leser legt die Config ein weiteres Mal aus.',
  },
  {
    name: 'Vitest-Bericht lesen',
    muster: /\btestResults\b/,
    erlaubt: ['src/projections/verification-report.ts', 'src/projections/test-schlupf.ts'],
    nurSrc: true,
    warum:
      'Der JSON-Bericht von vitest wird in `parseVitestJson` (verification-report.ts) gelesen, mit der Regel ' +
      '"unbekannter Status nie nach gruen". test-schlupf.ts liest ihn mit zwei eigenen Schemas ein zweites Mal — ' +
      'ein bestehender zweiter Weg (Item-Vorschlag im CR-GC-1173). Ein dritter Leser ist eine dritte Auslegung.',
  },
  {
    name: 'Drift-Marke EXPORT_PENDING',
    muster: /join\([^)]*EXPORT_PENDING_REL/,
    erlaubt: ['src/kernel/export-marker.ts'],
    nurSrc: true,
    warum:
      'Die Marke `.graphcode/EXPORT_PENDING` setzt, liest und loescht nur export-marker.ts; der pre-commit-Hook ' +
      'verlaesst sich auf ihre Form. Wer die Datei selbst oeffnet, legt sie ein zweites Mal aus.',
  },
  {
    name: 'Snapshot-Stempel',
    muster: /join\([^)]*SNAPSHOT_STAMP_REL/,
    erlaubt: ['src/kernel/snapshot-stamp.ts'],
    nurSrc: true,
    warum:
      'Den Stempel `.graphcode/snapshot.sha256` schreibt und liest nur snapshot-stamp.ts. Ein zweiter Zugriff ' +
      'stempelt oder prueft nach einer eigenen Regel, wann Store und Datei gleich sind.',
  },
  {
    name: 'Trajektorie-Datei',
    muster: /join\([^)]*TRAJECTORY_FILE/,
    erlaubt: ['src/projections/trajectory.ts', 'src/surface/scaffold.ts'],
    nurSrc: true,
    warum:
      '`trajectory.jsonl` schreibt und liest trajectory.ts; scaffold.ts raeumt nur den Altbestand (Legacy-Ordner) ' +
      'weg. Ein weiterer Zugriff laege neben dem Lernstrom.',
  },
  {
    name: 'Zielprofil-Datei',
    muster: /TARGET_PROFILE_REL|target-profile\.json/,
    erlaubt: ['src/loop/target-profile.ts'],
    nurSrc: true,
    warum:
      '`.graphcode/target-profile.json` liest und schreibt nur target-profile.ts (`loadTargetProfile`, ' +
      '`persistIntentAnchors`). Wer sie selbst parst, legt das Zielprofil ein zweites Mal aus.',
  },
];

/**
 * Kommentare raus, bevor gezaehlt wird — sonst misst der Test die Doku statt des Codes.
 * Gemessener Anlass: beim ERSTEN Lauf meldete er `tool-context.ts`, und der Treffer war ein
 * Kommentar, der die geloeschte Konstruktion beschreibt. (Dieselbe Lehre wie in
 * `spike-nd-known-answer`, privates Messarchiv.)
 */
const ohneKommentare = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');

/** Alle .ts unter src/ und tests/ — ohne dist, node_modules, Deklarationen. */
function quellen(): string[] {
  const treffer: string[] = [];
  const lauf = (dir: string): void => {
    for (const e of readdirSync(dir)) {
      const p = join(dir, e);
      if (statSync(p).isDirectory()) {
        if (e === 'node_modules' || e === 'dist') continue;
        lauf(p);
      } else if (e.endsWith('.ts') && !e.endsWith('.d.ts')) {
        treffer.push(relative(REPO, p));
      }
    }
  };
  lauf(join(REPO, 'src'));
  lauf(join(REPO, 'tests'));
  return treffer.sort();
}

describe('TEST-engpass: ein benannter Engpass hat einen Aufrufer (CR-GC-634)', () => {
  const dateien = quellen();

  it('findet ueberhaupt Quelldateien — sonst waere jede Zusicherung unten vacuous', () => {
    expect(dateien.length).toBeGreaterThan(100);
  });

  for (const engpass of ENGPAESSE) {
    it(`${engpass.name}: nur ${engpass.erlaubt.join(', ')}`, () => {
      const bereich = engpass.nurSrc ? dateien.filter((f) => f.startsWith('src/')) : dateien;
      const rufer = bereich.filter((f) => engpass.muster.test(ohneKommentare(readFileSync(join(REPO, f), 'utf8'))));

      // Die erlaubte Stelle MUSS rufen — sonst prueft der Test ein totes Muster.
      for (const erlaubt of engpass.erlaubt) {
        expect(rufer, `${erlaubt} ruft den Engpass nicht (mehr) — Muster veraltet?`).toContain(erlaubt);
      }

      const fremd = rufer.filter((f) => !engpass.erlaubt.includes(f));
      expect(
        fremd,
        `Zweiter Zugang zu "${engpass.name}": ${fremd.join(', ')}.\n  ${engpass.warum}\n` +
          '  Ruf die eine Stelle, statt daneben zu parsen — oder nimm die Datei hier auf und sag im CR warum.',
      ).toEqual([]);
    });
  }
});
