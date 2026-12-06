(function () {
  "use strict";

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Barra de progreso + estado del header -------------------------------- */
  var progressBar = document.querySelector(".progress span");
  var header = document.querySelector(".site-header");
  var ticking = false;

  function updateScrollUI() {
    var max = doc.scrollHeight - doc.clientHeight;
    var progress = max > 0 ? doc.scrollTop / max : 0;
    if (progressBar) {
      progressBar.style.transform = "scaleX(" + Math.min(1, Math.max(0, progress)) + ")";
    }
    if (header) {
      header.classList.toggle("is-scrolled", doc.scrollTop > 8);
    }
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateScrollUI();

  /* Menú móvil ------------------------------------------------------------ */
  var navToggle = document.querySelector(".nav-toggle");
  var siteNav = document.querySelector(".site-nav");

  if (navToggle && siteNav) {
    var setNav = function (open) {
      siteNav.classList.toggle("is-open", open);
      navToggle.classList.toggle("is-active", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute(
        "aria-label",
        open ? "Cerrar menú de navegación" : "Abrir menú de navegación"
      );
    };

    navToggle.addEventListener("click", function () {
      setNav(!siteNav.classList.contains("is-open"));
    });

    siteNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setNav(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (
        siteNav.classList.contains("is-open") &&
        !event.target.closest(".site-header")
      ) {
        setNav(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
        setNav(false);
        navToggle.focus();
      }
    });

    var desktopQuery = window.matchMedia("(min-width: 1001px)");
    var onBreakpoint = function (event) {
      if (event.matches) {
        setNav(false);
      }
    };

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", onBreakpoint);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(onBreakpoint);
    }
  }

  /* Aparición de bloques -------------------------------------------------- */
  document.querySelectorAll(".stagger").forEach(function (group) {
    group.querySelectorAll(".reveal").forEach(function (el, index) {
      el.style.transitionDelay = index * 80 + "ms";
    });
  });

  var reveals = document.querySelectorAll(".reveal");

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* Índice lateral con sección activa ------------------------------------ */
  var railLinks = Array.prototype.slice.call(document.querySelectorAll(".rail a"));

  if (railLinks.length && "IntersectionObserver" in window) {
    var linkById = {};
    railLinks.forEach(function (link) {
      linkById[link.getAttribute("href").slice(1)] = link;
    });

    var sections = Array.prototype.slice
      .call(document.querySelectorAll(".content > .section[id]"))
      .filter(function (section) {
        return Boolean(linkById[section.id]);
      });

    function setActive(id) {
      railLinks.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
      });
    }

    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -52% 0px" }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* Demo de la pantalla --------------------------------------------------- */
  var screenList = document.querySelector(".screen-list");
  var lightChip = document.querySelector(".light-chip");
  var lightText = document.querySelector(".light-text");

  if (screenList && lightChip && lightText && !reduceMotion) {
    var rows = Array.prototype.slice.call(screenList.children);
    var rowIndex = 1;
    var demoTimer;

    var resetDemo = function () {
      rows.forEach(function (row) {
        row.classList.remove("is-done");
      });
      lightChip.classList.remove("is-complete");
      lightText.textContent = "Luz trasera · con pendientes";
      rowIndex = 0;
      demoTimer = window.setTimeout(tickDemo, 1600);
    };

    var tickDemo = function () {
      if (rowIndex < rows.length) {
        rows[rowIndex].classList.add("is-done");
        rowIndex += 1;
        demoTimer = window.setTimeout(tickDemo, 1500);
      } else {
        lightChip.classList.add("is-complete");
        lightText.textContent = "Luz trasera · todo listo";
        demoTimer = window.setTimeout(resetDemo, 2800);
      }
    };

    demoTimer = window.setTimeout(tickDemo, 1700);

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        window.clearTimeout(demoTimer);
      } else {
        demoTimer = window.setTimeout(tickDemo, 900);
      }
    });
  }

  /* Formulario de reserva ------------------------------------------------ */
  var form = document.querySelector(".cta-form");

  if (form) {
    var emailInput = form.querySelector('input[type="email"]');
    var successMessage = form.querySelector(".form-success");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!emailInput || !emailInput.checkValidity()) {
        if (emailInput) {
          emailInput.reportValidity();
        }
        return;
      }

      form.classList.add("is-sent");
      if (successMessage) {
        successMessage.hidden = false;
      }
    });
  }
})();
