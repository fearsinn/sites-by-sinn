(function () {
  const preview = document.getElementById("preview-bar");
  const dismiss = document.getElementById("dismiss-preview");
  const storageKey = "trigos-preview-dismissed";

  if (dismiss && preview) {
    dismiss.addEventListener("click", function () {
      preview.remove();
      document.documentElement.classList.add("preview-dismissed");
      syncStackOffset();
      try {
        sessionStorage.setItem(storageKey, "1");
      } catch (error) {}
    });
  }

  const stack = document.querySelector(".top-stack");
  function syncStackOffset() {
    if (!stack) return;
    const height = Math.ceil(stack.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--stack-offset", height + 18 + "px");
  }
  function onScroll() {
    if (!stack) return;
    stack.classList.toggle("is-stuck", window.scrollY > 4);
  }
  syncStackOffset();
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", syncStackOffset);

  const compare = document.getElementById("compare");
  const before = document.getElementById("compare-before");
  const range = document.getElementById("compare-range");
  const handle = document.getElementById("compare-handle");

  function setPos(value) {
    const pct = Math.min(100, Math.max(0, Math.round(Number(value))));
    before.style.clipPath = "inset(0 " + (100 - pct) + "% 0 0)";
    handle.style.left = pct + "%";
    if (String(range.value) !== String(pct)) range.value = String(pct);
    range.setAttribute("aria-valuetext", pct + " percent showing the before preview");
  }

  setPos(range.value);
  range.addEventListener("input", function () {
    setPos(range.value);
  });

  let tracking = false;
  let dragging = false;
  let decided = false;
  let suppress = false;
  let startX = 0;
  let startY = 0;
  let activePointer = null;

  range.addEventListener("focus", function () {
    handle.classList.add("is-focused");
  });
  range.addEventListener("blur", function () {
    handle.classList.remove("is-focused");
  });

  function pointPercent(event) {
    const rect = compare.getBoundingClientRect();
    if (!rect.width) return 62;
    return ((event.clientX - rect.left) / rect.width) * 100;
  }

  compare.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target === range) return;
    tracking = true;
    dragging = false;
    decided = false;
    suppress = false;
    startX = event.clientX;
    startY = event.clientY;
    activePointer = event.pointerId;
  });

  compare.addEventListener("pointermove", function (event) {
    if (!tracking || event.pointerId !== activePointer) return;
    const dx = Math.abs(event.clientX - startX);
    const dy = Math.abs(event.clientY - startY);
    if (!decided) {
      if (dx < 6 && dy < 6) return;
      decided = true;
      if (dy > dx && event.pointerType !== "mouse") {
        tracking = false;
        suppress = true;
        return;
      }
      dragging = true;
      try {
        compare.setPointerCapture(event.pointerId);
      } catch (error) {}
    }
    if (!dragging) return;
    setPos(pointPercent(event));
  });

  function endPointer(event) {
    if (event.pointerId !== activePointer) return;
    const wasDrag = dragging;
    const skip = suppress;
    tracking = false;
    dragging = false;
    decided = false;
    suppress = false;
    activePointer = null;
    if (!skip && !wasDrag && event.type === "pointerup" && event.target !== range) {
      setPos(pointPercent(event));
    }
  }

  compare.addEventListener("pointerup", endPointer);
  compare.addEventListener("pointercancel", function (event) {
    if (event.pointerId !== activePointer) return;
    tracking = false;
    dragging = false;
    decided = false;
    activePointer = null;
  });

  const form = document.getElementById("quote-form");
  const confirmation = document.getElementById("quote-confirmation");
  const confirmTitle = document.getElementById("confirm-title");
  const confirmName = document.getElementById("confirm-name");
  const formLive = document.getElementById("form-live");
  const reset = document.getElementById("reset-form");

  const fields = [
    {
      el: document.getElementById("quote-name"),
      error: document.getElementById("error-name"),
      validate: function (value) {
        return value.trim().length >= 2 ? "" : "Enter your name.";
      },
    },
    {
      el: document.getElementById("quote-phone"),
      error: document.getElementById("error-phone"),
      validate: function (value) {
        const digits = value.replace(/\D/g, "");
        const normalized = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
        return normalized.length === 10 ? "" : "Enter a 10-digit phone number.";
      },
    },
    {
      el: document.getElementById("quote-address"),
      error: document.getElementById("error-address"),
      validate: function (value) {
        return value.trim().length >= 5 ? "" : "Enter a street address or ZIP code.";
      },
    },
    {
      el: document.getElementById("quote-service"),
      error: document.getElementById("error-service"),
      validate: function (value) {
        return value ? "" : "Select a service.";
      },
    },
  ];

  function showError(field, message) {
    field.error.textContent = message;
    field.el.setAttribute("aria-invalid", message ? "true" : "false");
    field.el.closest(".field").classList.toggle("is-invalid", Boolean(message));
  }

  fields.forEach(function (field) {
    field.el.addEventListener("input", function () {
      if (field.el.getAttribute("aria-invalid") === "true") {
        showError(field, field.validate(field.el.value));
      }
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    let firstInvalid = null;
    fields.forEach(function (field) {
      const message = field.validate(field.el.value);
      showError(field, message);
      if (message && !firstInvalid) firstInvalid = field.el;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    confirmName.textContent = fields[0].el.value.trim();
    form.hidden = true;
    confirmation.hidden = false;
    formLive.textContent = "This is a preview demo. Your message was not sent to Trigo's Pressure Washing.";
    const offset = stack ? stack.getBoundingClientRect().height + 18 : 0;
    const top = confirmation.getBoundingClientRect().top + window.scrollY - offset;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.scrollTo({ top: Math.max(0, top), behavior: behavior });
    confirmTitle.focus({ preventScroll: true });
  });

  reset.addEventListener("click", function () {
    form.reset();
    fields.forEach(function (field) {
      showError(field, "");
    });
    confirmation.hidden = true;
    form.hidden = false;
    formLive.textContent = "";
    fields[0].el.focus();
  });
})();
