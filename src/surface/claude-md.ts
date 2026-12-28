/**
 * claude-md.ts — der Absatz „Zusammenarbeit“ in der Projekt-CLAUDE.md (CR-GC-1158).
 *
 * Die Schnittstelle zum Auftraggeber (bok `docs/konzept/claude-md-schlank.md` §2, §5) steht in der einen Datei,
 * die jede Sitzung des Repos lädt. `init` und `update` (= `upgrade --refresh-only`) schreiben nur diesen Absatz,
 * zwischen Marken, und lassen den eigenen Text des Repos byte-gleich stehen. Kein `@GRAPHCODE.md`: der Import
 * lüde rund 95 Zeilen in jede Sitzung (Entscheidung des Autors 28.12.2026); ein Satz nennt die Datei.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GUARDRAILS_FILE } from './scaffold-templates.js';
import type { InstallResult } from './scaffold.js';

export const CLAUDE_MD_FILE = 'CLAUDE.md';
export const ZUSAMMENARBEIT_ANFANG = '<!-- graphcode:zusammenarbeit -->';
export const ZUSAMMENARBEIT_ENDE = '<!-- /graphcode:zusammenarbeit -->';

/** Der Absatz mit seinen Marken. Der Wortlaut ist vom Autor freigegeben (CR-GC-1158); er steht nur hier. */
export const ZUSAMMENARBEIT_BLOCK = [
  ZUSAMMENARBEIT_ANFANG,
  '# Zusammenarbeit',
  'Ich definiere Use Cases. Alles andere verantwortest du.',
  '',
  'Zu mir kommst du nur in zwei Fällen:',
  '1. Ein neuer Use Case: Du formulierst ihn und wartest auf meine Freigabe.',
  '2. Eine Architekturentscheidung mit echtem Trade-off: Du legst mir zwei Optionen',
  '   mit Vor- und Nachteilen und deiner Empfehlung vor. Ich entscheide.',
  '',
  'Alles darunter entscheidest du selbst und hältst es im Modell fest.',
  'Wir sprechen über Use Cases, Optionen und Modell, nicht über Code. Den Stand berichtest du',
  'als Use Cases, Anforderungen und Module aus dem Modell, nicht als Dateien.',
  'Was sonst meine Freigabe braucht (Veröffentlichen, Regeltext, kostenpflichtiger Lauf), steht in',
  'der Tabelle „Wer stellt ab, wer gibt frei“ in `bok/docs/governance/ITEM-UND-CR.md`.',
  '',
  `Den Einstieg in den Graphen und die se-Skills trägt \`${GUARDRAILS_FILE}\`; sie wird nicht dauerhaft geladen, lies sie beim ersten Werkzeugaufruf.`,
  ZUSAMMENARBEIT_ENDE,
].join('\n');

/** Lage der Marken in `text`: beide da (Spanne), keine (undefined); eine allein ist ein Fehler. */
function markenSpanne(text: string, datei: string): { von: number; bis: number } | undefined {
  const von = text.indexOf(ZUSAMMENARBEIT_ANFANG);
  const ende = text.indexOf(ZUSAMMENARBEIT_ENDE);
  if (von < 0 && ende < 0) return undefined;
  if (von < 0 || ende < 0 || ende < von) {
    throw new Error(
      `${datei}: Marke des Absatzes „Zusammenarbeit“ unvollständig oder vertauscht ` +
        `(${ZUSAMMENARBEIT_ANFANG} … ${ZUSAMMENARBEIT_ENDE}). Die Datei bleibt unverändert; Marken von Hand ergänzen oder entfernen.`,
    );
  }
  return { von, bis: ende + ZUSAMMENARBEIT_ENDE.length };
}

/**
 * Legt CLAUDE.md an oder ergänzt den Absatz. Idempotent: steht er schon in dieser Fassung da, bleibt die Datei;
 * steht er in älterer Fassung da, wird nur er ersetzt; sonst hängt er hinten an, der übrige Text bleibt byte-gleich.
 */
export function claudeMdSichern(repoRoot: string, res: InstallResult): void {
  const abs = join(repoRoot, CLAUDE_MD_FILE);
  if (!existsSync(abs)) {
    writeFileSync(abs, `${ZUSAMMENARBEIT_BLOCK}\n`, 'utf8');
    res.created.push(CLAUDE_MD_FILE);
    return;
  }
  const text = readFileSync(abs, 'utf8');
  const spanne = markenSpanne(text, CLAUDE_MD_FILE);
  let neu: string;
  if (spanne) {
    neu = text.slice(0, spanne.von) + ZUSAMMENARBEIT_BLOCK + text.slice(spanne.bis);
  } else if (text.trim() === '') {
    neu = `${ZUSAMMENARBEIT_BLOCK}\n`;
  } else {
    neu = `${text}${text.endsWith('\n') ? '' : '\n'}\n${ZUSAMMENARBEIT_BLOCK}\n`;
  }
  if (neu === text) {
    res.preserved.push(CLAUDE_MD_FILE);
    return;
  }
  writeFileSync(abs, neu, 'utf8');
  res.updated.push(CLAUDE_MD_FILE);
}

/** `remove`: nimmt nur den Absatz heraus; eine Datei, die danach leer wäre, verschwindet. Ohne Marken bleibt sie. */
export function claudeMdEntfernen(repoRoot: string, res: InstallResult): void {
  const abs = join(repoRoot, CLAUDE_MD_FILE);
  if (!existsSync(abs)) return;
  const text = readFileSync(abs, 'utf8');
  const spanne = markenSpanne(text, CLAUDE_MD_FILE);
  if (!spanne) return;
  // Mit dem Absatz geht der Leerraum davor, den das Anhängen gesetzt hat; der eigene Text endet wie vorher.
  const davor = text.slice(0, spanne.von).replace(/\n*$/, '');
  const danach = text.slice(spanne.bis).replace(/^\n+/, '');
  const rest = davor === '' ? danach : danach === '' ? `${davor}\n` : `${davor}\n\n${danach}`;
  if (rest.trim() === '') {
    rmSync(abs, { force: true });
    res.removed.push(CLAUDE_MD_FILE);
    return;
  }
  writeFileSync(abs, rest, 'utf8');
  res.updated.push(CLAUDE_MD_FILE);
}
