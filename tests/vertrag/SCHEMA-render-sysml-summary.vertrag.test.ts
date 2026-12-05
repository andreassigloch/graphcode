// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-render-sysml-summary → src/surface/sysml-verbs.ts#RenderSysmlSummarySchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RenderSysmlSummarySchema as S } from '../../src/surface/sysml-verbs.js';

const INHALT_HASH = '13a33d945f53f310c61b2590b10f6524d6f34033adcae8283d837d501803653d';

describe('Vertrag SCHEMA-render-sysml-summary', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne out", () => {
    expect(S.safeParse({"bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: out mit falschem Typ", () => {
    expect(S.safeParse({"out":12345,"bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("out: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("out: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"x","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"x","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("lehnt ab ohne bytes", () => {
    expect(S.safeParse({"out":"beispiel","nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: bytes mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":"__falsch__","nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("bytes: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"out":"beispiel","bytes":-1,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("bytes: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("bytes: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0.5,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab ohne nichtExportiert", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: nichtExportiert mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":"__falsch__","syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":["__falsch__"],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt ab ohne uid", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":12345,"typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[].uid: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[].uid: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"x","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"x","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("nichtExportiert[]: lehnt ab ohne typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt ab: typ mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":12345,"grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[].typ: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[].typ: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"x","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"x","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("nichtExportiert[]: lehnt ab ohne grund", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt ab: grund mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":12345}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[].grund: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":""}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("nichtExportiert[].grund: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"x"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"x"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("nichtExportiert: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("nimmt an ohne syson (optional)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]});
  });
  it("lehnt ab: syson mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":"__falsch__"}).success).toBe(false);
  });
  it("syson: lehnt ab ohne projekt", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson: lehnt ab: projekt mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":"__falsch__","meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.projekt: lehnt ab ohne id", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.projekt: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":12345,"name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.projekt.id: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.projekt.id: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"x","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"x","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("syson.projekt: lehnt ab ohne name", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.projekt: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":12345},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.projekt.name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":""},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.projekt.name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"x"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"x"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("syson: lehnt ab ohne meldungen", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson: lehnt ab: meldungen mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":"__falsch__","darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.meldungen: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":-1,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.meldungen: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("syson.meldungen: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0.5,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson: lehnt ab ohne darstellungen", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson: lehnt ab: darstellungen mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":"__falsch__","fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.darstellungen[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":["__falsch__"],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.darstellungen[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.darstellungen[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":12345,"beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.darstellungen[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("syson.darstellungen[]: lehnt ab ohne beschreibung", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.darstellungen[]: lehnt ab: beschreibung mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":12345,"id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.darstellungen[].beschreibung: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("syson.darstellungen[]: lehnt ab ohne id", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel"}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.darstellungen[]: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":12345}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.darstellungen[].id: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":""}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":""}],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("syson.darstellungen: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[],"fehlend":[{"name":"beispiel","grund":"beispiel"}]}});
  });
  it("syson: lehnt ab ohne fehlend", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}]}}).success).toBe(false);
  });
  it("syson: lehnt ab: fehlend mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":"__falsch__"}}).success).toBe(false);
  });
  it("syson.fehlend[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":["__falsch__"]}}).success).toBe(false);
  });
  it("syson.fehlend[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.fehlend[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":12345,"grund":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.fehlend[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"","grund":"beispiel"}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"","grund":"beispiel"}]}});
  });
  it("syson.fehlend[]: lehnt ab ohne grund", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel"}]}}).success).toBe(false);
  });
  it("syson.fehlend[]: lehnt ab: grund mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":12345}]}}).success).toBe(false);
  });
  it("syson.fehlend[].grund: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":""}]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[{"name":"beispiel","grund":""}]}});
  });
  it("syson.fehlend: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[]}})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}],"syson":{"projekt":{"id":"beispiel","name":"beispiel"},"meldungen":0,"darstellungen":[{"name":"beispiel","beschreibung":"beispiel","id":"beispiel"}],"fehlend":[]}});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
