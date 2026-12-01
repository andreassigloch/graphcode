/**
 * Lese-Protokoll einer Testdatei (CR-GC-1034) — als `--require` in JEDEN Node-Prozess des Laufs
 * geladen (NODE_OPTIONS erbt sich auf Worker und Kindprozesse).
 *
 * Schreibt je INHALTS-Zugriff auf eine Datei des Repos eine Zeile (repo-relativer Pfad) nach
 * TRACE_OUT. Gezaehlt wird, was den Inhalt liefert: lesen, oeffnen, kopieren, Verzeichnis listen,
 * Existenz pruefen. NICHT gezaehlt wird `stat`: `build-stamp.ts` fragt so das Aenderungsdatum jeder
 * Datei in `src/` ab, ohne einen Inhalt zu lesen — das waere Rauschen an rund 100 Tests.
 * git-Aufrufe im Repo selbst (`git show HEAD:docs/graph/...`) lesen am Dateisystem vorbei; sie
 * zaehlen mit den Pfaden ihrer Argumente.
 *
 * Verzeichnis-Listings (`readdir`, `opendir`) zaehlen nur, wenn Repo-Code sie aufruft (CR-GC-1048): vitest listet
 * `tests/` selbst, in jedem Lauf. Eine Zeile `dir/` sagt: dieser Test haengt davon ab, welche Dateien in `dir`
 * liegen, eine NEUE Datei dort aendert sein Ergebnis.
 *
 * Welche Pfade die Modell-Spur ausloesen, entscheidet nicht diese Datei, sondern
 * `isModelLanePath` in model-test-set.mjs — hier wird nur protokolliert.
 *
 * @author andreas@siglochconsulting
 */
const fs = require('fs');
const path = require('path');
const childProcess = require('child_process');

const REPO = process.env.TRACE_REPO;
const OUT = process.env.TRACE_OUT;

if (REPO && OUT) {
  const seen = new Set();
  const append = fs.appendFileSync;
  const note = (rel) => {
    if (seen.has(rel)) return;
    seen.add(rel);
    try {
      append(OUT, rel + '\n');
    } catch {
      /* Ziel verschwunden: der Lauf ist vorbei */
    }
  };
  const noteAbs = (p, dir) => {
    if (typeof p !== 'string' && !(p instanceof URL) && !Buffer.isBuffer(p)) return;
    const abs = path.resolve(p instanceof URL ? p.pathname : String(p));
    const rel = path.relative(REPO, abs);
    if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) note(rel.split(path.sep).join('/') + (dir ? '/' : ''));
  };
  // Ruft Repo-Code (nicht nur node_modules) den Aufruf auf? Der Stapel ist zum Aufrufzeitpunkt vollstaendig.
  const vonRepoCode = () => {
    const limit = Error.stackTraceLimit;
    Error.stackTraceLimit = 60;
    const stack = String(new Error().stack);
    Error.stackTraceLimit = limit;
    const prefix = REPO.split(path.sep).join('/') + '/';
    return stack.split('\n').some((l) => {
      const m = l.match(/\(?(?:file:\/\/)?(\/[^():]+)/);
      return m !== null && m[1].startsWith(prefix) && !m[1].includes('/node_modules/') && m[1] !== __filename;
    });
  };
  const wrap = (obj, name, listing) => {
    const orig = obj[name];
    if (typeof orig !== 'function') return;
    obj[name] = function (p, ...rest) {
      if (!listing) noteAbs(p);
      else if (vonRepoCode()) noteAbs(p, true);
      return orig.call(this, p, ...rest);
    };
  };
  const LISTING = new Set(['readdirSync', 'readdir', 'opendirSync', 'opendir']);
  for (const n of ['readFileSync', 'readFile', 'openSync', 'open', 'createReadStream', 'readdirSync', 'readdir', 'opendirSync', 'opendir', 'copyFileSync', 'copyFile', 'cpSync', 'cp', 'existsSync']) wrap(fs, n, LISTING.has(n));
  for (const n of ['readFile', 'open', 'readdir', 'opendir', 'copyFile', 'cp']) wrap(fs.promises, n, LISTING.has(n));

  // git im Repo selbst: die Pfad-Argumente (auch `rev:pfad`) zaehlen als gelesen.
  const gitInRepo = (cmd, args, opts) => {
    if (String(cmd) !== 'git' || !Array.isArray(args) || args.includes('-C')) return;
    const cwd = path.resolve((opts && opts.cwd) || process.cwd());
    if (cwd !== path.resolve(REPO)) return;
    for (const a of args) {
      const p = String(a).replace(/^[^:]*:(?=[^/])/, '');
      if (/^[\w.-]+(\/[\w.*-]+)+$/.test(p)) note(p);
    }
  };
  for (const n of ['spawn', 'spawnSync', 'execFile', 'execFileSync']) {
    const orig = childProcess[n];
    childProcess[n] = function (cmd, args, opts, ...rest) {
      gitInRepo(cmd, args, Array.isArray(args) ? opts : args);
      return orig.call(this, cmd, args, opts, ...rest);
    };
  }
  require('module').syncBuiltinESMExports();
}
