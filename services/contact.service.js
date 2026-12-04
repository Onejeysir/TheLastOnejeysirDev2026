/**
 * contact.service.js : envoi réel du message par e-mail via l'API REST d'EmailJS.
 *
 * - Aucune donnée secrète ici : seules les valeurs publiques de config/emailjs.config.js sont utilisées.
 * - Le destinataire (jeysonudalric150@gmail.com) est défini dans le MODÈLE EmailJS, pas dans ce code :
 *   personne ne peut donc détourner le formulaire pour écrire à une autre adresse.
 * - En cas d'échec, une ContactError typée est levée (jamais de faux succès).
 *
 * API : window.ContactService.send({ name, email, subject, message }) -> Promise
 */
(function (global) {
  "use strict";

  var ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
  var TIMEOUT_MS = 15000;

  /** Erreur d'envoi avec un code lisible par l'interface (voir contact-form.js). */
  function ContactError(code, details) {
    this.name = "ContactError";
    this.code = code; // not_configured | timeout | network | rate_limited | rejected | server
    this.status = details && details.status;
    this.body = details && details.body;
    this.message = "Contact form error: " + code;
  }
  ContactError.prototype = Object.create(Error.prototype);
  ContactError.prototype.constructor = ContactError;

  function getConfig() {
    var cfg = global.PORTFOLIO_CONFIG && global.PORTFOLIO_CONFIG.emailjs;
    if (!cfg) return null;
    var values = [cfg.publicKey, cfg.serviceId, cfg.templateId];
    var ok = values.every(function (v) {
      return typeof v === "string" && v.trim() !== "" && !/^YOUR_/i.test(v.trim());
    });
    return ok ? cfg : null;
  }

  function isConfigured() {
    return getConfig() !== null;
  }

  function send(payload) {
    var cfg = getConfig();
    if (!cfg) return Promise.reject(new ContactError("not_configured"));

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timedOut = false;
    var timer = setTimeout(function () {
      timedOut = true;
      if (controller) controller.abort();
    }, TIMEOUT_MS);

    var body = {
      service_id: cfg.serviceId,
      template_id: cfg.templateId,
      user_id: cfg.publicKey,
      template_params: {
        from_name: payload.name,
        from_email: payload.email,
        reply_to: payload.email,
        subject: payload.subject,
        message: payload.message,
        sent_from: global.location.href,
      },
    };

    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined,
    })
      .then(function (response) {
        if (response.ok) return;
        return response
          .text()
          .catch(function () {
            return "";
          })
          .then(function (text) {
            var code = response.status === 429 ? "rate_limited" : response.status >= 500 ? "server" : "rejected";
            throw new ContactError(code, { status: response.status, body: text });
          });
      })
      .catch(function (error) {
        if (error instanceof ContactError) throw error;
        throw new ContactError(timedOut ? "timeout" : "network");
      })
      .then(
        function (result) {
          clearTimeout(timer);
          return result;
        },
        function (error) {
          clearTimeout(timer);
          throw error;
        }
      );
  }

  global.ContactService = { send: send, isConfigured: isConfigured, ContactError: ContactError };
})(window);
