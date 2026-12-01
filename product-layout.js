'use strict';
(() => {
  const dialog = document.getElementById('product-dialog');
  const layout = dialog.querySelector('.product-layout');
  const information = layout.querySelector('.product-information');
  const preferences = document.getElementById('product-preferences');
  const size = document.getElementById('pref-size');
  const price = document.getElementById('price-display');

  const heading = document.createElement('div');
  heading.className = 'product-heading';
  heading.append(document.getElementById('product-kicker'), document.getElementById('product-title'));

  const measure = document.createElement('div');
  measure.className = 'measure-choice';
  measure.append(preferences.querySelector('.eyebrow'), size.closest('label'),
    document.getElementById('special-size-label'), price);
  measure.querySelector('.eyebrow').textContent = 'Elegí tu medida';
  information.prepend(preferences);
  layout.prepend(heading, measure);

  function syncMeasure() {
    measure.hidden = preferences.hidden;
    price.hidden = size.value === '';
    if (price.hidden) price.textContent = '';
  }

  const originalShowProduct = showProduct;
  showProduct = function(...args) {
    originalShowProduct(...args);
    syncMeasure();
  };
  const originalShowFeatured = showFeatured;
  showFeatured = function(...args) {
    originalShowFeatured(...args);
    syncMeasure();
  };
  size.addEventListener('change', syncMeasure);
  syncMeasure();
})();


document.getElementById('modalities').addEventListener('click', (event) => {
  if (event.target.closest('button, a, input, select') || window.getSelection().toString()) return;
  const card = event.target.closest('.modality-v3');
  const trigger = card?.querySelector('[data-mode]');
  if (trigger) showProduct(trigger.dataset.mode);
});
