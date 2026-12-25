/**
 * CR-GC-1179 — `ConfigError`: der Abbruch beim Laden der Config trägt den Pfad der Datei und den Grund.
 *
 * Die Klasse selbst (Name, Pfad, Meldung mit Pfad vorn) und der Weg, auf dem sie entsteht:
 * `loadGraphcodeConfig` an echten Dateien im Wegwerf-Verzeichnis, je Grund einer.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ConfigError, ConfigErrorSchema, CONFIG_FILENAME, loadGraphcodeConfig } from '../src/kernel/config.js';

function fange(f: () => unknown): unknown {
  try {
    f();
  } catch (err) {
    return err;
  }
  throw new Error('kein Fehler geworfen');
}

describe('ConfigError', () => {
  it('ist ein Error mit eigenem Namen, dem Pfad und einer Meldung, die mit dem Pfad beginnt', () => {
    const err = new ConfigError({ path: '/a/b/graphcode.config.jsonc', message: 'Grund X' });
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(ConfigError);
    expect(err.name).toBe('ConfigError');
    expect(err.path).toBe('/a/b/graphcode.config.jsonc');
    expect(err.message).toBe('/a/b/graphcode.config.jsonc: Grund X');
    expect(ConfigErrorSchema.safeParse(err).success).toBe(true);
  });

  it('das Schema nimmt nur ConfigError an: anderer Name, fehlender Pfad', () => {
    expect(ConfigErrorSchema.safeParse({ name: 'Error', path: '/p', message: '/p: x' }).success).toBe(false);
    expect(ConfigErrorSchema.safeParse({ name: 'ConfigError', message: 'x' }).success).toBe(false);
  });

  describe('entsteht beim Laden', () => {
    let root: string;
    beforeEach(() => {
      root = mkdtempSync(join(tmpdir(), 'graphcode-config-error-'));
    });
    afterEach(() => rmSync(root, { recursive: true, force: true }));
    const datei = (): string => join(root, CONFIG_FILENAME);

    it('für eine Datei, die kein JSONC ist: mit dem Pfad der Datei und dem Grund', () => {
      writeFileSync(datei(), '{ "metricPolicy": ');
      const err = fange(() => loadGraphcodeConfig(root)) as ConfigError;
      expect(err).toBeInstanceOf(ConfigError);
      expect(err.path).toBe(datei());
      expect(err.message.startsWith(`${datei()}: invalid JSONC`)).toBe(true);
      expect(ConfigErrorSchema.safeParse(err).success).toBe(true);
    });

    it('für eine Datei, die dem Schema widerspricht: mit dem Pfad und dem Feld', () => {
      writeFileSync(datei(), JSON.stringify({ frameTextLanguage: 'fr' }));
      const err = fange(() => loadGraphcodeConfig(root)) as ConfigError;
      expect(err).toBeInstanceOf(ConfigError);
      expect(err.path).toBe(datei());
      expect(err.message).toContain('does not match GraphcodeConfigSchema');
      expect(err.message).toContain('frameTextLanguage');
    });

    it('für einen Pfad, den es gibt und der sich nicht lesen lässt: not readable, nicht der Standard', () => {
      mkdirSync(datei());
      const err = fange(() => loadGraphcodeConfig(root)) as ConfigError;
      expect(err).toBeInstanceOf(ConfigError);
      expect(err.path).toBe(datei());
      expect(err.message).toContain('not readable');
    });
  });
});
