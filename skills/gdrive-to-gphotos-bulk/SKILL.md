---
name: gdrive-to-gphotos-bulk
description: >-
  Bulk-upload thousands of photos and videos from Google Drive folders (and all
  nested subfolders) into Google Photos using browser automation (Open Code
  Browser MCP / `browse` or Playwright) when Google Drive Picker lacks a
  "Select All" button. Handles multi-profile browser selection, iframe
  pagination, freeze-safe chunked Shift+Click selection, reverse-sort
  bracketed batching, automatic retry on transient upload failures, and exact
  boundary-filename verification. Use whenever the user asks to upload, import,
  or transfer large folders of photos/videos from Google Drive into Google
  Photos in batches.
---

# Google Drive to Google Photos Bulk Upload

Google Photos' **Upload from Google Drive** picker has no **Select All** button, lazy-loads only 50 items per page, and can freeze or fail transiently when selecting or uploading more than ~1,000 items at once. This skill defines a reliable, zero-gap workflow for transferring entire Drive folder trees into Google Photos in safe ~800–1,000 item batches.

## Operating Principles

1. **Always verify the target browser profile and account first.** Never open a new tab blindly when multiple browser profiles are connected—confirm which profile owns the lent Google Photos tab before clicking anything.
2. **Track exact filename checkpoints, never just counts.** Record the first and last filename of every uploaded batch, plus the adjacent boundary filename that starts the next batch, so interrupted or retried runs never miss a file or create unnecessary duplicates.
3. **Stay strictly inside user-requested folders.** List all subfolders inside the target Drive folder first. Skip duplicate/backup folders unless the user explicitly asks to include them.
4. **Never guess upload completion.** Verify both the Google Photos completion toast (`N uploaded`) and the storage usage indicator (`X GB of Y TB used`) before starting the next batch.
5. **Respect non-media filtering.** Google Photos' Drive Picker hides non-media and hidden files (such as `.nomedia`, `.pdf`, `.7z`, `.txt`). Account for those explicitly when comparing Drive/local counts against uploaded counts.
6. **Keep credentials and personal data out of logs and scripts.** Rely on the user's already-authenticated browser session; never ask for or store passwords, cookies, or tokens.

## Prerequisites

- A browser automation MCP connected to the user's authenticated browser (e.g., Open Code Browser MCP `browse` with `status`, `tabs`, and `execute`).
- The user's Google Photos tab (`https://photos.google.com/`) lent/shared from the **exact** Brave/Chrome profile signed into the target Google account.
- Optional: local folder path or Drive folder view if the user wants an exact post-upload count reconciliation.

---

## Step 1: Attach to the Right Browser Profile & Tab

1. Run `status` (and `tabs` with `action: "list"`) to inspect connected browsers and lent tabs.
2. If multiple browser profiles appear (e.g., `brave-this-computer`, `brave-this-computer-3`), look for the tab with `lent: true` on `https://photos.google.com/`.
3. **Do not** call `tabs new` unless the user explicitly asks you to open a tab and confirms which `browser` ID to use. If no tab is lent, ask the user to lend the Google Photos tab from the target profile.
4. Record the initial storage indicator from the sidebar (e.g., `740.3 GB of 5 TB used`) as your baseline.

---

## Step 2: Open Drive Picker & Map All Folders

1. Click **`Create and add photos`** (`+` button in the top bar) → **`Upload from Google Drive`**.
2. All Picker interactions live inside the cross-origin Drive Picker iframe: `iframe[src*="docs.google.com"]`.
3. Navigate via **`My Drive`** (tab) → double-click (`dblclick`) through each parent folder to the target root folder.
4. Inventory every child item:
   - List all **subfolders** (and recurse if there are deeper nested folders).
   - Confirm with the user whether any duplicate/copy folders (e.g., `* - Copy`) should be included or skipped.
   - Note whether the Picker is in **Grid View** or **List View** (both support `Shift+Click`, and **List View** exposes cleaner full filenames).
5. Build a batch tracker before uploading:

```markdown
| Folder | Sort Order | Batch | Range (Start → End Filename) | Next Boundary | Count | Status |
| --- | --- | --- | --- | --- | ---: | --- |
| `<root>` | A→Z | B1 | `first.jpg` → `mid_a.jpg` | `mid_b.jpg` | 800 | pending |
```

> [!TIP]
> **Why dual-direction (A→Z + Z→A) bracketed batching?**
> Because the Drive Picker lazy-loads 50 items per scroll page, scrolling to item #3,500 takes far longer than scrolling to item #800. After uploading ~2 batches from the front (A→Z), click **`Reverse sort`** and upload the remaining batches from the back (Z→A) until the two boundaries meet at an exact adjacent filename pair with **zero gap**.

---

## Step 3: Paginate Reliably (Infinite-Scroll Fix)

When a large selection bar appears at the bottom of the Drive Picker (`N selected`), standard `scrollIntoView()` alone can leave the infinite-scroll sentinel hidden behind the bar and stall loading at 50 items.

Always paginate using **both** actions together (full code in [picker-snippets.md](./references/picker-snippets.md)):

1. Call `lastOption.scrollIntoView({ block: 'center' })` inside the iframe.
2. Scroll the actual overflow container (`.ndfHFb-XuHpsb-haAclf`) to `scrollTop = scrollHeight` and dispatch `new Event('scroll', { bubbles: true })`.
3. Poll the option count every ~450 ms until it increases (up to ~4.5–5 seconds per page). Stop only after 2 consecutive stagnant attempts.

