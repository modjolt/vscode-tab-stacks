// Starts the built VS Code's own web server with a throwaway profile and opens it in headless Chrome on a
// folder with four files. Files are opened from the Explorer, tabs are right-clicked and the menu items, the
// stack's name and colour are chosen with real mouse and keyboard events, and what the tab bar shows is read
// back. The workbench is the same code as in the desktop app.
//
//   node tab-stacks.mjs stock  four files open as four tabs, in order; a click opens a tab, a right-click opens
//                              its menu, and nothing is hidden  (guard)
//   node tab-stacks.mjs stack  a tab goes into a new stack "API", green; a tab further right is added and moves
//                              next to it; a click on the name collapses the stack to its name, hiding its tabs
//                              and opening a tab outside it; after a reload it is still there, collapsed; a
//                              click expands it  (proof)
//   node tab-stacks.mjs menu   renaming the stack, changing its colour, removing a tab from it, and closing
//                              the stack, which closes its tabs and leaves the others  (proof)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const mode = process.argv[2];
if (!["stock", "stack", "menu"].includes(mode)) {
  console.error("usage: node tab-stacks.mjs stock|stack|menu");
  process.exit(2);
}
const app = process.cwd();
const main = path.join(app, "out/server-main.js");
if (!fs.existsSync(main)) {
  console.error("no built VS Code in " + app + " (run the build first)");
  process.exit(2);
}
const browser = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((c) => c && fs.existsSync(c));
if (!browser) {
  console.error("no Chrome/Chromium found; set CHROME");
  process.exit(2);
}

// inside the app's own ignored build folder: a short path, which the server needs for its sockets
fs.mkdirSync(path.join(app, ".build"), { recursive: true });
const dir = fs.mkdtempSync(path.join(app, ".build", "ts-"));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ts-chrome-"));
const settings = path.join(dir, "data/data/Machine/settings.json");
// the folder and the shared settings beside it: in the temporary folder, outside the app
const root = fs.mkdtempSync(path.join(os.tmpdir(), "ts-ws-"));
const work = path.join(root, "work");
fs.mkdirSync(path.dirname(settings), { recursive: true });
fs.mkdirSync(work);
fs.writeFileSync(path.join(work, "a.txt"), "hello\n");
for (const name of ["b.ts", "c.ts", "d.ts"]) fs.writeFileSync(path.join(work, name), `export const ${name[0]} = 1;\n`);
const machine = path.dirname(settings);
const json = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2)); };
const base = {
  "workbench.startupEditor": "none", "telemetry.telemetryLevel": "off", "extensions.autoCheckUpdates": false,
  "workbench.secondarySideBar.defaultVisibility": "hidden", "chat.disableAIFeatures": true, "git.enabled": false,
  "security.workspace.trust.enabled": false,
};
json(settings, { ...base, "workbench.editor.enablePreview": false, "window.title": "tab-stacks ${activeEditorShort}" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let log = "";
const start = (command, args, env = {}) => {
  const child = spawn(command, args, { cwd: app, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  return child;
};
const server = start(process.execPath, [main, "--host", "127.0.0.1", "--port", "0", "--without-connection-token", "--accept-server-license-terms",
  "--server-data-dir", path.join(dir, "data"), "--telemetry-level", "off"], { NODE_ENV: "development", VSCODE_DEV: "1" });
// --no-sandbox: a browser cannot start its own sandbox inside the operating-system sandbox this check runs in
const chrome = start(browser, ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-sync",
  "--window-size=1280,800", "--user-data-dir=" + profile, "--remote-debugging-port=0", "about:blank"]);
const end = async (code) => {
  for (const child of [chrome, server]) { try { child.kill("SIGKILL"); } catch {} }
  await sleep(1500);
  for (const d of [dir, profile, root]) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 }); } catch {} }
  process.exit(code);
};
const fail = (message) => { console.error("FAIL: " + message); return end(1); };
const until = async (what, seconds, f) => {
  for (let i = 0; i < seconds * 4; i++) { const v = await f().catch(() => null); if (v) return v; await sleep(250); }
  console.error(log.slice(-1500));
  await fail(what);
};

const web = await until("the VS Code server did not start", 60, async () => /Extension host agent listening on (\d+)/.exec(log)?.[1]);
const port = await until("the browser did not start", 60, async () => /DevTools listening on ws:\/\/[^:]+:(\d+)/.exec(log)?.[1]);
const page = await until("no browser page", 30, async () => (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"));
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d.result ?? {}); waiting.delete(d.id); };
const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.value;
const file = "vscode-remote://127.0.0.1:" + web + path.join(work, "a.txt");
await send("Page.enable");
await send("Page.navigate", { url: `http://127.0.0.1:${web}/?folder=${encodeURIComponent(work)}` });
await send("DOM.enable");
await send("CSS.enable");
const box = (selector) => js(`(() => { const e = ${selector}; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`);
const mouse = async (type, x, y, button = "left", clickCount = 1) => send("Input.dispatchMouseEvent", { type, x, y, button, buttons: type === "mouseReleased" ? 0 : (button === "middle" ? 4 : 1), clickCount });
const click = async (b, { button = "left", count = 1 } = {}) => {
  const x = b.x + b.w / 2, y = b.y + b.h / 2;
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  for (let c = 1; c <= count; c++) { await mouse("mousePressed", x, y, button, c); await mouse("mouseReleased", x, y, button, c); }
};

