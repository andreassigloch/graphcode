#!/usr/bin/env node
/**
 * aussenzugriffe.mjs — CR-GC-1256: wo greift der Quelltext nach aussen? Gezaehlt ueber den Syntaxbaum,
 * nicht ueber Textsuche: Prozessstart, Signal, Netz, Umgebung, Datei, Uhr, Zufall.
 *
 *   node scripts/aussenzugriffe.mjs [--json]      alle Fundstellen unter src/
 *
 * Was die Zaehlung NICHT sieht: Zugriffe innerhalb fremder Pakete (die Pakete stehen in der Ausgabe),
 * berechnete Namen (`process[name]`, `import(pfad)` mit Variable wird als "unklar" gemeldet) und Werte,
 * die als Funktionsargument in eine andere Datei gereicht und erst dort benutzt werden — gezaehlt ist
 * dann die Stelle, an der der Verweis weitergereicht wird.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ZUFALL = new Set(['randomUUID', 'randomBytes', 'randomInt', 'randomFillSync', 'randomFill', 'getRandomValues']);
/** Eingebaute Module, deren Benutzung ein Zugriff nach aussen ist. */
const MODUL_KLASSE = {
  child_process: 'prozessstart',
  worker_threads: 'prozessstart',
  cluster: 'prozessstart',
  fs: 'datei',
  'fs/promises': 'datei',
  net: 'netz',
  http: 'netz',
  https: 'netz',
  http2: 'netz',
  dgram: 'netz',
  tls: 'netz',
  dns: 'netz',
  os: 'umgebung',
};
const GLOBAL_NETZ = new Set(['fetch', 'WebSocket', 'EventSource']);
const GLOBAL_UHR = new Set(['setTimeout', 'setInterval', 'setImmediate']);
const ohneNode = (m) => m.replace(/^node:/, '');

function klasseFuer(modul, mitglied) {
  if (modul === 'crypto') return ZUFALL.has(mitglied) ? 'zufall' : undefined;
  if (modul === 'process') return prozessKlasse(mitglied);
  return MODUL_KLASSE[modul];
}

function prozessKlasse(mitglied) {
  if (mitglied === 'kill' || mitglied === 'on' || mitglied === 'once') return 'signal';
  if (mitglied === 'hrtime' || mitglied === 'uptime') return 'uhr';
  if (['env', 'cwd', 'platform', 'pid', 'ppid', 'execPath', 'argv', '*'].includes(mitglied)) return 'umgebung';
  return undefined;
}

const istTypknoten = (n) => ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n);

/** Name der umgebenden benannten Einheiten, aeusserste zuerst: ['GraphcodeHost', 'start']. */
function umgebung(knoten) {
  const kette = [];
  for (let n = knoten.parent; n; n = n.parent) {
    if ((ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n) || ts.isClassDeclaration(n) || ts.isGetAccessor(n)) && n.name) kette.unshift(n.name.getText());
    else if (ts.isConstructorDeclaration(n)) kette.unshift('constructor');
    else if ((ts.isVariableDeclaration(n) || ts.isPropertyDeclaration(n)) && ts.isIdentifier(n.name) && n.initializer && hatFunktion(n.initializer))
      kette.unshift(n.name.text);
  }
  return kette;
}

const hatFunktion = (n) => ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isObjectLiteralExpression(n) || (ts.isSatisfiesExpression(n) && hatFunktion(n.expression));

/** Modulname eines `require('x')` oder `await import('x')`. */
function geladenesModul(ausdruck) {
  let n = ausdruck;
  while (n && (ts.isAwaitExpression(n) || ts.isParenthesizedExpression(n) || ts.isAsExpression(n))) n = n.expression;
  if (!n || !ts.isCallExpression(n)) return undefined;
  const ruft = n.expression;
  const ist = ruft.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(ruft) && ruft.text === 'require');
  return ist && n.arguments[0] && ts.isStringLiteralLike(n.arguments[0]) ? ohneNode(n.arguments[0].text) : undefined;
}

