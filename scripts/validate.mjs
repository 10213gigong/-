import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const html = readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (scripts.length !== 1) {
  throw new Error('Expected exactly one inline script, found ' + scripts.length);
}

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) {
  throw new Error('Duplicate HTML id values: ' + [...new Set(duplicates)].join(', '));
}

const tempFile = join(tmpdir(), 'swarm-shift-' + process.pid + '.js');
writeFileSync(tempFile, scripts[0][1]);
const result = spawnSync(process.execPath, ['--check', tempFile], { stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

console.log('Validation passed: inline JavaScript syntax is valid; ' + ids.length + ' unique HTML ids found.');
