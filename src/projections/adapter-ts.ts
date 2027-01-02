/**
 * Der TypeScript-Adapter des Rahmens (CR-GC-1257): ordnet die Aufrufe der Sprache den Zugriffsarten zu und
 * prüft jede Quelldatei gegen den Rahmen ihrer Boxen. Was unbekannt bleibt, ist gesperrt.
 *
 * Drei eigene Prüfungen; Aufrufe über eine Box-Grenze urteilt der Abgleich (RC-13), nicht dieser Adapter:
 * - Zugriff: jeder Verweis auf ein Mittel nach aussen (Aufruf oder Weiterreichen) braucht die Erlaubnis
 *   einer Box der Datei. Eine Datei ohne Box gehört zu den Boxen der Dateien, die sie benutzen.
 * - Nutzung: ein Wert, der weder Funktion noch Vertrag im Modell ist, bleibt in seinem Block und Modul.
 *   Reine Typnutzung, `instanceof` und die Durchreichung im Sammel-Export sind keine Nutzung.
 * - Signatur: eine Funktion nimmt höchstens ihre Anfrage; ohne eingehenden Fluss nichts.
 *
 * Nicht sichtbar: Zugriffe innerhalb fremder Pakete und berechnete Namen (stehen unter `ungeprueft`), ein als
 * Wert weitergereichter Verweis auf eine modellierte Funktion, die Felder eines Vertrags.
 *
 * @author andreas@siglochconsulting
 */
import { dirname, posix } from 'node:path';
import ts from 'typescript';
import type { PruefAnfrage, PruefErgebnis, Verstoss, Zugriffsart, Kasten } from './rahmen.js';

export interface Fund {
  datei: string;
  zeile: number;
  funktion: string[];
  klasse: Zugriffsart | 'unklar';
  mittel: string;
  ziel: string;
}
interface Mittel {
  modul: string;
  mitglied: string;
}

const menge = (worte: string) => new Set(worte.split(' '));
const ZUFALL = menge('randomUUID randomBytes randomInt randomFillSync randomFill getRandomValues generateKey generateKeySync generateKeyPair generateKeyPairSync randomPrime randomPrimeSync');
/** Der rechnende Teil von `crypto`: gleiche Eingabe, gleiche Ausgabe. */
const CRYPTO_REIN = menge('createHash createHmac hash timingSafeEqual createCipheriv createDecipheriv createSecretKey createPublicKey createPrivateKey pbkdf2 pbkdf2Sync scrypt scryptSync sign verify constants');
/** Eingebaute Module, deren Benutzung ein Zugriff nach aussen ist. */
const MODUL_KLASSE: Record<string, Zugriffsart | undefined> = {
  child_process: 'programm',
  worker_threads: 'programm',
  cluster: 'programm',
  fs: 'datei',
  'fs/promises': 'datei',
  net: 'netz',
  http: 'netz',
  https: 'netz',
  http2: 'netz',
  dgram: 'netz',
  tls: 'netz',
  dns: 'netz',
  'dns/promises': 'netz',
  os: 'umgebung',
  readline: 'konsole',
  'readline/promises': 'konsole',
  tty: 'konsole',
  timers: 'uhr',
  'timers/promises': 'uhr',
  perf_hooks: 'uhr',
};
/** Eingebaute Module ohne Zugriff nach aussen. Jedes weitere eingebaute Modul ist unbekannt und gesperrt. */
const MODUL_REIN = menge('path path/posix path/win32 url util util/types assert assert/strict buffer string_decoder querystring events stream stream/promises zlib');
const PROZESS: Record<string, Zugriffsart | 'rein' | undefined> = {
  kill: 'signal', on: 'signal', once: 'signal', off: 'signal', removeListener: 'signal',
  hrtime: 'uhr', uptime: 'uhr',
  env: 'umgebung', cwd: 'umgebung', platform: 'umgebung', arch: 'umgebung', pid: 'umgebung', ppid: 'umgebung',
  execPath: 'umgebung', execArgv: 'umgebung', argv: 'umgebung', version: 'umgebung', versions: 'umgebung', memoryUsage: 'umgebung',
  exit: 'ende', exitCode: 'ende', abort: 'ende',
  stdin: 'konsole', stdout: 'konsole', stderr: 'konsole', emitWarning: 'konsole',
  nextTick: 'rein',
};
const GLOBAL: Record<string, Zugriffsart | undefined> = {
  fetch: 'netz', WebSocket: 'netz', EventSource: 'netz',
  setTimeout: 'uhr', setInterval: 'uhr', setImmediate: 'uhr',
  console: 'konsole',
};
/** Globale Namen ohne Zugriff nach aussen; `Date` und `Math` urteilt ihr Mitglied. */
const GLOBAL_REIN = menge(
  'undefined NaN Infinity Object Array String Number Boolean Symbol BigInt JSON RegExp Error TypeError RangeError SyntaxError ' +
    'AggregateError EvalError ReferenceError URIError Map Set WeakMap WeakSet WeakRef FinalizationRegistry Promise Proxy Reflect Intl ' +
    'ArrayBuffer SharedArrayBuffer DataView Atomics Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array ' +
    'Float32Array Float64Array BigInt64Array BigUint64Array Buffer URL URLSearchParams TextEncoder TextDecoder AbortController ' +
    'structuredClone queueMicrotask clearTimeout clearInterval clearImmediate parseInt parseFloat isNaN isFinite ' +
    'encodeURIComponent decodeURIComponent encodeURI decodeURI atob btoa arguments __dirname __filename NodeJS',
);
/** Aufrufe, deren zweites Argument auch ein Pfad ist. */
const ZWEI_PFADE = menge('rename renameSync copyFile copyFileSync cp cpSync link linkSync symlink symlinkSync');
const ohneNode = (m: string) => m.replace(/^node:/, '');
const istEingebaut = (spez: string) => spez.startsWith('node:') || spez in MODUL_KLASSE || MODUL_REIN.has(spez) || spez === 'crypto' || spez === 'process';
const paketName = (spez: string) => spez.split('/').slice(0, spez.startsWith('@') ? 2 : 1).join('/');

