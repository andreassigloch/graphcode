// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-upgrade-anfrage → src/surface/upgrade.ts#UpgradeAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { UpgradeAnfrageSchema as S } from '../../src/surface/upgrade.js';

const INHALT_HASH = '0ae31eec3749186af975e39b000d39e326d8ce12c9f978330394a81bedd5c113';

const fn = (): number => 1;

describe('Vertrag SCHEMA-upgrade-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"x","check":true,"keepHost":true,"global":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("nimmt an ohne check (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","keepHost":true,"global":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("lehnt ab: check mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":"__falsch__","keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("nimmt an ohne keepHost (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"global":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("lehnt ab: keepHost mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":"__falsch__","global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("nimmt an ohne global (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("lehnt ab: global mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":"__falsch__","to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("nimmt an ohne to (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("lehnt ab: to mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":12345,"run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("to: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("nimmt an ohne run (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("lehnt ab: run mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":"__falsch__","pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("nimmt an ohne pidAlive (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("lehnt ab: pidAlive mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":"__falsch__","killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("nimmt an ohne killPid (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("lehnt ab: killPid mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":"__falsch__","hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("nimmt an ohne hostnameImpl (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"cliVersion":"beispiel","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"cliVersion":"beispiel","sleep":expect.any(Function)});
  });
  it("lehnt ab: hostnameImpl mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":"__falsch__","cliVersion":"beispiel","sleep":fn}).success).toBe(false);
  });
  it("nimmt an ohne cliVersion (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"sleep":expect.any(Function)});
  });
  it("lehnt ab: cliVersion mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":12345,"sleep":fn}).success).toBe(false);
  });
  it("cliVersion: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"","sleep":fn})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"","sleep":expect.any(Function)});
  });
  it("nimmt an ohne sleep (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel"})).toEqual({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":expect.any(Function),"pidAlive":expect.any(Function),"killPid":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel"});
  });
  it("lehnt ab: sleep mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":"__falsch__"}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","check":true,"keepHost":true,"global":true,"to":"beispiel","run":fn,"pidAlive":fn,"killPid":fn,"hostnameImpl":fn,"cliVersion":"beispiel","sleep":fn,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
