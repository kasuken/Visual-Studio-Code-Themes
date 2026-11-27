import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { themes } from './theme-palettes.mjs';

export const reference = JSON.parse(await readFile(new URL('./theme-reference.json', import.meta.url), 'utf8'));

// These are opt-in high-contrast treatments or deprecated aliases. Retaining
// syntax foregrounds also keeps selections readable across language grammars.
export const inherited = new Set([
  'contrastActiveBorder', 'contrastBorder',
  'editor.selectionForeground', 'terminal.selectionForeground',
  'editorIndentGuide.background', 'editorIndentGuide.activeBackground',
]);

const alpha = (color, opacity) => `${color.slice(0, 7)}${opacity}`;

export function workbenchColors(theme) {
  const p = theme.palette;
  const s = theme.syntax;
  const textOverlay = theme.type === 'light' ? '18' : '26';
  const lineOverlay = '12';
  const overrides = new Map();
  const set = (color, ids) => {
    for (const id of ids.split(/\s+/).filter(Boolean)) overrides.set(id, color);
  };
  set(p.canvas, `
    editor.background editorPane.background editorGroup.emptyBackground
    editorGutter.background editorOverviewRuler.background minimap.background
    editorStickyScroll.background editorStickyScrollGutter.background
    tab.activeBackground tab.unfocusedActiveBackground tab.selectedBackground
    modernEditorTab.activeBackground statusBar.inactiveBackground
    modernEditorTab.activeActionBackground modernEditorTab.selectedActionBackground
    notebook.cellEditorBackground notebook.outputContainerBackgroundColor
    inlineEdit.originalBackground inlineEdit.modifiedBackground
    terminal.background terminalStickyScroll.background outputView.background
    outputViewStickyScroll.background welcomePage.background
    peekViewEditor.background peekViewEditorGutter.background
    peekViewEditorStickyScroll.background peekViewEditorStickyScrollGutter.background
  `);
  set(p.surface, `
    activityBar.background activityBarTop.background sideBar.background
    sideBarTitle.background sideBarSectionHeader.background
    sideBarStickyScroll.background editorGroupHeader.tabsBackground
    editorGroupHeader.connectedTabsBackground
    editorGroupHeader.noTabsBackground tab.inactiveBackground
    tab.unfocusedInactiveBackground
    titleBar.activeBackground titleBar.inactiveBackground
    panel.background panelSectionHeader.background panelStickyScroll.background
    statusBar.background statusBar.noFolderBackground
    modernActivityBar.background modernActivityBar.inactiveBackground
    modernUI.shellBackground modernUI.inactiveShellBackground
    agents.background inactiveSessionView.background
    breadcrumb.background notebook.editorBackground
  `);
  set(p.raised, `
    surface.background editorWidget.background editorSuggestWidget.background
    editorHoverWidget.background quickInput.background menu.background
    notifications.background dropdown.background dropdown.listBackground
    input.background checkbox.background checkbox.selectBackground
    settings.dropdownBackground settings.textInputBackground
    settings.numberInputBackground settings.checkboxBackground
    agentsChatInput.background inlineChatInput.background
    editorCommentsWidget.replyInputBackground
  `);
  set(p.accent, `
    focusBorder sash.hoverBorder progressBar.background
    button.background button.border button.separator
    extensionButton.background extensionButton.border extensionButton.separator
    extensionButton.prominentBackground
    badge.background activityBarBadge.background profileBadge.background
    panelTitleBadge.background agentsBadge.background agentsUnreadBadge.background
    agentsNewSessionButton.background agentsNewSessionButton.border
    agentsUpdateButton.downloadingBackground
    activityBar.activeBorder activityBar.activeFocusBorder activityBar.dropBorder
    activityBarTop.activeBorder activityBarTop.dropBorder
    panelTitle.activeBorder tab.activeBorderTop tab.selectedBorderTop
    tab.dragAndDropBorder terminal.tab.activeBorder
    pickerGroup.foreground list.highlightForeground list.focusHighlightForeground
    quickInputList.focusHighlightForeground chat.inputWorkingBorderColor1
    editorSuggestWidget.highlightForeground editorSuggestWidget.focusHighlightForeground
    editorSuggestWidget.focusOutline
    editorHoverWidget.highlightForeground textLink.foreground textLink.activeForeground
    notificationLink.foreground editorLink.activeForeground
    editorCursor.foreground terminalCursor.foreground
    list.dropBetweenBackground notebook.cellInsertionIndicator
    settings.modifiedItemIndicator settings.headerForeground
    settings.settingsHeaderHoverForeground
  `);
  set(p.onAccent, `
    button.foreground extensionButton.foreground extensionButton.prominentForeground
    badge.foreground activityBarBadge.foreground profileBadge.foreground
    panelTitleBadge.foreground agentsBadge.foreground agentsUnreadBadge.foreground
    agentsNewSessionButton.foreground terminalCursor.background editorCursor.background
  `);
  set(p.accentHover, `
    button.hoverBackground extensionButton.hoverBackground
    extensionButton.prominentHoverBackground agentsNewSessionButton.hoverBackground
  `);
  set(p.hover, `
    button.secondaryBackground button.secondaryHoverBackground
    radio.inactiveHoverBackground toolbar.hoverBackground toolbar.activeBackground
    editor.lineHighlightBackground editor.inactiveLineHighlightBackground
    modernEditorTab.hoverBackground modernEditorTab.hoverActionBackground
    modernEditorTab.activeHoverBackground modernEditorTab.activeHoverActionBackground
    modernTab.hoverBackground modernActivityBarItem.hoverBackground
    statusBarItem.activeBackground statusBarItem.hoverBackground
    statusBarItem.compactHoverBackground
    notebook.cellStatusBarItemHoverBackground
  `);
  set(p.selected, `
    list.activeSelectionBackground list.inactiveSelectionBackground
    list.focusBackground list.inactiveFocusBackground
    editorActionList.focusBackground editorSuggestWidget.selectedBackground
    quickInputList.focusBackground menu.selectionBackground menubar.selectionBackground
    inputOption.activeBackground radio.activeBackground
    activityBar.activeBackground activityBarTop.activeBackground
    modernTab.activeBackground modernActivityBarItem.activeBackground actionBar.toggledBackground
    peekViewResult.selectionBackground settings.focusedRowBackground
    chat.slashCommandBackground chat.avatarBackground
    statusBarItem.remoteBackground statusBarItem.remoteHoverBackground
    statusBarItem.prominentBackground statusBarItem.prominentHoverBackground
    notebook.selectedCellBackground notebook.focusedCellBackground
  `);
  set(p.foreground, `
    button.secondaryForeground radio.activeForeground inputOption.activeForeground
    list.activeSelectionForeground list.activeSelectionIconForeground
    list.inactiveSelectionForeground list.inactiveSelectionIconForeground
    list.focusForeground quickInputList.focusForeground quickInputList.focusIconForeground
    editorSuggestWidget.selectedForeground editorSuggestWidget.selectedIconForeground
    menu.selectionForeground menubar.selectionForeground
    editorActionList.focusForeground peekViewResult.selectionForeground
    activityBar.foreground activityBarTop.foreground modernActivityBarItem.activeForeground
    chat.avatarForeground
  `);
  set(p.muted, `
    descriptionForeground editorLineNumber.foreground editorCodeLens.foreground
    editorGhostText.foreground input.placeholderForeground search.resultsInfoForeground
    editor.foldPlaceholderForeground editor.inlineValuesForeground
    debugIcon.breakpointDisabledForeground debugIcon.breakpointUnverifiedForeground
    testing.iconUnset testing.iconSkipped agentSessionReadIndicator.foreground
    terminalCommandDecoration.defaultBackground terminal.initialHintForeground
    commentsView.resolvedIcon git.blame.editorDecorationForeground
    editorInlayHint.foreground editorInlayHint.typeForeground
    editorInlayHint.parameterForeground
  `);
  set(p.border, `
    textSeparator.foreground tree.indentGuidesStroke tree.inactiveIndentGuidesStroke
    menu.separatorBackground chat.checkpointSeparator notebook.cellToolbarSeparator tab.divider
    chart.axis chart.guide charts.lines editorRuler.foreground
    editorWhitespace.foreground
    diffEditor.diagonalFill
  `);
  set('#00000000', `
    editor.lineHighlightBorder editorGhostText.background editorGhostText.border
    editorUnnecessaryCode.border diffEditor.insertedTextBorder diffEditor.removedTextBorder
    scrollbar.background modernEditorTab.inactiveBackground
  `);
  set(alpha(p.foreground, '8c'), 'modernSash.gripForeground');
  set('#000000c0', 'editorUnnecessaryCode.opacity minimap.foregroundOpacity');
  set(p.selection, `
    selection.background editor.selectionBackground editor.inactiveSelectionBackground
    editor.selectionHighlightBackground terminal.selectionBackground
    terminal.inactiveSelectionBackground
  `);
  set(p.find, `
    editor.findMatchBackground editor.findMatchHighlightBackground
    editor.findRangeHighlightBackground searchEditor.findMatchBackground
    terminal.findMatchBackground terminal.findMatchHighlightBackground
    list.filterMatchBackground peekViewEditor.matchHighlightBackground
    peekViewResult.matchHighlightBackground
  `);
  set(p.warning, `
    editor.findMatchBorder editor.findMatchHighlightBorder
    editor.findRangeHighlightBorder terminal.findMatchBorder
    terminal.findMatchHighlightBorder searchEditor.findMatchBorder
    minimap.findMatchHighlight minimap.warningHighlight
    editorOverviewRuler.findMatchForeground editorLightBulb.foreground
    extensionIcon.starForeground mcpIcon.starForeground
    debugIcon.pauseForeground debugIcon.breakpointCurrentStackframeForeground
    testing.iconQueued testing.uncoveredGutterBackground
    testing.uncoveredBorder gauge.warningForeground
  `);
  set(p.success, `
    testing.runAction testing.iconPassed testing.coveredGutterBackground
    testing.coveredBorder debugIcon.startForeground debugIcon.restartForeground
    ports.iconRunningProcessForeground agentsUpdateButton.downloadedBackground
    terminalCommandDecoration.successBackground commentsView.unresolvedIcon
    markdownAlert.tip.foreground
  `);
  set(p.error, `
    errorForeground activityErrorBadge.background
    debugIcon.breakpointForeground debugIcon.stopForeground debugIcon.disconnectForeground
    testing.iconErrored testing.iconFailed terminalCommandDecoration.errorBackground
    editorBracketHighlight.unexpectedBracket.foreground
    markdownAlert.caution.foreground
  `);
  set(p.warningSurface, `
    activityWarningBadge.background statusBar.debuggingBackground
    commandCenter.debuggingBackground statusBarItem.warningBackground
    statusBarItem.warningHoverBackground gauge.warningBackground
  `);
  set(p.warning, 'activityWarningBadge.foreground statusBar.debuggingForeground');
  set(p.errorSurface, `
    statusBarItem.errorBackground statusBarItem.errorHoverBackground
    testing.message.error.badgeBackground debugView.exceptionLabelBackground
  `);
  set(p.error, 'debugView.exceptionLabelForeground');
  set(p.onAccent, 'activityErrorBadge.foreground');
  set(p.infoSurface, 'banner.background gauge.background debugView.stateLabelBackground');
  set(p.info, `
    banner.foreground banner.iconForeground gauge.foreground
    debugView.stateLabelForeground markdownAlert.note.foreground
    notebookEditorOverviewRuler.runningCellForeground
  `);
  set(p.purple, `
    extensionIcon.preReleaseForeground markdownAlert.important.foreground
    terminalSymbolIcon.pullRequestDoneForeground
  `);
  set(p.pink, 'extensionIcon.sponsorForeground');
  set(p.accent, 'agentsGradient.tintColor chat.thinkingShimmer');
  set(alpha(p.accent, '88'), `
    minimap.selectionHighlight minimap.selectionOccurrenceHighlight minimap.chatEditHighlight
  `);
  set(alpha(p.error, lineOverlay), `
    inlineEdit.originalChangedLineBackground inlineChatDiff.removed
  `);
  set(alpha(p.error, textOverlay), 'inlineEdit.originalChangedTextBackground');
  set(alpha(p.success, lineOverlay), `
    inlineEdit.modifiedChangedLineBackground inlineChatDiff.inserted
    mergeEditor.change.background mergeEditor.changeBase.background
    mergeEditor.conflict.input1.background
  `);
  set(alpha(p.success, textOverlay), `
    inlineEdit.modifiedChangedTextBackground mergeEditor.change.word.background
    mergeEditor.changeBase.word.background
  `);
  set(alpha(p.info, '18'), 'mergeEditor.conflict.input2.background');
  set(p.error, 'inlineEdit.originalBorder inlineEdit.tabWillAcceptOriginalBorder');
  set(p.success, 'inlineEdit.modifiedBorder inlineEdit.tabWillAcceptModifiedBorder');
  set(alpha(p.accent, '18'), `
    editor.hoverHighlightBackground editor.rangeHighlightBackground
    editor.symbolHighlightBackground editor.foldBackground
    editor.linkedEditingBackground editor.wordHighlightBackground
    editor.wordHighlightStrongBackground editor.wordHighlightTextBackground
    editor.snippetTabstopHighlightBackground editor.snippetFinalTabstopHighlightBackground
    editorCommentsWidget.rangeBackground editorCommentsWidget.rangeActiveBackground
    notebook.symbolHighlightBackground
  `);
  set(alpha(p.warning, '20'), `
    editor.stackFrameHighlightBackground editor.focusedStackFrameHighlightBackground
    testing.uncoveredBackground testing.uncoveredBranchBackground
    editorUnicodeHighlight.background
  `);
  set(alpha(p.success, '18'), 'testing.coveredBackground');
  set(alpha(p.muted, '55'), `
    scrollbarSlider.background minimapSlider.background notebookScrollbarSlider.background
  `);
  set(alpha(p.muted, '77'), `
    scrollbarSlider.hoverBackground minimapSlider.hoverBackground
    notebookScrollbarSlider.hoverBackground
  `);
  set(alpha(p.muted, '99'), `
    scrollbarSlider.activeBackground minimapSlider.activeBackground
    notebookScrollbarSlider.activeBackground
  `);
  const spectrum = [p.accent, p.purple, p.warning, p.cyan, p.pink, p.success];
  [p.error, p.orange, p.warning, p.success, p.accent, p.purple].forEach((color, index) =>
    set(color, `confetti.color${index + 1}`));
  for (let index = 1; index <= 6; index++) {
    set(p.guide, `editorIndentGuide.background${index}`);
    set(p.guideActive, `editorIndentGuide.activeBackground${index}`);
    set(spectrum[index - 1], `editorBracketHighlight.foreground${index}`);
    set(alpha(spectrum[index - 1], '33'), `editorBracketPairGuide.background${index}`);
    set(alpha(spectrum[index - 1], '88'), `editorBracketPairGuide.activeBackground${index}`);
    if (index <= 5) set(spectrum[index - 1], `scmGraph.foreground${index}`);
  }
  const ansiNames = [
    'Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White',
    'BrightBlack', 'BrightRed', 'BrightGreen', 'BrightYellow',
    'BrightBlue', 'BrightMagenta', 'BrightCyan', 'BrightWhite',
  ];
  ansiNames.forEach((name, index) => set(theme.ansi[index], `terminal.ansi${name}`));

  function resolve(id) {
    if (overrides.has(id)) return overrides.get(id);
    if (/shadow$/i.test(id)) return p.shadow;
    if (/^editorOverviewRuler\./.test(id) && /Highlight|bracketMatch/.test(id)) return alpha(p.accent, '88');
    if (/dropBackground$/i.test(id)) return alpha(p.accent, '22');
    if (/^merge\./.test(id) && /Background$/.test(id)) {
      return alpha(/current/.test(id) ? p.success : /incoming/.test(id) ? p.info : p.muted,
        /Header/.test(id) ? '33' : '18');
    }
    if (/^editorOverviewRuler\.(current|incoming|common)ContentForeground$/.test(id)) {
      return /current/.test(id) ? p.success : /incoming/.test(id) ? p.info : p.muted;
    }
    if (/^debugTokenExpression\./.test(id)) {
      const token = id.split('.')[1];
      return ({ name: s.variable, value: p.foreground, string: s.string,
        boolean: s.constant, number: s.number, error: p.error, type: s.type })[token];
    }
    if (/^testing\..*\.retired$/.test(id)) return alpha(p.muted, 'aa');
    if (/^symbolIcon\.|^terminalSymbolIcon\./.test(id)) {
      if (/class|interface|struct|typeParameter|module|namespace|package|constructor/i.test(id)) return s.type;
      if (/function|method/i.test(id)) return s.function;
      if (/string/i.test(id)) return s.string;
      if (/number|boolean|constant|enumerator/i.test(id)) return s.constant;
      if (/keyword|operator/i.test(id)) return s.keyword;
      if (/variable|property|field|argument/i.test(id)) return s.variable;
      return p.foreground;
    }
    const status = /error|failed|errored|danger|deleted|removed|deletions|conflictingResource|caution/i.test(id) ? 'error'
      : /warning|attention|unhandled|uncovered/i.test(id) ? 'warning'
      : /success|successful|passed|added|inserted|additions|untracked|renamed|covered|handled|input1/i.test(id) ? 'success'
      : /info|modified|changed|input2|note/i.test(id) ? 'info' : undefined;
    const isBorder = /border|outline|stroke|separator$/i.test(id);
    const isBackground = /background(Color)?$/i.test(id) || /^inlineChatDiff\./.test(id);
    const marker = /^(editorGutter|minimapGutter|terminalCommandDecoration|editorMarkerNavigation(?:Error|Warning|Info))\./.test(id)
      && !/headerBackground/i.test(id);
    if (status) {
      if (marker || isBorder || !isBackground) return p[status];
      if (/^(diffEditor|diffEditorGutter|inlineEdit|inlineChatDiff|mergeEditor|testing\.message)/.test(id)) {
        return alpha(p[status], /Text|word/.test(id) ? textOverlay : lineOverlay);
      }
      return p[`${status}Surface`];
    }
    if (isBorder) return /focus|active|selected/i.test(id) && !/inactive|unfocused/i.test(id) ? p.accent : p.border;
    if (isBackground) {
      if (/hover/i.test(id)) return p.hover;
      if (/selected|selection|focus|active|toggled/i.test(id) && !/inactive|unfocused/i.test(id)) return p.selected;
      return p.surface;
    }
    if (/foreground\d*$/i.test(id)) {
      if (/disabled/i.test(id)) return p.disabled;
      if (/inactive|unfocused|description|placeholder|deemphasized|ignored|unnecessary/i.test(id)) return p.muted;
      if (/link|highlight|focus|activeSelection|verified|running/i.test(id)) return p.accent;
      return p.foreground;
    }
    if (/^charts\./.test(id)) return ({ red: p.error, blue: p.info, yellow: p.warning,
      orange: p.orange, green: p.success, purple: p.purple, lines: p.border })[id.split('.')[1]];
    if (/^chart\./.test(id)) return p.accent;
    if (/^scmGraph\./.test(id)) return /Remote/.test(id) ? p.purple : p.accent;
    if (/^debugIcon\./.test(id)) return p.info;
    if (/^commentsView\./.test(id)) return p.muted;
    return undefined;
  }

  const documented = new Set(Object.values(reference.sections).flat());
  for (const id of overrides.keys()) {
    if (!documented.has(id)) throw new Error(`Override is not a documented color ID: ${id}`);
  }
  const missing = [];
  const entries = [...documented].filter(id => !inherited.has(id)).sort().map(id => {
    let value = resolve(id);
    if (!value) missing.push(id);
    if (reference.transparent.includes(id) && value?.length === 7) value = alpha(value, '33');
    return [id, value];
  });
  if (missing.length) throw new Error(`No color role assigned to: ${missing.join(', ')}`);
  return Object.fromEntries(entries);
}

