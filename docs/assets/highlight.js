/* ==========================================================================
   highlight.js — tiny tokenizer for JS/TS + Python. No library.
   Markup:
     <div class="code" data-file="backend/routers/ai.py" data-lines="460-471"
          data-lang="py" data-em="465-469">
       <script type="text/x-code">   ...raw code, no escaping needed...   </script>
     </div>
   ========================================================================== */
(function () {
  "use strict";

  var KW_JS = ("await|async|break|case|catch|class|const|continue|default|delete|do|else|export|" +
    "extends|finally|for|from|function|if|import|in|instanceof|interface|let|new|of|return|" +
    "switch|this|throw|try|type|typeof|var|void|while|yield|true|false|null|undefined|" +
    "string|number|boolean|any|void|readonly|private|public|static").split("|");

  var KW_PY = ("and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|" +
    "for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|" +
    "yield|True|False|None|self").split("|");

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* One regex, alternation ordered by priority. Group index tells us the kind. */
  function tokenize(src, lang) {
    var py = lang === "py" || lang === "python";
    var kws = py ? KW_PY : KW_JS;
    var kwRe = new RegExp("^(?:" + kws.join("|") + ")$");

    var re = py
      ? /("""[\s\S]*?"""|'''[\s\S]*?''')|(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g
      : /(\/\*[\s\S]*?\*\/)|(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;

    var out = "", last = 0, m;
    while ((m = re.exec(src)) !== null) {
      out += esc(src.slice(last, m.index));
      var txt = esc(m[0]);
      if (m[1]) out += '<span class="t-com">' + txt + "</span>";          // block comment / docstring
      else if (m[2]) out += '<span class="t-com">' + txt + "</span>";     // line comment
      else if (m[3]) out += '<span class="t-str">' + txt + "</span>";     // string
      else if (m[4]) out += '<span class="t-num">' + txt + "</span>";     // number
      else if (m[5]) {
        var word = m[5];
        if (kwRe.test(word)) out += '<span class="t-key">' + txt + "</span>";
        else if (src.charAt(re.lastIndex) === "(") out += '<span class="t-fn">' + txt + "</span>";
        else out += txt;
      }
      last = re.lastIndex;
    }
    out += esc(src.slice(last));
    return out;
  }

  function dedent(text) {
    var lines = text.replace(/\t/g, "  ").split("\n");
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    var min = Infinity;
    for (var i = 0; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      min = Math.min(min, lines[i].match(/^ */)[0].length);
    }
    if (!isFinite(min)) min = 0;
    return lines.map(function (l) { return l.slice(min); });
  }

  /* "3,5-7" -> {3:1,5:1,6:1,7:1} */
  function parseSet(spec) {
    var set = {};
    if (!spec) return set;
    spec.split(",").forEach(function (part) {
      part = part.trim();
      if (!part) return;
      var r = part.split("-");
      if (r.length === 2) {
        for (var i = +r[0]; i <= +r[1]; i++) set[i] = 1;
      } else set[+part] = 1;
    });
    return set;
  }

  function render(box) {
    if (box.getAttribute("data-rendered")) return;
    var holder = box.querySelector('script[type="text/x-code"]');
    if (!holder) return;
    var lines = dedent(holder.textContent);
    var lang = box.getAttribute("data-lang") || "ts";
    var file = box.getAttribute("data-file") || "";
    var range = box.getAttribute("data-lines") || "";
    var start = range ? parseInt(range.split("-")[0], 10) : 1;
    if (isNaN(start)) start = 1;
    var em = parseSet(box.getAttribute("data-em"));

    var body = "";
    for (var i = 0; i < lines.length; i++) {
      var abs = start + i;
      var isEm = em[abs] || em[i + 1];
      body += '<span class="ln' + (isEm ? " em" : "") + '">' +
        (range ? '<span class="lnum">' + abs + "</span>" : "") +
        (tokenize(lines[i], lang) || " ") + "</span>";
    }

    var label = file + (range ? ":" + range : "");
    box.innerHTML =
      '<div class="code-head">' +
        '<span class="file" title="' + label + '">' + esc(label || "code") + "</span>" +
        '<button type="button" class="sm ghost copy-btn" aria-label="Copy code">Copy</button>' +
      "</div>" +
      '<div class="code-body"><pre>' + body + "</pre></div>";

    var raw = lines.join("\n");
    box.querySelector(".copy-btn").addEventListener("click", function () {
      var btn = this;
      function ok() { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1300); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(raw).then(ok, fallback);
      } else fallback();
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = raw; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); ok(); } catch (e) { btn.textContent = "Ctrl+C"; }
        document.body.removeChild(ta);
      }
    });
    box.setAttribute("data-rendered", "1");
  }

  function renderAll(root) {
    var boxes = (root || document).querySelectorAll(".code");
    for (var i = 0; i < boxes.length; i++) render(boxes[i]);
  }

  window.LMHighlight = { renderAll: renderAll, render: render, tokenize: tokenize };
})();
