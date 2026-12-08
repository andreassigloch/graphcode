/**
 * TEST-skill-plan-meilenstein-je-uc (CR-GC-978, ändert CR-GC-892) — se-plan §4 schneidet einen Meilenstein
 * je Use Case statt je Integrationsebene; innerhalb des Use Case bleibt die Reihenfolge von den Blättern aufwärts.
 * Stufe 0 (Umgebung, Zugänge) und die Umschaltung bleiben eigene Meilensteine.
 *
 * Beleg (immo-infra): beim Bau nach Ebenen lief ein Use Case erst am Ende ganz durch; auf 70 geplante CRs
 * kamen in 15 Tagen 80 ungeplante. Entscheidung des Autors 2026-11-21.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const plan = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-plan.md'), 'utf8');
const abschnitt4 = plan.slice(plan.indexOf('## 4.'), plan.indexOf('## 5.'));

describe('TEST-skill-plan-meilenstein-je-uc (CR-GC-978)', () => {
  it('Zeile 9: Meilensteine sind die Use Cases, darin die Integrationsebenen', () => {
    expect(plan).toMatch(/Milestones are the use cases of the model, with the integration levels inside each/);
    expect(plan).not.toMatch(/Milestones are the integration levels of the model/);
  });

  it('§4 nennt: Umgebung, ein Meilenstein je Use Case, Umschaltung', () => {
    expect(abschnitt4).toMatch(/^## 4\. Derive the order — one milestone per use case, leaves up inside it/);
    expect(abschnitt4).toMatch(/Milestones: \*Environment\*, one per use case, \*Switch-over\*/);
    expect(abschnitt4).not.toMatch(/One milestone per integration level/);
  });

  it('innerhalb des Use Case bleibt die Reihenfolge von den Blättern aufwärts', () => {
    const uc = abschnitt4.slice(abschnitt4.indexOf('1. **One milestone per use case.**'), abschnitt4.indexOf('2. **Switch-over**'));
    expect(uc).toMatch(/the order stays the integration tree, leaves up/);
    const reihenfolge = ['**Leaf functions**', '**Chains:**', '**Modules:**', '**System:**', '**System test:**'].map((m) => uc.indexOf(m));
    expect(reihenfolge.every((i) => i >= 0)).toBe(true);
    expect([...reihenfolge].sort((a, b) => a - b)).toEqual(reihenfolge);
  });

  it('der Systemtest je Use Case schließt den Meilenstein; ein geteiltes Element liegt im ersten Use Case, der es braucht', () => {
    expect(abschnitt4).toMatch(/the per-UC system test from §3 closes the milestone/);
    expect(abschnitt4).toMatch(/An element several use cases need sits in the milestone of the first of them/);
  });

  it('Stufe 0 und Umschaltung bleiben eigene Meilensteine', () => {
    expect(abschnitt4).toMatch(/0\. \*\*Environment\*\*/);
    expect(abschnitt4).toMatch(/2\. \*\*Switch-over\*\* — only if §2 found a legacy-system REQ/);
  });
});
