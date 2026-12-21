# Google Drive Picker Automation Snippets

Copy-ready JavaScript snippets for Open Code Browser MCP (`execute`) and Windows PowerShell verification.

## 1. Open Drive Picker & Navigate to Target Subfolder

```js
await page.getByRole('button', { name: 'Create and add photos' }).click();
await page.waitForTimeout(600);
await page.getByRole('menuitem', { name: 'Upload from Google Drive' }).click();
await page.waitForTimeout(2500);

const f = page.frameLocator('iframe[src*="docs.google.com"]').first();
await f.getByRole('tab', { name: 'My Drive' }).click();
await page.waitForTimeout(1500);

// Replace folder names with the exact target path segments
for (const folderName of ['Uploads', 'Target Folder', 'Subfolder']) {
  await f.locator('[role="option"]').filter({ hasText: new RegExp(`^${folderName}(\\s|$)`, 'i') }).first().dblclick();
  await page.waitForTimeout(1500);
}
```

> **Note:** Use `^FolderName(\s|$)` so `"Private"` never accidentally matches `"Private - Copy"`.

---

## 2. Reliable Lazy-Load Pagination (Bypasses Bottom Bar Masking)

```js
const f = page.frameLocator('iframe[src*="docs.google.com"]').first();
const lb = f.locator('[role="listbox"][aria-multiselectable="true"]');
const opts = lb.locator('[role="option"]');

const loadMore = async (prev) => {
  await lb.evaluate((el) => {
    const all = el.querySelectorAll('[role="option"]');
    if (all.length) all[all.length - 1].scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(200);
  await lb.evaluate((el) => {
    const s = el.closest('.ndfHFb-XuHpsb-haAclf');
    if (s) {
      s.scrollTop = s.scrollHeight;
      s.dispatchEvent(new Event('scroll', { bubbles: true }));
    }
  });
  for (let w = 0; w < 10; w++) {
    await page.waitForTimeout(450);
    const cur = await opts.count();
    if (cur > prev) return cur;
  }
  return await opts.count();
};

// Load until targetCount is reached or 2 consecutive stagnant polls occur
let total = await opts.count();
let stagnant = 0;
const targetCount = 1900;
for (let r = 0; r < 60; r++) {
  if (total >= targetCount) break;
  const next = await loadMore(total);
  if (next === total) {
    stagnant++;
    if (stagnant >= 2) break;
  } else {
    stagnant = 0;
  }
  total = next;
}
return { total };
```

For **Grid View** where folders and files sit in separate `[role="group"]` containers, scope file items to:

```js
const fileOpts = lb.locator('[role="group"] >> nth=1 >> [role="option"]');
```

---

## 3. Reverse Sort & Find Opposing Boundary Checkpoint

```js
const f = page.frameLocator('iframe[src*="docs.google.com"]').first();
await f.getByRole('button', { name: /Reverse sort/i }).click();
await page.waitForTimeout(2000);

const lb = f.locator('[role="listbox"][aria-multiselectable="true"]');
// Check where startFilename and stopBoundaryFilename sit inside loaded options
return await lb.evaluate((el, [startName, stopName]) => {
  const all = Array.from(el.querySelectorAll('[role="option"]'));
  const startIdx = all.findIndex(o => o.innerText.includes(startName));
  const stopIdx = all.findIndex(o => o.innerText.includes(stopName));
  return {
    total: all.length,
    startIdx,
    stopIdx,
    gapCount: (startIdx !== -1 && stopIdx > startIdx) ? (stopIdx - startIdx) : -1,
    itemAtStart: startIdx !== -1 ? all[startIdx].innerText.replace(/\s+/g, ' ').trim().slice(0, 50) : null,
    itemBeforeStop: stopIdx > 0 ? all[stopIdx - 1].innerText.replace(/\s+/g, ' ').trim().slice(0, 50) : null,
    itemAtStop: stopIdx !== -1 ? all[stopIdx].innerText.replace(/\s+/g, ' ').trim().slice(0, 50) : null,
  };
}, ['START_FILE.jpg', 'FRONT_LAST_UPLOADED.jpg']);
```

---

## 4. Freeze-Safe Chunked `Shift+Click` Selection & Upload

Select indices `[startIdx .. endIdx]` inclusive in steps of `200`, verify exact count, and click `Upload`.

```js
const f = page.frameLocator('iframe[src*="docs.google.com"]').first();
const lb = f.locator('[role="listbox"][aria-multiselectable="true"]');
const opts = lb.locator('[role="option"]');

const startIdx = 1050;
const endIdx = 1849;
const expected = endIdx - startIdx + 1;

await lb.evaluate((el, i) => {
  el.querySelectorAll('[role="option"]')[i].scrollIntoView({ block: 'center' });
}, startIdx);
await page.waitForTimeout(250);
await opts.nth(startIdx).click();
await page.waitForTimeout(300);

const stops = [];
for (let i = startIdx + 200; i < endIdx; i += 200) stops.push(i);
stops.push(endIdx);

for (const idx of stops) {
  await lb.evaluate((el, i) => {
    el.querySelectorAll('[role="option"]')[i].scrollIntoView({ block: 'center' });
  }, idx);
  await page.waitForTimeout(250);
  await opts.nth(idx).click({ modifiers: ['Shift'] });
  await page.waitForTimeout(800);
}

const stats = await lb.evaluate((el) => {
  const all = Array.from(el.querySelectorAll('[role="option"]'));
  const sel = all.filter(o => o.getAttribute('aria-selected') === 'true');
  return {
    selected: sel.length,
    first: sel[0]?.innerText?.replace(/\s+/g, ' ').trim().slice(0, 50),
    last: sel[sel.length - 1]?.innerText?.replace(/\s+/g, ' ').trim().slice(0, 50),
  };
});

if (stats.selected !== expected) {
  return { aborted: true, expected, stats };
}
await f.getByRole('button', { name: /Upload \d/i }).click();
await page.waitForTimeout(3000);
return { stats, dialog: await snapshot({ interactive: true }) };
```

---

## 5. Recover After a 20 s Click Timeout

Before retrying any timed-out `Shift+Click`, inspect what is actually selected:

```js
const f = page.frameLocator('iframe[src*="docs.google.com"]').first();
const lb = f.locator('[role="listbox"][aria-multiselectable="true"]');
return await lb.evaluate((el) => {
  const all = Array.from(el.querySelectorAll('[role="option"]'));
  const sel = all.filter(o => o.getAttribute('aria-selected') === 'true');
  return {
    total: all.length,
    selected: sel.length,
    firstIdx: sel.length ? all.indexOf(sel[0]) : -1,
    lastIdx: sel.length ? all.indexOf(sel[sel.length - 1]) : -1,
    first: sel[0]?.innerText?.replace(/\s+/g, ' ').trim().slice(0, 50),
    last: sel[sel.length - 1]?.innerText?.replace(/\s+/g, ' ').trim().slice(0, 50),
  };
});
```

---

## 6. Post-Upload Local Count Verification (Windows PowerShell)

Reconcile Drive/local folder counts by extension and list non-media files filtered out by Google Photos:

```powershell
$root = 'C:\path\to\local\folder'
Get-ChildItem -Path $root -Recurse -Force -File |
  Group-Object Extension |
  Sort-Object Count -Descending |
  Format-Table Name, Count -AutoSize

Get-ChildItem -Path $root -Recurse -Force -File |
  Where-Object { $_.Extension -notin '.jpg','.jpeg','.png','.gif','.webp','.heic','.mp4','.mov','.mkv','.avi','.3gp' } |
  Select-Object FullName, Length
```
