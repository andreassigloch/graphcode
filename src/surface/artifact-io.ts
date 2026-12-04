/**
 * artifact-io.ts — die zwei Schreib-/Loeschhilfen des Installers (CR-GC-1079, aus scaffold.ts).
 * Beide melden in das `InstallResult` (SCHEMA-install-result), das scaffold.ts besitzt.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { InstallResult } from './scaffold.js';

/** Idempotently write `content` to `abs`; push the repo-relative path to created/updated. */
export function writeArtifact(
  abs: string,
  rel: string,
  content: string,
  res: InstallResult,
): void {
  const exists = existsSync(abs);
  // Idempotent: re-writing identical content still counts as the artifact being
  // present; we report created on first appearance, updated otherwise.
  const current = exists ? readFileSync(abs, 'utf8') : null;
  if (current === content) {
    // No change needed — but still owned. Report as preserved so re-running init
    // is observably stable (REQ-install-idempotent).
    res.preserved.push(rel);
    return;
  }
  writeFileSync(abs, content, 'utf8');
  (exists ? res.updated : res.created).push(rel);
}

/** Delete `abs` if present; record the repo-relative path as removed. */
export function removeArtifact(abs: string, rel: string, res: InstallResult): void {
  if (!existsSync(abs)) return;
  rmSync(abs, { recursive: true, force: true });
  res.removed.push(rel);
}
