# VS Code, with grouped tabs in the tab bar

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by Microsoft or the VS Code project.

![VS Code with the tab stacks mod: the tab bar shows a green API stack with users.ts, orders.ts and payments.ts under a green line, a blue UI stack collapsed to its name, and an orange Tests stack with users.test.ts](images/tab-stacks.png)

Group tabs in the tab bar of [VS Code](https://github.com/microsoft/vscode) **1.151.0** the way a browser does: give the group a name and a colour, collapse it to its name when you don't need it, and find it again the next time you open the folder. Right-click a tab: **Add Tab to New Tab Stack...**

[860 people asked for this](https://github.com/microsoft/vscode/issues/100335), in a request open since June 2020 with 165 comments (counted on 2026-12-19). They're called tab stacks here because "editor group" already means a split in VS Code.

**Get it.** Code - OSS 1.151.0 with this mod, next to your VS Code (your settings and extensions are not touched). On Linux x64:

```bash
curl -fsSL https://github.com/modjolt/vscode-tab-stacks/releases/download/v1/code-oss-tab-stacks-linux-x64.tar.gz | tar xz && ./VSCode-linux-x64/code-oss
```

[All downloads](https://github.com/modjolt/vscode-tab-stacks/releases/latest): Linux x64, macOS (Intel; on Apple silicon it runs through Rosetta 2) and Windows x64. It is Code - OSS, not Microsoft's build: no Microsoft branding, telemetry or extension marketplace.

**Asked for in** [vscode #100335](https://github.com/microsoft/vscode/issues/100335).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me microsoft/vscode with this exact mod: https://github.com/modjolt/vscode-tab-stacks/tree/9942f383e4c03c351282f13eda4fbd43ab95d454/tab-stacks and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the VS Code version the mod names. VS Code needs Node.js 24.22.3 and pnpm (corepack enable) on PATH before the install. After the install and before the import, run pnpm run build-fast once in that copy: it builds plain VS Code with VS Code's own command, outside ModJolt's isolation, and without it the import fails, because a first build writes files the isolation refuses. Then set the build command with modjolt config build 'mkdir -p .build/bin && corepack enable --install-directory .build/bin pnpm && PATH="$PWD/.build/bin:$PATH" node build/next/build-fast.ts'. Ask me to approve in a terminal where node -v prints v24.22.3. If the approval says the build folder could not be brought up to date, run pnpm run build-fast once more, with that Node.js, before the import. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `9942f383e4c03c351282f13eda4fbd43ab95d454`.

## What it does and does not do

**Making a stack.** Right-click a tab and choose **Add Tab to New Tab Stack...**, type a name (or none) and pick one of nine colours. With several tabs selected, all of them go in. **Add Tab to Tab Stack...** puts another tab in a stack you have, and moves it next to the stack's other tabs.

**In the tab bar.** The stack's name sits on its first tab, and a line in its colour runs under all its tabs. Click the name to collapse the stack to just the name, and again to expand it. Collapsing the stack of the tab you are on opens the nearest tab outside it, as browsers do, and opening a tab of a collapsed stack (from Quick Open, say) expands it.

**The rest of the menu.** On a tab in a stack: Collapse or Expand, Rename, Change Colour, Remove Tab from Tab Stack, Ungroup, and Close Tab Stack, which closes its tabs.

**Kept with the folder.** Stacks are saved per workspace and come back, collapsed or not, when you open the folder again. Closing a tab takes it out of its stack, and an empty stack goes away.

**Limits.** A tab joins a stack by the file it shows, so a tab with no file behind it can't join one. Stacks are drawn in the normal tab bar, not with `workbench.editor.showTabs` set to `single` or `none`. A tab dragged away from its stack stays in it. It is a change to the source, so it works in a VS Code you build yourself (Code - OSS), not in the one downloaded from Microsoft. Code - OSS does not come set up for Microsoft's extension marketplace.

**Without ModJolt.** It is an ordinary patch. With Node.js 24.22.3 and pnpm:

```bash
git clone --depth 1 -b 1.151.0 https://github.com/microsoft/vscode.git vscode-tab-stacks-app
cd vscode-tab-stacks-app
curl -fsSL https://raw.githubusercontent.com/modjolt/vscode-tab-stacks/main/tab-stacks/patch.diff | git apply
pnpm install --frozen-lockfile
pnpm run build-fast
./scripts/code.sh
```

**Until now** extensions such as jhhtaylor's [Tabstronaut](https://marketplace.visualstudio.com/items?itemName=jhhtaylor.tabstronaut) and winterdrive's [VirtualTabs](https://github.com/winterdrive/vscode-virtual-tabs) kept groups of tabs in the side bar, since an extension can't add anything to the tab bar.

**Tests.** The checks start VS Code's own server, open it in Chrome on a folder with four files, open them from the Explorer, and use right-clicks, menu items and typing as a person does. One check puts b.ts in a new green stack named API, adds d.ts, which moves next to it, collapses the stack with a click on its name (d.ts is hidden and c.ts opens), reloads the window, finds the stack still there and collapsed, and expands it. Another renames a stack, changes its colour, removes a tab and adds it again, and closes the stack, which closes its two tabs and leaves the others. A guard checks that without stacks the four tabs show in order, a click opens a tab and a right-click opens its menu. VS Code's type check and its linter (oxlint) pass, and the eight other VS Code mods' checks still pass with this one.

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-19, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-19. Code: VS Code 1.151.0, mod tree `9942f383e4c03c351282f13eda4fbd43ab95d454`. Evidence: `tab-stacks/images/tab-stacks.png` in that tree. Checks: `stack`, `menu` and `stock-tabs`. |
| Linux | The app can run on Linux. | Not recorded. |

Checked with Node.js 24. Node.js 24.22.3 and pnpm. VS Code is large: about 5 GB on disk, and about 5 minutes to install and build on the Mac it was tested on. The download at the top needs neither Node.js nor ModJolt.

## Licence

Independent mod, not endorsed by Microsoft or the VS Code project; the code change follows VS Code's MIT licence ([UPSTREAM-LICENSE](tab-stacks/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