export function tokenColors({ palette: p, syntax: s }) {
  const rule = (name, scope, foreground, fontStyle) => ({
    name,
    scope: scope.split(' '),
    settings: { ...(foreground && { foreground }), ...(fontStyle !== undefined && { fontStyle }) },
  });
  return [
    rule('Comments', 'comment punctuation.definition.comment', s.comment),
    rule('Keywords and storage', 'keyword storage', s.keyword),
    rule('Operators and punctuation', 'keyword.operator punctuation', p.foreground),
    rule('Strings', 'string', s.string),
    rule('String delimiters', 'punctuation.definition.string', s.string),
    rule('Regular expressions', 'string.regexp constant.character.escape', s.regexp),
    rule('Numbers', 'constant.numeric', s.number),
    rule('Constants', 'constant.language constant.other variable.other.constant', s.constant),
    rule('Variables', 'variable variable.other.readwrite', s.variable),
    rule('Parameters', 'variable.parameter', s.parameter),
    rule('Functions', 'entity.name.function support.function', s.function),
    rule('Types and namespaces', 'entity.name.type entity.name.class entity.name.namespace entity.other.inherited-class support.type support.class', s.type),
    rule('Tags', 'entity.name.tag punctuation.definition.tag', s.tag),
    rule('Attributes and object keys', 'entity.other.attribute-name support.type.property-name meta.object-literal.key', s.attribute),
    rule('JSON property names', 'support.type.property-name.json', s.attribute),
    rule('Embedded code', 'meta.embedded source.groovy.embedded', p.foreground),
    rule('Invalid code', 'invalid', p.error),
    rule('Deprecated code', 'invalid.deprecated', p.error, 'strikethrough'),
    rule('Markdown headings', 'markup.heading entity.name.section', p.accent, 'bold'),
    rule('Markdown bold', 'markup.bold', undefined, 'bold'),
    rule('Markdown italic', 'markup.italic', undefined, 'italic'),
    rule('Markdown strikethrough', 'markup.strikethrough', undefined, 'strikethrough'),
    rule('Markdown inline code', 'markup.inline.raw markup.fenced_code.block', s.string),
    rule('Markdown links', 'markup.underline.link constant.other.reference.link', p.info, 'underline'),
    rule('Markdown quotes', 'markup.quote', s.comment),
    rule('Inserted content', 'markup.inserted', p.success),
    rule('Removed content', 'markup.deleted', p.error),
    rule('Changed content', 'markup.changed meta.diff.range', p.info),
  ];
}

