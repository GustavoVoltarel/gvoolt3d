(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const menu = byId('petNav');
  const toggle = byId('menu-toggle');
  function showMenu(open) {
    menu.classList.toggle('show', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => showMenu(!menu.classList.contains('show')));
  document.addEventListener('click', e => { if (!toggle.contains(e.target)) showMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('show')) {
      showMenu(false);
      toggle.focus();
    }
  });

  const notes = {
    simba: 'A patinha levantada e o brinquedo na base.',
    john: 'A cabeça inclinada e o focinho rosa.',
    pandora: 'O sorriso de boca aberta e o nariz rosado.',
    apolo: 'Uma faixa fina no focinho e a pontinha branca do rabo.',
    nuria: 'A bandana azul com flores pintadas à mão.',
    snoop: 'As orelhas caídas e a faixa branca entre os olhos.'
  };
  const choices = document.querySelectorAll('[data-pet]');
  const modes = document.querySelectorAll('[data-value]');
  const split = byId('split');
  const seen = new Set();
  let selected = 'simba';

  function trackComparison() {
    // Only catalogue identifiers, once per example in this page view.
    const analytics = window.GVoltAnalytics;
    if (analytics?.consent !== 'yes' || seen.has(selected)) return;
    seen.add(selected);
    analytics.track('pet_compare', selected);
  }

  function position(value) {
    split.value = value;
    split.parentElement.style.setProperty('--split', value + '%');
    split.setAttribute('aria-valuetext', value + '% da foto e ' + (100 - value) + '% da miniatura');
    document.querySelector('.divider').hidden = Number(value) === 0 || Number(value) === 100;
    modes.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.value === String(value))));
  }

  split.addEventListener('input', () => { position(split.value); trackComparison(); });
  modes.forEach(btn => btn.addEventListener('click', () => {
    position(btn.dataset.value);
    trackComparison();
  }));
  choices.forEach(btn => btn.addEventListener('click', () => {
    selected = btn.dataset.pet;
    const name = btn.textContent.trim();
    choices.forEach(other => other.setAttribute('aria-pressed', String(other === btn)));
    byId('photo').src = 'assets/pets/' + selected + '-foto.webp';
    byId('mini').src = 'assets/pets/' + selected + '-mini.webp';
    byId('photo').alt = 'Foto de referência de ' + name;
    byId('mini').alt = 'Miniatura de ' + name;
    byId('petNote').textContent = name + ' · ' + notes[selected];
    position(50);
    trackComparison();
  }));
  position(50);

  const form = byId('petForm');
  let started = false;
  function start() {
    if (started || window.GVoltAnalytics?.consent !== 'yes') return;
    started = true;
    window.GVoltAnalytics.track('custom_quote_start');
  }
  form.addEventListener('input', start);
  form.addEventListener('change', start);
  // Native GET in a new tab. Only the composed message has a name attribute.
  form.addEventListener('submit', () => {
    const name = byId('petName').value.trim();
    const details = byId('detail').value.trim();
    byId('message').value = [
      'Olá! Vi a página de pets da GVolt 3D e gostaria de um orçamento para uma miniatura.',
      'Pet: ' + byId('species').value,
      name && 'Nome do pet: ' + name,
      details && 'Detalhes: ' + details,
      'Podem me informar o valor e o prazo? Vou anexar as fotos por aqui.'
    ].filter(Boolean).join('\n');
    byId('feedback').textContent = 'Se a conversa não abrir, use o link direto do WhatsApp nesta seção.';
    start();
    window.GVoltAnalytics?.track('custom_quote_submit');
    window.GVoltAnalytics?.track('whatsapp_click');
  });
  form.hidden = false;
})();
