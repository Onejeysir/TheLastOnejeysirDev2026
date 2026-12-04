/**
 * contact-form.js : interface du formulaire de contact.
 *
 *  - validation (champs obligatoires, e-mail valide, longueur du message) avec messages clairs
 *  - indicateur de chargement, confirmation de succès, gestion des erreurs
 *  - protections : envoi unique à la fois, délai minimum avant envoi, pause de 60 s entre deux
 *    messages, champ piège (honeypot) pour les robots
 *  - pré-remplissage du sujet quand on clique sur « Get Started » / « Order Now »
 *
 * L'envoi réel est délégué à services/contact.service.js.
 */
(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form) return;

  var CONTACT_EMAIL = "jeysonudalric150@gmail.com";
  var LIMITS = { nameMin: 2, nameMax: 100, emailMax: 254, subjectMin: 3, subjectMax: 120, messageMin: 20, messageMax: 2000 };
  var MIN_FILL_TIME_MS = 3000; // un humain ne remplit pas ce formulaire en moins de 3 s
  var COOLDOWN_MS = 60000; // pause entre deux envois réussis
  var COOLDOWN_KEY = "portfolio:lastContactSent";

  var fields = {
    name: form.elements.name,
    email: form.elements.email,
    subject: form.elements.subject,
    message: form.elements.message,
  };
  var honeypot = form.elements.website;
  var submitButton = form.querySelector(".btn-submit");
  var submitLabel = submitButton.querySelector(".btn-label");
  var statusBox = document.getElementById("cf-status");
  var counter = document.getElementById("cf-message-count");
  var DEFAULT_LABEL = submitLabel.textContent;

  var loadedAt = Date.now();
  var isSending = false;
  var touched = {};
  var subjectWasPrefilled = false;

  /* ---------- Nettoyage des valeurs ---------- */
  function clean(value, multiline) {
    var text = String(value || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
    if (!multiline) text = text.replace(/[\r\n\t]+/g, " ");
    return text.trim();
  }

  function readValues() {
    return {
      name: clean(fields.name.value),
      email: clean(fields.email.value),
      subject: clean(fields.subject.value),
      message: clean(fields.message.value, true),
    };
  }

  /* ---------- Règles de validation (retournent un message d'erreur ou "") ---------- */
  var rules = {
    name: function (v) {
      if (!v) return "Please enter your full name.";
      if (v.length < LIMITS.nameMin || !/\p{L}/u.test(v)) return "Your name looks too short. Please enter your full name.";
      if (v.length > LIMITS.nameMax) return "Your name is too long (max " + LIMITS.nameMax + " characters).";
      return "";
    },
    email: function (v) {
      if (!v) return "Please enter your email address.";
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.indexOf("..") === -1;
      if (!valid || v.length > LIMITS.emailMax) return "Please enter a valid email address, for example name@example.com.";
      return "";
    },
    subject: function (v) {
      if (!v) return "Please enter a subject.";
      if (v.length < LIMITS.subjectMin) return "The subject is too short (at least " + LIMITS.subjectMin + " characters).";
      if (v.length > LIMITS.subjectMax) return "The subject is too long (max " + LIMITS.subjectMax + " characters).";
      return "";
    },
    message: function (v) {
      if (!v) return "Please write your message.";
      if (v.length < LIMITS.messageMin) {
        return "Your message is too short: " + v.length + " / " + LIMITS.messageMin + " characters minimum.";
      }
      if (v.length > LIMITS.messageMax) return "Your message is too long (max " + LIMITS.messageMax + " characters).";
      return "";
    },
  };

  /* ---------- Affichage des erreurs ---------- */
  function setFieldError(name, message) {
    var field = fields[name];
    var errorEl = document.getElementById("cf-" + name + "-error");
    errorEl.textContent = message;
    field.classList.toggle("is-invalid", Boolean(message));
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function validateField(name) {
    var message = rules[name](readValues()[name]);
    setFieldError(name, message);
    return message === "";
  }

  function validateAll() {
    var firstInvalid = null;
    Object.keys(fields).forEach(function (name) {
      touched[name] = true;
      if (!validateField(name) && !firstInvalid) firstInvalid = fields[name];
    });
    return firstInvalid; // null si tout est valide
  }

  /* ---------- Message d'état (succès / erreur) ---------- */
  function showStatus(type, parts) {
    statusBox.className = "form-status form-status--" + type;
    statusBox.textContent = "";
    parts.forEach(function (part) {
      if (typeof part === "string") {
        statusBox.appendChild(document.createTextNode(part));
      } else {
        statusBox.appendChild(part);
      }
    });
    statusBox.hidden = false;
  }

  function hideStatus() {
    statusBox.hidden = true;
    statusBox.textContent = "";
    statusBox.className = "form-status";
  }

  function mailtoLink() {
    var link = document.createElement("a");
    link.href = "mailto:" + CONTACT_EMAIL;
    link.textContent = CONTACT_EMAIL;
    return link;
  }

  function errorParts(code) {
    var fallback = [" You can also email me directly at ", mailtoLink(), "."];
    switch (code) {
      case "not_configured":
        return ["The contact form is not set up yet, so your message was NOT sent."].concat(fallback);
      case "timeout":
      case "network":
        return ["The message could not be sent. Please check your connection and try again."].concat(fallback);
      case "rate_limited":
        return ["Too many requests. Please wait a few seconds and try again."];
      case "server":
        return ["The mail service is temporarily unavailable. Please try again later."].concat(fallback);
      default:
        return ["Your message could not be sent. Please try again."].concat(fallback);
    }
  }

  /* ---------- État « envoi en cours » ---------- */
  function setSending(sending) {
    isSending = sending;
    submitButton.disabled = sending;
    submitButton.classList.toggle("is-loading", sending);
    form.setAttribute("aria-busy", String(sending));
    submitLabel.textContent = sending ? "Sending..." : DEFAULT_LABEL;
  }

  /* ---------- Pause entre deux envois (stockage local, facultatif) ---------- */
  function cooldownRemainingMs() {
    try {
      var last = Number(localStorage.getItem(COOLDOWN_KEY)) || 0;
      return Math.max(0, COOLDOWN_MS - (Date.now() - last));
    } catch (e) {
      return 0;
    }
  }

  function rememberSend() {
    try {
      localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
    } catch (e) {
      /* stockage indisponible : la protection côté EmailJS reste active */
    }
  }

  /* ---------- Compteur de caractères ---------- */
  function updateCounter() {
    counter.textContent = fields.message.value.length + " / " + LIMITS.messageMax;
  }

  function resetForm() {
    form.reset();
    touched = {};
    subjectWasPrefilled = false;
    Object.keys(fields).forEach(function (name) {
      setFieldError(name, "");
    });
    updateCounter();
    loadedAt = Date.now();
  }

  /* ---------- Événements ---------- */
  Object.keys(fields).forEach(function (name) {
    fields[name].addEventListener("blur", function () {
      touched[name] = true;
      validateField(name);
    });
    fields[name].addEventListener("input", function () {
      if (name === "subject") subjectWasPrefilled = false;
      if (touched[name]) validateField(name); // l'erreur disparaît dès que la saisie devient valide
      if (name === "message") updateCounter();
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (isSending) return; // protection contre les doubles clics / doubles envois

    // Robot : le champ piège est rempli. On ne transmet rien et on reste silencieux.
    if (honeypot && honeypot.value) {
      showStatus("success", ["Thank you! Your message has been sent."]);
      resetForm();
      return;
    }

    var firstInvalid = validateAll();
    if (firstInvalid) {
      showStatus("error", ["Please correct the highlighted fields and try again."]);
      firstInvalid.focus();
      return;
    }

    if (Date.now() - loadedAt < MIN_FILL_TIME_MS) {
      showStatus("error", ["That was very fast! Please review your message and press send again."]);
      loadedAt = Date.now() - MIN_FILL_TIME_MS + 1500;
      return;
    }

    var wait = cooldownRemainingMs();
    if (wait > 0) {
      showStatus("error", ["You have just sent a message. Please wait " + Math.ceil(wait / 1000) + " seconds before sending another one."]);
      return;
    }

    hideStatus();
    setSending(true);

    window.ContactService.send(readValues())
      .then(function () {
        rememberSend();
        showStatus("success", ["Thank you! Your message has been sent. I will get back to you as soon as possible."]);
        resetForm();
      })
      .catch(function (error) {
        var code = (error && error.code) || "network";
        if (code === "not_configured") {
          console.warn("[contact-form] EmailJS is not configured: see README.md, section « Configurer le formulaire de contact ».");
        } else {
          console.error("[contact-form] send failed:", code, error && error.status, error && error.body);
        }
        showStatus("error", errorParts(code));
      })
      .then(function () {
        setSending(false);
      });
  });

  /* ---------- Pré-remplissage du sujet depuis les boutons de services / tarifs ---------- */
  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("a[data-subject]");
    if (!trigger) return;
    var current = fields.subject.value.trim();
    // On n'écrase jamais un sujet que le visiteur a écrit lui-même
    if (current === "" || subjectWasPrefilled) {
      fields.subject.value = trigger.getAttribute("data-subject");
      subjectWasPrefilled = true;
      if (touched.subject) validateField("subject");
    }
  });

  updateCounter();
})();
