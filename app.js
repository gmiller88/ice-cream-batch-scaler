/* ============================================================================
 * Ice Cream Batch Scaler — app logic
 * Pure client-side. No build step, no server. Works as a local file or on
 * GitHub Pages. Recipe/price data come from data/recipes.js & data/ingredients.js
 * and can be overridden + persisted in the browser (localStorage).
 * ========================================================================== */

(function () {
  "use strict";

  // ---------- constants ----------
  var PINT_ML = 473.176, GAL_ML = 3785.41, QT_ML = 946.353, CUP_ML = 236.588,
      FLOZ_ML = 29.5735, TBSP_ML = 14.7868, L_ML = 1000,
      LB_G = 453.592, OZ_G = 28.3495, KG_G = 1000, REF_OVERRUN = 0.20;

  var LS = { ING: "ICS_INGREDIENTS", REC: "ICS_RECIPES", OVR: "ICS_OVERRUN" };

  // ---------- mutable data (with persisted overrides) ----------
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function lsGet(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var INGREDIENTS = lsGet(LS.ING) || clone(window.INGREDIENTS);
  var RECIPES = lsGet(LS.REC) || clone(window.RECIPES);

  // ---------- state ----------
  var state = {
    recipeId: RECIPES[0].id,
    mode: "volume",
    volAmount: 12, volUnit: "pints",
    limitId: null, limitAmount: 2, limitUnit: null,
    overrun: lsGet(LS.OVR) != null ? lsGet(LS.OVR) : 20,
    editPrices: false,
  };

  // ---------- helpers ----------
  function $(id) { return document.getElementById(id); }
  function recipe() { return RECIPES.filter(function (r) { return r.id === state.recipeId; })[0]; }
  function ing(id) { return INGREDIENTS[id]; }

  function ppu(pack) { return pack.price / pack.size; }              // $ per base unit
  function wholesaleBest(o) {                                        // cheapest of the two packs
    var a = ppu(o.wholesale.small), b = ppu(o.wholesale.medium);
    return b <= a ? { v: b, pack: "medium" } : { v: a, pack: "small" };
  }
  function storePPU(o, store) {
    if (store === "wholesale") return wholesaleBest(o).v;
    return ppu(o[store]);
  }

  function fmtNum(v, d) {
    if (!isFinite(v)) return "—";
    return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function money(v) { return isFinite(v) ? "$" + v.toFixed(2) : "—"; }
  function ppuStr(v, unit) { return "$" + v.toFixed(v < 0.1 ? 4 : 3) + "/" + unit; }

  function fmtAmount(unit, v) {
    if (!isFinite(v)) return { primary: "—", secondary: "" };
    if (unit === "count") {
      var n = Math.round(v * 10) / 10;
      return { primary: fmtNum(n, n % 1 ? 1 : 0) + (Math.abs(n - 1) < 0.05 ? " yolk" : " yolks"), secondary: "" };
    }
    if (unit === "g") {
      return { primary: fmtNum(v, 0) + " g",
        secondary: v >= LB_G ? "≈ " + fmtNum(v / LB_G, 2) + " lb" : "≈ " + fmtNum(v / OZ_G, 1) + " oz" };
    }
    // ml
    var sec = v >= GAL_ML ? "≈ " + fmtNum(v / GAL_ML, 2) + " gal"
            : v >= QT_ML  ? "≈ " + fmtNum(v / QT_ML, 2) + " qt"
            : v >= CUP_ML ? "≈ " + fmtNum(v / CUP_ML, 2) + " cups"
            : "≈ " + fmtNum(v / TBSP_ML, 1) + " tbsp";
    return { primary: fmtNum(v, 0) + " ml", secondary: sec };
  }

  function unitOptions(base) {
    if (base === "ml") return [["gal", "gal"], ["qt", "qt"], ["cup", "cups"], ["floz", "fl oz"], ["L", "L"], ["ml", "ml"]];
    if (base === "g") return [["lb", "lb"], ["oz", "oz"], ["kg", "kg"], ["g", "g"]];
    return [["each", "eggs"], ["dozen", "dozen"]];
  }
  function defaultUnit(base) { return base === "ml" ? "gal" : base === "g" ? "lb" : "dozen"; }

  function toBase(base, key, val) {
    var m = {
      ml: { gal: GAL_ML, qt: QT_ML, cup: CUP_ML, floz: FLOZ_ML, L: L_ML, ml: 1 },
      g:  { lb: LB_G, oz: OZ_G, kg: KG_G, g: 1 },
      count: { each: 1, dozen: 12 },
    };
    return val * m[base][key];
  }

  // ---------- core math ----------
  function effectiveYield(r) { return r.yieldPints * (1 + state.overrun / 100) / (1 + REF_OVERRUN); }

  function scaleFactor(r) {
    var eff = effectiveYield(r);
    if (state.mode === "volume") {
      var pints = state.volUnit === "gallons" ? state.volAmount * 8 : state.volAmount;
      return pints / eff;
    }
    var li = r.ingredients.filter(function (x) { return x.id === state.limitId; })[0];
    if (!li || !state.limitAmount) return 0;
    var onHand = toBase(ing(state.limitId).unit, state.limitUnit, state.limitAmount);
    return onHand / li.qty;
  }

  // ---------- rendering ----------
  function applyTheme(r) {
    var t = r.theme, root = document.documentElement.style;
    root.setProperty("--primary", t.primary);
    root.setProperty("--accent", t.accent);
    root.setProperty("--bg1", t.bg1);
    root.setProperty("--bg2", t.bg2);
    root.setProperty("--ink", t.text);
    var be = $("brandEmoji");
    be.textContent = r.emoji;
    be.classList.remove("pop"); void be.offsetWidth; be.classList.add("pop");
  }

  function renderRecipeSelect() {
    var sel = $("recipeSelect");
    sel.innerHTML = RECIPES.map(function (r) {
      return '<option value="' + r.id + '">' + r.emoji + "  " + r.name + "</option>";
    }).join("");
    sel.value = state.recipeId;
  }

  function renderLimitIngredient() {
    var r = recipe(), sel = $("limitIngredient");
    sel.innerHTML = r.ingredients.map(function (x) {
      return '<option value="' + x.id + '">' + ing(x.id).name + "</option>";
    }).join("");
    if (!state.limitId || !r.ingredients.some(function (x) { return x.id === state.limitId; })) {
      state.limitId = r.ingredients.some(function (x) { return x.id === "heavy_cream"; }) ? "heavy_cream" : r.ingredients[0].id;
    }
    sel.value = state.limitId;
    renderLimitUnits();
  }

  function renderLimitUnits() {
    var base = ing(state.limitId).unit, sel = $("limitUnit");
    sel.innerHTML = unitOptions(base).map(function (u) {
      return '<option value="' + u[0] + '">' + u[1] + "</option>";
    }).join("");
    if (!state.limitUnit || !unitOptions(base).some(function (u) { return u[0] === state.limitUnit; })) {
      state.limitUnit = defaultUnit(base);
    }
    sel.value = state.limitUnit;
  }

  function renderRecipeTable(r, f) {
    $("recipeBody").innerHTML = r.ingredients.map(function (x) {
      var u = ing(x.id).unit;
      var b = fmtAmount(u, x.qty), s = fmtAmount(u, x.qty * f);
      return "<tr><td>" + ing(x.id).name +
        '</td><td class="base-col">' + b.primary + '<span class="sub">' + b.secondary + "</span>" +
        '</td><td class="scaled-col">' + s.primary + '<span class="sub">' + s.secondary + "</span></td></tr>";
    }).join("");
  }

  function batchCost(r, f, store) {
    return r.ingredients.reduce(function (sum, x) {
      return sum + x.qty * f * storePPU(ing(x.id), store);
    }, 0);
  }

  function renderCostTable(r, f, pints) {
    var stores = ["safeway", "costco", "wholesale"];
    var totals = stores.map(function (s) { return batchCost(r, f, s); });
    var perPint = totals.map(function (t) { return t / pints; });
    function cells(vals) {
      var min = Math.min.apply(null, vals.filter(isFinite));
      return vals.map(function (v) {
        var best = isFinite(v) && Math.abs(v - min) < 1e-9 ? ' class="cheapest"' : "";
        return "<td" + best + ">" + money(v) + "</td>";
      }).join("");
    }
    $("costBody").innerHTML =
      "<tr><th>Cost per pint</th>" + cells(perPint) + "</tr>" +
      '<tr class="row-total"><th>Total (' + fmtNum(pints, 1) + " pints)</th>" + cells(totals) + "</tr>";
  }

  function renderDetail() {
    var r = recipe();
    var head = "<thead><tr><th>Ingredient</th><th>Safeway</th><th>Costco</th>" +
      "<th>Wholesale · small</th><th>Wholesale · 2nd</th></tr></thead>";
    function packCell(o, store, pack) {
      var p = store === "wholesale" ? o.wholesale[pack] : o[store];
      var unit = o.unit;
      var priceCell;
      if (state.editPrices) {
        priceCell = '<input type="number" step="0.01" value="' + p.price +
          '" data-id="" data-store="' + store + '" data-pack="' + pack + '" />';
      } else {
        priceCell = money(p.price);
      }
      return p.label + "<br>" + priceCell + '<br><span class="ppu">' + ppuStr(ppu(p), unit) + "</span>";
    }
    var rows = r.ingredients.map(function (x) {
      var o = ing(x.id), id = x.id;
      function cell(store, pack) {
        return packCell(o, store, pack).replace('data-id=""', 'data-id="' + id + '"');
      }
      var estMark = (o.costco && o.costco.est) ? ' <span class="est-flag" title="estimated pack/price">~est</span>' : "";
      return "<tr><td>" + o.name + estMark + "</td><td>" + cell("safeway") + "</td><td>" + cell("costco") +
        "</td><td>" + cell("wholesale", "small") + "</td><td>" + cell("wholesale", "medium") + "</td></tr>";
    }).join("");
    $("detailTable").innerHTML = head + "<tbody>" + rows + "</tbody>";

    if (state.editPrices) {
      Array.prototype.forEach.call($("detailTable").querySelectorAll("input"), function (inp) {
        inp.addEventListener("change", function () {
          var id = inp.dataset.id, store = inp.dataset.store, pack = inp.dataset.pack;
          var val = parseFloat(inp.value) || 0;
          if (store === "wholesale") INGREDIENTS[id].wholesale[pack].price = val;
          else INGREDIENTS[id][store].price = val;
          lsSet(LS.ING, INGREDIENTS);
          recompute();
        });
      });
    }
  }

  function recompute() {
    var r = recipe();
    var f = scaleFactor(r);
    var eff = effectiveYield(r);
    var pints = eff * f;

    // summary
    $("summaryScale").textContent = "×" + (isFinite(f) ? fmtNum(f, 1) : "0");
    $("summaryPints").textContent = isFinite(pints) ? fmtNum(pints, 1) : "0";
    $("summaryPintsSub").textContent = "finished pints (≈ " + fmtNum(pints / 8, 2) + " gal)";
    if (state.mode === "volume") {
      var tgt = state.volUnit === "gallons" ? state.volAmount + " gal" : state.volAmount + " pints";
      $("summaryNote").textContent = "Target " + tgt + " · " + state.overrun +
        "% overrun · one base batch ≈ " + fmtNum(eff, 1) + " pints";
    } else {
      var li = ing(state.limitId);
      $("summaryNote").textContent = "Capped by " + state.limitAmount + " " +
        labelFor(li.unit, state.limitUnit) + " " + li.name.toLowerCase() +
        " · " + state.overrun + "% overrun";
    }

    renderRecipeTable(r, f);
    renderCostTable(r, f, pints);
    renderDetail();
    $("priceStamp").textContent = "Wholesale column uses the cheaper foodservice pack. Prices: estimates as of " +
      (window.PRICES_UPDATED || "—") + " — edit anytime in the breakdown below.";
  }

  function labelFor(base, key) {
    var found = unitOptions(base).filter(function (u) { return u[0] === key; })[0];
    return found ? found[1] : key;
  }

  function renderRecipeMeta() {
    var r = recipe();
    $("recipeBlurb").textContent = r.blurb;
    applyTheme(r);
  }

  // ---------- download / export ----------
  function download(filename, text) {
    var blob = new Blob([text], { type: "text/javascript" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function exportIngredients() {
    var txt = "/* Ice Cream Batch Scaler — ingredient catalog (exported " + new Date().toISOString().slice(0, 10) + ") */\n" +
      'window.PRICES_UPDATED = ' + JSON.stringify(window.PRICES_UPDATED || "") + ";\n\n" +
      "window.INGREDIENTS = " + JSON.stringify(INGREDIENTS, null, 2) + ";\n";
    download("ingredients.js", txt);
    toast("Downloaded ingredients.js — replace data/ingredients.js to keep changes.");
  }
  function exportRecipes(data) {
    var txt = "/* Ice Cream Batch Scaler — recipe library (exported " + new Date().toISOString().slice(0, 10) + ") */\n\n" +
      "window.RECIPES = " + JSON.stringify(data, null, 2) + ";\n";
    download("recipes.js", txt);
    toast("Downloaded recipes.js — replace data/recipes.js to keep changes.");
  }

  // ---------- toast ----------
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }

  // ---------- modals ----------
  function openModal(title, html) { $("modalTitle").textContent = title; $("modalBody").innerHTML = html; $("modal").classList.remove("hidden"); }
  function closeModal() { $("modal").classList.add("hidden"); }

  function openSettings() {
    openModal("Recipes & data",
      "<h3>Manage recipes</h3>" +
      "<p>Edit the recipe library as JSON below, or edit <code>data/recipes.js</code> directly in the repo. " +
      "Saving keeps changes in this browser; export to update the shared file.</p>" +
      '<textarea id="recipeJson"></textarea>' +
      '<div class="btn-row">' +
      '<button class="btn" id="saveRecipes">Save in browser</button>' +
      '<button class="btn ghost" id="exportRecipes">⤓ Export recipes.js</button>' +
      '<button class="btn ghost" id="resetRecipes">Reset to defaults</button>' +
      "</div>" +
      "<h3 style='margin-top:22px'>Refresh prices</h3>" +
      "<p>A free static page can't auto-pull live store prices. To update: use <b>Edit prices</b> in the " +
      "breakdown, or ask Claude to web-search current prices and regenerate <code>ingredients.js</code>.</p>");
    $("recipeJson").value = JSON.stringify(RECIPES, null, 2);
    $("saveRecipes").onclick = function () {
      try {
        var parsed = JSON.parse($("recipeJson").value);
        if (!Array.isArray(parsed) || !parsed.length) throw new Error("must be a non-empty array");
        RECIPES = parsed; lsSet(LS.REC, RECIPES);
        if (!recipe()) state.recipeId = RECIPES[0].id;
        renderRecipeSelect(); renderRecipeMeta(); renderLimitIngredient(); recompute();
        closeModal(); toast("Recipes saved in this browser.");
      } catch (e) { alert("Invalid JSON: " + e.message); }
    };
    $("exportRecipes").onclick = function () { exportRecipes(RECIPES); };
    $("resetRecipes").onclick = function () {
      if (!confirm("Reset recipes to the built-in defaults?")) return;
      lsDel(LS.REC); RECIPES = clone(window.RECIPES); state.recipeId = RECIPES[0].id;
      renderRecipeSelect(); renderRecipeMeta(); renderLimitIngredient(); recompute();
      closeModal(); toast("Recipes reset to defaults.");
    };
  }

  function openRefreshInfo() {
    openModal("Refresh prices",
      "<p>This app runs free and offline, so it can't scrape live prices from Safeway / Costco / Sysco " +
      "(those sites block it and need logins). Two ways to keep prices current:</p>" +
      "<h3>1 · Edit them yourself</h3>" +
      "<p>Turn on <b>Edit prices</b> in the breakdown and type the new pack price for anything that changed " +
      "(e.g. cream jumped). Saved in this browser automatically.</p>" +
      "<h3>2 · Ask Claude for a market refresh</h3>" +
      "<p>Ask Claude to web-search current prices and regenerate <code>data/ingredients.js</code>; " +
      "then pull/replace the file. Best for a full periodic refresh.</p>" +
      '<div class="btn-row"><button class="btn" id="goEdit">Turn on Edit prices</button></div>');
    $("goEdit").onclick = function () {
      closeModal();
      if (!state.editPrices) $("editPricesBtn").click();
      $("detailWrap").classList.remove("hidden");
      $("detailToggle").setAttribute("aria-expanded", "true");
    };
  }

  // ---------- wiring ----------
  function bind() {
    $("recipeSelect").addEventListener("change", function (e) {
      state.recipeId = e.target.value; renderRecipeMeta(); renderLimitIngredient(); recompute();
    });
    Array.prototype.forEach.call(document.querySelectorAll(".seg-btn"), function (b) {
      b.addEventListener("click", function () {
        state.mode = b.dataset.mode;
        document.querySelectorAll(".seg-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
        $("volumePanel").classList.toggle("hidden", state.mode !== "volume");
        $("limitPanel").classList.toggle("hidden", state.mode !== "limit");
        recompute();
      });
    });
    $("volumeAmount").addEventListener("input", function (e) { state.volAmount = parseFloat(e.target.value) || 0; recompute(); });
    $("volumeUnit").addEventListener("change", function (e) { state.volUnit = e.target.value; recompute(); });
    $("limitIngredient").addEventListener("change", function (e) { state.limitId = e.target.value; renderLimitUnits(); recompute(); });
    $("limitAmount").addEventListener("input", function (e) { state.limitAmount = parseFloat(e.target.value) || 0; recompute(); });
    $("limitUnit").addEventListener("change", function (e) { state.limitUnit = e.target.value; recompute(); });
    $("overrun").addEventListener("input", function (e) {
      state.overrun = parseFloat(e.target.value) || 0; $("overrunVal").textContent = state.overrun + "%";
      lsSet(LS.OVR, state.overrun); recompute();
    });

    $("detailToggle").addEventListener("click", function () {
      var open = $("detailWrap").classList.toggle("hidden") === false;
      $("detailToggle").setAttribute("aria-expanded", String(open));
    });
    $("editPricesBtn").addEventListener("click", function () {
      state.editPrices = !state.editPrices;
      $("editPricesBtn").classList.toggle("on", state.editPrices);
      $("editPricesBtn").textContent = state.editPrices ? "✓ Editing prices" : "✎ Edit prices";
      renderDetail();
    });
    $("refreshBtn").addEventListener("click", openRefreshInfo);
    $("exportIngBtn").addEventListener("click", exportIngredients);
    $("resetPricesBtn").addEventListener("click", function () {
      if (!confirm("Reset all prices to the built-in defaults?")) return;
      lsDel(LS.ING); INGREDIENTS = clone(window.INGREDIENTS);
      state.editPrices = false; $("editPricesBtn").classList.remove("on"); $("editPricesBtn").textContent = "✎ Edit prices";
      recompute(); toast("Prices reset to defaults.");
    });

    $("settingsBtn").addEventListener("click", openSettings);
    $("modalClose").addEventListener("click", closeModal);
    $("modal").addEventListener("click", function (e) { if (e.target === $("modal")) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  }

  // ---------- init ----------
  function init() {
    $("volumeAmount").value = state.volAmount;
    $("overrun").value = state.overrun; $("overrunVal").textContent = state.overrun + "%";
    renderRecipeSelect();
    renderRecipeMeta();
    renderLimitIngredient();
    bind();
    recompute();
    $("footStamp").textContent = "Prices updated " + (window.PRICES_UPDATED || "—") +
      " · " + RECIPES.length + " recipes · " + Object.keys(INGREDIENTS).length + " ingredients";
  }

  document.addEventListener("DOMContentLoaded", init);
})();