/** Die Art eines Mitglieds eines eingebauten Moduls; undefined = rein. */
function klasseFuer(modul: string, mitglied: string): Zugriffsart | 'unklar' | undefined {
  if (modul === 'process') return prozessKlasse(mitglied);
  if (modul === 'crypto') return ZUFALL.has(mitglied) ? 'zufall' : CRYPTO_REIN.has(mitglied) ? undefined : 'unklar';
  if (MODUL_REIN.has(modul)) return undefined;
  return MODUL_KLASSE[modul] ?? 'unklar';
}

function prozessKlasse(mitglied: string): Zugriffsart | 'unklar' | undefined {
  const klasse = Object.prototype.hasOwnProperty.call(PROZESS, mitglied) ? PROZESS[mitglied] : undefined;
  return klasse === 'rein' ? undefined : (klasse ?? 'unklar');
}

const istTypknoten = (n: ts.Node) => ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n);

/** Name der umgebenden benannten Einheiten, aeusserste zuerst: ['GraphcodeHost', 'start']. */
function umgebung(knoten: ts.Node): string[] {
  const kette: string[] = [];
  for (let n = knoten.parent; n; n = n.parent) {
    if ((ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n) || ts.isClassDeclaration(n) || ts.isGetAccessor(n)) && n.name) kette.unshift(n.name.getText());
    else if (ts.isConstructorDeclaration(n)) kette.unshift('constructor');
    else if ((ts.isVariableDeclaration(n) || ts.isPropertyDeclaration(n)) && ts.isIdentifier(n.name) && n.initializer && hatFunktion(n.initializer))
      kette.unshift(n.name.text);
  }
  return kette;
}

const hatFunktion = (n: ts.Node): boolean => ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isObjectLiteralExpression(n) || (ts.isSatisfiesExpression(n) && hatFunktion(n.expression));

const huelle = (n: ts.Node): boolean => ts.isAwaitExpression(n) || ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n);

/** Der äusserste Ausdruck, der nur `await`, Klammern oder eine Typzusicherung um `n` legt. */
function aussen(n: ts.Node): ts.Node {
  let o = n;
  while (o.parent && huelle(o.parent)) o = o.parent;
  return o;
}

/** Ist `n` (auch hinter `??`, `||`, `? :`) der Anfangswert einer Variablen oder eines Parameters? */
function istUmbenennung(n: ts.Node): boolean {
  let o = aussen(n);
  while (o.parent && (huelle(o.parent) || ts.isBinaryExpression(o.parent) || ts.isConditionalExpression(o.parent))) o = o.parent;
  return !!o.parent && (ts.isVariableDeclaration(o.parent) || ts.isParameter(o.parent)) && o.parent.initializer === o;
}

const literal = (n: ts.Node | undefined): string | undefined => (n && ts.isStringLiteralLike(n) ? n.text : undefined);

/** Die Quelldatei, auf die ein relativer Modulname zeigt, wenn sie zur Anfrage gehört. */
function quellZiel(datei: string, spez: string, quellen: Record<string, string>): string | undefined {
  if (!spez.startsWith('.')) return undefined;
  const pfad = posix.join(dirname(datei), spez).replace(/\.js$/, '');
  return [`${pfad}.ts`, pfad, `${pfad}/index.ts`].find((p) => p in quellen);
}

/** Der Ausdruck hinter der Konstanten `name`, von `von` aus gesehen: eigene Datei oder Import aus einer Quelldatei. */
function konstante(name: string, von: ts.Node, quellen: Record<string, string>): ts.Expression | undefined {
  for (let n = von.parent; n; n = n.parent) {
    if (ts.isFunctionLike(n) && n.parameters.some((p) => p.name.getText() === name)) return undefined;
    if (!ts.isBlock(n) && !ts.isSourceFile(n) && !ts.isModuleBlock(n)) continue;
    for (const s of n.statements) {
      if (!ts.isVariableStatement(s)) continue;
      const d = s.declarationList.declarations.find((x) => x.name.getText() === name);
      if (d) return s.declarationList.flags & ts.NodeFlags.Const ? d.initializer : undefined;
    }
    if (ts.isSourceFile(n)) return importiert(name, n, quellen);
  }
  return undefined;
}

