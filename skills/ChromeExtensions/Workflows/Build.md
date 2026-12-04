# Build

Build, modify, or debug a Manifest V3 Chrome extension. Follow each step in order and verify every item in [`OutputChecklist.md`](../OutputChecklist.md) before delivering.

## 1. Lock in Manifest V3 invariants

Never generate Manifest V2 code:

- Use `manifest_version: 3`, `background.service_worker` (not `background.scripts`), `chrome.action` (not `chrome.browserAction`), and `chrome.scripting.executeScript` (not `chrome.tabs.executeScript`).
- Separate `permissions` from `host_permissions`, and scope `host_permissions` to specific origins unless the extension genuinely needs `<all_urls>`.
- Include `"action": {}` (or a popup/title config) whenever calling any `chrome.action.*` API, or `chrome.action` is `undefined`.
- Never place inline `<script>` blocks or inline event handlers in extension HTML; use external `<script src="...">` files and `addEventListener`.
- Never reference icon or notification image paths that do not exist on disk at their declared dimensions; generate real PNGs, use runtime data URLs, or omit manifest icons.

## 2. Read the canonical topic references before coding

Before writing code for any capability below, open its canonical reference in `references/` so you apply its exact failure guards and patterns:

- **Permissions, `tab.url`, `activeTab`, and gesture timing:** [`references/Permissions.md`](../references/Permissions.md) (`activeTab` does not work from side panel clicks; start `chrome.permissions.request()` synchronously before any `await` in `onMessage`).
- **Side panels:** [`references/SidePanel.md`](../references/SidePanel.md) (always provide an explicit open trigger; property is `openPanelOnActionClick`, never `openPanelOnActionIconClick`; do not combine `setPanelBehavior` with `default_popup`).
- **Service worker lifetime:** [`references/ServiceWorker.md`](../references/ServiceWorker.md) (never hold state in module globals; persist in `chrome.storage` and schedule with `chrome.alarms`).
- **Message passing and offscreen documents:** [`references/MessagePassing.md`](../references/MessagePassing.md) (offscreen documents only have `chrome.runtime` messaging and Web APIs; return `true` synchronously with an `async` IIFE for async `sendResponse`).
- **Content scripts and popups:** [`references/ContentScripts.md`](../references/ContentScripts.md) (batch heavy DOM writes with `requestAnimationFrame`) and [`references/PopupUi.md`](../references/PopupUi.md).
- **Sandboxed code execution and CSP:** [`references/CspSandbox.md`](../references/CspSandbox.md) (sandbox pages, Blob URLs, or `srcdoc`; no `eval()` in extension pages).
- **Icons and notifications:** [`references/Icons.md`](../references/Icons.md) (build scripts and `OffscreenCanvas` `getIconDataUrl()` helper).
- **Tabs, windows, storage, menus, omnibox, DNR, APIs:** [`references/TabManagement.md`](../references/TabManagement.md) (`chrome.windows` has no `.query()`), [`references/Storage.md`](../references/Storage.md), [`references/ContextMenus.md`](../references/ContextMenus.md) (always confirm actions visually; `"tab"` context requires Chrome M150+), [`references/Omnibox.md`](../references/Omnibox.md), [`references/DeclarativeNetRequest.md`](../references/DeclarativeNetRequest.md), and [`references/ApiCalling.md`](../references/ApiCalling.md).
- **Capture, user scripts, auth, DevTools, Prompt API:** [`references/MediaCapture.md`](../references/MediaCapture.md) (session-storage state machine lock; `desktopCapture` requires `targetTab` with `tabs` permission), [`references/UserScripts.md`](../references/UserScripts.md), [`references/AuthIdentity.md`](../references/AuthIdentity.md), [`references/Devtools.md`](../references/Devtools.md) (panel paths are relative to the extension root), and [`references/PromptApi.md`](../references/PromptApi.md).

## 3. Implement with async/await and explicit error handling

- Write all Chrome API calls with `async`/`await` (no `.then()` chains) and handle errors around every async operation, tab message, and permission check.
- Keep exclusive resources (`chrome.tabCapture`, `chrome.desktopCapture`, `chrome.offscreen.createDocument`) behind a persisted state-machine lock in `chrome.storage.session`.
- Keep service workers stateless across restarts by reading and writing `chrome.storage` on each event.

## 4. Verify the extension

Walk every item in [`OutputChecklist.md`](../OutputChecklist.md) against the built files before delivering. Continue with [Publish](Publish.md) whenever the changes affect store copy, permissions, privacy disclosures, assets, or release history.
