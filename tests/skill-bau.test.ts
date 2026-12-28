/**
 * TEST-skill-bau (CR-GC-924): der Skill se-bau gibt dem Bau zwei Rollen, Koordinator (Hauptsitzung)
 * und Umsetzer (Agent). Der Test liest den Skilltext und prüft: beide Rollen, die acht Punkte des
 * Umsetzers, die Pflichten des Koordinators. Jede genannte Regel-ID steht in ALL_RULE_DEFS, jeder
 * genannte Skill liegt als Datei in .claude/commands. se-cdr entsteht parallel (CR-GC-922): seine
 * Datei wird nur geprüft, wenn sie existiert.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_RULE_DEFS, TRACE_PATTERNS } from '@sigloch/contracts/se';

const COMMANDS = join(__dirname, '..', '.claude', 'commands');
const DATEI = join(COMMANDS, 'se-bau.md');
const text = existsSync(DATEI) ? readFileSync(DATEI, 'utf8') : '';
const KATALOG = new Set(ALL_RULE_DEFS.map((r) => r.id));
const PRAEFIXE = [...new Set(ALL_RULE_DEFS.map((r) => r.id.slice(0, r.id.lastIndexOf('-'))))].sort((a, b) => b.length - a.length);
const ID_MUSTER = new RegExp(`\\b(${PRAEFIXE.join('|')})-\\d{2}\\b`, 'g');
const genannteIds = (t: string) => [...new Set([...t.matchAll(ID_MUSTER)].map((m) => m[0]))];

/** Text eines Abschnitts `## <titel>` bis zur nächsten `## `-Zeile. */
function abschnitt(titel: RegExp): string {
  const teile = text.split(/^## /m).slice(1);
  return teile.find((t) => titel.test(t.split('\n')[0])) ?? '';
}
const koordinator = () => abschnitt(/Koordinator/);
const umsetzer = () => abschnitt(/Umsetzer/);

describe('TEST-skill-bau (CR-GC-924)', () => {
  it('die Datei se-bau.md existiert, Name und Version stehen im Kopf', () => {
    expect(existsSync(DATEI)).toBe(true);
    expect(text).toMatch(/^name: se-bau$/m);
    expect(text).toMatch(/^version: \d+$/m);
    expect(text).toMatch(/^description: .{40,}$/m);
  });

  it('CR-GC-1071, CR-GC-1108, CR-GC-1193: der Umsetzer liest die graphVersion nach jedem Befehl neu, der ins Modell schreibt', () => {
    expect(umsetzer()).toMatch(/Jeder Befehl, der ins Modell schreibt, zählt die `graphVersion` weiter: `npx cr new`, `npx cr close`, `npx cr nachschreiben`, ein Testlauf, der über `graph_test_ingest` meldet, und jeder weitere\. Lies sie danach neu, bevor du `graph_mutate` rufst/);
  });

  it('CR-GC-1108: die relation-Kante eines CR zeigt nur auf die sechs Typen aus TRACE_PATTERNS', () => {
    const ziele = TRACE_PATTERNS.filter((p) => p.source === 'CR' && p.type === 'relation').map((p) => p.target).sort();
    expect(ziele).toEqual(['FUNC', 'MOD', 'MS', 'REQ', 'SCHEMA', 'UC']);
    expect(umsetzer()).toMatch(/Die `relation`-Kante eines CR zeigt nur auf FUNC, REQ, MS, MOD, SCHEMA oder UC; für einen TEST hängst du sie an dessen REQ/);
  });

  it('CR-GC-1108, CR-GC-1193: der Umsetzer ruft graph_impact und graph_tests vor dem Löschzug, auch ohne Schnitt', () => {
    expect(umsetzer()).toMatch(/Löscht oder ersetzt der CR ein Element, rufst du vor dem Löschzug `graph_impact` und `graph_tests` \(se-umbau\), auch wenn der CR ohne `--wurzel` angelegt ist/);
  });

  it('CR-GC-1109: jede Anforderung bekommt einen Nachweis, der ihr allein gehört; Testdateien je Anforderung', () => {
    expect(umsetzer()).toMatch(/Jede Anforderung bekommt einen Nachweis, der ihr allein gehört: Schneide die Testdateien je Anforderung, damit ein roter Lauf genau eine Anforderung nennt\./);
    expect(umsetzer()).toMatch(/Prüft ein Testfall mehrere Anforderungen untrennbar zusammen, verifiziert ein TEST sie gemeinsam\./);
  });

  it('beide Rollen haben einen eigenen Abschnitt', () => {
    expect(koordinator().length).toBeGreaterThan(200);
    expect(umsetzer().length).toBeGreaterThan(200);
  });

  describe('die acht Punkte des Umsetzers', () => {
    const punkte: [string, RegExp[]][] = [
      ['1 Auftrag ist der Ausschnitt graph_context', [/graph_context/, /Träger/]],
      ['2 Wert je Werteklasse an den Ort', [/Laufzeit-Parameter/, /Einstellungsspeicher/, /Verlauf/, /Start-Konfiguration/, /Pflichtfeld ohne Vorgabewert/, /Invariante/, /Konstante/, /Aufrufwert/]],
      ['3 Felder nur aus dem Vertragspaket, SCHEMA zuerst', [/Vertragspaket/, /feste[nr]? Version/, /SCHEMA/, /zuerst/]],
      ['4 vor neuer Regel oder Datei: hat die Datenart eine Quelle', [/Datenart/, /Quelle/]],
      ['5 fehlt etwas: stoppen und melden', [/stopp/i, /meld/i, /Wert/, /Feld/, /Rolle/, /Quelle/, /nichts an/i]],
      ['6 Test zuerst rot, Löschen nach se-umbau', [/se-test/, /rot/, /se-umbau/]],
      ['7 kein Schreiben am Modell, kein Ausrollen', [/Modell/, /ausroll/i]],
      ['8 Abschlussbericht nennt jede Annahme, auch keine', [/Abschlussbericht/, /Annahme/, /keine/]],
    ];
    for (const [name, muster] of punkte) {
      it(name, () => {
        const nr = name.split(' ')[0];
        const zeile = umsetzer().split('\n').find((z) => z.startsWith(`${nr}. `)) ?? '';
        expect(zeile, `Punkt ${nr} fehlt als nummerierte Zeile`).not.toBe('');
        // Punkt-Text: die Zeile plus ihre Folgezeilen bis zur nächsten Nummer oder Überschrift
        const rest = umsetzer().split('\n');
        const start = rest.indexOf(zeile);
        let ende = start + 1;
        while (ende < rest.length && !/^\d+\. |^#/.test(rest[ende])) ende++;
        const block = rest.slice(start, ende).join('\n');
        for (const m of muster) expect(block, String(m)).toMatch(m);
      });
    }
    it('genau acht nummerierte Punkte', () => {
      expect(umsetzer().split('\n').filter((z) => /^[1-9]\. /.test(z)).length).toBe(8);
    });
  });

  describe('Pflichten des Koordinators', () => {
    it('weicht der Modellstand vom CR ab: CR neu anlegen, vor dem Start', () => {
      expect(koordinator()).toMatch(/Modellstand/);
      expect(koordinator()).toMatch(/npx cr new/);
    });
    it('ein Agent je CR der Gruppe, im eigenen Arbeitsordner', () => {
      expect(koordinator()).toMatch(/ein Agent je CR/i);
      expect(koordinator()).toMatch(/eigene[mn] Arbeitsordner/);
    });
    it('CR-GC-1151, CR-GC-1193: schreibt keinen Modellinhalt, schließt beim Einhängen mit einem Commit, ein Fehler der Zielumgebung wird ein neuer CR', () => {
      expect(koordinator()).toMatch(/schreibt keinen Modellinhalt/);
      expect(umsetzer()).toMatch(/testRefs/);
      expect(koordinator()).toMatch(/npx cr close/);
      expect(koordinator()).toMatch(/Beim Einhängen schließen/);
      expect(koordinator()).toMatch(/ein Commit je CR/);
      expect(koordinator()).toMatch(/roll(?:t|st)[^.\n]*aus/i);
      expect(koordinator()).toMatch(/Testlauf[^.\n]*Zielumgebung/);
      expect(koordinator()).toMatch(/Scheitert er, legst du einen neuen CR an/);
      expect(text).not.toMatch(/erst nach\s+dem Testlauf/);
      expect(text).not.toMatch(/schließt nichts vorzeitig/);
    });
    it('CR-GC-1097, CR-GC-1193: der Koordinator ist die Sitzung eines Strangs, der Umsetzer schreibt das Modell im Arbeitsordner seines CR', () => {
      expect(text).toMatch(/Wer die Sitzung eines Strangs führt, liest \*\*Koordinator\*\*/);
      expect(text).not.toMatch(/Hauptsitzung/);
      expect(umsetzer()).toMatch(/im eigenen Arbeitsordner, nie im Hauptordner/);
      expect(umsetzer()).toMatch(/eigenen Store und Host/);
      expect(koordinator()).toMatch(/`npx graphcode reseed`/);
      expect(koordinator()).toMatch(/Fehlerzahl von `rules_get_violations`[^.\n]*nicht über der des Hauptzweigs/);
    });
    it('CR-GC-1104: ein Konflikt in docs/graph wird mit graphcode merge gelöst, gestoppt wird nur bei einem abgelehnten Zug', () => {
      const k = koordinator();
      expect(k).toMatch(/Konflikt in `docs\/graph\/`/);
      expect(k).toMatch(/`cp \.graphcode\/audit\.jsonl [^`]+`/);
      expect(k).toMatch(/`git checkout --ours -- docs\/graph\/<name>\.graph\.json`/);
      expect(k).toMatch(/`reseed`[^.\n]*`graphcode merge '\{"log":"<[^"]+>","sinceVersion":<graphVersion vor dem ersten Zug dieses CR>\}'`/);
      expect(k).not.toMatch(/"sinceVersion":0/); // CR-GC-1193: 0 spielte 131 Züge früherer CRs nach
      expect(k).toMatch(/`graph_export`[^.\n]*Snapshot[^.\n]*committ/);
      expect(k).toMatch(/Stoppe und melde nur, wenn `graphcode merge` einen Zug als `conflicted` ablehnt/);
      expect(k).not.toMatch(/Konflikt in `docs\/graph\/`[^.\n]*stoppe und melde:/);
    });
    it('CR-GC-1104, CR-GC-1193: der Umsetzer misst eine neue Testdatei vor der vollen Suite, nach dem Einhängen zieht der Koordinator den Hauptordner nach', () => {
      expect(umsetzer()).toMatch(/neue Testdatei[^.\n]*`npm run verify:model:messen`[^.\n]*vor der vollen Suite/);
      expect(koordinator()).toMatch(/Nach dem Einhängen[^.\n]*Hauptordner[^.\n]*`reseed`/);
    });
    it('CR-GC-1097: ausgerollt wird einmal am Abend, ein Zug am Tag braucht einen Grund, zum Testen wird nicht veröffentlicht', () => {
      expect(koordinator()).toMatch(/einmal am Abend/);
      expect(koordinator()).toMatch(/Ein Zug am Tag braucht einen Grund/);
      expect(koordinator()).toMatch(/Zum Testen über eine Repo-Grenze veröffentlichst du nicht/);
      expect(koordinator()).toMatch(/Nachbarordner des Strangs/);
    });
    it('CR-GC-1097, CR-GC-1100, CR-GC-1202: der Koordinator fragt den Auftraggeber im Bau nur laut Tabelle (Verweis, keine eigene Liste) und schreibt jede eigene Entscheidung in den Abschnitt „Im Bau entschieden“', () => {
      const k = koordinator();
      expect(k).toMatch(/Tabelle „Wer stellt ab, wer gibt frei“ in `bok\/docs\/governance\/ITEM-UND-CR\.md`/);
      expect(k).toMatch(/entscheidest du selbst[^.\n]*„Im Bau entschieden“ des CR/);
      expect(k).toMatch(/„Entscheidungen“ bleibt für Festlegungen, die über den CR hinaus gelten/);
      expect(k).toMatch(/hält nur ihren CR an/);
      expect(k).toMatch(/höchstens einmal am Tag/);
    });
    it('eine Rückfrage des Umsetzers geht an se-cdr, nicht an den Auftraggeber', () => {
      expect(koordinator()).toMatch(/Rückfrage[^.\n]*se-cdr/);
      expect(koordinator()).toMatch(/nicht[^.\n]*Auftraggeber/);
    });
    it('der Umsetzer erzeugt je neuem oder geaendertem SCHEMA den Vertragstest mit dem Verb und bindet ihn (CR-GC-963, CR-GC-1193)', () => {
      const k = umsetzer();
      expect(k).toMatch(/graphcode vertragstest/);
      expect(k).toMatch(/neu[^.\n]*geänder|geänder[^.\n]*neu/);
      expect(k).toMatch(/tests\/vertrag\//);
      expect(k).toMatch(/verify/);
      expect(k).toMatch(/Vertragstest von Hand/);
      expect(k).toMatch(/Exit 1/);
    });
    it('ein Vertrag hat kein z.custom, superRefine, transform; refine nur in drei Formen; jede andere Bedingung wird zu Varianten; bricht das Verb ab, ändert der Umsetzer den Vertrag (CR-GC-993, CR-GC-1000)', () => {
      const k = umsetzer();
      expect(k).toMatch(/kein `z\.custom`, kein `superRefine`, kein `transform`/);
      expect(k).toMatch(/`refine` nur als\s+eine von drei Formen/);
      expect(k).toMatch(/Vergleich zweier Zahlfelder/);
      expect(k).toMatch(/mindestens eines von N optionalen Feldern/);
      expect(k).toMatch(/Text ohne Muster/);
      expect(k).toMatch(/Bedingung über mehrere\s+Felder wird zu Varianten/);
      expect(k).toMatch(/z\.discriminatedUnion/);
      expect(k).toMatch(/z\.function\(\)/);
      expect(k).toMatch(/Rückgabe einer\s+Funktion prüft ein gewöhnlicher Test/);
      expect(k).toMatch(/Dann änderst du den Vertrag, bis das Verb durchläuft/);
      expect(k).toMatch(/Vertragstest von Hand für ein SCHEMA\s+mit Zod-Symbol gibt es nicht/);
      expect(k).not.toMatch(/beauftragst du einen Umsetzer mit dem Vertragstest von Hand/);
    });
    it('der Umsetzer schreibt für ein SCHEMA mit Vertragsdatei den Test von Hand und bindet ihn mit tool manuell (CR-GC-965)', () => {
      const k = umsetzer();
      expect(k).toMatch(/Vertragsdatei/);
      expect(k).toMatch(/\.vertrag\.md/);
      expect(k).toMatch(/tool: "manuell"/);
      expect(k).toMatch(/Kriterium/);
    });
    it('graph_mutate trägt skill: "se-bau"', () => {
      expect(text).toContain('skill: "se-bau"');
    });
  });

  describe('Verweise', () => {
    it('die Tabelle der Werteklassen steht im Skill', () => {
      expect(text).toMatch(/\|\s*Klasse\s*\|/);
      for (const k of ['Laufzeit-Parameter', 'Start-Konfiguration', 'Invariante', 'Aufrufwert', 'Berechneter Wert']) {
        expect(text.split('\n').some((z) => z.startsWith('| ') && z.includes(k)), k).toBe(true);
      }
    });
    it('jede genannte Regel-ID steht im Katalog, und der Skill nennt RC-04 und RC-09', () => {
      const ids = genannteIds(text);
      expect(ids).toEqual(expect.arrayContaining(['RC-04', 'RC-09']));
      expect(ids.filter((i) => !KATALOG.has(i))).toEqual([]);
    });
    it('Positivkontrolle: eine erfundene Regel-ID fällt auf', () => {
      const erfunden = genannteIds('siehe R-99 und RC-04');
      expect(erfunden.filter((i) => !KATALOG.has(i))).toEqual(['R-99']);
    });
    it('jeder genannte Skill liegt als Datei in .claude/commands (se-cdr nur, wenn die Datei schon besteht)', () => {
      const namen = [...new Set([...text.matchAll(/\bse(?:-[a-z]+)+\b/g)].map((m) => m[0]))].filter((n) => n !== 'se-bau');
      expect(namen.length).toBeGreaterThan(2);
      const fehlt = namen.filter((n) => n !== 'se-cdr' && !existsSync(join(COMMANDS, `${n}.md`)));
      expect(fehlt).toEqual([]);
      expect(namen).toContain('se-cdr');
      if (existsSync(join(COMMANDS, 'se-cdr.md'))) {
        expect(readFileSync(join(COMMANDS, 'se-cdr.md'), 'utf8')).toMatch(/^name: se-cdr$/m);
      }
    });
  });
});

describe('Headless im Koordinator (CR-GC-924, Entscheidung 2026-11-18, FAQ headless-keine-rueckfrage)', () => {
  const text = readFileSync(join(import.meta.dirname, '..', '.claude', 'commands', 'se-bau.md'), 'utf8');
  it('ohne Mensch wird die Frage eine Annahme ueber se:author-req, der Bericht nennt sie', () => {
    expect(text).toMatch(/Im Lauf ohne Mensch \(headless\) beantwortet niemand die Frage/);
    expect(text).toMatch(/se:author-req schreibt sie als Annahme/);
  });
});

describe('CR-GC-1080: sechs Anweisungen gegen Ueberbauen', () => {
  const bau = readFileSync(join(COMMANDS, 'se-bau.md'), 'utf8');
  const umbau = readFileSync(join(COMMANDS, 'se-umbau.md'), 'utf8');
  const punkt = (nr: number) => {
    const zeilen = bau.split('## Umsetzer')[1].split('## Werteklassen')[0].split('\n');
    const start = zeilen.findIndex((z) => z.startsWith(`${nr}. `));
    let ende = start + 1;
    while (ende < zeilen.length && !/^\d+\. |^#/.test(zeilen[ende])) ende++;
    return zeilen.slice(start, ende).join('\n');
  };
  it('se-umbau trägt eine Version im Kopf', () => {
    expect(umbau).toMatch(/^version: \d+$/m);
  });
  it('1 Leiter vor dem Schreiben, keine neue Abhaengigkeit fuer ein paar Zeilen', () => {
    const p = punkt(4);
    expect(p).toMatch(/Leiter/);
    const i = [/Datenart/, /Standardbibliothek oder die Plattform/, /installierte Abhängigkeit/, /eigener Code/].map((m) => p.search(m));
    expect(i.every((x) => x >= 0)).toBe(true);
    expect([...i].sort((a, b) => a - b)).toEqual(i);
    expect(p).toMatch(/keine neue Abhängigkeit/);
  });
  it('2 nichts Ungefragtes, Ausnahme PARAM aus der Anforderung', () => {
    const p = punkt(1);
    expect(p).toMatch(/nichts Ungefragtes/);
    for (const w of ['Abstraktion', 'Wrapper', 'Option', 'Konfiguration', 'Code für später']) expect(p).toContain(w);
    expect(p).toMatch(/Ausnahme: ein PARAM/);
    expect(p).toMatch(/Werteklassen gelten weiter/);
  });
  it('3 Abschlussbericht: Annahmen, Nicht geprüft, Risiko, je mit keine', () => {
    const p = punkt(8);
    for (const w of ['„Annahmen:“', '„Nicht geprüft:“', '„Risiko:“', '„keine“']) expect(p).toContain(w);
  });
  it('4 Abkuerzung im Code: shortcut mit Grenze und Item-ID, ohne Item-ID keine', () => {
    const p = punkt(5);
    expect(p).toContain('`shortcut: <Grenze>, ITEM-…`');
    expect(p).toMatch(/Ohne Item-ID[^.\n]*keine Abkürzung/);
  });
  it('5 Unit-Test-Ausloeser', () => {
    const p = punkt(6);
    for (const w of ['Verzweigung', 'Schleife', 'Parser', 'Geld', 'Sicherheitslogik']) expect(p).toContain(w);
    expect(p).toMatch(/Triviales[^.\n]*ohne Test/);
  });
  it('6 se-umbau Bugfix: Aufrufer ueber graph_impact, Ursache einmal, verschobener Code behaelt Pruefung', () => {
    const a = umbau.split(/^## Bugfix$/m)[1]?.split(/^## /m)[0] ?? '';
    expect(a, 'Abschnitt Bugfix fehlt').not.toBe('');
    expect(a).toMatch(/graph_impact/);
    expect(a).toMatch(/alle Aufrufer/);
    expect(a).toMatch(/Ursache einmal[^.\n]*gemeinsamen Code/);
    expect(a).toMatch(/Fehlerbehandlung und[^.\n]*Validierung/);
  });
});

// CR-GC-1157: Die Kosten eines Unteragenten wachsen mit seiner Länge (Messung aise-bok 2026-12-18, Züge je Nachricht einmal gezählt:
// 8 von 296 Unteragenten mit mehr als 120 Zügen trugen 28 % der Tokens; vier der sieben teuersten waren Koordinatoren als Unteragent; einer fuhr 112 Testläufe, 3 davon rot).
describe('CR-GC-1157: Unteragenten kurz halten', () => {
  it('der Koordinator läuft nie als Unteragent', () => {
    expect(koordinator()).toMatch(/Der Koordinator läuft nie als Unteragent: Er bleibt die Sitzung des Strangs und startet je CR einen frischen Agenten, damit kein Kontext über viele CRs wächst\./);
  });
  it('der Umsetzer fährt Tests nach einem Schritt, wiederholt keinen grünen Lauf, die volle Suite einmal vor der Übergabe, nur ohne verify:code (CR-GC-1202)', () => {
    expect(umsetzer()).toMatch(/Fahre die Testauswahl, wenn ein Schritt fertig ist, nicht nach jeder Änderung; einen grünen Lauf ohne Änderung dazwischen wiederholst du nicht\. Vor der Übergabe fährst du den Lauf, den das Repo hat: `npm run verify:code`, wo das Repo das Script hat; dort sperrt ein Hook die volle Suite und jede handgewählte Auswahl, nur eine Testdatei, die du gerade änderst oder neu anlegst, fährst du mit `vitest run <Datei>`\. Die volle Suite des Repos fährst du einmal, bevor du den fertigen CR übergibst, nur in einem Repo ohne `verify:code`\./);
  });
  it('bei 120 Antworten hält der Umsetzer an und übergibt; der Koordinator gibt den Rest an einen frischen Agenten', () => {
    expect(umsetzer()).toMatch(/Hast du 120 Antworten gegeben, hältst du an und übergibst den Stand: was gebaut und getestet ist, was fehlt, welche Dateien offen sind, dazu die drei Absätze aus Punkt 8; die volle Suite fährst du dabei nicht\./);
    expect(umsetzer()).toMatch(/Eine Antwort zählt einmal, auch wenn sie mehrere Werkzeugaufrufe zugleich startet\./);
    expect(koordinator()).toMatch(/Übergibt ein Umsetzer bei 120 Antworten, gibst du den Rest als neuen Auftrag an einen frischen Agenten/);
  });
  it('Gegenprüfung CR-GC-1157: „Zug“ bleibt der Schreibzug am Modell; die Grenze zählt Antworten', () => {
    expect(text).not.toMatch(/120 Zügen?\b/);
  });
});
