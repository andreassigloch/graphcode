/**
 * Die Probe an einen vermerkten Viewer: welches Repo bedient er (REQ-viewer-auskunft).
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, afterEach } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { viewerProbe } from '../src/surface/gve.js';

describe('Viewer-Probe', () => {
  let server: Server | undefined;
  afterEach(() => new Promise<void>((fertig) => (server ? server.close(() => fertig()) : fertig())));

  async function viewer(status: number, body: string): Promise<string> {
    server = createServer((req, res) => {
      res.writeHead(req.url === '/api/config' ? status : 404).end(body);
    });
    await new Promise<void>((bereit) => server!.listen(0, '127.0.0.1', bereit));
    return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  }

  it('nennt das Repo, das der Viewer bedient', async () => {
    const url = await viewer(200, JSON.stringify({ repoRoot: '/ein/repo' }));
    expect(await viewerProbe({ url })).toEqual({ servedBy: '/ein/repo' });
  });

  it('meldet einen Viewer ohne Repo-Angabe mit servedBy null', async () => {
    const url = await viewer(200, '{}');
    expect(await viewerProbe({ url })).toEqual({ servedBy: null });
  });

  it('liest eine Antwort mit Fehlerstatus als Viewer ohne Repo-Angabe', async () => {
    const url = await viewer(500, '');
    expect(await viewerProbe({ url })).toEqual({ servedBy: null });
  });

  it('liefert null, wenn niemand antwortet', async () => {
    const url = await viewer(200, '{}');
    await new Promise<void>((fertig) => server!.close(() => fertig()));
    server = undefined;
    expect(await viewerProbe({ url: `${url}/` })).toBeNull();
  });
});
