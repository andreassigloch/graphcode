/**
 * CR-GC-1179 — `neuesteAenderung(root)`: die neueste Dateiänderung unter einem Verzeichnis, rekursiv.
 *
 * Echte Dateien im Wegwerf-Verzeichnis mit gesetzten Zeiten (Stellgröße), kein Mock. Die Zeiten
 * liegen weit in der Vergangenheit: Verzeichnisse tragen die Anlegezeit von jetzt — zählten sie mit,
 * wäre das Ergebnis nie eine der gesetzten Dateizeiten.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { neuesteAenderung, NeuesteAenderungAntwortSchema } from '../src/kernel/build-stamp.js';

const SEKUNDEN = { a: 1_000_000_000, b: 1_500_000_000, c: 1_200_000_000 };

function setze(datei: string, sekunden: number): void {
  writeFileSync(datei, 'x');
  utimesSync(datei, sekunden, sekunden);
}

describe('neuesteAenderung', () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'graphcode-neueste-'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('nennt die Zeit der neuesten Datei in Millisekunden, auch aus der Tiefe', () => {
    mkdirSync(join(dir, 'tief', 'tiefer'), { recursive: true });
    setze(join(dir, 'a.js'), SEKUNDEN.a);
    setze(join(dir, 'tief', 'b.js'), SEKUNDEN.b);
    setze(join(dir, 'tief', 'tiefer', 'c.js'), SEKUNDEN.c);
    const ergebnis = neuesteAenderung(dir);
    expect(ergebnis).toBe(SEKUNDEN.b * 1000);
    expect(NeuesteAenderungAntwortSchema.safeParse(ergebnis).success).toBe(true);
  });

  it('folgt der Stellgröße: wird die tiefste Datei neuer, steigt das Ergebnis darauf', () => {
    mkdirSync(join(dir, 'tief', 'tiefer'), { recursive: true });
    setze(join(dir, 'a.js'), SEKUNDEN.a);
    setze(join(dir, 'tief', 'tiefer', 'c.js'), SEKUNDEN.c);
    expect(neuesteAenderung(dir)).toBe(SEKUNDEN.c * 1000);
    utimesSync(join(dir, 'tief', 'tiefer', 'c.js'), SEKUNDEN.b, SEKUNDEN.b);
    expect(neuesteAenderung(dir)).toBe(SEKUNDEN.b * 1000);
  });

  it('nennt 0 — die Abwesenheit eines Messwerts — für ein Verzeichnis, das es nicht gibt, ohne Datei oder eine Datei statt eines Verzeichnisses', () => {
    expect(neuesteAenderung(join(dir, 'gibtsnicht'))).toBe(0);
    mkdirSync(join(dir, 'leer'));
    expect(neuesteAenderung(join(dir, 'leer'))).toBe(0);
    setze(join(dir, 'datei.js'), SEKUNDEN.a);
    expect(neuesteAenderung(join(dir, 'datei.js'))).toBe(0);
  });
});