function importiert(name: string, baum: ts.SourceFile, quellen: Record<string, string>): ts.Expression | undefined {
  for (const s of baum.statements) {
    if (!ts.isImportDeclaration(s)) continue;
    const b = s.importClause?.namedBindings;
    const e = b && ts.isNamedImports(b) ? b.elements.find((x) => x.name.text === name) : undefined;
    if (!e) continue;
    const datei = quellZiel(baum.fileName, literal(s.moduleSpecifier) ?? '', quellen);
    if (!datei) return undefined;
    const fern = ts.createSourceFile(datei, quellen[datei], ts.ScriptTarget.Latest, true);
    return konstante((e.propertyName ?? e.name).text, fern.endOfFileToken, quellen);
  }
  return undefined;
}

/** Eine Wurzel heisst so: `repoRoot`, `opts.repoRoot`, `harness.getRepoRoot()`. */
const WURZEL = /^([\w$]+\.)*\w*root(\(\))?$/i;

/**
 * Der Pfad eines Ausdrucks, wenn er aus Konstanten besteht; bei `join`/`resolve` darf der erste Teil eine
 * Wurzel sein, die erst beim Lauf feststeht; er zählt dann nicht mit. Sonst undefined.
 */
function pfadVon(n: ts.Expression, quellen: Record<string, string>, tiefe = 0): string | undefined {
  if (tiefe > 8) return undefined;
  const weiter = (x: ts.Expression) => pfadVon(x, quellen, tiefe + 1);
  if (ts.isStringLiteralLike(n)) return posix.normalize(n.text);
  if (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n)) return weiter(n.expression);
  if (ts.isIdentifier(n)) {
    const wert = konstante(n.text, n, quellen);
    return wert && weiter(wert);
  }
  if (!ts.isCallExpression(n)) return undefined;
  const ruft = ts.isPropertyAccessExpression(n.expression) ? n.expression.name.text : n.expression.getText();
  if (ruft === 'dirname' && n.arguments[0]) {
    const p = weiter(n.arguments[0]);
    return p && posix.dirname(p) !== '.' ? posix.dirname(p) : undefined;
  }
  if (ruft !== 'join' && ruft !== 'resolve') return undefined;
  const teile = n.arguments.map(weiter);
  const rest = teile[0] === undefined && WURZEL.test(n.arguments[0]?.getText() ?? '') ? teile.slice(1) : teile;
  return rest.length > 0 && rest.every((t) => t !== undefined) ? posix.join(...(rest as string[])) : undefined;
}

/**
 * Reine Funktion: Quelltext einer Datei rein, Fundstellen und fremde Pakete raus.
 * Eine Fundstelle ist jeder Verweis auf ein Mittel des Zugriffs — Aufruf oder Weiterreichen.
 */
