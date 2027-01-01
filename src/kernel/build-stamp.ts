/**
 * build-stamp.ts — womit der laufende Prozess gebootet hat (CR-GC-620).
 *
 * `paketStand()` nennt die Paketnummer. Die identifiziert ein RELEASE, keinen Build:
 * `npm run build` macht `rm -rf dist && tsc` und lässt die Nummer stehen, und ein
 * `npm install` tauscht `@sigloch/contracts` unter derselben graphcode-Version aus. Ein
 * Prozess lebt aber mit dem Code weiter, mit dem er gestartet ist — beides ist für ihn
 * unsichtbar, und `status` meldete deshalb `Version OK` über einem Host, dessen geladene
 * Dateien seit elf Stunden gelöscht waren (gemessen 2026-09-23, pid 2422).
 *
 * Deshalb hier die zwei Grössen, die sich ÄNDERN, wenn sich der Build ändert, und die ein
 * anderer Prozess ohne Rückfrage beim Host nachschlagen kann: die neueste Änderung unter dem
 * Code-Wurzelverzeichnis und die installierte contracts-Version. Ein Zeitstempel ist keine
 * Prüfsumme — er beweist nicht, dass der Inhalt ein anderer ist. Er beantwortet aber genau die
 * gestellte Frage („ist seit meinem Boot gebaut worden?"), und zwar ohne 60 Dateien zu lesen.
 *
 * @author andreas@siglochconsulting
 */
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod/v4';
import { paketStand } from './package-version.js';

/** SCHEMA-boot-stempel: was ein Prozess über seinen eigenen Build weiss. */
export const BootStempelSchema = z.object({
  /** Das Verzeichnis, aus dem der laufende Code geladen wurde (`…/dist`, im Dev-Baum `…/src`). */
  codeRoot: z.string().min(1),
  /** Neueste `mtimeMs` darunter. `0` heisst: nicht lesbar — dann wird nicht geurteilt. */
  codeMtimeMs: z.number(),
  /** Die installierte `@sigloch/contracts`-Version, oder `undefined`, wenn sie nicht auffindbar ist. */
  contracts: z.string().optional(),
});
export type BuildStamp = z.infer<typeof BootStempelSchema>;

/**
 * Die Code-Wurzel des laufenden Prozesses: das Kind der Paketwurzel `wurzel`, auf dessen Pfad diese
 * Datei liegt — `dist` im veröffentlichten Paket, `src` im Dev-Baum. Nicht fest verdrahtet,
 * aus demselben Grund wie in `paketStand()`: eine gezählte Ebene bricht beim nächsten
 * Verzeichnis-Umbau stumm.
 */
export function codeRootDir(wurzel: string): string {
  let dir = dirname(fileURLToPath(import.meta.url));
  while (dirname(dir) !== wurzel) {
    const eltern = dirname(dir);
    if (eltern === dir) return dir; // Paketwurzel nicht auf dem Pfad — nimm, was da ist
    dir = eltern;
  }
  return dir;
}

/** Die Anfrage an `neuesteAenderung`: das Verzeichnis, unter dem gesucht wird (CR-GC-1179). */
export const NeuesteAenderungAnfrageSchema = z.string();
export type NeuesteAenderungAnfrage = z.infer<typeof NeuesteAenderungAnfrageSchema>;

/** Die Antwort von `neuesteAenderung`: die neueste `mtimeMs` darunter; `0` ist kein Messwert, sondern „nicht lesbar" (CR-GC-1179). */
export const NeuesteAenderungAntwortSchema = z.number().nonnegative();
export type NeuesteAenderungAntwort = z.infer<typeof NeuesteAenderungAntwortSchema>;

/**
 * Die neueste Änderung unter `root`, rekursiv. Rein: Pfad rein, Zahl raus.
 *
 * `0` für ein nicht lesbares Verzeichnis — und `0` ist kein Messwert, sondern die Abwesenheit
 * eines Messwerts. Der Aufrufer muss daraus „nicht beurteilbar" machen, nie „unverändert":
 * ein Vergleich gegen 0 meldete sonst jedem Host Drift, dessen Verzeichnis gerade nicht
 * lesbar ist.
 */
export function neuesteAenderung(root: NeuesteAenderungAnfrage): NeuesteAenderungAntwort {
  let neueste = 0;
  const gehe = (dir: string): void => {
    let eintraege;
    try {
      eintraege = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of eintraege) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        gehe(p);
        continue;
      }
      try {
        neueste = Math.max(neueste, statSync(p).mtimeMs);
      } catch {
        /* zwischen readdir und stat verschwunden */
      }
    }
  };
  gehe(root);
  return neueste;
}

/** Die Anfrage an `installierteContracts`: die Paketwurzel, neben deren `node_modules` gelesen wird; ohne Angabe die des laufenden Prozesses (CR-GC-1179). */
export const InstallierteContractsAnfrageSchema = z.string().optional();
export type InstallierteContractsAnfrage = z.infer<typeof InstallierteContractsAnfrageSchema>;

/** Die Antwort von `installierteContracts`: die Versionsnummer, ohne Angabe keine (nicht installiert, nicht lesbar, keine Nummer) (CR-GC-1179). */
export const InstallierteContractsAntwortSchema = z.string().min(1).optional();
export type InstallierteContractsAntwort = z.infer<typeof InstallierteContractsAntwortSchema>;

/**
 * Die installierte `@sigloch/contracts`-Version — die, die ein Boot JETZT laden würde.
 *
 * Über `node_modules` neben der Paketwurzel gelesen, nicht über einen Import: ein Import gäbe
 * die Version des SCHON GELADENEN Moduls zurück, und genau deren Vergleich mit der Platte ist
 * die Frage.
 */
export function installierteContracts(paketWurzel: InstallierteContractsAnfrage = paketStand().wurzel): InstallierteContractsAntwort {
  const pfad = join(paketWurzel, 'node_modules', '@sigloch', 'contracts', 'package.json');
  if (!existsSync(pfad)) return undefined;
  try {
    const v = (JSON.parse(readFileSync(pfad, 'utf8')) as { version?: unknown }).version;
    return typeof v === 'string' && v.length > 0 ? v : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Der Stempel des laufenden Prozesses, genommen beim LADEN dieses Moduls (CR-GC-1041).
 *
 * Nicht beim Übernehmen des Locks: ein Proxy, der Stunden nach seinem Start zum Host
 * befördert wird, führt den Code vom Start aus, nicht den von der Platte. Gemessen 2026-09-24:
 * pid 71029 (Start 18:22) trug nach der Beförderung um 19:28 den Plattenstand von 19:03 im
 * Lock, `status` meldete `Version OK`. Das Modul wird beim Start des Prozesses geladen
 * (statische Importkette von `cli.ts`), der Stempel gehört also zum Code, den er ausführt.
 */
const BOOT: BuildStamp = (() => {
  const codeRoot = codeRootDir(paketStand().wurzel);
  return { codeRoot, codeMtimeMs: neuesteAenderung(codeRoot), contracts: installierteContracts() };
})();

/** Der Build-Stand, mit dem dieser Prozess gestartet ist — beim Laden des Moduls genommen. */
export function bootStempel(): BuildStamp {
  BootStempelSchema.parse(BOOT);
  return BOOT;
}
