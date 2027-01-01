#!/usr/bin/env node
/**
 * cli.ts — the `graphcode` binary: startet `main` aus `surface/cli-dispatch.ts`, sonst nichts (CR-GC-1254).
 *
 * @author andreas@siglochconsulting
 */
import { main } from './surface/cli-dispatch.js';

main().catch((err: unknown) => {
  process.stderr.write(`graphcode: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
