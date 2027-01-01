/**
 * Ein kleiner, gültiger Snapshot für Tests, deren Gegenstand der Store ist und nicht das Modell (CR-GC-1262).
 * Die Modellkopie zu laden kostet rund 5 s je Aufbau; ein beschädigter Store ist mit vier Elementen derselbe Fall.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const KLEINER_SNAPSHOT = {
  graphVersion: 7,
  elements: [
    { id: 'SYS-graphcode', type: 'SYS', name: 'graphcode', description: 'System unter Test' },
    { id: 'REQ-a', type: 'REQ', name: 'Anforderung a', description: 'Das System antwortet.' },
    { id: 'TEST-a', type: 'TEST', name: 'Test a', description: 'prüft REQ-a' },
    { id: 'MOD-a', type: 'MOD', name: 'Modul a', description: 'erfüllt REQ-a' },
  ],
  traces: [
    { source: 'SYS-graphcode', target: 'REQ-a', type: 'compose' },
    { source: 'TEST-a', target: 'REQ-a', type: 'verify' },
    { source: 'MOD-a', target: 'REQ-a', type: 'satisfy' },
  ],
};

export function schreibeKleinenSnapshot(ziel: string): void {
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, JSON.stringify(KLEINER_SNAPSHOT, null, 2) + '\n');
}
