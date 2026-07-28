/* ==========================================================================
   exp.js — accessible expand/collapse for .exp blocks. Used by §4 and §10.
   Markup:
     <div class="exp"><button class="exp-head">…</button><div class="exp-body">…</div></div>
   ========================================================================== */
(function () {
  "use strict";

  function wire(root) {
    var boxes = (root || document).querySelectorAll(".exp");
    for (var i = 0; i < boxes.length; i++) {
      (function (box) {
        if (box.getAttribute("data-wired")) return;
        var head = box.querySelector(".exp-head");
        var body = box.querySelector(".exp-body");
        if (!head || !body) return;
        if (!body.id) body.id = "expb-" + Math.random().toString(36).slice(2, 9);
        head.setAttribute("aria-expanded", box.classList.contains("open") ? "true" : "false");
        head.setAttribute("aria-controls", body.id);
        head.addEventListener("click", function () {
          var open = box.classList.toggle("open");
          head.setAttribute("aria-expanded", open ? "true" : "false");
          if (open && window.LMHighlight) window.LMHighlight.renderAll(body);
        });
        box.setAttribute("data-wired", "1");
      })(boxes[i]);
    }
  }

  function expandAll(root, open) {
    var boxes = (root || document).querySelectorAll(".exp");
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].classList.toggle("open", !!open);
      var h = boxes[i].querySelector(".exp-head");
      if (h) h.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && window.LMHighlight) window.LMHighlight.renderAll(boxes[i]);
    }
  }

  window.LMExp = { wire: wire, expandAll: expandAll };
  document.addEventListener("lm:ready", function () { wire(document); });
})();
