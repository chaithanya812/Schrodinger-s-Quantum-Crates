/* ==========================================================================
   cards.js — flashcard deck + searchable list. State persists via LM.store.
   ========================================================================== */
(function () {
  "use strict";

  /* g = group: "concept" (the glossary) | "system" (your own architecture) */
  var DECK = [
    { id: "metacog", g: "concept", t: "Metacognition",
      d: "A system reasoning about its own knowledge — knowing what it knows and, more importantly, what it doesn't.",
      h: "Protofine's headline idea. G4 + G5 are a crude <em>external</em> version: the app reasons about the model's output because the model can't reliably reason about it itself." },
    { id: "calib", g: "concept", t: "Calibration",
      d: "Confidence should track accuracy. A model that says 90% should be right about 90% of the time. RLHF makes this systematically worse — it rewards sounding certain.",
      h: "\"A miscalibrated model is dangerous in a way an inaccurate one isn't.\" You can route around a model that's wrong 30% of the time <em>if it tells you which 30%</em>." },
    { id: "epi", g: "concept", t: "Epistemic vs aleatoric uncertainty",
      d: "Epistemic: the model doesn't know — reducible with more data or context. Aleatoric: the input is genuinely ambiguous — irreducible.",
      h: "A blurry invoice is aleatoric — no model will fix it, so escalate to a human. An unseen invoice <em>format</em> is epistemic — more training data fixes it. They need different handling and conflating them wastes effort." },
    { id: "abstain", g: "concept", t: "Selective prediction / abstention",
      d: "The ability to refuse to answer. You trade coverage for accuracy: answer less often, be right more often when you do.",
      h: "COS's \"Refusal\" behaviour, and the amber state in your own extraction PRD. <b>LedgerMind has no abstention primitive</b> — it always writes something. That's a real gap." },
    { id: "vgap", g: "concept", t: "Verifier–generator gap",
      d: "Checking an answer is often much cheaper than producing it. The asymmetry is what makes verification economically viable.",
      h: "The economic basis of your entire guardrail stack. Running <code>missingRefSheets</code> costs microseconds; generating the formula cost an API call." },
    { id: "selfcon", g: "concept", t: "Self-consistency",
      d: "Sample the model repeatedly and check whether the answers agree. Disagreement is a cheap uncertainty signal.",
      h: "The agent loop is a <em>sequential</em> variant: propose → execute → observe → correct. Instead of sampling in parallel and comparing, it samples once and compares against reality." },
    { id: "judge", g: "concept", t: "LLM-as-judge",
      d: "Using one model to score another's output. Known biases: position (favours the first option), verbosity (favours longer answers), self-preference (favours its own style).",
      h: "COS's T2 and T3 are this, done carefully. Your loop is the degenerate case — <b>the judge and the generator are the same model</b>, which is Honest Limit #1." },
    { id: "sement", g: "concept", t: "Semantic entropy",
      d: "Uncertainty measured over <em>meanings</em> rather than token strings — cluster samples by what they mean, then measure the spread.",
      h: "A real hallucination-detection method. It exists because \"5 lakh\" and \"500,000\" are the same answer, and naive token-level entropy would call that disagreement." },
    { id: "constr", g: "concept", t: "Constrained decoding",
      d: "Enforcing an output schema <em>during</em> token generation, so invalid output is impossible rather than merely unlikely.",
      h: "<code>_returns_tools</code> is the cheap version: you can't constrain someone else's API, so you validate at the response boundary and fail over. Weaker — you pay for the bad tokens — but it works across every provider." },
    { id: "ground", g: "concept", t: "Grounding",
      d: "Every claim traceable to a source the system can point at.",
      h: "Two directions in your app. Inputs: the column map grounds what the model believes about the sheet. Outputs: a live formula in the cell grounds the number — a CA can click it and see the working." },
    { id: "silent", g: "concept", t: "Silent failure",
      d: "Wrong output that raises no error, throws no exception, and looks exactly like correct output.",
      h: "<b>The entire reason this architecture exists.</b> If wrong formulas crashed, you'd need a try/catch, not a verification loop." },
    { id: "gvsv", g: "concept", t: "Guardrails vs verification",
      d: "Guardrails block whole categories of bad output. Verification checks whether <em>this specific answer</em> is right.",
      h: "Verification is much harder and it's what matters here. \"Never emit a formula with a hardcoded row number\" is a guardrail. \"Is 5,87,000 the correct total?\" is verification." },
    { id: "shadow", g: "concept", t: "Shadow deployment",
      d: "Run the new layer on live traffic, record what it would have done, but don't let it act. Measure first, enforce later.",
      h: "Straight from COS's own advice — monitor it on real traffic before enforcing. It's also the answer to \"how would you roll out a stricter verify without annoying users?\"" },
    { id: "cascade", g: "concept", t: "The cascade",
      d: "Cheap symbolic checks on 100% of traffic; expensive model-based checks only on the uncertain remainder.",
      h: "COS's central idea, and an economic argument before an engineering one. Same shape as your \"inverted cost curve\" — push work to the cheapest layer that can do it." },
    { id: "bamboo", g: "concept", t: "Bamboo / Lynx",
      d: "Bamboo is COS's fine-tuned specialist detector — 97.5% precision, 90% recall, ~3 s. Patronus AI's Lynx is the open-source public analogue, evaluated on HaluBench.",
      h: "Same play as your Fine-Tune Studio run (QLoRA, Qwen2.5-0.5B, 22% → 89%): a small model trained on one narrow job beats a giant generalist at that job." },
    { id: "halu", g: "concept", t: "HaluBench — say this precisely",
      d: "15k samples across several domains, <b>including finance</b>. It measures faithfulness to a <em>provided passage</em>: is this answer supported by this retrieved document?",
      h: "Do NOT say it doesn't cover finance. Say it measures a <b>different failure mode</b> — LedgerMind's error is arithmetically wrong against a dataset, not unfaithful to a passage." },
    { id: "precfirst", g: "concept", t: "Why precision is quoted first",
      d: "A verifier with poor precision floods users with false alarms, so they switch it off — and then effective recall is zero regardless of the model's score.",
      h: "Exactly why a blanket \"SUM=0 is wrong\" rule is banned in G4. Legitimate zeros exist, the rule would fire on correct work, and users would learn to click past it." },

    { id: "colmap", g: "system", t: "columnMap",
      d: "An explicit column-letter → header string (<code>I=Taxable Value | K=CGST | L=SGST</code>) built per sheet by <code>contextBuilder.ts:171</code>, and per read by <code>columnMapForRange</code> (<code>sheetBridge.ts:605</code>).",
      h: "G1. Stops the model counting positions in an array. CGST and SGST are one letter apart and a slip produces no error at all." },
    { id: "bound", g: "system", t: "boundWholeColumnRefs",
      d: "Rewrites <code>'Sales Register'!I:I</code> into <code>I2:I9</code> using <code>cleanDataEndRow</code>, which excludes trailing TOTAL and blank rows. <code>sheetBridge.ts:487</code>.",
      h: "G2. Only applies to <b>sheet-qualified</b> refs (<code>qualifiedOnly=true</code>) — an unqualified range may point at data being built on the still-empty target sheet. That's why the prompt insists on the sheet name." },
    { id: "issues", g: "system", t: "issues[]",
      d: "The array on <code>AgentBatchResult</code> (<code>sheetBridge.ts:649</code>) holding the three conservative-verify findings. Commented in the code as \"used for app-controlled 'done'\".",
      h: "G5. Non-empty <code>issues[]</code> means <code>finish</code> is refused. This one array is where \"the app decides when it's done\" actually lives." },
    { id: "verify3", g: "system", t: "The three checks",
      d: "1 — formula error values. 2 — a reference to a sheet that does not exist (<code>missingRefSheets</code>). 3 — a formula that computed to 0 or blank.",
      h: "That's the complete list. Deliberately shallow: every extra rule is a chance to flag correct work, and the zero case is <b>surfaced for the model to judge</b>, never auto-rejected." },
    { id: "transcript", g: "system", t: "The transcript",
      d: "The frontend-owned array of <code>{role:\"assistant\"}</code> / <code>{role:\"tool\"}</code> turns, re-sent every round. The backend is stateless; <code>ai.py:589</code> keeps only the last 20 turns.",
      h: "The model self-corrects because the app wrote the truth — including literal ⚠ warnings — into text it reads next turn. Not cleverness; plumbing." },
    { id: "rettools", g: "system", t: "_returns_tools",
      d: "<code>ai.py:460</code>. Passed as <code>validate=</code> to <code>llm_router.complete</code>. Requires a JSON object with a non-empty <code>tools</code> array, or the router advances to the next key, then provider.",
      h: "G7. A <code>break</code>, not a <code>continue</code> — a format failure isn't transient, so retrying the same model is waste. The single most common cause of \"I picked X and Gemma answered\"." },
    { id: "rounds", g: "system", t: "Round cap & budget",
      d: "<code>getAgentRounds()</code> — slider 3–20, default 10. <code>AGENT_BUDGET_MS = 180_000</code>. Both in <code>settings.ts</code>.",
      h: "A <b>safety ceiling, not a target</b>. A plain question is 1–2 rounds, a full dashboard 10–18. Plus a no-progress guard: one forced retry per distinct issue set." },
    { id: "twomodes", g: "system", t: "Agent vs Simple",
      d: "Agent (<code>runToolLoop</code>, default) — iterative, applies as it goes, undo with Ctrl+Z. Simple (<code>runSimpleChat</code>) — the original one-shot, proposes for Apply/Cancel.",
      h: "One model drives both (<code>selected</code>). The separate agent-model selector is dead code — <code>get_selected_agent</code>, <code>/select-agent</code>, <code>selectAgentModel</code> all have zero call sites." },
    { id: "gst2", g: "system", t: "GST 2.0 facts",
      d: "Rates since ~22-Sep-2025 are <b>5% / 18% / 40%</b> — no 12%, no 28%. A GSTIN is 15 characters; the state code is the first two.",
      h: "Reconciliation matching is case-insensitive and must ignore summary/total rows. GSTR-2B vs Purchase Register reconciliation is the hero feature." }
  ];

  function build(root, listRoot) {
    var state = window.LM.store.get("cards") || {};
    var queue = [];
    var cur = null;
    var flipped = false;

    function mastered() {
      var n = 0;
      DECK.forEach(function (c) { if (state[c.id] === "got") n++; });
      return n;
    }
    function rebuild() {
      queue = DECK.filter(function (c) { return state[c.id] !== "got"; }).map(function (c) { return c.id; });
      if (!queue.length) queue = [];
      cur = queue.length ? queue[0] : null;
      flipped = false;
    }

    root.innerHTML =
      '<div class="fc">' +
        '<div class="fc-bar">' +
          '<span class="fc-prog"><i data-c="bar"></i></span>' +
          '<span class="fc-count" data-c="count"></span>' +
          '<button type="button" class="sm ghost" data-c="reset">Reset deck</button>' +
        "</div>" +
        '<div class="fc-card" data-c="card" tabindex="0" role="button" ' +
          'aria-label="Flashcard — press Space or Enter to flip"></div>' +
        '<div class="fc-actions" data-c="actions"></div>' +
      "</div>";

    var $ = function (s) { return root.querySelector('[data-c="' + s + '"]'); };

    function paint() {
      var m = mastered();
      $("bar").style.width = (m / DECK.length * 100) + "%";
      $("count").textContent = m + " of " + DECK.length + " mastered";

      if (!cur) {
        $("card").innerHTML = '<div class="fc-done"><b>Deck complete.</b>' +
          "All " + DECK.length + " cards marked as known. Reset to run through them again — " +
          "spacing them out across the day beats one long session.</div>";
        $("card").removeAttribute("tabindex");
        $("actions").innerHTML = "";
        return;
      }
      $("card").setAttribute("tabindex", "0");
      var c = null;
      for (var i = 0; i < DECK.length; i++) if (DECK[i].id === cur) c = DECK[i];

      $("card").innerHTML = flipped
        ? '<div class="fc-side back">' +
            '<div class="fc-g ' + c.g + '">' + (c.g === "concept" ? "concept" : "your system") + "</div>" +
            '<div class="fc-t small-t">' + c.t + "</div>" +
            '<div class="fc-d">' + c.d + "</div>" +
            '<div class="fc-h"><b>Your hook</b>' + c.h + "</div>" +
          "</div>"
        : '<div class="fc-side front">' +
            '<div class="fc-g ' + c.g + '">' + (c.g === "concept" ? "concept" : "your system") + "</div>" +
            '<div class="fc-t">' + c.t + "</div>" +
            '<div class="fc-hint">click, or press <kbd>Space</kbd></div>' +
          "</div>";

      $("actions").innerHTML = flipped
        ? '<button type="button" data-c="again">↺ Again</button>' +
          '<button type="button" class="primary" data-c="got">✓ Got it</button>'
        : '<button type="button" class="primary" data-c="flip">Flip</button>';
    }

    function flip() { flipped = !flipped; paint(); }
    function answer(known) {
      state[cur] = known ? "got" : "again";
      window.LM.store.set("cards", state);
      if (known) {
        queue.shift();
      } else {
        queue.push(queue.shift());   // requeue at the end
      }
      cur = queue.length ? queue[0] : null;
      flipped = false;
      paint();
      renderList();
    }

    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-c]");
      var k = b && b.getAttribute("data-c");
      if (k === "flip" || (e.target.closest('[data-c="card"]') && cur)) flip();
      else if (k === "got") answer(true);
      else if (k === "again") answer(false);
      else if (k === "reset") {
        state = {}; window.LM.store.set("cards", state);
        rebuild(); paint(); renderList();
      }
    });
    $("card").addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (cur) flip(); }
    });
    document.addEventListener("keydown", function (e) {
      var tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === " " && cur) { e.preventDefault(); flip(); }
    });

    /* ---- searchable list ---- */
    function renderList(q) {
      q = (q || "").toLowerCase();
      var items = DECK.filter(function (c) {
        return !q || (c.t + " " + c.d + " " + c.h).toLowerCase().indexOf(q) > -1;
      });
      listRoot.querySelector('[data-l="body"]').innerHTML = items.length
        ? items.map(function (c) {
            return '<div class="gl-item' + (state[c.id] === "got" ? " got" : "") + '">' +
              '<div class="gl-t"><span class="fc-g ' + c.g + '">' +
                (c.g === "concept" ? "concept" : "system") + "</span>" + c.t +
                (state[c.id] === "got" ? '<span class="gl-ck">✓</span>' : "") + "</div>" +
              '<div class="gl-d">' + c.d + "</div>" +
              '<div class="gl-h">' + c.h + "</div></div>";
          }).join("")
        : '<p class="muted small">Nothing matches.</p>';
    }

    listRoot.innerHTML =
      '<input type="text" class="gl-filter" placeholder="Search all ' + DECK.length +
        ' cards…  (press /)" data-filter-input aria-label="Search concept cards">' +
      '<div data-l="body"></div>';
    listRoot.querySelector(".gl-filter").addEventListener("input", function () { renderList(this.value); });

    rebuild();
    paint();
    renderList();
  }

  window.LMCards = { build: build, DECK: DECK };
})();
