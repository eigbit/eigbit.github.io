// Retain the gallery's existing visitor marker and Vercount-only reporting.
(() => {
  const box = document.getElementById('traffic');
  if (!box || !location.pathname.startsWith('/astra/')) return;

  const slot = document.createElement('div');
  slot.id = 'traffic';
  box.replaceWith(slot);

  const script = document.createElement('script');
  script.src = '/visit-counter.js?v=2a1beae13689';
  script.dataset.project = 'astra';
  script.dataset.target = '#traffic';
  script.dataset.uvKey = 'astra3d.firstSeen';
  script.dataset.primaryOnly = 'true';
  document.head.append(script);
})();
