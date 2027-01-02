#!/usr/bin/env node
/**
 * cli.ts — the `graphcode` binary: startet `main` aus `surface/cli-dispatch.ts`, sonst nichts (CR-GC-1254).
 *
 * @author andreas@siglochconsulting
 */
import { main } from './surface/cli-dispatch.js';

void main();
