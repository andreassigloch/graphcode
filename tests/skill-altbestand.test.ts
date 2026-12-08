/**
 * TEST-skill-altbestand (CR-GC-976) — bei einem Umzug ist der Altbestand Eingabe der Spezifikation:
 * se-conops nimmt je Use Case auf, wie er heute läuft, und nimmt den Altbestand als Quelle der Zugangsliste;
 * se-plan liest die Liste bei jedem Schnitt neu; se-cdr fährt je Use Case einen Durchlauf mit echten Daten.
 *
 * Beleg (immo-infra, 47 Rückfragen im Bau): 13 Rückfragen hatten ihre Antwort im Altbestand; 12 Rückfragen zu
 * Schlüsseln und Benutzern kamen nach dem Lauf von se-conops; 11 Widersprüche zeigten sich erst an echten Daten.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const lies = (name: string): string => readFileSync(join(__dirname, '..', '.claude', 'commands', name), 'utf8');
const conops = lies('se-conops.md');
const plan = lies('se-plan.md');
const cdr = lies('se-cdr.md');

describe('TEST-skill-altbestand (CR-GC-976)', () => {
  it('se-conops: der Altbestand ist Eingabe; je Use Case wird aufgenommen, wie er heute läuft', () => {
    expect(conops).toMatch(/the legacy system is an input of the specification: record per use case how it runs today \(script, key, interval, format\)/);
  });

  it('se-conops: die Zugangsliste nimmt den Altbestand als Quelle (.env, Skripte)', () => {
    const liste = conops.slice(conops.indexOf('**Access list'), conops.indexOf('## 1a.'));
    expect(liste).toMatch(/in a migration every key and user the legacy system holds \(`\.env`, scripts\)/);
  });

  it('se-plan: liest die Zugangsliste bei jedem Schnitt neu', () => {
    const abschnitt2 = plan.slice(plan.indexOf('## 2.'), plan.indexOf('## 3.'));
    expect(abschnitt2).toMatch(/Read the access list of `se-conops` anew at every cut/);
  });

  it('se-cdr: ein Durchlauf je Use Case mit echten Daten auf der Zielumgebung ist fester Schritt vor dem Schnitt', () => {
    const abschnitt4 = cdr.slice(cdr.indexOf('## 4.'), cdr.indexOf('## 5.'));
    expect(abschnitt4).toMatch(/One run per use case, with real data on the target environment, is a fixed step before the cut/);
    expect(abschnitt4).toMatch(/not only a measurement per single question/);
  });

  it('se-cdr: se-plan startet erst, wenn auch der Durchlauf je Use Case gelaufen ist', () => {
    expect(cdr).toMatch(/`se-plan` starts only when the list is empty[^.]*and the run per use case \(§4\) is done/);
  });
});
