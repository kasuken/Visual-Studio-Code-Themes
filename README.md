# Visual Studio Code Themes

Three themes by Emanuele Bartolesi, refreshed for the modern VS Code workbench.

| Theme | Appearance | Install |
| --- | --- | --- |
| [GitHub 2026](github-2019/README.md) | Light, using GitHub's current Primer palette | [Marketplace](https://marketplace.visualstudio.com/items?itemName=emanuelebartolesi.github-2019) |
| [Bandersnatch](bandersnatch/README.md) | Warm charcoal, lime and teal | [Marketplace](https://marketplace.visualstudio.com/items?itemName=emanuelebartolesi.bandersnatch) |
| [Retro Wave Junkie](retro-wave-junkie/README.md) | Midnight blue, neon pink and cyan | [Marketplace](https://marketplace.visualstudio.com/items?itemName=emanuelebartolesi.retro-wave-junkie) |

## What's new in 2.2

The three themes have new, original, palette-matched Marketplace logos. Each uses
one clear, small-scale graphic: a Primer-colored git graph, a lime branching
storyline, and a minimal synthwave sunset.

## What's new in 2.1

All three themes now define 977 workbench colors, covering every section of the
[VS Code color reference](https://code.visualstudio.com/api/references/theme-color)
plus colors used by the built-in 2026 themes in
[VS Code 1.148.0](https://code.visualstudio.com/updates/v1_148). The update brings
the themes' palettes to connected tabs and tab dividers, inactive status bars,
keyboard focus in suggestions and Quick Open, and active chat requests. Active
editor tabs blend into the document, while the modern resize grips stay visible
without competing with the code.

TextMate syntax colors and semantic highlighting are included in each theme.
Translucent selections and decorations preserve underlying syntax and diagnostics.
High-contrast-only colors and deprecated indentation aliases intentionally inherit
VS Code's defaults rather than adding unnecessary outlines or replacing selected
syntax colors.

The extensions require **VS Code 1.85 or newer**. Newer color IDs are used by VS Code
versions that support those features; older versions ignore unknown IDs. These are
declarative themes with no executable extension code or runtime dependencies.

## GitHub 2026

![GitHub 2026 in VS Code](github-2019/images/preview.png)

GitHub 2019 is now **GitHub 2026**, using the current
[Primer light UI and syntax colors](https://primer.style/product/primitives/color/).
The Marketplace identity remains **`emanuelebartolesi.github-2019`**: existing
installations receive the update, not a separate extension.

The theme picker shows **GitHub 2026**, but the saved theme ID deliberately remains
`GitHub 2019`. Existing settings and theme-scoped color customizations continue to
work. For manual configuration, keep:

```json
{
  "workbench.colorTheme": "GitHub 2019"
}
```

## Bandersnatch

![Bandersnatch in VS Code](bandersnatch/images/preview.png)

Inspired by *Black Mirror: Bandersnatch*. Its original warm charcoal and lime
identity now extends across the workbench, with more readable comments and
consistent teal, orange and diagnostic accents.

## Retro Wave Junkie

![Retro Wave Junkie in VS Code](retro-wave-junkie/images/preview.png)

A synthwave-inspired dark theme with a midnight-blue base, neon-pink accents,
cyan tags and warm function names. The refresh improves the old low-contrast
comments and keywords while keeping the retro character.

## Install and activate

Install a theme from its Marketplace link, or run one of these commands:

```powershell
code --install-extension emanuelebartolesi.github-2019
code --install-extension emanuelebartolesi.bandersnatch
code --install-extension emanuelebartolesi.retro-wave-junkie
```

Run **Preferences: Color Theme** from the Command Palette and choose **GitHub 2026**,
**Bandersnatch**, or **Retro Wave Junkie**.

## Development

Use Node.js 22 or newer. No npm dependencies need to be installed.

```powershell
npm run build
npm test
npm run check
```

Edit the shared role mappings in `scripts\build-themes.mjs` and the individual
palettes in `scripts\theme-palettes.mjs`, then regenerate the checked-in theme
JSON files. The tests check reference coverage, translucency, contrast,
extension identities, and generated-file consistency.

`npm run update-reference` refreshes the color-ID snapshot from the official
documentation and both built-in 2026 themes at the latest stable VS Code commit.
Review new IDs and assign their roles before building; unmapped IDs fail the build.

The GitHub palette was checked against
[Primer primitives at commit 47736486](https://github.com/primer/primitives/tree/47736486bf67b2a14ba1ada61fa0f57af29bb875).
Theme structure follows the official
[color theme](https://code.visualstudio.com/api/extension-guides/color-theme) and
[semantic highlighting](https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide)
guides.

To package or publish, use the official
[VS Code Extension Manager](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)
from the individual theme directory:

```powershell
Set-Location github-2019
vsce package --no-dependencies
vsce publish --no-dependencies
```

Keep each extension's `publisher` and `name` unchanged when releasing updates.
Issues and feedback: [GitHub issues](https://github.com/kasuken/Visual-Studio-Code-Themes/issues).

## License

[MIT](LICENSE).
