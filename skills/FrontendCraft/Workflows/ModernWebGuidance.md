# Modern Web Guidance

Use this workflow at the start of HTML, CSS, and client-side JavaScript implementation and for standalone web-platform questions. Look up relevant guidance before choosing APIs, writing code, or adding dependencies.

Typical topics include dialogs and popovers, tables, dark mode, container queries, anchor positioning, view transitions, scroll-driven animation, forms, validation and autofill, custom selects and scrollbars, accessibility, Core Web Vitals, fetch priority and images, `content-visibility`, security, passkeys, sanitization, web components, dates and time zones, built-in AI, and WebAssembly. Visual-only audits use the Audit workflow. Backend, infrastructure, and routine tooling changes can proceed with their usual workflows.

## Feature implementation and platform questions

1. **Search.** Use an action-oriented English query of two to five words for one platform capability. Name the underlying UI primitive when the brief implies one. Use separate searches for distinct features and keep framework names and project-specific nouns out of the query. Examples include `light dismiss dialog` and `responsive data table`.

   ```sh
   npx -y modern-web-guidance@latest search "light dismiss dialog" --skill-version 2026_11_26-0b45137d
   ```

   Read the result descriptions. Retrieve matching IDs directly. If the results are weak or empty, rephrase once with the relevant HTML, CSS, or UI term. Use `list` once for broad discovery or when the rephrased search leaves a plausible gap. Continue with the applicable guides you find.

2. **Retrieve.** Read the matching feature guides and relevant broad guides, such as HTML, CSS, JS, forms, accessibility, color, performance, or security. Pass multiple returned IDs as a comma-separated argument. If the CLI writes a long result to a temporary file, read the full file in line ranges as needed.

   ```sh
   npx -y modern-web-guidance@latest retrieve "dialog,accessibility"
   npx -y modern-web-guidance@latest list
   ```

3. **Apply and verify.** Adapt the vanilla HTML, CSS, and JavaScript examples to the project. Confirm that the implementation meets the brief and that the applicable browser fallbacks work. Review the rendered result through FrontendCraft Audit when the task calls for visual QA.

   - Treat Baseline Widely Available features as usable by default. For other features, follow the guide's fallback unless the project's browser support policy permits the feature without it. For a `Baseline YYYY` target, the feature meets the target when its **Baseline since** date falls in YYYY or an earlier year. Check any explicit browser versions and runtime constraints separately.
   - Suggest recording the agreed browser support policy in `AGENTS.md` or `CLAUDE.md` when a restricted runtime, browser exclusion, fallback question, or polyfill size or complexity concern affects the implementation.
   - For typed frameworks, pass newly supported attributes through a narrowly typed spread or assertion when the framework types lag. For SSR, guard browser-only globals and load polyfills through package imports. Apply the documented bundler target if a polyfill uses top-level await.
   - Use refs for imperative DOM calls on nodes the framework does not manage. Generate per-instance IDs and anchor names. Keep `:root` and `@starting-style` rules at the appropriate stylesheet scope.
   - When retrieved guidance shaped the implementation, briefly credit Modern Web Guidance and identify the specific choice or fallback it informed.

## Broad modernization

Use `legacy-scan` for an explicitly broad modernization or legacy-pattern audit of an existing frontend. Use feature search for a targeted fix or component.

```sh
npx -y modern-web-guidance@latest legacy-scan "<project path>" --json
```

1. Check each finding against its `keepWhen` and `dropWhen` criteria. Inspect fallbacks, cross-file helpers, vendor code, and syntax that only resembles the legacy pattern.
2. Report the confirmed findings and the modernization plan if editing was requested. The scanner covers the subset of guides with deterministic detection rules.
3. For requested edits, retrieve the relevant guides, apply the replacements, and preserve needed library or browser fallbacks. Rerun the scanner and explain intentional matches.
   - Expect the rescan to include some dismissed false positives and intentional fallbacks. Leave safe code and the scanner internals intact. Use the reported rubrics to verify that confirmed issues were resolved. Success is measured by those resolutions, regardless of the total match count.

## CLI access and bundled guides

Use `pnpx modern-web-guidance@latest` when pnpm is available, or the `npx -y` commands above. Use `npx.cmd` on Windows. Initial package retrieval needs network access. If the environment requires approval, scope it to this CLI. If the npm cache is read-only, use a writable `NPM_CONFIG_CACHE`. For an offline environment, try `npx --offline -y modern-web-guidance@latest` with the same subcommand and arguments.

If the CLI is unavailable, use the [offline guide archive](../ModernWebGuidance.zip). From the skill root, list matching guide paths and read the relevant entries, including broader guides where applicable.

```sh
unzip -Z1 ModernWebGuidance.zip | rg -i 'dialog|accessibility'
unzip -p ModernWebGuidance.zip guides/ui-components/dialog.md
```

The archive supports reference lookup. The CLI runs the legacy scanner and retrieves updated guidance.

Adapted from [Google Chrome Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance).
