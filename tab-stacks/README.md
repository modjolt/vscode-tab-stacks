<!-- modjolt:generated start -->

# microsoft/vscode: Tab stacks: group tabs in the tab bar under a name and a colour, collapse…

**Author not named**

A community mod. Not reviewed by ModJolt. Not endorsed by vscode.

Tab stacks: group tabs in the tab bar under a name and a colour, collapse and expand them, kept per workspace (vscode#100335)

![VS Code with the tab stacks mod: the tab bar shows a green API stack with users.ts, orders.ts and payments.ts under a green line, a blue UI stack collapsed to its name, and an orange Tests stack with ](evidence/tab-stacks.png)

_VS Code with the tab stacks mod: the tab bar shows a green API stack with users.ts, orders.ts and payments.ts under a green line, a blue UI stack collapsed to its name, and an orange Tests stack with  (mod content `5d5b35e29f84`, 2026-12-19)._

## Use

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** There is no link to paste. The request appears when the mod is published. Until then this copy is the mod.

To run it yourself: approve it in your own terminal, then `modjolt use`.

Nothing from the mod runs until you approve it in your own terminal. ModJolt is tested with Node.js 20, 22 and 24.

## Share

Nothing is sent until you approve a publish plan in your own terminal. The repository would be under your GitHub account. The description would not call it an official ModJolt mod.

## Where it runs, and what was checked

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. The checks ran the app on the host. | Code: commit `b0a88f1ae0e7` (from tag `1.151.0`), mod content `5d5b35e29f84`. Environment: macOS 27.3 (Apple silicon), on the host. Checks: stack passed, menu passed, stock-tabs passed. Date: 2026-12-19. ModJolt 0.4.0-rc.6. |
| Linux | Not recorded. | Not recorded. |

ModJolt has not reviewed this mod. The author's own verification is not assumed: ModJolt runs every check again on your machine when you import it. The checks ran with Node 24.22.3.

## What it does and does not do

It changes these files of microsoft/vscode at commit `b0a88f1ae0e7` (from tag `1.151.0`):

- `src/vs/workbench/browser/parts/editor/media/multieditortabscontrol.css`
- `src/vs/workbench/browser/parts/editor/multiEditorTabsControl.ts`
- `src/vs/workbench/browser/parts/editor/tabStacks.ts`

| Check | What it shows | Command |
|---|---|---|
| `stack` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/tab-stacks.mjs" stack` |
| `menu` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/tab-stacks.mjs" menu` |
| `stock-tabs` | guard: passed with and without the mod | `node "$MODJOLT_CHECKS/tab-stacks.mjs" stock` |

It does not touch your existing copies of vscode or their data: your agent fetches a fresh copy. Undo restores code, not data the app stored while the mod ran. A check proves the behaviour it tests, not that the code is safe.

**Safety.** Someone else's code. Its checks, dependency install and build then run in the operating system's sandbox and with no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network). The app then runs with your own rights.

## Licence

- Upstream: [microsoft/vscode](https://github.com/microsoft/vscode), MIT; its licence file: [UPSTREAM-LICENSE.txt](UPSTREAM-LICENSE.txt) (`LICENSE.txt`). The change follows the upstream licence.
- This repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)), unless their creator says otherwise.
- Independent of the microsoft/vscode project. Licence notices stay if the credit below is removed.

<!-- modjolt:generated end -->

Made with [ModJolt](https://github.com/modjolt/modjolt). This line may be removed. The licence notice stays.
