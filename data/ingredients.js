/* ============================================================================
 * INGREDIENT CATALOG  —  prices & pack sizes
 * ----------------------------------------------------------------------------
 * REGION: Truckee / Lake Tahoe, CA (ZIP 96161).
 *   - Safeway column reflects a ~Truckee resort-town premium (groceries here run
 *     ~33% over the US average); the in-town store is Safeway on Donner Pass Rd.
 *   - Costco column = Reno warehouse (2200 Harvard Way, ~35-40 min drive).
 *     Costco pricing is ~uniform nationally, so these are unchanged.
 *   - Wholesale column ~ US Foods CHEF'STORE, Reno (115 Kietzke Ln) — cash & carry,
 *     NO membership required, open to the public — and/or Sysco delivery.
 *
 * HOW TO EDIT:
 *   - Each ingredient has a `unit` ("ml", "g", or "count"). All recipe amounts
 *     and all pack `size` values are expressed in that base unit.
 *   - For each store, `size` is the pack size IN THE BASE UNIT and `price` is the
 *     pack price in dollars. The app computes price-per-gram / price-per-ml.
 *   - `safeway` uses the LARGEST commonly-stocked pack.
 *   - `costco` uses the warehouse/club pack.
 *   - `wholesale` has TWO packs: `small` (smallest foodservice pack) and
 *     `medium` (next size up). The cost table uses whichever is cheaper per unit.
 *
 * You can edit these numbers by hand here, OR in the app (gear icon → Edit
 * prices) and click "Export ingredients.js" to download an updated copy.
 *
 * Prices are ESTIMATES (~June 2026). Verify against your own receipts and use
 * the in-app "Edit prices" to dial them in — true Sysco/US Foods contract
 * pricing is account-based and not public.
 * ========================================================================== */

window.PRICES_UPDATED = "June 2026 · Truckee/Tahoe (96161)";

