# Moving Sale

A tiny static website for selling household items before a move. Plain HTML, CSS and JavaScript, hosted free on GitHub Pages. Every item comes from one file, `data/items.json`. Adding, editing or selling an item never needs a code change.

```text
├── index.html
├── styles.css
├── script.js
├── data/
│   └── items.json      ← all items and site settings
├── photos/             ← item photos
└── README.md
```

## Everyday updates

### Add an item

1. Upload the photos to `photos/` (e.g. `sofa-1.jpg`, `sofa-2.jpg`).
2. Add a new block to the `items` list in `data/items.json`:

   ```json
   {
     "id": "ITEM005",
     "name": "Three-Seater Sofa",
     "category": "Furniture",
     "description": "Grey fabric sofa, very comfortable.\n\nCovers are removable and washable.",
     "price": 9000,
     "available_from": "2026-12-20",
     "age": "3 years",
     "availability": "available",
     "product_url": "https://www.example.com/original-listing",
     "photos": ["sofa-1.jpg", "sofa-2.jpg"]
   }
   ```

3. Commit. GitHub Pages republishes the site in a minute or two.

Items appear in the order they're listed in the file, and the photo/details sides alternate automatically.

### Change an item

| To… | Edit in `data/items.json` |
|---|---|
| Change the price | `"price": 3000` |
| Mark as sold | `"availability": "sold"` |
| Update the description | `"description": "…"` |
| Add, remove or reorder photos | the `photos` list (first photo is shown first). Add or delete the files in `photos/` too. |

### Fields

| Field | Required | Notes |
|---|---|---|
| `id` | recommended | Unique, e.g. `ITEM001`. Also lets you link straight to an item: `…/#ITEM001` |
| `name` | yes | |
| `category` | recommended | One of `Kitchen`, `Furniture`, `Electronics`, `Decoration`, `Others`. Missing or unknown values go under Others. Each category gets a tab at the top of the page (tabs with no items are hidden), and `…/#kitchen` opens that tab directly. |
| `description` | recommended | Any length. Use `\n` for a line break and `\n\n` for a new paragraph. Write `\"` for a double quote inside the text. |
| `price` | recommended | Number in INR, e.g. `3500`. Shown as ₹3,500. Leave out to show "Price on request". |
| `available_from` | optional | `YYYY-MM-DD`. Past dates show as "Now". Free text like `"Mid December"` also works. |
| `age` | optional | Free text, e.g. `"2 years"`. |
| `availability` | yes | `"available"` or `"sold"`. Sold items stay on the page, greyed out, without an enquiry button. |
| `product_url` | optional | Link to the original listing. Hidden if empty or not a valid `http(s)` link. |
| `photos` | recommended | List of filenames in `photos/`, in display order. A missing file shows "Photo unavailable" instead of breaking the page. |

### Site settings

The `settings` block at the top of `data/items.json` holds the title, heading, intro, location, footer and **the WhatsApp number** (the only place it lives). Use the full international number with digits only, e.g. `919876543210` for +91 98765 43210. To use different categories, add `"categories": ["Kitchen", "Furniture", "Electronics", "Decoration", "Others"]` with your own names; tabs follow that order.

### JSON tips

- Every field and text value goes in double quotes `"…"`; numbers don't need them.
- Put a comma between items and between fields, but **not** after the last one.
- If the page says the item list has a formatting error, paste the file into any JSON validator (e.g. jsonlint.com) to find the line.

### Photos

- JPG, PNG, WebP or SVG all work. Keep each photo under ~300 KB (about 1600 px on the long side) so the page stays fast. On a Mac: `sips -Z 1600 photos/*.jpg`.
- Filenames are case-sensitive on GitHub Pages: `Sofa-1.JPG` ≠ `sofa-1.jpg`.
- The sample `.svg` photos are placeholders; delete them once you add real ones.

## Preview locally

The page loads `data/items.json` with `fetch`, so opening `index.html` directly from disk won't work. Run a local server from the project folder instead:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Publish on GitHub Pages

1. Create a GitHub repository (e.g. `moving-sale`) and push these files to the `main` branch.
2. In the repository, go to **Settings → Pages**, set **Source** to *Deploy from a branch*, branch `main`, folder `/ (root)`, and save.
3. The site will be live at `https://<your-username>.github.io/moving-sale/` within a couple of minutes. Every later commit republishes it automatically.
