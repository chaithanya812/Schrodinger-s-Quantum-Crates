/* ==========================================================================
   sandbox.js — "Break It". Eight guardrail switches over one fixed dataset.
   All outcomes are PRECOMPUTED data. Nothing here evaluates a real formula.
   ========================================================================== */
(function () {
  "use strict";

  var GUARDS = [
    { id: "G1", name: "Column grounding",        where: "contextBuilder.ts:171 · sheetBridge.ts:605" },
    { id: "G2", name: "Whole-column binding",    where: "sheetBridge.ts:487 · :431" },
    { id: "G3", name: "Read-back after write",   where: "sheetBridge.ts:765" },
    { id: "G4", name: "Conservative verify",     where: "sheetBridge.ts:768-792" },
    { id: "G5", name: "App-controlled finish",   where: "index.tsx:641-662" },
    { id: "G6", name: "applyActions invariants", where: "sheetBridge.ts:135 · :235" },
    { id: "G7", name: "Tool-format gate",        where: "ai.py:460 · llm_router.py:386" },
    { id: "G8", name: "Visible failover",        where: "ai.py:642 · index.tsx:612" }
  ];

  var TRUTH = { taxable: 587000, cgst: 47185, slab40: 32000 };

  var DATA = [
    ["02-Apr-26", "INV-101", 25000, 100000, 0.18, 9000, 9000],
    ["04-Apr-26", "INV-102",  3000,  45000, 0.05, 1125, 1125],
    ["07-Apr-26", "INV-103", 15000, 120000, 0.18, 10800, 10800],
    ["11-Apr-26", "INV-104",  7850,  78500, 0.18, 7065, 7065],
    ["15-Apr-26", "INV-105", 32000,  32000, 0.40, 6400, 6400],
    ["19-Apr-26", "INV-106",  2400,  96000, 0.05, 2400, 2400],
    ["23-Apr-26", "INV-107",  2710,  54200, 0.18, 4878, 4878],
    ["28-Apr-26", "INV-108", 12260,  61300, 0.18, 5517, 5517]
  ];

  function fmt(n) {
    if (n === null || n === undefined) return "—";
    return Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  }

  /* ---- the causal chains, one per guardrail ---- */
  var CHAINS = {
    G1: "G1 off → no <code>columns:</code> line on the read → the model counts positions in a raw " +
        "array → it lands on <b>H (Rate)</b> instead of <b>I (Taxable Value)</b> → total is " +
        "<b>1,00,220</b> instead of 5,87,000. Both are money-shaped. Nothing errors.",
    G2: "G2 off → <code>'Sales Register'!I:I</code> is passed through unbound → it includes " +
        "<b>row 10, the sheet's own TOTAL row</b> → every invoice is counted twice → the total is " +
        "<b>exactly 2×</b>. A number twice as big as it should be still looks like a number.",
    G3: "G3 off → the transcript says <code>wrote Summary!B3</code> and stops there → the model " +
        "never learns the cell computed <b>0</b> → it has nothing to react to, so it never " +
        "self-corrects. The loop gets shorter and less accurate at the same time.",
    G4: "G4 off → <code>'Sales Regsiter'</code> (transposed) resolves to nothing, and Univer " +
        "returns <b>0</b> rather than <code>#REF!</code> → no missing-sheet check, no zero check → " +
        "<code>issues[]</code> stays empty → <b>Total CGST = 0</b> and the run is declared clean.",
    G5: "G5 off → <code>finish</code> is granted the moment the model asks → the 40%-slab SUMIF " +
        "that computed 0 (criteria <code>40</code> against stored <code>0.40</code>) is never " +
        "corrected → the loop ends one round early with a wrong cell and a confident summary.",
    G6: "G6 off → a <b>5×2</b> array written into a <b>6×2</b> range: Univer silently ignores the " +
        "call and reports success → the whole 'By GST Rate' breakdown is missing → and a re-emitted " +
        "<code>add_sheet</code> creates <b>Summary2</b>, so the formulas and the sheet the user is " +
        "looking at drift apart.",
    G7: "G7 off → a weak model replies <code>\"Sure! I'll build that summary for you…\"</code> → " +
        "no <code>tools</code> array → <code>tools.length === 0</code> → the loop treats it as done " +
        "and stops on round 1 → the user sees <b>\"Done.\"</b> and an <b>unchanged workbook</b>. " +
        "(Historically a top-level array here also raised <code>'list' object has no attribute 'get'</code>.)",
    G8: "G8 off → the failover in G7 still happens, but nothing records who served the round → the " +
        "user picked a strong model, Gemma answered, quality dropped → and the only symptom is " +
        "\"it was better yesterday\", with <b>no diagnostic path at all</b>."
  };

  /* ---- compute an outcome from the switch state ---- */
  function run(on) {
    var findings = [];
    var res = { taxable: TRUTH.taxable, cgst: TRUTH.cgst, slab40: TRUTH.slab40,
                rounds: 6, status: "Verified — clean", clean: true, dead: false };

    if (!on.G7) {
      findings.push({ g: "G7", txt: CHAINS.G7 });
      return { res: { taxable: null, cgst: null, slab40: null, rounds: 1,
                      status: 'Done.  (0 tools — nothing applied)', clean: false, dead: true },
               findings: findings };
    }

    /* taxable value */
    var taxSource = "I (Taxable Value)";
    if (!on.G1) {
      res.taxable = 100220;
      taxSource = "H (Rate)";
      findings.push({ g: "G1", txt: CHAINS.G1 });
    }
    if (!on.G2) {
      findings.push({ g: "G2", txt: CHAINS.G2 });
      if (on.G1) res.taxable = TRUTH.taxable * 2;   // only column I has a TOTAL row beneath it
      if (on.G3 && on.G4) res.cgst = TRUTH.cgst * 2;
    }

    /* CGST — the misspelled sheet */
    if (!on.G3) { res.cgst = 0; findings.push({ g: "G3", txt: CHAINS.G3 }); }
    if (!on.G4) { res.cgst = 0; findings.push({ g: "G4", txt: CHAINS.G4 }); }

    /* 40% slab — the 0.40-vs-40 SUMIF. Catching it needs the read-back (G3) to surface
       the value, the zero check (G4) to flag it, and the finish gate (G5) to buy the
       round that fixes it. Any one missing and the cell stays 0. */
    if (!on.G3 || !on.G4 || !on.G5) res.slab40 = 0;
    if (!on.G5) findings.push({ g: "G5", txt: CHAINS.G5 });

    if (!on.G6) { res.breakdownMissing = true; findings.push({ g: "G6", txt: CHAINS.G6 }); }
    if (!on.G8) findings.push({ g: "G8", txt: CHAINS.G8 });

    res.rounds = (!on.G3 || !on.G4) ? 4 : (!on.G5 ? 5 : 6);
    res.clean = res.taxable === TRUTH.taxable && res.cgst === TRUTH.cgst &&
                res.slab40 === TRUTH.slab40 && !res.breakdownMissing;
    res.status = res.clean ? "Verified — clean" : "Verified — clean";
    return { res: res, findings: findings };
  }

  /* ---- render ---- */
  function build(root) {
    var on = {};
    GUARDS.forEach(function (g) {
      on[g.id] = window.LM ? window.LM.store.subGet("sandbox", g.id, true) : true;
    });

    var switches = GUARDS.map(function (g) {
      return '<label class="sw' + (on[g.id] ? "" : " off") + '" data-g="' + g.id + '">' +
        '<input type="checkbox" ' + (on[g.id] ? "checked" : "") + ' data-gc="' + g.id + '"> ' +
        '<span class="sw-id">' + g.id + "</span>" +
        '<span class="sw-n">' + g.name + "</span>" +
        '<span class="sw-w">' + g.where + "</span></label>";
    }).join("");

    var dataRows = DATA.map(function (r, i) {
      return "<tr><th>" + (i + 2) + "</th>" +
        "<td>" + r[0] + "</td><td>" + r[1] + "</td>" +
        '<td class="n">' + fmt(r[2]) + "</td>" +
        '<td class="n hl-i">' + fmt(r[3]) + "</td>" +
        '<td class="n">' + r[4] + "</td>" +
        '<td class="n hl-k">' + fmt(r[5]) + "</td>" +
        '<td class="n">' + fmt(r[6]) + "</td></tr>";
    }).join("");

    root.innerHTML =
      '<div class="sb">' +
        '<div class="sb-head">' +
          '<b>Guardrails</b>' +
          '<span class="spacer"></span>' +
          '<button type="button" class="sm ghost" data-a="all-on">All on</button>' +
          '<button type="button" class="sm ghost" data-a="all-off">All off</button>' +
        "</div>" +
        '<div class="sw-grid">' + switches + "</div>" +
        '<div class="sb-data">' +
          '<div class="sb-lbl">Fixed dataset — <code>\'Sales Register\'</code>, 8 invoices, ' +
            'plus a TOTAL row at row 10. Column <b class="hl-i">I</b> = Taxable Value, ' +
            '<b class="hl-k">K</b> = CGST.</div>' +
          '<div class="dt-wrap"><table class="dt"><thead><tr><th></th>' +
            "<th>A Date</th><th>B Invoice</th><th>H Rate</th><th class='hl-i'>I Taxable</th>" +
            "<th>J GST Rate</th><th class='hl-k'>K CGST</th><th>L SGST</th></tr></thead><tbody>" +
            dataRows +
            '<tr class="tot"><th>10</th><td></td><td>TOTAL</td><td></td><td class="n">5,87,000</td>' +
            '<td></td><td class="n">47,185</td><td class="n">47,185</td></tr>' +
          "</tbody></table></div>" +
        "</div>" +
        '<div class="sb-run">' +
          '<button type="button" class="primary" data-a="run">▶ Run task — "Build a GST summary"</button>' +
          '<span class="tiny muted">Toggle a guardrail off, re-run, and read the causal chain.</span>' +
        "</div>" +
        '<div class="sb-out" data-r="out"></div>' +
      "</div>";

    var out = root.querySelector('[data-r="out"]');

    function paintSwitches() {
      GUARDS.forEach(function (g) {
        var lab = root.querySelector('.sw[data-g="' + g.id + '"]');
        lab.classList.toggle("off", !on[g.id]);
        lab.querySelector("input").checked = on[g.id];
      });
    }

    function doRun() {
      var r = run(on);
      var res = r.res;
      var rows = [
        ["Total Taxable Value", res.taxable, TRUTH.taxable],
        ["Total CGST", res.cgst, TRUTH.cgst],
        ["Taxable @ 40% slab", res.slab40, TRUTH.slab40]
      ];
      var allOn = r.findings.length === 0;

      var cmp = rows.map(function (x) {
        var ok = x[1] === x[2];
        return '<div class="cmp-row">' +
          "<span>" + x[0] + "</span>" +
          '<b class="' + (ok ? "good" : "bad") + '">' + fmt(x[1]) + "</b>" +
          '<em>' + fmt(x[2]) + "</em></div>";
      }).join("");

      var chain = r.findings.length
        ? '<div class="chains"><div class="ch-t">What broke, and why</div>' +
            r.findings.map(function (f) {
              return '<div class="ch"><span class="ch-g">' + f.g + " off</span><span>" + f.txt + "</span></div>";
            }).join("") + "</div>"
        : "";

      out.className = "sb-out " + (allOn ? "good" : "bad");
      out.innerHTML =
        '<div class="run-line">' +
          '<span class="chip ' + (allOn ? "ok" : "danger") + '">' +
            (res.dead ? "🛑" : "👁") + " " + res.status + "</span>" +
          '<span class="chip">' + res.rounds + " round" + (res.rounds === 1 ? "" : "s") + "</span>" +
          (res.breakdownMissing ? '<span class="chip danger">breakdown block missing</span>' : "") +
          (!on.G6 ? '<span class="chip danger">Summary2 created</span>' : "") +
          (!on.G8 ? '<span class="chip warn">served by ?/? — not logged</span>' : "") +
        "</div>" +
        '<div class="cmp-head"><span>Figure</span><b>This run</b><em>Ground truth</em></div>' +
        cmp +
        (allOn
          ? '<p class="verdict good">All three figures match the pandas ground truth, and the run took ' +
            'one extra round to get there — the refused <code>finish</code>.</p>'
          : (res.dead
             ? '<p class="verdict bad">The workbook was never touched. The user is told "Done."</p>'
             : '<p class="verdict bad">' +
               rows.filter(function (x) { return x[1] !== x[2]; }).length +
               ' of 3 figures are wrong, and the app reported <b>“Verified — clean.”</b> ' +
               'No exception, no error cell, no warning anywhere in the UI.</p>')) +
        chain;
      out.scrollIntoView({ block: "nearest" });
    }

    root.addEventListener("change", function (e) {
      var id = e.target.getAttribute && e.target.getAttribute("data-gc");
      if (!id) return;
      on[id] = e.target.checked;
      if (window.LM) window.LM.store.sub("sandbox", id, on[id]);
      paintSwitches();
      doRun();
    });

    root.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "run") doRun();
      else if (a === "all-on" || a === "all-off") {
        var v = a === "all-on";
        GUARDS.forEach(function (g) { on[g.id] = v; if (window.LM) window.LM.store.sub("sandbox", g.id, v); });
        paintSwitches();
        doRun();
      }
    });

    paintSwitches();
    doRun();
  }

  window.LMSandbox = { build: build, GUARDS: GUARDS, CHAINS: CHAINS };
})();
