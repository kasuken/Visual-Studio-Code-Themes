import { writeFile } from 'node:fs/promises';

async function fetchChecked(url, json = false) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} fetching ${url}`);
  return json ? response.json() : response.text();
}

const source = 'https://code.visualstudio.com/api/references/theme-color.md';
const [markdown, stable] = await Promise.all([
  fetchChecked(source),
  fetchChecked('https://update.code.visualstudio.com/api/update/win32-x64/stable/latest', true),
]);
const sections = {};
const transparent = [];
let section;
for (const line of markdown.split('\n')) {
  if (line.startsWith('## ')) section = line.slice(3).trim();
  const match = /^- `([\w.]+)`: (.+)/.exec(line);
  if (!match) continue;
  const [, id, description] = match;
  (sections[section] ??= []).push(id);
  if (/must not be opaque|should have transparency/.test(description)) transparent.push(id);
}
const ids = Object.values(sections).flat();
if (ids.length < 900 || new Set(ids).size !== ids.length) {
  throw new Error('Unexpected color reference format or duplicate IDs; inspect the upstream reference.');
}
const reference = {
  source,
  checked: new Date().toISOString().slice(0, 10),
  vscode: stable.productVersion,
  vscodeCommit: stable.version,
  transparent,
  sections,
};
await writeFile(new URL('./theme-reference.json', import.meta.url), `${JSON.stringify(reference, null, 2)}\n`);
console.log(`Recorded ${ids.length} color IDs from VS Code ${reference.vscode}.`);
