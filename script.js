(function () {
  'use strict';

  /* ═══════════════════════════════════════
     CONFIG
  ═══════════════════════════════════════ */
  const CFG = {
    v60: {
      ratio: 15, ideal: 16, min: 10, max: 25,
      temp: '92°C', grind: 'Média-fina', ratioLbl: '1 : 15',
      navSub: 'Sítio Três Barras · V60',
      stepsTtl: '<span class="curtain-line d1"><span>Pré-infusão e</span></span>' +
                '<span class="curtain-line d2"><span>um despejo.</span></span>' +
                '<span class="curtain-line d3"><span><em>Xícara limpa.</em></span></span>',
      warnAt: 180,
      times:  [30, 75, 180],
      starts: [ 0, 30,  75],
      labels: ['Pré-infusão', 'Despejo principal', 'Drenagem'],
      curatorNote: '"O Três Barras tem um perfil floral tão delicado que temperatura errada apaga tudo. ' +
                   'Trabalhamos <em>92°C</em> no V60 porque o filtro já faz o trabalho de limpeza — ' +
                   'a flor de laranjeira aparece com clareza e a tangerina fecha com acidez brilhante."',
      whyItems: [
        '<b>92°C</b> abre os florais do Honey sem queimar a acidez cítrica.',
        '<b>Pré-infusão 30s</b> libera o CO₂. Extração homogênea.',
        '<b>Razão 1:15</b> revela a baunilha no retrogosto sem pesar.'
      ],
      tipHTML: '<p><strong>Calibração:</strong> antes de 2:30 → mais fino. Depois de 3:00 → mais grosso.</p>' +
               '<p>Água a <strong>92°C</strong>. Sem improviso.</p>'
    },
    aeropress: {
      ratio: 8, ideal: 30, min: 20, max: 40,
      temp: '85°C', grind: 'Bimodal', ratioLbl: '1 : 8',
      navSub: 'Sítio Três Barras · Aeropress',
      stepsTtl: '<span class="curtain-line d1"><span>Filtro duplo,</span></span>' +
                '<span class="curtain-line d2"><span>pressão suave.</span></span>' +
                '<span class="curtain-line d3"><span><em>Bypass floral.</em></span></span>',
      warnAt: 110,
      times:  [  0,   0,  20,  30, 110, 125],
      starts: [  0,   0,   0,  20,  30, 110],
      labels: ['Filtro duplo', 'Café bimodal', '1ª água + agitação', '2ª água', 'Pressionar', 'Bypass'],
      curatorNote: '"O Três Barras é um floral que pede cuidado. <em>85°C</em> é a temperatura que ' +
                   'preserva a flor de laranjeira — mais quente e ela some. A moagem bimodal é o segredo: ' +
                   'grossa pra corpo sedoso, uma pitada fina pra complexidade. O <em>bypass</em> final ' +
                   'revela a tangerina e abre espaço pra baunilha no retrogosto."',
      whyItems: [
        '<b>85°C</b> protege os aromas florais delicados do Honey Process.',
        '<b>Moagem bimodal</b> — 28g grossa + 1,5g fina — cria diversidade de extração.',
        '<b>Bypass 75g</b> dilui a concentração revelando tangerina e baunilha.'
      ],
      tipHTML: '<p><strong>Calibração Aeropress:</strong> pressão muito fácil → moagem mais fina. ' +
               'Pressão travando → mais grossa.</p>' +
               '<p>Temperatura: <strong>85°C</strong>. O bypass é parte da receita, não opcional.</p>'
    }
  };

  let cur = 'v60';
  let cfg = CFG.v60;
  let steps = document.querySelectorAll('#stepsV60 .step');

  /* ═══════════════════════════════════════
     STORAGE
  ═══════════════════════════════════════ */
  const STORE = {
    get(k, d) {
      try { const v = localStorage.getItem('lucca:' + k); return v === null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('lucca:' + k, JSON.stringify(v)); } catch (e) {}
    }
  };

  /* ═══════════════════════════════════════
     TOAST
  ═══════════════════════════════════════ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function toast(msg, ms = 2400) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), ms);
  }

  /* ═══════════════════════════════════════
     ÁUDIO
  ═══════════════════════════════════════ */
  let audioCtx = null;
  let soundOn = STORE.get('sound', true);

  function ensureAudio() {
    if (audioCtx) return audioCtx;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    } catch (e) {}
    return audioCtx;
  }

  function chime(kind = 'step') {
    if (!soundOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    const freqs = kind === 'final' ? [880, 1320] : [880];
    const dur = kind === 'final' ? 0.45 : 0.32;

    freqs.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, now + i * 0.12);
      g.gain.linearRampToValueAtTime(0.18, now + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + dur);
      o.connect(g).connect(ctx.destination);
      o.start(now + i * 0.12);
      o.stop(now + i * 0.12 + dur + 0.05);
    });
  }

  function applySoundUI() {
    document.getElementById('soundBtn')?.classList.toggle('is-muted', !soundOn);
  }
  applySoundUI();

  window.toggleSound = () => {
    soundOn = !soundOn;
    STORE.set('sound', soundOn);
    applySoundUI();
    toast(soundOn ? 'Som ligado' : 'Som desligado');
    if (soundOn) chime('step');
  };

  /* ═══════════════════════════════════════
     WAKE LOCK
  ═══════════════════════════════════════ */
  let wakeLock = null;

  async function requestWakeLock() {
    if (!('wakeLock' in navigator)) return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch (e) {}
  }

  function releaseWakeLock() {
    if (wakeLock) {
      try { wakeLock.release(); } catch (e) {}
      wakeLock = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && running) requestWakeLock();
  });

  /* ═══════════════════════════════════════
     METHOD SWITCH
  ═══════════════════════════════════════ */
  const mPill = document.getElementById('mPill');

  function initPill() {
    const btn = document.querySelector('.method-switch button.on');
    if (btn && mPill) mPill.style.width = btn.offsetWidth + 'px';
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(initPill);
  window.addEventListener('load', initPill);
  initPill();

  window.setMethod = (m) => {
    if (m === cur) return;
    if (running) toggleTimer();
    resetTimer();

    const mc = document.getElementById('mContent');
    mc.style.transition = 'opacity .3s, filter .3s';
    mc.style.opacity = '0';
    mc.style.filter  = 'blur(8px)';

    setTimeout(() => {
      cur = m;
      cfg = CFG[m];

      const navSub = document.getElementById('navSub');
      if (navSub) navSub.textContent = cfg.navSub;

      document.querySelectorAll('.method-switch button').forEach(b => {
        b.classList.toggle('on', b.dataset.m === m);
      });
      const activeBtn = document.querySelector('.method-switch button[data-m="' + m + '"]');
      const v60Btn    = document.querySelector('.method-switch button[data-m="v60"]');
      if (mPill && activeBtn && v60Btn) {
        mPill.style.width = activeBtn.offsetWidth + 'px';
        mPill.style.transform = m === 'v60'
          ? ''
          : 'translateX(' + (activeBtn.offsetLeft - v60Btn.offsetLeft) + 'px)';
      }
      const mSwitch = document.getElementById('mSwitch');
      if (mSwitch) mSwitch.dataset.m = m;

      document.getElementById('pTemp').textContent     = cfg.temp;
      document.getElementById('pGrind').textContent    = cfg.grind;
      document.getElementById('ratioPill').textContent = cfg.ratioLbl;

      // stepsTitle — re-injeta e reanima as curtain-lines
      const stepsTitleEl = document.getElementById('stepsTitle');
      stepsTitleEl.innerHTML = cfg.stepsTtl;
      // próximo frame: força reflow e dispara .on nas novas linhas
      requestAnimationFrame(() => {
        const lines = stepsTitleEl.querySelectorAll('.curtain-line');
        lines.forEach(l => l.classList.remove('on'));
        // força reflow pra reset valer
        void stepsTitleEl.offsetWidth;
        lines.forEach(l => l.classList.add('on'));
      });

      document.getElementById('tipTxt').innerHTML      = cfg.tipHTML;
      document.getElementById('curatorNote').innerHTML = cfg.curatorNote;

      const wi = document.getElementById('whyItems');
      if (wi) wi.innerHTML = cfg.whyItems.map(t => '<span class="cpill">' + t + '</span>').join('');

      slider.min   = cfg.min;
      slider.max   = cfg.max;
      slider.value = cfg.ideal;
      document.getElementById('sMin').textContent = cfg.min + 'g';
      document.getElementById('sMax').textContent = cfg.max + 'g';

      document.getElementById('blockV60').style.display         = m === 'v60'        ? '' : 'none';
      document.getElementById('blockAeropress').style.display   = m === 'aeropress'  ? '' : 'none';
      document.getElementById('stepsV60').style.display         = m === 'v60'        ? '' : 'none';
      document.getElementById('stepsAeropress').style.display   = m === 'aeropress'  ? '' : 'none';

      document.querySelectorAll('.cmp-card').forEach(c => {
        c.classList.toggle('selected', c.dataset.m === m);
      });

      steps = document.querySelectorAll(
        (m === 'v60' ? '#stepsV60' : '#stepsAeropress') + ' .step'
      );

      render();
      goStep(0, true);
      updateLastDose();

      mc.style.opacity = '1';
      mc.style.filter  = 'blur(0)';
    }, 280);
  };

  /* ═══════════════════════════════════════
     LAST DOSE
  ═══════════════════════════════════════ */
  function updateLastDose() {
    const last = STORE.get('lastDose:' + cur, null);
    const el = document.getElementById('lastDose');
    if (!el) return;
    if (!last) { el.classList.remove('on'); return; }
    el.querySelector('.ld-val').textContent = last.coffee + 'g · ' + last.water + 'g de água';
    el.classList.add('on');
  }

  function saveDose() {
    const c = +slider.value;
    const w = Math.round(c * cfg.ratio);
    STORE.set('lastDose:' + cur, { coffee: c, water: w, t: Date.now() });
  }

  /* ═══════════════════════════════════════
     DOSE RENDER
  ═══════════════════════════════════════ */
  const slider = document.getElementById('slider');

  function render() {
    const pct = (cfg.ideal - cfg.min) / (cfg.max - cfg.min) * 100;
    const iMark = document.getElementById('iMark');
    if (iMark) iMark.style.left = 'calc(' + pct + '% - 1px)';

    const c = +slider.value;
    const w = Math.round(c * cfg.ratio);
    const isIdeal = c === cfg.ideal;

    document.getElementById('pCoffee').textContent  = c + 'g';
    document.getElementById('pWater').textContent   = w + 'g';
    document.getElementById('doseN').textContent    = c;
    document.getElementById('doseW').textContent    = w;
    document.getElementById('idealTxt').textContent = 'Nossa receita · ' + cfg.ideal + 'g';
    document.getElementById('doseN').classList.toggle('ideal', isIdeal);
    document.getElementById('idealTag').classList.toggle('on', isIdeal);
    slider.classList.toggle('ideal-pos', isIdeal);

    if (cur === 'v60') {
      const bloom = Math.round(w * 35 / 240);
      const main  = w - bloom;
      const bPct  = bloom / w * 100;
      document.getElementById('w0').textContent = bloom;
      document.getElementById('w1').textContent = main;
      document.getElementById('w2').textContent = w;
      document.getElementById('fBloom').style.cssText = 'left:0;width:' + bPct + '%';
      document.getElementById('fMain').style.cssText  = 'left:' + bPct + '%;width:' + (100 - bPct) + '%';
      document.querySelectorAll('#stepsV60 .t-bloom').forEach(el => el.textContent = bloom + 'g');
      document.querySelectorAll('#stepsV60 .t-main').forEach(el  => el.textContent = main  + 'g');
      document.querySelectorAll('#stepsV60 .t-total').forEach(el => el.textContent = w     + 'g');
      const badges = document.querySelectorAll('#stepsV60 .step-badge[data-b]');
      if (badges[0]) badges[0].textContent = '+' + bloom + 'g';
      if (badges[1]) badges[1].textContent = '+' + main  + 'g';

    } else {
      const totalW  = w;
      const pour1   = Math.round(totalW * 0.286);
      const bypass  = Math.round(totalW * 0.306);
      const pour2   = totalW - pour1 - bypass;

      const aw0El = document.getElementById('aw0');
      const aw1El = document.getElementById('aw1');
      const aw2El = document.getElementById('aw2');
      const aw3El = document.getElementById('aw3');
      if (aw0El) aw0El.textContent = pour1;
      if (aw1El) aw1El.textContent = pour2;
      if (aw2El) aw2El.textContent = bypass;
      if (aw3El) aw3El.textContent = totalW;

      const b0 = document.querySelector('#stepsAeropress .step-badge[data-b="aw0"]');
      const b1 = document.querySelector('#stepsAeropress .step-badge[data-b="aw1"]');
      const b2 = document.querySelector('#stepsAeropress .step-badge[data-b="aw2"]');
      if (b0) b0.textContent = '+' + pour1 + 'g';
      if (b1) b1.textContent = '+' + pour2 + 'g';
      if (b2) b2.textContent = '+' + bypass + 'g';

      document.querySelectorAll('#stepsAeropress .t-aw0').forEach(el => el.textContent = pour1 + 'g');
      document.querySelectorAll('#stepsAeropress .t-aw1').forEach(el => el.textContent = pour2 + 'g');
      document.querySelectorAll('#stepsAeropress .t-aw2').forEach(el => el.textContent = bypass + 'g');
    }

    const diff   = c - cfg.ideal;
    const zone   = document.getElementById('calibZone');
    const cursor = document.getElementById('calibCursor');
    let cursorPct;

    if (diff < -1) {
      cursorPct = Math.max(2, 30 - Math.abs(diff + 1) * 8);
      zone.className   = 'calib-zone under';
      zone.textContent = 'Sub-extração — moa mais fino';
    } else if (diff > 1) {
      cursorPct = Math.min(98, 70 + (diff - 1) * 8);
      zone.className   = 'calib-zone over';
      zone.textContent = 'Super-extração — moa mais grosso';
    } else {
      cursorPct = 35 + (diff + 1) * 15;
      zone.className   = 'calib-zone ideal';
      zone.textContent = diff === 0 ? '✦ Zona ideal — nossa receita' : 'Próximo do ideal';
    }
    if (cursor) cursor.style.left = cursorPct + '%';
  }

  slider.addEventListener('input', render);

  /* ═══════════════════════════════════════
     STEPS
  ═══════════════════════════════════════ */
  window.goStep = (idx, silent) => {
    steps.forEach((s, i) => {
      s.classList.remove('active');
      s.classList.toggle('done', i < idx);
    });
    if (steps[idx]) steps[idx].classList.add('active');
    const lbl = document.getElementById('timerLabel');
    if (lbl) lbl.textContent = cfg.labels[idx] || '';
    if (!silent && navigator.vibrate) navigator.vibrate([35]);
  };

  /* ═══════════════════════════════════════
     TIMER
  ═══════════════════════════════════════ */
  let sec = 0, running = false, iv = null;
  const clockEl = document.getElementById('clock');
  const tPlay   = document.getElementById('tPlay');
  const fmt = s => Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);

  window.toggleTimer = () => {
    ensureAudio();
    if (running) {
      clearInterval(iv); running = false;
      tPlay.textContent = '▶'; tPlay.classList.remove('active');
      releaseWakeLock();
    } else {
      saveDose();
      running = true;
      tPlay.textContent = '❚❚'; tPlay.classList.add('active');
      requestWakeLock();
      iv = setInterval(() => {
        sec++;
        clockEl.textContent = fmt(sec);
        clockEl.classList.toggle('warn', sec >= cfg.warnAt);
        tick();
      }, 1000);
    }
  };

  window.resetTimer = () => {
    clearInterval(iv); running = false; sec = 0;
    clockEl.textContent = '0:00'; clockEl.classList.remove('warn');
    tPlay.textContent = '▶'; tPlay.classList.remove('active');
    document.querySelectorAll('.step-prog-fill').forEach(f => f.style.width = '0%');
    steps.forEach(s => s.classList.remove('done'));
    goStep(0, true);
    releaseWakeLock();
  };

  function tick() {
    const sel = (cur === 'v60' ? '#stepsV60' : '#stepsAeropress') + ' .step-prog-fill';
    document.querySelectorAll(sel).forEach((fill, i) => {
      const dur = cfg.times[i] - cfg.starts[i];
      if (dur <= 0) return;
      const el = sec - cfg.starts[i];
      if (el < 0) {
        fill.style.width = '0%';
      } else if (el >= dur) {
        fill.style.width = '100%';
        if (i < cfg.times.length - 1 && sec === cfg.times[i]) {
          goStep(i + 1);
          chime('step');
          if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
          const active = document.querySelector('.step.active');
          if (active) active.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        if (i === cfg.times.length - 1 && sec === cfg.times[i]) {
          chime('final');
          if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
        }
      } else {
        fill.style.width = Math.round(el / dur * 100) + '%';
      }
    });
  }

  /* ═══════════════════════════════════════
     FOCUS MODE
  ═══════════════════════════════════════ */
  window.toggleFocus = () => {
    const on = document.body.classList.toggle('focus-mode');
    document.getElementById('focusNavBtn')?.classList.toggle('focus-active', on);
    if (on) {
      document.getElementById('stepsSection')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  /* ═══════════════════════════════════════
     INTERSECTION — bars (sem radar)
  ═══════════════════════════════════════ */
  const onEnter = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const t = e.target;
      t.querySelectorAll('.flavor-int-fill, .cmp-trait-fill')
        .forEach(f => { f.style.width = f.dataset.w + '%'; });
      onEnter.unobserve(t);
    });
  }, { threshold: 0.25 });

  ['flavorGrid', 'cmpCards']
    .map(id => document.getElementById(id))
    .filter(Boolean)
    .forEach(el => onEnter.observe(el));

  /* ═══════════════════════════════════════
     TEMPERATURE JOURNEY
  ═══════════════════════════════════════ */
  let activeTemp = null;

  document.querySelectorAll('.temp-item').forEach(item => {
    item.addEventListener('click', function () {
      const idx    = +this.dataset.idx;
      const detail = document.getElementById('tempDetail');

      if (activeTemp === idx) {
        detail.classList.remove('on');
        this.classList.remove('active');
        activeTemp = null;
        return;
      }

      document.querySelectorAll('.temp-item').forEach(i => i.classList.remove('active'));
      this.classList.add('active');
      activeTemp = idx;

      detail.innerHTML =
        '<div class="temp-detail-deg">'   + this.dataset.deg   + '</div>' +
        '<div class="temp-detail-title">' + this.dataset.title + '</div>' +
        '<div class="temp-detail-text">'  + this.dataset.text  + '</div>' +
        '<div class="temp-detail-notes">' +
          this.dataset.notes.split(' · ')
            .map(n => '<span class="temp-note-pill">' + n + '</span>')
            .join('') +
        '</div>';
      detail.classList.add('on');
    });
  });

  /* ═══════════════════════════════════════
     CARD SELECTION
  ═══════════════════════════════════════ */
  window.selectCard = (m) => {
    setMethod(m);
    setTimeout(() => {
      document.querySelector('.method-wrap')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 320);
  };

  /* ═══════════════════════════════════════
     FEEDBACK → WhatsApp
  ═══════════════════════════════════════ */
  const WA_NUMBER = '554187627267';
  const METHOD_LABEL = { v60: 'V60', aeropress: 'Aeropress' };

  const fbPhotoInput = document.getElementById('fbPhotoInput');
  const fbPhotoBtn   = document.getElementById('fbPhotoBtn');
  const fbPhotoLabel = document.getElementById('fbPhotoLabel');
  let attachedPhoto = null;

  if (fbPhotoBtn) {
    fbPhotoBtn.addEventListener('click', () => fbPhotoInput?.click());
  }

  if (fbPhotoInput) {
    fbPhotoInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      attachedPhoto = { file, name: file.name };
      if (fbPhotoLabel) {
        fbPhotoLabel.textContent = 'Foto anexada · ' +
          (file.size > 1024 * 1024
            ? (file.size / 1048576).toFixed(1) + ' MB'
            : Math.round(file.size / 1024) + ' KB');
      }
      fbPhotoBtn?.classList.add('has-photo');
      toast('Foto pronta · toque uma opção para enviar', 3000);
    });
  }

  document.querySelectorAll('.fb-opt').forEach(btn => {
    btn.addEventListener('click', async function () {
      const baseMsg = this.dataset.msg || '';
      const method  = METHOD_LABEL[cur] || 'V60';
      const dose    = +slider.value;
      const water   = Math.round(dose * cfg.ratio);
      const fullMsg = baseMsg +
        '\n\n— Meu preparo —' +
        '\nMétodo: ' + method +
        '\nDose: ' + dose + 'g · ' + water + 'g de água' +
        '\nTemperatura: ' + cfg.temp;

      // feedback tátil/visual no botão
      this.style.transform = 'scale(.96)';
      setTimeout(() => { this.style.transform = ''; }, 150);
      if (navigator.vibrate) navigator.vibrate(30);

      // ─── SEM FOTO ──────────────────────────────────
      // Caminho direto: wa.me com mensagem pronta abre
      // a conversa do Deivid já com o texto preenchido.
      if (!attachedPhoto) {
        const url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(fullMsg);
        window.open(url, '_blank', 'noopener');
        return;
      }

      // ─── COM FOTO ──────────────────────────────────
      // Web Share API: envia foto + mensagem juntos.
      // O share sheet do sistema aparece; usuário escolhe
      // WhatsApp e o contato Deivid (que já estará nos
      // recentes ou na busca).
      if (navigator.canShare) {
        const shareData = {
          title: 'Sítio Três Barras · Lucca',
          text:  fullMsg,
          files: [attachedPhoto.file]
        };
        if (navigator.canShare(shareData)) {
          try {
            await navigator.share(shareData);
            toast('Escolha WhatsApp para enviar', 3500);
            return;
          } catch (err) {
            if (err.name === 'AbortError') return; // usuário cancelou
            console.warn('share error:', err);
            // cai pro fallback abaixo
          }
        }
      }

      // ─── FALLBACK ──────────────────────────────────
      // Web Share indisponível ou falhou.
      // 1. Copia a mensagem no clipboard (pra colar)
      // 2. Abre wa.me direto na conversa do Deivid
      // 3. Usuário anexa a foto e cola o texto
      let copied = false;
      try {
        await navigator.clipboard.writeText(fullMsg);
        copied = true;
      } catch (e) {
        console.warn('clipboard error:', e);
      }

      const url = 'https://wa.me/' + WA_NUMBER;
      window.open(url, '_blank', 'noopener');

      toast(
        copied
          ? 'Mensagem copiada — anexe a foto e cole o texto'
          : 'Anexe a foto e digite sua mensagem no WhatsApp',
        5500
      );
    });
  });

  /* ═══════════════════════════════════════
     REVEAL OBSERVER — cobre .r, .curtain-line, .clip-reveal, .clip-h
  ═══════════════════════════════════════ */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('on');
        revealObs.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -48px 0px', threshold: .05 });
  document.querySelectorAll('.r, .curtain-line, .clip-reveal, .clip-h')
    .forEach(el => {
      // hero anima via boot programado, não via scroll observer
      if (el.closest('.hero')) return;
      revealObs.observe(el);
    });

  /* ═══════════════════════════════════════
     HERO REVEAL — split letras + dispara após boot
     Cada char do <h1> anima individualmente com
     translateY + blur + opacity (efeito cinemático).
     "Três" começa primeiro; "Barras" entra após
     pausa dramática para destacar o itálico vermelho.
  ═══════════════════════════════════════ */
  function splitHeroChars() {
    document.querySelectorAll('.hero-title .curtain-line').forEach((line, lineIdx) => {
      const inner = line.querySelector(':scope > span');
      if (!inner || line.classList.contains('has-chars')) return;

      // Detecta se a linha tem <em> dentro (preserva o italic)
      const em = inner.querySelector('em');
      const target = em || inner;
      const text = target.textContent;

      // baseDelay: linha 1 (Três) começa cedo; linha 2 (Barras) tem
      // pausa maior pra criar respiração entre as palavras
      const baseDelay = lineIdx === 0 ? 0.15 : 0.65;
      const stepDelay = 0.045; // 45ms entre cada char

      target.innerHTML = text.split('').map((char, i) => {
        const ch = char === ' ' ? '\u00A0' : char;
        const delay = baseDelay + i * stepDelay;
        return `<span class="char" style="transition-delay:${delay}s">${ch}</span>`;
      }).join('');

      line.classList.add('has-chars');
    });
  }

  function fireHeroReveal() {
    splitHeroChars();
    // próximo frame: estado inicial dos chars está pintado, agora dispara .on
    requestAnimationFrame(() => {
      document.querySelectorAll('.hero .curtain-line, .hero .clip-reveal, .hero .clip-h')
        .forEach(el => el.classList.add('on'));
    });
  }

  /* ═══════════════════════════════════════
     TIMER STICKY OBSERVER
  ═══════════════════════════════════════ */
  const timerObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      document.getElementById('timer')?.classList.toggle('on', e.isIntersecting);
    });
  }, { rootMargin: '-100px 0px 0px 0px', threshold: .01 });
  const stepsSection = document.getElementById('stepsSection');
  if (stepsSection) timerObs.observe(stepsSection);

  /* ═══════════════════════════════════════
     JOURNEY BAR — scrollspy
  ═══════════════════════════════════════ */
  const journeyEl = document.getElementById('journey');
  const jSteps    = Array.from(document.querySelectorAll('.j-step'));
  const sectionEls = jSteps
    .map(s => document.getElementById(s.dataset.section))
    .filter(Boolean);

  function updateJourney() {
    if (!journeyEl) return;

    const hero = document.getElementById('hero');
    const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
    journeyEl.classList.toggle('on', heroBottom < 80);

    const vh = window.innerHeight;
    const trigger = vh * 0.4;
    let activeIdx = -1;

    sectionEls.forEach((sec, i) => {
      const r = sec.getBoundingClientRect();
      if (r.top <= trigger && r.bottom > trigger) activeIdx = i;
    });

    if (activeIdx === -1) {
      sectionEls.forEach((sec, i) => {
        if (sec.getBoundingClientRect().top < trigger) activeIdx = i;
      });
    }

    jSteps.forEach((step, i) => {
      step.classList.toggle('is-active', i === activeIdx);
      step.classList.toggle('is-done',   i < activeIdx);
    });
  }

  jSteps.forEach(step => {
    step.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.getElementById(this.dataset.section);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ═══════════════════════════════════════
     SCROLL HANDLERS
  ═══════════════════════════════════════ */
  const nav    = document.getElementById('nav');
  const fab    = document.getElementById('fab');
  const heroBg = document.getElementById('heroBg');
  const prog   = document.getElementById('prog');

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const s = window.scrollY;
      const h = document.body.scrollHeight - window.innerHeight;

      nav?.classList.toggle('solid', s > 60);
      if (prog) prog.style.width = (s / h * 100) + '%';
      fab?.classList.toggle('on', s > 600);
      if (heroBg && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        heroBg.style.transform = 'translateY(' + (s * 0.22) + 'px)';
      }

      updateJourney();
      Cine.update(s, h);

      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ═══════════════════════════════════════
     KEYBOARD SHORTCUTS
  ═══════════════════════════════════════ */
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.code === 'Space') { e.preventDefault(); toggleTimer(); }
    if (e.code === 'KeyR')  resetTimer();
    if (e.code === 'KeyF')  toggleFocus();
    if (e.code === 'KeyM')  toggleSound();
  });

  /* ═══════════════════════════════════════
     SHARE
  ═══════════════════════════════════════ */
  window.doShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Sítio Três Barras · Lucca',
        text: 'Receita exclusiva do Sítio Três Barras por Deivid Keler',
        url: location.href
      }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(() => toast('Link copiado'));
    }
  };

  /* ═══════════════════════════════════════════════════
     V60 CINEMÁTICO
  ═══════════════════════════════════════════════════ */
  const Cine = (() => {
    const el     = document.getElementById('cine');
    const canvas = document.getElementById('cineCanvas');
    const svg    = document.getElementById('cineSvg');
    if (!el || !canvas || !svg) return { update: () => {} };

    const ctx = canvas.getContext('2d');
    let dpr = Math.max(1, Math.min(2.5, window.devicePixelRatio || 1));
    let W = 0, H = 0;

    const sBean    = document.getElementById('cineBean');
    const sFilter  = document.getElementById('cineFilter');
    const sCup     = document.getElementById('cineCup');
    const sLogo    = document.getElementById('cineLogo');
    const fLiquid  = document.getElementById('filterLiquid');
    const fWave    = document.getElementById('filterWave');
    const cLiquid  = document.getElementById('cupLiquid');
    const cSurface = document.getElementById('cupSurface');
    const cShine   = document.getElementById('cupShine');
    const spiral   = document.getElementById('pourSpiral');
    const stream   = document.getElementById('pourStream');
    const label    = document.getElementById('cineLabel');

    const drips = [];
    const steam = [];
    const dust  = [];

    let pageProg = 0;

    function resize() {
      const r = el.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width  = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width  = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const lerp  = (a, b, t) => a + (b - a) * t;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const segment = (p, from, to) => clamp((p - from) / (to - from), 0, 1);
    const ease    = t => 1 - Math.pow(1 - t, 3);

    const STAGES = [
      [0.00, 0.10, 'O grão'],
      [0.10, 0.25, 'O filtro'],
      [0.25, 0.50, 'A extração'],
      [0.50, 0.75, 'O despejo'],
      [0.75, 0.95, 'A xícara'],
      [0.95, 1.00, '']
    ];
    let lastStageLabel = '';

    function currentStageLabel() {
      for (const [from, to, lbl] of STAGES) {
        if (pageProg >= from && pageProg < to) return lbl;
      }
      return '';
    }

    function renderSvg() {
      const p = pageProg;

      const beanOpacity = 1 - segment(p, 0.08, 0.18);
      const beanScale   = lerp(1, 0.4, segment(p, 0.10, 0.20));
      const beanRotate  = lerp(0, 90, segment(p, 0.05, 0.20));
      sBean.style.opacity = beanOpacity;
      sBean.style.transform = `scale(${beanScale}) rotate(${beanRotate}deg)`;
      sBean.style.transformOrigin = '140px 210px';

      const filterIn  = segment(p, 0.10, 0.20);
      const filterOut = segment(p, 0.92, 0.98);
      sFilter.style.opacity = filterIn * (1 - filterOut);
      const filterScale = lerp(0.6, 1, filterIn) * lerp(1, 0.2, filterOut);
      sFilter.style.transform = `scale(${filterScale})`;
      sFilter.style.transformOrigin = '140px 200px';

      const filterFillProg  = segment(p, 0.28, 0.45);
      const filterDrainProg = segment(p, 0.55, 0.75);
      const filterFillH = lerp(0, 80, filterFillProg) * (1 - filterDrainProg);
      fLiquid.setAttribute('y', 280 - filterFillH);
      fLiquid.setAttribute('height', filterFillH);
      if (filterFillH > 2) {
        const t = performance.now() * 0.003;
        const yWave = 280 - filterFillH;
        fWave.setAttribute('d',
          `M 60 ${yWave + Math.sin(t) * 1.5} Q 95 ${yWave - 1 + Math.cos(t * 1.3) * 1.5} ` +
          `130 ${yWave + Math.sin(t) * 1.5} T 220 ${yWave + Math.cos(t * 1.3) * 1.5}`);
        fWave.setAttribute('opacity', 0.4 * (1 - filterDrainProg));
      } else {
        fWave.setAttribute('opacity', 0);
      }

      const spiralProg = segment(p, 0.50, 0.62);
      if (spiralProg > 0 && spiralProg < 1) {
        spiral.style.opacity = Math.sin(spiralProg * Math.PI);
        spiral.style.strokeDashoffset = 180 * (1 - spiralProg);
      } else {
        spiral.style.opacity = 0;
      }

      const streamProg = segment(p, 0.50, 0.72);
      stream.style.opacity = (streamProg > 0 && streamProg < 1)
        ? Math.sin(streamProg * Math.PI) * 0.8
        : 0;
      if (streamProg > 0 && streamProg < 1) {
        const offset = Math.sin(performance.now() * 0.012) * 3;
        stream.setAttribute('y1', 115);
        stream.setAttribute('y2', 135 + offset);
      }

      const cupIn  = segment(p, 0.40, 0.55);
      const cupOut = segment(p, 0.92, 0.98);
      sCup.style.opacity = cupIn * (1 - cupOut);
      sCup.style.transform = `translateY(${lerp(20, 0, cupIn)}px) scale(${lerp(0.7, 1, cupIn) * lerp(1, 0.2, cupOut)})`;
      sCup.style.transformOrigin = '140px 330px';

      const cupFillH = lerp(0, 70, ease(segment(p, 0.50, 0.85)));
      cLiquid.setAttribute('y', 360 - cupFillH);
      cLiquid.setAttribute('height', cupFillH);
      if (cupFillH > 5) {
        const wob = Math.sin(performance.now() * 0.002) * 0.5;
        cSurface.setAttribute('cy', 360 - cupFillH);
        cSurface.setAttribute('rx', 56 + wob);
        cSurface.setAttribute('opacity', 0.9);
        cShine.setAttribute('cy', 358 - cupFillH);
        cShine.setAttribute('opacity', 0.35);
      } else {
        cSurface.setAttribute('opacity', 0);
        cShine.setAttribute('opacity', 0);
      }

      const logoProg = segment(p, 0.95, 1.00);
      if (logoProg > 0) {
        sLogo.setAttribute('r', lerp(0, 12, logoProg));
        sLogo.setAttribute('opacity', logoProg);
      } else {
        sLogo.setAttribute('opacity', 0);
      }

      const newLabel = currentStageLabel();
      if (newLabel !== lastStageLabel) {
        lastStageLabel = newLabel;
        if (label) {
          label.style.opacity = '0';
          setTimeout(() => { label.textContent = newLabel; label.style.opacity = ''; }, 250);
        }
      }
    }

    function spawnDrip() {
      drips.push({
        x: W * 0.5 + (Math.random() - 0.5) * 8,
        y: H * 0.55, vy: 1.8 + Math.random() * 1.2,
        r: 1.5 + Math.random() * 0.8, life: 1
      });
    }
    function spawnSteam() {
      steam.push({
        x: W * 0.5 + (Math.random() - 0.5) * 30,
        y: H * 0.62, vx: (Math.random() - 0.5) * 0.4,
        vy: -0.5 - Math.random() * 0.6,
        r: 8 + Math.random() * 14, life: 1,
        decay: 0.004 + Math.random() * 0.004
      });
    }
    function spawnDust() {
      dust.push({
        x: Math.random() * W, y: H + 10,
        vy: -0.2 - Math.random() * 0.3,
        vx: (Math.random() - 0.5) * 0.15,
        r: 0.5 + Math.random() * 1, life: 1,
        decay: 0.003 + Math.random() * 0.003
      });
    }

    function tickCine() {
      ctx.clearRect(0, 0, W, H);

      const p = pageProg;

      if (p < 0.20 && Math.random() < 0.18)   spawnDust();
      if (p > 0.50 && p < 0.75 && Math.random() < 0.4) spawnDrip();
      if (p > 0.72 && p < 0.96 && Math.random() < 0.6) spawnSteam();

      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i];
        d.x += d.vx; d.y += d.vy; d.life -= d.decay;
        if (d.life <= 0 || d.y < -10) { dust.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(60, 40, 25, ${d.life * 0.3})`;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }

      for (let i = drips.length - 1; i >= 0; i--) {
        const d = drips[i];
        d.y += d.vy; d.vy += 0.08;
        if (d.y > H * 0.68) { drips.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(200, 72, 30, 0.85)`;
        ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 0.7, d.r * 1.4, 0, 0, Math.PI * 2); ctx.fill();
      }

      for (let i = steam.length - 1; i >= 0; i--) {
        const s = steam[i];
        s.x += s.vx; s.y += s.vy;
        s.vx += (Math.random() - 0.5) * 0.04;
        s.life -= s.decay;
        if (s.life <= 0) { steam.splice(i, 1); continue; }
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        grad.addColorStop(0, `rgba(255, 248, 240, ${s.life * 0.18})`);
        grad.addColorStop(1, `rgba(255, 248, 240, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      requestAnimationFrame(tickCine);
    }
    requestAnimationFrame(tickCine);

    function checkDarkBg() {
      const fb = document.getElementById('feedback');
      if (!fb) return;
      const r = fb.getBoundingClientRect();
      el.classList.toggle('over-dark',
        r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5);
    }

    function update(scrollY, scrollH) {
      pageProg = scrollH > 0 ? clamp(scrollY / scrollH, 0, 1) : 0;
      const heroH = (document.getElementById('hero')?.offsetHeight || window.innerHeight);
      el.classList.toggle('on', scrollY > heroH * 0.4);
      renderSvg();
      checkDarkBg();
    }

    return { update };
  })();

  /* ═══════════════════════════════════════
     INIT
  ═══════════════════════════════════════ */
  const wi = document.getElementById('whyItems');
  if (wi) wi.innerHTML = cfg.whyItems.map(t => '<span class="cpill">' + t + '</span>').join('');

  render();
  updateJourney();
  updateLastDose();
  Cine.update(window.scrollY, document.body.scrollHeight - window.innerHeight);

  setTimeout(() => { document.getElementById('boot')?.classList.add('gone'); }, 600);
  // hero anima logo depois do boot começar a sumir
  setTimeout(fireHeroReveal, 650);

})();