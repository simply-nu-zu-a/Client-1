(() => {
  "use strict";

  const config = window.PORTFOLIO_CONFIG || {};

  function getWhatsAppDigits() {
    const raw =
      (typeof config.whatsappNumber === "string" && config.whatsappNumber.trim()) ||
      (typeof config.phone === "string" && config.phone.trim()) ||
      "";
    const digits = raw.replace(/\D/g, "");
    return digits.length >= 10 ? digits : "";
  }

  function applyConfigOverrides() {
    document.querySelectorAll("[data-field]").forEach((el) => {
      const key = el.getAttribute("data-field");
      const value = typeof config[key] === "string" ? config[key].trim() : "";

      if (!value) return;

      el.textContent = value;

      const hrefPrefix = el.getAttribute("data-href-prefix");
      if (hrefPrefix && el.tagName === "A") {
        const sanitizedTarget =
          hrefPrefix === "tel:" ? value.replace(/[^\d+]/g, "") : value;
        el.setAttribute("href", `${hrefPrefix}${sanitizedTarget}`);
      }
    });

    if (typeof config.fullName === "string" && config.fullName.trim()) {
      document.title = `${config.fullName.trim()} | Property Documentation & Registration Assistance`;
    }

    const waDigits = getWhatsAppDigits();
    if (waDigits) {
      const defaultMsg = encodeURIComponent(
        "Hello, I would like help with property documentation and registration."
      );
      const waUrl = `https://wa.me/${waDigits}?text=${defaultMsg}`;

      ["whatsapp-btn", "hero-whatsapp-link"].forEach((id) => {
        const link = document.getElementById(id);
        if (link) link.setAttribute("href", waUrl);
      });
    }

    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function initStickyHeader() {
    const header = document.getElementById("site-header");
    if (!header) return;

    const updateHeaderState = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };

    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });
  }

  function initMobileMenu() {
    const toggleBtn = document.getElementById("nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggleBtn || !drawer) return;

    const closeDrawer = ({ returnFocus = false } = {}) => {
      toggleBtn.setAttribute("aria-expanded", "false");
      drawer.hidden = true;
      if (returnFocus) toggleBtn.focus();
    };

    const openDrawer = () => {
      toggleBtn.setAttribute("aria-expanded", "true");
      drawer.hidden = false;
    };

    toggleBtn.addEventListener("click", () => {
      const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
      if (isExpanded) closeDrawer();
      else openDrawer();
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeDrawer());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        closeDrawer({ returnFocus: true });
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 920 && !drawer.hidden) {
        closeDrawer();
      }
    });
  }

  function initActiveNavTracking() {
    const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));
    if (!navLinks.length || !("IntersectionObserver" in window)) return;

    const sections = navLinks
      .map((link) => {
        const targetId = link.getAttribute("href");
        return targetId && targetId.startsWith("#")
          ? document.querySelector(targetId)
          : null;
      })
      .filter(Boolean);

    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  function initEnquiryForm() {
    const form = document.getElementById("enquiry-form");
    const statusBox = document.getElementById("form-status");
    const submitBtn = document.getElementById("submit-enquiry-btn");
    if (!form || !statusBox || !submitBtn) return;

    const fields = {
      name: {
        input: document.getElementById("enquiry-name"),
        error: document.getElementById("error-name"),
        validate: (val) => (val.trim().length >= 2 ? "" : "Please enter your name.")
      },
      phone: {
        input: document.getElementById("enquiry-phone"),
        error: document.getElementById("error-phone"),
        validate: (val) => {
          const digits = val.replace(/\D/g, "");
          return digits.length >= 10 ? "" : "Please enter a valid 10-digit phone number.";
        }
      },
      email: {
        input: document.getElementById("enquiry-email"),
        error: document.getElementById("error-email"),
        validate: (val) => {
          const trimmed = val.trim();
          if (!trimmed) return "";
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
            ? ""
            : "Please enter a valid email address.";
        }
      },
      service: {
        input: document.getElementById("enquiry-service"),
        error: document.getElementById("error-service"),
        validate: () => ""
      },
      message: {
        input: document.getElementById("enquiry-message"),
        error: document.getElementById("error-message"),
        validate: () => ""
      }
    };

    const setFieldError = (field, message) => {
      if (!field.input || !field.error) return;
      field.error.textContent = message;
      field.input.setAttribute("aria-invalid", message ? "true" : "false");
    };

    Object.values(fields).forEach((field) => {
      if (!field.input) return;
      field.input.addEventListener("input", () => {
        if (field.input.getAttribute("aria-invalid") === "true") {
          setFieldError(field, field.validate(field.input.value));
        }
      });
    });

    const showStatus = (type, message, links = []) => {
      statusBox.className = `form-status ${type === "success" ? "is-success" : "is-error"}`;
      statusBox.textContent = message;

      if (links.length) {
        const actionsWrap = document.createElement("div");
        actionsWrap.className = "form-status-actions";
        links.forEach(({ label, href, external }) => {
          const link = document.createElement("a");
          link.href = href;
          link.className = "form-status-link";
          link.textContent = label;
          if (external) {
            link.target = "_blank";
            link.rel = "noopener noreferrer";
          }
          actionsWrap.appendChild(link);
        });
        statusBox.appendChild(actionsWrap);
      }

      statusBox.hidden = false;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      statusBox.hidden = true;

      let firstInvalid = null;
      Object.values(fields).forEach((field) => {
        if (!field.input) return;
        const msg = field.validate(field.input.value);
        setFieldError(field, msg);
        if (msg && !firstInvalid) firstInvalid = field.input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const payload = {
        name: fields.name.input.value.trim(),
        phone: fields.phone.input.value.trim(),
        email: fields.email.input.value.trim(),
        service: fields.service.input.value.trim(),
        message: fields.message.input.value.trim()
      };

      const endpoint =
        typeof config.formEndpoint === "string" ? config.formEndpoint.trim() : "";

      if (endpoint) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";

        try {
          const response = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            },
            body: JSON.stringify(payload)
          });

          if (!response.ok) throw new Error(`HTTP ${response.status}`);

          form.reset();
          showStatus(
            "success",
            `Thank you, ${payload.name}. Your enquiry has been received and I will get back to you shortly.`
          );
        } catch (_err) {
          showStatus(
            "error",
            "Could not send the form right now. Please reach out directly by phone, email, or WhatsApp."
          );
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Enquiry";
        }
        return;
      }

      const targetEmailEl = document.querySelector('[data-field="email"]');
      const targetEmail =
        (typeof config.email === "string" && config.email.trim()) ||
        (targetEmailEl
          ? targetEmailEl.textContent.replace(/[\[\]]/g, "").trim()
          : "email@example.com");

      const summaryText =
        `Name: ${payload.name}\n` +
        `Phone: ${payload.phone}\n` +
        (payload.email ? `Email: ${payload.email}\n` : "") +
        `Topic: ${payload.service}\n` +
        (payload.message ? `\nNote:\n${payload.message}` : "");

      const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(
        `Property Enquiry: ${payload.service}`
      )}&body=${encodeURIComponent(summaryText)}`;

      const waDigits = getWhatsAppDigits() || "910000000000";
      const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hello, I would like assistance.\n${summaryText}`
      )}`;

      form.reset();
      showStatus(
        "success",
        `Thank you, ${payload.name}. Choose how you would like to send your details:`,
        [
          { label: "Send via WhatsApp", href: waUrl, external: true },
          { label: "Send via Email", href: mailtoUrl, external: false }
        ]
      );
    });
  }

  function initAboutScrollTransition() {
    const scrollBtn = document.getElementById("hero-scroll-about");
    const aboutSection = document.getElementById("about");
    const header = document.getElementById("site-header");
    if (!aboutSection) return;

    let animFrameId = null;
    let delayTimerId = null;
    const CLICK_SCROLL_DELAY_MS = 250;

    const triggerArrival = () => {
      aboutSection.classList.remove("is-arriving");
      // Force reflow so repeat clicks replay the transition cleanly
      void aboutSection.offsetWidth;
      aboutSection.classList.add("is-arriving");
    };

    const easeInOutQuart = (t) =>
      t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

    const smoothScrollToAbout = (durationMs = 980) => {
      const navOffset = header ? header.offsetHeight : 0;
      const startY = window.scrollY;
      const targetY =
        aboutSection.getBoundingClientRect().top + window.scrollY - navOffset;
      const distance = targetY - startY;

      if (Math.abs(distance) < 2) {
        triggerArrival();
        return;
      }

      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
      }

      let startTime = null;
      let arrivalFired = false;

      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = easeInOutQuart(progress);

        window.scrollTo({
          top: startY + distance * eased,
          behavior: "instant"
        });

        if (!arrivalFired && progress >= 0.45) {
          arrivalFired = true;
          triggerArrival();
        }

        if (progress < 1) {
          animFrameId = requestAnimationFrame(step);
        } else {
          animFrameId = null;
        }
      };

      animFrameId = requestAnimationFrame(step);
    };

    if (scrollBtn) {
      scrollBtn.addEventListener("click", (event) => {
        event.preventDefault();

        if (delayTimerId) {
          clearTimeout(delayTimerId);
          delayTimerId = null;
        }
        if (animFrameId) {
          cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) {
          const navOffset = header ? header.offsetHeight : 0;
          window.scrollTo({
            top: aboutSection.getBoundingClientRect().top + window.scrollY - navOffset,
            behavior: "auto"
          });
          triggerArrival();
          return;
        }

        delayTimerId = window.setTimeout(() => {
          delayTimerId = null;
          smoothScrollToAbout();
        }, CLICK_SCROLL_DELAY_MS);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyConfigOverrides();
    initStickyHeader();
    initMobileMenu();
    initActiveNavTracking();
    initAboutScrollTransition();
    initEnquiryForm();
  });
})();
