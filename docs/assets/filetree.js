/* ==========================================================================
   filetree.js — interactive map of the real repo.
   Line counts are actual (wc -l at the time of writing).
   ========================================================================== */
(function () {
  "use strict";

  /* f: name, lines, job, guards[], fns[], note */
  var TREE = [
    { d: "backend/", open: true, children: [
      { f: "main.py", lines: 40, job: "Mounts /api/ai, /api/workbooks, /api/usage, /api/providers. CORS locked to localhost.",
        fns: ["app (FastAPI)"], note: "Runs under uvicorn with NO --reload — a Python edit needs a restart." },
      { d: "routers/", open: true, children: [
        { f: "ai.py", lines: 952, star: true, guards: ["G7"],
          job: "Every LLM route, and both system prompts. The largest file in the backend.",
          fns: ["PROMPT_SYSTEM :31", "AGENT_SYSTEM :134", "extract_json :403", "_returns_json :438",
                "_returns_tools :460", "handle_prompt :501", "handle_agent_step :569", "handle_analyze :663",
                "handle_extract :688", "handle_forecast :745"],
          note: "The LLM routes are sync `def` on purpose — llm_router does blocking I/O, so an async route would freeze uvicorn's event loop for every other request." },
        { f: "extract.py", lines: 263, job: "Invoice / document extraction endpoints (vision pipeline).", fns: [] },
        { f: "providers.py", lines: 152, job: "Provider + key CRUD, model selection, Test-connection.",
          fns: ["/select-agent :69 (DEAD)"], note: "/select-agent has zero call sites — see §2." },
        { f: "workbooks.py", lines: 160, job: "One JSON file per workbook on disk = Univer snapshot + chat messages.", fns: [] },
        { f: "training.py", lines: 81, job: "Dataset export endpoints for the distillation roadmap.", fns: [] },
        { f: "logs.py", lines: 36, job: "Serves the in-memory logbook to the Logs page.", fns: [] },
        { f: "usage.py", lines: 16, job: "Token/cost usage endpoints.", fns: [] }
      ]},
      { d: "services/", open: true, children: [
        { f: "llm_router.py", lines: 449, star: true, guards: ["G7", "G8"],
          job: "One complete() call in front of every provider. Key rotation, cross-provider failover, the validate gate, transient retry with backoff, token accounting.",
          fns: ["complete :328", "_build_attempts :296", "_dispatch :257", "_call_openrouter :108",
                "_call_groq :164", "_call_google :218"],
          note: "MAX_ATTEMPTS = 6, TRANSIENT_RETRIES = 1, TIMEOUT = 60s. A validate() failure breaks to the next model without retrying — it isn't transient." },
        { f: "api_config.py", lines: 366, job: "Providers, keys, and the selected models. Reads .env then data/api_config.json.",
          fns: ["get_selected :?", "get_selected_extract :?", "get_selected_agent :214 (DEAD)"] },
        { f: "chat_capture.py", lines: 166, job: "Records prompt + context + response for the future fine-tuning dataset.", fns: [] },
        { f: "gemini_service.py", lines: 118, job: "Google API calls + strip_json_fences.", fns: [] },
        { f: "logbook.py", lines: 111, job: "In-memory structured log the Logs page reads. G8's output lands here.", guards: ["G8"], fns: [] },
        { f: "usage_tracker.py", lines: 111, job: "Per-call token and cost recording, by model / provider / key.", fns: [] }
      ]},
      { d: "tests/", children: [
        { f: "test_gateway_routing.py", lines: 40, job: "Unit test over router attempt-planning.", fns: [] },
        { f: "test_layout.py", lines: 70, job: "Unit test over extraction layout.", fns: [],
          note: "These two are the only automated tests in the repo. Neither is an agent-accuracy eval." }
      ]}
    ]},

    { d: "frontend/src/", open: true, children: [
      { f: "App.tsx", lines: 71, job: "The 3-pane shell: ChatRail | (TopBar / UniverWorkbook | AISidebar), plus the Analytics and Charts overlays.", fns: [] },
      { d: "components/", open: true, children: [
        { f: "AISidebar/index.tsx", lines: 1206, star: true, guards: ["G5", "G8"],
          job: "The chat, and the agent loop itself. Owns the round loop, the transcript, the step chips, and termination.",
          fns: ["runToolLoop :537", "runSimpleChat :686", "handleSend :701", "chipForTool", "applyChange"],
          note: "Line 552's log call doubles as a 'is the new bundle live?' probe — if you don't see it on the Logs page, Vite is serving a stale build." },
        { f: "UniverWorkbook.tsx", lines: 294, job: "Boots Univer, loads/saves the workbook to disk + a localStorage mirror, autosaves on edit.", fns: [] },
        { f: "ProviderKeys.tsx", lines: 374, job: "Models & Keys admin: key management, the chat/extract model tabs, ChatModeCard, the rounds slider.", fns: [] },
        { f: "ChatRail.tsx", lines: 225, job: "Left rail of saved chats. One chat = one workbook.", fns: [] },
        { f: "AnalyticsPanel.tsx", lines: 186, job: "Token / cost analytics by model and provider.", fns: [] },
        { f: "LogsPanel.tsx", lines: 176, job: "The Logs page. Where `Round N [provider/model]` shows up.", guards: ["G8"], fns: [] },
        { f: "TopBar.tsx", lines: 134, job: "Workbook title, Charts / Save / Import / Export.", fns: [] },
        { f: "ChartsPanel.tsx", lines: 43, job: "Renders ECharts configs saved on chat messages.", fns: [] }
      ]},
      { d: "services/", open: true, children: [
        { f: "sheetBridge.ts", lines: 958, star: true, guards: ["G1", "G2", "G3", "G4", "G5", "G6"],
          job: "THE bridge between the model and the spreadsheet. Six of the eight guardrails live in this one file.",
          fns: ["applyActions :98", "verifyWrites :312", "cleanDataEndRow :431", "boundWholeColumnRefs :487",
                "readRange :557", "columnMapForRange :605", "missingRefSheets :654", "toolToAction :674",
                "executeAgentTools :696", "resolveAnswers :807", "writeResultTable :916"],
          note: "If you can only talk about one file, talk about this one." },
        { f: "aiService.ts", lines: 95, job: "Typed wrappers over /api/ai/*.", fns: ["sendPrompt", "agentStep", "analyzeSelection"] },
        { f: "settings.ts", lines: 100, job: "Frontend-only settings in localStorage. No backend, no restart.",
          fns: ["getAgentRounds :18", "getAgentBudgetMs :39", "getChatMode :54", "getThinkingMode :84"],
          note: "AGENT_BUDGET_MS = 180_000. Rounds: min 3, max 20, default 10." },
        { f: "fileService.ts", lines: 265, job: "xlsx/csv import and export via SheetJS.", fns: [],
          note: "Export drops cell styles — a known limit." },
        { f: "workbookService.ts", lines: 131, job: "/api/workbooks/* save, list, load, delete, rename.", fns: [] },
        { f: "providerService.ts", lines: 75, job: "/api/providers/* wrappers.", fns: ["selectAgentModel :63 (DEAD)"] },
        { f: "logService.ts", lines: 40, job: "logEvent() — pushes to the Logs page.", guards: ["G8"], fns: [] }
      ]},
      { d: "utils/", open: true, children: [
        { f: "contextBuilder.ts", lines: 287, star: true, guards: ["G1"],
          job: "Turns a live workbook into the JSON overview the model sees. Per-column stats over ALL rows, a row sample, and the columnMap.",
          fns: ["buildContext :199", "buildSelectionContext :238", "profileSheet :107", "profileColumn :61"],
          note: "Excludes aggregate-formula cells and everything past the first blank row — this is what stopped AI-written totals being counted as data and doubling every figure." }
      ]},
      { d: "stores/", children: [
        { f: "sidebarStore.ts", lines: 60, job: "Chat messages + the Step[] chips.", fns: [] },
        { f: "workbookStore.ts", lines: 43, job: "Current workbook name, list, and which view is showing.", fns: [] },
        { f: "sheetStore.ts", lines: 11, job: "Holds the univerAPI handle. Eleven lines, and everything depends on it.", fns: [] }
      ]},
      { d: "screens/", children: [
        { f: "ExtractScreen.tsx", lines: 330, job: "Document extraction UI.", fns: [] },
        { f: "TrainingScreen.tsx", lines: 230, job: "Dataset stats + export for the distillation roadmap.", fns: [] }
      ]}
    ]},

    { d: "docs/", children: [
      { f: "AGENT_HANDOFF.md", lines: 99, star: true,
        job: "The map. Written to survive a context reset: how the agent works, the guardrails not to regress, the traps.",
        fns: [], note: "Read this first if you ever come back to this codebase cold." },
      { f: "DATA_ENTRY_PIPELINE_PRD.md", lines: 900, job: "The extraction pipeline PRD, including the deterministic validation-rule library (V-INV-*, V-BANK-*, V-GSTIN…).", fns: [] },
      { f: "FUTURE_DIRECTIONS.md", lines: 139, job: "Pivots + the distillation blueprint, cross-referenced against rLLM-FinQA.", fns: [],
        note: "Cites `AISidebar.runAgentLoop` — the real name is runToolLoop. Doc drift." },
      { f: "CA_FIRM_RESEARCH.md", lines: 400, job: "Domain research: what CA firms actually do in Excel; GST/TDS facts.", fns: [] },
      { f: "TEST_PLAN.md", lines: 600, job: "Manual feature tests.", fns: [] },
      { f: "EVAL_FIXTURES.md", lines: 150, job: "Fixture definitions for evaluation.", fns: [] }
    ]},

    { d: "(repo root)", children: [
      { f: "ARCHITECTURE.md", lines: 71, job: "Core-files tour + the don't-regress list.", fns: [] },
      { f: "EXPLANATION.md", lines: 250, job: "Long-form how-it-works, including the distillation strategy.", fns: [],
        note: "§5.4 still says the AI proposes changes by default. Stale — Agent mode applies as it goes." },
      { f: "LEDGERMIND_DECK.md", lines: 159, job: "The pitch deck: the inverted cost curve, local-first as a sales unlock, the distillation moat.", fns: [] },
      { f: "START.bat / STOP.bat", lines: 40, job: "Launch/kill both processes. START kills whatever holds the ports first.", fns: [] }
    ]},

    { d: "llm-gateway/", children: [
      { f: "core.py", lines: 500, job: "A standalone, portable copy of the multi-provider router with its own dashboard on :8099.", fns: [],
        note: "Separate from backend/services/llm_router.py — a drop-in folder, not an import." }
    ]},

    { d: "testing/excel/", children: [
      { f: "GST_Complete_Workbook.xlsx", lines: 0, job: "The main test fixture. WEBSITE_TEST_PLAN.md holds the correct expected answers computed from it with pandas.", fns: [] },
      { f: "Test_Messy_Data.xlsx", lines: 0, job: "Deliberately dirty data — this is where value-stored-as-text lives.", fns: [] }
    ]}
  ];

  var GCOLOR = { G1: "#4f8ef7", G2: "#3fb950", G3: "#f0a742", G4: "#f85149",
                 G5: "#c98bdf", G6: "#63c5b0", G7: "#e2a76f", G8: "#9aa1ad" };

  function build(root) {
    root.innerHTML =
      '<div class="ft">' +
        '<div class="ft-side">' +
          '<input type="text" class="ft-filter" placeholder="Filter files…  (press /)" ' +
            'data-filter-input aria-label="Filter files">' +
          '<div class="ft-tree" data-r="tree" role="tree"></div>' +
        "</div>" +
        '<div class="ft-detail" data-r="detail" role="region" aria-live="polite"></div>' +
      "</div>";

    var treeEl = root.querySelector('[data-r="tree"]');
    var detEl = root.querySelector('[data-r="detail"]');
    var filterEl = root.querySelector(".ft-filter");
    var flat = [];
    var openDirs = {};

    (function collect(nodes, path) {
      nodes.forEach(function (n) {
        if (n.d) {
          if (n.open) openDirs[path + n.d] = true;
          collect(n.children, path + n.d);
        } else {
          n._path = path + n.f;
          flat.push(n);
        }
      });
    })(TREE, "");

    function matches(n, q) {
      if (!q) return true;
      q = q.toLowerCase();
      return (n._path || "").toLowerCase().indexOf(q) > -1 ||
             (n.job || "").toLowerCase().indexOf(q) > -1 ||
             (n.guards || []).join(" ").toLowerCase().indexOf(q) > -1 ||
             (n.fns || []).join(" ").toLowerCase().indexOf(q) > -1;
    }

    function dots(n) {
      return (n.guards || []).map(function (g) {
        return '<span class="gdot" style="background:' + GCOLOR[g] + '" title="' + g + '"></span>';
      }).join("");
    }

    function renderTree(q) {
      var html = "";
      (function walk(nodes, path, depth) {
        nodes.forEach(function (n) {
          if (n.d) {
            var full = path + n.d;
            var kids = [];
            (function gather(ns) {
              ns.forEach(function (x) { if (x.d) gather(x.children); else kids.push(x); });
            })(n.children);
            var visible = kids.filter(function (k) { return matches(k, q); });
            if (!visible.length) return;
            var isOpen = q ? true : !!openDirs[full];
            html += '<div class="ft-dir" data-dir="' + full + '" style="padding-left:' + (depth * 12) + 'px" ' +
                    'role="treeitem" aria-expanded="' + isOpen + '" tabindex="0">' +
                    '<span class="cr">' + (isOpen ? "▾" : "▸") + "</span>" + n.d +
                    '<span class="ct">' + visible.length + "</span></div>";
            if (isOpen) walk(n.children, full, depth + 1);
          } else {
            if (!matches(n, q)) return;
            html += '<div class="ft-file" data-p="' + n._path + '" style="padding-left:' + (depth * 12 + 14) + 'px" ' +
                    'role="treeitem" tabindex="0">' +
                    (n.star ? '<span class="st">★</span>' : "") +
                    '<span class="fn">' + n.f + "</span>" + dots(n) +
                    (n.lines ? '<span class="ln">' + n.lines + "</span>" : "") + "</div>";
          }
        });
      })(TREE, "", 0);
      treeEl.innerHTML = html || '<div class="ft-empty">No files match.</div>';
    }

    function showDetail(path) {
      var n = null;
      for (var i = 0; i < flat.length; i++) if (flat[i]._path === path) n = flat[i];
      if (!n) return;
      var sel = treeEl.querySelectorAll(".ft-file");
      for (var j = 0; j < sel.length; j++) sel[j].classList.toggle("sel", sel[j].getAttribute("data-p") === path);

      detEl.innerHTML =
        '<div class="dt-path">' + n._path + "</div>" +
        '<div class="dt-job">' + n.job + "</div>" +
        '<div class="dt-meta">' +
          (n.lines ? '<span class="badge">~' + n.lines + " lines</span>" : "") +
          (n.guards || []).map(function (g) {
            return '<a class="badge" href="guardrails.html#' + g.toLowerCase() + '" ' +
              'style="border-color:' + GCOLOR[g] + ';color:' + GCOLOR[g] + '">' + g + "</a>";
          }).join("") +
        "</div>" +
        ((n.fns && n.fns.length)
          ? '<div class="dt-h">Key exports / symbols</div><ul class="dt-fns">' +
            n.fns.map(function (f) { return "<li><code>" + f + "</code></li>"; }).join("") + "</ul>"
          : "") +
        (n.note ? '<div class="dt-note"><b>Worth knowing</b>' + n.note + "</div>" : "");
    }

    treeEl.addEventListener("click", function (e) {
      var d = e.target.closest(".ft-dir");
      if (d) {
        var k = d.getAttribute("data-dir");
        openDirs[k] = !openDirs[k];
        renderTree(filterEl.value.trim());
        return;
      }
      var f = e.target.closest(".ft-file");
      if (f) showDetail(f.getAttribute("data-p"));
    });
    treeEl.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var t = e.target;
      if (t.classList.contains("ft-dir") || t.classList.contains("ft-file")) {
        e.preventDefault(); t.click();
      }
    });
    filterEl.addEventListener("input", function () { renderTree(this.value.trim()); });

    renderTree("");
    showDetail("frontend/src/services/sheetBridge.ts");
  }

  window.LMFileTree = { build: build, GCOLOR: GCOLOR };
})();
