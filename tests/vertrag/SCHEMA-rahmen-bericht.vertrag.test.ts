// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-rahmen-bericht → src/surface/rahmen-verb.ts#RahmenBerichtSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RahmenBerichtSchema as S } from '../../src/surface/rahmen-verb.js';

const INHALT_HASH = '7de40dcb491c82ae868075127bf2661aa47d1b1965b6cf5fdb17526fc1fc6eaa';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-rahmen-bericht', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne verstoesse", () => {
    expect(S.safeParse({"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: verstoesse mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":"__falsch__","ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"verstoesse":["__falsch__"],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt ab ohne art", () => {
    expect(S.safeParse({"verstoesse":[{"datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":12345,"datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"verstoesse":[{"art":"__ausserhalb__","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[].art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","verstoesse"],["element"],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["zugriff","nutzung","signatur","erlaubnis"]);
  });
  it("verstoesse[]: lehnt ab ohne datei", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":12345,"zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[].datei: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("verstoesse[]: lehnt ab ohne zeile", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt ab: zeile mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":"__falsch__","mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[].zeile: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":-1,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[].zeile: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("verstoesse[].zeile: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0.5,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt ab ohne mittel", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt ab: mittel mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":12345,"fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[].mittel: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("verstoesse[]: lehnt ab ohne fehlt", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt ab: fehlt mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":12345,"funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[].fehlt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("verstoesse[]: lehnt ab ohne funcs", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel"}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[]: lehnt ab: funcs mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":"__falsch__"}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[].funcs[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":[12345]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse[].funcs[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":[""]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":[""]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("verstoesse[].funcs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":[]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":[]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("verstoesse[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"],"__zusatz__":1}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("verstoesse: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("lehnt ab ohne ungeprueft", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: ungeprueft mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":"__falsch__","geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("ungeprueft[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":["__falsch__"],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("ungeprueft[]: lehnt ab ohne datei", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("ungeprueft[]: lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":12345,"was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("ungeprueft[].datei: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("ungeprueft[]: lehnt ab ohne was", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("ungeprueft[]: lehnt ab: was mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":12345}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("ungeprueft[].was: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":""}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":""}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("ungeprueft[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel","__zusatz__":1}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("ungeprueft: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("lehnt ab ohne geteilt", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: geteilt mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":"__falsch__","abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("geteilt[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":["__falsch__"],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("geteilt[]: lehnt ab ohne datei", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("geteilt[]: lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":12345,"funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("geteilt[].datei: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("geteilt[]: lehnt ab ohne funcs", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel"}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("geteilt[]: lehnt ab: funcs mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":"__falsch__"}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("geteilt[].funcs[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":[12345]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("geteilt[].funcs[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":[""]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":[""]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("geteilt[].funcs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":[]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":[]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("geteilt[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"],"__zusatz__":1}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("geteilt: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}]});
  });
  it("lehnt ab ohne abgleich", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}]}).success).toBe(false);
  });
  it("lehnt ab: abgleich mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":"__falsch__"}).success).toBe(false);
  });
  it("abgleich[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":["__falsch__"]}).success).toBe(false);
  });
  it("abgleich[]: lehnt ab ohne regel", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("abgleich[]: lehnt ab: regel mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":12345,"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("abgleich[].regel: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"","element":"beispiel","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"","element":"beispiel","text":"beispiel"}]});
  });
  it("abgleich[]: lehnt ab ohne element", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("abgleich[]: lehnt ab: element mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":12345,"text":"beispiel"}]}).success).toBe(false);
  });
  it("abgleich[].element: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"","text":"beispiel"}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"","text":"beispiel"}]});
  });
  it("abgleich[]: lehnt ab ohne text", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel"}]}).success).toBe(false);
  });
  it("abgleich[]: lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":12345}]}).success).toBe(false);
  });
  it("abgleich[].text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":""}]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":""}]});
  });
  it("abgleich[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel","__zusatz__":1}]}).success).toBe(false);
  });
  it("abgleich: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[]})).toEqual({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"verstoesse":[{"art":"zugriff","datei":"beispiel","zeile":0,"mittel":"beispiel","fehlt":"beispiel","funcs":["beispiel"]}],"ungeprueft":[{"datei":"beispiel","was":"beispiel"}],"geteilt":[{"datei":"beispiel","funcs":["beispiel"]}],"abgleich":[{"regel":"beispiel","element":"beispiel","text":"beispiel"}],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
