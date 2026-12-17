(function () {
  "use strict";

  var bar = document.getElementById("preview-bar");
  var dismiss = document.getElementById("dismiss-preview");
  var stack = document.getElementById("sticky-stack");
  var brand = document.getElementById("brand-link");
  var storageKey = "epw-preview-dismissed";

  function measureStack() {
    if (!stack) return;
    document.documentElement.style.setProperty("--stack-h", stack.offsetHeight + "px");
  }

  try {
    if (sessionStorage.getItem(storageKey) === "1" && bar) {
      bar.hidden = true;
    }
  } catch (error) {
    /* Session storage can be blocked. The bar still works without it. */
  }

  if (dismiss && bar) {
    dismiss.addEventListener("click", function () {
      bar.hidden = true;
      try {
        sessionStorage.setItem(storageKey, "1");
      } catch (error) {
        /* Ignore storage failures. */
      }
      measureStack();
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  measureStack();
  window.addEventListener("resize", measureStack);

  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 6);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var compare = document.getElementById("compare");
  var range = document.getElementById("compare-range");
  var beforeImg = document.getElementById("compare-before-img");

  function layoutCompare() {
    if (!compare || !beforeImg) return;
    beforeImg.style.width = compare.clientWidth + "px";
    beforeImg.style.height = compare.clientHeight + "px";
  }

  function setCompare(value) {
    if (!compare || !range) return;
    var next = Math.max(0, Math.min(100, Number(value)));
    compare.style.setProperty("--pos", next + "%");
    compare.classList.toggle("near-start", next < 24);
    compare.classList.toggle("near-end", next > 76);
    range.setAttribute(
      "aria-valuetext",
      "Before photo covers " + Math.round(next) + " percent of the frame"
    );
  }

  if (range) {
    setCompare(range.value);
    range.addEventListener("input", function () {
      setCompare(range.value);
    });
  }
  layoutCompare();
  window.addEventListener("resize", layoutCompare);
  window.addEventListener("load", layoutCompare);

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelectorAll("[data-service]").forEach(function (button) {
    button.addEventListener("click", function () {
      var select = document.getElementById("service");
      var form = document.getElementById("quote-form");
      var success = document.getElementById("quote-success");
      if (select) select.value = button.getAttribute("data-service") || "";
      if (form) form.hidden = false;
      if (success) success.hidden = true;
      var quote = document.getElementById("quote");
      if (quote) {
        quote.scrollIntoView({ behavior: motionQuery.matches ? "auto" : "smooth", block: "start" });
      }
      if (select) select.focus({ preventScroll: true });
    });
  });

  var form = document.getElementById("quote-form");
  var success = document.getElementById("quote-success");
  var alertBox = document.getElementById("form-alert");
  var reset = document.getElementById("success-reset");

  function setError(id, message) {
    var error = document.getElementById(id + "-error");
    var field = document.getElementById(id);
    if (error) error.textContent = message;
    if (field) {
      if (message) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    }
  }

  function contactIsValid(value) {
    var trimmed = value.trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return true;
    var digits = trimmed.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }

  function validate() {
    var name = document.getElementById("name").value.trim();
    var contact = document.getElementById("contact").value.trim();
    var address = document.getElementById("address").value.trim();
    var property = form.querySelector('input[name="property"]:checked');
    var service = document.getElementById("service").value;
    var details = document.getElementById("details").value.trim();
    var ok = true;

    if (name.length < 2 || !/[A-Za-z]/.test(name)) {
      setError("name", "Enter your name.");
      ok = false;
    } else {
      setError("name", "");
    }

    if (!contactIsValid(contact)) {
      setError("contact", "Enter an email address or a phone number.");
      ok = false;
    } else {
      setError("contact", "");
    }

    if (address.length < 5) {
      setError("address", "Enter a Charlotte address or ZIP code.");
      ok = false;
    } else {
      setError("address", "");
    }

    var propertyError = document.getElementById("property-error");
    if (!property) {
      if (propertyError) propertyError.textContent = "Choose residential or commercial.";
      ok = false;
    } else if (propertyError) {
      propertyError.textContent = "";
    }

    if (!service) {
      setError("service", "Choose a service.");
      ok = false;
    } else {
      setError("service", "");
    }

    if (details.length > 800) {
      setError("details", "Keep details under 800 characters.");
      ok = false;
    } else {
      setError("details", "");
    }

    return ok;
  }

  function clearSummary() {
    if (alertBox) alertBox.textContent = "";
  }

  ["name", "contact", "address", "service", "details"].forEach(function (id) {
    var field = document.getElementById(id);
    if (!field) return;
    function clearField() {
      setError(id, "");
      clearSummary();
    }
    field.addEventListener("input", clearField);
    field.addEventListener("change", clearField);
  });

  if (form) {
    form.querySelectorAll('input[name="property"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        var propertyError = document.getElementById("property-error");
        if (propertyError) propertyError.textContent = "";
        clearSummary();
      });
    });
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var valid = validate();
      if (!valid) {
        if (alertBox) alertBox.textContent = "Check the highlighted fields. Nothing was sent.";
        var firstInvalid = form.querySelector("[aria-invalid='true'], .field-error:not(:empty)");
        var described = form.querySelector("[aria-invalid='true']");
        if (described && described.focus) described.focus();
        else if (firstInvalid && firstInvalid.focus) firstInvalid.focus();
        return;
      }
      if (alertBox) alertBox.textContent = "";
      var name = document.getElementById("name").value.trim();
      var nameSlot = document.getElementById("success-name");
      if (nameSlot) nameSlot.textContent = "Thanks, " + name + ".";
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.focus();
      }
    });
  }

  if (reset && form && success) {
    reset.addEventListener("click", function () {
      success.hidden = true;
      form.hidden = false;
      if (alertBox) alertBox.textContent = "";
      var name = document.getElementById("name");
      if (name) name.focus();
    });
  }
})();