export function zaehleAussenzugriffe(quelle: string, datei = 'eingabe.ts', quellen: Record<string, string> = {}): { funde: Fund[]; pakete: string[] } {
  const baum = ts.createSourceFile(datei, quelle, ts.ScriptTarget.Latest, true);
  /** lokaler Name -> { modul, mitglied }; mitglied '*' = das ganze Modul oder Objekt. */
  const bindung = new Map<string, Mittel>();
  const deklariert = new Set<string>();
  const pakete = new Set<string>();
  const funde: Fund[] = [];
  const deklarationen = new Set<ts.Node>();

  const binde = (name: ts.Node, modul: string, mitglied: string) => {
    if (!ts.isIdentifier(name)) return;
    bindung.set(name.text, { modul, mitglied });
    deklarationen.add(name);
  };
  const melde = (knoten: ts.Node, klasse: Zugriffsart | 'unklar', mittel: string, ziel?: string) => {
    funde.push({
      datei,
      zeile: baum.getLineAndCharacterOfPosition(knoten.getStart()).line + 1,
      funktion: umgebung(knoten),
      klasse,
      mittel,
      ziel: ziel ?? '',
    });
  };
  const paket = (spez: string) => {
    if (!spez.startsWith('.') && !istEingebaut(spez)) pakete.add(paketName(spez));
  };

  /** Der Modulname eines Ladeaufrufs `require('x')`, `import('x')` oder `createRequire(…)('x')`. */
  const ladeAufruf = (n: ts.Node): string | undefined => {
    if (!ts.isCallExpression(n)) return undefined;
    const ruft = n.expression;
    const ist =
      ruft.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(ruft) && ruft.text === 'require' && !deklariert.has('require')) ||
      (ts.isCallExpression(ruft) && erzeugtRequire(ruft));
    return ist ? literal(n.arguments[0]) : undefined;
  };
  const erzeugtRequire = (n: ts.CallExpression): boolean => {
    const m = mittelVon(n.expression);
    return m?.modul === 'module' && m.mitglied === 'createRequire';
  };

  /** Welches Mittel bezeichnet dieser Ausdruck? Folgt `a ?? b`, `a || b`, `x ? a : b` und Klammern. */
  const mittelVon = (n: ts.Expression | undefined): Mittel | undefined => {
    if (!n) return undefined;
    if (ts.isIdentifier(n)) {
      if (bindung.has(n.text) || deklariert.has(n.text)) return bindung.get(n.text);
      return n.text === 'process' ? { modul: 'process', mitglied: '*' } : n.text === 'globalThis' ? { modul: 'global', mitglied: '*' } : undefined;
    }
    if (huelle(n)) return mittelVon((n as ts.ParenthesizedExpression).expression);
    if (ts.isBinaryExpression(n) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(n.operatorToken.kind))
      return mittelVon(n.right) ?? mittelVon(n.left);
    if (ts.isConditionalExpression(n)) return mittelVon(n.whenTrue) ?? mittelVon(n.whenFalse);
    if (ts.isPropertyAccessExpression(n)) {
      const o = mittelVon(n.expression);
      if (!o) return undefined;
      if (o.modul === 'global') return n.name.text === 'process' ? { modul: 'process', mitglied: '*' } : undefined;
      return o.mitglied === '*' ? { modul: o.modul, mitglied: n.name.text } : o;
    }
    const geladen = ladeAufruf(n);
    return geladen !== undefined && istEingebaut(geladen) ? { modul: ohneNode(geladen), mitglied: '*' } : undefined;
  };

  // Vorlauf: jeder Name, den die Datei selbst erklärt; alles andere ist ein globaler Name.
  const erklaert = (n: ts.Node): void => {
    const name = (n as ts.NamedDeclaration).name;
    if (name && ts.isIdentifier(name) && !ts.isPropertyAccessExpression(n) && !ts.isPropertyAssignment(n)) deklariert.add(name.text);
    ts.forEachChild(n, erklaert);
  };
  erklaert(baum);

  // Erster Durchgang: Bindungen (Importe und Umbenennungen), in Quellreihenfolge.
  const sammle = (n: ts.Node): void => {
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
      const spez = n.moduleSpecifier.text;
      const klausel = n.importClause;
      if (klausel?.phaseModifier === ts.SyntaxKind.TypeKeyword) return;
      paket(spez);
      if (!istEingebaut(spez)) return;
      const modul = ohneNode(spez);
      if (klausel?.name) binde(klausel.name, modul, '*');
      const b = klausel?.namedBindings;
      if (b && ts.isNamespaceImport(b)) binde(b.name, modul, '*');
      if (b && ts.isNamedImports(b)) for (const e of b.elements) if (!e.isTypeOnly) binde(e.name, modul, (e.propertyName ?? e.name).text);
      return;
    }
    if (ts.isExportDeclaration(n) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier) && !n.isTypeOnly) {
      const spez = n.moduleSpecifier.text;
      paket(spez);
      const art = istEingebaut(spez) ? klasseFuer(ohneNode(spez), '*') : undefined;
      if (art) melde(n, art, `${ohneNode(spez)} (re-export)`);
    }
    if ((ts.isVariableDeclaration(n) || ts.isParameter(n)) && n.initializer) {
      const m = mittelVon(n.initializer);
      if (ts.isIdentifier(n.name)) {
        if (m) binde(n.name, m.modul, m.mitglied);
      } else if (ts.isObjectBindingPattern(n.name) && m) {
        for (const e of n.name.elements) {
          const glied = (e.propertyName ?? e.name).getText();
          if (m.mitglied === '*') binde(e.name, m.modul, glied);
          // `const { CI } = process.env` liest den Namen an dieser Stelle.
          else if (m.modul === 'process' && m.mitglied === 'env') melde(e, 'umgebung', 'process.env', e.dotDotDotToken ? '*' : glied);
        }
      }
    }
    // Ein Parameter oder Feld vom Typ NodeJS.ProcessEnv ist die Umgebung, auch ohne `process`.
    if (ts.isParameter(n) && ts.isIdentifier(n.name) && /\bProcessEnv\b/.test(n.type?.getText() ?? '')) binde(n.name, 'process', 'env');
    ts.forEachChild(n, sammle);
  };
  sammle(baum);

  /** Erstes (oder zweites) Argument des Aufrufs, an dem der Verweis haengt: das Programm, das Signal, der Pfad. */
  function ziel(n: ts.Node, stelle = 0): string {
    let o = n;
    while (o.parent && ts.isPropertyAccessExpression(o.parent)) o = o.parent;
    const e = o.parent;
    if (e && (ts.isCallExpression(e) || ts.isNewExpression(e)) && e.expression === o) {
      const a = e.arguments?.[stelle];
      return a ? (pfadVon(a, quellen) ?? `\${${a.getText().slice(0, 60)}}`) : '';
    }
    return '(weitergereicht)';
  }

  /** Ein Verweis auf ein Mitglied eines eingebauten Moduls. */
  const verweis = (n: ts.Node, klasse: Zugriffsart | 'unklar', modul: string, mitglied: string): void => {
    const literalZiel = (): string => (klasse === 'datei' || klasse === 'signal' || klasse === 'programm' || klasse === 'netz' ? ziel(n) : '');
    melde(n, klasse, `${modul}.${mitglied}`, literalZiel());
    if (klasse === 'datei' && ZWEI_PFADE.has(mitglied)) melde(n, klasse, `${modul}.${mitglied}`, ziel(n, 1));
  };

  /** `process` oder ein Alias davon: es zählt das Mitglied. */
  const prozess = (n: ts.Identifier): void => {
    const e = n.parent;
    if (ts.isPropertyAccessExpression(e) && e.expression === n) {
      const glied = e.name.text;
      const klasse = prozessKlasse(glied);
      if (glied === 'env') meldeEnv(e);
      else if (klasse === 'signal') melde(n, klasse, `process.${glied}`, ziel(e));
      else if (klasse) melde(n, klasse, `process.${glied}`);
    } else if (!istUmbenennung(n)) melde(n, 'unklar', 'process', n.parent.getText().slice(0, 40));
  };

  /** `globalThis` oder ein Alias davon: es zählt das Mitglied. */
  const global = (n: ts.Identifier): void => {
    let e: ts.Node = aussen(n).parent;
    if (ts.isPropertyAccessExpression(e)) {
      const glied = e.name.text;
      if (glied === 'process') {
        const weiter = aussen(e).parent;
        if (ts.isPropertyAccessExpression(weiter)) {
          if (weiter.name.text === 'env') meldeEnv(weiter);
          else {
            const klasse = prozessKlasse(weiter.name.text);
            if (klasse) melde(n, klasse, `process.${weiter.name.text}`, ziel(weiter));
          }
        } else if (!istUmbenennung(e)) melde(n, 'unklar', 'globalThis.process');
      } else if (GLOBAL[glied]) melde(n, GLOBAL[glied], glied, ziel(e));
      else if (!GLOBAL_REIN.has(glied)) melde(n, 'unklar', `globalThis.${glied}`);
    } else if (!istUmbenennung(n)) melde(n, 'unklar', 'globalThis', e.getText().slice(0, 40));
  };

  /** Ein Name, den weder ein Import noch eine Deklaration der Datei erklärt. */
  const globalerName = (n: ts.Identifier): void => {
    const name = n.text;
    const e = n.parent;
    const zugriff = ts.isPropertyAccessExpression(e) && e.expression === n ? e.name.text : undefined;
    const ruft = (ts.isCallExpression(e) || ts.isNewExpression(e)) && e.expression === n;
    if (name === 'process') prozess(n);
    else if (name === 'globalThis') global(n);
    else if (name === 'require') {
      const aufruf = ruft ? e : zugriff === 'resolve' && ts.isCallExpression(e.parent) ? e.parent : undefined;
      if (!aufruf) melde(n, 'unklar', 'require');
      else if (literal((aufruf as ts.CallExpression).arguments[0]) === undefined) melde(n, 'nachladen', 'require', (aufruf as ts.CallExpression).arguments[0]?.getText());
      else if (zugriff === 'resolve') paket(literal((aufruf as ts.CallExpression).arguments[0])!);
    } else if (name === 'eval') melde(n, 'unklar', 'eval');
    else if (name === 'Function') {
      if (ruft) melde(n, 'unklar', 'Function');
    } else if (name === 'Date') {
      const ohneArgument = (ts.isNewExpression(e) || ts.isCallExpression(e)) && (e.arguments?.length ?? 0) === 0;
      if (ohneArgument || zugriff === 'now') melde(n, 'uhr', zugriff === 'now' ? 'Date.now' : 'new Date');
    } else if (name === 'Math') {
      if (zugriff === 'random') melde(n, 'zufall', 'Math.random');
    } else if (name === 'performance' && zugriff === 'now') melde(n, 'uhr', 'performance.now');
    else if (name === 'crypto' && zugriff && ZUFALL.has(zugriff)) melde(n, 'zufall', `crypto.${zugriff}`);
    else if (name === 'AbortSignal') {
      if (zugriff === 'timeout') melde(n, 'uhr', 'AbortSignal.timeout');
    } else if (GLOBAL[name]) melde(n, GLOBAL[name], name, ziel(n));
    else if (!GLOBAL_REIN.has(name)) melde(n, 'unklar', name);
  };

  /** `import.meta`: der eigene Ort ist frei; Auflösen eines festen Namens ist ein Import. */
  const meta = (n: ts.MetaProperty): void => {
    const e = n.parent;
    const glied = ts.isPropertyAccessExpression(e) ? e.name.text : undefined;
    if (glied === 'url' || glied === 'dirname' || glied === 'filename') return;
    if (glied === 'resolve' && ts.isCallExpression(e.parent)) {
      const spez = literal(e.parent.arguments[0]);
      if (spez === undefined) melde(n, 'nachladen', 'import.meta.resolve', e.parent.arguments[0]?.getText());
      else paket(spez);
    } else melde(n, 'unklar', `import.meta.${glied ?? '*'}`);
  };

  /** Ein Ladeaufruf, dessen Ergebnis keine Variable bindet: `require('fs').readFileSync(…)`. */
  const laden = (n: ts.CallExpression): void => {
    const spez = ladeAufruf(n);
    if (spez === undefined) {
      if (n.expression.kind === ts.SyntaxKind.ImportKeyword) melde(n, 'nachladen', 'import', n.arguments[0]?.getText());
      return;
    }
    paket(spez);
    const o = aussen(n);
    if (!istEingebaut(spez) || (ts.isVariableDeclaration(o.parent) && o.parent.initializer === o)) return;
    const glied = ts.isPropertyAccessExpression(o.parent) ? o.parent.name.text : '*';
    const klasse = klasseFuer(ohneNode(spez), glied);
    if (klasse) verweis(glied === '*' ? n : o.parent, klasse, ohneNode(spez), glied);
  };

  // Zweiter Durchgang: jeder Verweis auf ein Mittel.
  const suche = (n: ts.Node): void => {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || istTypknoten(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return;
    if (ts.isCallExpression(n)) laden(n);
    if (ts.isMetaProperty(n) && n.keywordToken === ts.SyntaxKind.ImportKeyword) meta(n);

    if (ts.isIdentifier(n) && !deklarationen.has(n) && !istName(n)) {
      const b = bindung.get(n.text);
      const e = n.parent;
      if (b) {
        const zugriff = ts.isPropertyAccessExpression(e) && e.expression === n ? e.name.text : undefined;
        const mitglied = b.mitglied === '*' && zugriff !== undefined ? zugriff : b.mitglied;
        if (b.modul === 'global') global(n);
        else if (b.modul === 'process' && b.mitglied === '*') prozess(n);
        else if (b.modul === 'process' && b.mitglied === 'env') meldeEnv(n);
        else if (b.modul === 'module' && b.mitglied === 'createRequire') {
          // Frei nur als `createRequire(…)('x')` (ein Import) oder `createRequire(…).resolve('x')`.
          const f = ts.isCallExpression(e) && e.expression === n ? e.parent : undefined;
          const aufgeloest = f && ts.isPropertyAccessExpression(f) && f.name.text === 'resolve' && ts.isCallExpression(f.parent) ? literal(f.parent.arguments[0]) : undefined;
          if (aufgeloest !== undefined) paket(aufgeloest);
          else if (!(f && ts.isCallExpression(f) && ladeAufruf(f) !== undefined)) melde(n, 'unklar', 'module.createRequire');
        } else {
          const klasse = klasseFuer(b.modul, mitglied);
          if (klasse) verweis(n, klasse, b.modul, mitglied);
        }
      } else if (!deklariert.has(n.text)) globalerName(n);
    }
    ts.forEachChild(n, suche);
  };

  /** `env`-Verweis: der Schluessel, falls er dasteht, sonst '*' (das ganze Objekt geht weiter). */
  function meldeEnv(ausdruck: ts.Node): void {
    const e = ausdruck.parent;
    let schluessel = '*';
    if (e && ts.isPropertyAccessExpression(e) && e.expression === ausdruck) schluessel = e.name.text;
    else if (e && ts.isElementAccessExpression(e) && e.expression === ausdruck) schluessel = literal(e.argumentExpression) ?? '*';
    // Eine Umbenennung (`const env = deps.env ?? process.env`) ist noch keine Benutzung.
    else if (istUmbenennung(ausdruck)) return;
    melde(ausdruck, 'umgebung', 'process.env', schluessel);
  }

  suche(baum);
  return { funde, pakete: [...pakete].sort() };
}

