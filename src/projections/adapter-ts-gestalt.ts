/**
 * Der TypeScript-Adapter der Meldepflicht (CR-GC-1274): was in einer Testdatei oder an einem Vertrag als Vorgabe
 * gilt, am Syntaxbaum gelesen — Kommentare und Umbruch zählen nicht.
 *
 * Je Testfall: sein Name, wie oft er steht, die Zeilen einer Tabelle (`it.each`), was ihn ausschaltet
 * (`skip`/`only`/…) und seine Erwartungen. An der Erwartung ist der geprüfte Wert auf sein Gerüst gekürzt
 * (`tun(1).art` wie `r.art` ist `_.art`), damit ein geänderter Aufruf bei gleicher Erwartung frei bleibt.
 * Am Vertrag zählt die Deklaration samt den Deklarationen derselben Datei, die sie nennt.
 *
 * Nicht sichtbar: Abschwächen über Testdaten, Hilfsfunktionen und Importe; ein `if` oder `return` vor einer
 * Erwartung; Argumente eines Aufrufs innerhalb des geprüften Werts.
 *
 * @author andreas@siglochconsulting
 */
import ts from 'typescript';
import { z } from 'zod/v4';

export const GestaltAnfrageSchema = z.strictObject({
  quelle: z.string(),
  datei: z.string(),
  /** Mit Symbol: nur diese Deklaration. Ohne: die ganze Datei und ihre Testfälle. */
  symbol: z.string().optional(),
  /** Deklarationen der Datei mit eigenem Vertrag; ihre Änderung meldet ihre eigene Zeile. */
  ohne: z.array(z.string()).optional(),
});
export type GestaltAnfrage = z.infer<typeof GestaltAnfrageSchema>;

const TestfallSchema = z.strictObject({
  name: z.string(),
  anzahl: z.number().int(),
  zeilen: z.number().int(),
  /** Eine nicht ausgeschriebene Tabelle, als Ganzes. */
  tabelle: z.array(z.string()),
  sperren: z.array(z.string()),
  erwartungen: z.array(z.string()),
});
export const GestaltSchema = z.strictObject({
  /** Fehlt das Symbol, ist die Form leer. */
  ganz: z.string(),
  faelle: z.array(TestfallSchema),
});
export type Gestalt = z.infer<typeof GestaltSchema>;

/** Erwartungen in Hilfen und Haken stehen unter diesem Namen. */
const AUSSERHALB = '(außerhalb eines Testfalls)';
const SPERREN = new Set(['skip', 'only', 'todo', 'skipIf', 'runIf', 'fails']);

const form = (n: ts.Node): string => {
  const kinder: string[] = [];
  ts.forEachChild(n, (k) => void kinder.push(form(k)));
  if (kinder.length > 0) return `${n.kind}(${kinder.join(',')})`;
  const text = (n as { text?: unknown }).text;
  return typeof text === 'string' ? `${n.kind}:${JSON.stringify(text)}` : `${n.kind}`;
};

/** Das Gerüst des geprüften Werts: Namen und Aufrufe sind `_`, Eigenschaften und Literale bleiben. */
function geruest(n: ts.Node): string {
  if (ts.isAwaitExpression(n) || ts.isParenthesizedExpression(n) || ts.isNonNullExpression(n)) return geruest(n.expression);
  if (ts.isAsExpression(n) || ts.isSatisfiesExpression(n)) return geruest(n.expression);
  if (ts.isIdentifier(n)) return '_';
  if (ts.isPropertyAccessExpression(n)) return `${geruest(n.expression)}.${n.name.text}`;
  if (ts.isCallExpression(n)) return ts.isPropertyAccessExpression(n.expression) ? `${geruest(n.expression)}()` : '_';
  if (ts.isNewExpression(n)) return '_';
  const kinder: string[] = [];
  ts.forEachChild(n, (k) => void kinder.push(geruest(k)));
  return kinder.length > 0 ? `${n.kind}(${kinder.join(',')})` : form(n);
}

/** Der Name am Anfang einer Kette wie `it.skip.each(x)('a')` und alle Eigenschaften auf dem Weg. */
function kette(n: ts.Expression): { wurzel: string; glieder: string[] } | undefined {
  if (ts.isIdentifier(n)) return { wurzel: n.text, glieder: [] };
  if (ts.isPropertyAccessExpression(n)) {
    const k = kette(n.expression);
    return k && { wurzel: k.wurzel, glieder: [...k.glieder, n.name.text] };
  }
  if (ts.isCallExpression(n)) return kette(n.expression);
  if (ts.isTaggedTemplateExpression(n)) return kette(n.tag);
  return undefined;
}

/** `expect(a).not.toEqual(b)` als Text: der geprüfte Wert gekürzt, Vergleich und Sollwert vollständig. */
function erwartung(n: ts.Expression): string {
  if (ts.isPropertyAccessExpression(n)) return `${erwartung(n.expression)}.${n.name.text}`;
  if (ts.isCallExpression(n)) {
    const kopf = n.expression;
    const istAnfang =
      (ts.isIdentifier(kopf) && (kopf.text === 'expect' || kopf.text === 'assert')) ||
      (ts.isPropertyAccessExpression(kopf) && ts.isIdentifier(kopf.expression) && (kopf.expression.text === 'expect' || kopf.expression.text === 'assert'));
    const [erstes, ...weitere] = n.arguments;
    const argumente = istAnfang ? [...(erstes ? [geruest(erstes)] : []), ...weitere.map(form)] : n.arguments.map(form);
    return `${erwartung(kopf)}(${argumente.join(',')})`;
  }
  return ts.isIdentifier(n) ? n.text : form(n);
}