> [!NOTE]
> If the picker stalls immediately on entry (e.g., stuck at 50 items even with `.ndfHFb-XuHpsb-haAclf` scrolling), toggle sort direction (`Reverse sort`) or switch between `List View` and `Grid View`, then retry the scroll bounce (`scrollTop -= 400`, wait 300 ms, `scrollTop = scrollHeight`).

---

## Step 4: Select Safely in Chunked `Shift+Click` Ranges

- **Never** click files one by one for hundreds/thousands of files (too slow).
- **Never** `Shift+Click` 1,000+ items in a single jump (the Picker DOM can freeze for >20 s and trigger a browser-unresponsive timeout).
- **Optimal batch size:** **800 items** (range: 600–1,000). Smaller batches trigger fewer transient `Trouble uploading` errors and recover faster.
- **Optimal `Shift+Click` step:** **200 items** per step with `scrollIntoView({ block: 'center' })` before each click.

Procedure for each batch:

1. Ensure the target page range is loaded in the DOM.
2. Clear any stale selection (`Clear selection` button if visible).
3. Scroll the `startIdx` option to center and perform a normal `.click()`.
4. Loop in steps of `200` up to `endIdx`, scrolling each target to center and calling `.click({ modifiers: ['Shift'] })` with ~800 ms pause between steps.
5. **Verify before clicking Upload:**
   - Assert exact `selected === expectedCount`.
   - Record exact `first` filename, `last` filename, and the adjacent `nextBoundary` filename right outside the selection.
6. If a `Shift+Click` times out at 20 s, **do not** blindly retry—re-query `aria-selected="true"` count and endpoints first; the browser often finished applying the selection anyway.
7. Click the upload button matching `/Upload \d/i` (note: the button label changes from `Upload` to `Upload 800 items` when items are selected).
8. Confirm the progress dialog appears (`Uploading X of Y…`).

---

## Step 5: Monitor Automatically & Recover from Errors

Use non-polling background timers (e.g., `schedule` tool) rather than tight polling loops:

- **~800 items** typically finish in **3–4 minutes** (set timer for `180–240` s).
- **~400–500 items** typically finish in **2–2.5 minutes** (set timer for `120–150` s).

When the timer fires, take a `snapshot({ interactive: true })` and handle each possible state:

| Visible State | Action |
| --- | --- |
| `Uploading X of Y…` | Still running — schedule another 120 s timer. |
| `Trouble uploading M of N items` | Click **`Try again`** immediately (only the `M` failed items retry; the rest already uploaded). Schedule a fresh timer (`150–210` s). |
| Toast `N uploaded` + sidebar back | Verify the storage indicator increased/remained valid, record batch `completed`, and immediately start the next batch. |
| Tab gone / idle-closed | Ask the user to re-lend the tab (or re-attach), resume from the **last recorded `nextBoundary` filename**—never restart from index 0. |

If the exact same batch fails `Try again` twice, reduce batch size to ~400 items and retry.

---

## Step 6: Close the Gap & Verify Completeness

1. For each folder where you used dual-direction (A→Z and Z→A) batching:
   - Load until the opposing boundary filename (e.g., front's last uploaded file) is visible in the DOM.
   - Select from the back's next un-uploaded file **up to (and not including)** the front's last uploaded file.
   - Confirm exact adjacency (`lastSelected` sits directly beside `frontBoundary`) before clicking `Upload`.
2. Repeat Steps 2–5 for every requested subfolder until all folders and subfolders are marked `completed`.
3. **Final reconciliation:**
   - Produce a summary table showing **Folder**, **Target Count**, **Uploaded Count (Picker-Visible)**, **Exact Boundary Pair**, and **Storage Change** (`start GB` → `end GB`).
   - If the user has a local mirror folder, reconcile by file extension (e.g., PowerShell `Group-Object Extension`) to confirm any count difference is solely non-media files (like `.nomedia`, `.pdf`, or archives) filtered out by Google Photos' Drive Picker.
   - Verify `0` image/video files were missed.

---

## Pitfalls & Troubleshooting

- **Wrong browser profile:** Always inspect `lent: true` and browser IDs in `status`/`tabs` before opening or automating tabs.
- **Stale iframe references:** Each time the Drive Picker reopens, it creates a new iframe (`I1_...`, `I2_...`, `I3_...`). Always re-acquire `page.frameLocator('iframe[src*="docs.google.com"]').first()` instead of reusing old element refs.
- **Reloading Google Photos:** Avoid unnecessary reloads; after reload, the `+` button can stay unresponsive for several seconds while the timeline hydrates.
- **Picker button name mismatch:** Exact match `name: 'Upload'` fails once items are selected—use regex `/Upload \d/i`.
- **Single-file discrepancy (e.g., 403/404 or 4,303/4,304):** Almost always a hidden `.nomedia` file in Android/WhatsApp-synced folders. Flag it clearly and confirm via extension listing when local files are available.
- **Duplicate/copy folders:** Google Photos deduplicates identical uploaded binaries, so accidentally uploading a copy wastes time without duplicating library entries—still check and skip copy folders to stay fast.

## Reference Snippets

Copy-ready `execute` JavaScript snippets for pagination, chunked `Shift+Click`, boundary verification, and local Windows PowerShell reconciliation are in [references/picker-snippets.md](./references/picker-snippets.md).
