// The existing handoff endpoint writes to support_cases, not the AI chat or order tables.
(function () {
  'use strict';
  function validate(fields) {
    if (!['6','12'].includes(fields.months)) return 'months';
    if (!/^[1-9]\d{1,4}$/.test(fields.quantity)) return 'quantity';
    if (!fields.company || fields.company.length > 120) return 'company';
    if (!fields.contact || fields.contact.length > 100) return 'contact';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) || fields.email.length > 200) return 'email';
    if (fields.phone && (!/^[+\d\s().-]{5,40}$/.test(fields.phone) || fields.phone.replace(/\D/g,'').length < 5)) return 'phone';
    if (fields.notes.length > 500) return 'notes';
    if (fields.consent !== 'on') return 'consent';
  }

  function caseData(fields, language, sessionId) {
    const {company, contact, email, quantity, months, phone, notes} = fields;
    const subject = 'Offertförfrågan · ' + company + ' · ' + quantity + ' st · ' + months + ' mån';
    const details = [
      'Företag: ' + company, 'Kontaktperson: ' + contact, 'E-post: ' + email,
      phone && 'Telefon: ' + phone, 'Antal licenser: ' + quantity, 'Licenstid: ' + months + ' månader',
      notes && 'Önskemål: ' + notes
    ].filter(Boolean);
    return {action:'handoff', sessionId, language, name:contact, email, subject,
      consent:fields.consent === 'on', messages:details.map(content => ({role:'user', content}))};
  }

  function emailText(fields, language) {
    const labels = {
      sv:['Företag','Kontaktperson','E-post','Telefon','Antal licenser','Licenstid (månader)','Önskemål'],
      en:['Company','Contact person','Email','Phone','Number of licences','Duration (months)','Other requests'],
      es:['Empresa','Persona de contacto','Correo electrónico','Teléfono','Número de licencias','Duración (meses)','Otras solicitudes']
    }[language];
    return ['company','contact','email','phone','quantity','months','notes']
      .map((key,i) => fields[key] && labels[i] + ': ' + fields[key]).filter(Boolean).join('\r\n');
  }

  async function request(config, payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), payload ? 12000 : 3500);
    try {
      const response = await fetch(config.supabaseUrl + '/functions/v1/kavora-chat', {
        method: payload ? 'POST' : 'OPTIONS',
        credentials:'omit', referrerPolicy:'no-referrer', redirect:'error',
        signal:controller.signal,
        headers: payload ? {'Content-Type':'application/json', apikey:config.publishableKey} : {},
        body: payload ? JSON.stringify(payload) : undefined
      });
      if (!payload) return response.status === 204;
      if (response.status !== 201) return false;
      const reply = await response.json();
      return reply?.ok === true && typeof reply.caseId === 'string' &&
        /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(reply.caseId);
    } catch {
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {validate, caseData, emailText, request};
    return;
  }
  const get = id => document.getElementById(id);
  const form = get('quote-form'), submit = get('submit-quote'), status = get('quote-status');
  const draft = get('quote-draft'), message = get('quote-text'), link = get('open-email');
  const copy = get('copy-quote'), copyLabel = copy.textContent;
  const config = window.KAVOR_ACCOUNT_CONFIG;
  const language = document.documentElement.lang;
  let direct = false, started = false, busy = false;

  // Re-enable only after a quote can be received AND opened in Kavor Admin.
  // An OPTIONS response alone does not establish that staff have regained access.
  const adminDeliveryVerified = false;
  if (adminDeliveryVerified && config?.supabaseUrl && config.publishableKey && window.crypto?.randomUUID) {
    request(config).then(available => {
      if (!available || started) return;
      direct = true;
      get('email-info').hidden = true;
      submit.textContent = submit.dataset.send;
    });
  }

  function clearDraft() {
    draft.hidden = true;
    message.value = '';
    link.removeAttribute('href');
    copy.textContent = copyLabel;
    status.textContent = '';
  }
  function showDraft(fields, text) {
    status.textContent = text;
    const body = emailText(fields, language);
    message.value = body;
    link.href = 'mailto:info@kavor.se?subject=' + encodeURIComponent(link.dataset.subject)
      + '&body=' + encodeURIComponent(body);
    draft.hidden = false;
    status.focus();
  }
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      copy.textContent = copy.dataset.copied;
    } catch {
      message.focus();
      message.select();
      status.textContent = copy.dataset.manual;
    }
  });

  form.addEventListener('input', event => {
    started = true;
    event.target.setCustomValidity('');
    clearDraft();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    started = true;
    clearDraft();
    const fields = Object.fromEntries([...new FormData(form)].map(([key,v]) => [key, v.trim()]));
    const invalid = validate(fields);
    if (invalid) {
      const field = form.querySelector('[name="' + invalid + '"]');
      field.setCustomValidity(status.dataset.invalid);
      field.reportValidity();
      return;
    }
    if (!direct) {
      showDraft(fields, status.dataset.ready);
      return;
    }
    busy = true;
    for (const control of form.elements) control.disabled = true;
    submit.textContent = submit.dataset.pending;
    const saved = await request(config, caseData(fields, language, crypto.randomUUID()));
    if (saved) {
      form.reset();
      form.hidden = true;
      status.textContent = status.dataset.sent;
      status.focus();
    } else {
      direct = false;
      get('email-info').hidden = false;
      submit.textContent = prepareLabel;
      for (const control of form.elements) control.disabled = false;
      showDraft(fields, status.dataset.failed);
    }
    busy = false;
  });
  const prepareLabel = submit.textContent;
  form.hidden = false;
})();
