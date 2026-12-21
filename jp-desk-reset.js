(() => {
  'use strict';
  const selector = '[data-jp-desk-reset]';
  const chores = [
    { id: 'tabs', title: 'Used page tabs', action: 'Peel off old tabs', done: 'Old tabs peeled away', detail: 'Loose tabs on the desk only. Your evidence tabs stay right where you left them.', art: '<i></i><i></i><i></i>' },
    { id: 'ink', title: 'Stamp pad', action: 'Refill the stamp pad', done: 'Stamp pad refilled', detail: 'Top up the rose ink and close the little case.', art: '<i></i><i></i>' },
    { id: 'paper', title: 'Scanner tray', action: 'Restock the scanner', done: 'Scanner paper restocked', detail: 'Slide a fresh stack of cover sheets into the feed tray.', art: '<i></i><i></i><i></i>' },
    { id: 'trays', title: 'Sorting trays', action: 'Straighten the trays', done: 'Sorting trays straightened', detail: 'Nudge the inbox, review tray and outbox into a neat row.', art: '<i></i><i></i><i></i>' }
  ];
  let dialog;
  let previousFocus;
  const completed = new Set();

  function renderStatus(lastAction = '') {
    const status = dialog.querySelector('.jp-reset-status');
    const count = completed.size;
    const message = count === chores.length
      ? 'All four chores done. Take a breath or head back to your desk.'
      : (count + ' of ' + chores.length + ' done. No need to finish all four.');
    status.textContent = lastAction ? lastAction + '. ' + message : message;
    dialog.querySelector('.jp-reset-restart').hidden = count === 0;
  }
  function reset() {
    completed.clear();
    for (const card of dialog.querySelectorAll('.jp-reset-card')) {
      const chore = chores.find(item => item.id === card.dataset.chore);
      card.classList.remove('is-done');
      const button = card.querySelector('button');
      button.removeAttribute('aria-disabled');
      button.textContent = chore.action;
    }
    renderStatus();
  }
  function makeDialog() {
    const element = document.createElement('dialog');
    element.id = 'jp-desk-reset';
    element.setAttribute('aria-labelledby', 'jp-reset-title');
    element.setAttribute('aria-describedby', 'jp-reset-intro');
    element.innerHTML = `
      <div class="jp-reset-heading">
        <p>Records Bureau · Desk care</p>
        <h2 id="jp-reset-title" tabindex="-1">A little desk reset</h2>
        <p id="jp-reset-intro">Tidy a few things between dossiers, in any order. Nothing here changes your paperwork or progress.</p>
      </div>
      <div class="jp-reset-grid">${chores.map(chore => `
        <section class="jp-reset-card" data-chore="${chore.id}" aria-labelledby="jp-reset-${chore.id}-title">
          <div class="jp-reset-art" aria-hidden="true">${chore.art}</div>
          <div class="jp-reset-copy">
            <h3 id="jp-reset-${chore.id}-title">${chore.title}</h3>
            <p>${chore.detail}</p>
          </div>
          <button class="jp-reset-action" type="button">${chore.action}</button>
        </section>`).join('')}</div>
      <p class="jp-reset-status" role="status" aria-atomic="true"></p>
      <div class="jp-reset-footer">
        <button class="jp-reset-restart secondary" type="button" hidden>Start the ritual over</button>
        <form method="dialog"><button class="primary">Back to paperwork</button></form>
      </div>`;
    element.addEventListener('click', event => {
      const trigger = event.target.closest('button');
      if (!trigger) return;
      if (trigger.classList.contains('jp-reset-restart')) {
        reset();
        element.querySelector('.jp-reset-action').focus();
        return;
      }
      if (!trigger.classList.contains('jp-reset-action')) return;
      const card = trigger.closest('.jp-reset-card');
      const chore = chores.find(item => item.id === card.dataset.chore);
      if (!chore || completed.has(chore.id)) return;
      completed.add(chore.id);
      card.classList.add('is-done');
      // Keep the focused control in place and announce its new state.
      trigger.setAttribute('aria-disabled', 'true');
      trigger.textContent = '✓ ' + chore.done;
      renderStatus(chore.done);
    });
    element.addEventListener('close', () => {
      if (previousFocus && previousFocus.isConnected) previousFocus.focus({preventScroll: true});
      previousFocus = null;
    });
    document.body.append(element);
    return element;
  }
  function open(trigger) {
    dialog = dialog || makeDialog();
    if (dialog.open) return;
    previousFocus = trigger && typeof trigger.focus === 'function' ? trigger : document.activeElement;
    reset();
    dialog.showModal();
    dialog.querySelector('#jp-reset-title').focus({preventScroll: true});
    dialog.scrollTop = 0;
  }
  document.addEventListener('click', event => {
    const trigger = event.target instanceof Element && event.target.closest(selector);
    if (!trigger) return;
    event.preventDefault();
    open(trigger);
  });
  window.JPDeskReset = Object.freeze({ open });
})();
