# FrontendCraft

FrontendCraft helps coding agents design, build, and audit web interfaces. It includes Modern Web Guidance for browser APIs, compatibility, fallbacks, and legacy-pattern scans. ChromeExtensions is a companion skill for building Manifest V3 extensions and preparing Chrome Web Store submissions.

| Skill | Use it for |
| --- | --- |
| [FrontendCraft](skills/FrontendCraft/SKILL.md) | Web design, HTML, CSS, client-side JavaScript, browser compatibility, and desktop and mobile audits |
| [ChromeExtensions](skills/ChromeExtensions/SKILL.md) | Chrome extension development, debugging, and publishing |

## Install

Copy the entire skill folder from `skills/` into a directory your agent scans for skills. Keep `SKILL.md`, the workflows, and their supporting files together. Use your agent’s documented skill location on Windows or Linux. Install both folders if you want ChromeExtensions to be able to refer to FrontendCraft’s web-platform guidance.

## Tooling

- For live Modern Web Guidance lookup and legacy scanning, use Node.js and npm. Run the workflow’s commands with `npx` on Linux or `npx.cmd` on Windows.
- For offline lookup, open or extract [ModernWebGuidance.zip](skills/FrontendCraft/ModernWebGuidance.zip) using your system’s ZIP tool. It contains 214 guides and their upstream license.
- For visual audits, use a browser and the project’s preview server. The bundled static preview helper uses Bun. The measurement script runs in the page’s browser context.
- Claude PAI preferences and voice notifications are optional local integrations.

## License

The two skills include their Apache-2.0 license and source attribution in their respective directories. The offline archive includes the upstream Modern Web Guidance license.
