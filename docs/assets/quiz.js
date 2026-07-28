/* ==========================================================================
   quiz.js — 18 questions. Types: mc | file | fill | recall.
   Immediate feedback with the WHY. Score persisted. Retry-wrong-only.
   ========================================================================== */
(function () {
  "use strict";

  var Q = [
    {
      id: 1, type: "mc", sec: "loop", secName: "§3 The Agent Loop", link: "loop.html#termination",
      q: "The loop won't accept <code>finish</code> if <code>issues[]</code> is non-empty. Why is it the <em>app</em> that decides this, and not the model?",
      opts: [
        "Because the model's assessment of its own work is produced by the same process that produced the work — so if it's wrong about the formula, it's likely wrong about whether the formula is right.",
        "Because the model is not given enough context to judge its own output.",
        "Because letting the model terminate would use more API tokens.",
        "Because the backend is stateless and cannot track completion."
      ],
      a: 0,
      why: "The circularity is the point. An LLM judging its own output is sampling from the same distribution that generated the error. Making termination depend on an <b>external, executed</b> signal — what the cell actually computed — breaks that circle for the class of errors the checks cover. Note what this does <em>not</em> claim: it doesn't make the model correct, it makes 'done' mean something the model can't assert into existence."
    },
    {
      id: 2, type: "mc", sec: "guardrails", secName: "§4 Guardrails", link: "guardrails.html#g4",
      q: "A formula computes 0. Why is that <em>flagged as suspicious</em> rather than treated as an error — and why is a blanket \"SUM = 0 is wrong\" rule explicitly forbidden?",
      opts: [
        "Because zero is expensive to detect reliably and the check would slow the loop down.",
        "Because legitimate zeros exist — a GST rate slab with no invoices in the period genuinely totals zero — so a hard rule would fire on correct work, and a verifier that flags correct work gets ignored.",
        "Because Univer cannot distinguish a computed zero from an empty cell.",
        "Because the model is better at judging zeros than deterministic code is."
      ],
      a: 1,
      why: "This is a <b>precision</b> decision, and it's the same reasoning behind COS quoting 97.5% precision before 90% recall. False alarms are not a minor cost — they destroy the layer, because users learn to click past warnings and then miss the real ones. So the zero is surfaced to the model to judge in context rather than auto-rejected."
    },
    {
      id: 3, type: "mc", sec: "guardrails", secName: "§4 Guardrails", link: "guardrails.html#g2",
      q: "Why does range binding only apply to <strong>sheet-qualified</strong> whole-column refs?",
      opts: [
        "Because unqualified refs are rare enough that handling them isn't worth the code.",
        "Because the regex cannot reliably parse an unqualified range.",
        "Because an unqualified range may point at data the agent is currently building on the target sheet, which is still empty — clamping it against an empty sheet would destroy a correct formula.",
        "Because Univer resolves unqualified references before the app can intercept them."
      ],
      a: 2,
      why: "<code>applyActions</code> passes <code>qualifiedOnly = true</code>. If the agent is halfway through writing a Dashboard and references <code>B2:B12</code> on that same sheet, <code>cleanDataEndRow</code> would compute an end row from mostly-empty cells and wreck it. This is why the system prompt <em>insists</em> on the sheet name — the prompt rule and the binding rule are one decision, not two."
    },
    {
      id: 4, type: "file", sec: "guardrails", secName: "§4 Guardrails", link: "guardrails.html#g1",
      q: "Which file and function attaches the <code>columns: I=Taxable Value | K=CGST …</code> line to a read result?",
      opts: [
        "contextBuilder.ts — buildContext",
        "sheetBridge.ts — columnMapForRange",
        "ai.py — handle_agent_step",
        "AISidebar/index.tsx — runToolLoop"
      ],
      a: 1,
      why: "<code>columnMapForRange</code> (<code>sheetBridge.ts:605</code>) reads the header row for exactly the columns the read covered, and <code>executeAgentTools</code> prepends it at <code>:727</code>. The trap in this question is <code>contextBuilder.ts</code> — that builds the per-sheet <code>columnMap</code> in the overview, which is a <em>different</em> instance of the same idea. Both exist, and G1 is both."
    },
    {
      id: 5, type: "file", sec: "loop", secName: "§3 The Agent Loop", link: "loop.html#termination",
      q: "Which file contains the decision to refuse a <code>finish</code> and force another round?",
      opts: [
        "backend/routers/ai.py",
        "frontend/src/services/sheetBridge.ts",
        "frontend/src/components/AISidebar/index.tsx",
        "backend/services/llm_router.py"
      ],
      a: 2,
      why: "<code>runToolLoop</code> at <code>index.tsx:641-662</code>. Worth holding both halves: <code>sheetBridge.ts</code> <em>computes</em> <code>issues[]</code>, and <code>index.tsx</code> <em>acts</em> on it. The backend has no idea the loop exists — it's stateless and answers one round at a time."
    },
    {
      id: 6, type: "fill", sec: "loop", secName: "§3 The Agent Loop", link: "loop.html#termination",
      q: "Name the array whose emptiness decides whether <code>finish</code> is granted.",
      accept: ["issues"],
      display: "issues[]",
      why: "<code>issues: string[]</code> on <code>AgentBatchResult</code> (<code>sheetBridge.ts:649</code>), commented in the code as \"used for app-controlled 'done'\". If you remember one identifier from the whole codebase, this is a good candidate."
    },
    {
      id: 7, type: "fill", sec: "guardrails", secName: "§4 Guardrails", link: "guardrails.html#g2",
      q: "Name the function that rewrites <code>=SUM('Sales Register'!I:I)</code> into <code>=SUM('Sales Register'!I2:I9)</code>.",
      accept: ["boundwholecolumnrefs", "boundwholecolumn"],
      display: "boundWholeColumnRefs",
      why: "<code>sheetBridge.ts:487</code>, using <code>cleanDataEndRow</code> (<code>:431</code>) to find the last real row while excluding a trailing TOTAL row. It also does a second pass that clamps explicit over-reaching ranges inside aggregates — the \"exactly 2×\" fix."
    },
    {
      id: 8, type: "mc", sec: "guardrails", secName: "§4 Guardrails", link: "guardrails.html#g7",
      q: "When <code>_returns_tools</code> rejects a response, the router does <code>break</code> rather than <code>continue</code>. Why does that distinction matter?",
      opts: [
        "Because breaking releases the HTTP connection sooner.",
        "Because a format failure isn't transient — the same model given the same prompt will fail the same way, so retrying it is pure waste. Move to the next key or provider immediately.",
        "Because continue would skip the token accounting.",
        "Because the validate callback can only run once per model."
      ],
      a: 1,
      why: "Contrast it with the transient path: a 429 or 503 <em>does</em> get retried, with 1.5 s doubling backoff, because the same call might succeed a moment later. A model that can't produce the JSON tool format won't learn to. The tokens were already spent and recorded before the gate ran — that cost is unavoidable, but the <em>second</em> wasted call is avoidable."
    },
    {
      id: 9, type: "mc", sec: "guardrails", secName: "§4 Guardrails", link: "guardrails.html#g3",
      q: "The read-back returns <em>computed display values</em> rather than the formula strings. Why does that choice carry so much weight?",
      opts: [
        "Display values serialise to fewer tokens than formulas.",
        "Formulas cannot be read back from Univer once written.",
        "Because a formula string only tells the model what it intended; the computed value tells it what actually happened — which is the only thing it can meaningfully correct against.",
        "Because the model is not permitted to see its own previous formulas."
      ],
      a: 2,
      why: "Echoing the formula back would be a perfect, useless mirror: the model already knows what it wrote. <code>wrote Summary!B2 → [[587000]]</code> is information — the model can compare it against the column stats it was given in the overview and notice it's double. This is the entire difference between an agent and a code generator."
    },
    {
      id: 10, type: "file", sec: "bugs", secName: "§7 The Bugs", link: "bugs.html",
      q: "A formula references <code>'Sales Regsiter'!K:K</code> (transposed) and returns 0, not <code>#REF!</code>. What catches it?",
      opts: [
        "verifyWrites — it scans for error values",
        "missingRefSheets — it extracts Name! prefixes and asks the workbook whether each resolves",
        "cleanDataEndRow — it detects the invalid sheet while bounding the range",
        "_returns_tools — it validates the formula before it is applied"
      ],
      a: 1,
      why: "<code>missingRefSheets</code> (<code>sheetBridge.ts:654</code>). The distractor matters: <code>verifyWrites</code> only looks for <code>#VALUE!</code>-style error strings, and this failure produces <b>no error string at all</b> — it produces <code>0</code>. That's exactly why a separate check had to exist."
    },
    {
      id: 11, type: "mc", sec: "cos", secName: "§9 How COS Works", link: "cos.html#contract",
      q: "What does the <code>POST /api/v2/validate</code> request body actually carry?",
      opts: [
        "text, context, tier, and an optional source dataset",
        "text, context, and tier — text is required, context is the original prompt, both are strings",
        "prompt and system_prompt",
        "text and a set of custom rule IDs to evaluate against"
      ],
      a: 1,
      why: "Two strings and a mode. This is the single most important structural fact for §11 — the interface has a field for the output and a field for the prompt, and nothing for the data a numeric claim would need to be checked against. (Option 3 is <code>/shield</code>, the input-side endpoint.)"
    },
    {
      id: 12, type: "mc", sec: "cos", secName: "§9 How COS Works", link: "cos.html#pr",
      q: "Bamboo is quoted as 97.5% precision / 90% recall, in that order. Why is precision named first?",
      opts: [
        "Precision is the harder metric to optimise, so it signals more capability.",
        "Because a validator with poor precision floods users with false alarms, gets switched off, and then its effective recall is zero regardless of the score — being annoying removes the layer entirely.",
        "Because recall is unmeasurable without a labelled corpus.",
        "Because precision determines the tier routing threshold."
      ],
      a: 1,
      why: "Missing some real hallucinations is survivable. Crying wolf is not, because the failure mode is <em>the layer being disabled</em>, which costs you 100% of the recall you had. You made the identical trade in G4 by refusing a blanket zero rule."
    },
    {
      id: 13, type: "mc", sec: "cos", secName: "§9 How COS Works", link: "cos.html#pr",
      q: "Which statement about HaluBench is accurate?",
      opts: [
        "It doesn't cover finance, which is why it's a poor fit for accounting work.",
        "It's a spreadsheet-formula benchmark used to evaluate execution-grounded validators.",
        "It includes a finance domain, but measures faithfulness to a provided passage — a different failure mode from a claim being arithmetically wrong against a dataset.",
        "It measures calibration error rather than hallucination detection."
      ],
      a: 2,
      why: "Getting this wrong in the room would be costly, because it's checkable and it sounds like a dismissal. 15k samples across several domains including finance; the question it asks is <em>is this answer supported by this retrieved document?</em> Say \"different failure mode\", never \"doesn't cover finance\"."
    },
    {
      id: 14, type: "mc", sec: "cos", secName: "§9 How COS Works", link: "cos.html#tiers",
      q: "What is the cascade fundamentally an argument about?",
      opts: [
        "Latency — running tiers in parallel reduces total wall-clock time.",
        "Economics — a free ~1 ms symbolic pass runs on 100% of traffic, and you only pay for a model call on the uncertain remainder.",
        "Accuracy — combining four tiers produces a better score than any single tier.",
        "Redundancy — if one tier is unavailable another can serve the request."
      ],
      a: 1,
      why: "Validate everything with the expensive tier and validation costs more than generation, so nobody deploys it. Validate everything with the cheap tier and you miss the hard cases. The cascade resolves that, and it's the same shape as your own inverted-cost-curve argument: push work down to the cheapest layer that can do it."
    },
    {
      id: 15, type: "fill", sec: "cos", secName: "§9 How COS Works", link: "cos.html#endpoints",
      q: "Name the one COS endpoint that operates on the <em>input</em> side rather than the output side.",
      accept: ["shield", "/shield", "prompt integrity shield", "api/v2/shield"],
      display: "/api/v2/shield",
      why: "The Prompt Integrity Shield — injection, jailbreaks, manipulation. Everything else (<code>/validate</code>, <code>/validate/stream</code>, <code>/compliance/scan</code>, <code>/cycle</code>) inspects output. It's a different threat model: adversary rather than accident."
    },
    {
      id: 16, type: "mc", sec: "limits", secName: "§8 Honest Limits", link: "limits.html",
      q: "Your verifier isn't independent of your generator. Which class of error is that structurally blind to?",
      opts: [
        "Errors uncorrelated with generation — typos, transpositions, slips.",
        "Errors correlated with generation — where the same wrong belief drives both writing the formula and judging the result.",
        "Errors in cross-sheet references specifically.",
        "Errors that occur after the round cap is reached."
      ],
      a: 1,
      why: "Backwards is the trap here. <b>Uncorrelated</b> errors are the ones self-review handles well — the model believed the right thing and typed the wrong thing, so a fresh look catches it. When the model believes CGST is column L, it writes that formula <em>and</em> confirms the result, because the same belief drives both. Note the implication: the stack defends against correlated errors by <em>prevention</em> (G1), because detection isn't available."
    },
    {
      id: 17, type: "recall", sec: "gap", secName: "§11 The Gap", link: "gap.html#argument",
      q: "Free recall — say it out loud, then type the short version. Why is <code>=SUM('Sales Register'!K:K)</code> invisible to a text-in / judgement-out validator, when the answer needed column I?",
      model:
        "<p>Because the error isn't in the text. The string is well-formed, cites nothing false, hedges nothing, and contains no fabricated statistic or suspicious URL — so T1's symbolic rules find nothing and a fact-checking tier finds nothing, and both are <b>correct</b> to pass it.</p>" +
        "<p>It's only wrong <em>relative to a spreadsheet</em>: the column map says I is Taxable Value and K is CGST, and the question asked for taxable value. The request body carries <code>text</code> and <code>context</code> — two strings — and has no field for the data. So the information needed to detect the error is not present in the input, which means no validator with that interface can catch it, however good the model behind it is.</p>" +
        "<p>The only way to catch it is to execute the claim against the data — which LedgerMind can do because it happens to sit inside the runtime, not because it's smarter.</p>",
      check: ["text", "data", "column", "execut"]
    },
    {
      id: 18, type: "recall", sec: "limits", secName: "§8 Honest Limits", link: "limits.html",
      q: "Free recall — how would you actually make the verifier independent of the generator? Give a concrete plan, not a principle.",
      model:
        "<p>Two credible options, and I'd take the first.</p>" +
        "<p><b>A second, deterministic computation path.</b> The context builder already computes per-column stats — sums, counts, min/max — over every row, in code, with no model involved. When the agent writes a total, compare the cell's computed value against that independently-derived figure and flag a mismatch beyond a tolerance. That's genuinely independent (it's arithmetic, not judgement), it's cheap, it runs locally, and the data is already in memory. It also turns Honest Limit #2 — the verify can't catch a plausible non-zero wrong number — into something it <em>can</em> catch.</p>" +
        "<p><b>A different model as the judge.</b> Decorrelates the failure modes, which is the textbook answer, and the router already supports multiple providers so the plumbing exists. But it costs a second API call per verification, it's still judgement rather than evidence, and it breaks the local-first constraint if the second model is remote.</p>" +
        "<p>And the honest prerequisite for either: there's currently no accuracy metric, so I couldn't prove an improvement. The regression harness comes first.</p>",
      check: ["independent", "pandas", "stat", "second", "different model", "recompute", "column"]
    }
  ];

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function build(root) {
    var saved = window.LM.store.get("quiz");
    var answers = {};      // id -> {correct, given}
    var order = Q.map(function (q) { return q.id; });
    var mode = "all";

    root.innerHTML =
      '<div class="qz-top">' +
        '<div class="qz-prog"><i data-q="bar"></i></div>' +
        '<span class="qz-c" data-q="count"></span>' +
        '<button type="button" class="sm ghost" data-q="reset">Reset</button>' +
      "</div>" +
      '<div data-q="list"></div>' +
      '<div data-q="score"></div>';

    var listEl = root.querySelector('[data-q="list"]');
    var scoreEl = root.querySelector('[data-q="score"]');

    function byId(id) { for (var i = 0; i < Q.length; i++) if (Q[i].id === id) return Q[i]; }

    function render() {
      listEl.innerHTML = order.map(function (id, idx) {
        var q = byId(id);
        var body;
        if (q.type === "mc" || q.type === "file") {
          body = '<div class="qz-opts">' + q.opts.map(function (o, i) {
            return '<button type="button" class="qz-opt" data-qid="' + q.id + '" data-oi="' + i + '">' +
              '<span class="qz-k">' + "ABCD".charAt(i) + "</span><span>" + o + "</span></button>";
          }).join("") + "</div>";
        } else if (q.type === "fill") {
          body = '<div class="qz-fill">' +
            '<input type="text" data-qfill="' + q.id + '" placeholder="type your answer…" ' +
              'autocomplete="off" spellcheck="false" aria-label="Your answer">' +
            '<button type="button" data-qsub="' + q.id + '">Check</button></div>';
        } else {
          body = '<div class="qz-recall">' +
            '<textarea data-qfill="' + q.id + '" rows="5" placeholder="Say it out loud first. Then type the short version — you are marking this yourself." aria-label="Your answer"></textarea>' +
            '<button type="button" data-qsub="' + q.id + '">Show the model answer</button></div>';
        }
        return '<div class="qz-q" id="q' + q.id + '" data-qi="' + q.id + '">' +
          '<div class="qz-h"><span class="qz-n">' + (idx + 1) + "</span>" +
            '<span class="qz-sec">' + q.secName + "</span>" +
            '<span class="qz-type">' + ({ mc: "multiple choice", file: "which file?",
              fill: "fill in the concept", recall: "free recall" })[q.type] + "</span></div>" +
          '<div class="qz-text">' + q.q + "</div>" + body +
          '<div class="qz-fb" data-qfb="' + q.id + '"></div>' +
          "</div>";
      }).join("");
      paintBar();
    }

    function paintBar() {
      var done = Object.keys(answers).length;
      root.querySelector('[data-q="bar"]').style.width = (done / order.length * 100) + "%";
      root.querySelector('[data-q="count"]').textContent = done + " / " + order.length + " answered";
      if (done === order.length) showScore();
    }

    function feedback(q, correct, extra) {
      var el = listEl.querySelector('[data-qfb="' + q.id + '"]');
      el.className = "qz-fb open " + (q.type === "recall" ? "recall" : correct ? "right" : "wrong");
      el.innerHTML =
        (q.type === "recall"
          ? '<div class="fb-h">Model answer — compare, don\'t match</div>' + q.model +
            '<div class="fb-self">Mark yourself: <button type="button" data-qself="' + q.id +
            '" data-v="1">I had that</button> <button type="button" data-qself="' + q.id +
            '" data-v="0">I didn\'t</button></div>'
          : '<div class="fb-h">' + (correct ? "✓ Correct" : "✗ Not quite") + "</div>" +
            (extra || "") + q.why +
            (correct ? "" : ' <a href="' + q.link + '">Go to ' + q.secName + " →</a>"));
    }

    /* delegated on root, not listEl — Reset lives in .qz-top and Retry in the score block,
       both of which are siblings of the question list. */
    root.addEventListener("click", function (e) {
      var opt = e.target.closest(".qz-opt");
      if (opt) {
        var id = Number(opt.getAttribute("data-qid"));
        if (answers[id]) return;
        var q = byId(id), oi = Number(opt.getAttribute("data-oi"));
        var correct = oi === q.a;
        answers[id] = { correct: correct, given: oi };
        var opts = listEl.querySelectorAll('.qz-opt[data-qid="' + id + '"]');
        for (var i = 0; i < opts.length; i++) {
          opts[i].disabled = true;
          if (i === q.a) opts[i].classList.add("is-right");
          else if (i === oi) opts[i].classList.add("is-wrong");
        }
        feedback(q, correct);
        paintBar();
        return;
      }

      var sub = e.target.closest("[data-qsub]");
      if (sub) {
        var qid = Number(sub.getAttribute("data-qsub"));
        if (answers[qid]) return;
        var qq = byId(qid);
        var input = listEl.querySelector('[data-qfill="' + qid + '"]');
        if (qq.type === "fill") {
          var v = norm(input.value);
          var ok = !!v && qq.accept.some(function (a) { return v.indexOf(norm(a)) > -1 || norm(a).indexOf(v) > -1 && v.length >= 4; });
          answers[qid] = { correct: ok, given: input.value };
          input.disabled = true; sub.disabled = true;
          input.classList.add(ok ? "is-right" : "is-wrong");
          feedback(qq, ok, ok ? "" : "<b>The answer is <code>" + qq.display + "</code>.</b> ");
        } else {
          input.disabled = true; sub.disabled = true;
          feedback(qq, null);
        }
        paintBar();
        return;
      }

      var self = e.target.closest("[data-qself]");
      if (self) {
        var sid = Number(self.getAttribute("data-qself"));
        answers[sid] = { correct: self.getAttribute("data-v") === "1", given: "self-marked" };
        var wrap = self.closest(".fb-self");
        wrap.innerHTML = answers[sid].correct
          ? '<span style="color:var(--ok)">✓ Marked as known.</span>'
          : '<span style="color:var(--warn)">Marked for retry. Re-read <a href="' +
            byId(sid).link + '">' + byId(sid).secName + "</a> and come back.</span>";
        paintBar();
      }

      if (e.target.closest('[data-q="reset"]')) {
        answers = {}; mode = "all"; order = Q.map(function (q) { return q.id; });
        scoreEl.innerHTML = "";
        window.LM.store.set("quiz", null);
        render();
      }
      if (e.target.closest("[data-q-retry]")) {
        var wrong = order.filter(function (id) { return answers[id] && !answers[id].correct; });
        if (!wrong.length) return;
        order = wrong; answers = {}; mode = "retry";
        scoreEl.innerHTML = "";
        render();
        listEl.scrollIntoView({ block: "start" });
      }
    });

    listEl.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      var inp = e.target.closest("input[data-qfill]");
      if (!inp) return;
      e.preventDefault();
      var id = inp.getAttribute("data-qfill");
      var b = listEl.querySelector('[data-qsub="' + id + '"]');
      if (b && !b.disabled) b.click();
    });

    function showScore() {
      var right = 0, bySec = {};
      order.forEach(function (id) {
        var q = byId(id), a = answers[id];
        if (!bySec[q.sec]) bySec[q.sec] = { name: q.secName, link: q.link, r: 0, t: 0 };
        bySec[q.sec].t++;
        if (a && a.correct) { right++; bySec[q.sec].r++; }
      });
      var pct = Math.round(right / order.length * 100);
      var wrong = order.filter(function (id) { return answers[id] && !answers[id].correct; });

      window.LM.store.set("quiz", { score: right, total: order.length, pct: pct, at: Date.now() });

      scoreEl.innerHTML =
        '<div class="qz-score">' +
          '<div class="qz-big"><b>' + right + " / " + order.length + "</b><span>" + pct + "%</span></div>" +
          '<div class="qz-msg">' +
            (pct >= 88 ? "You can defend this codebase. Spend the remaining time on §11 out loud, not on more questions."
             : pct >= 65 ? "Solid. Retry the ones you missed, then re-read the sections they came from — the gaps are usually clustered."
             : "Go back through §3, §4 and §8 with the simulators. Reading them again won't help as much as running them will.") +
          "</div>" +
          '<div class="qz-brk">' +
            Object.keys(bySec).map(function (k) {
              var s = bySec[k];
              var p = s.r / s.t;
              return '<a class="qz-bar" href="' + s.link + '">' +
                "<span>" + s.name + "</span>" +
                '<i class="' + (p === 1 ? "full" : p >= 0.5 ? "part" : "low") + '" style="width:' + (p * 100) + '%"></i>' +
                "<b>" + s.r + "/" + s.t + "</b></a>";
            }).join("") +
          "</div>" +
          (wrong.length
            ? '<button type="button" class="primary" data-q-retry>Retry the ' + wrong.length +
              " I got wrong</button>"
            : '<p class="mb0" style="color:var(--ok)">Nothing to retry.</p>') +
        "</div>";
      scoreEl.scrollIntoView({ block: "nearest" });
    }

    render();
    if (saved && saved.total) {
      scoreEl.insertAdjacentHTML("afterbegin",
        '<p class="qz-prev">Last attempt: <b>' + saved.score + "/" + saved.total +
        "</b> (" + saved.pct + "%) — " + new Date(saved.at).toLocaleString() + "</p>");
    }
  }

  window.LMQuiz = { build: build, Q: Q };
})();
