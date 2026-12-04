// Strike Of The Seven (SOTS) — UI Screens & Battle HUD
// Implements Slide 2 (Game Structure), Slide 6, Slide 7 (HUD Layout)

window.SOTS = window.SOTS || {};

window.SOTS.UI = (function () {
  let currentMode = 'training'; // 'training' | 'online' | 'local'
  let localOpponent = 'cpu'; // 'cpu' | 'person'
  let p1Idx = 0; // Akira
  let p2Idx = 7; // OMEGA
  let stageIdx = 0;
  let activeSlot = 1; // 1 = selecting P1, 2 = selecting P2
  let popupTimeout = null;
  let subTimeout = null;

  function $(id) {
    return document.getElementById(id);
  }

  function showScreen(screenId) {
    document.querySelectorAll('.sots-screen').forEach(el => {
      el.classList.toggle('active', el.id === screenId);
    });
  }

  function init() {
    window.SOTS.Audio.setSubtitleCallback((speaker, text, dur) => {
      const box = $('hud-subtitle');
      if (!box) return;
      $('hud-sub-speaker').textContent = speaker;
      $('hud-sub-text').textContent = `"${text}"`;
      box.classList.add('visible');
      clearTimeout(subTimeout);
      subTimeout = setTimeout(() => box.classList.remove('visible'), dur || 2800);
    });

    window.SOTS.Combat.setCallbacks({
      onHUD: updateHUD,
      onPopup: showPopup,
      onParryFlash: triggerParryFlash,
      onOverdriveCutIn: showOverdriveCutIn,
      onMatchEnd: showMatchEndModal
    });

    // Home Page -> Select Mode
    $('btn-enter-game').addEventListener('click', () => {
      window.SOTS.Audio.ensureCtx();
      window.SOTS.Audio.playUISelect();
    window.SOTS.Renderer3D.stopDualCharacterSelectScene();
      showScreen('screen-mode');
    });

    // Mode buttons -> Step 1: Choose Map
    $('btn-mode-training').addEventListener('click', () => openStageSelect('training'));
    $('btn-mode-online').addEventListener('click', () => openStageSelect('online'));
    $('btn-mode-local').addEventListener('click', () => openStageSelect('local'));
    $('btn-back-home').addEventListener('click', () => {
      window.SOTS.Audio.playUISelect();
    window.SOTS.Renderer3D.stopDualCharacterSelectScene();
      showScreen('screen-home');
    });

    // Stage Select buttons
    $('btn-back-mode').addEventListener('click', () => {
      window.SOTS.Audio.playUISelect();
    window.SOTS.Renderer3D.stopDualCharacterSelectScene();
      showScreen('screen-mode');
    });
    $('btn-to-fighters').addEventListener('click', () => {
      window.SOTS.Audio.playUISelect();
    window.SOTS.Renderer3D.stopDualCharacterSelectScene();
      openCharSelect();
    });

    // Character Select buttons
    $('btn-back-stage').addEventListener('click', () => {
      window.SOTS.Audio.playUISelect();
    window.SOTS.Renderer3D.stopDualCharacterSelectScene();
      window.SOTS.Renderer3D.stopDualCharacterSelectScene();
      renderStageSelect();
      showScreen('screen-stageselect');
    });
    $('btn-slot-p1').addEventListener('click', () => { activeSlot = 1; renderCharSelect(); });
    $('btn-slot-p2').addEventListener('click', () => { activeSlot = 2; renderCharSelect(); });
    $('btn-start-battle').addEventListener('click', launchBattle);

    // Battle HUD controls
    $('btn-hud-mute').addEventListener('click', () => {
      const m = window.SOTS.Audio.toggleMute();
      $('btn-hud-mute').textContent = m ? '🔇 UNMUTE' : '🔊 AUDIO';
    });
    $('btn-hud-exit').addEventListener('click', exitBattle);
    $('btn-rematch').addEventListener('click', () => {
      $('match-end-modal').classList.remove('visible');
      launchBattle();
    });
    $('btn-to-charselect').addEventListener('click', () => {
      $('match-end-modal').classList.remove('visible');
      exitBattle();
    });

    renderStageSelect();
    renderCharSelect();
    showScreen('screen-home');
  }

  function openStageSelect(mode) {
    currentMode = mode;
    window.SOTS.Audio.playUISelect();
    window.SOTS.Renderer3D.stopDualCharacterSelectScene();
    const pillMap = {
      training: 'TRAINING',
      online: 'ONLINE PLAY',
      local: 'PLAY IN PERSON'
    };
    $('ss-mode-pill').textContent = pillMap[mode];
    renderStageSelect();
    showScreen('screen-stageselect');
  }

  let stageThumbCache = null;

  function getStageThumb(st) {
    if (!stageThumbCache) {
      stageThumbCache = window.SOTS.Renderer3D.captureAllStagePreviews(window.SOTS.STAGES);
    }
    return stageThumbCache[st.id] || '';
  }

  function renderStageSelect() {
    const STAGES = window.SOTS.STAGES;
    const stageGrid = $('cs-stage-grid');
    stageGrid.innerHTML = '';

    STAGES.forEach((st, idx) => {
      const btn = document.createElement('button');
      btn.className = 'cs-stage-card' + (idx === stageIdx ? ' selected' : '');
      btn.style.setProperty('--stage-accent', st.rimColor);
      btn.innerHTML = `
        <img class="cs-stage-thumb" src="${getStageThumb(st)}" alt="${st.name}" />
        <div class="cs-stage-name">${st.name}</div>
      `;
      btn.addEventListener('click', () => {
        window.SOTS.Audio.playUISelect();
    window.SOTS.Renderer3D.stopDualCharacterSelectScene();
        stageIdx = idx;
        renderStageSelect();
      });
      stageGrid.appendChild(btn);
    });

    const sel = STAGES[stageIdx];
    $('ss-selected-name').textContent = `Selected: ${sel.name} (${sel.location})`;
    $('ss-selected-desc').textContent = sel.description;
  }

  function openCharSelect() {
    activeSlot = 1;
    const labelMap = {
      training: 'TRAINING: CHARACTER SELECT',
      online: 'ONLINE: CHARACTER SELECT',
      local: 'LOCAL: CHARACTER SELECT'
    };
    $('cs-mode-title').textContent = labelMap[currentMode];
    $('cs-p2-role').textContent = currentMode === 'local' ? 'PLAYER 2 (SHARED KEYS)' : currentMode === 'online' ? 'ONLINE CHALLENGER' : 'TRAINING DUMMY';
    $('cs-selected-stage-pill').textContent = `Map: ${window.SOTS.STAGES[stageIdx].name}`;
    showScreen('screen-charselect');
    renderCharSelect();
  }

  let fighterPortraitCache = null;

  function ensureFighterPortraits() {
    if (fighterPortraitCache) return;
    fighterPortraitCache = {};
    window.SOTS.Renderer3D.captureAllFighterPortraits(window.SOTS.ROSTER, (portraits) => {
      fighterPortraitCache = portraits;
      document.querySelectorAll('.cs-card-portrait').forEach(img => {
        const id = img.getAttribute('data-char-id');
        if (id && portraits[id]) img.src = portraits[id];
      });
    });
  }

  function renderCharSelect() {
    const ROSTER = window.SOTS.ROSTER;
    ensureFighterPortraits();
    const grid = $('cs-grid');
    grid.innerHTML = '';

    ROSTER.forEach((c, idx) => {
      const card = document.createElement('button');
      card.className = 'cs-card';
      if (idx === p1Idx) card.classList.add('p1-sel');
      if (idx === p2Idx) card.classList.add('p2-sel');
      card.style.setProperty('--char-color', c.themeColor);
      const thumbSrc = fighterPortraitCache[c.id] || '';
      card.innerHTML = `
        <img class="cs-card-portrait" data-char-id="${c.id}" src="${thumbSrc}" alt="${c.shortName}" />
        <div class="cs-card-badges">
          ${idx === p1Idx ? '<span class="badge-p1">P1</span>' : ''}
          ${idx === p2Idx ? '<span class="badge-p2">P2</span>' : ''}
        </div>
        <div class="cs-card-name">${c.shortName}</div>
      `;
      card.addEventListener('click', () => {
        window.SOTS.Audio.playUISelect();
    window.SOTS.Renderer3D.stopDualCharacterSelectScene();
        if (activeSlot === 1) {
          p1Idx = idx;
          activeSlot = 2;
        } else {
          p2Idx = idx;
        }
        renderCharSelect();
      });
      grid.appendChild(card);
    });

    const c1 = ROSTER[p1Idx];
    const c2 = ROSTER[p2Idx];

    $('btn-slot-p1').classList.toggle('active', activeSlot === 1);
    $('btn-slot-p2').classList.toggle('active', activeSlot === 2);

    $('cs-p1-name').textContent = c1.name.toUpperCase();
    if ($('cs-bg-p1')) $('cs-bg-p1').textContent = c1.shortName.toUpperCase();
    if ($('cs-p1-style')) $('cs-p1-style').textContent = c1.martialArt;
    if ($('cs-p1-nation')) $('cs-p1-nation').textContent = c1.region;
    if ($('cs-p1-origin')) $('cs-p1-origin').textContent = c1.origin || c1.region;
    if ($('cs-p1-age')) $('cs-p1-age').textContent = String(c1.age || 'Unknown');

    $('cs-p2-name').textContent = c2.name.toUpperCase();
    if ($('cs-bg-p2')) $('cs-bg-p2').textContent = c2.shortName.toUpperCase();
    if ($('cs-p2-style')) $('cs-p2-style').textContent = c2.martialArt;
    if ($('cs-p2-nation')) $('cs-p2-nation').textContent = c2.region;
    if ($('cs-p2-origin')) $('cs-p2-origin').textContent = c2.origin || c2.region;
    if ($('cs-p2-age')) $('cs-p2-age').textContent = String(c2.age || 'Unknown');

    const dualCanvas = $('cs-dual-canvas');
    if (dualCanvas && $('screen-charselect').classList.contains('active')) {
      window.SOTS.Renderer3D.createDualCharacterSelectScene(dualCanvas, c1, c2);
    }
  }

  function launchBattle() {
    window.SOTS.Audio.playUISelect();
    window.SOTS.Renderer3D.stopDualCharacterSelectScene();
    const ROSTER = window.SOTS.ROSTER;
    const STAGES = window.SOTS.STAGES;
    const c1 = ROSTER[p1Idx];
    const c2 = ROSTER[p2Idx];
    const st = STAGES[stageIdx];

    showScreen('screen-battle');
    $('match-end-modal').classList.remove('visible');

    // Initialize 3D Renderer inside battle viewport
    window.SOTS.Renderer3D.init($('battle-3d-container'));

    // Set HUD Names & Portraits
    $('hud-p1-name').textContent = c1.name;
    $('hud-p1-portrait').textContent = c1.shortName.slice(0, 2);
    $('hud-p1-portrait').style.background = `linear-gradient(135deg, ${c1.themeColor}, #0f172a)`;

    $('hud-p2-name').textContent = c2.name;
    $('hud-p2-portrait').textContent = c2.shortName.slice(0, 2);
    $('hud-p2-portrait').style.background = `linear-gradient(135deg, ${c2.themeColor}, #0f172a)`;

    $('hud-stage-label').textContent = `${st.name} • ${currentMode.toUpperCase()}`;

    window.SOTS.Combat.startMatch(currentMode, c1, c2, st, 'cpu');
  }

  function exitBattle() {
    window.SOTS.Combat.stopMatch();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    showScreen('screen-charselect');
  }

  function updateHUD(state) {
    const { p1, p2, roundTimer, p1Wins, p2Wins, mode } = state;

    // Health Bars (Yellow-to-Red 1000 HP + Delayed Red Drain Bar)
    const p1Pct = Math.max(0, Math.min(100, (p1.hp / 1000) * 100));
    const p2Pct = Math.max(0, Math.min(100, (p2.hp / 1000) * 100));
    $('hud-p1-hp').style.width = `${p1Pct}%`;
    $('hud-p2-hp').style.width = `${p2Pct}%`;
    if ($('hud-p1-hp-drain')) $('hud-p1-hp-drain').style.width = `${p1Pct}%`;
    if ($('hud-p2-hp-drain')) $('hud-p2-hp-drain').style.width = `${p2Pct}%`;

    // Rage Aura indicator (< 250 HP)
    $('hud-p1-hp-wrap').classList.toggle('rage-active', p1.hp > 0 && p1.hp < 250);
    $('hud-p2-hp-wrap').classList.toggle('rage-active', p2.hp > 0 && p2.hp < 250);

    // Timer
    $('hud-timer').textContent = mode === 'training' ? '∞' : String(roundTimer).padStart(2, '0');

    // Best-of-3 Round Win Stars
    $('p1-star-1').classList.toggle('won', p1Wins >= 1);
    $('p1-star-2').classList.toggle('won', p1Wins >= 2);
    $('p2-star-1').classList.toggle('won', p2Wins >= 1);
    $('p2-star-2').classList.toggle('won', p2Wins >= 2);

    // Combo Counters
    $('hud-p1-combo').textContent = p1.comboCount >= 2 ? `${p1.comboCount} HIT COMBO!` : '';
    $('hud-p2-combo').textContent = p2.comboCount >= 2 ? `${p2.comboCount} HIT COMBO!` : '';

    // Beatdown Gauges (0% to 200%)
    updateMeterBar('p1', p1.meter);
    updateMeterBar('p2', p2.meter);
  }

  function updateMeterBar(side, meter) {
    const fill = $(`hud-${side}-meter-fill`);
    const text = $(`hud-${side}-meter-text`);
    const badge = $(`hud-${side}-overdrive-badge`);

    const pct = Math.min(100, (meter / 200) * 100);
    fill.style.width = `${pct}%`;

    // Color segmentation: 30% Blue, 60% Gold, 100% Flaming Red, 200% Rainbow/White Overdrive
    fill.classList.remove('tier-blue', 'tier-gold', 'tier-red', 'tier-overdrive');
    if (meter >= 200) {
      fill.classList.add('tier-overdrive');
      badge.classList.add('visible');
    } else {
      badge.classList.remove('visible');
      if (meter >= 100) fill.classList.add('tier-red');
      else if (meter >= 60) fill.classList.add('tier-gold');
      else if (meter >= 30) fill.classList.add('tier-blue');
    }

    text.textContent = `${Math.floor(meter)}%`;
  }

  function showPopup(text, durMs, color) {
    const el = $('hud-center-popup');
    el.textContent = text;
    el.style.color = color || '#facc15';
    el.classList.add('visible');
    clearTimeout(popupTimeout);
    popupTimeout = setTimeout(() => el.classList.remove('visible'), durMs || 900);
  }

  function triggerParryFlash() {
    const el = $('parry-blue-flash');
    el.classList.add('active');
    setTimeout(() => el.classList.remove('active'), 220);
  }

  function showOverdriveCutIn(charCfg, moveName) {
    const el = $('overdrive-cutin');
    $('cutin-char-name').textContent = charCfg.name.toUpperCase();
    $('cutin-move-name').textContent = moveName.toUpperCase();
    el.style.borderColor = charCfg.accentColor;
    el.classList.add('visible');
    setTimeout(() => el.classList.remove('visible'), 1200);
  }

  function showMatchEndModal(winnerNum, winnerCfg) {
    $('match-end-title').textContent = `${winnerCfg.name.toUpperCase()} WINS!`;
    $('match-end-sub').textContent = `Player ${winnerNum} Victory • ${winnerCfg.martialArt}`;
    $('match-end-modal').classList.add('visible');
  }

  return { init };
})();
