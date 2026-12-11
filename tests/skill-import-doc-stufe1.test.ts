/**
 * CR-GC-910 — der Skill `se:import-doc` ruft in Stufe 1 das Werkzeug `graph_import_doc_structure`
 * und führt kein Skript aus. TEST-import-doc-stufe1-werkzeug.
 *
 * Stufe 2 (Sidecar) bleibt bis zur Vergleichsmessung unverändert; ihr Skript ist hier erlaubt.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const skill = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se', 'import-doc.md'), 'utf8');

/** Der Abschnitt „## Stufe 1" bis „## Stufe 2". */
function stufe1Text(): string {
  const a = skill.indexOf('## Stufe 1');
  return skill.slice(a, skill.indexOf('## Stufe 2'));
}

describe('CR-GC-910: se:import-doc Stufe 1 ruft das Werkzeug, kein Skript', () => {
  it('Stufe 1 nennt graph_import_doc_structure und führt kein Skript aus', () => {
    const t = stufe1Text();
    expect(t).toContain('graph_import_doc_structure');
    expect(t).not.toMatch(/npx tsx|\.mts|import-doc-structure|handleMcpStructure|pdfToText/);
    expect(t).not.toMatch(/```ts/);
  });

  it('der Skill nennt kein Stufe-1-Skript mehr, Stufe 2 bleibt unverändert (Sidecar, offen bis zur Messung)', () => {
    expect(skill).not.toContain('import-doc-structure.mts');
    expect(skill).toContain('import-doc-run.mts');
  });

  it('Positivkontrolle: ein Skill mit dem alten Stufe-1-Skript fiele durch', () => {
    const alt = '## Stufe 1\nnpx tsx .graphcode/tmp/import-doc-structure.mts doc.md\n## Stufe 2';
    expect(alt.slice(0, alt.indexOf('## Stufe 2'))).toMatch(/npx tsx|import-doc-structure/);
  });
});
