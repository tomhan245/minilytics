import { expect, it } from 'vitest';
import { createRequire } from 'node:module';
const { resolveDatabaseIdConflict } = createRequire(import.meta.url)('../scripts/resolve-wrangler-conflict.mjs');

const conflict = (ours: string, theirs: string) => `<<<<<<< HEAD\n${ours}\n=======\n${theirs}\n>>>>>>> upstream/main\n`;

it('preserves our D1 ID and keeps already-merged upstream configuration', () => {
  const ours = '  // Our existing database\n  "database_id": "58012096-fbd1-41a0-a009-1471de231b9e",';
  const input = '"run_worker_first": ["/api/*", "/mcp"],\n' + conflict(ours, '  "database_id": "0e5ff7e4-49c9-4e81-9b33-3efc0fac6a7f",');
  expect(resolveDatabaseIdConflict(input)).toBe('"run_worker_first": ["/api/*", "/mcp"],\n' + ours + '\n');
});

it('refuses non-database conflicts and mixed configuration changes', () => {
  expect(() => resolveDatabaseIdConflict(conflict('"name": "minilytics",', '"name": "other",'))).toThrow('manual review');
  expect(() => resolveDatabaseIdConflict(conflict('"database_id": "ours",\n"name": "minilytics",', '"database_id": "theirs",'))).toThrow('manual review');
  const mixed = conflict('"database_id": "ours",', '"database_id": "theirs",') + conflict('"main": "old.ts",', '"main": "new.ts",');
  expect(() => resolveDatabaseIdConflict(mixed)).toThrow('manual review');
});
