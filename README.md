# 🍨 Ice Cream Batch Scaler

A free, single-page web app for scaling ice cream recipes up to production batch sizes
and costing them out across **Safeway**, **Costco**, and **wholesale/foodservice** prices.
Built for packed-pint production. No server, no build step, no accounts.

## What it does
- Pick a flavor → the screen themes to that flavor (color + icon).
- Scale a recipe two ways:
  - **By total batch size** — enter target finished volume in pints or gallons.
  - **By limiting ingredient** — pick the ingredient you're short on and how much
    you have; it scales the whole batch to that cap and tells you how many pints you'll get.
- Adjust **overrun %** (air whipped in during churning; default 20%) to match your machine.
- See the **scaled recipe** (every ingredient, in grams/ml plus friendly units).
- See a **cost table**: cost per pint and total cost, for Safeway / Costco / wholesale.
- Expand the **price breakdown**: pack size, pack price, and price-per-gram/ml for every
  ingredient, with two wholesale pack options (smallest + next size up).

## Running it
**Option A — locally (no internet needed):** double-click `index.html`. It opens in your
browser and works fully offline.

**Option B — free hosted URL (GitHub Pages):**
1. Create a free GitHub account and a new repository.
2. Upload all these files (keep the `data/` folder structure).
3. Repo **Settings → Pages → Build from branch → `main` / root → Save**.
4. After a minute it's live at `https://<username>.github.io/<repo>/` — bookmark it on
   any phone, tablet, or laptop.

## Updating recipes
Recipes live in [`data/recipes.js`](data/recipes.js). Two ways to edit:
- **In the app:** ⚙️ (top right) → *Manage recipes* → edit the JSON → *Save in browser*,
  then *Export recipes.js* and replace the file in the repo to share the change.
- **By file:** edit `data/recipes.js` directly. Each ingredient `qty` is in that
  ingredient's base unit (ml, g, or count). `yieldPints` = finished pints the base recipe
  makes at 20% overrun.

When you have your real recipes, just replace the 10 starter recipes — keep the structure.
Amounts are needed **by weight (grams)** for accurate costing; convert from cups if needed.

## Updating prices
Prices are estimates as of **June 2026** and live in [`data/ingredients.js`](data/ingredients.js).
A free static page can't auto-scrape live store prices, so:
- **Quick fix:** open the price breakdown → *Edit prices* → type the new pack price for
  anything that changed. Saved in your browser automatically.
- **Full refresh:** ask Claude to web-search current prices and regenerate
  `data/ingredients.js`, then replace the file.
- *Reset to defaults* restores the shipped prices anytime.

Safeway uses the largest common pack; Costco uses the club pack; wholesale approximates
publicly-priced foodservice sources (WebstaurantStore, Restaurant Depot, CHEF'STORE) —
true Sysco/US Foods contract pricing is account-based and not public. A few Costco pack
sizes marked `~est` are estimates.

## Files
```
index.html            structure
styles.css            styling + per-flavor theming
app.js                all logic (scaling, costing, editing, export)
data/recipes.js       the 10 recipes  (editable)
data/ingredients.js   prices & pack sizes  (editable)
```
