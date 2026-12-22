import { createRequire } from 'node:module';
import { test, expect } from '@playwright/test';

/*
 * scopeOf of scripts/lib/run-summary.mjs: the scope of a run decides whether it can be the RTM base run ("full").
 * A run that leaves tests out must never be "full". Pure logic, no browser, no request. Run: npm run test:unit
 */
type ScopeOptions = { api?: boolean; includeFull?: boolean; defaultSkip?: string[]; specText?: string | null };
const { scopeOf } = createRequire(__filename)('../../scripts/lib/run-summary.mjs') as {
  scopeOf: (args: string[], opts?: ScopeOptions) => string;
};

const API_SPEC = `test('TC-001 list @smoke', async () => {});\ntest('TC-002 big page @full', async () => {});`;
const PLAIN_SPEC = `test('TC-001 list @smoke', async () => {});`;

test.describe('scopeOf: default exclusions', () => {
  test('API spec without @full: the default run loses nothing, so it is full', () => {
    expect(scopeOf([], { api: true, specText: PLAIN_SPEC })).toBe('full');
  });

  test('API spec with @full: the default run is not full', () => {
    expect(scopeOf([], { api: true, specText: API_SPEC })).toBe('default:không @full');
    expect(scopeOf([], { api: true, includeFull: true, specText: API_SPEC })).toBe('full');
  });

  test('a longer tag (@full-scan, @fully) is matched like --grep-invert @full does', () => {
    for (const tag of ['@full-scan', '@fully']) {
      const spec = `test('TC-003 scan ${tag}', async () => {});`;
      expect(scopeOf([], { api: true, specText: spec })).toBe('default:không @full');
    }
  });

  test('a tag only in a comment still counts (too wide gives default, never a false full)', () => {
    const spec = `// no @full test yet\n${PLAIN_SPEC}`;
    expect(scopeOf([], { api: true, specText: spec })).toBe('default:không @full');
  });

  test('evidence run that leaves @bad-login out is not full', () => {
    const spec = `${PLAIN_SPEC}\ntest('TC-004 lockout @bad-login', async () => {});`;
    expect(scopeOf([], { api: true, includeFull: true, defaultSkip: ['@bad-login'], specText: spec })).toBe('default:không @bad-login');
    const longer = `${PLAIN_SPEC}\ntest('TC-005 lockout @bad-login-slow', async () => {});`;
    expect(scopeOf([], { api: true, includeFull: true, defaultSkip: ['@bad-login'], specText: longer })).toBe('default:không @bad-login');
    expect(scopeOf([], { api: true, includeFull: true, defaultSkip: ['@bad-login'], specText: PLAIN_SPEC })).toBe('full');
  });

  test('web spec: no default exclusion', () => {
    expect(scopeOf([], { specText: API_SPEC })).toBe('full');
  });
});

test.describe('scopeOf: arguments of the caller', () => {
  test('-g / --grep make a subset', () => {
    expect(scopeOf(['-g', 'TC-001'], { specText: PLAIN_SPEC })).toBe('subset:TC-001');
    expect(scopeOf(['--grep=@smoke'], { specText: PLAIN_SPEC })).toBe('subset:@smoke');
  });

  test('--grep-invert of the caller makes a subset, except @full on an API feature', () => {
    expect(scopeOf(['--grep-invert', '@slow'], { specText: PLAIN_SPEC })).toBe('subset:không @slow');
    expect(scopeOf(['--grep-invert=@full'], { api: true, specText: API_SPEC })).toBe('default:không @full');
  });
});
