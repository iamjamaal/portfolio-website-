document.getElementById('year').textContent = new Date().getFullYear();

// nav scrolled state
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// mobile menu toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function setNavOpen(isOpen) {
  navLinks.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  document.body.classList.toggle('menu-open', isOpen);

  if (window.innerWidth <= 720) {
    navLinks.setAttribute('aria-hidden', String(!isOpen));
  } else {
    navLinks.removeAttribute('aria-hidden');
  }

  if (isOpen && window.innerWidth <= 720) {
    navLinks.querySelector('a')?.focus();
  }
}

navToggle.addEventListener('click', () => {
  setNavOpen(!navLinks.classList.contains('open'));
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setNavOpen(false));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navLinks.classList.contains('open')) {
    setNavOpen(false);
    navToggle.focus();
    return;
  }

  if (event.key === 'Tab' && navLinks.classList.contains('open') && window.innerWidth <= 720) {
    const focusable = [navToggle, ...navLinks.querySelectorAll('a')];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
document.addEventListener('pointerdown', event => {
  if (
    navLinks.classList.contains('open') &&
    !nav.contains(event.target) &&
    window.innerWidth <= 720
  ) {
    setNavOpen(false);
  }
});
document.querySelectorAll('.project-card__case-link').forEach(link => {
  link.addEventListener('click', () => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target?.tagName === 'DETAILS') target.open = true;
  });
});

const projectCards = [...document.querySelectorAll('.project-card')];
const projectFilters = [...document.querySelectorAll('.projects__filter')];
const projectStatus = document.querySelector('.projects__status');

function updateProjectFilterCounts() {
  projectFilters.forEach(filter => {
    const category = filter.dataset.filter;
    const count = category === 'all'
      ? projectCards.length
      : projectCards.filter(card => card.dataset.category?.split(' ').includes(category)).length;
    const countNode = filter.querySelector('span');
    if (countNode) countNode.textContent = count;
  });
}

projectFilters.forEach(filter => {
  filter.addEventListener('click', () => {
    const category = filter.dataset.filter;
    let visibleCount = 0;

    projectFilters.forEach(button => {
      const active = button === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    projectCards.forEach(card => {
      const matches = category === 'all'
        || card.dataset.category?.split(' ').includes(category);
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    if (projectStatus) {
      projectStatus.textContent = `Showing ${visibleCount} project${visibleCount === 1 ? '' : 's'}`;
    }
  });
});

updateProjectFilterCounts();
window.addEventListener('resize', () => {
  if (window.innerWidth > 720 && navLinks.classList.contains('open')) {
    setNavOpen(false);
  }
  if (window.innerWidth > 720) {
    navLinks.removeAttribute('aria-hidden');
  } else if (!navLinks.classList.contains('open')) {
    navLinks.setAttribute('aria-hidden', 'true');
  }
});

if (window.innerWidth <= 720) {
  navLinks.setAttribute('aria-hidden', 'true');
}

// active link on scroll
if ('IntersectionObserver' in window) {
  const sections = document.querySelectorAll('main section[id]');
  const navAnchors = document.querySelectorAll('.nav__links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          const active = a.getAttribute('href') === `#${id}`;
          a.classList.toggle('active', active);
          if (active) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach(section => sectionObserver.observe(section));
}

// reveal on scroll
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) {
  document.querySelectorAll(
    '.about__grid, .experience__grid, .skills__grid, .projects__grid, .education__grid, .contact__grid, .stats__grid'
  ).forEach(el => el.classList.add('reveal', 'in'));
} else if ('IntersectionObserver' in window) {
  document.querySelectorAll(
    '.about__grid, .experience__grid, .skills__grid, .projects__grid, .education__grid, .contact__grid, .stats__grid'
  ).forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}

// animated stat counters
const counters = document.querySelectorAll('.stat__num');
if ('IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);

      if (prefersReducedMotion) {
        el.textContent = target;
        counterObserver.unobserve(el);
        return;
      }

      el.textContent = '0';
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(progress * target);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.6 });

  counters.forEach(el => counterObserver.observe(el));
} else {
  counters.forEach(el => {
    el.textContent = el.dataset.count;
  });
}
