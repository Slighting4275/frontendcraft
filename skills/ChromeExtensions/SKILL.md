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

Use both workflows when a code change affects the extension's store presence. Load the relevant entries in the [reference index](ReferenceFiles.md) as needed. If you use Claude PAI, follow its local workflow notification convention.

## Examples

- **“Build a Chrome extension with a side panel.”** Use Build. Read the side panel and permissions references, then verify the manifest and panel opener.
- **“Fix my extension's action popup and update its store listing.”** Use Build for the popup, then Publish for the listing and release notes.
- **“Prepare my extension for Chrome Web Store review.”** Use Publish. Check the permission justifications, privacy disclosures, and release ZIP.

Source [Chrome Extensions skill from Google Chrome Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance/tree/main/skills/chrome-extensions). [Apache-2.0 license](LICENSE).
