import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildTheme, inherited, reference } from '../scripts/build-themes.mjs';
import { themes } from '../scripts/theme-palettes.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const hex = /^#[\da-f]{6}([\da-f]{2})?$/i;

function channels(color) {
  return color.slice(1, 7).match(/../g).map(value => parseInt(value, 16) / 255);
}

function composite(color, background) {
  const opacity = color.length === 9 ? parseInt(color.slice(7), 16) / 255 : 1;
  const beneath = channels(background);
  return `#${channels(color).map((value, index) =>
    Math.round((value * opacity + beneath[index] * (1 - opacity)) * 255).toString(16).padStart(2, '0')).join('')}`;
}

function luminance(color) {
  return channels(color).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(foreground, background) {
  const first = luminance(composite(foreground, background));
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

test('reference IDs are unique and every exception is documented', () => {
  const ids = Object.values(reference.sections).flat();
  assert.equal(new Set(ids).size, ids.length);
  for (const id of [...inherited, ...reference.transparent]) assert.ok(ids.includes(id), id);
});

for (const theme of themes) {
  test(`${theme.name}: package and saved theme identities remain compatible`, async () => {
    const manifest = JSON.parse(await read(`${theme.directory}/package.json`));
    const contribution = manifest.contributes.themes[0];
    assert.equal(manifest.publisher, 'emanuelebartolesi');
    assert.equal(manifest.name, theme.directory);
    assert.equal(manifest.displayName, theme.name);
    assert.equal(manifest.version, '2.2.0');
    assert.equal(contribution.label, theme.name);
    assert.equal(contribution.id ?? contribution.label, theme.settingsId);
    assert.equal(contribution.uiTheme, theme.type === 'light' ? 'vs' : 'vs-dark');
    assert.equal(contribution.path, `./themes/${theme.file}`);
    assert.equal(manifest.main, undefined);
    assert.equal(manifest.browser, undefined);
    assert.equal(manifest.license, 'MIT');
    assert.equal((await read(`${theme.directory}/LICENSE.txt`)).trim(), (await read('LICENSE')).trim());
    const preview = await readFile(new URL(`${theme.directory}/images/preview.png`, root));
    assert.deepEqual([...preview.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    const icon = await readFile(new URL(`${theme.directory}/images/icon.png`, root));
    assert.deepEqual([...icon.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.deepEqual([icon.readUInt32BE(16), icon.readUInt32BE(20)], [256, 256]);
  });

  test(`${theme.name}: checked-in theme is generated and self-contained`, async () => {
    const actual = (await read(`${theme.directory}/themes/${theme.file}`)).replaceAll('\r\n', '\n');
    const expected = buildTheme(theme);
    assert.equal(actual, `${JSON.stringify(expected, null, 2)}\n`);
    assert.equal(expected.type, theme.type);
    assert.equal(expected.semanticHighlighting, true);
    assert.ok(Array.isArray(expected.tokenColors));
    assert.equal(expected.include, undefined);
    for (const color of Object.values(expected.colors)) assert.match(color, hex);
    for (const rule of expected.tokenColors) {
      assert.ok(rule.scope.every(scope => scope.length > 0));
      if (rule.settings.foreground) assert.match(rule.settings.foreground, hex);
    }
    for (const color of Object.values(expected.semanticTokenColors)) {
      if (typeof color === 'string') assert.match(color, hex);
    }
  });

  test(`${theme.name}: every current reference section is covered`, () => {
    const colors = buildTheme(theme).colors;
    for (const [section, ids] of Object.entries(reference.sections)) {
      for (const id of ids) {
        assert.equal(Object.hasOwn(colors, id), !inherited.has(id), `${section}: ${id}`);
      }
    }
    assert.equal(Object.keys(colors).length, Object.values(reference.sections).flat().length - inherited.size);
  });

  test(`${theme.name}: overlays retain underlying code and diff borders stay unobtrusive`, () => {
    const colors = buildTheme(theme).colors;
    for (const id of reference.transparent) {
      assert.equal(colors[id].length, 9, id);
      const opacity = parseInt(colors[id].slice(7), 16);
      assert.ok(opacity > 0 && opacity < 255, id);
    }
    for (const id of ['diffEditor.insertedTextBorder', 'diffEditor.removedTextBorder', 'editor.lineHighlightBorder']) {
      assert.equal(colors[id].slice(7), '00', id);
    }
    assert.notEqual(colors['merge.currentContentBackground'], colors['merge.incomingContentBackground']);
    assert.notEqual(colors['inlineEdit.originalChangedTextBackground'], colors['inlineEdit.modifiedChangedTextBackground']);
  });

  test(`${theme.name}: editor syntax is readable on canvas, selections, finds and diff overlays`, () => {
    const colors = buildTheme(theme).colors;
    const canvas = colors['editor.background'];
    const backgrounds = [
      canvas,
      ...['editor.selectionBackground', 'editor.inactiveSelectionBackground',
        'editor.findMatchBackground', 'editor.lineHighlightBackground',
        'diffEditor.insertedTextBackground', 'diffEditor.removedTextBackground']
        .map(id => composite(colors[id], canvas)),
    ];
    const failures = [];
    for (const [role, foreground] of Object.entries({ foreground: theme.palette.foreground, ...theme.syntax })) {
      for (const background of backgrounds) {
        const ratio = contrast(foreground, background);
        if (ratio < 4.5) failures.push(`${role}: ${foreground} on ${background} = ${ratio.toFixed(2)}:1`);
      }
    }
    assert.deepEqual(failures, [], 'Syntax pairs must reach 4.5:1');
  });

  test(`${theme.name}: common controls and status text have readable rendered pairs`, () => {
    const colors = buildTheme(theme).colors;
    const pairs = [
      ['foreground', 'editor.background'],
      ['descriptionForeground', 'sideBar.background'],
      ['editorCodeLens.foreground', 'editor.background'],
      ['editorGhostText.foreground', 'editor.background'],
      ['editorInlayHint.foreground', 'editorInlayHint.background'],
      ['input.placeholderForeground', 'input.background'],
      ['sideBar.foreground', 'sideBar.background'],
      ['activityBar.foreground', 'activityBar.background'],
      ['titleBar.inactiveForeground', 'titleBar.inactiveBackground'],
      ['button.foreground', 'button.background'],
      ['button.foreground', 'button.hoverBackground'],
      ['button.secondaryForeground', 'button.secondaryBackground'],
      ['list.activeSelectionForeground', 'list.activeSelectionBackground'],
      ['editorSuggestWidget.selectedForeground', 'editorSuggestWidget.selectedBackground'],
      ['quickInputList.focusForeground', 'quickInputList.focusBackground'],
      ['quickInputList.focusHighlightForeground', 'quickInputList.focusBackground'],
      ['menu.selectionForeground', 'menu.selectionBackground'],
      ['badge.foreground', 'badge.background'],
      ['activityErrorBadge.foreground', 'activityErrorBadge.background'],
      ['activityWarningBadge.foreground', 'activityWarningBadge.background'],
      ['statusBar.foreground', 'statusBar.background'],
      ['statusBar.foreground', 'statusBar.inactiveBackground'],
      ['statusBar.debuggingForeground', 'statusBar.debuggingBackground'],
      ['statusBarItem.errorForeground', 'statusBarItem.errorBackground'],
      ['statusBarItem.warningForeground', 'statusBarItem.warningBackground'],
      ['banner.foreground', 'banner.background'],
      ['inputValidation.errorForeground', 'inputValidation.errorBackground'],
      ['inputValidation.warningForeground', 'inputValidation.warningBackground'],
      ['inputValidation.infoForeground', 'inputValidation.infoBackground'],
      ['terminal.foreground', 'terminal.background'],
      ['agentsNewSessionButton.foreground', 'agentsNewSessionButton.background'],
      ['agentsChatInput.placeholderForeground', 'agentsChatInput.background'],
      ['tab.inactiveForeground', 'editorGroupHeader.connectedTabsBackground'],
      ['modernEditorTab.activeForeground', 'editor.background'],
      ['modernActivityBarItem.activeForeground', 'modernActivityBarItem.activeBackground'],
    ];
    for (const [foregroundId, backgroundId] of pairs) {
      const ratio = contrast(colors[foregroundId], colors[backgroundId]);
      assert.ok(ratio >= 4.5, `${foregroundId} on ${backgroundId} = ${ratio.toFixed(2)}:1, needs 4.5:1`);
    }
  });

  test(`${theme.name}: modern tabs connect to the editor and keyboard focus stays visible`, () => {
    const colors = buildTheme(theme).colors;
    const strip = colors['editorGroupHeader.connectedTabsBackground'];
    const canvas = colors['editor.background'];
    assert.equal(colors['modernEditorTab.activeBackground'], canvas);
    assert.equal(composite(colors['modernEditorTab.inactiveBackground'], strip), strip);
    assert.notEqual(strip, canvas, 'The tab strip must be distinct from the document well');
    assert.notEqual(colors['tab.divider'], strip, 'The divider must be visible against the strip');
    assert.notEqual(colors['modernTab.activeBackground'], colors['modernTab.hoverBackground']);
    for (const [foregroundId, backgroundId] of [
      ['modernSash.gripForeground', 'modernUI.shellBackground'],
      ['editorSuggestWidget.focusOutline', 'editorSuggestWidget.selectedBackground'],
      ['editorSuggestWidget.focusOutline', 'editorSuggestWidget.background'],
      ['chat.inputWorkingBorderColor1', 'agentsChatInput.background'],
    ]) {
      const ratio = contrast(colors[foregroundId], colors[backgroundId]);
      assert.ok(ratio >= 3, `${foregroundId} on ${backgroundId} = ${ratio.toFixed(2)}:1, needs 3:1`);
    }
  });

  test(`${theme.name}: semantic and TextMate syntax share roles`, () => {
    const output = buildTheme(theme);
    for (const [semantic, scope] of [
      ['comment', 'comment'], ['keyword', 'keyword'], ['string', 'string'],
      ['number', 'constant.numeric'], ['function', 'entity.name.function'],
      ['class', 'entity.name.class'], ['parameter', 'variable.parameter'],
    ]) {
      const textMate = output.tokenColors.find(rule => rule.scope.includes(scope));
      assert.equal(output.semanticTokenColors[semantic], textMate.settings.foreground, semantic);
    }
  });
}
