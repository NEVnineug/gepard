/*
 * Lead-form configuration.
 *
 * formEndpoint — URL that receives a POST with JSON body:
 *   { name, phone, service, message, car, page, pageTitle, source, createdAt }
 * Works with Formspree, Make / n8n / Zapier webhooks, Google Apps Script, a CRM webhook,
 * or your own Telegram-bot relay. Leave empty to use the e-mail fallback (opens the
 * visitor's mail app with a pre-filled request to fallbackEmail).
 */
window.GEPARD_CONFIG = {
  formEndpoint: '',
  fallbackEmail: 'service@gepard.org.ua',
};
