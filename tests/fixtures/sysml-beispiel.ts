/**
 * Beispielgraph fuer die SysML-Verben (CR-GC-1084): die Paketstation aus dem render-Test, dazu ein CR,
 * den der Export als Prozess nicht schreibt. `weight` als Zahl, wie der Trace-Vertrag in contracts es verlangt.
 *
 * @author andreas@siglochconsulting
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ExportEingang } from '@sigloch/sysml';

export const BEISPIEL: ExportEingang = {
  elements: [
    { id: 'SYS-paketstation', type: 'SYS', name: 'Paketstation', description: 'Empfänger holen Pakete ohne Personal ab.' },
    { id: 'ACTOR-empfaenger', type: 'ACTOR', name: 'Empfänger', description: 'holt ein Paket ab' },
    { id: 'UC-abholen', type: 'UC', name: 'Paket abholen', description: 'Der Empfänger holt sein Paket mit einem Code ab.' },
    { id: 'FCHAIN-abholung', type: 'FCHAIN', name: 'Abholung', description: 'Code eingeben, prüfen, Fach öffnen.' },
    { id: 'FUNC-code-pruefen', type: 'FUNC', name: 'Code prüfen', description: 'prüft den Abholcode' },
    { id: 'FLOW-abholcode', type: 'FLOW', name: 'Abholcode', description: '6 Ziffern' },
    { id: 'SCHEMA-abholcode', type: 'SCHEMA', name: 'Abholcode', description: 'sechs Ziffern als Text' },
    { id: 'REQ-antwort', type: 'REQ', name: 'Antwort auf jeden Code', description: 'Wenn ein Code eingeht, dann antwortet die Prüfung mit gültig oder ungültig.', kinds: ['functional'] },
    { id: 'TEST-antwort', type: 'TEST', name: 'Antwort auf gültigen Code', description: 'prüft die Antwort auf einen gültigen Code' },
    { id: 'CR-PS-001', type: 'CR', name: 'Abholung bauen', description: 'baut die Abholung' },
  ],
  traces: [
    { source: 'SYS-paketstation', target: 'UC-abholen', type: 'compose', weight: 1 },
    { source: 'UC-abholen', target: 'FCHAIN-abholung', type: 'compose', weight: 1 },
    { source: 'UC-abholen', target: 'REQ-antwort', type: 'compose', weight: 1 },
    { source: 'FCHAIN-abholung', target: 'FUNC-code-pruefen', type: 'compose', weight: 1 },
    { source: 'ACTOR-empfaenger', target: 'FLOW-abholcode', type: 'io', weight: 1 },
    { source: 'FLOW-abholcode', target: 'FUNC-code-pruefen', type: 'io', weight: 1 },
    { source: 'FLOW-abholcode', target: 'SCHEMA-abholcode', type: 'relation', weight: 1 },
    { source: 'FUNC-code-pruefen', target: 'REQ-antwort', type: 'satisfy', weight: 1 },
    { source: 'TEST-antwort', target: 'REQ-antwort', type: 'verify', weight: 1 },
    { source: 'CR-PS-001', target: 'FUNC-code-pruefen', type: 'relation', weight: 1 },
  ],
};

/** Legt in `dir` ein Repo `paketstation` mit `graph` als committetem Snapshot an und gibt `dir` zurück. */
export function legeRepoAn(dir: string, graph: ExportEingang): string {
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'paketstation' }));
  mkdirSync(join(dir, 'docs', 'graph'), { recursive: true });
  writeFileSync(join(dir, 'docs', 'graph', 'paketstation.graph.json'), JSON.stringify(graph, null, 1));
  return dir;
}
