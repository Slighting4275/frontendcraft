# Audit preview

Pick a preview before capturing pages. For each sample, keep its desktop URL, mobile URL, and document selector together so screenshots, scrolling, and measurements use the same page and viewport.

| Browser and site | Preview | Document to measure |
| --- | --- | --- |
| The browser can set its viewport | Use the project's development server or a static preview. Open the sample URL directly at both sizes. | `document` |
| The browser has a fixed window and the site can run as static output | Build or locate the static output. Start the bundled server and open the sample URL directly for desktop. Generate a frame URL for mobile. | `document` (`Tools/Measure.js` auto-unwraps `#frontendcraft-preview`) |
| The browser has a fixed window and the site requires its own server | Use the project's server for desktop. If no resizable browser is available, record mobile as unmeasured and name the limitation. | `document` for desktop |

Reuse a running server when it serves the right output. To start the bundled static preview, run this command in a dedicated process and record the process ID or session handle and the URL it prints.

```text
bun "<skill dir>/Tools/Serve.ts" "<static output folder>" [port]
node "<skill dir>/Tools/Serve.ts" "<static output folder>" [port]
```

For each mobile sample in a fixed-size browser, generate its frame URL from the full page URL on the bundled server. Include the route's query and fragment, if present. The command encodes them for the frame.

```text
bun "<skill dir>/Tools/Serve.ts" --frame-url "http://127.0.0.1:4173/catalog/?sort=name&view=list#results"
node "<skill dir>/Tools/Serve.ts" --frame-url "http://127.0.0.1:4173/catalog/?sort=name&view=list#results"
```

Open the printed URL, then wait for the frame's own page, fonts, and visible assets to load. Verify the frame document has the expected route and viewport. Scroll that document with `document.querySelector('#frontendcraft-preview').contentWindow.scrollBy(0, 800)`. Capture the frame at its full size, using a frame screenshot or cropping the surrounding wrapper. A frame gives responsive layout evidence. Use a native mobile viewport or device when testing behavior that depends on touch, device pixel ratio, or the user agent.

Use isolated tabs or browser contexts for JavaScript-off and reduced-motion views when available. With a setting that affects an existing tab or context, record its original value before switching the state. Reload after changing JavaScript availability or the motion preference and confirm the requested state before collecting evidence.

Record tabs, contexts, processes, and browser settings changed for the audit. When finished or interrupted, close the tabs and contexts created for the audit, stop the servers started for it, and restore any existing browser settings changed for the audit.
