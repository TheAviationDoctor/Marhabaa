// Node 20+: tests the actual functions extracted from the single-file application.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
function section(start, end) {
  const a = script.indexOf(start);
  const b = script.indexOf(end, a);
  assert.ok(a >= 0 && b > a, 'Expected application functions');
  return script.slice(a, b);
}
function api() {
  const context = vm.createContext({
    crypto: webcrypto, TextEncoder, TextDecoder, Uint8Array, URL, btoa, atob,
    location: { href: 'https://example.org/' },
    providers: { duckduckgo: [], claude: [] }
  });
  vm.runInContext(section('function safeUrl(', 'function loadSettings(') +
    section('const MAX_PROFILE_BYTES', 'function openProfileDB(') +
    '\nthis.api = { packProfile, unpackProfile, encryptProfile, decryptProfile, importProfileKey, base64url, unbase64url, parseEnvelope, fingerprint };', context);
  return context.api;
}
const fixture = {
  name: 'Sample User',
  provider: 'claude', motion: false,
  bookmarks: [
    { name: 'Alpha Example', url: 'https://alpha.example/', icon: 'data:image/png;base64,iVBORw0KGgo=' },
    { name: 'Beta Example', url: 'https://beta.example/', icon: 'data:image/png;base64,iVBORw0KGgo=' }
  ]
};
test('whole inline script parses', () => { new vm.Script(script); });
test('AES-GCM roundtrip and deduplicated icons', async () => {
  const a = api();
  const key = await a.importProfileKey(webcrypto.getRandomValues(new Uint8Array(32)));
  assert.equal(key.extractable, false);
  const packed = a.packProfile(fixture);
  assert.equal(packed.icons.length, 1);
  const envelope = await a.encryptProfile(key, packed);
  assert.ok(!JSON.stringify(envelope).includes('alpha.example'));
  assert.ok(!JSON.stringify(envelope).includes('Sample User'));
  const restored = await a.decryptProfile(key, envelope);
  assert.deepEqual(JSON.parse(JSON.stringify(restored)), fixture);
  const next = await a.encryptProfile(key, packed);
  assert.notEqual(next.iv, envelope.iv);
  assert.notEqual(await a.fingerprint(next), await a.fingerprint(envelope));
});
test('rejects wrong key, tampering, bad version and invalid key length', async () => {
  const a = api();
  const key = await a.importProfileKey(webcrypto.getRandomValues(new Uint8Array(32)));
  const other = await a.importProfileKey(webcrypto.getRandomValues(new Uint8Array(32)));
  const envelope = await a.encryptProfile(key, a.packProfile(fixture));
  await assert.rejects(a.decryptProfile(other, envelope));
  const bytes = a.unbase64url(envelope.ciphertext, 1024 * 1024);
  bytes[0] ^= 1;
  await assert.rejects(a.decryptProfile(key, { ...envelope, ciphertext: a.base64url(bytes) }));
  await assert.rejects(a.decryptProfile(key, { ...envelope, version: 2 }));
  await assert.rejects(a.importProfileKey(new Uint8Array(4)));
  assert.throws(() => a.unbase64url('not+base64', 32));
});
test('rejects unsafe URLs and remote icons from authenticated data', () => {
  const a = api();
  const result = a.unpackProfile({
    schema: 1, provider: 'unknown', motion: true,
    icons: ['https://example.org/icon.png'],
    bookmarks: [
      { name: 'Unsafe', url: 'javascript:alert(1)', iconId: 0 },
      { name: 'Safe', url: 'https://example.org/', iconId: 0 }
    ]
  });
  assert.equal(result.provider, 'duckduckgo');
  assert.equal(result.bookmarks.length, 1);
  assert.equal(result.bookmarks[0].icon, undefined);
});

test('older profile without a name remains compatible', () => {
  const a = api();
  const packed = a.packProfile(fixture);
  delete packed.name;
  assert.equal(a.unpackProfile(packed).name, '');
});
