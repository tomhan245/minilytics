import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Upstream ships its own D1 ID. Resolve only that field; never discard other config changes.
export function resolveDatabaseIdConflict(source) {
  let resolved = 0;
  const result = source.replace(/^<<<<<<<[^\n]*\n([\s\S]*?)^=======\n([\s\S]*?)^>>>>>>>[^\n]*(?:\n|$)/gm, (block, ours, theirs) => {
    const field = (text) => text.replace(/^\s*\/\/.*$/gm, '').trim();
    const databaseId = /^"database_id"\s*:\s*"[^"\n]+"\s*,?$/;
    if (!databaseId.test(field(ours)) || !databaseId.test(field(theirs))) return block;
    resolved++;
    return ours;
  });
  if (!resolved || /^(<<<<<<<|=======|>>>>>>>)/m.test(result)) {
    throw new Error('Conflict includes more than a D1 database ID; manual review required');
  }
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2] || 'wrangler.jsonc';
  writeFileSync(file, resolveDatabaseIdConflict(readFileSync(file, 'utf8')));
}