/**
 * Reine Funktion: Quelltext einer Datei rein, Fundstellen und fremde Pakete raus.
 * Eine Fundstelle ist jeder Verweis auf ein Mittel des Zugriffs — Aufruf oder Weiterreichen.
 */
export function zaehleAussenzugriffe(quelle, datei = 'eingabe.ts') {
  const baum = ts.createSourceFile(datei, quelle, ts.ScriptTarget.Latest, true);
  /** lokaler Name -> { modul, mitglied }; mitglied '*' = das ganze Modul oder Objekt. */
  const bindung = new Map();
  const pakete = new Set();
  const funde = [];
  const deklarationen = new Set();

  const binde = (name, modul, mitglied) => {
    if (!ts.isIdentifier(name)) return;
    bindung.set(name.text, { modul, mitglied });
    deklarationen.add(name);
  };
  const melde = (knoten, klasse, mittel, ziel) => {
    funde.push({
      datei,
      zeile: baum.getLineAndCharacterOfPosition(knoten.getStart()).line + 1,
      funktion: umgebung(knoten),
      klasse,
      mittel,
      ziel: ziel ?? '',
    });
  };

  const paket = (spez) => {
    if (spez.startsWith('.') || spez.startsWith('node:') || spez in MODUL_KLASSE || ['path', 'url', 'util', 'module', 'crypto', 'process'].includes(spez)) return;
    pakete.add(spez);
  };

  /** Welches Mittel bezeichnet dieser Ausdruck? Folgt `a ?? b`, `a || b`, `x ? a : b` und Klammern. */
  const mittelVon = (n) => {
    if (!n) return undefined;
    if (ts.isIdentifier(n)) return bindung.get(n.text) ?? (n.text === 'process' ? { modul: 'process', mitglied: '*' } : undefined);
    if (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n) || ts.isAwaitExpression(n)) return mittelVon(n.expression);
    if (ts.isBinaryExpression(n) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(n.operatorToken.kind))
      return mittelVon(n.right) ?? mittelVon(n.left);
    if (ts.isConditionalExpression(n)) return mittelVon(n.whenTrue) ?? mittelVon(n.whenFalse);
    if (ts.isPropertyAccessExpression(n)) {
      if (n.expression.getText() === 'globalThis') return n.name.text === 'process' ? { modul: 'process', mitglied: '*' } : { modul: 'global', mitglied: n.name.text };
      const o = mittelVon(n.expression);
      if (!o) return undefined;
      if (o.mitglied === '*') return { modul: o.modul, mitglied: n.name.text };
      return o;
    }
    const geladen = geladenesModul(n);
    return geladen ? { modul: geladen, mitglied: '*' } : undefined;
  };

  // Erster Durchgang: Bindungen (Importe und Umbenennungen), in Quellreihenfolge.
  const sammle = (n) => {
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
      const spez = n.moduleSpecifier.text;
      const modul = ohneNode(spez);
      const klausel = n.importClause;
      if (klausel?.isTypeOnly) return;
      paket(spez);
      if (klausel?.name) binde(klausel.name, modul, '*');
      const b = klausel?.namedBindings;
      if (b && ts.isNamespaceImport(b)) binde(b.name, modul, '*');
      if (b && ts.isNamedImports(b)) for (const e of b.elements) if (!e.isTypeOnly) binde(e.name, modul, (e.propertyName ?? e.name).text);
      return;
    }
    if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const arg = n.arguments[0];
      if (arg && ts.isStringLiteralLike(arg)) paket(arg.text);
      else melde(n, 'unklar', 'import', arg?.getText());
    }
    if (ts.isExportDeclaration(n) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier) && !n.isTypeOnly) {
      const modul = ohneNode(n.moduleSpecifier.text);
      paket(n.moduleSpecifier.text);
      if (MODUL_KLASSE[modul]) melde(n, MODUL_KLASSE[modul], `${modul} (re-export)`);
    }
    if ((ts.isVariableDeclaration(n) || ts.isParameter(n)) && n.initializer) {
      const geladen = geladenesModul(n.initializer);
      if (ts.isIdentifier(n.name)) {
        const m = mittelVon(n.initializer);
        if (m) binde(n.name, m.modul, m.mitglied);
      } else if (ts.isObjectBindingPattern(n.name)) {
        const m = geladen ? { modul: geladen, mitglied: '*' } : mittelVon(n.initializer);
        if (m?.mitglied === '*') for (const e of n.name.elements) binde(e.name, m.modul, (e.propertyName ?? e.name).getText());
      }
    }
    // Ein Parameter oder Feld vom Typ NodeJS.ProcessEnv ist die Umgebung, auch ohne `process`.
    if (ts.isParameter(n) && ts.isIdentifier(n.name) && /\bProcessEnv\b/.test(n.type?.getText() ?? '')) binde(n.name, 'process', 'env');
    ts.forEachChild(n, sammle);
  };
  sammle(baum);

  // Zweiter Durchgang: jeder Verweis auf ein Mittel.
  const suche = (n) => {
    if (ts.isImportDeclaration(n) || istTypknoten(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return;

    if (ts.isIdentifier(n) && !deklarationen.has(n) && !istName(n)) {
      const b = bindung.get(n.text);
      const eltern = n.parent;
      const zugriff = ts.isPropertyAccessExpression(eltern) && eltern.expression === n ? eltern.name.text : undefined;
      if (b) {
        const mitglied = b.mitglied === '*' && zugriff ? zugriff : b.mitglied;
        const klasse = klasseFuer(b.modul, mitglied);
        if (klasse) {
          if (b.modul === 'process' && mitglied === 'env') meldeEnv(zugriff && b.mitglied === '*' ? eltern : n);
          else melde(n, klasse, `${b.modul}.${mitglied}`, ziel(n));
        }
      } else if (n.text === 'process' && !ts.isPropertyAccessExpression(eltern)) {
        melde(n, 'umgebung', 'process', '*');
      } else if (n.text === 'process') {
        const klasse = prozessKlasse(zugriff);
        if (zugriff === 'env') meldeEnv(eltern);
        else if (klasse) melde(n, klasse, `process.${zugriff}`, klasse === 'signal' ? ziel(eltern) : zugriff);
      } else if (GLOBAL_NETZ.has(n.text)) melde(n, 'netz', n.text, ziel(n));
      else if (GLOBAL_UHR.has(n.text)) melde(n, 'uhr', n.text);
      else if (n.text === 'globalThis') {
        const name = zugriff ?? '*';
        if (GLOBAL_NETZ.has(name)) melde(n, 'netz', name, ziel(eltern));
        else if (name === 'process') melde(n, 'umgebung', 'globalThis.process', '*');
        else if (ts.isElementAccessExpression(eltern)) melde(n, 'unklar', 'globalThis[…]', eltern.getText());
      } else if (n.text === 'Date') {
        const ohneArgument = (ts.isNewExpression(eltern) || ts.isCallExpression(eltern)) && (eltern.arguments?.length ?? 0) === 0;
        if (ohneArgument || zugriff === 'now') melde(n, 'uhr', zugriff === 'now' ? 'Date.now' : 'new Date');
      } else if (n.text === 'performance' && zugriff === 'now') melde(n, 'uhr', 'performance.now');
      else if (n.text === 'Math' && zugriff === 'random') melde(n, 'zufall', 'Math.random');
      else if (n.text === 'crypto' && zugriff && ZUFALL.has(zugriff)) melde(n, 'zufall', `crypto.${zugriff}`);
    }
    ts.forEachChild(n, suche);
  };

  /** `env`-Verweis: der Schluessel, falls er dasteht, sonst '*' (das ganze Objekt geht weiter). */
  function meldeEnv(ausdruck) {
    const e = ausdruck.parent;
    let schluessel = '*';
    if (e && ts.isPropertyAccessExpression(e) && e.expression === ausdruck) schluessel = e.name.text;
    else if (e && ts.isElementAccessExpression(e) && e.expression === ausdruck)
      schluessel = ts.isStringLiteralLike(e.argumentExpression) ? e.argumentExpression.text : `[${e.argumentExpression.getText()}]`;
    // Eine Umbenennung (`const env = deps.env ?? process.env`) ist noch keine Benutzung.
    else if (istUmbenennung(ausdruck)) return;
    melde(ausdruck, 'umgebung', 'process.env', schluessel);
  }

  function istUmbenennung(n) {
    let o = n;
    while (o.parent && (ts.isBinaryExpression(o.parent) || ts.isParenthesizedExpression(o.parent) || ts.isConditionalExpression(o.parent))) o = o.parent;
    return o.parent && (ts.isVariableDeclaration(o.parent) || ts.isParameter(o.parent)) && o.parent.initializer === o;
  }

  /** Erstes Argument des Aufrufs, an dem der Verweis haengt: das Programm, das Signal, der Pfad. */
  function ziel(n) {
    let o = n;
    while (o.parent && ts.isPropertyAccessExpression(o.parent)) o = o.parent;
    const e = o.parent;
    if (e && (ts.isCallExpression(e) || ts.isNewExpression(e)) && e.expression === o) {
      const a = e.arguments?.[0];
      return a ? (ts.isStringLiteralLike(a) ? a.text : `\${${a.getText().slice(0, 60)}}`) : '';
    }
    return '(weitergereicht)';
  }

  suche(baum);
  return { funde, pakete: [...pakete].sort() };
}

/** Ein Name, der nichts verweist: Eigenschaftsname, Deklarationsname, Schluessel eines Literals. */
function istName(n) {
  const e = n.parent;
  if (ts.isPropertyAccessExpression(e) && e.name === n) return true;
  if ((ts.isPropertyAssignment(e) || ts.isPropertyDeclaration(e) || ts.isMethodDeclaration(e) || ts.isPropertySignature(e)) && e.name === n) return true;
  if ((ts.isFunctionDeclaration(e) || ts.isClassDeclaration(e)) && e.name === n) return true;
  if ((ts.isVariableDeclaration(e) || ts.isParameter(e)) && e.name === n) return true;
  return ts.isBindingElement(e);
}

export function quelldateien(wurzel, ordner = 'src') {
  return readdirSync(join(wurzel, ordner), { withFileTypes: true }).flatMap((e) => {
    const pfad = `${ordner}/${e.name}`;
    if (e.isDirectory()) return quelldateien(wurzel, pfad);
    return /\.(ts|mjs|js)$/.test(e.name) && !e.name.endsWith('.d.ts') ? [pfad] : [];
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const wurzel = relative(process.cwd(), join(fileURLToPath(import.meta.url), '../..')) || '.';
  const alle = quelldateien(wurzel).map((d) => zaehleAussenzugriffe(readFileSync(join(wurzel, d), 'utf8'), d));
  const funde = alle.flatMap((a) => a.funde);
  const pakete = [...new Set(alle.flatMap((a) => a.pakete))].sort();
  if (process.argv.includes('--json')) console.log(JSON.stringify({ funde, pakete }));
  else {
    for (const f of funde) console.log(`${f.datei}:${f.zeile}  ${f.funktion.join('.') || '(Dateiebene)'}  ${f.klasse}  ${f.mittel}  ${f.ziel}`);
    console.log(`${funde.length} Fundstellen; fremde Pakete (innen nicht gezaehlt): ${pakete.join(', ')}`);
  }
}
