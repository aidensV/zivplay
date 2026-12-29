/* ZivPlay — Pasar Ceria
 * Pengelola alur permainan terpandu untuk usia 4 tahun (bahasa Indonesia).
 * - Semua timer dan animasi terlindungi runId agar aman dari tap cepat, pulang, dan replay.
 * - Tanpa timer batas waktu, tanpa hukuman, tanpa game over.
 */
(function (global) {
  'use strict';

  var Art = global.ZivArt;
  var Audio = global.ZivAudio;

  var STEP_IDS = ['explore', 'color', 'size', 'count', 'order'];

  var FRUIT_INFO = {
    'apple-red': {
      name: 'Apel Merah',
      short: 'APEL',
      explorePhrase: 'Apel merah! Manis dan renyah.'
    },
    'apple-green': {
      name: 'Apel Hijau',
      short: 'APEL HIJAU',
      explorePhrase: 'Apel hijau! Segar sekali.'
    },
    banana: {
      name: 'Pisang',
      short: 'PISANG',
      explorePhrase: 'Pisang kuning! Enak dan lembut.'
    },
    orange: {
      name: 'Jeruk',
      short: 'JERUK',
      explorePhrase: 'Jeruk! Bulat dan segar.'
    },
    strawberry: {
      name: 'Stroberi',
      short: 'STROBERI',
      explorePhrase: 'Stroberi! Merah mungil.'
    }
  };

  var NUM_WORDS = ['', 'Satu', 'Dua', 'Tiga'];

  var dom = {};

  var state = {
    screen: 'intro', // 'intro' | 'play' | 'picnic'
    stepIndex: 0,
    subRound: 0,
    runId: 0,
    busy: false,
    transitioning: false,
    exploreAdvanceTriggered: false,
    exploreAutoTimer: null,
    colorRedFirst: true,
    sizeBigFirst: true,
    lastTapAt: 0,
    timers: [],
    completedSteps: {},
    basketItems: [],
    items: [], // daftar buah aktif di meja
    // progres per langkah
    explored: {},
    countPicked: 0,
    orderPickedRed: 0,
    orderPickedBigOrange: 0,
    hintHighlightIds: [],
    lastMood: 'idle'
  };

  function $(id) {
    return document.getElementById(id);
  }

  function later(fn, ms) {
    var token = state.runId;
    var id = global.setTimeout(function () {
      var idx = state.timers.indexOf(id);
      if (idx !== -1) state.timers.splice(idx, 1);
      if (token !== state.runId) return;
      fn();
    }, ms);
    state.timers.push(id);
    return id;
  }

  function clearTimers() {
    state.exploreAutoTimer = null;
    while (state.timers.length) {
      global.clearTimeout(state.timers.pop());
    }
  }

  function clearFx() {
    if (dom.fxLayer) dom.fxLayer.innerHTML = '';
    if (dom.transitionBanner) dom.transitionBanner.hidden = true;
  }

  function bumpRun() {
    state.runId += 1;
    clearTimers();
    clearFx();
    state.busy = false;
    state.transitioning = false;
  }

  function setScreen(screenName) {
    state.screen = screenName;
    dom.app.setAttribute('data-screen', screenName);
    dom.screenIntro.hidden = screenName !== 'intro';
    dom.screenPlay.hidden = screenName !== 'play';
    dom.screenPicnic.hidden = screenName !== 'picnic';
  }

  function setMascotMood(mood) {
    state.lastMood = mood;
    dom.playMascot.innerHTML = Art.ziviSvg(mood);
  }

  function setBubble(text, tone, hintHtml) {
    dom.instructionText.textContent = text;
    dom.speechBubble.setAttribute('data-tone', tone || 'guide');
    if (typeof hintHtml === 'string') {
      dom.visualHint.innerHTML = hintHtml;
    }
    dom.speechBubble.classList.remove('pop-in');
    void dom.speechBubble.offsetWidth;
    dom.speechBubble.classList.add('pop-in');
  }

  function showNextButton(show, label, onClick) {
    dom.btnNextStep.hidden = !show;
    if (show) {
      dom.nextPillLabel.textContent = label || 'Lanjut';
      dom.btnNextStep.onclick = onClick || null;
    } else {
      dom.btnNextStep.onclick = null;
    }
  }

  function updateSoundButton() {
    var muted = Audio.muted;
    dom.iconSound.innerHTML = Art.uiIcon(muted ? 'sound-off' : 'sound-on');
    dom.btnSound.classList.toggle('is-muted', muted);
    dom.btnSound.setAttribute('aria-pressed', String(muted));
    dom.btnSound.setAttribute('aria-label', muted ? 'Nyalakan suara' : 'Matikan suara');
    if (dom.btnReplayVoice) {
      dom.btnReplayVoice.classList.toggle('is-muted', muted);
      dom.btnReplayVoice.setAttribute('aria-label', muted ? 'Ulangi petunjuk' : 'Ulangi suara');
      dom.btnReplayVoice.setAttribute('title', muted ? 'Ulangi petunjuk' : 'Ulangi suara');
    }
  }

  function replayVisualCue() {
    if (dom.btnReplayVoice) {
      dom.btnReplayVoice.classList.remove('is-replay-pulse');
      void dom.btnReplayVoice.offsetWidth;
      dom.btnReplayVoice.classList.add('is-replay-pulse');
    }
    if (state.screen === 'play' && dom.speechBubble) {
      dom.speechBubble.classList.remove('pop-in');
      void dom.speechBubble.offsetWidth;
      dom.speechBubble.classList.add('pop-in');
    }
    if (state.screen === 'play' && dom.visualHint) {
      dom.visualHint.classList.remove('is-replay-pulse');
      void dom.visualHint.offsetWidth;
      dom.visualHint.classList.add('is-replay-pulse');
    }
  }

  function renderProgressBar() {
    var currentId = STEP_IDS[state.stepIndex];
    var html = '';
    for (var i = 0; i < STEP_IDS.length; i += 1) {
      var id = STEP_IDS[i];
      var isDone = Boolean(state.completedSteps[id]);
      var isActive = state.screen === 'play' && id === currentId;
      var cls = 'progress-dot' + (isDone ? ' is-done' : '') + (isActive ? ' is-active' : '');
      html +=
        '<div class="' + cls + '" aria-label="Aktivitas ' + (i + 1) + '">' +
        Art.stepIcon(id) +
        (isDone ? '<span class="done-star">' + Art.uiIcon('check') + '</span>' : '') +
        '</div>';
    }
    dom.progressBar.innerHTML = html;
  }

  /* ---------- EFEK SENTUH, KILAU & BUAH TERBANG ---------- */
  function burstSparkles(x, y, count) {
    var total = count || 10;
    var colors = ['#FFD147', '#FFFDF6', '#FF8E82', '#52D1A0', '#7AD8FF'];
    for (var i = 0; i < total; i += 1) {
      var el = document.createElement('span');
      el.className = 'sparkle';
      var angle = (Math.PI * 2 * i) / total + (Math.random() * 0.4 - 0.2);
      var dist = 34 + Math.random() * 44;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist;
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.setProperty('--dx', dx.toFixed(1) + 'px');
      el.style.setProperty('--dy', dy.toFixed(1) + 'px');
      el.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="M12 2l2.6 6.8L21 12l-6.4 3.2L12 22l-2.6-6.8L3 12l6.4-3.2L12 2Z" fill="' +
        colors[i % colors.length] +
        '" stroke="#4A2C1D" stroke-width="1.6" stroke-linejoin="round"/>' +
        '</svg>';
      dom.fxLayer.appendChild(el);
      (function (node) {
        global.setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 720);
      })(el);
    }
  }

  function showFloatingNumber(x, y, text) {
    var el = document.createElement('div');
    el.className = 'floating-num';
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    dom.fxLayer.appendChild(el);
    global.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 950);
  }

  function flyFruitToBasket(sourceEl, fruitType, onArrive) {
    var token = state.runId;
    var srcRect = sourceEl.getBoundingClientRect();
    var targetRect = dom.basketWrap.getBoundingClientRect();

    if (!srcRect.width || !targetRect.width) {
      if (onArrive) onArrive();
      return;
    }

    var startX = srcRect.left + srcRect.width / 2;
    var startY = srcRect.top + srcRect.height / 2;
    var endX = targetRect.left + targetRect.width / 2;
    var endY = targetRect.top + targetRect.height * 0.44;
    var size = Math.min(Math.max(srcRect.width * 0.85, 58), 116);

    var clone = document.createElement('div');
    clone.className = 'flying-fruit';
    clone.style.width = size + 'px';
    clone.style.height = size + 'px';
    clone.style.left = startX - size / 2 + 'px';
    clone.style.top = startY - size / 2 + 'px';
    clone.innerHTML = Art.fruitSvg(fruitType);
    dom.fxLayer.appendChild(clone);

    var dx = endX - startX;
    var dy = endY - startY;
    var peakY = Math.min(dy * 0.4 - 75, -60);

    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      if (clone.parentNode) clone.parentNode.removeChild(clone);
      if (token !== state.runId) return;
      dom.basketWrap.classList.remove('is-bounce');
      void dom.basketWrap.offsetWidth;
      dom.basketWrap.classList.add('is-bounce');
      burstSparkles(endX, endY, 11);
      if (onArrive) onArrive();
    }

    if (clone.animate) {
      var anim = clone.animate(
        [
          { transform: 'translate(0px, 0px) scale(1) rotate(0deg)' },
          { transform: 'translate(' + dx * 0.52 + 'px, ' + peakY + 'px) scale(0.92) rotate(-14deg)' },
          { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.56) rotate(12deg)' }
        ],
        {
          duration: 440,
          easing: 'cubic-bezier(0.22, 0.85, 0.34, 1)',
          fill: 'forwards'
        }
      );
      anim.onfinish = finish;
      later(finish, 480);
    } else {
      later(finish, 180);
    }
  }

  /* ---------- RENDER KERANJANG ---------- */
  function renderBasketItems(container, items, options) {
    var opts = options || {};
    var showItems = items.slice(-6);
    var slots;

    if (opts.isPicnic && showItems.length === 3) {
      // Tata letak khusus piknik agar 3 buah hasil pilihan anak tampak jelas berdampingan
      slots = [
        { left: '4%', bottom: '36%', rot: '-10deg', z: 1 },
        { left: '28%', bottom: '44%', rot: '0deg', z: 3 },
        { left: '51%', bottom: '36%', rot: '10deg', z: 2 }
      ];
    } else if (showItems.length <= 3) {
      slots = [
        { left: '8%', bottom: '36%', rot: '-10deg', z: 1 },
        { left: '48%', bottom: '38%', rot: '9deg', z: 2 },
        { left: '27%', bottom: '44%', rot: '-3deg', z: 3 }
      ];
    } else {
      slots = [
        { left: '16%', bottom: '36%', rot: '-12deg', z: 1 },
        { left: '41%', bottom: '40%', rot: '8deg', z: 2 },
        { left: '29%', bottom: '45%', rot: '-4deg', z: 3 },
        { left: '8%', bottom: '42%', rot: '-18deg', z: 1 },
        { left: '47%', bottom: '33%', rot: '16deg', z: 1 },
        { left: '28%', bottom: '34%', rot: '5deg', z: 2 }
      ];
    }

    // Jika piknik berisi 1 jeruk besar + 2 apel merah, taruh jeruk besar di tengah agar menonjol
    var renderList = showItems.slice();
    if (opts.isPicnic && renderList.length === 3) {
      var bigIdx = renderList.findIndex(function (it) {
        return it && it.size === 'big';
      });
      if (bigIdx !== -1 && bigIdx !== 1) {
        var bigItem = renderList.splice(bigIdx, 1)[0];
        renderList.splice(1, 0, bigItem);
      }
    }

    var html = '';
    for (var i = 0; i < renderList.length; i += 1) {
      var entry = renderList[i];
      var p = slots[i % slots.length];
      var sizeCls = entry.size === 'big' ? ' is-big-fruit' : entry.size === 'small' ? ' is-small-fruit' : '';
      html +=
        '<div class="basket-fruit' +
        sizeCls +
        '" data-fruit-type="' +
        entry.type +
        '"' +
        (entry.size ? ' data-fruit-size="' + entry.size + '"' : '') +
        ' style="left:' +
        p.left +
        ';bottom:' +
        p.bottom +
        ';z-index:' +
        p.z +
        ';transform:rotate(' +
        p.rot +
        ')">' +
        Art.fruitSvg(entry.type) +
        '</div>';
    }
    container.innerHTML = html;
  }

  function updateBasketBadge(text) {
    if (!text) {
      dom.basketBadge.hidden = true;
      dom.basketBadge.textContent = '';
      return;
    }
    dom.basketBadge.hidden = false;
    dom.basketBadge.textContent = text;
  }

  function setBasketVisible(visible) {
    dom.basketZone.hidden = !visible;
  }

  /* ---------- RENDER BUAH INTERAKTIF ---------- */
  function renderFruits(modeClass) {
    dom.fruitsZone.className = 'fruits-zone' + (modeClass ? ' ' + modeClass : '');
    dom.fruitsZone.innerHTML = '';

    for (var i = 0; i < state.items.length; i += 1) {
      var item = state.items[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fruit-btn';
      btn.setAttribute('data-item-id', item.id);
      btn.setAttribute('aria-label', item.ariaLabel || FRUIT_INFO[item.type].name);

      if (item.sizeClass) btn.classList.add(item.sizeClass);
      if (item.collected) {
        btn.classList.add('is-collected');
        btn.disabled = true;
      }
      if (state.hintHighlightIds.indexOf(item.id) !== -1 && !item.collected) {
        btn.classList.add('is-guided');
      }

      var visual = document.createElement('span');
      visual.className = 'fruit-visual';
      visual.innerHTML = Art.fruitSvg(item.type);
      btn.appendChild(visual);

      // Tanda bintang jika sudah dijelajahi pada langkah eksplorasi
      if (state.screen === 'play' && STEP_IDS[state.stepIndex] === 'explore' && state.explored[item.id]) {
        var star = document.createElement('span');
        star.className = 'fruit-explored-star';
        star.innerHTML = Art.uiIcon('star');
        btn.appendChild(star);

        var lbl = document.createElement('span');
        lbl.className = 'fruit-label';
        lbl.textContent = FRUIT_INFO[item.type].short;
        btn.appendChild(lbl);
      }

      // Ikon tangan memandu pada buah pertama saat belum ada yang diketuk di eksplorasi
      if (item.showHand && !item.collected) {
        var hand = document.createElement('span');
        hand.className = 'guide-hand';
        hand.innerHTML = Art.uiIcon('hand');
        btn.appendChild(hand);
      }

      (function (capturedItem, capturedBtn) {
        capturedBtn.addEventListener('click', function () {
          handleFruitTap(capturedItem, capturedBtn);
        });
      })(item, btn);

      dom.fruitsZone.appendChild(btn);
    }
  }

  function nudgeWrongFruit(btn, correctIds) {
    btn.classList.remove('is-nudge');
    void btn.offsetWidth;
    btn.classList.add('is-nudge');

    state.hintHighlightIds = correctIds.slice();
    var allBtns = dom.fruitsZone.querySelectorAll('.fruit-btn');
    for (var i = 0; i < allBtns.length; i += 1) {
      var id = allBtns[i].getAttribute('data-item-id');
      allBtns[i].classList.toggle('is-guided', correctIds.indexOf(id) !== -1);
    }
  }

  function setItemCollected(itemId) {
    for (var i = 0; i < state.items.length; i += 1) {
      if (state.items[i].id === itemId) {
        state.items[i].collected = true;
      }
    }
    var btn = dom.fruitsZone.querySelector('[data-item-id="' + itemId + '"]');
    if (btn) {
      btn.classList.remove('is-guided');
      btn.classList.add('is-collected');
      btn.disabled = true;
    }
  }

  /* ---------- TRANSISI ANTARAKTIVITAS ---------- */
  function showTransition(fromStepId, toStepId, text, speechText, nextFn) {
    if (state.transitioning) return;
    state.transitioning = true;
    state.busy = true;
    showNextButton(false);

    var iconsHtml = '';
    if (fromStepId) {
      iconsHtml += '<span class="t-icon">' + Art.stepIcon(fromStepId) + '</span>';
    }
    iconsHtml += '<span class="t-icon">' + Art.uiIcon('star') + '</span>';
    if (toStepId && toStepId !== 'picnic') {
      iconsHtml += '<span class="t-icon">' + Art.stepIcon(toStepId) + '</span>';
    } else if (toStepId === 'picnic') {
      iconsHtml += '<span class="t-icon">' + Art.stepIcon('order') + '</span>';
    }

    dom.transitionIcons.innerHTML = iconsHtml;
    dom.transitionText.textContent = text;
    dom.transitionBanner.hidden = false;

    var token = state.runId;
    var startedAt = Date.now();
    var advanced = false;
    var fallbackTimer = null;
    var settleTimer = null;

    function cancelLocalTimer(id) {
      if (id === null) return;
      global.clearTimeout(id);
      var idx = state.timers.indexOf(id);
      if (idx !== -1) state.timers.splice(idx, 1);
    }

    function advance() {
      if (advanced || token !== state.runId) return;
      advanced = true;
      cancelLocalTimer(fallbackTimer);
      cancelLocalTimer(settleTimer);
      fallbackTimer = null;
      settleTimer = null;
      dom.transitionBanner.hidden = true;
      state.transitioning = false;
      state.busy = false;
      nextFn();
    }

    Audio.playFanfare();
    var minShowMs = 1100;
    var maxWaitMs = 4500;

    var willSpeak = Boolean(speechText) && Audio.speak(speechText, {
      onDone: function () {
        if (advanced || token !== state.runId) return;
        var elapsed = Date.now() - startedAt;
        var waitMore = Math.max(220, minShowMs - elapsed);
        settleTimer = later(advance, waitMore);
      }
    });

    if (willSpeak) {
      // Batas aman jika browser tidak mengirim event onend/onerror
      fallbackTimer = later(advance, maxWaitMs);
    } else {
      fallbackTimer = later(advance, 1300);
    }
  }

  /* ---------- PETUNJUK VISUAL PER AKTIVITAS ---------- */
  function exploreHintHtml() {
    var order = ['apple-red', 'banana', 'orange', 'strawberry'];
    var html = '';
    for (var i = 0; i < order.length; i += 1) {
      var id = order[i];
      var done = Boolean(state.explored[id]);
      html +=
        '<span class="hint-chip ' +
        (done ? 'is-filled' : 'is-ghost') +
        '">' +
        Art.fruitSvg(id) +
        (done ? '<span class="chip-check">' + Art.uiIcon('check') + '</span>' : '') +
        '</span>';
    }
    return html;
  }

  function colorHintHtml(targetColor) {
    var isRed = targetColor === 'red';
    return (
      '<span class="hint-swatch ' +
      (isRed ? 'is-red' : 'is-green') +
      '"></span>' +
      '<span class="hint-arrow">→</span>' +
      '<span class="hint-chip is-filled">' +
      Art.fruitSvg(isRed ? 'apple-red' : 'apple-green') +
      '</span>'
    );
  }

  function sizeHintHtml(targetSize) {
    var wantBig = targetSize === 'big';
    return (
      '<span class="hint-size-pair">' +
      '<span class="hint-size-item is-big ' +
      (wantBig ? 'is-target' : 'is-dim') +
      '">' +
      Art.fruitSvg('orange') +
      '</span>' +
      '<span class="hint-size-item is-small ' +
      (!wantBig ? 'is-target' : 'is-dim') +
      '">' +
      Art.fruitSvg('orange') +
      '</span>' +
      '</span>'
    );
  }

  function countHintHtml(pickedCount) {
    var html = '<span class="hint-count-slots">';
    for (var i = 1; i <= 2; i += 1) {
      var filled = pickedCount >= i;
      html +=
        '<span class="count-slot ' +
        (filled ? 'is-filled' : '') +
        '">' +
        Art.fruitSvg('banana') +
        (filled ? '<span class="count-slot-num">' + i + '</span>' : '') +
        '</span>';
    }
    html += '</span>';
    return html;
  }

  function orderHintHtml() {
    var redSlots = '';
    for (var i = 1; i <= 2; i += 1) {
      var done = state.orderPickedRed >= i;
      redSlots +=
        '<span class="hint-chip ' +
        (done ? 'is-filled' : '') +
        '">' +
        Art.fruitSvg('apple-red') +
        (done ? '<span class="chip-check">' + Art.uiIcon('check') + '</span>' : '') +
        '</span>';
    }
    var orangeDone = state.orderPickedBigOrange >= 1;
    var orangeSlot =
      '<span class="order-size-compare">' +
      '<span class="hint-chip hint-chip-big ' +
      (orangeDone ? 'is-filled' : 'is-target-big') +
      '">' +
      Art.fruitSvg('orange') +
      (orangeDone ? '<span class="chip-check">' + Art.uiIcon('check') + '</span>' : '') +
      '</span>' +
      '<span class="order-size-ref-small" aria-hidden="true">' +
      Art.fruitSvg('orange') +
      '</span>' +
      '</span>';

    return (
      '<span class="order-row">' +
      '<span class="order-num-badge">2</span>' +
      redSlots +
      '</span>' +
      '<span class="order-row">' +
      '<span class="order-num-badge">1</span>' +
      orangeSlot +
      '</span>'
    );
  }

  /* ---------- HELPER SINKRON UCAPAN & ANIMASI ---------- */
  function createBeatGate(speechText, minMs, maxMs, onReady) {
    var token = state.runId;
    var startedAt = Date.now();
    var animDone = false;
    var speechDone = false;
    var finished = false;
    var timerId = null;

    function cancelLocal() {
      if (timerId === null) return;
      global.clearTimeout(timerId);
      var idx = state.timers.indexOf(timerId);
      if (idx !== -1) state.timers.splice(idx, 1);
      timerId = null;
    }

    function tryFinish(force) {
      if (finished || token !== state.runId) return;
      if (!force && (!animDone || !speechDone)) return;
      var elapsed = Date.now() - startedAt;
      var waitMore = force ? 0 : Math.max(0, minMs - elapsed);
      if (waitMore > 0) {
        cancelLocal();
        timerId = later(function () {
          tryFinish(true);
        }, waitMore);
        return;
      }
      finished = true;
      cancelLocal();
      onReady();
    }

    var willSpeak = Boolean(speechText) && Audio.speak(speechText, {
      onDone: function () {
        if (finished || token !== state.runId) return;
        speechDone = true;
        cancelLocal();
        timerId = later(function () {
          tryFinish(false);
        }, 180);
      }
    });

    if (!willSpeak) {
      speechDone = true;
    } else {
      timerId = later(function () {
        tryFinish(true);
      }, maxMs);
    }

    return {
      markAnimDone: function () {
        if (finished || token !== state.runId) return;
        animDone = true;
        tryFinish(false);
      }
    };
  }

  /* ---------- MASUK KE SETIAP LANGKAH ---------- */
  function startExplore() {
    bumpRun();
    state.stepIndex = 0;
    state.subRound = 0;
    state.exploreAdvanceTriggered = false;
    state.exploreAutoTimer = null;
    state.explored = {};
    state.hintHighlightIds = [];
    state.basketItems = [];
    setBasketVisible(false);
    updateBasketBadge('');
    showNextButton(false);

    state.items = [
      { id: 'apple-red', type: 'apple-red', ariaLabel: 'Apel merah', showHand: true },
      { id: 'banana', type: 'banana', ariaLabel: 'Pisang' },
      { id: 'orange', type: 'orange', ariaLabel: 'Jeruk' },
      { id: 'strawberry', type: 'strawberry', ariaLabel: 'Stroberi' }
    ];

    setScreen('play');
    setMascotMood('guide');
    setBubble('Ketuk buahnya, yuk!', 'guide', exploreHintHtml());
    renderProgressBar();
    renderFruits('mode-explore');
    Audio.speak('Ayo kenali buahnya! Ketuk buah di meja, yuk!');
  }

  function triggerExploreAdvance() {
    if (state.exploreAdvanceTriggered || state.busy || state.transitioning) return;
    if (state.screen !== 'play' || STEP_IDS[state.stepIndex] !== 'explore') return;
    state.exploreAdvanceTriggered = true;
    if (state.exploreAutoTimer !== null) {
      global.clearTimeout(state.exploreAutoTimer);
      var idx = state.timers.indexOf(state.exploreAutoTimer);
      if (idx !== -1) state.timers.splice(idx, 1);
      state.exploreAutoTimer = null;
    }
    showTransition('explore', 'color', 'Pilih warna!', 'Ayo pilih warna!', function () {
      startColor(0);
    });
  }

  function startColor(round) {
    bumpRun();
    state.stepIndex = 1;
    state.subRound = round || 0;
    state.hintHighlightIds = [];
    state.basketItems = [];
    setBasketVisible(true);
    updateBasketBadge('');
    renderBasketItems(dom.basketItems, []);
    showNextButton(false);

    var targetColor = state.subRound === 0 ? 'red' : 'green';
    // Tahan susunan pasangan di kedua subronde agar subronde 0 & 1 menuntut sisi berbeda
    var redItem = { id: 'c-red', type: 'apple-red', color: 'red', ariaLabel: 'Apel merah' };
    var greenItem = { id: 'c-green', type: 'apple-green', color: 'green', ariaLabel: 'Apel hijau' };
    var pair = state.colorRedFirst ? [redItem, greenItem] : [greenItem, redItem];

    state.items = pair;
    setScreen('play');
    setMascotMood('guide');
    var prompt = targetColor === 'red' ? 'Pilih apel merah!' : 'Pilih apel hijau!';
    setBubble(prompt, 'guide', colorHintHtml(targetColor));
    renderProgressBar();
    renderFruits('mode-color');
    Audio.speak(prompt);
  }

  function startSize(round) {
    bumpRun();
    state.stepIndex = 2;
    state.subRound = round || 0;
    state.hintHighlightIds = [];
    state.basketItems = [];
    setBasketVisible(true);
    updateBasketBadge('');
    renderBasketItems(dom.basketItems, []);
    showNextButton(false);

    var targetSize = state.subRound === 0 ? 'big' : 'small';
    // Tahan susunan pasangan di kedua subronde agar subronde 0 & 1 menuntut sisi berbeda
    var bigItem = { id: 's-big', type: 'orange', size: 'big', sizeClass: 'size-big', ariaLabel: 'Jeruk besar' };
    var smallItem = { id: 's-small', type: 'orange', size: 'small', sizeClass: 'size-small', ariaLabel: 'Jeruk kecil' };
    var pair = state.sizeBigFirst ? [bigItem, smallItem] : [smallItem, bigItem];

    state.items = pair;
    setScreen('play');
    setMascotMood('guide');
    var prompt = targetSize === 'big' ? 'Pilih jeruk besar!' : 'Pilih jeruk kecil!';
    setBubble(prompt, 'guide', sizeHintHtml(targetSize));
    renderProgressBar();
    renderFruits('mode-size');
    Audio.speak(prompt);
  }

  function startCount() {
    bumpRun();
    state.stepIndex = 3;
    state.subRound = 0;
    state.countPicked = 0;
    state.hintHighlightIds = [];
    state.basketItems = [];
    setBasketVisible(true);
    updateBasketBadge('0 / 2');
    renderBasketItems(dom.basketItems, []);
    showNextButton(false);

    state.items = [
      { id: 'b-1', type: 'banana', ariaLabel: 'Pisang satu' },
      { id: 'b-2', type: 'banana', ariaLabel: 'Pisang dua' },
      { id: 'b-3', type: 'banana', ariaLabel: 'Pisang tiga' }
    ];

    setScreen('play');
    setMascotMood('guide');
    setBubble('Ambil 2 pisang!', 'guide', countHintHtml(0));
    renderProgressBar();
    renderFruits('mode-count');
    Audio.speak('Ada tiga pisang. Ambil dua pisang, ya! Ketuk satu per satu.');
  }

  function startOrder() {
    bumpRun();
    state.stepIndex = 4;
    state.subRound = 0;
    state.orderPickedRed = 0;
    state.orderPickedBigOrange = 0;
    state.hintHighlightIds = [];
    state.basketItems = [];
    setBasketVisible(true);
    updateBasketBadge('0 / 3');
    renderBasketItems(dom.basketItems, []);
    showNextButton(false);

    state.items = [
      { id: 'o-red-1', type: 'apple-red', kind: 'red-apple', ariaLabel: 'Apel merah' },
      { id: 'o-green', type: 'apple-green', kind: 'green-apple', ariaLabel: 'Apel hijau' },
      { id: 'o-red-2', type: 'apple-red', kind: 'red-apple', ariaLabel: 'Apel merah' },
      { id: 'o-big-orange', type: 'orange', kind: 'big-orange', sizeClass: 'size-big', ariaLabel: 'Jeruk besar' },
      { id: 'o-small-orange', type: 'orange', kind: 'small-orange', sizeClass: 'size-small', ariaLabel: 'Jeruk kecil' }
    ];

    setScreen('play');
    setMascotMood('guide');
    setBubble('Isi keranjang piknik!', 'guide', orderHintHtml());
    renderProgressBar();
    renderFruits('mode-order');
    Audio.speak('Pesanan piknik! Masukkan dua apel merah dan satu jeruk besar.');
  }

  function startPicnic() {
    var collectedItems = state.basketItems.slice();
    bumpRun();
    state.basketItems = collectedItems;
    state.completedSteps.order = true;
    setScreen('picnic');
    renderProgressBar();

    dom.picnicMascot.innerHTML = Art.ziviSvg('celebrate');
    dom.picnicBasketDisplay.innerHTML =
      '<div class="basket-back">' +
      Art.basketBackSvg() +
      '</div>' +
      '<div class="basket-items" id="picnic-basket-items"></div>' +
      '<div class="basket-front">' +
      Art.basketFrontSvg() +
      '</div>';

    renderBasketItems($('picnic-basket-items'), collectedItems, { isPicnic: true });

    Audio.playFanfare();
    Audio.speak('Hore! Bekal piknik siap! Terima kasih sudah membantu Zivi!');

    // Kilau lembut perayaan di sekitar keranjang
    later(function () {
      var rect = dom.picnicBasketDisplay.getBoundingClientRect();
      if (rect.width) {
        burstSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.32, 14);
      }
    }, 260);
    later(function () {
      var rect = dom.picnicMascot.getBoundingClientRect();
      if (rect.width) {
        burstSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.25, 10);
      }
    }, 680);
  }

  /* ---------- LOGIKA SENTUHAN BUAH ---------- */
  function handleFruitTap(item, btn) {
    if (state.busy || state.screen !== 'play' || item.collected) return;
    var now = Date.now();
    if (now - state.lastTapAt < 160) return;
    state.lastTapAt = now;

    Audio.unlock();
    var stepId = STEP_IDS[state.stepIndex];

    if (stepId === 'explore') {
      handleExploreTap(item, btn);
    } else if (stepId === 'color') {
      handleColorTap(item, btn);
    } else if (stepId === 'size') {
      handleSizeTap(item, btn);
    } else if (stepId === 'count') {
      handleCountTap(item, btn);
    } else if (stepId === 'order') {
      handleOrderTap(item, btn);
    }
  }

  function handleExploreTap(item, btn) {
    var info = FRUIT_INFO[item.type];
    var isFirst = !state.explored[item.id];
    state.explored[item.id] = true;

    // Hilangkan ikon tangan dari semua buah setelah sentuhan pertama
    for (var i = 0; i < state.items.length; i += 1) {
      state.items[i].showHand = false;
    }

    var rect = btn.getBoundingClientRect();
    Audio.playPop();
    burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, isFirst ? 10 : 5);

    setMascotMood('happy');
    setBubble(info.name + '!', 'success', exploreHintHtml());
    renderFruits('mode-explore');

    var refreshedBtn = dom.fruitsZone.querySelector('[data-item-id="' + item.id + '"]');
    if (refreshedBtn) {
      refreshedBtn.classList.add('is-popping');
    }

    var doneCount = Object.keys(state.explored).length;
    if (doneCount >= 4) {
      state.completedSteps.explore = true;
      renderProgressBar();
      setMascotMood('celebrate');
      showNextButton(true, 'Lanjut', triggerExploreAdvance);

      if (isFirst && !state.exploreAdvanceTriggered) {
        var token = state.runId;
        var startedAt = Date.now();
        var scheduled = false;
        function scheduleAutoAdvance(delayMs) {
          if (scheduled || state.exploreAdvanceTriggered || token !== state.runId) return;
          scheduled = true;
          if (state.exploreAutoTimer !== null) {
            global.clearTimeout(state.exploreAutoTimer);
            var oldIdx = state.timers.indexOf(state.exploreAutoTimer);
            if (oldIdx !== -1) state.timers.splice(oldIdx, 1);
          }
          state.exploreAutoTimer = later(function () {
            state.exploreAutoTimer = null;
            triggerExploreAdvance();
          }, delayMs);
        }

        var willSpeak = Audio.speak(info.explorePhrase, {
          onDone: function (completed) {
            if (completed) {
              scheduleAutoAdvance(650);
            } else {
              var elapsed = Date.now() - startedAt;
              scheduleAutoAdvance(Math.max(220, 2200 - elapsed));
            }
          }
        });

        if (willSpeak) {
          // Batas aman jika onend/onerror tidak pernah dipanggil browser
          state.exploreAutoTimer = later(function () {
            state.exploreAutoTimer = null;
            triggerExploreAdvance();
          }, 5500);
        } else {
          scheduleAutoAdvance(2200);
        }
      } else {
        Audio.speak(info.explorePhrase);
      }
    } else {
      Audio.speak(info.explorePhrase);
    }
  }

  function handleColorTap(item, btn) {
    var targetColor = state.subRound === 0 ? 'red' : 'green';
    var targetId = targetColor === 'red' ? 'c-red' : 'c-green';

    if (item.color !== targetColor) {
      Audio.playGentleHint();
      setMascotMood('thinking');
      var wrongMsg =
        item.color === 'green'
          ? 'Itu apel hijau. Cari yang merah, ya!'
          : 'Itu apel merah. Cari yang hijau, ya!';
      setBubble(wrongMsg, 'hint', colorHintHtml(targetColor));
      nudgeWrongFruit(btn, [targetId]);
      Audio.speak(wrongMsg);
      return;
    }

    state.busy = true;
    state.hintHighlightIds = [];
    setItemCollected(item.id);
    Audio.playSuccess();
    setMascotMood('celebrate');

    var winMsg = targetColor === 'red' ? 'Hebat! Apel merah!' : 'Hebat! Apel hijau!';
    setBubble(winMsg, 'success', colorHintHtml(targetColor));

    var gate = createBeatGate(winMsg, 1150, 4500, function () {
      if (state.subRound === 0) {
        startColor(1);
      } else {
        state.completedSteps.color = true;
        renderProgressBar();
        showTransition('color', 'size', 'Pilih ukuran!', 'Ayo pilih ukuran!', function () {
          startSize(0);
        });
      }
    });

    flyFruitToBasket(btn, item.type, function () {
      state.basketItems.push({ type: item.type });
      renderBasketItems(dom.basketItems, state.basketItems);
      gate.markAnimDone();
    });
  }

  function handleSizeTap(item, btn) {
    var targetSize = state.subRound === 0 ? 'big' : 'small';
    var targetId = targetSize === 'big' ? 's-big' : 's-small';

    if (item.size !== targetSize) {
      Audio.playGentleHint();
      setMascotMood('thinking');
      var wrongMsg =
        item.size === 'small'
          ? 'Itu jeruk kecil. Pilih yang besar, ya!'
          : 'Itu jeruk besar. Pilih yang kecil, ya!';
      setBubble(wrongMsg, 'hint', sizeHintHtml(targetSize));
      nudgeWrongFruit(btn, [targetId]);
      Audio.speak(wrongMsg);
      return;
    }

    state.busy = true;
    state.hintHighlightIds = [];
    setItemCollected(item.id);
    Audio.playSuccess();
    setMascotMood('celebrate');

    var winMsg = targetSize === 'big' ? 'Betul! Jeruk besar!' : 'Betul! Jeruk kecil!';
    setBubble(winMsg, 'success', sizeHintHtml(targetSize));

    var gate = createBeatGate(winMsg, 1150, 4500, function () {
      if (state.subRound === 0) {
        startSize(1);
      } else {
        state.completedSteps.size = true;
        renderProgressBar();
        showTransition('size', 'count', 'Ayo berhitung!', 'Ayo hitung pisang!', function () {
          startCount();
        });
      }
    });

    flyFruitToBasket(btn, item.type, function () {
      state.basketItems.push({ type: item.type, size: item.size });
      renderBasketItems(dom.basketItems, state.basketItems);
      gate.markAnimDone();
    });
  }

  function handleCountTap(item, btn) {
    if (state.countPicked >= 2) {
      Audio.playGentleHint();
      Audio.speak('Sudah dua pisang!');
      return;
    }

    state.countPicked += 1;
    var n = state.countPicked;
    var rect = btn.getBoundingClientRect();

    state.busy = true;
    setItemCollected(item.id);
    Audio.playCount(n);
    showFloatingNumber(rect.left + rect.width / 2, rect.top + rect.height * 0.3, String(n));
    updateBasketBadge(n + ' / 2');
    setMascotMood(n >= 2 ? 'celebrate' : 'happy');
    setBubble(n === 1 ? 'Satu! Satu lagi, ya!' : 'Hore! Ada dua pisang!', 'success', countHintHtml(n));

    if (n === 1) {
      Audio.speak('Satu! Satu pisang lagi, ya!');
      flyFruitToBasket(btn, item.type, function () {
        state.basketItems.push({ type: item.type });
        renderBasketItems(dom.basketItems, state.basketItems);
        state.busy = false;
      });
    } else {
      var countGate = createBeatGate('Dua! Hore!', 1150, 4500, function () {
        showTransition('count', 'order', 'Pesanan piknik!', 'Ayo isi pesanan!', function () {
          startOrder();
        });
      });

      flyFruitToBasket(btn, item.type, function () {
        state.basketItems.push({ type: item.type });
        renderBasketItems(dom.basketItems, state.basketItems);
        state.completedSteps.count = true;
        renderProgressBar();
        countGate.markAnimDone();
      });
    }
  }

  function remainingOrderIds() {
    var ids = [];
    if (state.orderPickedRed < 2) {
      for (var i = 0; i < state.items.length; i += 1) {
        if (!state.items[i].collected && state.items[i].kind === 'red-apple') {
          ids.push(state.items[i].id);
        }
      }
    }
    if (state.orderPickedBigOrange < 1) {
      for (var j = 0; j < state.items.length; j += 1) {
        if (!state.items[j].collected && state.items[j].kind === 'big-orange') {
          ids.push(state.items[j].id);
        }
      }
    }
    return ids;
  }

  function handleOrderTap(item, btn) {
    var needRed = state.orderPickedRed < 2;
    var needBigOrange = state.orderPickedBigOrange < 1;

    if (item.kind === 'green-apple') {
      Audio.playGentleHint();
      setMascotMood('thinking');
      var msgGreen = needRed ? 'Itu apel hijau. Kita butuh apel merah!' : 'Apel merah sudah dua. Cari jeruk besar!';
      setBubble(msgGreen, 'hint', orderHintHtml());
      nudgeWrongFruit(btn, remainingOrderIds());
      Audio.speak(msgGreen);
      return;
    }

    if (item.kind === 'small-orange') {
      Audio.playGentleHint();
      setMascotMood('thinking');
      var msgSmall = needBigOrange ? 'Itu jeruk kecil. Kita butuh jeruk besar!' : 'Jeruk besar sudah ada. Cari apel merah!';
      setBubble(msgSmall, 'hint', orderHintHtml());
      nudgeWrongFruit(btn, remainingOrderIds());
      Audio.speak(msgSmall);
      return;
    }

    if (item.kind === 'red-apple' && !needRed) {
      Audio.playGentleHint();
      setMascotMood('thinking');
      var msgEnoughRed = 'Apel merah sudah dua! Cari jeruk besar, yuk!';
      setBubble(msgEnoughRed, 'hint', orderHintHtml());
      nudgeWrongFruit(btn, remainingOrderIds());
      Audio.speak(msgEnoughRed);
      return;
    }

    // Buah pesanan benar!
    state.busy = true;
    state.hintHighlightIds = [];
    setItemCollected(item.id);

    var speech = '';
    var bubbleMsg = '';
    var rect = btn.getBoundingClientRect();

    if (item.kind === 'red-apple') {
      state.orderPickedRed += 1;
      Audio.playCount(state.orderPickedRed);
      showFloatingNumber(rect.left + rect.width / 2, rect.top + rect.height * 0.3, String(state.orderPickedRed));
      var remRed = 2 - state.orderPickedRed;
      if (state.orderPickedRed === 1) {
        speech = 'Satu apel merah!';
        bubbleMsg = 'Satu apel merah!';
      } else {
        speech = 'Dua apel merah!';
        bubbleMsg = 'Dua apel merah!';
      }
      if (state.orderPickedRed < 2 || state.orderPickedBigOrange < 1) {
        var extra = remRed > 0 ? ' Tinggal satu apel merah lagi.' : ' Tinggal jeruk besar!';
        if (remRed > 0 && state.orderPickedBigOrange < 1) {
          extra = ' Lanjut cari buahnya, ya!';
        }
        speech += extra;
      }
    } else if (item.kind === 'big-orange') {
      state.orderPickedBigOrange += 1;
      Audio.playSuccess();
      speech = 'Satu jeruk besar!';
      bubbleMsg = 'Satu jeruk besar!';
      if (state.orderPickedRed < 2) {
        speech += ' Tinggal ' + NUM_WORDS[2 - state.orderPickedRed].toLowerCase() + ' apel merah lagi.';
      }
    }

    var totalDone = state.orderPickedRed + state.orderPickedBigOrange;
    updateBasketBadge(totalDone + ' / 3');

    var allDone = state.orderPickedRed >= 2 && state.orderPickedBigOrange >= 1;
    var itemSize = item.kind === 'big-orange' ? 'big' : '';
    setMascotMood(allDone ? 'celebrate' : 'happy');
    setBubble(allDone ? 'Pesanan lengkap!' : bubbleMsg, 'success', orderHintHtml());

    if (!allDone) {
      Audio.speak(speech);
      flyFruitToBasket(btn, item.type, function () {
        state.basketItems.push({ type: item.type, size: itemSize });
        renderBasketItems(dom.basketItems, state.basketItems);
        state.busy = false;
      });
    } else {
      var orderGate = createBeatGate('Lengkap! Ayo piknik!', 1100, 4500, function () {
        showTransition('order', 'picnic', 'Ayo piknik!', 'Hore, ayo piknik!', function () {
          startPicnic();
        });
      });

      flyFruitToBasket(btn, item.type, function () {
        state.basketItems.push({ type: item.type, size: itemSize });
        renderBasketItems(dom.basketItems, state.basketItems);
        state.completedSteps.order = true;
        renderProgressBar();
        orderGate.markAnimDone();
      });
    }
  }

  /* ---------- BERANDA & MULAI ---------- */
  function goHome() {
    bumpRun();
    Audio.stopSpeech();
    state.completedSteps = {};
    state.basketItems = [];
    state.stepIndex = 0;
    state.subRound = 0;
    setScreen('intro');
    renderProgressBar();
    dom.introMascot.innerHTML = Art.ziviSvg('wave');
    Audio.lastText = 'Selamat datang di Pasar Ceria! Ayo ketuk tombol Mulai!';
  }

  function startNewGame() {
    Audio.unlock();
    Audio.playTap();
    state.completedSteps = {};
    state.basketItems = [];
    // Acak sisi awal pasangan per sesi; posisi tetap ditahan selama kedua subronde
    state.colorRedFirst = Math.random() < 0.5;
    state.sizeBigFirst = Math.random() < 0.5;
    startExplore();
  }

  /* ---------- INISIALISASI ---------- */
  function initScene() {
    dom.app = $('app');
    dom.backdrop = $('backdrop');
    dom.ambientLayer = $('ambient-layer');
    dom.awningLayer = $('awning-layer');
    dom.progressBar = $('progress-bar');

    dom.btnHome = $('btn-home');
    dom.btnReplayVoice = $('btn-replay-voice');
    dom.btnSound = $('btn-sound');
    dom.iconHome = $('icon-home');
    dom.iconReplay = $('icon-replay');
    dom.iconSound = $('icon-sound');

    dom.screenIntro = $('screen-intro');
    dom.introMascot = $('intro-mascot');
    dom.introShowcase = $('intro-showcase');
    dom.btnStart = $('btn-start');
    dom.iconPlay = $('icon-play');

    dom.screenPlay = $('screen-play');
    dom.playMascot = $('play-mascot');
    dom.speechBubble = $('speech-bubble');
    dom.instructionText = $('instruction-text');
    dom.visualHint = $('visual-hint');
    dom.btnNextStep = $('btn-next-step');
    dom.nextPillLabel = $('next-pill-label');
    dom.iconNext = $('icon-next');
    dom.fruitsZone = $('fruits-zone');
    dom.basketZone = $('basket-zone');
    dom.basketWrap = $('basket-wrap');
    dom.basketBack = $('basket-back');
    dom.basketItems = $('basket-items');
    dom.basketFront = $('basket-front');
    dom.basketBadge = $('basket-badge');

    dom.screenPicnic = $('screen-picnic');
    dom.picnicMascot = $('picnic-mascot');
    dom.picnicBasketDisplay = $('picnic-basket-display');
    dom.btnPlayAgain = $('btn-play-again');
    dom.btnGoHome = $('btn-go-home');
    dom.iconAgain = $('icon-again');
    dom.iconHomeEnd = $('icon-home-end');

    dom.transitionBanner = $('transition-banner');
    dom.transitionIcons = $('transition-icons');
    dom.transitionText = $('transition-text');
    dom.fxLayer = $('fx-layer');

    // Render aset latar, tenda, kupu-kupu, ikon & keranjang
    dom.backdrop.innerHTML = Art.backdropSvg();
    dom.awningLayer.innerHTML = Art.awningSvg();
    dom.ambientLayer.innerHTML =
      '<div class="butterfly butterfly-1">' + Art.butterflySvg('#FFD147') + '</div>' +
      '<div class="butterfly butterfly-2">' + Art.butterflySvg('#FF9E94') + '</div>';

    dom.iconHome.innerHTML = Art.uiIcon('home');
    dom.iconReplay.innerHTML = Art.uiIcon('replay');
    dom.iconPlay.innerHTML = Art.uiIcon('play');
    dom.iconNext.innerHTML = Art.uiIcon('next');
    dom.iconAgain.innerHTML = Art.uiIcon('again');
    dom.iconHomeEnd.innerHTML = Art.uiIcon('home');

    dom.basketBack.innerHTML = Art.basketBackSvg();
    dom.basketFront.innerHTML = Art.basketFrontSvg();

    dom.introMascot.innerHTML = Art.ziviSvg('wave');
    dom.introShowcase.innerHTML =
      '<div class="showcase-fruit">' + Art.fruitSvg('apple-red') + '</div>' +
      '<div class="showcase-fruit">' + Art.fruitSvg('banana') + '</div>' +
      '<div class="showcase-fruit">' + Art.fruitSvg('orange') + '</div>' +
      '<div class="showcase-fruit">' + Art.fruitSvg('strawberry') + '</div>';

    Audio.init();
    updateSoundButton();

    // Event tombol utama
    dom.btnStart.addEventListener('click', startNewGame);
    dom.btnPlayAgain.addEventListener('click', startNewGame);
    dom.btnGoHome.addEventListener('click', function () {
      Audio.playTap();
      goHome();
    });
    dom.btnHome.addEventListener('click', function () {
      Audio.playTap();
      goHome();
    });
    dom.btnReplayVoice.addEventListener('click', function () {
      if (Audio.muted) {
        replayVisualCue();
        return;
      }
      Audio.unlock();
      var started = Audio.replay({
        onDone: function (completed) {
          if (!completed && !Audio.muted) {
            replayVisualCue();
          }
        }
      });
      if (!started) {
        replayVisualCue();
      }
      updateSoundButton();
    });
    dom.btnSound.addEventListener('click', function () {
      Audio.toggleMute();
      updateSoundButton();
      if (!Audio.muted) {
        Audio.unlock();
        Audio.playTap();
      }
    });

    goHome();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScene);
  } else {
    initScene();
  }
})(window);
