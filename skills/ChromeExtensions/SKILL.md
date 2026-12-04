---
name: ChromeExtensions
description: Build, debug, and publish Manifest V3 Chrome extensions. USE WHEN working on a browser extension, an extension manifest.json, extension content scripts or service workers, an extension action popup or side panel, chrome.* extension APIs, userScripts, or Chrome Web Store preparation and review.
---

# Chrome Extensions

Build production-quality Chrome extensions using Manifest V3 and publish them to the Chrome Web Store.

## Customization

Before executing, check `~/.claude/PAI/USER/SKILLCUSTOMIZATIONS/ChromeExtensions/`. Load `PREFERENCES.md` and any other relevant customization files when present. Apply the defaults below when the directory is absent.

## Workflow Routing

| Workflow | Trigger | File |
|----------|---------|------|
| **Build** | Create, modify, or debug a Chrome extension, including its manifest, service worker, and extension UI | [`Workflows/Build.md`](Workflows/Build.md) |
| **Publish** | Prepare or update a Chrome Web Store listing or package, submit an extension, or address a store review | [`Workflows/Publish.md`](Workflows/Publish.md) |

Use both workflows when a code change affects the extension's store presence. Measurable delivery gates live in [`OutputChecklist.md`](OutputChecklist.md) (for Build) and [`ReviewChecklist.md`](ReviewChecklist.md) (for Publish). If you use Claude PAI, follow its local workflow notification convention.

## Topic References

Read the matching reference before writing extension code or store copy:

| Topic | Reference |
|-------|-----------|
| Permissions & `activeTab` / gesture rules | [`references/Permissions.md`](references/Permissions.md) |
| Side panels | [`references/SidePanel.md`](references/SidePanel.md) |
| Content scripts & DOM batching | [`references/ContentScripts.md`](references/ContentScripts.md) |
| Action popups | [`references/PopupUi.md`](references/PopupUi.md) |
| Service worker lifetime & alarms | [`references/ServiceWorker.md`](references/ServiceWorker.md) |
| Code execution & CSP sandboxes | [`references/CspSandbox.md`](references/CspSandbox.md) |
| External API calls | [`references/ApiCalling.md`](references/ApiCalling.md) |
| Declarative Net Request | [`references/DeclarativeNetRequest.md`](references/DeclarativeNetRequest.md) |
| Chrome Prompt API (`LanguageModel`) | [`references/PromptApi.md`](references/PromptApi.md) |
| DevTools panels | [`references/Devtools.md`](references/Devtools.md) |
| Authentication (`chrome.identity`) | [`references/AuthIdentity.md`](references/AuthIdentity.md) |
| Context menus & user feedback | [`references/ContextMenus.md`](references/ContextMenus.md) |
| Omnibox | [`references/Omnibox.md`](references/Omnibox.md) |
| Storage | [`references/Storage.md`](references/Storage.md) |
| Tab & window management | [`references/TabManagement.md`](references/TabManagement.md) |
| Tab/desktop capture & state locking | [`references/MediaCapture.md`](references/MediaCapture.md) |
| User scripts (`chrome.userScripts`) | [`references/UserScripts.md`](references/UserScripts.md) |
| Message passing & offscreen bridge | [`references/MessagePassing.md`](references/MessagePassing.md) |
| Icons & runtime data URLs | [`references/Icons.md`](references/Icons.md) |
| `CHROMEWEBSTORE.md` template | [`references/ChromeWebStoreTemplate.md`](references/ChromeWebStoreTemplate.md) |
| Privacy policy guidance | [`references/PrivacyPolicy.md`](references/PrivacyPolicy.md) |
| Store listing copy & rejections | [`references/StoreListing.md`](references/StoreListing.md) |

## Examples

- **"Build a Chrome extension with a side panel."** Use Build. Read `references/SidePanel.md` and `references/Permissions.md`, then verify against `OutputChecklist.md`.
- **"Fix my extension's action popup and update its store listing."** Use Build for the popup, then Publish for `CHROMEWEBSTORE.md` and release notes.
- **"Prepare my extension for Chrome Web Store review."** Use Publish. Check permission justifications, privacy disclosures, and `ReviewChecklist.md`.

Source [Chrome Extensions skill from Google Chrome Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance/tree/main/skills/chrome-extensions). [Apache-2.0 license](LICENSE).
