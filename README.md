# Image Editor — Professional Print Prep

A browser-based image editor for print preparation. Runs entirely on the client: the original file is never overwritten; all edits are stored as operations and applied on preview and export.

## Quick Start

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Requires Node.js `^20.19.0` or `>=24.12.0`.

---

## What You Can Do

The interface is split into two columns:

- **Left** — image preview (upload, crop, Edited / Original comparison)
- **Right** — control panel (transform, adjustments, filters, export)

The app header includes a **light / dark** theme switcher.

### 1. Upload an Image

Until a file is selected, the left column shows an upload zone.

**How to upload:**

- Drag and drop a file onto **Drop image here**
- Or click **Select from computer** and pick a file in the dialog

**Supported formats:** PNG, JPEG, TIFF, WebP  
**Maximum size:** 50 MB

After upload, editor sections on the right become active and the preview appears on the left.

### 2. Transform (Crop)

Open the **Transform** section in the right panel.

**Crop modes:**

| Mode             | Description                               |
| ---------------- | ----------------------------------------- |
| **Free Crop**    | Free-form crop with no fixed aspect ratio |
| **Aspect Ratio** | Crop with presets: 1:1, 4:3, 3:2, 16:9    |

In Aspect Ratio mode, **Rotate** flips the aspect ratio (e.g. 4:3 → 3:4). It is disabled for 1:1.

**Workflow:**

1. Choose **Free Crop** or **Aspect Ratio**
2. A cropper appears in the left column — select the area
3. Click **Apply crop** to commit
4. **Cancel** — exit crop without saving
5. **Reset crop** — clear an applied crop (enabled only when a crop exists)

While cropping is active, other sections and export are disabled.

### 3. Adjustments (Brightness, Contrast, Saturation)

Open the **Adjustments** section.

Three sliders in the **−100 … +100** range:

- Brightness
- Contrast
- Saturation

Changes are reflected in the preview immediately.  
**Reset adjustments** clears only this section.

### 4. Color Filters

Open the **Color Filters** section.

Available filters: **None**, **Grayscale**, **Sepia**, **Vivid**, **Cool**.  
**Reset filters** returns to **None**.

### 5. Preview: Edited vs Original

At the bottom of the left column — **Edited / Original** toggle.

- **Edited** — result with crop and visual edits applied
- **Original** — source file (available only when at least one edit exists)

Use this to compare the result with the original without losing edits.

### 6. Export

At the bottom of the right panel:

| Button                    | Action                                               |
| ------------------------- | ---------------------------------------------------- |
| **Export Prepared Image** | Download the final PNG with all operations applied   |
| **Export JSON**           | Download an operations file (`name-operations.json`) |
| **Reset All Adjustments** | Clear all edits; the original image stays loaded     |

Export and full reset are enabled only when edits exist and crop mode is not active.

### 7. Import JSON

After an image is loaded, **Import JSON** appears in the right panel header.

**How to use:**

1. Load the same (or a matching) image
2. Click **Import JSON** and select a previously exported file
3. Operations from the JSON are applied to the current file (crop → adjustments → filter)

Validation errors are shown below the button.

### 8. Remove Image

The trash icon in the preview header removes the current file.

- **No edits** — removed immediately
- **With edits** — a confirmation dialog appears to prevent losing unsaved changes

### 9. Session Persistence

On page reload (F5), the following are restored:

- Loaded image
- Crop, adjustments, and filter
- Preview mode (Edited / Original)

Data is stored in the browser **IndexedDB**. Theme preference is in **localStorage**.

An in-progress crop is not saved (cropper open but **Apply** not clicked).

---

## Typical Workflow

```
Upload image
    ↓
(optional) Transform → Apply crop
    ↓
(optional) Adjustments / Color Filters
    ↓
Compare Edited / Original
    ↓
Export Prepared Image  or  Export JSON
```

JSON workflow:

```
Upload image → edit → Export JSON
    ↓
Later: load any photo → Import JSON → Export Prepared Image
```

---

## JSON Format (Export / Import)

The file describes **operations**, not pixels. The original image is not included in JSON.

```json
{
  "version": 1,
  "sourceFileName": "photo.png",
  "operations": [
    {
      "type": "crop",
      "x": 120,
      "y": 80,
      "width": 800,
      "height": 600
    },
    {
      "type": "adjustments",
      "brightness": 10,
      "contrast": -5,
      "saturation": 20
    },
    {
      "type": "filter",
      "filter": "sepia"
    }
  ]
}
```

