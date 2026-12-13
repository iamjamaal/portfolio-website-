// Keeps the footer year current and marks the section in view in the nav.
document.getElementById('year').textContent = new Date().getFullYear();

const links = [...document.querySelectorAll('.site-header nav a[href^="#"]:not(.button)')];
const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
// Above the first section (the hero) no nav link should look current.
function clearAtTop() {
  if (targets.length && window.scrollY < targets[0].offsetTop - window.innerHeight * 0.35) {
    links.forEach(a => a.removeAttribute('aria-current'));
  }
}
function mark(id) {
  links.forEach(a => {
    if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
if ('IntersectionObserver' in window && targets.length) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      mark(entry.target.id);
    });
    clearAtTop();
  }, { rootMargin: '-35% 0px -55% 0px' });
  targets.forEach(t => observer.observe(t));
}

// At the very bottom the short last section can never reach the observer band, so mark it directly.
window.addEventListener('scroll', () => {
  clearAtTop();
  if (targets.length && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    mark(targets[targets.length - 1].id);
  }
}, { passive: true });

// Copy-email button: shown only when JS and the clipboard API are available.
(function () {
  const btn = document.getElementById('copy-mail');
  const mail = document.getElementById('mail');
  const status = document.getElementById('copy-status');
  if (!btn || !mail || !navigator.clipboard) return;
  btn.hidden = false;
  const label = btn.textContent;
  let timer;
  const say = (msg, isError) => {
    status.textContent = msg;
    status.classList.toggle('is-error', !!isError);
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; btn.textContent = label; }, isError ? 6000 : 2500);
  };
  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(mail.textContent.trim()).then(
      () => { btn.textContent = 'Copied'; say('Email address copied.', false); },
      () => say('Could not copy. Select the address above instead.', true)
    );
  });
})();
clearAtTop();

// Print: open collapsed "How it was built" panels, then restore them.
(function () {
  let opened = [];
  window.addEventListener('beforeprint', () => {
    opened = [...document.querySelectorAll('details:not([open])')];
    opened.forEach(d => { d.open = true; });
  });
  window.addEventListener('afterprint', () => { opened.forEach(d => { d.open = false; }); opened = []; });
})();