const title = () => js("document.title");
const tabs = () => js(`[...document.querySelectorAll(".part.editor .tabs-container > .tab")].map(t => { const chip = t.querySelector(".tab-stack-chip"); const line = t.querySelector(".tab-stack-line"); return { name: t.querySelector(".label-name")?.textContent, shown: t.checkVisibility(), label: !!t.querySelector(".monaco-icon-label")?.checkVisibility(), active: t.classList.contains("active"), chip: chip && chip.checkVisibility() ? chip.textContent : null, line: line && line.checkVisibility() ? getComputedStyle(line).backgroundColor : null }; })`);
const tabBox = (name) => box(`[...document.querySelectorAll(".part.editor .tabs-container > .tab")].find(t => t.querySelector(".label-name")?.textContent === ${JSON.stringify(name)})`);
const chipBox = () => box(`[...document.querySelectorAll(".part.editor .tabs-container > .tab .tab-stack-chip")].find(c => c.checkVisibility())`);
const deep = `(() => { const all = []; const walk = (root) => { for (const e of root.querySelectorAll("*")) { all.push(e); if (e.shadowRoot) walk(e.shadowRoot); } }; walk(document); return all; })()`;
const menuItem = (text) => box(`${deep}.find(e => e.classList?.contains("action-label") && e.textContent.trim() === ${JSON.stringify(text)} && e.checkVisibility())`);
const quickInput = () => js(`(() => { const q = document.querySelector(".quick-input-widget"); return !!q && q.checkVisibility(); })()`);
const key = async (k, code, kc, extra = {}) => { await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: k, code, windowsVirtualKeyCode: kc, ...extra }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: kc }); };
const enter = () => key("Enter", "Enter", 13);
const type = async (text) => { await send("Input.insertText", { text }); await sleep(400); };
const names = async () => (await tabs()).map((t) => t.name);
const tab = async (name) => (await tabs()).find((t) => t.name === name);
const openFile = async (name) => {
  const row = await until(`no ${name} in the Explorer`, 20, () => box(`[...document.querySelectorAll(".explorer-folders-view .monaco-list-row")].find(r => r.querySelector(".label-name")?.textContent === ${JSON.stringify(name)})`));
  // Right after the window opens a click can be lost while the Explorer is still settling: click again if needed
  for (let attempt = 1; attempt <= 4; attempt++) {
    await click(await box(`[...document.querySelectorAll(".explorer-folders-view .monaco-list-row")].find(r => r.querySelector(".label-name")?.textContent === ${JSON.stringify(name)})`) ?? row);
    for (let i = 0; i < 20; i++) { if ((await title())?.includes(name)) return; await sleep(250); }
  }
  await fail(`${name} did not open`);
};
const menu = async (name, item) => {
  await click(await tabBox(name), { button: "right" });
  const b = await until(`the menu of ${name} has no "${item}"`, 10, () => menuItem(item));
  await sleep(300);
  await click(b);
};
const pickQuick = async (text) => {
  await until("no input box or list", 10, quickInput);
  await sleep(300);
  if (text !== undefined) await type(text);
  await enter();
  await sleep(500);
};
const GREEN = "rgb(95, 199, 122)", BLUE = "rgb(110, 160, 247)", PURPLE = "rgb(183, 148, 246)";

await until("the window did not open", 90, async () => (await title())?.startsWith("tab-stacks"));
await sleep(1500);
// A Welcome tab may open at the start: close it (middle click)
if (await until("no tab bar", 10, async () => (await names()) ?? [])) {
  for (const name of await names()) {
    await click(await tabBox(name), { button: "middle" });
    await until(`the ${name} tab did not close`, 10, async () => !(await names()).includes(name));
  }
}
for (const name of ["a.txt", "b.ts", "c.ts", "d.ts"]) await openFile(name);
await until("the four tabs are not a, b, c, d", 10, async () => JSON.stringify(await names()) === JSON.stringify(["a.txt", "b.ts", "c.ts", "d.ts"]));

if (mode === "stock") {
  const all = await tabs();
  if (all.some((t) => !t.shown || !t.label)) await fail("a tab or its name is hidden: " + JSON.stringify(all));
  if (await chipBox()) await fail("a tab stack name shows without a stack");
  await click(await tabBox("b.ts"));
  await until("clicking the b.ts tab did not open it", 10, async () => (await tab("b.ts"))?.active && (await title())?.includes("b.ts"));
  await click(await tabBox("c.ts"), { button: "right" });
  await until("right-clicking a tab did not open its menu with Close", 10, () => menuItem("Close"));
  await key("Escape", "Escape", 27);
  console.log("OK stock: a, b, c, d open as four tabs in order, all shown; a click opens a tab and a right-click opens its menu");
  await end(0);
}

