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
if (!/^[\da-f]{40}$/i.test(stable.version) || !stable.productVersion) {
  throw new Error('Unexpected stable update metadata; could not pin the built-in themes.');
}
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

const builtInSources = ['2026-light.json', '2026-dark.json'].map(file =>
  `https://raw.githubusercontent.com/microsoft/vscode/${stable.version}/extensions/theme-defaults/themes/${file}`);
const builtInIds = (await Promise.all(builtInSources.map(async url => {
  const jsonc = await fetchChecked(url);
  const colors = /^[\t ]*"colors":\s*\{([\s\S]*?)^[\t ]*\},?\s*$/m.exec(jsonc)?.[1];
  const keys = [...(colors ?? '').matchAll(/^[\t ]*"([\w.]+)"\s*:/gm)].map(([, id]) => id);
  if (keys.length < 100 || new Set(keys).size !== keys.length) {
    throw new Error(`Unexpected or duplicate workbench color IDs in ${url}`);
  }
  return keys;
}))).flat();
const knownIds = new Set(ids);
const supplemental = [...new Set(builtInIds)].filter(id => !knownIds.has(id)).sort();
if (supplemental.length) sections['Built-in 2026 themes'] = supplemental;

const reference = {
  source,
  builtInSources,
  checked: new Date().toISOString().slice(0, 10),
  vscode: stable.productVersion,
  vscodeCommit: stable.version,
  transparent,
  sections,
};
await writeFile(new URL('./theme-reference.json', import.meta.url), `${JSON.stringify(reference, null, 2)}\n`);
console.log(`Recorded ${ids.length + supplemental.length} color IDs from VS Code ${reference.vscode}.`);
