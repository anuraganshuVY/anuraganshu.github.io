const root = document.documentElement;
const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
menu.hidden = theme.hidden = false;
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
theme.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', dark);
  try { localStorage.theme = root.dataset.theme; } catch {}
});
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  if (open) document.querySelector('#nav a').focus();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

const form = document.querySelector('#filters');
if (form) {
  const search = document.querySelector('#q');
  const topic = document.querySelector('#topic');
  const year = document.querySelector('#year');
  const tabs = [...form.querySelectorAll('[data-status]')];
  const simplify = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const entries = [...document.querySelectorAll('.paper')].map(row => ({
    row, text: simplify(row.querySelector('.citation').textContent + ' ' + row.dataset.ids)
  }));
  let status = '';
  function update() {
    const words = simplify(search.value.trim()).split(/\s+/);
    let count = 0;
    tabs.forEach(tab => tab.setAttribute('aria-pressed', tab.dataset.status === status));
    for (const {row, text} of entries) {
      const data = row.dataset;
      row.hidden = (status && status !== data.status)
        || (topic.value && !data.topic.split('|').includes(topic.value))
        || (year.value && year.value !== data.year)
        || !words.every(word => text.includes(word));
      if (!row.hidden) count++;
    }
    for (const section of document.querySelectorAll('.year')) {
      section.hidden = !section.querySelector('.paper:not([hidden])');
    }
    document.querySelector('#total').textContent = count + (count === 1 ? ' paper' : ' papers');
    document.querySelector('#empty').hidden = count > 0;
    form.querySelector('[type=reset]').hidden = !(status || topic.value || year.value || search.value);
  }
  tabs.forEach(tab => tab.addEventListener('click', () => {
    status = tab.dataset.status;
    update();
  }));
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {
    event.preventDefault();
    search.value = topic.value = year.value = '';
    status = '';
    update();
    search.focus();
  });
  form.hidden = false;
  update();
}

// Only add keyboard stops to equations that actually need horizontal scrolling.
if ('ResizeObserver' in window) {
  const resize = new ResizeObserver(entries => {
    for (const {target} of entries) {
      if (target.scrollWidth > target.clientWidth + 1) target.tabIndex = 0;
      else target.removeAttribute('tabindex');
    }
  });
  document.querySelectorAll('.formula,.inline-math').forEach(node => resize.observe(node));
}
