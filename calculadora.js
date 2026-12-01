(function () {
  const codec = window.PincianoCalc;

  // Mobile navigation drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.hidden = true;
    };
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  const oddAInput = document.getElementById('odd-a');
  const oddBInput = document.getElementById('odd-b');
  const stakeAInput = document.getElementById('stake-a');
  const stakeBInput = document.getElementById('stake-b');
  const bankrollInput = document.getElementById('bankroll');
  const roundToggle = document.getElementById('round-toggle');
  const roundToggleLbl = document.getElementById('round-toggle-lbl');

  const heroKicker = document.getElementById('calc-hero-kicker');
  const heroTitle = document.getElementById('calc-hero-title');
  const heroDesc = document.getElementById('calc-hero-desc');

  const cardLegA = document.getElementById('card-leg-a');
  const cardLegB = document.getElementById('card-leg-b');
  const bookieALbl = document.getElementById('bookie-a-lbl');
  const bookieBLbl = document.getElementById('bookie-b-lbl');
  const pickALbl = document.getElementById('pick-a-lbl');
  const pickBLbl = document.getElementById('pick-b-lbl');
  const oddALbl = document.getElementById('odd-a-lbl');
  const oddBLbl = document.getElementById('odd-b-lbl');
  const stakeALbl = document.getElementById('stake-a-lbl');
  const stakeBLbl = document.getElementById('stake-b-lbl');
  const badgeLegA = document.getElementById('badge-leg-a');
  const badgeLegB = document.getElementById('badge-leg-b');
  const hintLegA = document.getElementById('hint-leg-a');
  const hintLegB = document.getElementById('hint-leg-b');
  const bankrollLbl = document.getElementById('bankroll-lbl');
  const bankrollNote = document.getElementById('bankroll-bar-note');
  const bankPresetsWrap = document.getElementById('bank-presets-btns');

  const modeTabs = document.querySelectorAll('.calc-mode-tab[data-calc-type]');
  const modePill = document.getElementById('mode-pill');
  const resetLimitsBtn = document.getElementById('reset-limits-btn');
  const signalBanner = document.getElementById('signal-banner');
  const signalBadgeEl = document.getElementById('signal-context-badge');
  const signalTitleEl = document.getElementById('signal-event-title');
  const signalMetaEl = document.getElementById('signal-event-meta');
  const signalErrorEl = document.getElementById('signal-error');
  const clearSignalBtn = document.getElementById('clear-signal-btn');

  const limitCalloutEl = document.getElementById('limit-callout');
  const limitCalloutTextEl = document.getElementById('limit-callout-text');
  const verdictEl = document.getElementById('calc-verdict');
  const verdictTextEl = document.getElementById('verdict-text');
  const mLblEl = document.getElementById('res-m-lbl');
  const roiLblEl = document.getElementById('res-roi-lbl');
  const minNetLblEl = document.getElementById('res-min-net-lbl');
  const mEl = document.getElementById('res-m');
  const roiEl = document.getElementById('res-roi');
  const minNetEl = document.getElementById('res-min-net');
  const allocHeadLbl = document.getElementById('alloc-head-lbl');
  const totalStakeEl = document.getElementById('res-total-stake');
  const allocBarEl = document.getElementById('alloc-bar');
  const resLegsEl = document.getElementById('res-legs');
  const resDoubleHitEl = document.getElementById('res-double-hit');
  const formulaTextEl = document.getElementById('live-formula-text');
  const copyEncLinkBtn = document.getElementById('copy-enc-link-btn');

  const presetBtns = document.querySelectorAll('.preset-btn[data-preset]');

  let calcType = 'surebet'; // 'surebet' | 'freebet' | 'middle'
  let activeMode = 'bankroll'; // 'bankroll' | 'lockA' | 'lockB' (surebet & middle)
  let signalMeta = {
    book1: 'Bet365',
    book2: 'Luckia',
    pick1: '1ª Mitad Córners Over 5.5',
    pick2: '1ª Mitad Córners Under 5.5',
    event: 'Países Bajos vs Grecia (Ejemplo +17.89%)',
    startTime: '',
    middleWindow: '',
  };

  const BANK_PRESETS_BY_TYPE = {
    surebet: [50, 100, 250, 500],
    freebet: [5, 10, 20, 50],
    middle: [10, 20, 50, 100],
  };

  const DEFAULT_BANK_BY_TYPE = {
    surebet: 100,
    freebet: 10,
    middle: 20,
  };

  function parseDecimal(raw) {
    if (raw === null || raw === undefined) return NaN;
    const cleaned = String(raw).trim().replace(',', '.');
    if (!cleaned) return NaN;
    const val = Number(cleaned);
    return Number.isFinite(val) ? val : NaN;
  }

  function formatInputMoney(n, forceExact) {
    if (!Number.isFinite(n)) return '';
    if (!forceExact && Math.abs(n - Math.round(n)) < 1e-6) {
      return String(Math.round(n));
    }
    return n.toFixed(2);
  }

  function fmtMoney(n, roundTo) {
    if (!Number.isFinite(n)) return '—';
    if (roundTo === 1 && Math.abs(n - Math.round(n)) < 1e-6) {
      return `${Math.round(n)} €`;
    }
    return `${n.toFixed(2)} €`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderBankPresetChips() {
    if (!bankPresetsWrap) return;
    const list = BANK_PRESETS_BY_TYPE[calcType] || BANK_PRESETS_BY_TYPE.surebet;
    bankPresetsWrap.innerHTML = list
      .map((val) => `<button type="button" class="mini-chip" data-bank="${val}">${val} €</button>`)
      .join('');
    bankPresetsWrap.querySelectorAll('.mini-chip[data-bank]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMode = 'bankroll';
        bankrollInput.value = btn.dataset.bank;
        if (calcType === 'freebet') {
          stakeAInput.value = btn.dataset.bank;
        }
        renderResults('bankroll');
      });
    });
  }

  function syncBankChips(val) {
    if (!bankPresetsWrap) return;
    bankPresetsWrap.querySelectorAll('.mini-chip[data-bank]').forEach((b) => {
      const match =
        (calcType === 'freebet' || activeMode === 'bankroll') &&
        Number(b.dataset.bank) === Number(val);
      b.classList.toggle('active', match);
    });
  }

  function syncCalcTypeChrome() {
    modeTabs.forEach((tab) => {
      const isAct = tab.dataset.calcType === calcType;
      tab.classList.toggle('is-active', isAct);
      tab.setAttribute('aria-selected', String(isAct));
    });

    if (calcType === 'freebet') {
      if (heroKicker) heroKicker.textContent = 'Conversor Freebet (SNR) · Apuesta gratis a efectivo';
      if (heroTitle) heroTitle.innerHTML = 'Convierte tu <em>freebet</em> en dinero real.';
      if (heroDesc) {
        heroDesc.textContent =
          'Introduce el importe de tu apuesta gratis (SNR, sin devolución de stake), su cuota y la cuota de cobertura en otra casa para obtener el reparto exacto y el % de conversión.';
      }
      if (oddALbl) oddALbl.textContent = 'Cuota Freebet';
      if (stakeALbl) stakeALbl.textContent = 'Importe Freebet (€)';
      if (oddBLbl) oddBLbl.textContent = 'Cuota Cobertura';
      if (stakeBLbl) stakeBLbl.textContent = 'Cobertura real (€)';
      if (bankrollLbl) bankrollLbl.textContent = 'Importe Freebet (€)';
      if (bankrollNote) {
        bankrollNote.textContent =
          'El cálculo asume freebet SNR (la casa no devuelve el importe del bono al acertar).';
      }
      if (roundToggleLbl) roundToggleLbl.textContent = 'Redondear cobertura a 1 €';
      if (mLblEl) mLblEl.textContent = 'Conversión';
      if (roiLblEl) roiLblEl.textContent = 'Cobertura real';
      if (minNetLblEl) minNetLblEl.textContent = 'Limpio garantizado';
      if (allocHeadLbl) allocHeadLbl.textContent = 'Freebet vs cobertura';
      stakeBInput.readOnly = true;
    } else if (calcType === 'middle') {
      if (heroKicker) heroKicker.textContent = 'Calculadora Middle · Líneas solapadas (doble acierto)';
      if (heroTitle) heroTitle.innerHTML = 'Reparto <em>middle</em> con cálculo de doble acierto.';
      if (heroDesc) {
        heroDesc.textContent =
          'Calcula cuánto ganas o arriesgas si el resultado queda fuera del hueco y cuánto cobras si cae justo dentro y aciertas las dos apuestas.';
      }
      if (oddALbl) oddALbl.textContent = 'Cuota Línea 1';
      if (stakeALbl) stakeALbl.textContent = 'Apuesta / Máx. (€)';
      if (oddBLbl) oddBLbl.textContent = 'Cuota Línea 2';
      if (stakeBLbl) stakeBLbl.textContent = 'Apuesta / Máx. (€)';
      if (bankrollLbl) bankrollLbl.textContent = 'Inversión total (€)';
      if (bankrollNote) {
        bankrollNote.textContent =
          'Recomendado entrar con importes moderados (10 €–20 €). También puedes fijar límite por casa.';
      }
      if (roundToggleLbl) roundToggleLbl.textContent = 'Redondear contrapartida a 1 €';
      if (mLblEl) mLblEl.textContent = 'Si falla el hueco';
      if (roiLblEl) roiLblEl.textContent = 'Si entra (doble)';
      if (minNetLblEl) minNetLblEl.textContent = 'ROI doble acierto';
      if (allocHeadLbl) allocHeadLbl.textContent = 'Reparto de inversión';
      stakeBInput.readOnly = false;
    } else {
      if (heroKicker) heroKicker.textContent = 'Calculadora 2 vías · Margen M < 1';
      if (heroTitle) heroTitle.innerHTML = 'Reparto por <em>límite de casa</em> o capital total.';
      if (heroDesc) {
        heroDesc.textContent =
          'Escribe el máximo permitido en la casa restrictiva para calcular al instante la cobertura exacta en la contrapartida, o fija un capital total.';
      }
      if (oddALbl) oddALbl.textContent = 'Cuota 1';
      if (stakeALbl) stakeALbl.textContent = 'Apuesta / Máx. (€)';
      if (oddBLbl) oddBLbl.textContent = 'Cuota 2';
      if (stakeBLbl) stakeBLbl.textContent = 'Apuesta / Máx. (€)';
      if (bankrollLbl) bankrollLbl.textContent = 'Capital total (€)';
      if (bankrollNote) {
        bankrollNote.textContent =
          'Si introduces un límite en Casa 1 o Casa 2, el capital total se recalcula solo.';
      }
      if (roundToggleLbl) roundToggleLbl.textContent = 'Redondear contrapartida a 1 €';
      if (mLblEl) mLblEl.textContent = 'Margen (M)';
      if (roiLblEl) roiLblEl.textContent = 'ROI teórico';
      if (minNetLblEl) minNetLblEl.textContent = 'Neto mínimo';
      if (allocHeadLbl) allocHeadLbl.textContent = 'Reparto de capital';
      stakeBInput.readOnly = false;
    }

    renderBankPresetChips();
  }

  function syncLabels() {
    bookieALbl.textContent = signalMeta.book1 || (calcType === 'freebet' ? 'Casa Freebet' : 'Casa 1');
    bookieBLbl.textContent = signalMeta.book2 || (calcType === 'freebet' ? 'Casa Cobertura' : 'Casa 2');
    pickALbl.textContent = signalMeta.pick1 || (calcType === 'freebet' ? 'Selección Freebet' : 'Selección 1');
    pickBLbl.textContent = signalMeta.pick2 || (calcType === 'freebet' ? 'Selección Cobertura' : 'Selección 2');

    if (signalBadgeEl) {
      if (calcType === 'freebet') {
        signalBadgeEl.textContent = 'Señal Freebet (SNR)';
      } else if (calcType === 'middle') {
        signalBadgeEl.textContent = 'Señal Middle';
      } else {
        signalBadgeEl.textContent = 'Señal cargada';
      }
    }

    if (signalMeta.event) {
      signalTitleEl.textContent = signalMeta.event;
      const parts = [
        `${signalMeta.book1} vs ${signalMeta.book2}`,
        signalMeta.middleWindow ? `Hueco: ${signalMeta.middleWindow}` : '',
        signalMeta.startTime ? `Inicio ${signalMeta.startTime}` : '',
      ].filter(Boolean);
      signalMetaEl.textContent = parts.join(' · ');
      signalBanner.hidden = false;
    } else {
      signalBanner.hidden = true;
    }
  }

  function updateModeVisuals(res, roundTo) {
    if (calcType === 'freebet') {
      cardLegA.classList.add('is-locked');
      cardLegA.classList.remove('is-target');
      cardLegB.classList.add('is-target');
      cardLegB.classList.remove('is-locked');
      resetLimitsBtn.hidden = true;

      modePill.textContent = 'Modalidad: Freebet (SNR)';
      modePill.className = 'mode-pill is-locked';
      badgeLegA.textContent = 'Freebet';
      badgeLegB.textContent = 'Cobertura';
      badgeLegA.className = 'leg-state-badge is-locked';
      badgeLegB.className = 'leg-state-badge is-target';

      if (!res) {
        hintLegA.textContent = 'Importe de tu apuesta gratis (no sale de tu saldo).';
        hintLegB.textContent = 'Saldo real necesario para cubrir el resultado contrario.';
        return;
      }
      hintLegA.textContent = `Freebet SNR de ${fmtMoney(res.freebet, 1)} (retorno neto si gana: ${res.legs[0].potentialReturn.toFixed(2)} €)`;
      hintLegB.textContent =
        roundTo && Math.abs(res.hedgeStake - res.exactHedge) > 0.009
          ? `Exacto sin redondeo: ${res.exactHedge.toFixed(2)} €`
          : `Saldo real a apostar en cobertura: ${fmtMoney(res.hedgeStake, roundTo)}`;
      return;
    }

    cardLegA.classList.toggle('is-locked', activeMode === 'lockA');
    cardLegB.classList.toggle('is-locked', activeMode === 'lockB');
    cardLegA.classList.toggle('is-target', activeMode === 'lockB');
    cardLegB.classList.toggle('is-target', activeMode === 'lockA');

    resetLimitsBtn.hidden = activeMode === 'bankroll';

    const prefix = calcType === 'middle' ? 'Middle · ' : '';
    if (activeMode === 'lockA') {
      modePill.textContent = `${prefix}Límite fijado en ${signalMeta.book1}`;
      modePill.className = 'mode-pill is-locked';
      badgeLegA.textContent = 'Límite';
      badgeLegB.textContent = 'Cobertura';
      badgeLegA.className = 'leg-state-badge is-locked';
      badgeLegB.className = 'leg-state-badge is-target';
    } else if (activeMode === 'lockB') {
      modePill.textContent = `${prefix}Límite fijado en ${signalMeta.book2}`;
      modePill.className = 'mode-pill is-locked';
      badgeLegA.textContent = 'Cobertura';
      badgeLegB.textContent = 'Límite';
      badgeLegA.className = 'leg-state-badge is-target';
      badgeLegB.className = 'leg-state-badge is-locked';
    } else {
      modePill.textContent =
        calcType === 'middle' ? 'Modalidad: Middle (Inversión total)' : 'Modo: Capital total';
      modePill.className = 'mode-pill';
      badgeLegA.textContent = 'Auto';
      badgeLegB.textContent = 'Auto';
      badgeLegA.className = 'leg-state-badge';
      badgeLegB.className = 'leg-state-badge';
    }

    if (!res) {
      hintLegA.textContent = 'Escribe aquí si esta casa limita el importe máximo.';
      hintLegB.textContent = 'Escribe aquí si esta casa limita el importe máximo.';
      return;
    }

    const legA = res.legs[0];
    const legB = res.legs[1];

    if (activeMode === 'lockA') {
      hintLegA.textContent = `Máximo fijado: ${fmtMoney(legA.stake, 1)}`;
      hintLegB.textContent =
        roundTo && Math.abs(legB.stake - legB.exactStake) > 0.009
          ? `Exacto sin redondeo: ${legB.exactStake.toFixed(2)} €`
          : `Retorno igualado: ${legB.potentialReturn.toFixed(2)} €`;
    } else if (activeMode === 'lockB') {
      hintLegB.textContent = `Máximo fijado: ${fmtMoney(legB.stake, 1)}`;
      hintLegA.textContent =
        roundTo && Math.abs(legA.stake - legA.exactStake) > 0.009
          ? `Exacto sin redondeo: ${legA.exactStake.toFixed(2)} €`
          : `Retorno igualado: ${legA.potentialReturn.toFixed(2)} €`;
    } else {
      hintLegA.textContent =
        roundTo && Math.abs(legA.stake - legA.exactStake) > 0.009
          ? `Exacto: ${legA.exactStake.toFixed(2)} € · O escribe tu límite`
          : 'Escribe aquí si esta casa limita el importe máximo.';
      hintLegB.textContent =
        roundTo && Math.abs(legB.stake - legB.exactStake) > 0.009
          ? `Exacto: ${legB.exactStake.toFixed(2)} € · O escribe tu límite`
          : 'Escribe aquí si esta casa limita el importe máximo.';
    }
  }

  let calcUseTracked = false;

  function fmtEs(n, d) {
    return Number(n).toFixed(d).replace('.', ',');
  }

  function showAlertCta() {
    const box = document.getElementById('calc-alert-cta');
    if (!box) return;
    box.hidden = false;
    if (window.location.protocol === 'file:' || !window.fetch) return;
    fetch('data/showcase_12.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const cases = data && Array.isArray(data.featured_cases) ? data.featured_cases : [];
        const best = cases
          .filter((c) => c && c.match && Array.isArray(c.legs) && c.legs.length >= 2 && c.detected_at)
          .sort((a, b) => String(b.detected_at).localeCompare(String(a.detected_at)))[0];
        if (!best) return;
        const when = new Date(best.detected_at);
        const day = isNaN(when.getTime())
          ? ''
          : when.toLocaleDateString('es-ES', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              timeZone: 'Europe/Madrid',
            });
        const kicker = document.getElementById('calc-alert-kicker');
        const title = document.getElementById('calc-alert-title');
        const legs = document.getElementById('calc-alert-legs');
        const note = document.getElementById('calc-alert-note');
        if (kicker)
          kicker.textContent = day
            ? 'CASO REAL ARCHIVADO · DETECTADO EL ' + day
            : 'CASO REAL ARCHIVADO';
        if (title) title.textContent = best.match + ' · ROI +' + fmtEs(best.roi_percent, 2) + ' %';
        if (legs) {
          legs.textContent = '';
          best.legs.slice(0, 3).forEach((l) => {
            const li = document.createElement('li');
            li.textContent =
              l.pick +
              ' · ' +
              l.bookie +
              ' a ' +
              fmtEs(l.price, 2) +
              ' → ' +
              fmtEs(l.stake_100, 2) +
              ' € de cada 100 €';
            legs.appendChild(li);
          });
        }
        if (note) {
          note.textContent =
            'Caso archivado del escaparate, publicado con retraso. Las alertas en tiempo real salen en Telegram. Herramienta informativa +18: revisa siempre las cuotas antes de apostar.';
        }
      })
      .catch(() => {});
  }

  function sendFunnelBeacon(eventName) {
    if (window.location.protocol === 'file:') return;
    const payload = JSON.stringify({ event: eventName });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/cpm/t', payload);
    } else if (window.fetch) {
      fetch('/cpm/t', { method: 'POST', body: payload, keepalive: true }).catch(() => {});
    }
  }

  document.addEventListener('click', (ev) => {
    const link = ev.target && ev.target.closest ? ev.target.closest('a[href*="t.me/"]') : null;
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (
      href.includes('t.me/+') ||
      href.includes('start=comunidad') ||
      /start=web_(index|calc)_/.test(href)
    ) {
      sendFunnelBeacon('click_free_community');
    } else if (href.includes('t.me/pincianoradar')) {
      sendFunnelBeacon('click_free_channel');
    } else if (href.includes('surebets_pinciano_bot')) {
      sendFunnelBeacon('click_vip_bot');
    }
  });

  function renderFreebetResults(sourceField, oa, ob, roundTo) {
    const fbAmount =
      sourceField === 'stakeA' ? parseDecimal(stakeAInput.value) : parseDecimal(bankrollInput.value);

    const res = codec.evaluateFreebetSNR({
      oddA: oa,
      oddB: ob,
      freebet: fbAmount,
      roundTo,
    });

    updateModeVisuals(res, roundTo);
    if (resDoubleHitEl) resDoubleHitEl.hidden = true;

    if (!res) {
      syncBankChips(NaN);
      mEl.textContent = '—';
      roiEl.textContent = '—';
      roiEl.className = 'mono';
      minNetEl.textContent = '—';
      minNetEl.className = 'mono';
      totalStakeEl.textContent = 'Cobertura real: —';
      formulaTextEl.textContent =
        'Introduce cuota de freebet > 1.00, cuota de cobertura > 1.00 e importe de freebet > 0.';
      verdictEl.className = 'calc-verdict is-invalid';
      verdictTextEl.textContent = 'Introduce ambas cuotas (> 1.00) y el importe de tu freebet';
      limitCalloutEl.hidden = true;
      allocBarEl.innerHTML = '';
      resLegsEl.innerHTML = '';
      return;
    }

    if (sourceField !== 'stakeA' && document.activeElement !== stakeAInput) {
      stakeAInput.value = formatInputMoney(res.freebet, false);
    }
    if (sourceField !== 'bankroll' && document.activeElement !== bankrollInput) {
      bankrollInput.value = formatInputMoney(res.freebet, false);
    }
    if (document.activeElement !== stakeBInput) {
      stakeBInput.value = formatInputMoney(res.hedgeStake, roundTo === 0);
    }

    syncBankChips(res.freebet);

    const b1 = escapeHtml(signalMeta.book1 || 'Casa Freebet');
    const b2 = escapeHtml(signalMeta.book2 || 'Casa Cobertura');
    const exactNote =
      roundTo && Math.abs(res.hedgeStake - res.exactHedge) > 0.009
        ? ` <span class="callout-sub">(exacto: ${res.exactHedge.toFixed(2)} €)</span>`
        : '';

    limitCalloutEl.hidden = false;
    limitCalloutTextEl.innerHTML = `Freebet <b>${fmtMoney(res.freebet, 1)}</b> en ${b1} (@ ${oa.toFixed(2)}) → Cubre <b>${fmtMoney(res.hedgeStake, roundTo)}</b>${exactNote} en ${b2} (@ ${ob.toFixed(2)})`;

    mEl.textContent = `${res.conversionPct.toFixed(1)}%`;
    roiEl.textContent = fmtMoney(res.hedgeStake, roundTo);
    roiEl.className = 'mono';
    minNetEl.textContent = `${res.minNetProfit >= 0 ? '+' : ''}${res.minNetProfit.toFixed(2)} €`;
    minNetEl.className = res.minNetProfit > 0 ? 'mono accent' : 'mono';
    totalStakeEl.textContent = `Freebet ${fmtMoney(res.freebet, 1)} · Cobertura ${fmtMoney(res.hedgeStake, roundTo)}`;

    formulaTextEl.textContent = `Cobertura = ${res.freebet.toFixed(2)} × (${oa.toFixed(2)} − 1) / ${ob.toFixed(2)} = ${res.exactHedge.toFixed(2)} €`;

    if (res.minNetProfit <= 0) {
      verdictEl.className = 'calc-verdict is-invalid';
      verdictTextEl.textContent = 'Conversión ≤ 0 € · Revisa las cuotas o desactiva el redondeo';
    } else if (res.conversionPct >= 70.0) {
      verdictEl.className = 'calc-verdict is-valid';
      verdictTextEl.textContent = `Conversión óptima (${res.conversionPct.toFixed(1)}%) · Efectivo garantizado pase lo que pase`;
    } else if (res.conversionPct >= 50.0) {
      verdictEl.className = 'calc-verdict is-warn';
      verdictTextEl.textContent = `Conversión media (${res.conversionPct.toFixed(1)}%) · Una cuota más alta mejora el %`;
    } else {
      verdictEl.className = 'calc-verdict is-warn';
      verdictTextEl.textContent = `Conversión baja (${res.conversionPct.toFixed(1)}%) · Busca cuota ≥ 3.50 para la freebet`;
    }

    allocBarEl.innerHTML = res.legs
      .map(
        (leg, idx) =>
          `<div class="alloc-seg seg-${idx}" style="width: ${leg.sharePct.toFixed(2)}%"></div>`
      )
      .join('');

    const names = [signalMeta.book1 || 'Casa Freebet', signalMeta.book2 || 'Casa Cobertura'];
    resLegsEl.innerHTML = res.legs
      .map((leg, idx) => {
        const sign = leg.netProfit >= 0 ? '+' : '';
        const cls = leg.netProfit > 0 ? 'is-pos' : 'is-neg';
        const tag = leg.isFreebet ? ' · FREEBET (SNR)' : ' · COBERTURA';
        const exactSub =
          !leg.isFreebet && roundTo && Math.abs(leg.stake - leg.exactStake) > 0.009
            ? `<small class="mono">Exacto: ${leg.exactStake.toFixed(2)} €</small>`
            : '';
        const retLabel = leg.isFreebet
          ? `Premio neto del bono: ${leg.potentialReturn.toFixed(2)} €`
          : `Retorno bruto: ${leg.potentialReturn.toFixed(2)} €`;
        return `
        <div class="res-leg ${leg.isFreebet ? 'is-locked' : ''}">
          <div class="leg-top">
            <span class="leg-lbl">${escapeHtml(names[idx])} @ ${leg.price.toFixed(2)}${tag}</span>
            <span class="leg-pct">${leg.isFreebet ? 'Bono' : 'Real'}</span>
          </div>
          <strong class="mono">${fmtMoney(leg.stake, leg.isFreebet ? 1 : roundTo)}</strong>
          ${exactSub}
          <small class="mono">${retLabel}</small>
          <small class="mono leg-net ${cls}">Limpio si gana: ${sign}${leg.netProfit.toFixed(2)} €</small>
        </div>`;
      })
      .join('');
  }

  function renderResults(sourceField) {
    if (!calcUseTracked && sourceField && sourceField !== 'init') {
      calcUseTracked = true;
      sendFunnelBeacon('calc_use');
      showAlertCta();
    }

    const oa = parseDecimal(oddAInput.value);
    const ob = parseDecimal(oddBInput.value);
    const roundTo = roundToggle.checked ? 1 : 0;

    if (calcType === 'freebet') {
      renderFreebetResults(sourceField, oa, ob, roundTo);
      return;
    }

    const sa = parseDecimal(stakeAInput.value);
    const sb = parseDecimal(stakeBInput.value);
    const bank = parseDecimal(bankrollInput.value);

    const evaluator = calcType === 'middle' ? codec.evaluateMiddle : codec.evaluateTwoWay;
    const res = evaluator({
      oddA: oa,
      oddB: ob,
      stakeA: sa,
      stakeB: sb,
      bankroll: bank,
      mode: activeMode,
      roundTo,
    });

    updateModeVisuals(res, roundTo);

    if (!res) {
      syncBankChips(NaN);
      mEl.textContent = '—';
      roiEl.textContent = '—';
      roiEl.className = 'mono';
      minNetEl.textContent = '—';
      minNetEl.className = 'mono';
      totalStakeEl.textContent = 'Total invertido: —';
      formulaTextEl.textContent = 'Introduce cuotas mayores que 1.00 y un importe positivo.';
      verdictEl.className = 'calc-verdict is-invalid';
      verdictTextEl.textContent =
        activeMode === 'bankroll'
          ? 'Introduce cuotas > 1.00 y un capital positivo'
          : 'Introduce el límite máximo (> 0 €) y ambas cuotas (> 1.00)';
      limitCalloutEl.hidden = true;
      if (resDoubleHitEl) resDoubleHitEl.hidden = true;
      allocBarEl.innerHTML = '';
      resLegsEl.innerHTML = '';
      return;
    }

    const [legA, legB] = res.legs;

    if (activeMode === 'lockA') {
      if (sourceField !== 'stakeB' && document.activeElement !== stakeBInput) {
        stakeBInput.value = formatInputMoney(legB.stake, roundTo === 0);
      }
      if (sourceField !== 'bankroll' && document.activeElement !== bankrollInput) {
        bankrollInput.value = formatInputMoney(res.totalStake, false);
      }
    } else if (activeMode === 'lockB') {
      if (sourceField !== 'stakeA' && document.activeElement !== stakeAInput) {
        stakeAInput.value = formatInputMoney(legA.stake, roundTo === 0);
      }
      if (sourceField !== 'bankroll' && document.activeElement !== bankrollInput) {
        bankrollInput.value = formatInputMoney(res.totalStake, false);
      }
    } else {
      if (sourceField !== 'stakeA' && document.activeElement !== stakeAInput) {
        stakeAInput.value = formatInputMoney(legA.stake, roundTo === 0);
      }
      if (sourceField !== 'stakeB' && document.activeElement !== stakeBInput) {
        stakeBInput.value = formatInputMoney(legB.stake, roundTo === 0);
      }
    }

    syncBankChips(activeMode === 'bankroll' ? bank : NaN);

    const cmp = res.impliedMargin < 1 ? '< 1.0000' : '≥ 1.0000';
    formulaTextEl.textContent = `M = 1/${oa.toFixed(2)} + 1/${ob.toFixed(2)} = ${res.impliedMargin.toFixed(4)} ${cmp}`;
    totalStakeEl.textContent = `Total invertido: ${fmtMoney(res.totalStake, roundTo)}`;

    limitCalloutEl.hidden = false;
    const b1 = escapeHtml(signalMeta.book1 || 'Casa 1');
    const b2 = escapeHtml(signalMeta.book2 || 'Casa 2');
    const mwPrefix =
      calcType === 'middle' && signalMeta.middleWindow
        ? `🎯 Hueco <b>${escapeHtml(signalMeta.middleWindow)}</b> · `
        : '';

    if (activeMode === 'lockB') {
      const exactNote =
        roundTo && Math.abs(legA.stake - legA.exactStake) > 0.009
          ? ` <span class="callout-sub">(exacto: ${legA.exactStake.toFixed(2)} €)</span>`
          : '';
      limitCalloutTextEl.innerHTML = `${mwPrefix}Máx. <b>${fmtMoney(legB.stake, 1)}</b> en ${b2} (@ ${ob.toFixed(2)}) → Apuesta <b>${fmtMoney(legA.stake, roundTo)}</b>${exactNote} en ${b1} (@ ${oa.toFixed(2)})`;
    } else if (activeMode === 'lockA') {
      const exactNote =
        roundTo && Math.abs(legB.stake - legB.exactStake) > 0.009
          ? ` <span class="callout-sub">(exacto: ${legB.exactStake.toFixed(2)} €)</span>`
          : '';
      limitCalloutTextEl.innerHTML = `${mwPrefix}Máx. <b>${fmtMoney(legA.stake, 1)}</b> en ${b1} (@ ${oa.toFixed(2)}) → Apuesta <b>${fmtMoney(legB.stake, roundTo)}</b>${exactNote} en ${b2} (@ ${ob.toFixed(2)})`;
    } else {
      limitCalloutTextEl.innerHTML = `${mwPrefix}Con <b>${fmtMoney(res.totalStake, roundTo)}</b> → <b>${fmtMoney(legA.stake, roundTo)}</b> en ${b1} y <b>${fmtMoney(legB.stake, roundTo)}</b> en ${b2}`;
    }

    if (calcType === 'middle') {
      const failSign = res.minNetProfit >= 0 ? '+' : '';
      mEl.textContent = `${failSign}${res.minNetProfit.toFixed(2)} €`;
      roiEl.textContent = `+${res.doubleNetProfit.toFixed(2)} €`;
      roiEl.className = 'mono accent';
      minNetEl.textContent = `+${res.doubleRoiPercent.toFixed(1)}%`;
      minNetEl.className = 'mono accent';

      if (res.minNetProfit >= 0) {
        verdictEl.className = 'calc-verdict is-valid';
        verdictTextEl.textContent = `Middle con red positiva · Si falla: ${failSign}${res.minNetProfit.toFixed(2)} € · Si entra el hueco: +${res.doubleNetProfit.toFixed(2)} €`;
      } else {
        verdictEl.className = 'calc-verdict is-warn';
        verdictTextEl.textContent = `Middle con coste si falla (${res.minNetProfit.toFixed(2)} €) a cambio de +${res.doubleNetProfit.toFixed(2)} € si entra el hueco`;
      }

      if (resDoubleHitEl) {
        const winTxt = signalMeta.middleWindow
          ? `Si el resultado cae en ${escapeHtml(signalMeta.middleWindow)} (ganan las dos patas)`
          : 'Si el resultado cae dentro del hueco entre ambas líneas (ganan las dos patas)';
        resDoubleHitEl.innerHTML = `
          <div>
            <span class="res-double-hit-title">🎯 Escenario de doble acierto</span>
            <span class="res-double-hit-sub">${winTxt} · Retorno ${res.doubleReturn.toFixed(2)} €</span>
          </div>
          <span class="res-double-hit-val">+${res.doubleNetProfit.toFixed(2)} € (+${res.doubleRoiPercent.toFixed(1)}%)</span>
        `;
        resDoubleHitEl.hidden = false;
      }
    } else {
      if (resDoubleHitEl) resDoubleHitEl.hidden = true;
      mEl.textContent = res.impliedMargin.toFixed(4);

      if (res.impliedMargin >= 1) {
        roiEl.textContent = `${res.roiPercent.toFixed(2)}%`;
        roiEl.className = 'mono';
        minNetEl.textContent = `${res.minNetProfit >= 0 ? '+' : ''}${res.minNetProfit.toFixed(2)} €`;
        minNetEl.className = 'mono';
        verdictEl.className = 'calc-verdict is-invalid';
        verdictTextEl.textContent = 'Sin arbitraje (M ≥ 1.0000) · Margen negativo';
      } else if (res.minNetProfit <= 0) {
        roiEl.textContent = `+${res.roiPercent.toFixed(2)}%`;
        roiEl.className = 'mono accent';
        minNetEl.textContent = `${res.minNetProfit.toFixed(2)} €`;
        minNetEl.className = 'mono';
        verdictEl.className = 'calc-verdict is-warn';
        verdictTextEl.textContent =
          'Por redondeo una pata queda ≤ 0 € (desactiva redondeo a 1 € o sube el importe)';
      } else if (res.roiPercent < 3.0) {
        roiEl.textContent = `+${res.roiPercent.toFixed(2)}%`;
        roiEl.className = 'mono accent';
        minNetEl.textContent = `+${res.minNetProfit.toFixed(2)} €`;
        minNetEl.className = 'mono accent';
        verdictEl.className = 'calc-verdict is-warn';
        verdictTextEl.textContent = 'Surebet válida aunque por debajo del filtro mínimo (3.0% ROI)';
      } else if (res.roiPercent > 25.0) {
        roiEl.textContent = `+${res.roiPercent.toFixed(2)}%`;
        roiEl.className = 'mono accent';
        minNetEl.textContent = `+${res.minNetProfit.toFixed(2)} €`;
        minNetEl.className = 'mono accent';
        verdictEl.className = 'calc-verdict is-warn';
        verdictTextEl.textContent =
          'ROI > 25% · Comprueba si existe error palpable antes de confirmar';
      } else if (res.roiPercent >= 12.0) {
        roiEl.textContent = `+${res.roiPercent.toFixed(2)}%`;
        roiEl.className = 'mono accent';
        minNetEl.textContent = `+${res.minNetProfit.toFixed(2)} €`;
        minNetEl.className = 'mono accent';
        verdictEl.className = 'calc-verdict is-valid';
        verdictTextEl.textContent =
          'Surebet válida de margen alto (+12%+) · Verifica cuotas y límites en vivo';
      } else {
        roiEl.textContent = `+${res.roiPercent.toFixed(2)}%`;
        roiEl.className = 'mono accent';
        minNetEl.textContent = `+${res.minNetProfit.toFixed(2)} €`;
        minNetEl.className = 'mono accent';
        verdictEl.className = 'calc-verdict is-valid';
        verdictTextEl.textContent = 'Surebet válida · Dentro de la banda estable (3.0%–8.0%+ ROI)';
      }
    }

    allocBarEl.innerHTML = res.legs
      .map(
        (leg, idx) =>
          `<div class="alloc-seg seg-${idx}" style="width: ${leg.sharePct.toFixed(2)}%"></div>`
      )
      .join('');

    const names = [signalMeta.book1 || 'Casa 1', signalMeta.book2 || 'Casa 2'];
    resLegsEl.innerHTML = res.legs
      .map((leg, idx) => {
        const sign = leg.netProfit >= 0 ? '+' : '';
        const cls = leg.netProfit > 0 ? 'is-pos' : 'is-neg';
        const tag = leg.isLocked ? ' · Límite' : '';
        const exactSub =
          !leg.isLocked && roundTo && Math.abs(leg.stake - leg.exactStake) > 0.009
            ? `<small class="mono">Exacto: ${leg.exactStake.toFixed(2)} €</small>`
            : '';
        return `
        <div class="res-leg ${leg.isLocked ? 'is-locked' : ''}">
          <div class="leg-top">
            <span class="leg-lbl">${escapeHtml(names[idx])} @ ${leg.price.toFixed(2)}${tag}</span>
            <span class="leg-pct">${leg.sharePct.toFixed(1)}%</span>
          </div>
          <strong class="mono">${fmtMoney(leg.stake, leg.isLocked ? 1 : roundTo)}</strong>
          ${exactSub}
          <small class="mono">Retorno si gana: ${leg.potentialReturn.toFixed(2)} €</small>
          <small class="mono leg-net ${cls}">Neto (1 pata): ${sign}${leg.netProfit.toFixed(2)} €</small>
        </div>`;
      })
      .join('');
  }

  function switchCalcType(nextType, opts) {
    const valid = nextType === 'freebet' || nextType === 'middle' ? nextType : 'surebet';
    const options = opts || {};
    calcType = valid;
    activeMode = 'bankroll';
    syncCalcTypeChrome();

    if (options.loadExample) {
      if (valid === 'freebet') {
        signalMeta = {
          book1: 'PokerStars (ES)',
          book2: 'SpeedyBet (ES)',
          pick1: 'Victoria local (Freebet)',
          pick2: 'Empate o visitante (Cobertura)',
          event: 'Ejemplo Freebet SNR · 10 € (~80% conversión)',
          startTime: '',
          middleWindow: '',
        };
        oddAInput.value = '4.50';
        oddBInput.value = '1.30';
        bankrollInput.value = '10';
        stakeAInput.value = '10';
      } else if (valid === 'middle') {
        signalMeta = {
          book1: 'Bet365',
          book2: 'Betfair (ES)',
          pick1: 'Puntos Más de 136,5',
          pick2: 'Puntos Menos de 137,5',
          event: 'Ejemplo Middle · Doble acierto con red positiva',
          startTime: '',
          middleWindow: 'Exactamente 137 pts',
        };
        oddAInput.value = '2.00';
        oddBInput.value = '2.25';
        bankrollInput.value = '20';
      } else {
        signalMeta = {
          book1: 'Bet365',
          book2: 'Luckia',
          pick1: '1ª Mitad Córners Over 5.5',
          pick2: '1ª Mitad Córners Under 5.5',
          event: 'Países Bajos vs Grecia (Ejemplo +17.89%)',
          startTime: '',
          middleWindow: '',
        };
        oddAInput.value = '3.25';
        oddBInput.value = '1.85';
        bankrollInput.value = '100';
      }
    } else if (options.defaultBankIfEmpty) {
      const def = DEFAULT_BANK_BY_TYPE[valid] || 100;
      bankrollInput.value = String(def);
      if (valid === 'freebet') stakeAInput.value = String(def);
    }

    syncLabels();
    renderResults(options.sourceField || 'mode');
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const next = tab.dataset.calcType;
      if (next === calcType) return;
      switchCalcType(next, { loadExample: true, sourceField: 'tab' });
    });
  });

  [oddAInput, oddBInput].forEach((el) => {
    el.addEventListener('input', () => renderResults('odds'));
  });

  stakeAInput.addEventListener('input', () => {
    if (calcType === 'freebet') {
      renderResults('stakeA');
      return;
    }
    activeMode = 'lockA';
    renderResults('stakeA');
  });

  stakeBInput.addEventListener('input', () => {
    if (calcType === 'freebet') return;
    activeMode = 'lockB';
    renderResults('stakeB');
  });

  bankrollInput.addEventListener('input', () => {
    activeMode = 'bankroll';
    renderResults('bankroll');
  });

  [stakeAInput, stakeBInput, bankrollInput, oddAInput, oddBInput].forEach((el) => {
    const clearPending = () => {
      el.dataset.selectOnClick = '';
    };
    el.addEventListener('focus', () => {
      if (el.readOnly) return;
      el.dataset.selectOnClick = '1';
      el.select();
    });
    el.addEventListener('click', () => {
      if (el.readOnly) return;
      if (el.dataset.selectOnClick === '1') {
        el.select();
        clearPending();
      }
    });
    el.addEventListener('keydown', clearPending);
    el.addEventListener('input', clearPending);
    el.addEventListener('blur', clearPending);
  });

  roundToggle.addEventListener('change', () => renderResults('round'));

  resetLimitsBtn.addEventListener('click', () => {
    activeMode = 'bankroll';
    const cur = parseDecimal(bankrollInput.value);
    if (!Number.isFinite(cur) || cur <= 0) {
      bankrollInput.value = String(DEFAULT_BANK_BY_TYPE[calcType] || 100);
    }
    renderResults('reset');
  });

  const PRESETS = {
    limit: {
      calcType: 'surebet',
      mode: 'lockB',
      oddA: '4.00',
      oddB: '1.57',
      stakeB: '30',
      book1: 'Bet365',
      book2: 'Winamax (ES)',
      pick1: 'Lado A',
      pick2: 'Lado B (Limitado 30 €)',
      event: 'Límite de casa (+12.75% ROI)',
    },
    football: {
      calcType: 'surebet',
      mode: 'bankroll',
      oddA: '3.25',
      oddB: '1.85',
      bank: '100',
      book1: 'Bet365',
      book2: 'Luckia',
      pick1: '1ª Mitad Córners Over 5.5',
      pick2: '1ª Mitad Córners Under 5.5',
      event: 'Países Bajos vs Grecia (+17.89%)',
    },
    freebet: {
      calcType: 'freebet',
      mode: 'bankroll',
      oddA: '4.50',
      oddB: '1.30',
      bank: '10',
      book1: 'PokerStars (ES)',
      book2: 'SpeedyBet (ES)',
      pick1: 'Victoria local (Freebet)',
      pick2: 'Empate o visitante (Cobertura)',
      event: 'Freebet 10 € · Conversión SNR (~80%)',
    },
    middle: {
      calcType: 'middle',
      mode: 'bankroll',
      oddA: '2.00',
      oddB: '2.25',
      bank: '20',
      book1: 'Bet365',
      book2: 'Casumo (ES)',
      pick1: 'Juegos Más de 19,5',
      pick2: 'Juegos Menos de 20,5',
      event: 'Middle de tenis · Doble acierto en 20 juegos',
      middleWindow: 'Exactamente 20 juegos',
    },
    none: {
      calcType: 'surebet',
      mode: 'bankroll',
      oddA: '1.90',
      oddB: '1.95',
      bank: '100',
      book1: 'Casa 1',
      book2: 'Casa 2',
      pick1: 'Selección 1',
      pick2: 'Selección 2',
      event: '',
    },
  };

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      calcType = p.calcType || 'surebet';
      syncCalcTypeChrome();
      signalMeta = {
        book1: p.book1,
        book2: p.book2,
        pick1: p.pick1,
        pick2: p.pick2,
        event: p.event || '',
        startTime: '',
        middleWindow: p.middleWindow || '',
      };
      oddAInput.value = p.oddA;
      oddBInput.value = p.oddB;
      activeMode = p.mode;
      if (p.mode === 'lockB') {
        stakeBInput.value = p.stakeB;
      } else {
        bankrollInput.value = p.bank;
        if (calcType === 'freebet') stakeAInput.value = p.bank;
      }
      syncLabels();
      renderResults('preset');
    });
  });

  if (clearSignalBtn) {
    clearSignalBtn.addEventListener('click', () => {
      signalMeta = {
        book1: calcType === 'freebet' ? 'Casa Freebet' : 'Casa 1',
        book2: calcType === 'freebet' ? 'Casa Cobertura' : 'Casa 2',
        pick1: calcType === 'freebet' ? 'Selección Freebet' : 'Selección 1',
        pick2: calcType === 'freebet' ? 'Selección Cobertura' : 'Selección 2',
        event: '',
        startTime: '',
        middleWindow: '',
      };
      activeMode = 'bankroll';
      [oddAInput, oddBInput, stakeAInput, stakeBInput, bankrollInput].forEach((el) => {
        el.value = '';
      });
      syncLabels();
      renderResults('init');
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    });
  }

  if (copyEncLinkBtn) {
    copyEncLinkBtn.addEventListener('click', async () => {
      const oa = parseDecimal(oddAInput.value);
      const ob = parseDecimal(oddBInput.value);
      if (!Number.isFinite(oa) || oa <= 1 || !Number.isFinite(ob) || ob <= 1) return;
      const payload = {
        o1: Math.round(oa * 10000) / 10000,
        o2: Math.round(ob * 10000) / 10000,
        b1: signalMeta.book1 || 'Casa 1',
        b2: signalMeta.book2 || 'Casa 2',
      };
      if (calcType === 'freebet' || calcType === 'middle') {
        payload.md = calcType;
      }
      const bk = parseDecimal(bankrollInput.value);
      if (Number.isFinite(bk) && bk > 0) {
        payload.bk = Math.round(bk * 100) / 100;
      }
      if (calcType === 'middle' && signalMeta.middleWindow) {
        payload.mw = signalMeta.middleWindow;
      }
      if (signalMeta.pick1 && signalMeta.pick1 !== 'Selección 1') payload.p1 = signalMeta.pick1;
      if (signalMeta.pick2 && signalMeta.pick2 !== 'Selección 2') payload.p2 = signalMeta.pick2;
      if (signalMeta.event) payload.ev = signalMeta.event;
      if (signalMeta.startTime) payload.tm = signalMeta.startTime;

      const token = codec.encryptCalcPayload(payload);
      const base =
        window.location.protocol === 'file:'
          ? 'https://pinciano.es/calculadora'
          : `${window.location.origin}${window.location.pathname}`;
      const shareUrl = `${base}?s=${encodeURIComponent(token)}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
        copyEncLinkBtn.textContent = 'Enlace copiado';
      } catch {
        copyEncLinkBtn.textContent = 'Enlace generado';
      }
      setTimeout(() => {
        copyEncLinkBtn.textContent = 'Copiar enlace cifrado';
      }, 1800);
    });
  }

  // Hydrate from encrypted ?s=... or plain ?modo=freebet|middle query parameter
  const params = new URLSearchParams(window.location.search);
  const encToken = params.get('s');
  const queryModo = (params.get('modo') || params.get('mode') || '').trim().toLowerCase();

  if (encToken) {
    try {
      const data = codec.decryptCalcPayload(encToken);
      const o1 = Number(data.o1);
      const o2 = Number(data.o2);
      if (Number.isFinite(o1) && o1 > 1 && Number.isFinite(o2) && o2 > 1) {
        const md = String(data.md || 'surebet').toLowerCase();
        calcType = md === 'freebet' || md === 'middle' ? md : 'surebet';
        syncCalcTypeChrome();
        oddAInput.value = o1.toFixed(2);
        oddBInput.value = o2.toFixed(2);
        signalMeta = {
          book1: String(data.b1 || (calcType === 'freebet' ? 'Casa Freebet' : 'Casa 1')),
          book2: String(data.b2 || (calcType === 'freebet' ? 'Casa Cobertura' : 'Casa 2')),
          pick1: String(data.p1 || (calcType === 'freebet' ? 'Selección Freebet' : 'Selección 1')),
          pick2: String(data.p2 || (calcType === 'freebet' ? 'Selección Cobertura' : 'Selección 2')),
          event: String(data.ev || ''),
          startTime: String(data.tm || ''),
          middleWindow: String(data.mw || ''),
        };
        activeMode = 'bankroll';
        const bk = Number(data.bk);
        const initialBank =
          Number.isFinite(bk) && bk > 0 ? bk : DEFAULT_BANK_BY_TYPE[calcType] || 100;
        bankrollInput.value = formatInputMoney(initialBank, false);
        if (calcType === 'freebet') {
          stakeAInput.value = formatInputMoney(initialBank, false);
        }
      } else {
        syncCalcTypeChrome();
        signalErrorEl.hidden = false;
      }
    } catch {
      syncCalcTypeChrome();
      signalErrorEl.hidden = false;
    }
  } else if (queryModo === 'freebet' || queryModo === 'middle') {
    switchCalcType(queryModo, { loadExample: true, sourceField: 'init' });
    return;
  } else {
    syncCalcTypeChrome();
  }

  syncLabels();
  renderResults('init');
})();
