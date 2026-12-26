(function () {
  'use strict';

  function initMobileMenu() {
    var toggle = document.getElementById('mobile-menu-toggle');
    var panel = document.getElementById('mobile-nav-panel');
    var iconOpen = document.getElementById('mobile-icon-open');
    var iconClose = document.getElementById('mobile-icon-close');

    if (!toggle || !panel || !iconOpen || !iconClose) {
      return;
    }

    function setOpen(isOpen) {
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      panel.classList.toggle('is-hidden', !isOpen);
      iconOpen.classList.toggle('is-hidden', isOpen);
      iconClose.classList.toggle('is-hidden', !isOpen);
    }

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded);
    });

    panel.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initDraggableWindow() {
    var header = document.getElementById('modal-header');
    var target = document.getElementById('modal-move-target');

    if (!header || !target) {
      return;
    }

    var offsetX = 0;
    var offsetY = 0;
    var startX = 0;
    var startY = 0;
    var activePointerId = null;

    function applyTransform() {
      target.style.transform = 'translate3d(' + offsetX + 'px, ' + offsetY + 'px, 0)';
    }

    function resetPosition() {
      offsetX = 0;
      offsetY = 0;
      applyTransform();
    }

    header.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 && event.pointerType === 'mouse') {
        return;
      }
      if (event.target.closest('button')) {
        return;
      }
      activePointerId = event.pointerId;
      startX = event.clientX - offsetX;
      startY = event.clientY - offsetY;
      header.classList.add('is-dragging');
      header.setPointerCapture(event.pointerId);
    });

    header.addEventListener('pointermove', function (event) {
      if (activePointerId !== event.pointerId) {
        return;
      }
      offsetX = event.clientX - startX;
      offsetY = event.clientY - startY;
      applyTransform();
    });

    function endDrag(event) {
      if (activePointerId !== event.pointerId) {
        return;
      }
      activePointerId = null;
      header.classList.remove('is-dragging');
      if (header.hasPointerCapture(event.pointerId)) {
        header.releasePointerCapture(event.pointerId);
      }
    }

    header.addEventListener('pointerup', endDrag);
    header.addEventListener('pointercancel', endDrag);
    header.addEventListener('dblclick', resetPosition);

    target.querySelectorAll('.js-reset-window').forEach(function (btn) {
      btn.addEventListener('click', resetPosition);
    });
  }

  function initBlogSearch() {
    var input = document.getElementById('articleSearch');
    var form = document.getElementById('blog-search-form');
    var cards = Array.prototype.slice.call(document.querySelectorAll('.js-article-card'));
    var noResults = document.querySelector('.js-no-results');

    if (!input || cards.length === 0) {
      return;
    }

    var debounceTimer = null;

    function normalize(value) {
      return (value || '').toLowerCase().trim();
    }

    function applyFilter() {
      var query = normalize(input.value);
      var visibleCount = 0;

      cards.forEach(function (card) {
        var haystack = normalize(card.getAttribute('data-search'));
        var show = !query || haystack.indexOf(query) !== -1;

        card.classList.toggle('is-hidden', !show);
        if (show) {
          visibleCount += 1;
        }
      });

      if (noResults) {
        noResults.classList.toggle('is-hidden', visibleCount > 0);
      }
    }

    function scheduleFilter() {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(applyFilter, 120);
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        window.clearTimeout(debounceTimer);
        applyFilter();
      });
    }

    input.addEventListener('input', scheduleFilter);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initDraggableWindow();
    initBlogSearch();
  });
})();
