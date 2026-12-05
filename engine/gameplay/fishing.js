// Lagoon Pier Fishing Mini-Game — Phase 2 · Area 1
// Flow: Cast → wait for a nibble → tap REEL during the bite window → keep the sliding marker in the
// green zone to land the catch. Everything is tap-friendly and forgiving for kids.
(function (LS) {
  'use strict';

  const FISH = [
    { id: 'tilapia', name: 'Pond Tilapia', emoji: '🐟', w: 40, coins: 8, xp: 8, zone: 0.32, speed: 0.85, hits: 2, hex: 0x9fb6bd, size: 0.9, album: true },
    { id: 'koi', name: 'Rainbow Koi', emoji: '🎏', w: 24, coins: 14, xp: 12, zone: 0.27, speed: 1.0, hits: 2, hex: 0xff8c42, size: 1.05, album: true },
    { id: 'carp', name: 'Golden Carp', emoji: '🐠', w: 10, coins: 30, xp: 26, zone: 0.2, speed: 1.3, hits: 3, hex: 0xffc83d, size: 1.25, album: true, rare: true },
    { id: 'turtle', name: 'Baby Turtle', emoji: '🐢', w: 7, coins: 20, xp: 18, zone: 0.3, speed: 0.8, hits: 2, hex: 0x6bbf6b, size: 0.8, album: true, note: 'You gently set it free — so kind! 💛' },
    { id: 'duck', name: 'Squeaky Rubber Duck', emoji: '🦆', w: 10, coins: 5, xp: 4, zone: 0.42, speed: 0.7, hits: 1, hex: 0xffe14d, size: 0.8, junk: true },
    { id: 'boot', name: 'Old Soggy Boot', emoji: '🥾', w: 9, coins: 2, xp: 2, zone: 0.45, speed: 0.7, hits: 1, hex: 0x7a5a3a, size: 0.8, junk: true }
  ];
  const BITE_WINDOW_MS = 3200;
  const MAX_MISSES = 3;

  let panel = null, els = {};
  let st = null; // { phase, timers, fish, hits, misses, markerX, dir, zoneC, raf, lastT }

  function $(id) { return document.getElementById(id); }
  function world() { return LS.activeWorld; }
  function leaderChar() {
    return (LS.state && LS.state.activeLeader === 'salma' && LS.chars.salma) ? LS.chars.salma : LS.chars.laila;
  }
  function pickFish() {
    const total = FISH.reduce((a, f) => a + f.w, 0);
    let r = Math.random() * total;
    for (const f of FISH) { r -= f.w; if (r <= 0) return f; }
    return FISH[0];
  }
  function album() {
    if (!LS.state.fishAlbum) LS.state.fishAlbum = {};
    return LS.state.fishAlbum;
  }
  function renderAlbum() {
    const a = album();
    let total = 0;
    FISH.forEach(f => { total += a[f.id] || 0; });
    els.total.textContent = '🐟 ' + total;
    els.album.innerHTML = FISH.filter(f => f.album).map(f =>
      '<span class="' + ((a[f.id] || 0) > 0 ? 'have' : '') + '" title="' + f.name + '">' + f.emoji + ' ' + (a[f.id] || 0) + '</span>'
    ).join('');
  }
  function setStatus(html) { els.status.innerHTML = html; }
  function setAction(label, cls) {
    els.action.textContent = label;
    els.action.classList.toggle('bite', cls === 'bite');
  }
  function clearTimers() {
    if (!st) return;
    (st.timers || []).forEach(t => clearTimeout(t));
    st.timers = [];
    if (st.raf) { cancelAnimationFrame(st.raf); st.raf = null; }
  }
  function later(fn, ms) { const t = setTimeout(fn, ms); st.timers.push(t); }
  function fx(mode, opts) { LS.runtime.fishingPose = (mode === 'off' ? null : 'fish_' + mode); const W = world(); if (W && W.fishingMode) W.fishingMode(mode, opts); }

  function showTrack(show) {
    els.track.classList.toggle('hidden', !show);
    els.pips.classList.toggle('hidden', !show);
  }
  function renderPips() {
    if (!st || !st.fish) return;
    let h = '';
    for (let i = 0; i < st.fish.hits; i++) h += i < st.hits ? '💚' : '🤍';
    h += '&nbsp;&nbsp;';
    for (let i = 0; i < MAX_MISSES; i++) h += i < st.misses ? '💧' : '▫️';
    els.pips.innerHTML = h;
  }
  function rollZone() {
    const w = st.fish.zone;
    st.zoneC = 0.12 + w / 2 + Math.random() * (0.76 - w);
    els.zone.style.left = ((st.zoneC - w / 2) * 100) + '%';
    els.zone.style.width = (w * 100) + '%';
  }

  function goIdle(msg) {
    LS.runtime.fishingPose = 'fish_idle';
    clearTimers();
    st.phase = 'idle';
    showTrack(false);
    setStatus(msg || 'Tap <b>Cast</b> to drop your line into the lagoon!');
    setAction('🎣 Cast Line');
    renderAlbum();
  }

  function cast() {
    st.phase = 'cast';
    LS.playSFX('splash');
    fx('cast');
    setStatus('Whoosh! 🎣 Line is out…');
    setAction('… waiting …');
    later(() => {
      if (!st || st.phase !== 'cast') return;
      st.phase = 'wait'; fx('wait');
      setStatus('Watch the bobber… 👀 <small>(it will wiggle when a fish nibbles!)</small>');
      later(bite, 2400 + Math.random() * 2000);
    }, 750);
  }

  function bite() {
    if (!st || st.phase !== 'wait') return;
    st.phase = 'bite';
    st.fish = pickFish();
    fx('bite');
    LS.playSFX('coin');
    setStatus('<b>Something is biting!!</b> 🐟💦');
    setAction('🎣 REEL!!', 'bite');
    later(() => {
      if (!st || st.phase !== 'bite') return;
      fx('lose'); LS.runtime.fishingPose = 'fish_idle';
      LS.playSFX('wrong');
      goIdle('It slipped away… 💨 No worries — cast again!');
    }, BITE_WINDOW_MS);
  }

  function startFight() {
    st.phase = 'fight';
    st.hits = 0; st.misses = 0;
    st.markerX = 0.05; st.dir = 1; st.lastT = performance.now();
    fx('fight');
    showTrack(true);
    rollZone();
    renderPips();
    setStatus('Hooked! Tap <b>REEL</b> when the red line is in the <b style="color:#15803d">green zone</b>!');
    setAction('🌀 Reel In!');
    const speed = 0.55 + st.fish.speed * 0.5;
    const loop = (now) => {
      if (!st || st.phase !== 'fight') return;
      const dt = Math.min(0.05, (now - st.lastT) / 1000); st.lastT = now;
      st.markerX += st.dir * speed * dt;
      if (st.markerX >= 1) { st.markerX = 1; st.dir = -1; }
      if (st.markerX <= 0) { st.markerX = 0; st.dir = 1; }
      els.marker.style.left = (st.markerX * 100) + '%';
      st.raf = requestAnimationFrame(loop);
    };
    st.raf = requestAnimationFrame(loop);
  }

  function reelTap() {
    const inZone = Math.abs(st.markerX - st.zoneC) <= st.fish.zone / 2 + 0.015;
    if (inZone) {
      st.hits++;
      LS.playSFX('correct');
      if (st.hits >= st.fish.hits) return land();
      setStatus('Nice reeling! 💚 Keep going!');
      rollZone();
    } else {
      st.misses++;
      LS.playSFX('wrong');
      if (st.misses >= MAX_MISSES) {
        clearTimers();
        fx('lose'); LS.runtime.fishingPose = 'fish_idle';
        return goIdle('Oh no, it wiggled free! 🐟💨 Try again — you can do it!');
      }
      setStatus('Too early or late! 💧 Wait for the green zone…');
    }
    renderPips();
  }

  function land() {
    clearTimers();
    st.phase = 'landed';
    const f = st.fish;
    fx('catch', { hex: f.hex, scale: f.size });
    showTrack(false);
    const a = album();
    a[f.id] = (a[f.id] || 0) + 1;
    LS.addCoins(f.coins);
    LS.addXP(f.xp);
    LS.playSFX(f.rare ? 'levelup' : 'splash');
    if (!f.junk) {
      LS.unlockStamp('home_fishing');
      if (LS.completeCozyMission && !st.cozy) { st.cozy = true; try { LS.completeCozyMission('play'); } catch (e) { /* ignore */ } }
    }
    const haveAll = ['tilapia', 'koi', 'carp', 'turtle'].every(id => (a[id] || 0) > 0);
    if (haveAll) LS.unlockStamp('home_fish_album');
    LS.saveState();
    const line = f.junk
      ? (f.emoji + ' You reeled in a <b>' + f.name + '</b>! Funny! <small>+' + f.coins + 'c · +' + f.xp + ' XP</small>')
      : (f.emoji + ' <b>' + (f.rare ? '✨ RARE! ' : '') + 'You caught a ' + f.name + '!</b> ' + (f.note || '') + ' <small>+' + f.coins + 'c · +' + f.xp + ' XP</small>');
    setStatus(line);
    setAction('🎣 Cast Again');
    renderAlbum();
    LS.showToast(f.emoji + ' ' + f.name + '! +' + f.coins + 'c & +' + f.xp + ' XP' + (f.rare ? ' ✨ Rare catch!' : ''));
    if (LS.updateHUD) LS.updateHUD();
    later(() => { if (st) { st.phase = 'idle'; LS.runtime.fishingPose = 'fish_idle'; } }, 1200);
  }

  function onAction() {
    if (!st) return;
    switch (st.phase) {
      case 'idle': cast(); break;
      case 'bite': clearTimers(); startFight(); break;
      case 'fight': reelTap(); break;
      case 'wait': // reeling too early scares the fish
        clearTimers();
        fx('lose'); LS.runtime.fishingPose = 'fish_idle';
        LS.playSFX('wrong');
        goIdle('Too early! The fish got shy 🙈 Cast again and wait for the wiggle.');
        break;
      case 'landed': break;
      default: break;
    }
  }

  function onKey(e) {
    if (!st || !panel || panel.classList.contains('hidden')) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter' || k === 'f' || k === 'e') {
      e.preventDefault();
      onAction();
    }
  }

  LS.openFishingModal = function () {
    panel = $('fishing-modal');
    if (!panel) return;
    els = {
      status: $('fishing-status'), track: $('fishing-track'), zone: $('fishing-zone'), marker: $('fishing-marker'),
      pips: $('fishing-pips'), action: $('btn-fishing-action'), album: $('fishing-album'), total: $('fishing-total')
    };
    if (!els.action.dataset.bound) {
      els.action.dataset.bound = '1';
      els.action.addEventListener('click', onAction);
      els.action.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { /* fast taps while reeling */ } });
      window.addEventListener('keydown', onKey);
    }
    const W = world();
    LS.runtime.modalOpen = true;
    if (LS.closeAllModalsExcept) LS.closeAllModalsExcept('fishing-modal');
    st = { phase: 'idle', timers: [], fish: null, hits: 0, misses: 0, markerX: 0, dir: 1, zoneC: 0.5 };
    LS.runtime.fishingPose = 'fish_idle';
    if (W && W.fishingStart) W.fishingStart(leaderChar());
    panel.classList.remove('hidden');
    goIdle('Grandpa Sami lent you his rod! Tap <b>Cast</b> to start 🎣');
    if (LS.setSalmaBubbleText) LS.setSalmaBubbleText('Let\'s see what swims up to our bobber! 🎣✨', 2400);
    if (LS.updateHUD) LS.updateHUD();
    LS.playSFX('splash');
  };

  LS.stopFishing = function () {
    if (panel) panel.classList.add('hidden');
    if (st) { clearTimers(); st = null; }
    LS.runtime.fishingPose = null;
    try { const W = world(); if (W && W.fishingStop) W.fishingStop(); } catch (e) { /* world may be gone */ }
  };
})(window.LailaSalma);