export function buildTheme(theme) {
  const s = theme.syntax;
  return {
    $schema: 'vscode://schemas/color-theme',
    name: theme.name,
    type: theme.type,
    semanticHighlighting: true,
    colors: workbenchColors(theme),
    tokenColors: tokenColors(theme),
    semanticTokenColors: {
      comment: s.comment, string: s.string, number: s.number,
      keyword: s.keyword, operator: theme.palette.foreground,
      namespace: s.type, type: s.type, class: s.type, enum: s.type,
      interface: s.type, struct: s.type, typeParameter: s.type,
      function: s.function, method: s.function, decorator: s.function,
      variable: s.variable, parameter: s.parameter, property: s.attribute,
      enumMember: s.constant, 'variable.readonly': s.constant,
      'property.readonly': s.constant,
      '*.deprecated': { strikethrough: true },
    },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const theme of themes) {
    const path = new URL(`../${theme.directory}/themes/${theme.file}`, import.meta.url);
    const expected = `${JSON.stringify(buildTheme(theme), null, 2)}\n`;
    if (process.argv.includes('--check')) {
      const actual = (await readFile(path, 'utf8')).replaceAll('\r\n', '\n');
      if (actual !== expected) throw new Error(`${theme.name} is stale; run npm run build.`);
    } else {
      await writeFile(path, expected);
    }
    console.log(`${theme.name}: ${Object.keys(workbenchColors(theme)).length} workbench colors.`);
  }
}