/** Ein Name, der nichts verweist: Eigenschaftsname, Deklarationsname, Schluessel eines Literals. */
function istName(n: ts.Identifier): boolean {
  const e = n.parent;
  if (ts.isPropertyAccessExpression(e)) return e.name === n;
  if (ts.isBindingElement(e)) return e.name === n || e.propertyName === n;
  if (ts.isBreakStatement(e) || ts.isContinueStatement(e) || ts.isLabeledStatement(e) || ts.isExportSpecifier(e)) return true;
  if (ts.isQualifiedName(e)) return true;
  if (ts.isShorthandPropertyAssignment(e)) return false;
  return (e as ts.NamedDeclaration).name === n;
}

interface Nutzung {
  von: string;
  aus: string;
  name: string;
  zeile: number;
}

/** Die Wert-Importe und Weiterreichungen einer Datei auf andere Dateien der Anfrage. */
function nutzungen(datei: string, baum: ts.SourceFile, quellen: Record<string, string>): Nutzung[] {
  const ziel = (spez: ts.Expression | undefined): string | undefined => {
    return spez && ts.isStringLiteralLike(spez) ? quellZiel(datei, spez.text, quellen) : undefined;
  };
  const alle: Nutzung[] = [];
  const merke = (aus: string | undefined, name: string, knoten: ts.Node) => {
    if (aus) alle.push({ von: datei, aus, name, zeile: baum.getLineAndCharacterOfPosition(knoten.getStart()).line + 1 });
  };
  /** Steht der Name irgendwo als Wert, nicht nur als Typ oder rechts von `instanceof`? */
  const alsWert = (lokal: string): boolean => {
    let wert = false;
    const gehe = (n: ts.Node): void => {
      if (wert || ts.isImportDeclaration(n) || istTypknoten(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return;
      if (ts.isIdentifier(n) && n.text === lokal && !istName(n)) {
        const e = n.parent;
        if (!(ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.InstanceOfKeyword && e.right === n)) wert = true;
      }
      ts.forEachChild(n, gehe);
    };
    gehe(baum);
    return wert;
  };
  const gehe = (n: ts.Node): void => {
    if (ts.isImportDeclaration(n) && n.importClause && n.importClause.phaseModifier !== ts.SyntaxKind.TypeKeyword) {
      const aus = ziel(n.moduleSpecifier);
      const b = n.importClause.namedBindings;
      if (b && ts.isNamespaceImport(b)) merke(aus, '*', n);
      if (b && ts.isNamedImports(b))
        for (const e of b.elements) if (!e.isTypeOnly && alsWert(e.name.text)) merke(aus, (e.propertyName ?? e.name).text, e);
    }
    if (ts.isExportDeclaration(n) && !n.isTypeOnly && n.exportClause && ts.isNamedExports(n.exportClause))
      for (const e of n.exportClause.elements) if (!e.isTypeOnly) merke(ziel(n.moduleSpecifier), (e.propertyName ?? e.name).text, e);
    if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) merke(ziel(n.arguments[0]), '*', n);
    ts.forEachChild(n, gehe);
  };
  gehe(baum);
  return alle;
}

/** Verträge (`z.…`) und die Listen ihrer Glieder (`[…] as const satisfies …`) sind frei. */
function istVertrag(baum: ts.SourceFile, name: string): boolean {
  return baum.statements.some(
    (s) =>
      ts.isVariableStatement(s) &&
      s.declarationList.declarations.some(
        (d) => d.name.getText() === name && !!d.initializer && /^z\b|\bsatisfies\b[^;]*\bkeyof\b/.test(d.initializer.getText()),
      ),
  );
}

/** Die Parameterliste der Deklaration `name` oder `Traeger.glied`; undefined, wenn sie keine Funktion ist. */
function parameter(baum: ts.SourceFile, name: string): number | undefined {
  const [kopf, glied] = name.split('.');
  let gefunden: ts.SignatureDeclaration | undefined;
  const funktion = (n: ts.Node | undefined): ts.SignatureDeclaration | undefined => {
    if (!n) return undefined;
    if (ts.isSatisfiesExpression(n) || ts.isAsExpression(n)) return funktion(n.expression);
    return ts.isFunctionLike(n) ? n : undefined;
  };
  const gehe = (n: ts.Node): void => {
    if (gefunden) return;
    const benannt = (ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n) || ts.isVariableDeclaration(n) || ts.isMethodDeclaration(n)) && n.name?.getText() === kopf;
    if (benannt && glied === undefined) {
      if (ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n)) gefunden = n;
      else if (ts.isVariableDeclaration(n)) gefunden = funktion(n.initializer);
      else if (ts.isClassDeclaration(n)) gefunden = n.members.find(ts.isConstructorDeclaration);
    } else if (benannt && ts.isClassDeclaration(n)) {
      gefunden = n.members.find((m): m is ts.MethodDeclaration => ts.isMethodDeclaration(m) && m.name.getText() === glied);
    }
    ts.forEachChild(n, gehe);
  };
  gehe(baum);
  return gefunden?.parameters.filter((p) => p.name.getText() !== 'this').length;
}

