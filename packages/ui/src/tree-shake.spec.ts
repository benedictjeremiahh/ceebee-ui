import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '../../..');
const built = existsSync(resolve(root, 'packages/ui/dist/client.js'));

// Reads the built output, so it runs only after `pnpm build` (CI builds before it tests).
describe.skipIf(!built)('built client wrappers', () => {
  it('are marked pure, with no top-level displayName assignment', () => {
    const run = () => execFileSync('node', [resolve(root, 'scripts/check-tree-shake.mjs')], { encoding: 'utf8', stdio: 'pipe' });
    expect(run).not.toThrow();
  });
});
