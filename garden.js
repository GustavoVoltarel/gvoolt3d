(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const nav = byId('gardenNav');
  const menu = byId('menu-toggle');
  function displayMenu(open) {
    nav.classList.toggle('show', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => displayMenu(!nav.classList.contains('show')));
  document.addEventListener('click', event => { if (!menu.contains(event.target)) displayMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('show')) {
      displayMenu(false);
      menu.focus();
    }
  });

  const cards = [...document.querySelectorAll('[data-model]')];
  const filters = document.querySelector('.garden-filters');
  const buttons = filters.querySelectorAll('button');
  buttons.forEach(button => button.addEventListener('click', () => {
    const group = button.textContent.trim();
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    cards.forEach(card => {card.hidden = group !== 'Todos' && card.dataset.group !== group;});
    byId('count').textContent = cards.filter(c => !c.hidden).length + ' modelos · Orçamentos pelo WhatsApp. As plantas ilustram o uso dos cachepôs.';
  }));
  filters.hidden = false;
  const viewer = byId('viewer');
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
  const viewed = new Set();
  cards.forEach(card => {
    const id = card.dataset.model;
    const link = card.querySelector('a');
    link.dataset.productId = id;
    card.querySelector('button').addEventListener('click', () => {
      byId('viewTitle').textContent = card.querySelector('h3').textContent;
      const photo = card.querySelector('img').cloneNode(true);
      photo.loading = 'eager';
      byId('viewImage').replaceChildren(photo);
      byId('viewLink').replaceChildren(link.cloneNode(true));
      viewer.showModal();
      if (window.GVoltAnalytics?.consent === 'yes' && !viewed.has(id)) {
        viewed.add(id);
        window.GVoltAnalytics.track('product_view',id);
      }
    });
  });
})();
