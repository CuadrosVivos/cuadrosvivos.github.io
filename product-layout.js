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
  information.prepend(document.getElementById('product-description'), document.getElementById('delivery-note'), preferences);
  layout.prepend(heading, measure);

  const mobilePicker = document.createElement('div');
  mobilePicker.className = 'mobile-size-picker';
  const sizeTrigger = document.createElement('button');
  sizeTrigger.type = 'button';
  sizeTrigger.className = 'mobile-size-trigger';
  sizeTrigger.setAttribute('aria-haspopup', 'listbox');
  sizeTrigger.setAttribute('aria-expanded', 'false');
  sizeTrigger.setAttribute('aria-controls', 'mobile-size-options');
  sizeTrigger.setAttribute('aria-label', 'Elegí una medida');
  const sizeList = document.createElement('div');
  sizeList.id = 'mobile-size-options';
  sizeList.className = 'mobile-size-options';
  sizeList.setAttribute('role', 'listbox');
  sizeList.setAttribute('aria-label', 'Medidas disponibles');
  sizeList.hidden = true;
  mobilePicker.append(sizeTrigger, sizeList);
  size.after(mobilePicker);

  function closeSizes() {
    sizeList.hidden = true;
    sizeTrigger.setAttribute('aria-expanded', 'false');
  }

  function renderMobileSizes() {
    sizeTrigger.textContent = size.selectedOptions[0]?.textContent || 'Elegí una medida';
    sizeList.replaceChildren();
    for (const option of size.options) {
      if (option.value === '') continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mobile-size-option';
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', String(option.selected));
      button.tabIndex = -1;
      button.textContent = option.textContent.replace(/ cm/g, '').replace(/ × /g, '×');
      if (/paneles|conjunto/i.test(button.textContent)) button.classList.add('panel-size-option');
      button.addEventListener('click', () => {
        size.value = option.value;
        closeSizes();
        size.dispatchEvent(new Event('change', {bubbles:true}));
        sizeTrigger.focus({preventScroll:true});
      });
      sizeList.append(button);
    }
  }

  sizeTrigger.addEventListener('click', () => {
    const opening = sizeList.hidden;
    sizeList.hidden = !opening;
    sizeTrigger.setAttribute('aria-expanded', String(opening));
  });
  sizeTrigger.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    sizeList.hidden = false;
    sizeTrigger.setAttribute('aria-expanded', 'true');
    (sizeList.querySelector('[aria-selected="true"]') || sizeList.firstElementChild)?.focus();
  });
  mobilePicker.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !sizeList.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closeSizes();
      sizeTrigger.focus();
      return;
    }
    if (!event.target.matches('.mobile-size-option')) return;
    const options = [...sizeList.children];
    const index = options.indexOf(event.target);
    const next = {ArrowDown: Math.min(index + 1, options.length - 1),
      ArrowUp: Math.max(index - 1, 0), Home: 0, End: options.length - 1}[event.key];
    if (next !== undefined) {
      event.preventDefault();
      options[next].focus();
    }
  });
  dialog.addEventListener('click', (event) => {
    if (!mobilePicker.contains(event.target)) closeSizes();
  });
  dialog.addEventListener('close', closeSizes);

  function syncMeasure() {
    measure.hidden = preferences.hidden;
    closeSizes();
    renderMobileSizes();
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
