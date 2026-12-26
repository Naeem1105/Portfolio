/* ==========================================================================
   Naeem Ahmed — Data & Business Analyst Portfolio
   Classic Vanilla JavaScript (defer, no ES modules, offline/file:// safe)
   ========================================================================== */

(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.add('js-enabled');

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     Utility: Toast notification
     ------------------------------------------------------------------------ */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  var footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Theme Toggle (persisted in localStorage)
     ------------------------------------------------------------------------ */
  var THEME_KEY = 'naeem-portfolio-theme';
  var themeToggle = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var threeThemeUpdater = null;

  function applyTheme(theme) {
    var next = theme === 'light' ? 'light' : 'dark';
    docEl.setAttribute('data-theme', next);
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
    if (themeMeta) {
      themeMeta.setAttribute('content', next === 'dark' ? '#0B1026' : '#F3F6FE');
    }
    if (typeof threeThemeUpdater === 'function') {
      threeThemeUpdater(next);
    }
  }

  applyTheme(docEl.getAttribute('data-theme') || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = docEl.getAttribute('data-theme') || 'dark';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        /* ignore storage restrictions */
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Menu Drawer
     ------------------------------------------------------------------------ */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !isOpen;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });

    mobileDrawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        setDrawerOpen(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Progress Bar, Header Elevation & Back-to-Top
     ------------------------------------------------------------------------ */
  var scrollProgress = document.getElementById('scroll-progress');
  var siteHeader = document.getElementById('site-header');
  var backToTop = document.getElementById('back-to-top');
  var scrollTicking = false;

  function updateScrollUI() {
    var scrollY = window.pageYOffset || docEl.scrollTop || 0;
    var maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    var ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

    if (scrollProgress) {
      scrollProgress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 18);
    }
    if (backToTop) {
      backToTop.hidden = scrollY < 460;
    }
    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Active Section Highlight (IntersectionObserver)
     ------------------------------------------------------------------------ */
  var sectionIds = ['about', 'experience', 'skills', 'projects', 'education', 'contact'];
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-link, .mobile-nav-link')
  );

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      var active = href === '#' + id;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    var activeObserver = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) { return entry.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
        if (visible.length > 0 && visible[0].target.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5]
      }
    );

    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) activeObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     6. Scroll Reveal & Self-Drawing Experience Timeline
     ------------------------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var timelineEl = document.getElementById('experience-timeline');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    if (timelineEl) timelineEl.classList.add('is-drawn');
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });

    if (timelineEl) {
      var timelineObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              timelineEl.classList.add('is-drawn');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.18 }
      );
      timelineObserver.observe(timelineEl);
    }
  }

  /* Subtle optional GSAP hero polish (only if CDN loaded & motion allowed) */
  if (window.gsap && !prefersReducedMotion) {
    try {
      window.gsap.from('.hero-content > *', {
        y: 16,
        opacity: 0.85,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      });
    } catch (e) {
      /* ignore optional GSAP errors */
    }
  }

  /* ------------------------------------------------------------------------
     7. KPI Count-Up (strictly factual data-count-target values)
     ------------------------------------------------------------------------ */
  function formatCount(val, format) {
    if (format === 'comma') {
      return Math.round(val).toLocaleString('en-US');
    }
    return String(Math.round(val));
  }

  function animateCounter(el) {
    if (!el || el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    var target = parseFloat(el.dataset.countTarget);
    if (isNaN(target)) return;
    var prefix = el.dataset.countPrefix || '';
    var suffix = el.dataset.countSuffix || '';
    var format = el.dataset.countFormat || '';

    if (prefersReducedMotion) {
      el.textContent = prefix + formatCount(target, format) + suffix;
      return;
    }

    var duration = target > 100 ? 1150 : 760;
    var startTime = null;

    function tick(now) {
      if (startTime === null) startTime = now;
      var progress = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = target * eased;
      el.textContent = prefix + formatCount(current, format) + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = prefix + formatCount(target, format) + suffix;
      }
    }
    window.requestAnimationFrame(tick);
  }

  var heroCounters = Array.prototype.slice.call(
    document.querySelectorAll('.hero-kpi-bar [data-count-target]')
  );
  if ('IntersectionObserver' in window) {
    var kpiObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    heroCounters.forEach(function (c) { kpiObserver.observe(c); });
  } else {
    heroCounters.forEach(animateCounter);
  }

  /* ------------------------------------------------------------------------
     8. Typing Effect for Roles
     ------------------------------------------------------------------------ */
  var typingEl = document.getElementById('typing-text');
  var phrases = [
    'Power BI Dashboards & DAX',
    'SQL & Pipeline Analytics',
    'Requirements & Stakeholder Alignment',
    'Excel & Python Reporting'
  ];

  if (typingEl && !prefersReducedMotion) {
    var phraseIdx = 0;
    var charIdx = phrases[0].length;
    var deleting = true;

    function typeLoop() {
      var word = phrases[phraseIdx];
      if (!deleting) {
        charIdx++;
        typingEl.textContent = word.slice(0, charIdx);
        if (charIdx === word.length) {
          deleting = true;
          setTimeout(typeLoop, 1900);
          return;
        }
        setTimeout(typeLoop, 54);
      } else {
        charIdx--;
        typingEl.textContent = word.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          setTimeout(typeLoop, 320);
          return;
        }
        setTimeout(typeLoop, 28);
      }
    }
    setTimeout(typeLoop, 2200);
  }

  /* ------------------------------------------------------------------------
     9. Desktop Cursor Glow, Magnetic Buttons & 3D Tilt Cards
     ------------------------------------------------------------------------ */
  if (hasFinePointer && !prefersReducedMotion) {
    /* Cursor Glow */
    var cursorGlow = document.getElementById('cursor-glow');
    if (cursorGlow) {
      var gx = -500;
      var gy = -500;
      var tx = -500;
      var ty = -500;
      var glowRaf = null;

      function updateGlow() {
        gx += (tx - gx) * 0.16;
        gy += (ty - gy) * 0.16;
        cursorGlow.style.transform = 'translate3d(' + (gx - 170) + 'px,' + (gy - 170) + 'px,0)';
        if (Math.abs(tx - gx) > 0.4 || Math.abs(ty - gy) > 0.4) {
          glowRaf = window.requestAnimationFrame(updateGlow);
        } else {
          glowRaf = null;
        }
      }

      document.addEventListener(
        'pointermove',
        function (e) {
          if (e.pointerType !== 'mouse') return;
          tx = e.clientX;
          ty = e.clientY;
          cursorGlow.classList.add('is-active');
          if (!glowRaf) {
            glowRaf = window.requestAnimationFrame(updateGlow);
          }
        },
        { passive: true }
      );

      document.addEventListener('mouseleave', function () {
        cursorGlow.classList.remove('is-active');
      });
    }

    /* Magnetic Buttons */
    var magnetBtns = Array.prototype.slice.call(document.querySelectorAll('.btn-magnetic'));
    magnetBtns.forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = e.clientX - (rect.left + rect.width / 2);
        var dy = e.clientY - (rect.top + rect.height / 2);
        btn.style.transform =
          'translate3d(' + (dx * 0.14).toFixed(2) + 'px,' + (dy * 0.18).toFixed(2) + 'px,0)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });

    /* 3D Tilt Project Cards with Moving Glare */
    var tiltCards = Array.prototype.slice.call(document.querySelectorAll('.tilt-card'));
    tiltCards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width;
        var py = (e.clientY - rect.top) / rect.height;
        var rotX = (0.5 - py) * 7.5;
        var rotY = (px - 0.5) * 9.5;
        card.style.transform =
          'perspective(1000px) rotateX(' + rotX.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg) translateY(-4px)';
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Copy Email Button (with file:// fallback)
     ------------------------------------------------------------------------ */
  var copyButtons = Array.prototype.slice.call(document.querySelectorAll('.copy-email-btn'));

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  copyButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-copy-email') || 'naeem110597@gmail.com';
      var labelSpan = btn.querySelector('span');
      var originalLabel = labelSpan ? labelSpan.textContent : '';

      function handleSuccess() {
        showToast('Email copied: ' + email);
        if (labelSpan) {
          labelSpan.textContent = 'Copied!';
          setTimeout(function () {
            labelSpan.textContent = originalLabel;
          }, 1800);
        }
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(handleSuccess, function () {
          if (fallbackCopy(email)) {
            handleSuccess();
          } else {
            showToast('Email: ' + email);
          }
        });
      } else if (fallbackCopy(email)) {
        handleSuccess();
      } else {
        showToast('Email: ' + email);
      }
    });
  });

  /* ------------------------------------------------------------------------
     11. Smooth <details> / <summary> Expand & Collapse + Expand/Collapse All
     ------------------------------------------------------------------------ */
  var detailsList = Array.prototype.slice.call(document.querySelectorAll('.project-details'));

  function triggerCountersInDetails(details) {
    var counters = Array.prototype.slice.call(details.querySelectorAll('[data-count-target]'));
    counters.forEach(animateCounter);
  }

  function animateDetails(details, shouldOpen) {
    var content = details.querySelector('.details-content');
    if (!content || prefersReducedMotion || typeof content.animate !== 'function') {
      details.open = shouldOpen;
      if (shouldOpen) triggerCountersInDetails(details);
      return;
    }

    /* Cancel any in-flight animation on this details element */
    if (details._anim) {
      details._anim.cancel();
      details._anim = null;
    }

    if (shouldOpen) {
      details.open = true;
      triggerCountersInDetails(details);
      var endHeight = content.scrollHeight;
      details._anim = content.animate(
        [
          { opacity: 0, maxHeight: '0px', paddingTop: '0px' },
          { opacity: 1, maxHeight: endHeight + 'px', paddingTop: '12px' }
        ],
        { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
      details._anim.onfinish = function () {
        details._anim = null;
      };
    } else {
      var startHeight = content.scrollHeight;
      details._anim = content.animate(
        [
          { opacity: 1, maxHeight: startHeight + 'px', paddingTop: '12px' },
          { opacity: 0, maxHeight: '0px', paddingTop: '0px' }
        ],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
      details._anim.onfinish = function () {
        details.open = false;
        details._anim = null;
      };
    }
  }

  detailsList.forEach(function (details) {
    var summary = details.querySelector('summary');
    if (!summary) return;
    summary.addEventListener('click', function (e) {
      e.preventDefault();
      animateDetails(details, !details.open);
    });
  });

  var expandAllBtn = document.getElementById('expand-all-btn');
  var collapseAllBtn = document.getElementById('collapse-all-btn');

  if (expandAllBtn) {
    expandAllBtn.addEventListener('click', function () {
      detailsList.forEach(function (details) {
        var card = details.closest('.project-card');
        if (card && card.hidden) return;
        if (!details.open) animateDetails(details, true);
      });
    });
  }

  if (collapseAllBtn) {
    collapseAllBtn.addEventListener('click', function () {
      detailsList.forEach(function (details) {
        if (details.open) animateDetails(details, false);
      });
    });
  }

  /* ------------------------------------------------------------------------
     12. Project Filters & Search
     ------------------------------------------------------------------------ */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var searchInput = document.getElementById('project-search');
  var projectCards = Array.prototype.slice.call(document.querySelectorAll('#completed-projects-grid .project-card'));
  var completedGrid = document.getElementById('completed-projects-grid');
  var filterStatus = document.getElementById('filter-status');
  var emptyState = document.getElementById('empty-state');
  var resetFiltersBtn = document.getElementById('reset-filters-btn');

  var activeFilter = 'all';

  function matchesFilter(card, filter, query) {
    var tools = (card.getAttribute('data-tools') || '').split(/\s+/);
    var haystack = (
      (card.getAttribute('data-search') || '') + ' ' + card.textContent
    ).toLowerCase();

    var filterMatch = filter === 'all' || tools.indexOf(filter) !== -1;
    var searchMatch = !query || haystack.indexOf(query) !== -1;
    return filterMatch && searchMatch;
  }

  function applyProjectFilters() {
    var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    var shown = 0;

    projectCards.forEach(function (card) {
      var show = matchesFilter(card, activeFilter, query);
      card.hidden = !show;
      if (show) shown++;
    });

    if (completedGrid) {
      completedGrid.hidden = shown === 0;
    }

    if (emptyState) {
      emptyState.hidden = shown > 0;
    }

    if (filterStatus) {
      if (shown === 0) {
        filterStatus.textContent = 'No projects match the current filter.';
      } else {
        filterStatus.textContent =
          'Showing ' + shown + ' completed ' + (shown === 1 ? 'project.' : 'projects.');
      }
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach(function (b) {
        var isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-pressed', String(isCurrent));
      });
      applyProjectFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyProjectFilters);
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', function () {
      activeFilter = 'all';
      if (searchInput) searchInput.value = '';
      filterBtns.forEach(function (b) {
        var isAll = b.getAttribute('data-filter') === 'all';
        b.classList.toggle('is-active', isAll);
        b.setAttribute('aria-pressed', String(isAll));
      });
      applyProjectFilters();
    });
  }

  /* ------------------------------------------------------------------------
     13. Screenshot Lightbox (Zoom, Prev/Next, Keyboard, Esc, Focus Restore)
     ------------------------------------------------------------------------ */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbTitle = document.getElementById('lightbox-title');
  var lbTool = document.getElementById('lightbox-tool');
  var lbCaption = document.getElementById('lightbox-caption');
  var lbCounter = document.getElementById('lightbox-counter');
  var lbZoomReadout = document.getElementById('lb-zoom-readout');
  var lbZoomIn = document.getElementById('lb-zoom-in');
  var lbZoomOut = document.getElementById('lb-zoom-out');
  var lbZoomReset = document.getElementById('lb-zoom-reset');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');
  var lbClose = document.getElementById('lb-close');
  var lbViewport = document.getElementById('lightbox-viewport');
  var lbTriggers = Array.prototype.slice.call(document.querySelectorAll('.media-zoom-btn'));

  var lbItems = lbTriggers.map(function (btn) {
    var img = btn.querySelector('img');
    return {
      src: btn.getAttribute('data-lightbox-src') || '',
      title: btn.getAttribute('data-lightbox-title') || '',
      tool: btn.getAttribute('data-lightbox-tool') || '',
      caption: btn.getAttribute('data-lightbox-caption') || '',
      alt: img ? img.alt : ''
    };
  });

  var lbIndex = 0;
  var lbScale = 1;
  var lastFocusedEl = null;

  function setZoom(scale) {
    lbScale = Math.min(2.6, Math.max(1, Math.round(scale * 100) / 100));
    if (lbImg) {
      lbImg.style.transform = 'scale(' + lbScale + ')';
      lbImg.classList.toggle('is-zoomed', lbScale > 1.01);
    }
    if (lbZoomReadout) {
      lbZoomReadout.textContent = Math.round(lbScale * 100) + '%';
    }
  }

  function renderLightboxItem() {
    var item = lbItems[lbIndex];
    if (!item || !lbImg) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    if (lbTitle) lbTitle.textContent = item.title;
    if (lbTool) lbTool.textContent = item.tool;
    if (lbCaption) lbCaption.textContent = item.caption;
    if (lbCounter) lbCounter.textContent = lbIndex + 1 + ' / ' + lbItems.length;
    setZoom(1);
    if (lbViewport) {
      lbViewport.scrollTop = 0;
      lbViewport.scrollLeft = 0;
    }
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox || lbItems.length === 0) return;
    lastFocusedEl = triggerEl || document.activeElement;
    lbIndex = (index + lbItems.length) % lbItems.length;
    renderLightboxItem();
    lightbox.hidden = false;
    document.body.classList.add('modal-open');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('modal-open');
    if (lbImg) lbImg.removeAttribute('src');
    setZoom(1);
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function stepLightbox(delta) {
    if (!lightbox || lightbox.hidden) return;
    lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
    renderLightboxItem();
  }

  lbTriggers.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      openLightbox(idx, btn);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', function () { stepLightbox(-1); });
  if (lbNext) lbNext.addEventListener('click', function () { stepLightbox(1); });
  if (lbZoomIn) lbZoomIn.addEventListener('click', function () { setZoom(lbScale + 0.35); });
  if (lbZoomOut) lbZoomOut.addEventListener('click', function () { setZoom(lbScale - 0.35); });
  if (lbZoomReset) lbZoomReset.addEventListener('click', function () { setZoom(1); });

  if (lbImg) {
    lbImg.addEventListener('click', function () {
      setZoom(lbScale > 1.05 ? 1 : 1.85);
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-lightbox-close')) {
        closeLightbox();
      }
    });
  }

  if (lbViewport) {
    lbViewport.addEventListener(
      'wheel',
      function (e) {
        if (lightbox && !lightbox.hidden && (e.ctrlKey || lbScale > 1)) {
          e.preventDefault();
          setZoom(lbScale + (e.deltaY < 0 ? 0.2 : -0.2));
        }
      },
      { passive: false }
    );
  }

  document.addEventListener('keydown', function (e) {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      stepLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      stepLightbox(1);
    } else if (e.key === '+' || e.key === '=') {
      setZoom(lbScale + 0.35);
    } else if (e.key === '-') {
      setZoom(lbScale - 0.35);
    } else if (e.key === '0') {
      setZoom(1);
    }
  });

  /* ------------------------------------------------------------------------
     14. Hero Interactive 3D Scene (Three.js + Graceful CSS Fallback)
     ------------------------------------------------------------------------ */
  function initHeroScene() {
    var heroSection = document.getElementById('hero');
    var canvas = document.getElementById('hero-canvas');
    if (!heroSection || !canvas) return;

    function enableFallback() {
      heroSection.classList.add('use-css-fallback');
    }

    if (!window.THREE) {
      enableFallback();
      return;
    }

    var THREE = window.THREE;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
      });
    } catch (e) {
      enableFallback();
      return;
    }

    if (!renderer || !renderer.getContext()) {
      enableFallback();
      return;
    }

    var isMobile = window.innerWidth < 768;
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 0.6, isMobile ? 9.4 : 7.8);

    var rootGroup = new THREE.Group();
    scene.add(rootGroup);

    /* Lighting */
    var ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);
    var dirLight1 = new THREE.DirectionalLight(0x06b6d4, 1.15);
    dirLight1.position.set(5, 6, 4);
    scene.add(dirLight1);
    var dirLight2 = new THREE.DirectionalLight(0xec4899, 0.9);
    dirLight2.position.set(-5, -3, 3);
    scene.add(dirLight2);

    /* 1. Rotating Data Globe */
    var globeGroup = new THREE.Group();
    globeGroup.position.set(isMobile ? 0 : 2.35, isMobile ? -0.35 : 0.1, -1.2);
    rootGroup.add(globeGroup);

    var globeRadius = isMobile ? 1.75 : 2.15;
    var wireGeo = new THREE.IcosahedronGeometry(globeRadius, 2);
    var wireMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.18
    });
    var wireMesh = new THREE.Mesh(wireGeo, wireMat);
    globeGroup.add(wireMesh);

    var innerGeo = new THREE.SphereGeometry(globeRadius * 0.88, 24, 24);
    var innerMat = new THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      transparent: true,
      opacity: 0.06
    });
    globeGroup.add(new THREE.Mesh(innerGeo, innerMat));

    /* Glowing surface nodes */
    var nodeCount = isMobile ? 64 : 130;
    var nodePositions = new Float32Array(nodeCount * 3);
    for (var i = 0; i < nodeCount; i++) {
      var phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      var theta = Math.PI * (1 + Math.sqrt(5)) * i;
      nodePositions[i * 3] = globeRadius * Math.sin(phi) * Math.cos(theta);
      nodePositions[i * 3 + 1] = globeRadius * Math.sin(phi) * Math.sin(theta);
      nodePositions[i * 3 + 2] = globeRadius * Math.cos(phi);
    }
    var nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    var nodeMat = new THREE.PointsMaterial({
      color: 0x22d3ee,
      size: isMobile ? 0.07 : 0.085,
      transparent: true,
      opacity: 0.85
    });
    globeGroup.add(new THREE.Points(nodeGeo, nodeMat));

    /* Tilted Data Ring */
    var ringGeo = new THREE.TorusGeometry(globeRadius * 1.24, 0.025, 10, 80);
    var ringMat = new THREE.MeshBasicMaterial({
      color: 0xec4899,
      transparent: true,
      opacity: 0.42
    });
    var ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.4;
    ringMesh.rotation.y = Math.PI * 0.18;
    globeGroup.add(ringMesh);

    /* 2. Floating 3D Bar Chart */
    var barGroup = new THREE.Group();
    barGroup.position.set(isMobile ? -1.45 : -3.4, isMobile ? -2.0 : -1.35, -0.4);
    barGroup.rotation.y = 0.42;
    barGroup.rotation.x = 0.16;
    rootGroup.add(barGroup);

    var barSpecs = [
      { h: 0.9, c: 0x7c3aed },
      { h: 1.55, c: 0x06b6d4 },
      { h: 1.15, c: 0xec4899 },
      { h: 2.05, c: 0xf59e0b },
      { h: 1.35, c: 0x22d3ee },
      { h: 1.8, c: 0x8b5cf6 }
    ];
    var bars = [];
    barSpecs.forEach(function (spec, idx) {
      var geo = new THREE.BoxGeometry(0.28, 1, 0.28);
      var mat = new THREE.MeshStandardMaterial({
        color: spec.c,
        emissive: spec.c,
        emissiveIntensity: 0.28,
        roughness: 0.28,
        metalness: 0.35,
        transparent: true,
        opacity: 0.72
      });
      var mesh = new THREE.Mesh(geo, mat);
      mesh.position.x = (idx - (barSpecs.length - 1) / 2) * 0.46;
      mesh.scale.y = spec.h;
      mesh.position.y = spec.h / 2;
      barGroup.add(mesh);
      bars.push({ mesh: mesh, baseH: spec.h, phase: idx * 0.75 });
    });

    /* 3. Particle Network Constellation */
    var particleCount = isMobile ? 38 : 88;
    var pPositions = new Float32Array(particleCount * 3);
    var pVelocities = [];
    for (var p = 0; p < particleCount; p++) {
      pPositions[p * 3] = (Math.random() - 0.5) * 14;
      pPositions[p * 3 + 1] = (Math.random() - 0.5) * 8;
      pPositions[p * 3 + 2] = (Math.random() - 0.5) * 4 - 2.2;
      pVelocities.push({
        x: (Math.random() - 0.5) * 0.004,
        y: (Math.random() - 0.5) * 0.004
      });
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    var pMat = new THREE.PointsMaterial({
      color: 0xa78bfa,
      size: 0.07,
      transparent: true,
      opacity: 0.75
    });
    var particlePoints = new THREE.Points(pGeo, pMat);
    rootGroup.add(particlePoints);

    /* Subtle connecting lines */
    var maxLineVerts = particleCount * 6 * 2;
    var linePositions = new Float32Array(maxLineVerts * 3);
    var lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    var lineMat = new THREE.LineBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.14
    });
    var lineMesh = new THREE.LineSegments(lineGeo, lineMat);
    rootGroup.add(lineMesh);

    /* Adapt materials subtly for Light vs Dark theme */
    threeThemeUpdater = function (theme) {
      var isLight = theme === 'light';
      wireMat.opacity = isLight ? 0.24 : 0.18;
      lineMat.opacity = isLight ? 0.18 : 0.14;
      pMat.color.setHex(isLight ? 0x6d28d9 : 0xa78bfa);
      nodeMat.color.setHex(isLight ? 0x0284c7 : 0x22d3ee);
      barSpecs.forEach(function (spec, idx) {
        bars[idx].mesh.material.opacity = isLight ? 0.6 : 0.74;
      });
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    };
    threeThemeUpdater(docEl.getAttribute('data-theme') || 'dark');

    function resizeRenderer() {
      var w = heroSection.clientWidth || window.innerWidth;
      var h = heroSection.clientHeight || window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    }
    resizeRenderer();

    window.addEventListener('resize', function () {
      resizeRenderer();
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    });

    /* Mouse parallax */
    var targetRX = 0;
    var targetRY = 0;
    if (hasFinePointer && !prefersReducedMotion) {
      heroSection.addEventListener(
        'pointermove',
        function (e) {
          var rect = heroSection.getBoundingClientRect();
          var nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
          var ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
          targetRY = nx * 0.22;
          targetRX = ny * 0.14;
        },
        { passive: true }
      );
    }

    function updateNetworkLines() {
      var posArr = pGeo.attributes.position.array;
      var lineArr = lineGeo.attributes.position.array;
      var thresholdSq = isMobile ? 4.8 : 4.2;
      var writeIdx = 0;

      for (var i = 0; i < particleCount; i++) {
        var ax = posArr[i * 3];
        var ay = posArr[i * 3 + 1];
        var az = posArr[i * 3 + 2];

        for (var j = i + 1; j < particleCount; j++) {
          var bx = posArr[j * 3];
          var by = posArr[j * 3 + 1];
          var bz = posArr[j * 3 + 2];
          var dx = ax - bx;
          var dy = ay - by;
          var dz = az - bz;
          if (dx * dx + dy * dy + dz * dz < thresholdSq && writeIdx + 6 < lineArr.length) {
            lineArr[writeIdx++] = ax;
            lineArr[writeIdx++] = ay;
            lineArr[writeIdx++] = az;
            lineArr[writeIdx++] = bx;
            lineArr[writeIdx++] = by;
            lineArr[writeIdx++] = bz;
          }
        }
      }

      lineGeo.setDrawRange(0, writeIdx / 3);
      lineGeo.attributes.position.needsUpdate = true;
    }

    /* Render one static frame if reduced motion is requested */
    updateNetworkLines();
    renderer.render(scene, camera);
    if (prefersReducedMotion) return;

    var rafId = null;
    var isHeroVisible = true;
    var isTabVisible = !document.hidden;
    var clockStart = performance.now();

    function animate(now) {
      rafId = null;
      if (!isHeroVisible || !isTabVisible) return;

      var t = (now - clockStart) * 0.001;

      globeGroup.rotation.y += 0.0028;
      ringMesh.rotation.z += 0.004;

      bars.forEach(function (b) {
        var h = b.baseH + Math.sin(t * 1.4 + b.phase) * 0.18;
        b.mesh.scale.y = Math.max(0.3, h);
        b.mesh.position.y = b.mesh.scale.y / 2;
      });

      var posArr = pGeo.attributes.position.array;
      for (var i = 0; i < particleCount; i++) {
        posArr[i * 3] += pVelocities[i].x;
        posArr[i * 3 + 1] += pVelocities[i].y;
        if (posArr[i * 3] > 7 || posArr[i * 3] < -7) pVelocities[i].x *= -1;
        if (posArr[i * 3 + 1] > 4 || posArr[i * 3 + 1] < -4) pVelocities[i].y *= -1;
      }
      pGeo.attributes.position.needsUpdate = true;
      updateNetworkLines();

      rootGroup.rotation.x += (targetRX - rootGroup.rotation.x) * 0.04;
      rootGroup.rotation.y += (targetRY - rootGroup.rotation.y) * 0.04;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    }

    function syncAnimationState() {
      if (isHeroVisible && isTabVisible && !rafId) {
        rafId = window.requestAnimationFrame(animate);
      } else if ((!isHeroVisible || !isTabVisible) && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    if ('IntersectionObserver' in window) {
      var heroObserver = new IntersectionObserver(
        function (entries) {
          isHeroVisible = entries.some(function (entry) { return entry.isIntersecting; });
          syncAnimationState();
        },
        { threshold: 0.02 }
      );
      heroObserver.observe(heroSection);
    }

    document.addEventListener('visibilitychange', function () {
      isTabVisible = !document.hidden;
      syncAnimationState();
    });

    syncAnimationState();
  }

  initHeroScene();
})();
