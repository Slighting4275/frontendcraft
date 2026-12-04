# Publish

Use this workflow for Chrome Web Store preparation, submission, updates, and review responses. When the work also changes extension code or `manifest.json`, run [Build](Build.md) and verify [`OutputChecklist.md`](../OutputChecklist.md) first.

## 1. Create or update `CHROMEWEBSTORE.md`

Maintain `CHROMEWEBSTORE.md` in the project root as the single copy-paste source for the Chrome Developer Dashboard. Start from [`references/ChromeWebStoreTemplate.md`](../references/ChromeWebStoreTemplate.md).

Create it as soon as the user asks to prepare for publishing or you start an extension intended for the store. Update it whenever any of these change:

- **User-facing behavior:** bump the last-updated date, refresh descriptions, and add a Version History entry.
- **`manifest.json` permissions or `host_permissions`:** update Permissions Justification with a specific plain-English reason for every permission and host pattern.
- **Data collection, storage, or network transmission:** update Privacy & Data Use and align the privacy policy using [`references/PrivacyPolicy.md`](../references/PrivacyPolicy.md).
- **Icons or UI:** note which store screenshots need refreshing.
- **Store rejection:** record the fix and update Version History.

## 2. Pull facts from the codebase and write benefit-led store copy

Derive every claim directly from the project files:

1. Read `manifest.json` for name, version, description, permissions, and `host_permissions`.
2. Inspect the codebase for storage, `fetch`, and analytics behavior.
3. Verify real icon files and dimensions.
4. Review the extension UI to describe user-visible capabilities accurately.

Follow [`references/StoreListing.md`](../references/StoreListing.md) for copy structure, single-purpose statements, common rejection reasons, and the implementation-detail rule (lead with concrete user benefits and strip API, library, and architecture names from user-facing copy).

## 3. Run the pre-publish review gate

Before zipping or submitting, walk every item in [`ReviewChecklist.md`](../ReviewChecklist.md) (manifest/listing parity, permission justifications, live privacy policy URL, required screenshot sizes, and clean release ZIP exclusions).
