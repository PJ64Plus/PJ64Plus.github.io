/**
 * PJ64+ landing page - small, dependency-free interactions
 * - Sticky header state
 * - Mobile menu
 * - Scroll reveal
 * - Showcase screenshot switcher
 * - Active nav link on scroll
 * - Back-to-top button
 */
(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const backToTop = document.getElementById('back-to-top');

  // ---------- Header scroll state ----------
  const onScroll = () => {
    const scrolled = window.scrollY > 10;
    if (header) header.classList.toggle('scrolled', scrolled);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Mobile menu ----------
  const closeMenu = () => {
    if (!toggle || !menu) return;
    toggle.classList.remove('open');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  };

  const openMenu = () => {
    if (!toggle || !menu) return;
    toggle.classList.add('open');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  };

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.classList.contains('open');
      if (isOpen) closeMenu(); else openMenu();
    });

    // Close when a nav link is clicked
    menu.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', closeMenu);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!toggle.classList.contains('open')) return;
      if (header && !header.contains(e.target)) closeMenu();
    });

    // Reset menu state when resizing to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 800) {
          closeMenu();
          document.body.classList.remove('nav-open');
        }
      }, 100);
    });
  }

  // ---------- Back to top ----------
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Showcase screenshot switcher ----------
  const tabs = Array.from(document.querySelectorAll('.showcase-tab[data-src]'));
  const shotImage = document.getElementById('shot-image');
  const shotBadge = document.getElementById('shot-badge');
  const shotCaptionText = document.getElementById('shot-caption-text');

  if (tabs.length && shotImage) {
    // Preload images for instant switching
    tabs.forEach(tab => {
      const src = tab.getAttribute('data-src');
      if (src) {
        const img = new Image();
        img.src = src;
      }
    });

    const activateTab = (tab) => {
      const src = tab.getAttribute('data-src');
      const alt = tab.getAttribute('data-alt') || '';
      const caption = tab.getAttribute('data-caption') || '';
      const frame = tab.getAttribute('data-frame') || '';
      if (!src) return;

      tabs.forEach(t => {
        const isActive = t === tab;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        t.setAttribute('tabindex', isActive ? '0' : '-1');
      });

      // Fade swap
      if (shotImage.getAttribute('src') !== src) {
        shotImage.classList.add('swapping');
        const next = new Image();
        next.onload = () => {
          shotImage.src = src;
          shotImage.alt = alt;
          // force reflow then fade in
          void shotImage.offsetWidth;
          shotImage.classList.remove('swapping');
        };
        next.onerror = () => {
          shotImage.src = src;
          shotImage.alt = alt;
          shotImage.classList.remove('swapping');
        };
        next.src = src;
      } else {
        shotImage.alt = alt;
      }

      if (shotBadge) shotBadge.textContent = frame;
      if (shotCaptionText) shotCaptionText.innerHTML = caption; // caption contains &middot;
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateTab(tab));

      // Keyboard navigation for tabs
      tab.addEventListener('keydown', (e) => {
        let nextIndex = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIndex = (index + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') nextIndex = 0;
        if (e.key === 'End') nextIndex = tabs.length - 1;
        if (nextIndex !== -1) {
          e.preventDefault();
          tabs[nextIndex].focus();
          activateTab(tabs[nextIndex]);
        }
      });
    });
  }

  // ---------- Scroll reveal ----------
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback: show everything
    revealItems.forEach(el => el.classList.add('visible'));
  }

  // ---------- Active nav link on scroll ----------
  const sectionIds = ['impression', 'features', 'details', 'download'];
  const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));

  const setActiveLink = () => {
    let currentId = '';
    const offset = 140;
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= offset && rect.bottom > offset) currentId = section.id;
    });
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const isActive = href === '#' + currentId;
      link.classList.toggle('active', isActive);
    });
  };
  window.addEventListener('scroll', setActiveLink, { passive: true });
  setActiveLink();

  // ---------- Footer year ----------
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
