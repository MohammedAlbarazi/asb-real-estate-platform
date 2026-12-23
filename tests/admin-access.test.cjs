/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS test loader for isolated application TS. */
/* Run: node --test tests/admin-access.test.cjs
 * Real isolated SQLite database; only framework request context/storage are mocked.
 * No production credentials, database, network, or environment file is used.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');
const { PrismaClient } = require('@prisma/client');
const root = path.resolve(__dirname, '..');

// Load application TS with injectable request boundaries, without a test dependency.
function appLoader(mocks) {
  const cache = new Map();
  function load(file) {
    file = path.resolve(root, file);
    if (!path.extname(file)) file += fs.existsSync(file + '.ts') ? '.ts' : '.tsx';
    if (cache.has(file)) return cache.get(file).exports;
    const mod = { exports: {} }; cache.set(file, mod);
    const localRequire = (name) => {
      if (name in mocks) return mocks[name];
      if (name.startsWith('@/')) return load(name.slice(2));
      if (name.startsWith('.')) {
        const absolute = path.resolve(path.dirname(file), name);
        const alias = '@/' + path.relative(root, absolute).split(path.sep).join('/');
        return alias in mocks ? mocks[alias] : load(absolute);
      }
      return require(name);
    };
    const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    }).outputText;
    new Function('require', 'module', 'exports', code)(localRequire, mod, mod.exports);
    return mod.exports;
  }
  return load;
}
const form = values => { const f = new FormData(); for (const [k, v] of Object.entries(values)) f.set(k, String(v)); return f; };

test('individual accounts, owner authorization, revocation and audit integration', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asb-admin-test-'));
  const dbPath = path.join(dir, 'test.db');
  execFileSync('python', ['-c', 'import sqlite3,sys; c=sqlite3.connect(sys.argv[1]); c.executescript(open(sys.argv[2], encoding="utf-8-sig").read()); c.close()', dbPath, path.join(root, 'prisma/d1-schema.sql')]);
  const db = new PrismaClient({ datasources: { db: { url: `file:${dbPath.replaceAll('\\', '/')}` } } });
  let cookie;
  let rateAllowed = true;
  const navigation = {
    redirect: url => { throw Object.assign(new Error('redirect'), { url }); },
    notFound: () => { throw Object.assign(new Error('not found'), { status: 404 }); },
  };
  const load = appLoader({
    '@/lib/db': { getDb: async () => db },
    '@/lib/rate-limit': { consume: async () => rateAllowed, release: async () => {}, clientKey: () => 'test' },
    'next/headers': { headers: async () => new Headers(), cookies: async () => ({
      get: () => cookie ? { value: cookie } : undefined,
      set: (_name, value, options) => { assert.equal(options.httpOnly, true); assert.equal(options.secure, true); cookie = value; },
      delete: () => { cookie = undefined; },
    }) },
    'next/navigation': navigation,
    'next/cache': { revalidatePath: () => {} },
    '@/lib/storage': { MAX_FILES: 8, deletePropertyImageObject: async () => {},
      describePending: async () => null, discardPendingUpload: async () => {},
      isImageMimeType: () => true, promoteUpload: async () => {} },
  });
  const passwords = load('lib/password.ts');
  const policy = load('lib/admin-policy.ts');
  const auth = load('lib/auth.ts');
  const team = load('app/actions/team.ts');
  const admin = load('app/actions/admin.ts');
  const properties = load('app/actions/properties.ts');
  const activity = load('lib/activity.ts');
  const secret = 'test-only-long-password-782!';
  process.env.ADMIN_USERNAME = 'owner';
  process.env.ADMIN_PASSWORD_HASH = passwords.hashPassword(secret);
  let owner, editor, ownerToken, editorToken;
  try {
    await t.test('password verification rejects malformed hashes and wrong passwords', () => {
      assert.equal(passwords.verifyPassword(secret, process.env.ADMIN_PASSWORD_HASH), true);
      assert.equal(passwords.verifyPassword('wrong', process.env.ADMIN_PASSWORD_HASH), false);
      assert.equal(passwords.verifyPassword(secret, 'scrypt:00:00'), false);
      assert.equal(policy.isOwner({ id: 'other', sub: 'owner', role: 'OWNER' }), false);
      assert.equal(policy.validNewPassword('short'), false);
    });
    await t.test('only valid existing owner credentials bootstrap the fixed owner', async () => {
      assert.equal(await auth.verifyCredentials('owner', 'wrong'), null);
      assert.equal(await db.adminUser.count(), 0);
      owner = await auth.verifyCredentials('OWNER', secret);
      assert.equal(owner.id, policy.OWNER_ID);
      await auth.startSession(owner); ownerToken = cookie;
      assert.equal(policy.isOwner(await auth.requireOwner()), true);
      assert.notEqual((await db.adminSession.findFirst()).tokenHash, cookie);
    });
    await t.test('owner creates editor; submitted role cannot grant ownership; duplicate rejected', async () => {
      const payload = form({ operation: 'create', username: 'Ahmed', password: secret, role: 'OWNER' });
      assert.ok((await team.manageTeam({}, payload)).success);
      editor = await auth.verifyCredentials('ahmed', secret);
      assert.equal(editor.role, 'EDITOR');
      assert.ok((await team.manageTeam({}, payload)).error);
      assert.ok((await team.manageTeam({}, form({ operation: 'access', id: owner.id, enabled: false }))).error);
    });
    await t.test('editor and anonymous callers cannot access owner data or invoke team actions', async () => {
      await auth.startSession(editor); editorToken = cookie;
      await assert.rejects(auth.requireOwner(), e => e.status === 404);
      await assert.rejects(team.manageTeam({}, form({ operation: 'create', username: 'intruder', password: secret })), e => e.status === 404);
      const page = load('app/admin/(protected)/team/page.tsx');
      await assert.rejects(page.default({ searchParams: Promise.resolve({}) }), e => e.status === 404);
      cookie = undefined;
      await assert.rejects(auth.requireOwner(), e => e.url === '/admin/login');
      cookie = ownerToken;
    });
    await t.test('disable/re-enable and password reset permanently invalidate old sessions', async () => {
      await team.manageTeam({}, form({ operation: 'access', id: editor.id, enabled: false }));
      cookie = editorToken; assert.equal(await auth.requireSession(), null);
      assert.equal(await auth.verifyCredentials('ahmed', secret), null);
      cookie = ownerToken;
      await team.manageTeam({}, form({ operation: 'access', id: editor.id, enabled: true }));
      cookie = editorToken; assert.equal(await auth.requireSession(), null);
      editor = await auth.verifyCredentials('ahmed', secret);
      await auth.startSession(editor); editorToken = cookie;
      cookie = ownerToken;
      await team.manageTeam({}, form({ operation: 'reset', id: editor.id, password: secret + 'new' }));
      cookie = editorToken; assert.equal(await auth.requireSession(), null);
      assert.equal(await auth.verifyCredentials('ahmed', secret), null);
      editor = await auth.verifyCredentials('ahmed', secret + 'new');
      await auth.startSession(editor); editorToken = cookie;
    });
    await t.test('property changes record actual actor and before/after; invalid edits are rejected', async () => {
      const p = await db.property.create({ data: { slug: 'audit-test', priceAmount: 500000, priceUnit: 'TOTAL' } });
      const payload = form({ id: p.id, title: '', description: '', location: '', propertyType: '', city: '', areaSqm: '', priceAmount: '475000', priceUnit: 'TOTAL' });
      assert.equal((await properties.updateProperty({ status: 'idle', errors: {} }, payload)).status, 'success');
      const entry = await db.adminActivity.findFirst({ where: { action: 'PROPERTY_UPDATE', outcome: 'COMPLETED' } });
      assert.equal(entry.actorId, editor.id);
      const details = JSON.parse(entry.details);
      assert.equal(details.before.property.priceAmount, 500000);
      assert.equal(details.after.property.priceAmount, 475000);
      payload.set('priceAmount', '-1');
      assert.equal((await properties.updateProperty({ status: 'idle', errors: {} }, payload)).status, 'error');
      assert.equal(await db.adminActivity.count({ where: { action: 'PROPERTY_UPDATE', outcome: 'REJECTED' } }), 1);
      await properties.togglePublished(form({ id: p.id }));
      await assert.rejects(properties.deleteProperty(form({ id: p.id })), e => e.url === '/admin/properties');
      assert.equal(await db.adminActivity.count({ where: { action: 'PROPERTY_DELETE', outcome: 'COMPLETED' } }), 1);
      await assert.rejects(properties.createProperty(), e => e.url.startsWith('/admin/properties/'));
      assert.equal(await db.adminActivity.count({ where: { action: 'PROPERTY_CREATE', outcome: 'COMPLETED' } }), 1);
    });
    await t.test('mutation errors remain visible without reporting completion', async () => {
      await assert.rejects(activity.auditChange(await auth.requireSession(), 'TEST_FAILURE', 'test', undefined, async () => { throw new Error('failure'); }));
      assert.equal(await db.adminActivity.count({ where: { action: 'TEST_FAILURE', outcome: 'STARTED' } }), 1);
      assert.equal(await db.adminActivity.count({ where: { action: 'TEST_FAILURE', outcome: 'FAILED' } }), 1);
    });
    await t.test('login/logout are audited; logout and expiry prevent token replay', async () => {
      cookie = undefined;
      assert.equal((await admin.login({}, form({ username: 'owner', password: 'wrong' }))).error, 'invalid');
      await assert.rejects(admin.login({}, form({ username: 'owner', password: secret })), e => e.url === '/admin');
      const token = cookie;
      await assert.rejects(admin.logout(), e => e.url === '/admin/login');
      cookie = token; assert.equal(await auth.requireSession(), null);
      await auth.startSession(owner);
      await db.adminSession.updateMany({ data: { expiresAt: 1 } });
      assert.equal(await auth.requireSession(), null);
      rateAllowed = false;
      assert.equal((await admin.login({}, form({ username: 'owner', password: secret }))).error, 'rate');
      const rows = await db.adminActivity.findMany();
      const serialized = JSON.stringify(rows);
      assert.equal(serialized.includes(secret), false);
      assert.equal(serialized.includes('scrypt:'), false);
      assert.equal(serialized.includes(token), false);
    });
  } finally {
    await db.$disconnect();
    // Exact temporary directory created above, never project or production files.
    assert.ok(path.resolve(dir).startsWith(path.resolve(os.tmpdir()) + path.sep + 'asb-admin-test-'));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