/** `<ordner>/*` deckt den Ordner und alles darunter, sonst zählt der Pfad wörtlich. */
const passt = (muster: string, pfad: string): boolean =>
  muster.endsWith('/*') ? pfad === muster.slice(0, -2) || pfad.startsWith(muster.slice(0, -1)) : posix.normalize(muster) === pfad;

/** Der Sammel-Export: Er veröffentlicht, er benutzt nicht. */
const SAMMEL_EXPORT = 'src/index.ts';
const modulVon = (datei: string): string => (datei.split('/').length > 2 ? datei.split('/')[1] : '');

/** Der Adapter: Rahmen und Quelltexte rein, Verstösse und Grenzen der Prüfung raus. */
export function pruefeRahmen({ rahmen, quellen, abhaengigkeiten }: PruefAnfrage): PruefErgebnis {
  const dateien = Object.keys(quellen).sort();
  const baeume = new Map(dateien.map((d) => [d, ts.createSourceFile(d, quellen[d], ts.ScriptTarget.Latest, true)]));
  const alle = dateien.flatMap((d) => (d === SAMMEL_EXPORT ? [] : nutzungen(d, baeume.get(d)!, quellen)));

  const eigene = new Map<string, Kasten[]>();
  for (const k of rahmen.kaesten) eigene.set(k.datei, [...(eigene.get(k.datei) ?? []), k]);
  /** Die Boxen einer Datei: ihre eigenen, sonst die aller Dateien, die sie benutzen. */
  const boxen = (datei: string, gesehen = new Set<string>()): Kasten[] => {
    if (eigene.has(datei)) return eigene.get(datei)!;
    gesehen.add(datei);
    return [...new Set(alle.filter((n) => n.aus === datei && !gesehen.has(n.von)).flatMap((n) => boxen(n.von, gesehen)))];
  };
  const funcs = (k: Kasten[]) => [...new Set(k.map((x) => x.func))].sort();

  const verstoesse: Verstoss[] = [];
  const ungeprueft: PruefErgebnis['ungeprueft'] = [];
  const eingetragen = new Set(abhaengigkeiten);
  for (const datei of dateien) {
    const hier = boxen(datei);
    const erlaubt = hier.flatMap((k) => k.erlaubt);
    const { funde, pakete } = zaehleAussenzugriffe(quellen[datei], datei, quellen);
    for (const p of pakete) {
      if (eingetragen.has(p)) ungeprueft.push({ datei, was: `fremdes Paket ${p}` });
      else verstoesse.push({ art: 'zugriff', datei, zeile: 0, mittel: `Paket ${p}`, fehlt: 'ein Eintrag im Paketmanifest', funcs: funcs(hier) });
    }
    for (const f of funde) {
      const passend = erlaubt.filter((e) => e.art === f.klasse);
      const melde = (fehlt: string) =>
        verstoesse.push({ art: 'zugriff', datei, zeile: f.zeile, mittel: `${f.mittel} ${f.ziel}`.trim(), fehlt, funcs: funcs(hier) });
      const oder = (form: string) => `[erlaubt ${form}] oder ein Fluss zu einem Akteur mit [zugriff ${f.klasse}]`;
      if (f.klasse === 'unklar') melde('das Mittel ist unbekannt und nicht erlaubbar');
      else if (passend.length === 0) melde(oder(f.klasse));
      else if (f.klasse === 'umgebung') {
        // Ein Name braucht genau diesen Namen; ohne Ziel zählt die Angabe zum Prozess.
        const name = f.mittel === 'process.env' ? f.ziel : undefined;
        if (!passend.some((e) => e.ziel === name)) melde(`[erlaubt umgebung${name === undefined ? '' : ` ${name}`}]`);
      } else if (f.klasse === 'datei' && !passend.some((e) => e.ziel === undefined || e.ziel === '*')) {
        if (f.ziel === '' || f.ziel === '(weitergereicht)' || f.ziel.startsWith('${')) ungeprueft.push({ datei, was: `berechneter Pfad an ${f.mittel}` });
        else if (!passend.some((e) => passt(e.ziel!, f.ziel))) melde(`[erlaubt datei ${f.ziel}]`);
      }
    }
  }

  const frei = new Set(rahmen.frei.map((f) => `${f.datei}#${f.name}`));
  const bloecke = (k: Kasten[]) => new Set(k.map((x) => x.block));
  for (const n of alle) {
    if (frei.has(`${n.aus}#${n.name}`) || (eigene.get(n.aus) ?? []).some((k) => k.name === n.name)) continue;
    if (istVertrag(baeume.get(n.aus)!, n.name)) continue;
    const quelle = bloecke(boxen(n.aus));
    const nutzer = boxen(n.von);
    const gemeinsam = nutzer.length === 0 || [...bloecke(nutzer)].some((b) => quelle.has(b));
    if (modulVon(n.von) === modulVon(n.aus) && gemeinsam) continue;
    verstoesse.push({
      art: 'nutzung',
      datei: n.von,
      zeile: n.zeile,
      mittel: `${n.name} aus ${n.aus}`,
      fehlt: 'Funktion mit Fluss: ein Wert verlässt seinen Block oder sein Modul',
      funcs: funcs(nutzer),
    });
  }

  for (const k of rahmen.kaesten) {
    const baum = baeume.get(k.datei);
    const zahl = baum && parameter(baum, k.name);
    const hoechstens = k.eingaenge > 0 ? 1 : 0;
    if (zahl !== undefined && zahl > hoechstens)
      verstoesse.push({
        art: 'signatur',
        datei: k.datei,
        zeile: 0,
        mittel: `${k.name} nimmt ${zahl} Parameter`,
        fehlt: hoechstens ? 'ein Feld im Vertrag der Anfrage' : 'ein eingehender Fluss',
        funcs: [k.func],
      });
  }

  const geteilt = [...eigene]
    .filter(([datei, k]) => k.length > 1 && datei in quellen)
    .map(([datei, k]) => ({ datei, funcs: funcs(k) }))
    .sort((a, b) => a.datei.localeCompare(b.datei));
  return { verstoesse, ungeprueft, geteilt };
}
