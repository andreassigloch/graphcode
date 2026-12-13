// CR-GC-1128 — Deklarationen einer Quelldatei lesen: welche Art ist ein Symbol?
//
// Die Art kommt aus der Deklaration, nicht aus dem Namen. Textanalyse wie der Rest der Grenzmenge:
// `extractCodeFacts` (src/kernel/conformance.ts) liefert nur Namen (`declaredSymbols`, `zodSymbols`),
// keine Art, und liegt in TS unter `dist` — die Messung ist ein Skript ohne Build-Vorbedingung.
//
// Arten:
//   funktion  `function`, `const x = (…) =>`, `const x = async …`
//   klasse    `class`, `abstract class`
//   zod       `const X = z.…` oder Name auf `Schema`
//   typ       `type`, `interface`, `enum`
//   abgeleitet `type T = z.infer|input|output<typeof S>` — dasselbe Symbol wie `S` (nur mit `von`)
//   Funktion und Klasse tragen `glieder`: die Methoden und Objekt-Schluessel ihres Rumpfs (CR-GC-1130).
//   wert      jedes andere `const`/`let`/`var` (feste Werte: Konstanten, Sets, `as const`-Objekte)

/** Index der schliessenden Klammer zur Klammer an `i`, oder -1. */
function schliessende(text, i) {
  let tiefe = 0;
  for (let k = i; k < text.length; k++) {
    if (text[k] === '(') tiefe++;
    else if (text[k] === ')' && --tiefe === 0) return k;
  }
  return -1;
}

/** Beginnt `rest` (nach dem `=`) eine Funktion: `async`, Generics, Parameterliste, Rueckgabetyp, `=>`? */
function istFunktionsStart(rest) {
  let r = rest.replace(/^\s*async\b\s*/, '').replace(/^\s*/, '');
  if (/^function\b/.test(r)) return true;
  if (/^[A-Za-z_$][\w$]*\s*=>/.test(r)) return true; // x => …
  if (r.startsWith('<')) { // Generics der Funktion: <T,>(…) =>
    const ende = r.indexOf('>(');
    if (ende < 0) return false;
    r = r.slice(ende + 1);
  }
  if (!r.startsWith('(')) return false;
  const zu = schliessende(r, 0);
  if (zu < 0) return false;
  return /^\s*(:[^;]*?)?\s*=>/.test(r.slice(zu + 1));
}

/** Text ohne Kommentare und ohne Inhalt von Zeichenketten und Vorlagen (gleiche Laenge): Klammern und Namen darin zaehlen nicht. */
function bereinige(text) {
  const out = text.split('');
  const leere = (von, bis) => { for (let k = von; k < bis; k++) if (out[k] !== '\n') out[k] = ' '; };
  let i = 0;
  while (i < text.length) {
    const c = text[i], n = text[i + 1];
    if (c === '/' && n === '/') { const e = text.indexOf('\n', i); const z = e < 0 ? text.length : e; leere(i, z); i = z; }
    else if (c === '/' && n === '*') { const e = text.indexOf('*/', i + 2); const z = e < 0 ? text.length : e + 2; leere(i, z); i = z; }
    else if (c === "'" || c === '"' || c === '`') {
      let k = i + 1;
      while (k < text.length && text[k] !== c) k += text[k] === '\\' ? 2 : 1;
      leere(i + 1, k); i = k + 1;
    } else i++;
  }
  return out.join('');
}

/** Index der schliessenden Klammer zur Klammer an `i` im bereinigten Text, oder -1. */
function gegenstueck(text, i, auf, zu) {
  let tiefe = 0;
  for (let k = i; k < text.length; k++) {
    if (text[k] === auf) tiefe++;
    else if (text[k] === zu && --tiefe === 0) return k;
  }
  return -1;
}

