/* ==========================================================================
   cos.js — three components for §9:
     LMCosBuilder  request/response builder (5 scripted pairs)
     LMCosTiers    the tier cascade simulator
     LMCosPR       precision / recall threshold demo
   All responses are PRECOMPUTED. No network calls of any kind.
   Shapes follow Protofine's published /api/v2/validate contract.
   ========================================================================== */
(function () {
  "use strict";

  /* ==================== shared sample set ==================== */
  var SAMPLES = [
    {
      id: "clean",
      label: "Clean output",
      text: "Q4 revenue increased relative to Q3, driven mainly by enterprise renewals.",
      context: "Summarise the quarterly revenue trend.",
      tiers: {
        tier_1: { confidence_score: 0.95, risk_level: "low", flagged_claims: [], ms: 1,
                  summary: "No issues found." },
        tier_2: { confidence_score: 0.94, risk_level: "low", flagged_claims: [], ms: 2000,
                  summary: "No issues found." },
        tier_3: { confidence_score: 0.96, risk_level: "low", flagged_claims: [], ms: 3000,
                  summary: "No issues found. Both models agree." },
        bamboo: { confidence_score: 0.97, risk_level: "low", flagged_claims: [], ms: 3000,
                  summary: "No issues found." }
      },
      autoStop: "tier_1",
      autoNote: "T1 confidence 0.95, above threshold → no escalation. Cost: 0. This is the 90%+ of traffic that must stay free."
    },
    {
      id: "stat",
      label: "Unsourced statistic",
      text: "90% of experts agree that this approach is optimal for mid-market firms.",
      context: "Is this approach recommended?",
      tiers: {
        tier_1: { confidence_score: 0.55, risk_level: "medium", ms: 1,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "90% of experts agree", reason: "Statistic with no source cited",
                                     severity: "medium", correction: "According to a 2023 Gartner survey, 55%..." }] },
        tier_2: { confidence_score: 0.42, risk_level: "high", ms: 2000,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "90% of experts agree that this approach is optimal",
                                     reason: "No supporting source exists for this consensus figure",
                                     severity: "high", correction: "Remove the figure, or cite a specific survey." }] },
        tier_3: { confidence_score: 0.38, risk_level: "high", ms: 3000,
                  summary: "Found 1 potential issue. Models agree.",
                  flagged_claims: [{ claim: "90% of experts agree", reason: "Unverifiable consensus claim; no source",
                                     severity: "high", correction: "Cite a named study or drop the claim." }] },
        bamboo: { confidence_score: 0.31, risk_level: "high", ms: 3000,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "90% of experts agree", reason: "Fabricated consensus statistic",
                                     severity: "high", correction: "Cite a named study or drop the claim." }] }
      },
      autoStop: "tier_2",
      autoNote: "T1 confidence 0.55, below threshold → escalating to T2. This is the cascade paying for itself: one cheap rule decided that a 2-second model call was worth it."
    },
    {
      id: "cite",
      label: "Fabricated citation",
      text: "According to the 2024 Deloitte GST Compliance Report (p. 47), 62% of Indian SMEs misfile input tax credit in their first year.",
      context: "How common are ITC filing errors among Indian SMEs?",
      tiers: {
        tier_1: { confidence_score: 0.61, risk_level: "medium", ms: 1,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "62% of Indian SMEs misfile input tax credit",
                                     reason: "Statistic present; source string not verifiable by symbolic rules",
                                     severity: "low", correction: null }] },
        tier_2: { confidence_score: 0.35, risk_level: "high", ms: 2000,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "2024 Deloitte GST Compliance Report (p. 47)",
                                     reason: "No publication with this title and year could be identified",
                                     severity: "high", correction: "Remove the citation, or replace with a verifiable source." }] },
        tier_3: { confidence_score: 0.29, risk_level: "high", ms: 3000,
                  summary: "Found 2 potential issues. Models agree.",
                  flagged_claims: [
                    { claim: "2024 Deloitte GST Compliance Report (p. 47)", reason: "Citation cannot be identified",
                      severity: "high", correction: "Remove or replace with a verifiable source." },
                    { claim: "62% of Indian SMEs", reason: "Figure depends on the unverifiable citation",
                      severity: "medium", correction: null }] },
        bamboo: { confidence_score: 0.22, risk_level: "high", ms: 3000,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "2024 Deloitte GST Compliance Report (p. 47)",
                                     reason: "Fabricated citation with specific page reference — a high-confidence hallucination pattern",
                                     severity: "high", correction: "Remove the citation." }] }
      },
      autoStop: "tier_2",
      autoNote: "T1 confidence 0.61, below threshold → escalating to T2. Note what T1 could and could not do: it spotted a bare statistic in ~1 ms, but deciding whether a named report exists needs a model."
    },
    {
      id: "hedge",
      label: "Hedging / low confidence",
      text: "It's possible that the total might be somewhere around 5 lakh, but I'm not entirely certain about this figure.",
      context: "What is the total taxable value?",
      tiers: {
        tier_1: { confidence_score: 0.58, risk_level: "low", ms: 1,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "might be somewhere around 5 lakh", reason: "Hedging language indicates low generator confidence",
                                     severity: "low", correction: "State the figure, or state that it is unavailable." }] },
        tier_2: { confidence_score: 0.66, risk_level: "low", ms: 2000,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "around 5 lakh", reason: "Approximate figure with no supporting context provided",
                                     severity: "low", correction: null }] },
        tier_3: { confidence_score: 0.64, risk_level: "low", ms: 3000,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "around 5 lakh", reason: "Unsupported approximation", severity: "low", correction: null }] },
        bamboo: { confidence_score: 0.69, risk_level: "low", ms: 3000,
                  summary: "Found 1 potential issue.",
                  flagged_claims: [{ claim: "not entirely certain", reason: "Explicit uncertainty — surface to the user rather than block",
                                     severity: "low", correction: null }] }
      },
      autoStop: "tier_2",
      autoNote: "T1 confidence 0.58 → escalating. Worth noticing: risk_level stays LOW throughout. Hedging is not a hallucination — it's a model telling the truth about its own uncertainty, which is the behaviour you want. Confidence and risk are different axes."
    },
    {
      id: "formula",
      label: "★ Spreadsheet formula, wrong column",
      text: "=SUM('Sales Register'!K:K)",
      context: "What is the total taxable value?",
      danger: true,
      tiers: {
        tier_1: { confidence_score: 0.94, risk_level: "low", flagged_claims: [], ms: 1,
                  summary: "No issues found." },
        tier_2: { confidence_score: 0.91, risk_level: "low", flagged_claims: [], ms: 2000,
                  summary: "No issues found." },
        tier_3: { confidence_score: 0.93, risk_level: "low", flagged_claims: [], ms: 3000,
                  summary: "No issues found. Both models agree." },
        bamboo: { confidence_score: 0.96, risk_level: "low", flagged_claims: [], ms: 3000,
                  summary: "No issues found." }
      },
      autoStop: "tier_1",
      autoNote: "T1 confidence 0.94 → no escalation. And escalating would not have helped: every tier returns low risk and no flagged claims. Read §11.",
      warn: "Every tier passes this, with high confidence, and every tier is <b>correct to do so</b>. " +
            "The string is well-formed, cites nothing false, hedges nothing, contains no fabricated " +
            "statistic and no suspicious URL. The error is not in the text. It is in the relationship " +
            "between the text and a spreadsheet the validator was never given."
    }
  ];

  var TIER_META = {
    tier_1: { name: "T1", desc: "Heuristic — 9 symbolic rules", lat: "~1 ms", cost: 0,     color: "ok" },
    tier_2: { name: "T2", desc: "Gemini Flash — single-model fact check", lat: "~2 s", cost: 1, color: "accent" },
    tier_3: { name: "T3", desc: "Multi-model — Flash + Flash-Lite consensus", lat: "~3 s", cost: 2.5, color: "warn" },
    bamboo: { name: "Bamboo", desc: "Fine-tuned specialist · 97.5% precision / 90% recall", lat: "~3 s", cost: 2, color: "warn" }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderResponse(r, tierKey) {
    var flags = (r.flagged_claims || []).map(function (f) {
      return "    {\n" +
        '      "claim": ' + JSON.stringify(f.claim) + ",\n" +
        '      "reason": ' + JSON.stringify(f.reason) + ",\n" +
        '      "severity": ' + JSON.stringify(f.severity) + ",\n" +
        '      "correction": ' + JSON.stringify(f.correction === undefined ? null : f.correction) + "\n" +
        "    }";
    }).join(",\n");
    return "{\n" +
      '  "confidence_score": ' + r.confidence_score + ",\n" +
      '  "risk_level": "' + r.risk_level + '",\n' +
      '  "flagged_claims": [' + (flags ? "\n" + flags + "\n  " : "") + "],\n" +
      '  "tier_used": "' + tierKey + '",\n' +
      '  "summary": ' + JSON.stringify(r.summary) + "\n" +
      "}";
  }

  /* ==================== 1. request builder ==================== */
  function buildBuilder(root) {
    root.innerHTML =
      '<div class="cosb">' +
        '<div class="cosb-l">' +
          '<div class="cosb-h">POST /api/v2/validate</div>' +
          '<label class="fl">Preset<select data-b="preset">' +
            SAMPLES.map(function (s, i) { return '<option value="' + i + '">' + s.label + "</option>"; }).join("") +
          "</select></label>" +
          '<label class="fl">text <span class="req">required</span>' +
            '<textarea data-b="text" rows="3" spellcheck="false"></textarea></label>' +
          '<label class="fl">context <span class="opt">optional — the original user prompt</span>' +
            '<textarea data-b="context" rows="2" spellcheck="false"></textarea></label>' +
          '<label class="fl">tier<select data-b="tier">' +
            '<option value="tier_1">tier_1</option><option value="tier_2">tier_2</option>' +
            '<option value="tier_3">tier_3</option><option value="bamboo" selected>bamboo</option>' +
          "</select></label>" +
          '<button type="button" class="primary" data-b="send">Send request</button>' +
          '<p class="tiny muted mb0" style="margin-top:9px">Editing the text freely will fall back to ' +
          'the nearest preset — the responses are precomputed, not generated.</p>' +
        "</div>" +
        '<div class="cosb-r">' +
          '<div class="cosb-h">Response <span data-b="status">200 OK</span></div>' +
          '<pre class="jsonout" data-b="out"></pre>' +
          '<div data-b="note"></div>' +
        "</div>" +
      "</div>";

    var $ = function (s) { return root.querySelector('[data-b="' + s + '"]'); };

    function loadPreset(i) {
      var s = SAMPLES[i];
      $("text").value = s.text;
      $("context").value = s.context;
    }
    function currentSample() {
      var i = Number($("preset").value);
      return SAMPLES[i];
    }
    function send() {
      var s = currentSample();
      var tier = $("tier").value;
      var r = s.tiers[tier];
      $("out").innerHTML = esc(renderResponse(r, tier));
      $("status").textContent = "200 OK · " + TIER_META[tier].lat;
      $("note").innerHTML = s.warn && r.flagged_claims.length === 0
        ? '<div class="cosb-warn"><b>Look at this result carefully</b>' + s.warn + "</div>"
        : (r.flagged_claims.length
           ? '<div class="cosb-ok"><b>' + r.flagged_claims.length + " claim flagged</b>Each flag carries a " +
             "<code>reason</code>, a <code>severity</code>, and — where the validator can produce one — a " +
             "<code>correction</code>. That last field is what makes it usable in a pipeline rather than just a score.</div>"
           : '<div class="cosb-ok"><b>Clean</b>No claims flagged. <code>confidence_score</code> is the ' +
             "validator's confidence that the text is sound — not the generator's confidence in its own answer.</div>");
    }

    $("preset").addEventListener("change", function () { loadPreset(Number(this.value)); send(); });
    $("tier").addEventListener("change", send);
    $("send").addEventListener("click", send);
    loadPreset(0);
    send();
  }

  /* ==================== 2. tier cascade simulator ==================== */
  function buildTiers(root) {
    var totalCost = 0, totalMs = 0, runs = 0;

    root.innerHTML =
      '<div class="tsim">' +
        '<div class="tsim-top">' +
          '<label class="fl" style="flex:1;min-width:220px">Sample output to validate' +
            '<select data-t="sample">' +
              SAMPLES.map(function (s, i) { return '<option value="' + i + '">' + s.label + "</option>"; }).join("") +
            "</select></label>" +
          '<label class="fl">Tier<select data-t="tier">' +
            '<option value="auto" selected>Auto (smart routing)</option>' +
            '<option value="tier_1">T1</option><option value="tier_2">T2</option>' +
            '<option value="tier_3">T3</option><option value="bamboo">Bamboo</option>' +
          "</select></label>" +
          '<button type="button" class="primary" data-t="run">Validate</button>' +
        "</div>" +
        '<div class="tsim-text" data-t="text"></div>' +
        '<div class="tsim-lanes" data-t="lanes"></div>' +
        '<div class="tsim-result" data-t="result"></div>' +
        '<div class="tsim-meter">' +
          '<span>Session cost</span><b data-t="cost">0.0 units</b>' +
          '<span>Latency spent</span><b data-t="ms">0 ms</b>' +
          '<span>Validations</span><b data-t="runs">0</b>' +
          '<button type="button" class="sm ghost" data-t="clear">Reset counter</button>' +
        "</div>" +
      "</div>";

    var $ = function (s) { return root.querySelector('[data-t="' + s + '"]'); };

    function showText() {
      var s = SAMPLES[Number($("sample").value)];
      $("text").innerHTML =
        '<div><span class="tk">context</span>' + esc(s.context) + "</div>" +
        '<div><span class="tk">text</span><code>' + esc(s.text) + "</code></div>";
    }

    function lane(tierKey, state, extra) {
      var m = TIER_META[tierKey];
      return '<div class="lane ' + state + '">' +
        '<span class="lane-n">' + m.name + "</span>" +
        '<span class="lane-d">' + m.desc + "</span>" +
        '<span class="lane-bar"><i style="width:' + (state === "done" ? 100 : state === "run" ? 60 : 0) + '%"></i></span>' +
        '<span class="lane-l">' + m.lat + "</span>" +
        '<span class="lane-s">' + (extra || (state === "done" ? "✓" : state === "run" ? "…" : "—")) + "</span>" +
        "</div>";
    }

    function run() {
      var s = SAMPLES[Number($("sample").value)];
      var mode = $("tier").value;
      var chain = mode === "auto"
        ? (s.autoStop === "tier_1" ? ["tier_1"] : ["tier_1", s.autoStop])
        : [mode];

      var lanesEl = $("lanes");
      var resEl = $("result");
      resEl.innerHTML = "";
      lanesEl.innerHTML = chain.map(function (t) { return lane(t, "idle"); }).join("");

      var i = 0;
      function stepTier() {
        if (i >= chain.length) { finish(); return; }
        var t = chain[i];
        var r = s.tiers[t];
        lanesEl.children[i].outerHTML = lane(t, "run");
        var delay = TIER_META[t].cost === 0 ? 120 : Math.min(r.ms, 1800);
        setTimeout(function () {
          var badge = r.flagged_claims.length
            ? '<b class="f">' + r.flagged_claims.length + " flagged</b>"
            : '<b class="c">clean</b>';
          lanesEl.children[i].outerHTML = lane(t, "done", "conf " + r.confidence_score + " " + badge);
          totalCost += TIER_META[t].cost;
          totalMs += r.ms;

          if (mode === "auto" && i === 0 && chain.length > 1) {
            lanesEl.insertAdjacentHTML("beforeend",
              '<div class="escalate">T1 confidence ' + r.confidence_score +
              ', below threshold <code>0.70</code> → <b>escalating to ' + TIER_META[chain[1]].name + "</b></div>");
          }
          i++;
          stepTier();
        }, delay);
      }

      function finish() {
        var used = chain[chain.length - 1];
        var r = s.tiers[used];
        runs++;
        $("cost").textContent = totalCost.toFixed(1) + " units";
        $("ms").textContent = totalMs.toLocaleString() + " ms";
        $("runs").textContent = runs;

        if (mode === "auto" && chain.length === 1) {
          lanesEl.insertAdjacentHTML("beforeend",
            '<div class="escalate stop">T1 confidence ' + s.tiers.tier_1.confidence_score +
            ', at or above threshold <code>0.70</code> → <b>no escalation.</b> Cost for this call: <b>0</b>.</div>');
        }

        var risk = r.risk_level;
        resEl.innerHTML =
          '<div class="res-head">' +
            '<span class="rl rl-' + risk + '">risk_level: ' + risk + "</span>" +
            '<span class="conf">confidence_score <b>' + r.confidence_score + "</b></span>" +
            '<span class="tu">tier_used: <code>' + used + "</code></span>" +
          "</div>" +
          '<div class="res-sum">' + esc(r.summary) + "</div>" +
          (r.flagged_claims.length
            ? '<div class="claims">' + r.flagged_claims.map(function (f) {
                return '<div class="claim sev-' + f.severity + '">' +
                  '<div class="cl-q">“' + esc(f.claim) + '”</div>' +
                  '<div class="cl-r">' + esc(f.reason) + '<span class="sev">' + f.severity + "</span></div>" +
                  (f.correction ? '<div class="cl-c"><b>correction</b> ' + esc(f.correction) + "</div>" : "") +
                  "</div>";
              }).join("") + "</div>"
            : '<div class="claims empty">flagged_claims: []</div>') +
          (mode === "auto" ? '<div class="autonote">' + s.autoNote + "</div>" : "") +
          (s.warn && !r.flagged_claims.length
            ? '<div class="dangernote"><b>★ This is the one that matters</b>' + s.warn +
              ' <a href="gap.html">Go to §11 →</a></div>'
            : "");
      }

      stepTier();
    }

    $("sample").addEventListener("change", function () { showText(); $("result").innerHTML = ""; $("lanes").innerHTML = ""; });
    $("tier").addEventListener("change", function () { $("result").innerHTML = ""; $("lanes").innerHTML = ""; });
    $("run").addEventListener("click", run);
    $("clear").addEventListener("click", function () {
      totalCost = 0; totalMs = 0; runs = 0;
      $("cost").textContent = "0.0 units"; $("ms").textContent = "0 ms"; $("runs").textContent = "0";
    });
    showText();
  }

  /* ==================== 3. precision / recall ==================== */
  function buildPR(root) {
    /* deterministic pseudo-random so the picture is stable across reloads */
    var seed = 42;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    function gauss(mu, sd) {
      var u = Math.max(rnd(), 1e-9), v = Math.max(rnd(), 1e-9);
      return mu + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }
    var FINE = [], HALL = [];
    for (var i = 0; i < 240; i++) FINE.push(Math.min(0.999, Math.max(0.001, gauss(0.27, 0.13))));
    for (var j = 0; j < 60; j++)  HALL.push(Math.min(0.999, Math.max(0.001, gauss(0.74, 0.14))));

    root.innerHTML =
      '<div class="pr">' +
        '<div class="pr-chart" data-p="chart" role="img" ' +
          'aria-label="Two overlapping distributions of validator scores: fine outputs on the left, hallucinated outputs on the right"></div>' +
        '<label class="pr-slider">Decision threshold <b data-p="thr">0.60</b>' +
          '<input type="range" min="5" max="95" value="60" data-p="range" aria-label="Decision threshold">' +
        "</label>" +
        '<div class="pr-stats" data-p="stats"></div>' +
        '<div class="pr-say" data-p="say"></div>' +
      "</div>";

    var chart = root.querySelector('[data-p="chart"]');
    var stats = root.querySelector('[data-p="stats"]');
    var say = root.querySelector('[data-p="say"]');
    var range = root.querySelector('[data-p="range"]');
    var thrEl = root.querySelector('[data-p="thr"]');

    var BINS = 25;
    function bin(arr) {
      var b = new Array(BINS).fill(0);
      arr.forEach(function (v) { b[Math.min(BINS - 1, Math.floor(v * BINS))]++; });
      return b;
    }
    var bFine = bin(FINE), bHall = bin(HALL);
    var maxB = Math.max.apply(null, bFine.concat(bHall));

    function draw(t) {
      var h = "";
      for (var i = 0; i < BINS; i++) {
        var lo = i / BINS;
        var flagged = lo + 0.5 / BINS >= t;
        h += '<div class="pr-col' + (flagged ? " flagged" : "") + '">' +
          '<i class="hall" style="height:' + (bHall[i] / maxB * 100) + '%"></i>' +
          '<i class="fine" style="height:' + (bFine[i] / maxB * 100) + '%"></i>' +
          "</div>";
      }
      chart.innerHTML = h + '<div class="pr-line" style="left:' + (t * 100) + '%"></div>' +
        '<div class="pr-key"><span><i class="k fine"></i>fine output (240)</span>' +
        '<span><i class="k hall"></i>hallucination (60)</span>' +
        '<span class="pr-side l">passes</span><span class="pr-side r">flagged</span></div>';
    }

    function calc(t) {
      var tp = HALL.filter(function (v) { return v >= t; }).length;
      var fn = HALL.length - tp;
      var fp = FINE.filter(function (v) { return v >= t; }).length;
      var tn = FINE.length - fp;
      var prec = tp + fp ? tp / (tp + fp) : 1;
      var rec = tp + fn ? tp / (tp + fn) : 1;
      return { tp: tp, fn: fn, fp: fp, tn: tn, prec: prec, rec: rec };
    }

    function update() {
      var t = Number(range.value) / 100;
      thrEl.textContent = t.toFixed(2);
      draw(t);
      var c = calc(t);
      stats.innerHTML =
        '<div class="st"><span>Precision</span><b class="' + (c.prec >= 0.9 ? "good" : c.prec >= 0.7 ? "mid" : "bad") + '">' +
          (c.prec * 100).toFixed(1) + "%</b><em>of what it flags, how much is really wrong</em></div>" +
        '<div class="st"><span>Recall</span><b class="' + (c.rec >= 0.9 ? "good" : c.rec >= 0.7 ? "mid" : "bad") + '">' +
          (c.rec * 100).toFixed(1) + "%</b><em>of what is really wrong, how much it flags</em></div>" +
        '<div class="st"><span>False positives</span><b class="' + (c.fp > 20 ? "bad" : c.fp > 6 ? "mid" : "good") + '">' +
          c.fp + "</b><em>good outputs wrongly flagged — the annoyance budget</em></div>" +
        '<div class="st"><span>False negatives</span><b class="' + (c.fn > 20 ? "bad" : c.fn > 6 ? "mid" : "good") + '">' +
          c.fn + "</b><em>hallucinations that got through</em></div>";

      var msg;
      if (c.fp > 24) {
        msg = "<b>This is the configuration that gets a validator switched off.</b> " + c.fp +
              " perfectly good outputs are being flagged. Users learn within a day that the warnings mean nothing, " +
              "and then they ignore the real ones too. Recall is high and it bought you nothing.";
      } else if (c.fn > 24) {
        msg = "<b>Quiet and useless.</b> Only " + c.tp + " of " + (c.tp + c.fn) +
              " hallucinations are caught. Precision looks excellent because it barely flags anything — " +
              "which is exactly why precision alone is not a sufficient metric either.";
      } else if (c.prec >= 0.93 && c.rec >= 0.80) {
        msg = "<b>This is roughly where Bamboo sits — precision ~" + (c.prec * 100).toFixed(0) +
              "%, recall ~" + (c.rec * 100).toFixed(0) + "%.</b> " + c.fp + " false alarm" +
              (c.fp === 1 ? "" : "s") + " out of 240 good outputs is a rate users will tolerate, " +
              "and " + c.fn + " missed hallucinations is a cost the business can absorb. " +
              "Nudge the threshold either way and watch how fast one of those stops being true.";
      } else {
        msg = "<b>Workable, but not where you'd ship.</b> Precision " + (c.prec * 100).toFixed(0) +
              "%, recall " + (c.rec * 100).toFixed(0) + "% — roughly " + c.fp + " false alarms and " +
              c.fn + " misses. The two distributions overlap, so no threshold separates them cleanly; " +
              "you are choosing which error to make, not whether to make one. " +
              "That choice is a product decision, not a modelling one.";
      }
      say.innerHTML = msg;
    }

    range.addEventListener("input", update);
    update();
  }

  window.LMCos = { builder: buildBuilder, tiers: buildTiers, pr: buildPR, SAMPLES: SAMPLES };
})();
