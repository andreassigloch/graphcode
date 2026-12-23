/**
 * CR-GC-1086 — Zustandsautomaten im SE-Ablauf: der Fragenkatalog in `se-conops` (Stufe 1 bis 3) und die Form von
 * REQ und TEST je Automat in `se:author-req`.
 *
 * Gemessen im Spike CR-SM-482: der erste Katalog traf 3 von 4 echten Automaten. Fehlgriffe: ein Enum ohne Übergang
 * zählte als Automat, ein gehaltener Zustand im Client ohne Enum fiel durch, Verbindungs- und Modulzustände fragte
 * kein Punkt ab, eine Konfiguration, die einmal geladen wird, erzeugte Rauschen. Der Test pinnt den neuen Schnitt.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_RULE_DEFS } from '@sigloch/contracts/se';

const read = (rel: string) => readFileSync(join(__dirname, '..', '.claude', 'commands', rel), 'utf8');
const conops = read('se-conops.md');
const authorReq = read('se/author-req.md');

/** Der Abschnitt 1a von se-conops, bis zum nächsten Abschnitt. */
const katalog = conops.slice(conops.indexOf('## 1a.'), conops.indexOf('## 2.'));
/** Der Teil von se:author-req, den das Paket in den Schreibführer einspritzt. */
const eingespritzt = authorReq.slice(authorReq.indexOf('<!-- inject:start -->'), authorReq.indexOf('<!-- inject:end -->'));

describe('se-conops: Fragenkatalog für Automaten (CR-GC-1086)', () => {
  it('der Kopf von se-conops trägt eine Version', () => {
    expect(conops).toMatch(/^version: \d+$/m);
  });
  it('der Abschnitt 1a steht vor der Prüfung des Graphen und trägt den Katalog', () => {
    expect(katalog.length).toBeGreaterThan(500);
    expect(conops.indexOf('## 1a.')).toBeGreaterThan(conops.indexOf('## 1.'));
  });
  it('die Abgrenzungsfrage steht zuerst: gehalten und abhängig vom Vorigen, sonst berechneter Status', () => {
    expect(katalog).toMatch(/Is the value stored, and does the next value depend on the previous one\?/);
    expect(katalog.indexOf('Demarcation first')).toBeLessThan(katalog.indexOf('Life cycle of an object'));
    expect(katalog).toMatch(/computed per call, not an automaton/);
  });
  it('ein Enum ohne Übergang zählt nicht (Rauschen von Q1)', () => {
    expect(katalog).toMatch(/enumeration alone does not count/);
  });
  it('vier Fragen: Lebenszyklus, Betrieb und Verbindungen, Sitzung, Gerät mit sicherem Zustand', () => {
    for (const frage of ['Life cycle of an object', 'Operation and connections', 'Session and sign-in', 'Device or actuator with a safe mode']) {
      expect(katalog, frage).toContain(`**${frage}**`);
    }
    expect(katalog.match(/^- \*\*/gm)?.length).toBe(4);
  });
  it('Verbindungen und Modulzustände im Mesh werden gefragt (Lücke des ersten Katalogs)', () => {
    expect(katalog).toMatch(/connections \(socket, broker, mesh module online, offline, fault\)/);
  });
  it('der Client wird abgegangen: ein Speicher mit mehreren Feldern ohne Enum zählt (Fehlgriff des ersten Katalogs)', () => {
    expect(katalog).toMatch(/server and client/);
    expect(katalog).toMatch(/`loading`, `user` and `error` as separate fields is a mode held without an enumeration/);
  });
  it('eine einmal geladene Konfiguration ist kein Automat (Rauschen von Q4)', () => {
    expect(katalog).toMatch(/Loading it once at start is not an automaton/);
  });
  it('der Ort im Ablauf: finden in Stufe 1 bis 3, festlegen 5 bis 8, prüfen 9 bis 12, kein neuer Skill', () => {
    expect(katalog).toMatch(/in stages 1 to 3/);
    expect(katalog).toMatch(/\*\*fix\*\* \(stages 5 to 8/);
    expect(katalog).toMatch(/\*\*test\*\* \(stages 9 to 12/);
    expect(katalog).toMatch(/No new skill/);
  });
  it('die Tabelle ist kein Graph-Element: sie steht im Vertrag neben der Aufzählung', () => {
    expect(katalog).toMatch(/not a graph element: it stands in the contract of the realization next to the enumeration/);
  });
  it('die Lücke „kein MODE-Elementtyp“ bleibt benannt und weist auf 1a', () => {
    expect(conops).toMatch(/is not a `MODE` element: it is the SCHEMA of its modes with the transition table in the contract/);
  });
  it('die genannten Regeln MA-01 bis MA-04 gibt es im Katalog der Regeln', () => {
    const ids = new Set(ALL_RULE_DEFS.map((r) => r.id));
    for (const id of ['MA-01', 'MA-02', 'MA-03', 'MA-04']) expect(ids.has(id), id).toBe(true);
    expect(katalog).toMatch(/MA-01 to MA-04/);
  });
});

describe('se:author-req: REQ und TEST je Automat (CR-GC-1086)', () => {
  it('Version 12 oder höher', () => {
    expect(Number(authorReq.match(/^version: (\d+)$/m)![1])).toBeGreaterThanOrEqual(12);
  });
  it('der Absatz steht im eingespritzten Teil, vor dem Format-E-Beispiel', () => {
    const i = eingespritzt.indexOf('**A mode automaton gets one REQ and one TEST**');
    expect(i).toBeGreaterThan(0);
    expect(i).toBeLessThan(eingespritzt.indexOf('emit ONE `graph_mutate` batch'));
  });
  it('die REQ ist eine Zusage: ändert den Modus nur entlang der Tabelle', () => {
    expect(eingespritzt).toMatch(/"The <object> changes its mode only along the transition table <TABLE>\."/);
  });
  it('der TEST: ein Fall je Zeile und ein negativer Fall je ignored-Paar', () => {
    expect(eingespritzt).toMatch(/one case per row of the table \(the transition happens\) and one \*\*negative\*\* case per `ignored` pair \(nothing changes\)/);
  });
  it('ein Paar ohne Zeile und ohne ignored ist eine offene Frage, kein Fall zum Erfinden', () => {
    expect(eingespritzt).toMatch(/neither a row nor `ignored` is an open question for the author, not a case to invent/);
  });
  it('der Grund: die Regeln prüfen die Tabelle in sich, dass der Code ihr folgt, zeigt nur ein negativer Fall', () => {
    expect(eingespritzt).toMatch(/check the table in itself; that the code follows it, only a negative case shows/);
  });
  it('der Skill nennt keinen Namen eines privaten Projekts', () => {
    for (const text of [katalog, eingespritzt]) expect(text).not.toMatch(/moneyflow|sirail|immo|aimpro/i);
  });
});
