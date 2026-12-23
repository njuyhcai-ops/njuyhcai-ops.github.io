(() => {
  'use strict';

  const menuToggle = document.querySelector('.menu-toggle');
  const sidebar = document.getElementById('site-nav');
  const navClose = sidebar ? sidebar.querySelector('.nav-close') : null;
  const mobileQuery = window.matchMedia('(max-width: 880px)');

  if (menuToggle && sidebar && navClose) {
    const setMenu = (open, options = {}) => {
      const isMobile = mobileQuery.matches;
      const willOpen = Boolean(open && isMobile);

      sidebar.classList.toggle('is-open', willOpen);
      menuToggle.setAttribute('aria-expanded', String(willOpen));

      if (isMobile) {
        sidebar.toggleAttribute('inert', !willOpen);
      } else {
        sidebar.removeAttribute('inert');
      }

      if (willOpen && options.focusClose) {
        navClose.focus();
      }
      if (!willOpen && options.returnFocus) {
        menuToggle.focus();
      }
    };

    const syncMenu = () => setMenu(false);

    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', syncMenu);
    } else {
      mobileQuery.addListener(syncMenu);
    }

    syncMenu();

    menuToggle.addEventListener('click', () => {
      const willOpen = mobileQuery.matches && !sidebar.classList.contains('is-open');
      setMenu(willOpen, { focusClose: true });
    });

    navClose.addEventListener('click', () => {
      setMenu(false, { returnFocus: true });
    });

    sidebar.querySelectorAll('nav a').forEach((link) => {
      link.addEventListener('click', () => {
        if (mobileQuery.matches) setMenu(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
        setMenu(false, { returnFocus: true });
      }
    });
  }

  const navLinks = Array.from(
    document.querySelectorAll('.sidebar nav a[href^="#"]')
  );
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  const updateActiveLink = () => {
    if (!sections.length) return;

    const threshold = window.scrollY + 120;
    let current = sections[0].id;

    for (const section of sections) {
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= threshold) current = section.id;
    }

    const root = document.documentElement;
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
      current = sections[sections.length - 1].id;
    }

    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  window.addEventListener('resize', updateActiveLink);
  updateActiveLink();
})();