**Fields:**

| Field            | Description                          |
| ---------------- | ------------------------------------ |
| `version`        | Schema version (currently `1`)       |
| `sourceFileName` | Original file name at export time    |
| `operations`     | Array of operations applied in order |

**Operation types:**

- `crop` — coordinates relative to the original (`x`, `y`, `width`, `height`)
- `adjustments` — `brightness`, `contrast`, `saturation` (−100 … 100)
- `filter` — `grayscale` \| `sepia` \| `vivid` \| `cool`

Default values (no effective edit) are omitted from the JSON.

---

## Architecture & Technical Notes

### Non-destructive editing

The original (`originalFile` / `originalUrl`) is never mutated. The store holds:

- Crop coordinates (`appliedCrop`)
- Numeric settings (`adjustments`)
- Selected filter (`colorFilter`)

**Preview:**

- Crop — separate blob URL (`editedPreviewUrl`)
- Adjustments and filters — live CSS `filter` (no canvas redraw on every slider tick)

**Export** — canvas renders the final result from the original and all operations.

### Stack

- Vue 3 + TypeScript + Vite
- Pinia — editor state
- Vuetify 3 — UI
- cropperjs — cropping (`ImageCropper.vue` wrapper)

### Project structure

```
src/
├── components/
│   ├── AppHeader.vue
│   ├── ImagePreview/
│   │   ├── ImagePreview.vue
│   │   └── components/     # Header, Content, Footer, ImageCropper
│   └── ImageControls/
│       ├── ImageControls.vue
│       ├── image-controls-section.css
│       └── components/     # Header, Transform, Adjustments, ColorFilters, Footer
├── stores/
│   └── imageEditor.ts      # central editor store
├── composables/
│   └── useAppTheme.ts      # light / dark + localStorage
├── utils/
│   ├── renderAdjustedImage.ts
│   ├── exportOperationsJson.ts
│   ├── importOperationsJson.ts
│   ├── persistEditorSession.ts
│   ├── validateImageFile.ts
│   └── __tests__/          # unit tests (Vitest)
├── types/
│   └── imageEditor.ts
└── assets/
    ├── base.css            # theme tokens (--app-*)
    └── editor-buttons.css  # shared button styles
```

### Persistence

| Data           | Storage                               |
| -------------- | ------------------------------------- |
| Theme          | `localStorage` (`image-editor-theme`) |
| Editor session | `IndexedDB` (file + operations)       |

One session per browser; loading a new image overwrites the previous one.

### Scripts

| Command             | Purpose                       |
| ------------------- | ----------------------------- |
| `npm run dev`       | Dev server                    |
| `npm run build`     | Production build + type-check |
| `npm run preview`   | Preview production build      |
| `npm run lint`      | ESLint + oxlint               |
| `npm run format`    | Prettier                      |
| `npm run test:unit` | Vitest (watch mode)           |

### Testing

Unit tests use **Vitest** and live next to the utilities they cover:

```
src/utils/__tests__/
├── importOperationsJson.spec.ts
├── exportOperationsJson.spec.ts
└── validateImageFile.spec.ts
```

**What is covered:**

| Module                 | Focus                                              |
| ---------------------- | -------------------------------------------------- |
| `importOperationsJson` | JSON validation, invalid operations, file parsing  |
| `exportOperationsJson` | Building the export document, download file naming |
| `validateImageFile`    | File type/size checks, drag-and-drop extraction    |

Tests target **pure utility logic** (validation, document building) rather than Vue components or canvas rendering — where unit tests give the best return.

**Run once and exit:**

```bash
npm run test:unit -- --run
```

**Run a single file:**

```bash
npm run test:unit -- --run src/utils/__tests__/importOperationsJson.spec.ts
```

**Watch mode** (re-runs on file changes; press `q` to quit):

```bash
npm run test:unit
```

---

## Limitations

- One active editor session per browser
- Import JSON requires an already loaded image (JSON does not contain the file)
- Very large files may take longer to restore after F5
- Session save is debounced (~400 ms) — closing the tab immediately after an edit may skip the last change

---

## License

Private / educational project.
