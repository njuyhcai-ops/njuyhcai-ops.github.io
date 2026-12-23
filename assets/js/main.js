/* ==========================================================================
   蔡易航 · Yihang Cai — personal homepage interactions
   Zero dependencies. Progressive enhancement on top of a fully readable page.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var doc = document;
  var $ = function (selector, context) {
    return (context || doc).querySelector(selector);
  };
  var $$ = function (selector, context) {
    return Array.prototype.slice.call((context || doc).querySelectorAll(selector));
  };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ----------------------------- Theme -------------------------------- */
  var THEME_KEY = 'cy-theme';
  var themeToggle = $('.theme-toggle');
  var themeColor = $('#themeColor');
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  var activeTheme = root.dataset.theme === 'dark' ? 'dark' : 'light';

  function readSavedTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch (error) {
      return null;
    }
  }

  function applyTheme(theme, persist) {
    activeTheme = theme === 'dark' ? 'dark' : 'light';
    root.dataset.theme = activeTheme;

    if (themeColor) {
      themeColor.setAttribute('content', activeTheme === 'dark' ? '#0e161b' : '#f3eee4');
    }

    if (themeToggle) {
      var next = activeTheme === 'dark' ? '浅色' : '深色';
      var label = '切换到' + next + '模式';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
      themeToggle.setAttribute('aria-pressed', activeTheme === 'dark' ? 'true' : 'false');
    }

    if (persist) {
      try {
        window.localStorage.setItem(THEME_KEY, activeTheme);
      } catch (error) {
        /* Private mode or storage disabled: the toggle still works for this visit. */
      }
    }
  }

  applyTheme(activeTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      applyTheme(activeTheme === 'dark' ? 'light' : 'dark', true);
    });
  }

  var onSystemThemeChange = function (event) {
    if (!readSavedTheme()) {
      applyTheme(event.matches ? 'dark' : 'light', false);
    }
  };

  if (typeof systemDark.addEventListener === 'function') {
    systemDark.addEventListener('change', onSystemThemeChange);
  } else if (typeof systemDark.addListener === 'function') {
    systemDark.addListener(onSystemThemeChange);
  }

  /* -------------------------- Mobile menu ----------------------------- */
  var menuToggle = $('.menu-toggle');
  var menu = $('#site-menu');

  if (menuToggle && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    };

    menuToggle.addEventListener('click', function () {
      setMenu(!menu.classList.contains('is-open'));
    });

    $$('a', menu).forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    doc.addEventListener('click', function (event) {
      if (!menu.classList.contains('is-open')) {
        return;
      }
      if (!menu.contains(event.target) && !menuToggle.contains(event.target)) {
        setMenu(false);
      }
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860 && menu.classList.contains('is-open')) {
        setMenu(false);
      }
    }, { passive: true });
  }

  /* ---------------------- Reveal on scrolling -------------------------- */
  var revealItems = $$('.reveal');

  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.06
    });

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  /* ------------------ Header, progress & active nav -------------------- */
  var header = $('.site-header');
  var progressBar = $('#scrollProgress');
  var navLinks = $$('.nav-links [data-nav]');
  var navSections = navLinks
    .map(function (link) {
      var hash = link.getAttribute('href') || '';
      return hash.charAt(0) === '#' ? doc.getElementById(hash.slice(1)) : null;
    })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateOnScroll() {
    var scrollTop = window.pageYOffset || root.scrollTop || 0;

    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 18);
    }

    if (progressBar) {
      var maxScroll = root.scrollHeight - window.innerHeight;
      var progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }

    if (navSections.length) {
      var marker = window.innerHeight * 0.36;
      var currentId = '';
      navSections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= marker) {
          currentId = section.id;
        }
      });
      if (window.innerHeight + scrollTop >= root.scrollHeight - 4) {
        currentId = 'contact';
      }
      setActiveNav(currentId);
    }
  }

  var scrollQueued = false;
  function requestScrollUpdate() {
    if (scrollQueued) {
      return;
    }
    scrollQueued = true;
    window.requestAnimationFrame(function () {
      scrollQueued = false;
      updateOnScroll();
    });
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  window.addEventListener('load', requestScrollUpdate, { once: true });
  updateOnScroll();

  /* ------------------------- Email copy button ------------------------- */
  var toast = $('#toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  function copyWithFallback(text, previousFocus) {
    var area = doc.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    area.style.opacity = '0';
    doc.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, text.length);

    var copied = false;
    try {
      copied = doc.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    area.remove();

    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus({ preventScroll: true });
    }
    return copied;
  }

  function copyText(text, trigger) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return copyWithFallback(text, trigger);
      });
    }
    return Promise.resolve(copyWithFallback(text, trigger));
  }

  $$('[data-copy]').forEach(function (button) {
    var resetTimer = null;
    var textLabel = $('.copy-text', button);
    var originalLabel = button.getAttribute('aria-label') || '复制邮箱地址';
    var originalText = textLabel ? textLabel.textContent : '';

    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy') || '';
      if (!value) {
        return;
      }

      copyText(value, button).then(function (copied) {
        if (copied) {
          button.classList.add('is-copied');
          button.setAttribute('aria-label', '已复制学术邮箱地址');
          if (textLabel) {
            textLabel.textContent = '已复制';
          }
          showToast('学术邮箱已复制');
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(function () {
            button.classList.remove('is-copied');
            button.setAttribute('aria-label', originalLabel);
            if (textLabel) {
              textLabel.textContent = originalText;
            }
          }, 2000);
        } else {
          showToast('复制失败，请手动选择邮箱');
        }
      });
    });
  });

  /* ------------------------------- Year -------------------------------- */
  var currentYear = String(new Date().getFullYear());
  $$('[data-year]').forEach(function (node) {
    node.textContent = currentYear;
  });
})();
