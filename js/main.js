(() => {
  "use strict";

  const config = window.PORTFOLIO_CONFIG || {};
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!prefersReducedMotion) {
    document.documentElement.classList.add("motion-ready");
  }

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

  function initScrollReveals() {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

    const targets = document.querySelectorAll(
      [
        ".about-portrait-stage",
        ".about-content",
        ".experience-stage .flow-left-col",
        ".experience-stage .timeline-item",
        ".services-stage .flow-left-col",
        ".services-stage .service-item",
        ".contact-stage .flow-left-col",
        ".contact-stage .contact-form-card",
        ".site-footer .footer-grid > div",
        ".site-footer .footer-disclaimer"
      ].join(",")
    );

    if (!targets.length) return;

    targets.forEach((target) => {
      target.classList.add("reveal");
      if (target.matches(".about-portrait-stage")) {
        target.classList.add("reveal-from-left");
      } else if (target.matches(".contact-form-card")) {
        target.classList.add("reveal-from-right");
      } else {
        target.classList.add("reveal-from-bottom");
      }
    });

    document.documentElement.classList.add("reveal-enabled");

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -40px 0px",
        threshold: 0.12
      }
    );

    targets.forEach((target) => observer.observe(target));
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

  const SERVICE_DOCUMENT_EXAMPLES = {
    "01": {
      num: "Document 01",
      title: "Property Registration Assistance",
      docName: "Example: Index-II / Registration Record Summary",
      exampleText:
        "OFFICE OF THE SUB-REGISTRAR, [TALUKA / CITY]\n" +
        "Document Type: Sale Deed / Conveyance Instrument\n" +
        "Registration No.: [Reg. No. / Year]   |   Date: [DD/MM/YYYY]\n\n" +
        "1. Executant (Seller): [Seller Full Name], residing at [Address]\n" +
        "2. Claimant (Buyer): [Buyer Full Name], residing at [Address]\n" +
        "3. Property Particulars: [Flat / Plot No., Survey / CTS No., Village / Ward, Area in sq. mtrs.]\n" +
        "4. Consideration Amount: Rs. [Declared Value]   |   Market Value: Rs. [Ready Reckoner Value]\n" +
        "5. Stamp Duty Paid: Rs. [Amount] (e-SBTR / Challan Ref: [GRN No.])\n" +
        "6. Registration Fee Receipt: Rs. [Fee Amount]   |   Pages Endorsed: [Count]"
    },
    "02": {
      num: "Document 02",
      title: "Sale Deed Documentation",
      docName: "Example: Deed of Absolute Sale Clause Extract",
      exampleText:
        "DEED OF ABSOLUTE SALE\n\n" +
        "THIS DEED OF ABSOLUTE SALE is made and executed at [City] on this [Day] day of [Month, Year] BETWEEN [Vendor / Seller Full Name], hereinafter referred to as the 'VENDOR' of the ONE PART, AND [Purchaser / Buyer Full Name], hereinafter referred to as the 'PURCHASER' of the OTHER PART.\n\n" +
        "WHEREAS the Vendor is the sole and absolute owner seized and possessed of [Residential Flat / Plot Description] bearing [Survey / CTS / House No.], admeasuring [Area], situated at [Locality, City].\n\n" +
        "NOW THIS DEED WITNESSETH that in consideration of the sum of Rs. [Consideration Amount] paid by the Purchaser via [Bank Transfer / DD Reference], the Vendor doth hereby sell, convey, transfer, and assign unto the Purchaser forever all rights, title, and interest free from all encumbrances.\n\n" +
        "SCHEDULE OF PROPERTY: Bounded on the North by [Boundary], South by [Boundary], East by [Boundary], West by [Boundary]."
    },
    "03": {
      num: "Document 03",
      title: "Property Document Preparation",
      docName: "Example: Draft Instrument & Covenant Format",
      exampleText:
        "AGREEMENT FOR SALE (DRAFT SPECIMEN)\n\n" +
        "Parties Verified: Seller KYC ([PAN / Aadhaar Ref.]) & Purchaser KYC ([PAN / Aadhaar Ref.])\n\n" +
        "Clause 1 — Property Identification: Unit [No.], Floor [No.], Building/Project [Name], CTS/Survey No. [Number], Carpet Area [Sq. Ft. / Sq. Mtrs.].\n" +
        "Clause 2 — Consideration & Mode: Total agreed consideration Rs. [Amount]; earnest tranche Rs. [Amount] vide [UTR / Cheque No.]; balance payable at execution.\n" +
        "Clause 3 — Title Assurance & Possession: Vendor covenants marketable title, settled municipal taxes/society dues up to [Date], and peaceful possession delivery upon registration.\n" +
        "Enclosures Indexed: [1] Draft Instrument Print, [2] Stamp Duty Receipt, [3] Property Tax & Society NOC, [4] Floor Plan / Area Extract."
    },
    "04": {
      num: "Document 04",
      title: "NGDRS Portal Assistance",
      docName: "Example: NGDRS Pre-Registration Data Entry Sheet",
      exampleText:
        "NGDRS PRE-REGISTRATION SUMMARY SHEET\n\n" +
        "State / District / SRO: [State] -> [District] -> [Sub-Registrar Office Name]\n" +
        "Token ID: [NGDRS-YYYY-XXXXXXX]   |   Status: Entry Verified\n\n" +
        "Article Selected: Sale / Conveyance (Major Head [Code])\n" +
        "Valuation Entered: Ward / Village [Name], Property Type [Residential / Land], Area [Measurement]\n" +
        "Estimated Duty Computed: Stamp Duty Rs. [Amount] | Registration Fee Rs. [Amount]\n" +
        "Party Summary: [Seller Name] (Executant), [Buyer Name] (Claimant), [2 Witnesses Entered]\n" +
        "Payment Mode Attached: [e-Challan / GRAS / e-SBTR Reference No.]"
    },
    "05": {
      num: "Document 05",
      title: "Stamp Duty Calculation Assistance",
      docName: "Example: Stamp Duty & Registration Fee Assessment",
      exampleText:
        "STAMP DUTY & REGISTRATION FEE WORKSHEET\n\n" +
        "Property Location: [Zone / Ward / Municipal Corporation]\n" +
        "1. Built-up / Carpet Area: [Area] sq. mtrs.\n" +
        "2. Government Ready Reckoner / Circle Rate Value: Rs. [Calculated Value]\n" +
        "3. Agreement / Declared Consideration: Rs. [Agreement Value]\n" +
        "4. Assessable Value (Higher of 2 & 3): Rs. [Higher Value]\n" +
        "5. Applicable Stamp Duty Rate: [X]% (Base Duty + Applicable Metro/Local Cess)\n" +
        "   -> Estimated Stamp Duty: Rs. [Calculated Duty]\n" +
        "6. Statutory Registration Fee: Rs. [Fee Amount] (Subject to state cap)\n" +
        "7. Document Handling / Scanning Charges: Rs. [Approx. Charges]\n" +
        "Total Statutory Outlay Estimate: Rs. [Total Amount]"
    },
    "06": {
      num: "Document 06",
      title: "Registration Appointment Assistance",
      docName: "Example: Sub-Registrar Appointment Slot & Desk Checklist",
      exampleText:
        "APPOINTMENT CONFIRMATION & EXECUTION CHECKLIST\n\n" +
        "Token No.: [APT-XXXXXX]   |   Jurisdiction: [SRO Office Name & Address]\n" +
        "Confirmed Slot: [Day, DD Month YYYY] between [HH:MM AM] and [HH:MM AM]\n\n" +
        "Required Originals at Counter:\n" +
        "- Printed Deed / Instrument executed on valid Stamp Paper or e-SBTR attachment\n" +
        "- Original Payment Challans (Stamp Duty & Registration Fee receipts)\n" +
        "- Original Photo IDs & PAN Cards of Seller, Buyer, and Two Adult Witnesses\n" +
        "- Prior Original Title Deeds / 7-12 Extract / Property Tax Receipt / Society NOC\n" +
        "Desk Note: Report 20 minutes before slot for biometric capture & photo verification."
    },
    "07": {
      num: "Document 07",
      title: "Property Documentation Support",
      docName: "Example: Title Chain & Witness Particulars Record",
      exampleText:
        "TITLE CHAIN & WITNESS VERIFICATION SHEET\n\n" +
        "Subject Property: [Flat / Plot No., Survey No., Village / Sector, City]\n\n" +
        "Title Continuity Chronology:\n" +
        "- Prior Registered Deed [No. / Year] -> Previous Owner: [Name]\n" +
        "- Revenue / Municipal Extract: [7/12 / Property Card / Khata Ref. No.]\n" +
        "- Encumbrance Certificate (EC) Reviewed: [From Year] to [Present Year] — [Nil Encumbrance]\n\n" +
        "Witness Particulars for Execution:\n" +
        "- Witness 1: [Full Name], Age [XX], ID [PAN / Aadhaar Last 4 Digits], Residing at [City]\n" +
        "- Witness 2: [Full Name], Age [XX], ID [PAN / Aadhaar Last 4 Digits], Residing at [City]"
    },
    "08": {
      num: "Document 08",
      title: "Online and Offline Registration Assistance",
      docName: "Example: Digital-to-Desk Execution Slip",
      exampleText:
        "INTEGRATED ONLINE & OFFICE EXECUTION RECORD\n\n" +
        "Stage A — Online Portal Record:\n" +
        "- NGDRS / State Registration Token: [Token No.]\n" +
        "- Pre-Draft XML / PDF Uploaded: [Yes — Draft Approved]\n" +
        "- Stamp Challan Defaced & Linked: [Challan Ref. No.]\n\n" +
        "Stage B — In-Person SRO Execution Endorsement:\n" +
        "- Presentation Serial No.: [Serial / Year]   |   Biometric Thumb & Photo Captured: [All Parties]\n" +
        "- Document Execution Admitted by: [Vendor / Seller & Witnesses]\n" +
        "- Collection Receipt Issued for Final Registered Deed & Index-II Copy."
    }
  };

  function initServicePaperPanel() {
    const cards = Array.from(document.querySelectorAll(".service-item[data-service-id]"));
    const modal = document.getElementById("service-paper-modal");
    const closeBtn = document.getElementById("paper-close-btn");
    const docNumEl = document.getElementById("paper-doc-num");
    const docTitleEl = document.getElementById("paper-doc-title");
    const docSubtitleEl = document.getElementById("paper-doc-subtitle");
    const docBodyEl = document.getElementById("paper-doc-body");

    if (
      !cards.length ||
      !modal ||
      !closeBtn ||
      !docNumEl ||
      !docTitleEl ||
      !docSubtitleEl ||
      !docBodyEl
    ) {
      return;
    }

    let lastTriggerEl = null;

    const closeModal = () => {
      modal.classList.remove("is-open");
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
        lastTriggerEl.focus();
      }
      lastTriggerEl = null;
    };

    const openModal = (serviceId, triggerEl) => {
      const entry = SERVICE_DOCUMENT_EXAMPLES[serviceId];
      if (!entry) return;

      lastTriggerEl = triggerEl || null;
      docNumEl.textContent = entry.num;
      docTitleEl.textContent = entry.title;
      docSubtitleEl.textContent = entry.docName;
      docBodyEl.textContent = entry.exampleText;

      modal.hidden = false;
      document.body.style.overflow = "hidden";
      window.requestAnimationFrame(() => {
        modal.classList.add("is-open");
      });
      closeBtn.focus();
    };

    cards.forEach((card) => {
      card.addEventListener("click", () => {
        openModal(card.getAttribute("data-service-id"), card);
      });

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openModal(card.getAttribute("data-service-id"), card);
        }
      });
    });

    closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  initScrollReveals();

  document.addEventListener("DOMContentLoaded", () => {
    applyConfigOverrides();
    initStickyHeader();
    initMobileMenu();
    initActiveNavTracking();
    initAboutScrollTransition();
    initServicePaperPanel();
    initEnquiryForm();
  });
})();
