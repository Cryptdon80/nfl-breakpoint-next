/* Bold full overlay navigation. No hamburger. Menu word opens, Close cell shuts. */
(function () {
  var openBtn = document.getElementById("boldMenuBtn");
  var overlay = document.getElementById("boldOverlay");
  var closeBtn = document.getElementById("boldCloseBtn");
  if (!openBtn || !overlay || !closeBtn) return;

  function setOpen(open) {
    if (open) {
      overlay.hidden = false;
      requestAnimationFrame(function () { overlay.classList.add("open"); });
    } else {
      overlay.classList.remove("open");
      setTimeout(function () { if (!overlay.classList.contains("open")) overlay.hidden = true; }, 230);
    }
    openBtn.setAttribute("aria-expanded", String(open));
    openBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    document.body.classList.toggle("bold-nav-open", open);
    if (open) setTimeout(function () { closeBtn.focus(); }, 260);
    else openBtn.focus();
  }
  openBtn.addEventListener("click", function () { setOpen(true); });
  closeBtn.addEventListener("click", function () { setOpen(false); });
  overlay.querySelectorAll("a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function () { setOpen(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (!overlay.classList.contains("open")) return;
    if (e.key === "Escape") setOpen(false);
    if (e.key === "Tab") {
      var focusable = overlay.querySelectorAll("a[href], button:not([disabled])");
      if (!focusable.length) return;
      var first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
