(function () {
  var CONTACT = "hello@ibandesk.com";
  var JURISDICTIONS = ["Cyprus", "EU", "UK", "Other"];
  var SECTORS = [
    "Regulated Broker / Investment Firm",
    "Fintech / Payments",
    "Holding Company",
    "International Trading / B2B",
    "Tech / SaaS",
    "Other",
  ];
  var STATUSES = [
    "Licensed — e.g. CySEC / EU / FCA",
    "Licence in progress",
    "Unregulated commercial entity",
  ];
  var VOLUMES = ["Under €100k", "€100k–€500k", "€500k–€2M", "€2M+"];
  var CURRENCIES = ["EUR", "USD", "GBP", "CHF"];
  var NEEDS = [
    "Operating account",
    "Multi-currency IBAN",
    "FX, SEPA & FPS payouts",
    "Backup EMI",
  ];
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function $(id) {
    return document.getElementById(id);
  }

  function referenceCode() {
    var bytes = new Uint8Array(4);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return (
      "IBD-" +
      Array.prototype.map
        .call(bytes, function (b) {
          return b.toString(16).padStart(2, "0");
        })
        .join("")
        .toUpperCase()
    );
  }

  function showError(name, message) {
    var node = document.querySelector('[data-error="' + name + '"]');
    if (!node) return;
    node.hidden = !message;
    node.querySelector("span:last-child").textContent = message || "";
  }

  function clearErrors() {
    document.querySelectorAll("[data-error]").forEach(function (node) {
      node.hidden = true;
    });
  }

  function selectedCurrencies() {
    return CURRENCIES.filter(function (code) {
      var chip = document.querySelector('[data-currency="' + code + '"]');
      return chip && chip.getAttribute("aria-pressed") === "true";
    });
  }

  function readForm(form) {
    return {
      companyName: form.companyName.value.trim().slice(0, 200),
      workEmail: form.workEmail.value.trim().toLowerCase().slice(0, 254),
      jurisdiction: form.jurisdiction.value,
      sector: form.sector.value,
      regulatoryStatus: form.regulatoryStatus.value,
      monthlyVolume: form.monthlyVolume.value,
      currencies: selectedCurrencies(),
      accountNeed: form.accountNeed.value,
      notes: form.notes.value.trim().slice(0, 2000),
      consent: form.consent.checked,
      website: form.website.value.trim(),
    };
  }

  function validate(data) {
    var errors = {};
    if (!data.workEmail) errors.workEmail = "Enter a work email.";
    else if (!EMAIL_RE.test(data.workEmail)) errors.workEmail = "Enter a valid work email.";
    if (JURISDICTIONS.indexOf(data.jurisdiction) === -1) errors.jurisdiction = "Select the entity jurisdiction.";
    if (SECTORS.indexOf(data.sector) === -1) errors.sector = "Select the business sector.";
    if (STATUSES.indexOf(data.regulatoryStatus) === -1) errors.regulatoryStatus = "Select the regulatory status.";
    if (VOLUMES.indexOf(data.monthlyVolume) === -1) errors.monthlyVolume = "Select the expected monthly volume.";
    if (!data.currencies.length) errors.currencies = "Select at least one key currency.";
    if (NEEDS.indexOf(data.accountNeed) === -1) errors.accountNeed = "Select the primary account need.";
    if (!data.consent) errors.consent = "Confirm the B2B enquiry and GDPR consent to continue.";
    return errors;
  }

  function mailBody(data, ref) {
    return [
      "IBANdesk business profile",
      "Email reference: " + ref,
      "",
      "Company: " + (data.companyName || "Not provided"),
      "Work email: " + data.workEmail,
      "Jurisdiction: " + data.jurisdiction,
      "Sector: " + data.sector,
      "Regulatory status: " + data.regulatoryStatus,
      "Monthly volume: " + data.monthlyVolume,
      "Currencies: " + data.currencies.join(", "),
      "Primary need: " + data.accountNeed,
      "Notes: " + (data.notes || "None"),
      "",
      "I confirm this enquiry is on behalf of a business (B2B) and consent to IBANdesk sharing this high-level business profile with selected partner banks or EMIs for preliminary fit checks.",
    ].join("\n");
  }

  function mailtoUrl(data, ref) {
    var subject = "IBANdesk enquiry " + ref;
    return (
      "mailto:" +
      CONTACT +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(mailBody(data, ref))
    );
  }

  function renderConfirmation(data, ref, href) {
    var form = $("intake-form");
    var panel = $("intake-confirm");
    form.hidden = true;
    panel.hidden = false;
    $("confirm-ref").textContent = "Email reference " + ref;
    var rows = [
      ["Company", data.companyName || "Not provided"],
      ["Work email", data.workEmail],
      ["Jurisdiction", data.jurisdiction],
      ["Sector", data.sector],
      ["Regulatory status", data.regulatoryStatus],
      ["Monthly volume", data.monthlyVolume],
      ["Currencies", data.currencies.join(", ")],
      ["Primary need", data.accountNeed],
      ["Notes", data.notes || "None"],
    ];
    $("confirm-summary").innerHTML = rows
      .map(function (row) {
        return (
          "<div class=\"card\"><dt>" +
          row[0] +
          "</dt><dd>" +
          row[1].replace(/[&<>]/g, function (ch) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[ch];
          }) +
          "</dd></div>"
        );
      })
      .join("");
    $("confirm-mailto").href = href;
    $("confirm-body").value = mailBody(data, ref);
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bindForm() {
    var form = $("intake-form");
    if (!form) return;

    form.querySelectorAll("[data-currency]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var on = chip.getAttribute("aria-pressed") === "true";
        chip.setAttribute("aria-pressed", on ? "false" : "true");
        showError("currencies", "");
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearErrors();
      var data = readForm(form);
      if (data.website) {
        renderConfirmation(data, "IBD-RECEIVED", "mailto:" + CONTACT);
        return;
      }
      var errors = validate(data);
      var keys = Object.keys(errors);
      if (keys.length) {
        keys.forEach(function (key) {
          showError(key, errors[key]);
        });
        return;
      }
      var ref = referenceCode();
      var href = mailtoUrl(data, ref);
      renderConfirmation(data, ref, href);
      window.location.href = href;
    });

    $("copy-profile").addEventListener("click", function () {
      var text = $("confirm-body").value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          $("copy-profile").textContent = "Copied";
        });
      } else {
        $("confirm-body").focus();
        $("confirm-body").select();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindForm);
  else bindForm();
})();
