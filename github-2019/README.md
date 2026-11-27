# GitHub 2026

A light VS Code theme inspired by GitHub's current
[Primer design system](https://primer.style/product/primitives/color/).
White editor surfaces, subtle gray navigation, blue focus indicators, and GitHub's
current code-highlighting colors keep the workbench familiar and readable.

![GitHub 2026 in VS Code](https://raw.githubusercontent.com/kasuken/Visual-Studio-Code-Themes/master/github-2019/images/preview.png)

## Updated for modern VS Code

Version **2.2.0** introduces a new, original Primer-colored git graph icon in
place of the old mascot-and-editor graphic.

Version **2.1.0** defines 977 workbench colors from the official VS Code color
reference and the built-in themes in **VS Code 1.148.0**. This update adds
connected tab dividers, inactive status bar styling, and clearer keyboard focus
in suggestions and Quick Open.
The palette covers navigation, tabs, menus, inputs, Settings, notifications,
Git and merge diffs, debugging, testing and coverage, notebooks, terminals,
chat, inline edits, agent sessions, and modern UI surfaces.

Syntax colors follow Primer's light prettylights palette: red keywords,
deep-blue strings, blue constants, purple types and functions, and orange
variables. TextMate grammars and semantic highlighting are both supported.
Selections and diff overlays are translucent so syntax and diagnostics remain
visible.

| Role | Color |
| --- | --- |
| Editor | `#ffffff` |
| Navigation surfaces | `#f6f8fa` |
| Text | `#1f2328` |
| Secondary text | `#59636e` |
| Links and focus | `#0969da` |
| Borders | `#d1d9e0` |

## Upgrading from GitHub 2019

This is the **same extension**, not a new listing. The package name and publisher
remain `emanuelebartolesi.github-2019`, so existing installations update normally.
Only the display name and theme picker label change to **GitHub 2026**.

The saved theme ID remains **`GitHub 2019`** to preserve your selected theme and
existing theme-scoped customizations. If you edit settings manually, use:

```json
{
  "workbench.colorTheme": "GitHub 2019"
}
```

## Installation

Install [GitHub 2026 from the Marketplace](https://marketplace.visualstudio.com/items?itemName=emanuelebartolesi.github-2019),
or run:

```powershell
code --install-extension emanuelebartolesi.github-2019
```

Open the Command Palette, run **Preferences: Color Theme**, and choose **GitHub 2026**.
Requires **VS Code 1.85 or newer**; newer sections appear in versions that support
them. No runtime code, configuration, or dependencies are required.

## Sources and feedback

Colors were checked against
[Primer primitives at commit 47736486](https://github.com/primer/primitives/tree/47736486bf67b2a14ba1ada61fa0f57af29bb875)
and the [VS Code color reference](https://code.visualstudio.com/api/references/theme-color).
This is an independently maintained GitHub-inspired theme, not the official
GitHub theme extension.

[Source and other themes](https://github.com/kasuken/Visual-Studio-Code-Themes) |
[Changelog](https://github.com/kasuken/Visual-Studio-Code-Themes/blob/master/github-2019/CHANGELOG.md) |
[Report an issue](https://github.com/kasuken/Visual-Studio-Code-Themes/issues)

Licensed under MIT.