if (mode === "stack") {
  await menu("b.ts", "Add Tab to New Tab Stack...");
  await pickQuick("API");
  await pickQuick("Green");
  await until("b.ts is not in a stack named API with a green line", 10, async () => { const t = await tab("b.ts"); return t.chip === "API" && t.line === GREEN; });
  if ((await tab("c.ts")).line || (await tab("a.txt")).line) await fail("tabs outside the stack have its line");
  await menu("d.ts", "Add Tab to Tab Stack...");
  await pickQuick();
  await until("d.ts did not join the stack next to b.ts", 10, async () => JSON.stringify(await names()) === JSON.stringify(["a.txt", "b.ts", "d.ts", "c.ts"]) && (await tab("d.ts")).line === GREEN && !(await tab("d.ts")).chip);
  await click(await tabBox("d.ts"));
  await until("d.ts did not open", 10, async () => (await title())?.includes("d.ts"));

  await click(await chipBox());
  const collapsed = async () => { const b = await tab("b.ts"), d = await tab("d.ts"), a = await tab("a.txt"), c = await tab("c.ts"); return b?.shown && b.chip === "API" && !b.label && d && !d.shown && a.shown && c.shown; };
  await until("a click on API did not collapse the stack to its name", 10, collapsed);
  await until("collapsing did not open a tab outside the stack", 10, async () => (await title())?.includes("c.ts") && (await tab("c.ts")).active);
  const before = await names();

  // Reload the window the way a person does (Developer: Reload Window), which saves the window's state first
  await key("F1", "F1", 112);
  await until("no command palette", 10, quickInput);
  await type("Developer: Reload Window");
  await sleep(600);
  await enter();
  await sleep(3000);
  await until("the window did not come back with its four tabs", 90, async () => (await title())?.includes("c.ts") && (await names()).length === 4);
  await sleep(1500);
  await until("after a reload the stack is not there, collapsed", 15, collapsed);
  if (JSON.stringify(await names()) !== JSON.stringify(before)) await fail("after a reload the tabs are in another order: " + JSON.stringify(await names()));

  await click(await chipBox());
  await until("a click on API did not expand the stack", 10, async () => { const b = await tab("b.ts"), d = await tab("d.ts"); return b.label && b.chip === "API" && d.shown && d.line === GREEN; });
  console.log(`OK stack: b.ts went into "API" (green), d.ts joined and moved next to it (${JSON.stringify(before)}); the name collapsed the stack, hid d.ts and opened c.ts; after a reload it was still collapsed; the name expanded it again`);
  await end(0);
}

// menu
await menu("b.ts", "Add Tab to New Tab Stack...");
await pickQuick("Docs");
await pickQuick("Blue");
await menu("c.ts", "Add Tab to Tab Stack...");
await pickQuick();
await until("b.ts and c.ts are not in the blue stack Docs", 10, async () => (await tab("b.ts")).chip === "Docs" && (await tab("b.ts")).line === BLUE && (await tab("c.ts")).line === BLUE);
await menu("c.ts", "Rename Tab Stack...");
await until("no input box", 10, quickInput);
await sleep(300);
await key("a", "KeyA", 65, { modifiers: process.platform === "darwin" ? 4 : 2, commands: ["selectAll"] });
await type("Notes");
await enter();
await until("renaming did not change the name to Notes", 10, async () => (await tab("b.ts")).chip === "Notes");
await menu("b.ts", "Change Tab Stack Colour...");
await pickQuick("Purple");
await until("the colour did not change to purple", 10, async () => (await tab("b.ts")).line === PURPLE && (await tab("c.ts")).line === PURPLE);
await menu("c.ts", "Remove Tab from Tab Stack");
await until("c.ts did not leave the stack", 10, async () => !(await tab("c.ts")).line && (await tab("b.ts")).chip === "Notes");
await menu("c.ts", "Add Tab to Tab Stack...");
await pickQuick();
await until("c.ts did not join again", 10, async () => (await tab("c.ts")).line === PURPLE);
await menu("b.ts", "Close Tab Stack");
await until("closing the stack did not close b.ts and c.ts and keep a.txt and d.ts", 10, async () => JSON.stringify(await names()) === JSON.stringify(["a.txt", "d.ts"]));
if ((await tabs()).some((t) => t.line || t.chip)) await fail("a stack is left after closing it");
console.log("OK menu: Docs (blue) renamed to Notes, coloured purple; c.ts removed and added again; closing the stack closed b.ts and c.ts and left a.txt and d.ts");
await end(0);
