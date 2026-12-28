/**
 * CR-GC-1158 — GRAPHCODE-STEERING.md (Lever 3) widerspricht dem Absatz „Zusammenarbeit“ nicht mehr:
 * zwei Optionen gibt es bei einer Architekturentscheidung mit echtem Trade-off, nicht bei „every design decision“;
 * die Frage hat einen Ort, die Datei verweist auf den Absatz.
 *
 * TEST-claude-md-steering-lever3
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { steeringContent } from '../src/surface/scaffold-docs.js';

const text = steeringContent();
const lever3 = text.slice(text.indexOf('## Lever 3'), text.indexOf('## Lever 4'));

describe('GRAPHCODE-STEERING.md Lever 3 (CR-GC-1158)', () => {
  it('nennt nicht mehr „every design decision“, sondern die Architekturentscheidung mit echtem Trade-off', () => {
    expect(lever3.length).toBeGreaterThan(300);
    expect(lever3).not.toMatch(/every design decision/i);
    expect(lever3).toMatch(/architecture decision with a real trade-off/);
    expect(lever3).toMatch(/\*\*two\*\* options/);
  });
  it('kleinere Entscheidungen trifft der Agent selbst und hält sie im Modell fest, mit Verweis auf den Absatz', () => {
    expect(lever3).toMatch(/Smaller decisions it makes itself and records in the model/);
    expect(lever3).toMatch(/"Zusammenarbeit" in your CLAUDE\.md/);
  });
});
