/* ==========================================================================
   ExamRankers — Flat Light Layout UI Hooks (layout.js)
   Pure Vanilla JS | Zero dependencies | CSP-safe | Layout UI state ONLY
   Does NOT modify question data format, admin logic, tutor knowledge,
   or service worker cache logic.
   ========================================================================== */
(function (window, document) {
  'use strict';

  var LANG_KEY = 'er_layout_lang';
  var lastDrawerTrigger = null;

  /* ------------------------------------------------------------------------
     1. HELPERS
     ------------------------------------------------------------------------ */
  function dispatch(target, name, detail) {
    var ev;
    try {
      ev = new CustomEvent(name, { bubbles: true, detail: detail || {} });
    } catch (e) {
      ev = document.createEvent('CustomEvent');
      ev.initCustomEvent(name, true, false, detail || {});
    }
    target.dispatchEvent(ev);
  }

  function formatTime(totalSeconds) {
    var s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    var hrs = Math.floor(s / 3600);
    var mins = Math.floor((s % 3600) / 60);
    var secs = s % 60;
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    return hrs > 0
      ? pad(hrs) + ':' + pad(mins) + ':' + pad(secs)
      : pad(mins) + ':' + pad(secs);
  }

  /* ------------------------------------------------------------------------
     2. SKELETON LOADERS (Never show a blank white screen)
     ------------------------------------------------------------------------ */
  function showSkeletons(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-er-loading]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute('data-er-loading', 'true');
      var skels = nodes[i].querySelectorAll('.er-skeleton-group');
      for (var j = 0; j < skels.length; j++) skels[j].removeAttribute('hidden');
    }
  }

  function hideSkeletons(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-er-loading]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute('data-er-loading', 'false');
      var skels = nodes[i].querySelectorAll('.er-skeleton-group');
      for (var j = 0; j < skels.length; j++) skels[j].setAttribute('hidden', '');
    }
    dispatch(scope, 'er:skeletonhidden', {});
  }

  /* ------------------------------------------------------------------------
     3. SINGLE-LANGUAGE TOGGLE (English OR Hindi — never both together)
     ------------------------------------------------------------------------ */
  function getSavedLanguage() {
    try {
      var saved = window.localStorage.getItem(LANG_KEY);
      if (saved === 'hi' || saved === 'en') return saved;
    } catch (e) {}
    return 'en';
  }

  function setLanguage(lang, scope) {
    var next = lang === 'hi' ? 'hi' : 'en';
    var root = scope || document.documentElement;
    root.setAttribute('data-er-lang', next);
    if (root === document.documentElement) {
      root.setAttribute('lang', next);
      try { window.localStorage.setItem(LANG_KEY, next); } catch (e) {}
    }

    var btns = document.querySelectorAll('.er-lang-btn[data-lang]');
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute('data-lang') === next;
      btns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    dispatch(root, 'er:langchange', { lang: next });
    return next;
  }

  function bindLanguageToggles() {
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.er-lang-btn[data-lang]');
      if (!btn) return;
      var lang = btn.getAttribute('data-lang');
      setLanguage(lang);
    });
  }

  /* ------------------------------------------------------------------------
     4. TIMER COLOUR STATES (normal >= 5m | amber < 5m | red < 1m)
     ------------------------------------------------------------------------ */
  function getTimerState(remainingSeconds) {
    var s = Math.max(0, Number(remainingSeconds) || 0);
    if (s < 60) return 'red';
    if (s < 300) return 'amber';
    return 'normal';
  }

  function updateTimerState(timerEl, remainingSeconds) {
    if (!timerEl) return 'normal';
    var prevState = timerEl.getAttribute('data-timer-state') || 'normal';
    var nextState = getTimerState(remainingSeconds);
    timerEl.setAttribute('data-timer-state', nextState);
    timerEl.setAttribute('data-remaining-sec', String(Math.max(0, Math.floor(remainingSeconds))));

    var display = timerEl.querySelector('[data-timer-text]') || timerEl;
    display.textContent = formatTime(remainingSeconds);

    if (nextState !== prevState) {
      var announce = '';
      if (nextState === 'amber') announce = 'Less than 5 minutes remaining.';
      if (nextState === 'red') announce = 'Less than 1 minute remaining.';
      if (announce) {
        var live = document.getElementById('er-timer-live');
        if (live) live.textContent = announce;
      }
      dispatch(timerEl, 'er:timerthreshold', { state: nextState, remaining: remainingSeconds });
    }
    return nextState;
  }

  function startTimer(timerEl, durationSeconds, onExpire) {
    if (!timerEl) return null;
    var remaining = Math.max(0, Math.floor(durationSeconds));
    updateTimerState(timerEl, remaining);

    var id = window.setInterval(function () {
      remaining -= 1;
      updateTimerState(timerEl, remaining);
      if (remaining <= 0) {
        window.clearInterval(id);
        dispatch(timerEl, 'er:timerexpire', {});
        if (typeof onExpire === 'function') onExpire();
      }
    }, 1000);

    return {
      stop: function () { window.clearInterval(id); },
      setRemaining: function (sec) {
        remaining = Math.max(0, Math.floor(sec));
        updateTimerState(timerEl, remaining);
      },
      getRemaining: function () { return remaining; }
    };
  }

  /* ------------------------------------------------------------------------
     5. QUESTION PALETTE DRAWER (Right on desktop, bottom/right on mobile)
     ------------------------------------------------------------------------ */
  function getDrawerParts(drawerOrId) {
    var drawer = typeof drawerOrId === 'string'
      ? document.getElementById(drawerOrId)
      : drawerOrId;
    if (!drawer) drawer = document.querySelector('.er-palette-drawer');
    var scrim = document.querySelector('.er-palette-scrim');
    return { drawer: drawer, scrim: scrim };
  }

  function openPalette(drawerOrId, triggerEl) {
    var parts = getDrawerParts(drawerOrId);
    if (!parts.drawer) return;
    lastDrawerTrigger = triggerEl || document.activeElement;
    parts.drawer.classList.add('is-open');
    parts.drawer.setAttribute('aria-hidden', 'false');
    if (parts.scrim) parts.scrim.removeAttribute('hidden');

    var openers = document.querySelectorAll('[data-er-open-palette]');
    for (var i = 0; i < openers.length; i++) {
      openers[i].setAttribute('aria-expanded', 'true');
    }

    var closeBtn = parts.drawer.querySelector('[data-er-close-palette]');
    if (closeBtn) closeBtn.focus();
    dispatch(parts.drawer, 'er:paletteopen', {});
  }

  function closePalette(drawerOrId) {
    var parts = getDrawerParts(drawerOrId);
    if (!parts.drawer) return;
    parts.drawer.classList.remove('is-open');
    parts.drawer.setAttribute('aria-hidden', 'true');
    if (parts.scrim) parts.scrim.setAttribute('hidden', '');

    var openers = document.querySelectorAll('[data-er-open-palette]');
    for (var i = 0; i < openers.length; i++) {
      openers[i].setAttribute('aria-expanded', 'false');
    }

    if (lastDrawerTrigger && typeof lastDrawerTrigger.focus === 'function') {
      lastDrawerTrigger.focus();
      lastDrawerTrigger = null;
    }
    dispatch(parts.drawer, 'er:paletteclose', {});
  }

  function bindPaletteDrawer() {
    document.addEventListener('click', function (ev) {
      var opener = ev.target.closest('[data-er-open-palette]');
      if (opener) {
        openPalette(opener.getAttribute('data-er-open-palette'), opener);
        return;
      }
      var closer = ev.target.closest('[data-er-close-palette], .er-palette-scrim');
      if (closer) {
        closePalette();
      }
    });

    document.addEventListener('keydown', function (ev) {
      var openDrawer = document.querySelector('.er-palette-drawer.is-open');
      if (!openDrawer) return;

      if (ev.key === 'Escape') {
        ev.preventDefault();
        closePalette(openDrawer);
        return;
      }

      if (ev.key === 'Tab') {
        var focusables = openDrawer.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* Helper to sync counts without coupling to app data format */
  function updatePaletteCounts(scope, counts) {
    var root = scope || document;
    var map = {
      'answered': counts.answered,
      'not-answered': counts.notAnswered,
      'marked': counts.marked,
      'marked-answered': counts.markedAnswered,
      'not-visited': counts.notVisited
    };
    Object.keys(map).forEach(function (k) {
      if (typeof map[k] === 'undefined') return;
      var el = root.querySelector('[data-pal-count="' + k + '"]');
      if (el) el.textContent = String(map[k]);
    });
  }

  var PAL_STATE_CLASSES = [
    'er-state-answered',
    'er-state-not-answered',
    'er-state-marked',
    'er-state-marked-answered',
    'er-state-not-visited'
  ];

  function setPaletteItemState(btn, state, isCurrent) {
    if (!btn) return;
    for (var i = 0; i < PAL_STATE_CLASSES.length; i++) {
      btn.classList.remove(PAL_STATE_CLASSES[i]);
    }
    var cls = 'er-state-' + state;
    if (PAL_STATE_CLASSES.indexOf(cls) !== -1) btn.classList.add(cls);
    btn.classList.toggle('is-current', Boolean(isCurrent));
    if (isCurrent) {
      btn.setAttribute('aria-current', 'true');
    } else {
      btn.removeAttribute('aria-current');
    }
  }

  /* ------------------------------------------------------------------------
     6. OPTION SELECTION (Zero layout shift: class & ARIA only)
     ------------------------------------------------------------------------ */
  function selectOption(optBtn) {
    if (!optBtn || optBtn.disabled || optBtn.classList.contains('is-disabled')) return;
    var group = optBtn.closest('.er-options');
    if (!group || group.getAttribute('data-er-readonly') === 'true') return;

    var all = group.querySelectorAll('.er-option');
    for (var i = 0; i < all.length; i++) {
      all[i].classList.remove('is-selected');
      all[i].setAttribute('aria-checked', 'false');
    }
    optBtn.classList.add('is-selected');
    optBtn.setAttribute('aria-checked', 'true');
    dispatch(group, 'er:optionchange', {
      value: optBtn.getAttribute('data-opt-value') || optBtn.getAttribute('data-opt-key') || ''
    });
  }

  function clearOptions(group) {
    var scope = group || document.querySelector('.er-options');
    if (!scope) return;
    var all = scope.querySelectorAll('.er-option');
    for (var i = 0; i < all.length; i++) {
      all[i].classList.remove('is-selected', 'is-marked');
      all[i].setAttribute('aria-checked', 'false');
    }
    dispatch(scope, 'er:optionclear', {});
  }

  function bindOptionsAndActions() {
    document.addEventListener('click', function (ev) {
      var opt = ev.target.closest('.er-option');
      if (opt) {
        selectOption(opt);
        return;
      }
      var clearBtn = ev.target.closest('[data-er-action="clear"]');
      if (clearBtn) {
        clearOptions();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. SECTION TABS & SOLUTIONS FILTERS (Keyboard accessible)
     ------------------------------------------------------------------------ */
  function bindTabsAndFilters() {
    document.addEventListener('click', function (ev) {
      var secTab = ev.target.closest('.er-sec-tab');
      if (secTab) {
        var bar = secTab.closest('.er-section-tabs');
        if (bar) {
          var tabs = bar.querySelectorAll('.er-sec-tab');
          for (var i = 0; i < tabs.length; i++) {
            tabs[i].setAttribute('aria-selected', tabs[i] === secTab ? 'true' : 'false');
          }
        }
        dispatch(secTab, 'er:sectionchange', { section: secTab.getAttribute('data-section') || '' });
        return;
      }

      var filterBtn = ev.target.closest('.er-sol-filters [data-filter], .er-filter-chips [data-filter]');
      if (filterBtn) {
        var wrap = filterBtn.parentElement;
        var chips = wrap.querySelectorAll('[data-filter]');
        for (var j = 0; j < chips.length; j++) {
          var on = chips[j] === filterBtn;
          chips[j].setAttribute('aria-pressed', on ? 'true' : 'false');
          chips[j].classList.toggle('is-active', on);
        }
        var filterVal = filterBtn.getAttribute('data-filter');
        var listRoot = document.querySelector('[data-er-filter-target]');
        if (listRoot) {
          var items = listRoot.querySelectorAll('[data-sol-status], [data-item-category]');
          for (var k = 0; k < items.length; k++) {
            var itemVal = items[k].getAttribute('data-sol-status') || items[k].getAttribute('data-item-category') || '';
            var match = filterVal === 'all' || itemVal.indexOf(filterVal) !== -1;
            items[k].hidden = !match;
          }
        }
        dispatch(filterBtn, 'er:filterchange', { filter: filterVal });
      }
    });

    /* Arrow keys for section tabs */
    document.addEventListener('keydown', function (ev) {
      var secTab = ev.target.closest && ev.target.closest('.er-sec-tab');
      if (!secTab || (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft')) return;
      var tabs = Array.prototype.slice.call(secTab.parentElement.querySelectorAll('.er-sec-tab'));
      var idx = tabs.indexOf(secTab);
      if (idx === -1) return;
      var next = ev.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      tabs[next].click();
    });
  }

  /* ------------------------------------------------------------------------
     8. MOBILE BOTTOM NAVIGATION ACTIVE STATE
     ------------------------------------------------------------------------ */
  function setActiveBottomNav(key) {
    var btns = document.querySelectorAll('.er-mnav-btn[data-er-mnav]');
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute('data-er-mnav') === key;
      btns[i].classList.toggle('is-active', active);
      if (active) {
        btns[i].setAttribute('aria-current', 'page');
      } else {
        btns[i].removeAttribute('aria-current');
      }
    }
  }

  function bindBottomNav() {
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.er-mnav-btn[data-er-mnav]');
      if (!btn) return;
      var key = btn.getAttribute('data-er-mnav');
      setActiveBottomNav(key);
      dispatch(btn, 'er:navchange', { tab: key });
    });
  }

  /* ------------------------------------------------------------------------
     9. INIT & PUBLIC API
     ------------------------------------------------------------------------ */
  function init() {
    setLanguage(getSavedLanguage());
    bindLanguageToggles();
    bindPaletteDrawer();
    bindOptionsAndActions();
    bindTabsAndFilters();
    bindBottomNav();

    /* Initialize any static timers displaying initial seconds */
    var timers = document.querySelectorAll('.er-timer[data-remaining-sec]');
    for (var i = 0; i < timers.length; i++) {
      updateTimerState(timers[i], Number(timers[i].getAttribute('data-remaining-sec')));
    }

    /* Auto-hide skeletons when marked auto-ready (existing async apps can call ready() instead) */
    if (document.body.getAttribute('data-er-auto-ready') === 'true') {
      window.requestAnimationFrame(function () {
        hideSkeletons(document);
      });
    }
  }

  window.ExamRankersLayout = {
    init: init,
    showSkeletons: showSkeletons,
    hideSkeletons: hideSkeletons,
    ready: hideSkeletons,
    setLanguage: setLanguage,
    getLanguage: getSavedLanguage,
    formatTime: formatTime,
    getTimerState: getTimerState,
    updateTimerState: updateTimerState,
    startTimer: startTimer,
    openPalette: openPalette,
    closePalette: closePalette,
    updatePaletteCounts: updatePaletteCounts,
    setPaletteItemState: setPaletteItemState,
    selectOption: selectOption,
    clearOptions: clearOptions,
    setActiveBottomNav: setActiveBottomNav
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