/** Die Bedingung `{ skip: true }` an einem Testfall. */
const optionen = (aufruf: ts.CallExpression): string[] =>
  aufruf.arguments
    .filter(ts.isObjectLiteralExpression)
    .flatMap((o) => o.properties)
    .flatMap((p) => (p.name && ts.isIdentifier(p.name) && SPERREN.has(p.name.text) ? [p.name.text] : []));

function testfaelle(baum: ts.SourceFile): Gestalt['faelle'] {
  const faelle = new Map<string, Gestalt['faelle'][number]>();
  const fall = (name: string) => {
    let f = faelle.get(name);
    if (!f) faelle.set(name, (f = { name, anzahl: 0, zeilen: 0, tabelle: [], sperren: [], erwartungen: [] }));
    return f;
  };
  /** Die Tabelle eines `.each`: ausgeschrieben zählen ihre Zeilen, sonst steht sie als Ganzes da. */
  const tabelle = (callee: ts.Expression, f: Gestalt['faelle'][number]): void => {
    if (ts.isTaggedTemplateExpression(callee)) return void f.tabelle.push(form(callee.template));
    if (!ts.isCallExpression(callee)) return;
    const [zeilen] = callee.arguments;
    if (!kette(callee.expression)?.glieder.includes('each') || !zeilen) return tabelle(callee.expression as ts.Expression, f);
    if (ts.isArrayLiteralExpression(zeilen)) f.zeilen += zeilen.elements.length;
    else f.tabelle.push(form(zeilen));
  };

  const besuche = (n: ts.Node, sperren: string[], name: string | undefined): void => {
    if (ts.isCallExpression(n)) {
      const k = kette(n.expression);
      const istGruppe = k?.wurzel === 'describe' || k?.wurzel === 'xdescribe';
      const istFall = k?.wurzel === 'it' || k?.wurzel === 'test' || k?.wurzel === 'xit' || k?.wurzel === 'xtest';
      const [titel] = n.arguments;
      // `it.each(tabelle)` allein ist noch kein Testfall: erst der Aufruf mit dem Titel.
      const mitTitel = titel !== undefined && n.arguments.length > 1 || (titel !== undefined && k?.glieder.includes('todo'));
      if (k && (istGruppe || istFall) && mitTitel) {
        const eigene = [...sperren, ...k.glieder.filter((g) => SPERREN.has(g)), ...optionen(n), ...(k.wurzel.startsWith('x') ? ['skip'] : [])];
        const text = ts.isStringLiteralLike(titel) ? titel.text : titel.getText(baum);
        if (istFall) {
          const f = fall(text);
          f.anzahl += 1;
          f.sperren.push(...eigene);
          tabelle(n.expression, f);
          n.arguments.slice(1).forEach((a) => besuche(a, eigene, text));
          return;
        }
        n.arguments.slice(1).forEach((a) => besuche(a, eigene, name));
        return;
      }
      if (k?.wurzel === 'expect' || k?.wurzel === 'assert') {
        const f = fall(name ?? AUSSERHALB);
        f.erwartungen.push(erwartung(n));
        return;
      }
      // `ctx.skip()` im Rumpf schaltet den laufenden Fall aus.
      if (name !== undefined && k?.glieder.at(-1) === 'skip') fall(name).sperren.push('skip');
    }
    ts.forEachChild(n, (kind) => besuche(kind, sperren, name));
  };
  besuche(baum, [], undefined);
  return [...faelle.values()];
}

function deklarationen(baum: ts.SourceFile): Map<string, ts.Node> {
  const namen = new Map<string, ts.Node>();
  for (const s of baum.statements) {
    if (ts.isVariableStatement(s)) {
      for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) namen.set(d.name.text, d);
    } else if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s) || ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s) || ts.isEnumDeclaration(s)) && s.name) {
      namen.set(s.name.text, s);
    }
  }
  return namen;
}

function vertragsform(baum: ts.SourceFile, symbol: string, ohne: readonly string[]): string {
  const namen = deklarationen(baum);
  const genannt = new Set<string>();
  const nimm = (name: string): void => {
    const d = namen.get(name);
    if (!d || genannt.has(name)) return;
    genannt.add(name);
    const besuche = (n: ts.Node): void => {
      if (ts.isIdentifier(n) && n.text !== name && !ohne.includes(n.text)) nimm(n.text);
      ts.forEachChild(n, besuche);
    };
    besuche(d);
  };
  nimm(symbol);
  return [...genannt]
    .sort()
    .map((n) => form(namen.get(n)!))
    .join('\n');
}

export function leseGestalt({ quelle, datei, symbol, ohne }: GestaltAnfrage): Gestalt {
  const baum = ts.createSourceFile(datei, quelle, ts.ScriptTarget.Latest, true);
  if (symbol !== undefined) return { ganz: vertragsform(baum, symbol, ohne ?? []), faelle: [] };
  return { ganz: form(baum), faelle: testfaelle(baum) };
}
