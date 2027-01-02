// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-pruef-anfrage → src/projections/rahmen.ts#PruefAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { PruefAnfrageSchema as S } from '../../src/projections/rahmen.js';

const INHALT_HASH = '2139b7d0abdb20dbfb0f4b3f5616caa68ec16e48611868fa60a7914f264c7863';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-pruef-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne rahmen", () => {
    expect(S.safeParse({"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: rahmen mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":"__falsch__","quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen: lehnt ab ohne kaesten", () => {
    expect(S.safeParse({"rahmen":{"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen: lehnt ab: kaesten mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":"__falsch__","frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"rahmen":{"kaesten":["__falsch__"],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[]: lehnt ab ohne func", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[]: lehnt ab: func mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":12345,"datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].func: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.kaesten[]: lehnt ab ohne datei", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[]: lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":12345,"name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].datei: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.kaesten[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":12345,"block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.kaesten[]: lehnt ab ohne block", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[]: lehnt ab: block mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":12345,"erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].block: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.kaesten[]: lehnt ab ohne erlaubt", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[]: lehnt ab: erlaubt mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":"__falsch__","eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].erlaubt[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":["__falsch__"],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].erlaubt[]: lehnt ab ohne art", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].erlaubt[]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":12345,"ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].erlaubt[]: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"__ausserhalb__","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].erlaubt[].art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","rahmen"],["shape","kaesten"],["element"],["shape","erlaubt"],["element"],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["datei","netz","programm","signal","umgebung","uhr","zufall","nachladen","konsole","ende"]);
  });
  it("rahmen.kaesten[].erlaubt[]: nimmt an ohne ziel (optional)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.kaesten[].erlaubt[]: lehnt ab: ziel mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":12345,"quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].erlaubt[].ziel: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.kaesten[].erlaubt[]: lehnt ab ohne quelle", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].erlaubt[]: lehnt ab: quelle mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":12345}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].erlaubt[].quelle: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":""}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":""}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.kaesten[].erlaubt[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel","__zusatz__":1}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].erlaubt: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.kaesten[]: lehnt ab ohne eingaenge", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}]}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[]: lehnt ab: eingaenge mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":"__falsch__"}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].eingaenge: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":-1}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[].eingaenge: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.kaesten[].eingaenge: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0.5}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0,"__zusatz__":1}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.kaesten: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen: lehnt ab ohne frei", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen: lehnt ab: frei mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":"__falsch__","unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.frei[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":["__falsch__"],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.frei[]: lehnt ab ohne datei", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.frei[]: lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":12345,"name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.frei[].datei: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.frei[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.frei[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":12345}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.frei[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":""}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":""}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.frei[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel","__zusatz__":1}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.frei: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen: lehnt ab ohne unlesbar", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen: lehnt ab: unlesbar mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":"__falsch__"},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.unlesbar[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":["__falsch__"]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.unlesbar[]: lehnt ab ohne element", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.unlesbar[]: lehnt ab: element mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":12345,"text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.unlesbar[].element: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.unlesbar[]: lehnt ab ohne text", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.unlesbar[]: lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":12345}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.unlesbar[].text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":""}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":""}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen.unlesbar[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel","__zusatz__":1}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("rahmen.unlesbar: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]});
  });
  it("rahmen: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}],"__zusatz__":1},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab ohne quellen", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: quellen mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":"__falsch__","abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("quellen: nimmt einen leeren Record an", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{},"abhaengigkeiten":["beispiel"]});
  });
  it("quellen{}: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":12345},"abhaengigkeiten":["beispiel"]}).success).toBe(false);
  });
  it("quellen{}: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":""},"abhaengigkeiten":["beispiel"]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":""},"abhaengigkeiten":["beispiel"]});
  });
  it("lehnt ab ohne abhaengigkeiten", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"}}).success).toBe(false);
  });
  it("lehnt ab: abhaengigkeiten mit falschem Typ", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":"__falsch__"}).success).toBe(false);
  });
  it("abhaengigkeiten[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":[12345]}).success).toBe(false);
  });
  it("abhaengigkeiten[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":[""]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":[""]});
  });
  it("abhaengigkeiten: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":[]})).toEqual({"rahmen":{"kaesten":[{"func":"beispiel","datei":"beispiel","name":"beispiel","block":"beispiel","erlaubt":[{"art":"datei","ziel":"beispiel","quelle":"beispiel"}],"eingaenge":0}],"frei":[{"datei":"beispiel","name":"beispiel"}],"unlesbar":[{"element":"beispiel","text":"beispiel"}]},"quellen":{"beispiel":"beispiel"},"abhaengigkeiten":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
