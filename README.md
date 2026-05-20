# Quick QR — Adobe Express Add-on

Generate a QR code from any URL or text, preview it live inside your panel, and insert it directly onto your design — all without leaving Adobe Express, and without a server.

> **Part 1 of 5** in the [*When to Add a Backend to Your Adobe Express Add-on*](https://blog.developer.adobe.com) series.  
> Each post lives on its own branch. You are on **`post-1`** — the client-only starting point.

---

## What it does

- Type any URL or text → see a live QR code preview in the panel
- Click **Insert QR Code** → the QR appears on your Express canvas as a real image
- Move, resize, and style it like any other design element
- Runs entirely in the browser — no server, no API keys, no deployment

---

## Prerequisites

| Requirement | Version / Notes |
|---|---|
| Node.js | 18 or later |
| npm | 10 or later |
| Adobe account | Free — sign up at [adobe.com/express](https://www.adobe.com/express/) |

---

## Getting started

```bash
# Install dependencies
npm install

# Build the add-on
npm run build

# Start the local development server
npm run start
```

The dev server runs on `https://localhost:5241` by default. Express only loads development add-ons over HTTPS, so you may be prompted to trust a local SSL certificate the first time.

### Load in Adobe Express

1. Open [new.express.adobe.com](https://new.express.adobe.com)
2. Click your **profile picture** → **Settings** → enable **Add-on Development**
3. Create or open any design
4. In the left sidebar, click **Add-ons** → **Your add-ons** → enable **Add-on testing**
5. Under **In development**, click **Quick QR**

---

## How it works

Adobe Express add-ons run in two separate JavaScript environments. Understanding this split is the most important concept in add-on development.

```
┌─────────────────────────────────────────────────┐
│                  Adobe Express                  │
│                                                 │
│   ┌──────────────────┐      ┌────────────────┐  │
│   │   Panel (UI)     │─────▶│Document Sandbox│  │
│   │   src/ui/        │      │ src/sandbox/   │  │
│   │                  │      │                │  │
│   │  React + QR lib  │      │  Document API  │  │
│   │  User input      │      │  Insert image  │  │
│   └──────────────────┘      └────────────────┘  │
│        Uint8Array →              → canvas        │
└─────────────────────────────────────────────────┘
```

| Runtime | Location | What it can do |
|---|---|---|
| **Panel (UI)** | `src/ui/` | React, QR generation, user input — no canvas access |
| **Document sandbox** | `src/sandbox/code.ts` | Full Express Document API — can read and write the design |

**The panel cannot modify the document directly.** When the user clicks Insert, the panel converts the QR canvas to a `Uint8Array` and passes it to the sandbox. The sandbox loads it as a bitmap and appends an image container to the page.

---

## Project structure

```
quick-qr/
├── src/
│   ├── manifest.json              # Add-on ID, name, sandbox entry point
│   ├── ui/
│   │   ├── index.tsx              # SDK bootstrap, renders <App />
│   │   └── components/
│   │       ├── App.tsx            # Panel UI — URL input, QR preview, Insert button
│   │       └── App.css            # Preview layout and containment
│   ├── sandbox/
│   │   └── code.ts               # insertQRCode — loads bitmap, places on canvas
│   └── models/
│       └── DocumentSandboxApi.ts  # Shared TypeScript interface (UI ↔ sandbox)
├── dist/                          # Build output (generated)
└── package.json
```

---

## Scripts

| Command | What it does |
|---|---|
| `npm run build` | Compile TypeScript, bundle panel and sandbox → `dist/` |
| `npm run start` | Build + serve over local HTTPS for testing in Express |
| `npm run clean` | Remove `dist/` |
| `npm run package` | Create a distributable `.ccx` file for submission |

---

## Key implementation details

**`src/ui/components/App.tsx`** — The QR generator instance is created once at module level and updated with `qrCode.update({ data: url })` on every URL change. This avoids recreating the instance on each keystroke.

**`src/sandbox/code.ts`** — The insert flow requires three steps in order:
1. `editor.loadBitmapImage(blob)` — registers the image with Express (async)
2. `editor.queueAsyncEdit(...)` — ensures the DOM mutation runs at a safe point
3. `editor.createImageContainer(...)` + `.append(...)` — places the image on the page

Skipping `queueAsyncEdit` after an `await` causes a silent failure — the button appears to work but nothing appears on the canvas.

**`src/models/DocumentSandboxApi.ts`** — The shared interface is imported by both runtimes. Any mismatch in function names or types is caught at compile time by TypeScript.

---

## The series

This repository grows across five posts, each on its own branch. The blog follows the same structure — one product, one new capability per post.

| Branch | Post | What gets added |
|---|---|---|
| **`post-1`** ← you are here | 1 | Client-only QR generation and insert |
| `post-2` | 2 | Saved QR library (Convex database) |
| `post-3` | 3 | User accounts and sharing (Convex Auth) |
| `post-4` | 4 | Scan analytics (server redirect + dashboard) |
| `post-5` | 5 | Full QR styling, production checklist, package, and publish |

---

## Troubleshooting

**Insert QR Code does nothing**
Open `src/manifest.json` and confirm `"documentSandbox": "code.js"` is present inside the `entryPoints` object. Run `npm run build` after any manifest change.

**The panel loads but Insert never fires**
Open your browser's developer tools (F12) → Console while Express is open. The most likely causes are a compile error in `code.ts` or a missing `runtime.exposeApi(sandboxApi)` call.

**QR preview does not update when typing**
Verify that `setUrl` is wired to `onInput` on the text field, and that `qrCode.update({ data: url })` runs inside the `useEffect` in `QRPreview`.

**Build errors after pulling an update**
Run `npm install` followed by `npm update @adobe/ccweb-add-on-scripts`, then `npm run build`.

---

## Resources

- [Adobe Express add-on documentation](https://developer.adobe.com/express/add-ons/)
- [Add-on architecture overview](https://developer.adobe.com/express/add-ons/docs/guides/learn/platform-concepts/architecture)
- [Express Document API reference](https://developer.adobe.com/express/add-ons/docs/references/document-sandbox/document-apis/)
- [qr-code-styling on GitHub](https://github.com/kozakdenys/qr-code-styling) (MIT license)
- [Adobe Express Discord](https://discord.gg/nc3QDyFeb4) — `#add-on-developers`

---

## License

MIT