window.INGREDIENTS = {
  whole_milk: {
    name: "Whole milk", unit: "ml",
    safeway:   { size: 3785.41, price: 5.69,  label: "1 gal jug" },
    costco:    { size: 7570.82, price: 6.98,  label: "2 × 1 gal" },
    wholesale: { small:  { size: 3785.41,  price: 3.79,  label: "1 gal" },
                 medium: { size: 15141.64, price: 14.49, label: "4 gal case" } },
  },
  heavy_cream: {
    name: "Heavy cream (36%)", unit: "ml",
    safeway:   { size: 946.353, price: 7.99, label: "1 qt (32 oz)" },
    costco:    { size: 1892.71, price: 8.99, label: "2 qt (64 oz)" },
    wholesale: { small:  { size: 946.353, price: 5.49, label: "1 qt" },
                 medium: { size: 1892.71, price: 9.49, label: "½ gal (64 oz)" } },
  },
  granulated_sugar: {
    name: "Granulated sugar", unit: "g",
    safeway:   { size: 4535.92, price: 5.99,  label: "10 lb bag" },
    costco:    { size: 11339.8, price: 17.99, label: "25 lb bag" },
    wholesale: { small:  { size: 11339.8, price: 16.99, label: "25 lb" },
                 medium: { size: 22679.6, price: 29.99, label: "50 lb" } },
  },
  brown_sugar: {
    name: "Brown sugar", unit: "g",
    safeway:   { size: 907.185, price: 3.79,  label: "2 lb bag" },
    costco:    { size: 11339.8, price: 14.99, label: "25 lb bag" },
    wholesale: { small:  { size: 11339.8, price: 14.49, label: "25 lb" },
                 medium: { size: 22679.6, price: 26.99, label: "50 lb" } },
  },
  egg_yolk: {
    name: "Egg yolks", unit: "count",
    note: "Costed as whole large eggs (leftover whites are a byproduct).",
    safeway:   { size: 18, price: 6.99, label: "18-ct" },
    costco:    { size: 24, price: 6.49, label: "24-ct" },
    wholesale: { small:  { size: 60,  price: 13.99, label: "5 doz (60)" },
                 medium: { size: 180, price: 33.99, label: "15 doz (180)" } },
  },
  salt: {
    name: "Salt (kosher)", unit: "g",
    safeway:   { size: 1360.78, price: 5.99, label: "48 oz" },
    costco:    { size: 1814.37, price: 4.99, label: "4 lb" },
    wholesale: { small:  { size: 1360.78, price: 3.49, label: "3 lb" },
                 medium: { size: 11339.8, price: 9.99, label: "25 lb" } },
  },
  vanilla_extract: {
    name: "Pure vanilla extract", unit: "ml",
    safeway:   { size: 236.588, price: 27.99, label: "8 fl oz" },
    costco:    { size: 473.176, price: 14.99, label: "16 fl oz" },
    wholesale: { small:  { size: 946.353, price: 39.99,  label: "32 fl oz" },
                 medium: { size: 3785.41, price: 129.99, label: "1 gal" } },
  },
  cocoa_powder: {
    name: "Cocoa powder (unsweetened)", unit: "g",
    safeway:   { size: 226.796, price: 6.99, label: "8 oz" },
    costco:    { size: 708.738, price: 9.99, label: "25 oz", est: true },
    wholesale: { small:  { size: 2267.96, price: 24.99, label: "5 lb" },
                 medium: { size: 11339.8, price: 99.99, label: "25 lb" } },
  },
  choc_chips: {
    name: "Semisweet chocolate chips", unit: "g",
    safeway:   { size: 680.389, price: 8.99,  label: "24 oz bag" },
    costco:    { size: 2041.17, price: 12.49, label: "4.5 lb bag" },
    wholesale: { small:  { size: 2267.96, price: 24.99, label: "5 lb" },
                 medium: { size: 11339.8, price: 89.99, label: "25 lb" } },
  },
  flour: {
    name: "All-purpose flour", unit: "g",
    safeway:   { size: 2267.96, price: 3.99, label: "5 lb bag" },
    costco:    { size: 11339.8, price: 8.99, label: "25 lb bag" },
    wholesale: { small:  { size: 11339.8, price: 8.49,  label: "25 lb" },
                 medium: { size: 22679.6, price: 15.99, label: "50 lb" } },
  },
  butter: {
    name: "Butter (unsalted)", unit: "g",
    safeway:   { size: 453.592, price: 5.29, label: "1 lb (4 sticks)" },
    costco:    { size: 1814.37, price: 9.99, label: "4 lb" },
    wholesale: { small:  { size: 453.592, price: 3.79,  label: "1 lb" },
                 medium: { size: 1814.37, price: 13.99, label: "4 lb" } },
  },
  pecans: {
    name: "Pecan halves", unit: "g",
    safeway:   { size: 453.592, price: 13.49, label: "16 oz" },
    costco:    { size: 907.185, price: 13.99, label: "2 lb bag" },
    wholesale: { small:  { size: 907.185, price: 12.99, label: "2 lb" },
                 medium: { size: 2267.96, price: 29.99, label: "5 lb" } },
  },
  strawberries: {
    name: "Strawberries (frozen)", unit: "g",
    safeway:   { size: 1360.78, price: 10.99, label: "48 oz bag" },
    costco:    { size: 2721.55, price: 12.99, label: "6 lb bag" },
    wholesale: { small:  { size: 2267.96, price: 11.99, label: "5 lb" },
                 medium: { size: 13607.8, price: 54.99, label: "30 lb case" } },
  },
  peppermint_extract: {
    name: "Peppermint extract", unit: "ml",
    safeway:   { size: 29.5735, price: 7.49, label: "1 fl oz" },
    costco:    { size: 118.294, price: 9.99, label: "4 fl oz", est: true },
    wholesale: { small:  { size: 118.294, price: 8.49,  label: "4 fl oz" },
                 medium: { size: 473.176, price: 24.99, label: "16 fl oz" } },
  },
  green_food_coloring: {
    name: "Green food coloring", unit: "ml",
    safeway:   { size: 29.5735, price: 5.49, label: "1 fl oz" },
    costco:    { size: 118.294, price: 6.99, label: "4 fl oz", est: true },
    wholesale: { small:  { size: 118.294, price: 7.99,  label: "4 fl oz" },
                 medium: { size: 473.176, price: 14.99, label: "16 fl oz" } },
  },
  oreos: {
    name: "Sandwich cookies (Oreo)", unit: "g",
    safeway:   { size: 513.42,  price: 5.99,  label: "18.1 oz family" },
    costco:    { size: 1460.82, price: 11.89, label: "3.22 lb (60 ct)" },
    wholesale: { small:  { size: 1246.16, price: 9.49,  label: "2-pk (44 oz)" },
                 medium: { size: 4535.92, price: 26.99, label: "10 lb bulk" } },
  },
  espresso_powder: {
    name: "Instant espresso powder", unit: "g",
    safeway:   { size: 56.6991, price: 10.99, label: "2 oz jar" },
    costco:    { size: 198.447, price: 12.99, label: "7 oz", est: true },
    wholesale: { small:  { size: 56.6991, price: 8.49,  label: "2 oz" },
                 medium: { size: 453.592, price: 29.99, label: "1 lb" } },
  },
  corn_syrup: {
    name: "Light corn syrup", unit: "ml",
    safeway:   { size: 946.353, price: 7.99, label: "32 fl oz" },
    costco:    { size: 2365.88, price: 9.99, label: "80 fl oz", est: true },
    wholesale: { small:  { size: 946.353, price: 6.99,  label: "32 fl oz" },
                 medium: { size: 3785.41, price: 14.99, label: "1 gal" } },
  },
  peaches: {
    name: "Peaches (frozen)", unit: "g",
    safeway:   { size: 1133.98, price: 9.99,  label: "40 oz bag" },
    costco:    { size: 1814.37, price: 10.99, label: "4 lb bag" },
    wholesale: { small:  { size: 2267.96, price: 12.99, label: "5 lb" },
                 medium: { size: 13607.8, price: 44.99, label: "30 lb case" } },
  },
};
