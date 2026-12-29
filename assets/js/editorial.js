(() => {
  "use strict";

  /* WeChat QR Modal */
  const modal = document.getElementById("wechat-modal");
  const openBtns = document.querySelectorAll("[data-open-wechat]");
  const closeBtns = document.querySelectorAll("[data-close-wechat]");

  /* Sticky Header State & Active Nav */
  const sitebar = document.getElementById("sitebar");
  const navLinks = Array.from(document.querySelectorAll(".sh-nav a[href^='#']"));

  const syncHeader = () => {
    if (sitebar) {
      sitebar.classList.toggle("scrolled", window.scrollY > 8);
    }
    if (navLinks.length) {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight > window.innerHeight + 2;
      const atBottom = scrollable && window.innerHeight + window.scrollY >= doc.scrollHeight - 24;
      navLinks.forEach((a) => {
        a.classList.toggle("is-active", (a.getAttribute("href") === "#contact") === atBottom);
      });
    }
  };

  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  if (!modal) return;

  const open = () => {
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  };
  const close = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  };

  openBtns.forEach((b) => b.addEventListener("click", open));
  closeBtns.forEach((b) => b.addEventListener("click", close));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) close();
  });
})();
