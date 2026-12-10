// A wrapper such as `var Modal = Object.assign(ModalRoot, AntModal)` is a top-level call, so a
// bundler must assume it has side effects and keeps it, and with it every antd component it
// touches. Marking the call /* @__PURE__ */ lets an unused wrapper be dropped. This check reads
// the built output (run `pnpm build` first) and fails on any top-level wrapper left unmarked
// or any top-level `X.displayName = ...` assignment.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(import.meta.dirname, '../packages/ui/dist');

export function findImpureWrappers(source) {
  const problems = [];
  const lines = source.split('\n');
  lines.forEach((line, index) => {
    const at = index + 1;
    if (/^\w+\.displayName = /.test(line)) problems.push(`${at}: top-level displayName assignment: ${line.trim()}`);
    if (/^(var|const|let) \w+ = Object\.assign\(/.test(line)) problems.push(`${at}: Object.assign without @__PURE__: ${line.trim()}`);
  });
  return problems;
}

function jsFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return jsFiles(full);
    return name.endsWith('.js') ? [full] : [];
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!existsSync(dist)) throw new Error('packages/ui/dist is missing: run `pnpm build` first.');
  const files = jsFiles(dist);
  const failures = files.flatMap((file) => findImpureWrappers(readFileSync(file, 'utf8')).map((p) => `${file.slice(dist.length + 1)}:${p}`));
  if (!readFileSync(join(dist, 'client.js'), 'utf8').includes('/* @__PURE__ */ Object.assign(')) {
    failures.push('client.js carries no @__PURE__ wrapper: the bundler dropped the annotation.');
  }
  if (failures.length > 0) {
    console.error(failures.join('\n'));
    process.exit(1);
  }
  console.log(`Wrappers are tree-shakable in ${files.length} built files.`);
}
