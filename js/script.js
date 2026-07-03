/**
 * Apex — script.js
 * Micro-interactions:
 *   1. Mobile navigation toggle (hamburger ↔ X, drawer open/close)
 *   2. FAQ accordion (keyboard-accessible, single-open)
 *   3. Sticky header shadow on scroll
 *   4. Active nav link highlighting on scroll (IntersectionObserver)
 */

(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────────── */

  /**
   * Query a single element; throws a descriptive error if missing.
   * Keeps the rest of the code clean and avoids silent failures.
   */
  function qs(selector, root = document) {
    const el = root.querySelector(selector);
    if (!el) throw new Error(`Element not found: "${selector}"`);
    return el;
  }

  function qsAll(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  /* ── 1. Mobile Navigation Toggle ────────────────────────── */

  function initMobileNav() {
    const toggle = qs('.nav__toggle');
    const menu   = qs('.mobile-menu');

    function openMenu() {
      toggle.setAttribute('aria-expanded', 'true');
      menu.setAttribute('aria-hidden', 'false');
      menu.classList.add('is-open');
      // Shift focus into the menu for keyboard users
      const firstLink = menu.querySelector('.mobile-menu__link, .mobile-menu__cta');
      if (firstLink) firstLink.focus();
    }

    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      menu.classList.remove('is-open');
    }

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeMenu() : openMenu();
    });

    // Close when a menu link is clicked
    qsAll('.mobile-menu__link, .mobile-menu__cta', menu).forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    // Close on Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        toggle.focus();
      }
    });

    // Close when clicking outside the header
    document.addEventListener('click', e => {
      const header = qs('.site-header');
      if (!header.contains(e.target)) closeMenu();
    });
  }

  /* ── 2. FAQ Accordion ───────────────────────────────────── */

  function initAccordion() {
    const triggers = qsAll('.accordion__trigger');

    triggers.forEach(trigger => {
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        const panelId    = trigger.getAttribute('aria-controls');
        const panel      = document.getElementById(panelId);

        if (!panel) return;

        if (isExpanded) {
          // Close this item
          collapseItem(trigger, panel);
        } else {
          // Close all open items first (single-open accordion)
          triggers.forEach(otherTrigger => {
            if (otherTrigger !== trigger && otherTrigger.getAttribute('aria-expanded') === 'true') {
              const otherId    = otherTrigger.getAttribute('aria-controls');
              const otherPanel = document.getElementById(otherId);
              if (otherPanel) collapseItem(otherTrigger, otherPanel);
            }
          });

          // Open clicked item
          expandItem(trigger, panel);
        }
      });

      // Keyboard: space and enter are handled natively for buttons;
      // add arrow-key navigation between triggers for a polished experience
      trigger.addEventListener('keydown', e => {
        const index = triggers.indexOf(trigger);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          triggers[(index + 1) % triggers.length].focus();
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          triggers[(index - 1 + triggers.length) % triggers.length].focus();
        }
      });
    });
  }

  function expandItem(trigger, panel) {
    trigger.setAttribute('aria-expanded', 'true');
    panel.removeAttribute('hidden');
  }

  function collapseItem(trigger, panel) {
    trigger.setAttribute('aria-expanded', 'false');
    panel.setAttribute('hidden', '');
  }

  /* ── 3. Header Shadow on Scroll ─────────────────────────── */

  function initHeaderScroll() {
    const header = qs('.site-header');

    const observer = new IntersectionObserver(
      ([entry]) => {
        // When the top of the page is not visible, header is scrolled
        header.style.boxShadow = entry.isIntersecting
          ? 'none'
          : '0 1px 0 rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)';
      },
      { threshold: 1 }
    );

    // Observe a tiny sentinel element at the very top of the page
    const sentinel = document.createElement('div');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;';
    document.body.prepend(sentinel);
    observer.observe(sentinel);
  }

  /* ── 4. Active Nav Link on Scroll ──────────────────────── */

  function initActiveNav() {
    const navLinks = qsAll('.nav__link');
    if (!navLinks.length) return;

    // Map each link's href to the section element
    const sectionMap = navLinks.reduce((map, link) => {
      const id      = link.getAttribute('href');
      const section = id ? document.querySelector(id) : null;
      if (section) map.set(section, link);
      return map;
    }, new Map());

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          const link = sectionMap.get(entry.target);
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach(l => l.classList.remove('is-active'));
            link.classList.add('is-active');
          }
        });
      },
      {
        rootMargin: '-40% 0px -55% 0px', // triggers when section hits ~40% from top
        threshold: 0
      }
    );

    sectionMap.forEach((_, section) => observer.observe(section));
  }

  /* ── Init ───────────────────────────────────────────────── */

  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initAccordion();
    initHeaderScroll();
    initActiveNav();
  });

})();
