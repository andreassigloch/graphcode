/**
 * authoring-example.ts — der Format-E-Musterblock je ElementType (CR-GC-321).
 *
 * Warum eigenes Modul: `tools/report.ts` steht am 500-Zeilen-Limit (CR-GC-256 §6 —
 * „der nächste Reporting-Tool splittet die Datei, sie wächst nicht"), und der
 * Musterblock ist Format-E-Wissen, kein Reporting-Wissen.
 *
 * Der Block ist GEPRÜFT, nicht behauptet: `tests/mutate.formate-name.test.ts`
 * jagt ihn durch den Format-E-Parser und verlangt einen Knoten des
 * angefragten Typs mit `name !== uid` (REQ-N03). Ein Beispiel, das der Codec
 * nicht frisst, ist schlimmer als keins.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { ELEMENT_ATTRIBUTES, ReqKind, ACCEPTED_FINDINGS_ATTRIBUTE, isValidTrace, toElementUid, type ElementType } from '@sigloch/contracts/se';
import { abnehmbareRegeln } from '../kernel/measure/focus-set.js';

/** Ein Attribut, wie ein Autor es schreiben muss — Schluessel, erlaubte Werte, Schreibform. */
export const AttributeHintSchema = z.object({
  key: z.string(),
  type: z.string(),
  enumValues: z.array(z.string()).readonly().optional(),
  description: z.string(),
  syntax: z.string(),
});
export type AttributeHint = z.infer<typeof AttributeHintSchema>;

/**
 * Die Attribute eines Typs, samt erlaubter Werte (CR-GC-581).
 *
 * `kinds` am REQ steht NICHT in `ELEMENT_ATTRIBUTES` (dort nur role + FMEA-Felder), obwohl die
 * where-Praedikate der satisfy-Kanten und BQ-Regeln es lesen (und bis CR-SM-357 UC-05/06). Der Guide nannte deshalb
 * "behavioural kinds only" ohne einen einzigen Wert — Opus durchsuchte in Runde 7 bis zu 31-mal
 * den Quellcode nach der Schreibweise. Die Werte kommen aus `ReqKind`, der SSOT; lokal ist
 * nur die Tatsache, dass sie als `@kinds [...]` reisen.
 *
 * CR-GC-673: seit CR-SM-366 genau EIN Wert aus zwei; die Beschreibung traegt die Erfueller-Tabelle
 * aus den `where`-Praedikaten der satisfy-Muster. `role` (risk/mitigation, CR-SM-365) kommt als
 * eigenes Attribut aus `ELEMENT_ATTRIBUTES` und ist satisfy-neutral.
 */
export function attributesFor(type: string): AttributeHint[] {
  const own: AttributeHint[] = (ELEMENT_ATTRIBUTES[type as keyof typeof ELEMENT_ATTRIBUTES] ?? []).map((a) => ({
    key: a.key,
    type: a.type,
    ...(a.enumValues ? { enumValues: a.enumValues } : {}),
    description: a.description,
    syntax: `@${a.key} <wert>`,
  }));
  // CR-GC-594: die benannte Abweichung gilt an jedem Typ — mit der abnehmbaren Klasse als Werte.
  const abnahme: AttributeHint = {
    key: ACCEPTED_FINDINGS_ATTRIBUTE.key,
    type: ACCEPTED_FINDINGS_ATTRIBUTE.type,
    enumValues: abnehmbareRegeln().regeln,
    description: ACCEPTED_FINDINGS_ATTRIBUTE.description + ' Abnehmbar sind nur die Regeln in enumValues (die Analysen und zwei begruendete Ausnahmen); Architekturregeln nicht.',
    syntax: '@acceptedFindings [{"ruleId":"FM-03","reason":"Nachweis erst mit dem ersten Testlauf"}]',
  };
  if (type !== 'REQ') return [...own, abnahme];
  return [
    {
      key: 'kinds',
      type: 'array',
      enumValues: ReqKind.options,
      description:
        'Art der Anforderung, genau EIN Wert. Erfueller: functional ← FUNC; non-functional ← MOD ' +
        '(lokales Budget), SYS (Systemebene) oder FCHAIN (Ende-zu-Ende). Ohne kinds kein Erfueller (BQ-07); ' +
        'beides zugleich ist falsch zerlegt — teilen. Die FMEA-Rolle risk/mitigation steht im eigenen ' +
        'Attribut role und ist satisfy-neutral.',
      syntax: '@kinds ["functional"]',
    },
    ...own,
    abnahme,
  ];
}

/** Ein ausgehendes Kantenmuster des Typs — genau die Form, die `TRACE_PATTERNS` liefert. */
export interface AusgehendesMuster {
  edgeType: string;
  targetType: string;
}

