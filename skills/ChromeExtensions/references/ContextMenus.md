# Context Menus

## Setup

```json
{ "permissions": ["contextMenus"] }
```

## Creating Menus

Create in the service worker, typically in `onInstalled` (menus persist, but re-creating is idempotent):

```js
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-link',
    title: 'Save to Reading List',
    contexts: ['link']        // Only show on right-click of links
  });

  chrome.contextMenus.create({
    id: 'translate-selection',
    title: 'Translate "%s"',   // %s = selected text
    contexts: ['selection']
  });

  // M150+: Context menu for the tab strip (right-clicking a tab)
  chrome.contextMenus.create({
    id: 'duplicate-tab',
    title: 'Custom Duplicate Tab',
    contexts: ['tab']
  });
});
```

## Handling Clicks

```js
chrome.contextMenus.onClicked.addListener((info, tab) => {
  switch (info.menuItemId) {
    case 'save-link':
      saveLink(info.linkUrl, info.selectionText || info.linkUrl);
      break;
    case 'translate-selection':
      translateText(info.selectionText, tab.id);
      break;
    case 'duplicate-tab':
      chrome.tabs.duplicate(tab.id); // 'tab' parameter is the clicked tab
      break;
  }
});
```

## Context Types

`all`, `page`, `frame`, `selection`, `link`, `editable`, `image`, `video`, `audio`, `launcher`, `browser_action`, `action`, `tab` (M150+)

## Submenus

```js
chrome.contextMenus.create({ id: 'parent', title: 'My Extension', contexts: ['page'] });
chrome.contextMenus.create({ id: 'child1', parentId: 'parent', title: 'Option 1', contexts: ['page'] });
chrome.contextMenus.create({ id: 'child2', parentId: 'parent', title: 'Option 2', contexts: ['page'] });
```

## Dynamic Updates

```js
chrome.contextMenus.update('save-link', { title: 'New Title' });
chrome.contextMenus.remove('save-link');
chrome.contextMenus.removeAll();
```

## User Confirmation After Action

Never let a context menu action finish silently. Confirm it with a short badge flash or an injected toast in the active tab:

```js
// service-worker.js — inject a brief toast into the target tab (requires "scripting" permission)
async function showToast(tabId, message) {
  await chrome.scripting.executeScript({
    target: { tabId },
    args: [message],
    func: (text) => {
      const id = 'ext-confirmation-toast';
      document.getElementById(id)?.remove();
      const el = document.createElement('div');
      el.id = id;
      el.setAttribute('role', 'status');
      el.textContent = text;
      Object.assign(el.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: '2147483647',
        padding: '10px 14px',
        borderRadius: '8px',
        background: '#111827',
        color: '#ffffff',
        font: '14px/1.4 system-ui, sans-serif',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)',
      });
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2200);
    },
  });
}
```

If the action runs on a restricted page (`chrome://` or the Web Store where scripting is blocked), fall back to flashing the action badge via `chrome.action.setBadgeText` and clearing it with `chrome.alarms`, or showing a notification using a verified icon or data URL (see [`Icons.md`](Icons.md)).
