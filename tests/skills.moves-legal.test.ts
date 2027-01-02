/**
 * TEST-skill-moves-are-legal (CR-GC-1276) — jede Kante, die ein Skilltext anzulegen anweist, lässt
 * die Grammatik zu.
 *
 * Gelesen werden die echten Dateien unter `.claude/commands`. Geprüft sind die Anweisungszeilen in
 * Format-E (`+ QUELLE -art-> ZIEL[, ZIEL]`); Anweisungen in Fließtext erfasst der Test nicht.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ElementType, isValidTrace } from '@sigloch/contracts/se';

const ROOT = join(__dirname, '..', '.claude', 'commands');
const TYPEN = ElementType.options.join('|');
/** `REQ`, `REQ-slug`, `REQ-<platz halter>`, `<UC>` oder `<UC>-<x>`. */
const ENDE = `(?:<(?:${TYPEN})>|(?:${TYPEN})\\b)(?:-(?:<[^>]*>|[^\\s,\`|<\\]]+)+)?`;
const ZEILE = new RegExp(`\\+ (${ENDE}) -([a-z]+)-> (${ENDE}(?:, *${ENDE})*)`, 'g');
const typVon = (ende: string): string => ende.match(new RegExp(TYPEN))![0];

interface Zug {
  ort: string;
  source: string;
  type: string;
  target: string;
}

/** Legal, wenn die Grammatik das Paar mit irgendeiner Anforderungsart bzw. Beschriftung zulässt. */
function legal({ source, type, target }: Zug): boolean {
  const varianten = [
    {},
    { targetKinds: ['functional'] },
    { targetKinds: ['non-functional'] },
    { label: 'depends-on' },
  ];
  return varianten.some((v) => isValidTrace({ source, type, target, ...v } as Parameters<typeof isValidTrace>[0]));
}

function dateien(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? dateien(join(dir, e.name)) : e.name.endsWith('.md') ? [join(dir, e.name)] : [],
  );
}

const zuege: Zug[] = dateien(ROOT).flatMap((datei) =>
  readFileSync(datei, 'utf8')
    .split('\n')
    .flatMap((zeile, i) =>
      [...zeile.matchAll(ZEILE)].flatMap(([, quelle, type, ziele]) =>
        ziele!.split(',').map((ziel) => ({
          ort: `${relative(ROOT, datei)}:${i + 1}`,
          source: typVon(quelle!),
          type: type!,
          target: typVon(ziel.trim()),
        })),
      ),
    ),
);

describe('TEST-skill-moves-are-legal: kein Skilltext weist einen unzulässigen Zug an', () => {
  it('die Skilltexte enthalten Anweisungszeilen', () => {
    expect(new Set(zuege.map((z) => z.ort.split(':')[0])).size).toBeGreaterThan(5);
  });

  it('jede angewiesene Kante ist in der Grammatik zulässig', () => {
    const verboten = zuege.filter((z) => !legal(z)).map((z) => `${z.ort}: ${z.source} -${z.type}-> ${z.target}`);
    expect(verboten).toEqual([]);
  });
});
