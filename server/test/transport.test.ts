import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

process.env.MYSQL_URL = 'mysql://u:p@127.0.0.1:3306/x';
process.env.MONGO_URL = 'mongodb://127.0.0.1:27017/x';
const { createApp } = await import('../src/http/app.js');

const start = (mcpEnabled: boolean) => new Promise<{ url: string; close: () => void }>((resolve) => {
  const s = createApp({ mcpEnabled }).listen(0, () =>
    resolve({ url: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, close: () => s.close() }));
});
const initialize = { jsonrpc: '2.0', id: 1, method: 'initialize', params: {
  protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '1' } } };
const post = (url: string, body: unknown, headers: Record<string, string> = {}) => fetch(`${url}/mcp`, {
  method: 'POST', body: JSON.stringify(body),
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers } });

describe('MCP transport (Phase 2)', () => {
  let on: Awaited<ReturnType<typeof start>>, off: typeof on;
  before(async () => { on = await start(true); off = await start(false); });
  after(() => { on.close(); off.close(); });

  it('is not mounted when MCP is disabled', async () => assert.equal((await post(off.url, initialize)).status, 404));
  it('rejects requests without a token', async () => {
    const res = await post(on.url, initialize);
    assert.equal(res.status, 401);
    assert.equal(res.headers.get('www-authenticate'), 'Bearer');
  });
  it('rejects a made-up token (deny by default until Phase 3)', async () =>
    assert.equal((await post(on.url, initialize, { authorization: 'Bearer abc' })).status, 401));
  it('only allows POST', async () => assert.equal((await fetch(`${on.url}/mcp`)).status, 405));
  it('keeps the health route working', async () => assert.equal((await fetch(`${on.url}/healthz`)).status, 200));
});
