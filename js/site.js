(function () {
  function storageGet(key) {
    try {
      return sessionStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch (error) {
      /* Privacy modes can block sessionStorage. */
    }
  }

  function pathStartsWith(prefix) {
    const path = window.location.pathname.replace(/\/index\.html$/, "/");
    return path === prefix || path.indexOf(prefix) === 0;
  }

  if (pathStartsWith("/consulting")) storageSet("rjl_nav_consulting", "1");
  if (pathStartsWith("/design")) storageSet("rjl_nav_design", "1");

  function revealSessionLink(href, label, active) {
    document.querySelectorAll(".nav-desktop, .nav-mobile").forEach(function (nav) {
      if (nav.querySelector('a[href="' + href + '"]')) return;
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      if (active) link.setAttribute("aria-current", "page");
      nav.appendChild(link);
    });
  }

  if (storageGet("rjl_nav_consulting") === "1") {
    revealSessionLink("/consulting/", "Consulting", pathStartsWith("/consulting"));
  }
  if (storageGet("rjl_nav_design") === "1") {
    revealSessionLink("/design/", "Design", pathStartsWith("/design"));
  }

  const toggle = document.querySelector(".nav-toggle");
  const mobileNav = document.querySelector(".nav-mobile");

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileNav.classList.toggle("is-open", !open);
    });

    document.addEventListener("click", function (event) {
      if (!event.target.closest(".site-header")) {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.classList.remove("is-open");
      }
    });
  }

  const pills = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".work-tile");

  pills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      const filter = pill.dataset.filter;
      pills.forEach(function (item) {
        item.classList.toggle("is-active", item === pill);
        item.setAttribute("aria-pressed", String(item === pill));
      });
      cards.forEach(function (card) {
        const cats = (card.dataset.categories || "").split(/\s+/);
        const show = filter === "all" || cats.includes(filter);
        card.hidden = !show;
      });
    });
  });

  document.querySelectorAll("[data-dialog]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const dialog = document.getElementById(trigger.dataset.dialog);
      if (dialog && typeof dialog.showModal === "function") {
        dialog.showModal();
      }
    });
  });

  document.querySelectorAll("dialog.case-dialog").forEach(function (dialog) {
    dialog.querySelectorAll("[data-close-dialog]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        dialog.close();
      });
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  });

  const hashMap = {
    "#suns": "dialog-suns",
    "#ff-commissioner": "dialog-ff",
    "#mrs": "dialog-mrs",
    "#ecn": "dialog-ecn",
    "#qms": "dialog-qms",
    "#citibike": "dialog-citibike",
  };
  const hashedDialog = hashMap[window.location.hash];
  if (hashedDialog) {
    const dialog = document.getElementById(hashedDialog);
    if (dialog && typeof dialog.showModal === "function") dialog.showModal();
  }

  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      status.textContent = "Sending…";
      status.className = "form-status";
      try {
        const response = await fetch(form.action, {
          method: form.method,
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Submission failed");
        form.reset();
        status.textContent = "Thanks — your message is on its way.";
        status.className = "form-status ok";
      } catch (error) {
        status.textContent = "Something went wrong. Please try again.";
        status.className = "form-status err";
      }
    });
  }
})();
