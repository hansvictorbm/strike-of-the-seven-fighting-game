// Strike Of The Seven (SOTS) — Combat Engine & Game Loop
// Implements Slides 3, 4, 5, 6, 7

window.SOTS = window.SOTS || {};

window.SOTS.Combat = (function () {
  const ARENA_HALF_W = 5.4;
  const GRAVITY = 0.028;
  const JUMP_VEL = 0.42;
  const WALK_SPEED = 0.085;

  let mode = 'training'; // 'training' | 'online' | 'local'
  let localOpponent = 'cpu'; // 'cpu' | 'person'
  let remoteP2Input = null;
  let p1Cfg = null;
  let p2Cfg = null;
  let p1 = null;
  let p2 = null;

  let roundNum = 1;
  let p1Wins = 0;
  let p2Wins = 0;
  let roundTimer = 99;
  let timerFrames = 0;
  let phase = 'idle'; // 'intro' | 'fight' | 'round_end' | 'match_end'
  let phaseTimer = 0;
  let freezeFrames = 0;
  let tick = 0;
  let rafId = null;
  let paused = false;

  let callbacks = {
    onHUD: null,
    onPopup: null,
    onParryFlash: null,
    onOverdriveCutIn: null,
    onMatchEnd: null
  };

  const keys = {};

  function onKeyDown(e) {
    const code = e.code;
    if (!keys[code] || !keys[code].held) {
      keys[code] = { held: true, justPressed: true, pressTick: tick };
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
  }

  function onKeyUp(e) {
    const code = e.code;
    keys[code] = { held: false, justPressed: false, pressTick: 0 };
  }

  function onBlur() {
    for (const k in keys) {
      keys[k] = { held: false, justPressed: false, pressTick: 0 };
    }
  }

  function clearJustPressed() {
    for (const k in keys) {
      if (keys[k]) keys[k].justPressed = false;
    }
  }

  function isHeld(code) {
    return !!(keys[code] && keys[code].held);
  }

  function justPressed(code) {
    return !!(keys[code] && keys[code].justPressed);
  }

  function createFighter(cfg, startX, facing, isAI) {
    return {
      cfg,
      isAI,
      x: startX,
      y: 0,
      vx: 0,
      vy: 0,
      facing,
      hp: 1000,
      maxHp: 1000,
      meter: 0, // 0 to 200
      state: 'idle', // idle, walk, crouch, block, attack, beatdown, hitstun, juggle, ko, victory
      stateTimer: 0,
      currentMove: null,
      currentMoveKey: null,
      hasHitThisMove: false,
      comboCount: 0,
      comboResetTimer: 0,
      lastBlockPressTick: -999,
      wallBounced: false,
      groundBounced: false,
      aiCooldown: 0
    };
  }

  function setCallbacks(cbs) {
    callbacks = Object.assign(callbacks, cbs || {});
  }

  function startMatch(selectedMode, char1, char2, stageCfg, opponentType) {
    mode = selectedMode;
    localOpponent = opponentType || 'cpu';
    remoteP2Input = null;
    p1Cfg = char1;
    p2Cfg = char2;
    roundNum = 1;
    p1Wins = 0;
    p2Wins = 0;
    paused = false;

    window.SOTS.Renderer3D.loadStage(stageCfg);
    window.SOTS.Renderer3D.setFighters(p1Cfg, p2Cfg);

    const isTwoComputer = (mode === 'local' && localOpponent === 'person' && window.SOTS.Net.isConnected());
    p1 = createFighter(p1Cfg, -2.2, 1, false);
    p2 = createFighter(p2Cfg, 2.2, -1, !isTwoComputer); // AI unless 2-computer VS Person

    if (mode === 'training') {
      p1.meter = 100; // Start with 100% meter in training so player can test easily
    }

    startRoundIntro();

    onBlur();
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }

    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    if (rafId) cancelAnimationFrame(rafId);
    loop();
  }

  function stopMatch() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
  }

  function togglePause() {
    paused = !paused;
    return paused;
  }

  function startRoundIntro() {
    p1.x = -2.2; p1.y = 0; p1.vx = 0; p1.vy = 0; p1.facing = 1;
    p1.hp = 1000; p1.state = 'idle'; p1.stateTimer = 0; p1.comboCount = 0;
    p2.x = 2.2; p2.y = 0; p2.vx = 0; p2.vy = 0; p2.facing = -1;
    p2.hp = 1000; p2.state = 'idle'; p2.stateTimer = 0; p2.comboCount = 0;

    roundTimer = 99;
    timerFrames = 0;
    phase = 'intro';
    phaseTimer = 0;

    const Audio = window.SOTS.Audio;
    if (roundNum === 1) {
      Audio.speakAnnouncer('Challengers ready... STAGE SET!');
      // Play P1 and P2 Pre-Battle Voice Dialogs (Slide 3)
      const p1Line = p1Cfg.introDialogs[Math.floor(Math.random() * p1Cfg.introDialogs.length)];
      const p2Line = p2Cfg.introDialogs[Math.floor(Math.random() * p2Cfg.introDialogs.length)];
      setTimeout(() => {
        if (phase === 'intro') Audio.speakCharacter(p1Cfg, p1Line, 2400);
      }, 900);
      setTimeout(() => {
        if (phase === 'intro') Audio.speakCharacter(p2Cfg, p2Line, 2400);
      }, 3300);
    }

    triggerPopup(roundNum === 3 ? 'FINAL ROUND' : `ROUND ${roundNum}`, 1100);
  }

  function triggerPopup(text, durationMs, subColor) {
    if (callbacks.onPopup) callbacks.onPopup(text, durationMs || 900, subColor);
  }

  function addMeter(fighter, amount) {
    // Rage / Low-Health Aura (< 250 HP): +50% Beatdown Meter gain
    const mult = fighter.hp > 0 && fighter.hp < 250 ? 1.5 : 1.0;
    fighter.meter = Math.min(200, fighter.meter + amount * mult);
  }

  function readP1Input() {
    return {
      up: isHeld('KeyW'),
      down: isHeld('KeyS'),
      left: isHeld('KeyA'),
      right: isHeld('KeyD'),
      leftJust: justPressed('KeyA'),
      rightJust: justPressed('KeyD'),
      light: justPressed('KeyJ'),
      medium: justPressed('KeyK'),
      heavy: justPressed('KeyL'),
      bd1: justPressed('KeyU'),
      bd2: justPressed('KeyI'),
      bd3: justPressed('KeyO'),
      overdrive: justPressed('KeyP')
    };
  }

  function readP2LocalInput() {
    if (!remoteP2Input) {
      return { up: false, down: false, left: false, right: false, leftJust: false, rightJust: false, light: false, medium: false, heavy: false, bd1: false, bd2: false, bd3: false, overdrive: false };
    }
    const inp = { ...remoteP2Input };
    // Clear one-shot flags after consuming once
    remoteP2Input.leftJust = false;
    remoteP2Input.rightJust = false;
    remoteP2Input.light = false;
    remoteP2Input.medium = false;
    remoteP2Input.heavy = false;
    remoteP2Input.bd1 = false;
    remoteP2Input.bd2 = false;
    remoteP2Input.bd3 = false;
    remoteP2Input.overdrive = false;
    return inp;
  }

  function onNetData(data) {
    if (!data) return;
    if (data.type === 'input' && window.SOTS.Net.isHost()) {
      remoteP2Input = data.inp;
    } else if (data.type === 'state' && !window.SOTS.Net.isHost()) {
      if (!p1 || !p2) return;
      Object.assign(p1, data.p1);
      Object.assign(p2, data.p2);
      roundTimer = data.roundTimer;
      roundNum = data.roundNum;
      p1Wins = data.p1Wins;
      p2Wins = data.p2Wins;
      phase = data.phase;
    }
  }

  function readAIInput(ai, opp) {
    const inp = { up: false, down: false, left: false, right: false, leftJust: false, rightJust: false, light: false, medium: false, heavy: false, bd1: false, bd2: false, bd3: false, overdrive: false };
    if (mode === 'training') return inp; // Training dummy stands ready (or blocks)

    const dist = Math.abs(ai.x - opp.x);
    const dirToOpp = opp.x > ai.x ? 1 : -1;

    if (ai.aiCooldown > 0) {
      ai.aiCooldown--;
      // Occasionally block incoming attacks
      if ((opp.state === 'attack' || opp.state === 'beatdown') && dist < 2.5 && Math.random() < 0.35) {
        if (dirToOpp === 1) inp.left = true; else inp.right = true;
      }
      return inp;
    }

    if (dist > 2.0) {
      if (dirToOpp === 1) inp.right = true; else inp.left = true;
      if (Math.random() < 0.015) inp.up = true;
    } else {
      // In attack range
      const roll = Math.random();
      if (ai.meter >= 200 && roll < 0.12) {
        inp.overdrive = true;
        ai.aiCooldown = 40;
      } else if (ai.meter >= 100 && roll < 0.16) {
        inp.bd3 = true;
        ai.aiCooldown = 35;
      } else if (ai.meter >= 60 && roll < 0.22) {
        inp.bd2 = true;
        ai.aiCooldown = 30;
      } else if (ai.meter >= 30 && roll < 0.30) {
        inp.bd1 = true;
        ai.aiCooldown = 25;
      } else if (roll < 0.55) {
        inp.light = true;
        ai.aiCooldown = 16;
      } else if (roll < 0.78) {
        inp.medium = true;
        ai.aiCooldown = 22;
      } else if (roll < 0.92) {
        inp.heavy = true;
        ai.aiCooldown = 28;
      } else {
        if (dirToOpp === 1) inp.left = true; else inp.right = true;
        ai.aiCooldown = 14;
      }
    }
    return inp;
  }

  function startAttack(f, moveKey, moveObj, isBeatdown) {
    f.state = isBeatdown ? 'beatdown' : 'attack';
    f.stateTimer = 0;
    f.currentMoveKey = moveKey;
    f.currentMove = moveObj;
    f.hasHitThisMove = false;

    if (isBeatdown) {
      f.meter = Math.max(0, f.meter - moveObj.cost);
      const lvl = moveKey === 'overdrive' ? 4 : moveKey === 'bd3' ? 3 : moveKey === 'bd2' ? 2 : 1;
      window.SOTS.Audio.playBeatdown(lvl);
      if (lvl === 4) {
        window.SOTS.Audio.speakAnnouncer('MAX OVERDRIVE!');
        triggerPopup('OVERDRIVE!', 1400, '#ff1e42');
        window.SOTS.Renderer3D.triggerOverdriveBlackout(75);
        window.SOTS.Renderer3D.triggerCinematic(f.x, 1.5, 4.8, 55);
        if (callbacks.onOverdriveCutIn) callbacks.onOverdriveCutIn(f.cfg, moveObj.name);
      } else {
        window.SOTS.Audio.speakAnnouncer('BEATDOWN!');
        triggerPopup(moveObj.name.toUpperCase(), 900, '#f59e0b');
        if (lvl === 3) window.SOTS.Renderer3D.triggerCinematic(f.x, 1.5, 5.4, 30);
      }
    }
  }

  function updateFighter(f, opp, inp) {
    // Update facing when idle/walking
    if (f.state === 'idle' || f.state === 'walk' || f.state === 'crouch' || f.state === 'block') {
      f.facing = opp.x >= f.x ? 1 : -1;
    }

    // Track exact block tap frame for Perfect Parry
    const holdingBack = (f.facing === 1 && inp.left) || (f.facing === -1 && inp.right);
    const tappedBack = (f.facing === 1 && inp.leftJust) || (f.facing === -1 && inp.rightJust);
    if (tappedBack) {
      f.lastBlockPressTick = tick;
    }

    // Combo decay
    if (f.comboResetTimer > 0) {
      f.comboResetTimer--;
      if (f.comboResetTimer === 0) f.comboCount = 0;
    }

    if (f.state === 'ko' || f.state === 'victory') {
      f.vx *= 0.85;
      return;
    }

    // Physics (gravity & air)
    if (f.y > 0 || f.vy !== 0) {
      f.y += f.vy;
      f.vy -= GRAVITY;
      if (f.y <= 0) {
        f.y = 0;
        // Ground Bounce check!
        if (f.state === 'juggle' && !f.groundBounced && f.vy < -0.22) {
          f.vy = 0.28;
          f.groundBounced = true;
          window.SOTS.Renderer3D.triggerShake(0.18);
          window.SOTS.Renderer3D.spawnImpact(f.x, 0.1, '#facc15', 0.45);
        } else {
          f.vy = 0;
          if (f.state === 'juggle') {
            f.state = 'idle';
            f.stateTimer = 0;
          }
        }
      }
    }

    // Hitstun / Juggle
    if (f.state === 'hitstun' || f.state === 'juggle') {
      f.x += f.vx;
      f.vx *= 0.86;
      // Wall Bounce check!
      if (Math.abs(f.x) >= ARENA_HALF_W && !f.wallBounced && Math.abs(f.vx) > 0.12) {
        f.vx = -f.vx * 0.85;
        f.vy = Math.max(f.vy, 0.25);
        f.wallBounced = true;
        window.SOTS.Renderer3D.triggerShake(0.2);
        window.SOTS.Renderer3D.spawnImpact(f.x, 1.2, '#38bdf8', 0.5);
      }
      f.stateTimer--;
      if (f.stateTimer <= 0 && f.y === 0) {
        f.state = 'idle';
        f.wallBounced = false;
        f.groundBounced = false;
      }
      clampArena(f);
      return;
    }

    // Attack / Beatdown state
    if (f.state === 'attack' || f.state === 'beatdown') {
      f.stateTimer++;
      const m = f.currentMove;
      const startup = f.state === 'beatdown' ? 10 : m.startup;
      const active = f.state === 'beatdown' ? 12 : m.active;
      const total = startup + active + (f.state === 'beatdown' ? 16 : m.recovery);

      // Lunge forward slightly on beatdowns
      if (f.state === 'beatdown' && f.stateTimer < startup + 6) {
        f.x += f.facing * 0.11;
      }

      // Active hit window
      if (!f.hasHitThisMove && f.stateTimer >= startup && f.stateTimer < startup + active) {
        const dist = Math.abs(f.x - opp.x);
        const inFront = (opp.x - f.x) * f.facing >= -0.4;
        if (dist <= m.range && inFront && opp.state !== 'ko') {
          f.hasHitThisMove = true;
          resolveHit(f, opp, m, f.currentMoveKey);
        }
      }

      if (f.stateTimer >= total) {
        f.state = 'idle';
        f.currentMove = null;
        f.currentMoveKey = null;
      }
      clampArena(f);
      return;
    }

    // Normal movement & attack triggers
    if (inp.overdrive && f.meter >= 200) {
      startAttack(f, 'overdrive', f.cfg.moves.overdrive, true);
      return;
    }
    if (inp.bd3 && f.meter >= 100) {
      startAttack(f, 'bd3', f.cfg.moves.bd3, true);
      return;
    }
    if (inp.bd2 && f.meter >= 60) {
      startAttack(f, 'bd2', f.cfg.moves.bd2, true);
      return;
    }
    if (inp.bd1 && f.meter >= 30) {
      startAttack(f, 'bd1', f.cfg.moves.bd1, true);
      return;
    }
    if (inp.heavy) {
      startAttack(f, 'heavy', f.cfg.moves.heavy, false);
      return;
    }
    if (inp.medium) {
      startAttack(f, 'medium', f.cfg.moves.medium, false);
      return;
    }
    if (inp.light) {
      startAttack(f, 'light', f.cfg.moves.light, false);
      return;
    }

    if (inp.up && f.y === 0) {
      f.vy = JUMP_VEL;
    }

    if (inp.down && f.y === 0) {
      f.state = 'crouch';
    } else if (holdingBack && (opp.state === 'attack' || opp.state === 'beatdown')) {
      f.state = 'block';
    } else if (inp.left) {
      f.x -= WALK_SPEED;
      f.state = 'walk';
    } else if (inp.right) {
      f.x += WALK_SPEED;
      f.state = 'walk';
    } else {
      f.state = 'idle';
    }

    clampArena(f);
  }

  function clampArena(f) {
    if (f.x < -ARENA_HALF_W) f.x = -ARENA_HALF_W;
    if (f.x > ARENA_HALF_W) f.x = ARENA_HALF_W;
  }

  function resolveHit(atk, def, move, moveKey) {
    const Audio = window.SOTS.Audio;
    const R3D = window.SOTS.Renderer3D;
    const isOverdrive = moveKey === 'overdrive';
    const isBeatdown = atk.state === 'beatdown';

    // 1. Check Perfect Parry (Tap Block within 10 frames before impact — works even on Beatdowns!)
    const parryWindow = tick - def.lastBlockPressTick <= 10;
    if (parryWindow && (def.state === 'block' || def.state === 'walk' || def.state === 'idle')) {
      Audio.playParry();
      freezeFrames = 12; // 0.2s time freeze
      addMeter(def, 15); // +15% Beatdown Meter
      triggerPopup('PERFECT PARRY!', 700, '#38bdf8');
      R3D.spawnImpact((atk.x + def.x) * 0.5, 1.3, '#38bdf8', 0.6);
      if (callbacks.onParryFlash) callbacks.onParryFlash();
      return;
    }

    // 2. Check Normal Block (Overdrive is unblockable!)
    if (!isOverdrive && def.state === 'block') {
      Audio.playBlock();
      const chip = isBeatdown ? Math.round(move.dmg * 0.15) : 0;
      def.hp = Math.max(1, def.hp - chip);
      def.vx = atk.facing * 0.15;
      addMeter(atk, 5);
      addMeter(def, 8);
      R3D.spawnImpact((atk.x + def.x) * 0.5, 1.25, '#94a3b8', 0.3);
      return;
    }

    // 3. Check Counter-Hit Bonus (striking during startup frames)
    let dmg = move.dmg;
    let extraHitstun = 0;
    if (def.state === 'attack' && def.stateTimer < (def.currentMove ? def.currentMove.startup : 6)) {
      dmg = Math.round(dmg * 1.25);
      extraHitstun = 8;
      Audio.playCounter();
      triggerPopup('COUNTER!', 700, '#facc15');
    } else {
      Audio.playHit(moveKey === 'light' ? 'light' : moveKey === 'medium' ? 'medium' : 'heavy');
    }

    def.hp = Math.max(0, def.hp - dmg);
    def.wallBounced = false;
    def.groundBounced = false;

    // Combo tracking
    atk.comboCount++;
    atk.comboResetTimer = 70;
    if (atk.comboCount === 5) {
      Audio.speakAnnouncer('COMBO!');
      triggerPopup('5+ HIT COMBO!', 850, '#fb923c');
    }

    // Meter gain on hit & damage taken
    if (!isBeatdown) {
      addMeter(atk, moveKey === 'heavy' ? 14 : moveKey === 'medium' ? 10 : 6);
    }
    addMeter(def, 10);

    // Hitstun / Launch / Bounce
    def.vx = atk.facing * (move.knockback || (isBeatdown ? 0.32 : 0.18));
    if (move.groundBounce || moveKey === 'bd2' || isOverdrive) {
      def.vy = 0.28;
      def.state = 'juggle';
      def.stateTimer = 30 + extraHitstun;
    } else if (move.wallBounce) {
      def.vx = atk.facing * 0.38;
      def.state = 'hitstun';
      def.stateTimer = (move.hitstun || 22) + extraHitstun;
    } else {
      def.state = 'hitstun';
      def.stateTimer = (move.hitstun || 16) + extraHitstun;
    }

    R3D.triggerShake(isOverdrive ? 0.35 : isBeatdown ? 0.22 : 0.1);
    R3D.spawnImpact(def.x, 1.25, atk.cfg.accentColor, isOverdrive ? 0.9 : 0.42);

    // Check K.O.
    if (def.hp <= 0) {
      def.hp = 0;
      def.state = 'ko';
      endRound(atk === p1 ? 'p1' : 'p2', isOverdrive || isBeatdown);
    }
  }

  function endRound(winnerKey, isBrutal) {
    phase = 'round_end';
    phaseTimer = 0;
    const Audio = window.SOTS.Audio;
    Audio.playKO();

    if (winnerKey === 'draw') {
      Audio.speakAnnouncer('DRAW GAME!');
      triggerPopup('DRAW GAME!', 1800, '#cbd5e1');
    } else {
      const winner = winnerKey === 'p1' ? p1 : p2;
      const loser = winnerKey === 'p1' ? p2 : p1;
      winner.state = 'victory';
      loser.state = 'ko'; // Loser has NO post-round animation or voice line (Slide 5)

      if (winnerKey === 'p1') p1Wins++; else p2Wins++;

      if (roundTimer <= 0) {
        Audio.speakAnnouncer('TIME OVER!');
        triggerPopup('TIME OVER!', 1800, '#facc15');
      } else if (isBrutal) {
        Audio.speakAnnouncer('BRUTAL K.O.!');
        triggerPopup('BRUTAL K.O.!', 1800, '#ff1e42');
      } else {
        Audio.speakAnnouncer('K.O.!');
        triggerPopup('K.O.!', 1800, '#ef4444');
      }

      // Play Winner's Victory Voice Dialog (Slide 4)
      const winLine = winner.cfg.victoryDialogs[Math.floor(Math.random() * winner.cfg.victoryDialogs.length)];
      setTimeout(() => {
        Audio.speakCharacter(winner.cfg, winLine, 3000);
      }, 1100);
    }
  }

  function step() {
    if (paused) return;
    tick++;

    if (freezeFrames > 0) {
      freezeFrames--;
      window.SOTS.Renderer3D.renderFrame(p1, p2, tick);
      return;
    }

    if (phase === 'intro') {
      phaseTimer++;
      if (phaseTimer === 75) {
        window.SOTS.Audio.speakAnnouncer(roundNum === 3 ? 'FINAL ROUND... FIGHT!' : `ROUND ${roundNum}... FIGHT!`);
        triggerPopup('FIGHT!', 850, '#facc15');
        phase = 'fight';
        phaseTimer = 0;
      }
    } else if (phase === 'fight') {
      // Round Timer
      if (mode !== 'training') {
        timerFrames++;
        if (timerFrames >= 60) {
          timerFrames = 0;
          if (roundTimer > 0) roundTimer--;
          if (roundTimer <= 0) {
            if (p1.hp > p2.hp) endRound('p1', false);
            else if (p2.hp > p1.hp) endRound('p2', false);
            else endRound('draw', false);
          }
        }
      } else {
        // Training mode auto-heal when not in hitstun
        if (p2.state === 'idle' && p2.hp < 1000) {
          p2.hp = Math.min(1000, p2.hp + 15);
        }
        if (p1.meter < 100 && p1.state === 'idle') p1.meter += 0.35;
      }

      const i1 = readP1Input();
      const i2 = p2.isAI ? readAIInput(p2, p1) : readP2LocalInput();
      updateFighter(p1, p2, i1);
      updateFighter(p2, p1, i2);

      // Push-box separation so fighters don't overlap completely
      const dist = Math.abs(p1.x - p2.x);
      if (dist < 0.72 && p1.y < 0.5 && p2.y < 0.5) {
        const push = (0.72 - dist) * 0.5;
        if (p1.x <= p2.x) { p1.x -= push; p2.x += push; }
        else { p1.x += push; p2.x -= push; }
        clampArena(p1);
        clampArena(p2);
      }
    } else if (phase === 'round_end') {
      phaseTimer++;
      if (phaseTimer >= 210) {
        if (p1Wins >= 2 || p2Wins >= 2) {
          phase = 'match_end';
          const winCfg = p1Wins >= 2 ? p1Cfg : p2Cfg;
          window.SOTS.Audio.speakAnnouncer(`${winCfg.name} WINS!`);
          triggerPopup('YOU WIN', 2500, '#facc15');
          if (callbacks.onMatchEnd) callbacks.onMatchEnd(p1Wins >= 2 ? 1 : 2, winCfg);
        } else {
          roundNum++;
          startRoundIntro();
        }
      }
    }

    const isTwoComputer = (mode === 'local' && localOpponent === 'person' && window.SOTS.Net.isConnected());
    if (isTwoComputer && !window.SOTS.Net.isHost()) {
      // Guest computer: send own WASD+JKL+UIOP input to Host, render synced state
      window.SOTS.Net.send({ type: 'input', inp: readP1Input() });
      window.SOTS.Renderer3D.renderFrame(p1, p2, tick);
      if (callbacks.onHUD) {
        callbacks.onHUD({ p1, p2, roundTimer, roundNum, p1Wins, p2Wins, mode });
      }
      clearJustPressed();
      return;
    }

    if (isTwoComputer && window.SOTS.Net.isHost() && tick % 2 === 0) {
      window.SOTS.Net.send({
        type: 'state',
        p1: { x: p1.x, y: p1.y, vx: p1.vx, vy: p1.vy, facing: p1.facing, hp: p1.hp, meter: p1.meter, state: p1.state, stateTimer: p1.stateTimer, comboCount: p1.comboCount },
        p2: { x: p2.x, y: p2.y, vx: p2.vx, vy: p2.vy, facing: p2.facing, hp: p2.hp, meter: p2.meter, state: p2.state, stateTimer: p2.stateTimer, comboCount: p2.comboCount },
        roundTimer, roundNum, p1Wins, p2Wins, phase
      });
    }

    window.SOTS.Renderer3D.renderFrame(p1, p2, tick);
    if (callbacks.onHUD) {
      callbacks.onHUD({
        p1, p2, roundTimer, roundNum, p1Wins, p2Wins, mode
      });
    }
    clearJustPressed();
  }

  function loop() {
    step();
    rafId = requestAnimationFrame(loop);
  }

  return {
    setCallbacks,
    startMatch,
    stopMatch,
    togglePause,
    onNetData
  };
})();
