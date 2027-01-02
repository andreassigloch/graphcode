// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-rahmen → src/projections/rahmen.ts#RahmenSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RahmenSchema as S } from '../../src/projections/rahmen.js';

const INHALT_HASH = '9a93d8e8300d4159c630895c1bdf1b9cdfe0bf14204a1f598b13ed7ef98264d9';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-rahmen', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne kaesten", () => {
    expect(S.safeParse({"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: kaesten mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":"__falsch__","frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"kaesten":["__falsch__"],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[]: lehnt ab ohne func", () => {
    expect(S.safeParse({"kaesten":[{"datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[]: lehnt ab: func mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":12345,"datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].func: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("kaesten[]: lehnt ab ohne datei", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[]: lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":12345,"name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].datei: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("kaesten[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":12345,"block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("kaesten[]: lehnt ab ohne block", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[]: lehnt ab: block mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":12345,"erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].block: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("kaesten[]: lehnt ab ohne erlaubt", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[]: lehnt ab: erlaubt mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":"__falsch__","eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].erlaubt[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":["__falsch__"],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].erlaubt[]: lehnt ab ohne art", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].erlaubt[]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":12345,"ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].erlaubt[]: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"__ausserhalb__","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].erlaubt[].art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","kaesten"],["element"],["shape","erlaubt"],["element"],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["datei","netz","programm","signal","umgebung","uhr","zufall","nachladen","konsole","ende"]);
  });
  it("kaesten[].erlaubt[]: nimmt an ohne ziel (optional)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("kaesten[].erlaubt[]: lehnt ab: ziel mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":12345,"quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].erlaubt[].ziel: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("kaesten[].erlaubt[]: lehnt ab ohne quelle", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].erlaubt[]: lehnt ab: quelle mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":12345}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].erlaubt[].quelle: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":""}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":""}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("kaesten[].erlaubt[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel","__zusatz__":1}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].erlaubt: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("kaesten[]: lehnt ab ohne eingaenge", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}]}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[]: lehnt ab: eingaenge mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":"__falsch__"}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].eingaenge: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":-1}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[].eingaenge: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("kaesten[].eingaenge: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0.5}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0,"__zusatz__":1}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("kaesten: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("lehnt ab ohne frei", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: frei mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":"__falsch__","unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("frei[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":["__falsch__"],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("frei[]: lehnt ab ohne datei", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("frei[]: lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":12345,"name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("frei[].datei: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("frei[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("frei[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":12345}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("frei[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":""}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":""}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("frei[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel","__zusatz__":1}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("frei: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[],"unlesbar":[{"element":"beispiel","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[],"unlesbar":[{"element":"beispiel","text":"beispiel"}]});
  });
  it("lehnt ab ohne unlesbar", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: unlesbar mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":"__falsch__"}).success).toBe(false);
  });
  it("unlesbar[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":["__falsch__"]}).success).toBe(false);
  });
  it("unlesbar[]: lehnt ab ohne element", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"text":"beispiel"}]}).success).toBe(false);
  });
  it("unlesbar[]: lehnt ab: element mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":12345,"text":"beispiel"}]}).success).toBe(false);
  });
  it("unlesbar[].element: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"","text":"beispiel"}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"","text":"beispiel"}]});
  });
  it("unlesbar[]: lehnt ab ohne text", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel"}]}).success).toBe(false);
  });
  it("unlesbar[]: lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":12345}]}).success).toBe(false);
  });
  it("unlesbar[].text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":""}]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":""}]});
  });
  it("unlesbar[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel","__zusatz__":1}]}).success).toBe(false);
  });
  it("unlesbar: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[]})).toEqual({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
