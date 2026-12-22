(() => {
  'use strict';
  function draft({name='',email='',message=''} = {}) {
    const clean = value => String(value ?? '').trim();
    const body = 'Name: ' + (clean(name)||'-') + '\nEmail: ' + (clean(email)||'-') + '\n\n' + clean(message);
    return 'mailto:jourhelp@icloud.com?subject='+encodeURIComponent('JourPapers contact request')+'&body='+encodeURIComponent(body);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { draft };
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.jp-contact-form').forEach(form => form.addEventListener('submit', event => {
    event.preventDefault();
    // Independent of the simulated dossier scanner and all save data.
    const values = Object.fromEntries(new FormData(form));
    window.location.href = draft(values);
  }));
})();