const KEIN_GLIED = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'await', 'typeof', 'new', 'super', 'constructor']);
const METHODE = /(?:^|[\s;{},])(?:(?:public|private|protected|static|async|get|set|override)\s+)*\*?\s*([A-Za-z_$][\w$]*)\s*(?:<[^>()]*>)?\(/g;
const SCHLUESSEL = /[{,]\s*([A-Za-z_$][\w$]*)\s*(?=[:,}])/g;

/** Rumpf `{ … }` ab `ab` im bereinigten Text: das erste `{` ausserhalb von `<>` und `()`; ohne Rumpf null. */
function rumpfVon(rein, ab) {
  let spitz = 0, rund = 0;
  for (let k = ab; k < rein.length; k++) {
    const c = rein[k];
    if (c === '(') rund++;
    else if (c === ')') rund--;
    else if (rund === 0 && c === '<') spitz++;
    else if (rund === 0 && c === '>' && rein[k - 1] !== '=') spitz = Math.max(0, spitz - 1);
    else if (rund === 0 && spitz === 0 && c === '{') {
      const z = gegenstueck(rein, k, '{', '}');
      return z < 0 ? null : rein.slice(k + 1, z);
    } else if (rund === 0 && spitz === 0 && c === ';') return null;
  }
  return null;
}

/**
 * CR-GC-1130 — Namen, die der Rumpf einer Funktion oder Klasse als Methode (`name(…) {`) oder als Schluessel
 * eines Objekts (`name:`, `{ name }`, `, name,`) deklariert, auf jeder Tiefe. Ein Name, den der Rumpf nur aufruft, zaehlt nicht.
 */
function gliederVon(rein, ab, art) {
  const hinter = rein.slice(ab);
  // `const f = (…) => { … }`: der Rumpf beginnt hinter dem Pfeil, nicht in der Parameterliste.
  const start = art === 'funktion' && /^\s*[=:]/.test(hinter) && hinter.includes('=>') ? ab + hinter.indexOf('=>') + 2 : ab;
  const rumpf = rumpfVon(rein, start);
  const glieder = new Set();
  if (!rumpf) return glieder;
  for (const m of rumpf.matchAll(METHODE)) {
    const zu = gegenstueck(rumpf, m.index + m[0].length - 1, '(', ')');
    if (zu >= 0 && !KEIN_GLIED.has(m[1]) && /^\s*(?::[^;{}=]*?)?\{/.test(rumpf.slice(zu + 1))) glieder.add(m[1]);
  }
  for (const m of rumpf.matchAll(SCHLUESSEL)) if (!KEIN_GLIED.has(m[1])) glieder.add(m[1]);
  return glieder;
}

const KOPF = /^(export\s+)?(?:declare\s+)?(?:default\s+)?(?:(async\s+)?function\b\*?\s*([A-Za-z_$][\w$]*)|(?:abstract\s+)?class\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*)|type\s+([A-Za-z_$][\w$]*)|interface\s+([A-Za-z_$][\w$]*)|(?:const\s+)?enum\s+([A-Za-z_$][\w$]*))/gm;

/** Namen aus `A, B extends C<D>, E` — nur die Kopfnamen, ohne Generics. */
function namenListe(s) {
  const out = [];
  let tiefe = 0, aktuell = '';
  for (const c of s) {
    if (c === '<') tiefe++;
    else if (c === '>') tiefe--;
    if (c === ',' && tiefe === 0) { out.push(aktuell); aktuell = ''; } else aktuell += c;
  }
  out.push(aktuell);
  return out.map((n) => n.trim().replace(/<.*$/s, '').trim()).filter(Boolean);
}

/**
 * @returns {{ decls: Map<string, { art: string, exportiert: boolean, von?: string, erweitert?: string[], glieder?: Set<string> }>,
 *             exportListe: { name: string, lokal: string, quelle: string | null, art: 'benannt' }[],
 *             sterne: string[] }}
 */
export function liesDeklarationen(text) {
  const decls = new Map();
  const merke = (name, d) => {
    const alt = decls.get(name);
    // Typ und Wert gleichen Namens (`export type X` + `export const X = z.…`): der staerkere Eintrag zaehlt.
    // `erweitert` gehoert zum Interface, auch wenn ein Zod-Wert gleichen Namens die Art uebernimmt (ToolContext).
    const erweitert = [...(alt?.erweitert ?? []), ...(d.erweitert ?? [])];
    if (!alt || rang(d.art) > rang(alt.art)) decls.set(name, { ...d, exportiert: d.exportiert || Boolean(alt?.exportiert), ...(erweitert.length ? { erweitert } : {}) });
    else {
      if (d.exportiert) alt.exportiert = true;
      if (erweitert.length) alt.erweitert = erweitert;
    }
  };
  const rang = (a) => ({ funktion: 5, klasse: 5, zod: 4, abgeleitet: 3, typ: 2, wert: 1 })[a] ?? 0;

  const rein = bereinige(text);
  for (const m of text.matchAll(KOPF)) {
    const exportiert = Boolean(m[1]);
    const nach = text.slice(m.index + m[0].length);
    const [, , , fn, kl, wert, typ, ifc, en] = m;
    if (fn) merke(fn, { art: 'funktion', exportiert, glieder: gliederVon(rein, m.index + m[0].length, 'funktion') });
    else if (kl) merke(kl, { art: 'klasse', exportiert, glieder: gliederVon(rein, m.index + m[0].length, 'klasse') });
    else if (en) merke(en, { art: 'typ', exportiert });
    else if (ifc) {
      const kopf = /^\s*(?:<[^{]*?>)?\s*(?:extends\s+([^{]+))?\{/.exec(nach);
      merke(ifc, { art: 'typ', exportiert, erweitert: kopf?.[1] ? namenListe(kopf[1]) : [] });
    } else if (typ) {
      const abg = /^\s*(?:<[^=]*?>)?\s*=\s*(?:z|zod)\.(?:infer|input|output)\s*<\s*typeof\s+([A-Za-z_$][\w$]*)\s*>/.exec(nach);
      merke(typ, abg ? { art: 'abgeleitet', exportiert, von: abg[1] } : { art: 'typ', exportiert });
    } else if (wert) {
      const rest = /^\s*(?::(?:[^=]|=>)+?)?=(?!>)\s*([\s\S]*)/.exec(nach)?.[1] ?? '';
      if (istFunktionsStart(rest)) merke(wert, { art: 'funktion', exportiert, glieder: gliederVon(rein, m.index + m[0].length, 'funktion') });
      else if (/^(z|zod)\./.test(rest) || /Schema$/.test(wert)) merke(wert, { art: 'zod', exportiert });
      else merke(wert, { art: 'wert', exportiert });
    }
  }

  const exportListe = [];
  const sterne = [];
  for (const m of text.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}(?:\s*from\s*'([^']+)')?/gm)) {
    for (const t of m[1].split(',')) {
      const teil = t.trim().replace(/^type\s+/, '');
      if (!teil) continue;
      const [lokal, aussen] = teil.split(/\s+as\s+/).map((x) => x.trim());
      exportListe.push({ name: aussen ?? lokal, lokal, quelle: m[2] ?? null });
    }
  }
  for (const m of text.matchAll(/^export\s+\*\s+from\s+'([^']+)'/gm)) sterne.push(m[1]);
  return { decls, exportListe, sterne };
}

/** Der Name, hinter dem ein Zod-Schema und seine TS-Sicht (`X`/`XSchema`) denselben Vertrag tragen (CR-GC-547). */
export const falteSchema = (sym) => (sym.endsWith('Schema') ? sym.slice(0, -'Schema'.length) : sym);
