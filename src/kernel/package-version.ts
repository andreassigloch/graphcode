/**
 * package-version.ts — die eine Stelle, die sagt, welcher Build gerade läuft (CR-GC-376).
 *
 * Zuvor lasen zwei Module dieselbe Zahl getrennt (`mcp-server.readPackageVersion`
 * für den MCP-Handshake, `scaffold-templates.packageVersion` für den Dep-Range).
 * Mit CR-GC-376 kommen zwei weitere Leser dazu (Lock-Stempel, Status-Zeile) — vier
 * Kopien derselben Frage sind der Anfang von genau dem Defekt, den dieser CR
 * beseitigt: eine angezeigte Version, die nicht die laufende ist.
 *
 * `readFileSync` statt `import pkg from '../../package.json'` mit Absicht: der
 * JSON-Import liegt außerhalb von `rootDir` und bricht `tsc` (CR-GC-270).
 *
 * Seit CR-GC-429 §4 liegt der Code in Modulverzeichnissen — die Paketwurzel wird
 * deshalb per Aufwärtssuche nach der nächsten `package.json` gefunden statt über
 * eine fest verdrahtete Ebenenzahl, die beim nächsten Verzeichnis-Umbau wieder
 * stumm bräche (genau so ist der §4-Umzug hier aufgefallen).
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod/v4';

/** Die Anfrage an `paketStand`: die Datei, von der die Suche aufwärts geht (CR-GC-1236). */
export const PaketStandAnfrageSchema = z.string().min(1);
export type PaketStandAnfrage = z.infer<typeof PaketStandAnfrageSchema>;

/** Paketwurzel und Version aus ihrer `package.json` (CR-GC-1236). */
export const PaketStandSchema = z.object({ wurzel: z.string().min(1), version: z.string().min(1) });
export type PaketStand = z.infer<typeof PaketStandSchema>;

/**
 * Wurzel und Version des Pakets, zu dem eine Datei gehört — ohne Angabe die des LAUFENDEN Codes:
 * das nächste Verzeichnis oberhalb, das eine `package.json` trägt. Hält im Dev-Baum
 * (`src/kernel/…`) wie im veröffentlichten Paket (`dist/kernel/…`), unabhängig von der Tiefe.
 */
export function paketStand(vonDatei: PaketStandAnfrage = fileURLToPath(import.meta.url)): PaketStand {
  let wurzel = dirname(vonDatei);
  while (!existsSync(join(wurzel, 'package.json'))) {
    const parent = dirname(wurzel);
    if (parent === wurzel) throw new Error('graphcode: no package.json above ' + vonDatei);
    wurzel = parent;
  }
  const pkgPath = join(wurzel, 'package.json');
  const { version } = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version?: unknown };
  const stand = PaketStandSchema.safeParse({ wurzel, version });
  if (!stand.success) throw new Error(`graphcode: package.json at ${pkgPath} has no usable "version"`);
  return stand.data;
}