/**
 * Ein kurzer, decodierbarer Format-E-v2-Block für `type`.
 *
 * Er zeigt ZWEI Stellen, an denen Autoren etwas verlieren:
 *
 * 1. den NAMEN — `+ uid|text` hat zwei positionale Felder (uid, Beschreibung); der Name reist als
 *    `__name`-Attribut, ohne ihn wird die uid zum Namen (stiller Fallback, `codec.ts` decode).
 * 2. den FAN-OUT (CR-GC-625) — `+ A -kante-> B, C` schreibt ZWEI Kanten. Der Codec kann das seit
 *    jeher in beide Richtungen (`parseEdgeLine` spaltet auf Kommas, `serializeEdges` gruppiert seit
 *    CR-GC-268), gezeigt wurde es nie: im Rig-Lauf `opus5-16` gingen 343 Kantenschreibungen in 194
 *    Gruppen — 149 Zeilen (43 %) unnötig einzeln, Fan-out 0-mal genutzt.
 *
 * Das Muster ist ein ECHTES `TRACE_PATTERN` des angefragten Typs, keines aus der Luft: der Aufrufer
 * reicht `outgoing` herein (in `report.ts` liegt es ohnehin schon vor). Bevorzugt wird ein Muster
 * auf einen ANDEREN Typ — `SYS -compose-> SYS` wäre legal, aber als Beispiel irreführend. Ein Typ
 * ohne ausgehendes Muster (SCHEMA) behält den Block ohne Kanten.
 *
 * Die Zielknoten werden mitdeklariert, weil sie es müssen: ohne `### <TYPE>`-Sektion kann der Codec
 * den Typ eines Kantenziels nicht auflösen und `decode` wirft. Ein Beispiel, das der Codec nicht
 * frisst, ist schlimmer als keins.
 */
export function formatEExampleFor(type: string, outgoing: readonly AusgehendesMuster[] = []): string {
  const uid = `${type}-example`;
  const muster = outgoing.find((m) => m.targetType !== type) ?? outgoing[0];
  /**
   * Am REQ die kinds — ohne sie hat die REQ keinen Erfueller (BQ-07). Als satisfy-ZIEL entscheidet
   * das `where`-Praedikat des Musters, welcher Wert legal ist (FUNC ← functional; MOD/SYS/FCHAIN ←
   * non-functional seit CR-SM-366). Gefragt wird `isValidTrace` selbst, keine lokale Typliste:
   * die hart verdrahtete MOD/SYS-Liste haette der FCHAIN `functional` gezeigt (CR-GC-673).
   */
  const kinds = (t: string, alsZiel = false): string[] => {
    if (t !== 'REQ') return [];
    if (!alsZiel || muster?.edgeType !== 'satisfy') return ['@kinds ["functional"]'];
    const wert = ReqKind.options.find((k) =>
      isValidTrace({ source: type as ElementType, target: 'REQ', type: 'satisfy', targetKinds: [k] }));
    // Ein satisfy-Muster, das keinen kinds-Wert zulaesst, ist ein Grammatikfehler — laut, kein Beispiel.
    if (!wert) throw new Error(`${type} -satisfy-> REQ laesst keinen ReqKind-Wert zu`);
    return [`@kinds ["${wert}"]`];
  };

  const knoten = ['## Nodes', `### ${type}`, `+ ${uid}|One sentence stating what this ${type} is; this field is the DESCRIPTION [__name:Readable ${type} name]`, ...kinds(type)];
  const kanten: string[] = [];
  if (muster) {
    const ziele = [`${muster.targetType}-example-one`, `${muster.targetType}-example-two`];
    const zielZeilen = ziele
      .map((z, i) => [`+ ${z}|Target ${i + 1} of the fan-out line below [__name:Target ${i + 1}]`, ...kinds(muster.targetType, true)])
      .flat();
    if (muster.targetType === type) knoten.push(...zielZeilen);
    else knoten.push(`### ${muster.targetType}`, ...zielZeilen);
    kanten.push(
      '',
      '## Edges',
      `# EINE Zeile, ZWEI Kanten — Ziele kommagetrennt. Ein Inline-Attributblock gilt fuer ALLE Ziele`,
      `# der Zeile; Kanten mit eigenem cardinality/constraint/notes bleiben einzeln.`,
      `+ ${uid} -${muster.edgeType}-> ${ziele.join(', ')}`,
    );
  }

  return [
    ...knoten,
    ...kanten,
    '',
    // CR-GC-1077: FAQ `uid-schreibweise` — neue uid TYPE-slug, geprägt mit toElementUid.
    `# uid: TYPE-slug, z. B. ${toElementUid(type as ElementType, `Beispiel ${type}`)} — neue uid prägt toElementUid aus @sigloch/contracts/se`,
    '',
    `# Name mit Komma oder eckiger Klammer -> Folgezeile statt inline:`,
    `# + ${uid}|One sentence stating what this ${type} is`,
    `# @__name Readable ${type} name, with a comma`,
    '',
    // CR-GC-627: das Praefix entscheidet ueber die Operation — derselbe Block, dasselbe Gate.
    // Kommentiert, weil dieser Beispielblock ADDITIV bleiben muss: `decode()` ist der Leseweg
    // und wirft bei Nicht-Add-Ops (geprueft in tests/mutate.formate-ops.test.ts).
    `# Nicht nur anlegen — das Praefix ist die Operation:`,
    `# ~ ${uid}|New description; a PATCH, only what this line names  (update-node)`,
    `# - ${uid}                                                       (delete-node)`,
    `# - ${uid} -${muster?.edgeType ?? 'relation'}-> ${muster ? `${muster.targetType}-example-one` : 'OTHER-uid'}   (delete-edge)`,
    `# M ${uid} + OTHER-uid   unter "## Merges": OTHER-uid nimmt ${uid} auf (merge-nodes)`,
  ].join('\n');
}
