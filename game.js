// =============================================================
// CYBERCODE: ZOMBIE PROTOCOL — game.js  v2.1
// =============================================================

// ─── CONSTANTS ────────────────────────────────────────────────
const W = 800, H = 400, GY = 340;
const GRAVITY      = 1300;
const MAX_DT       = 0.05;
const P_SCALE      = 2.5;
const Z_SCALE      = 1.35;
const ZOMBIE_FRAME = 96;
const PICKUP_RANGE = 55;

// ─── SETTINGS ─────────────────────────────────────────────────
const settings = { particles: true, shake: true };
function toggleSetting(key) {
  settings[key] = !settings[key];
  const btn = document.getElementById('toggle-' + key);
  if (btn) { btn.textContent = settings[key] ? 'ON' : 'OFF'; btn.classList.toggle('active', settings[key]); }
}

// =============================================================
// DIFFICULTY CONFIG  (level = tingkat kesulitan, bukan page)
// Tiap difficulty punya 3 wave musuh yang muncul bertahap
// =============================================================
const DIFFICULTY = {
  1: {
    name: 'ROOKIE', mode: 'action', bgSet: 'city1',
    playerDmg: 42, zombieDmg: 8, attackRange: 95,
    itemDropChance: 0.55,
    startItems: { ammo: 8, heals: 2, shield: 0 },
    waves: [
      [{ type:'man',  speed:60,  hp:55,  score:10 }],
      [{ type:'man',  speed:65,  hp:55,  score:10 }, { type:'man', speed:60, hp:55, score:10 }],
      [{ type:'man',  speed:68,  hp:65,  score:15 }, { type:'man', speed:62, hp:65, score:15 }, { type:'man', speed:70, hp:65, score:15 }],
    ],
    tip: '[A/D] Move  [W] Jump  [Click] Punch  [Q] Jab  [E] Kick  [F] Shoot  [R] Heal  [G] Shield',
  },
  2: {
    name: 'SOLDIER', mode: 'action', bgSet: 'city2',
    playerDmg: 38, zombieDmg: 13, attackRange: 90,
    itemDropChance: 0.40,
    startItems: { ammo: 5, heals: 1, shield: 1 },
    waves: [
      [{ type:'man',  speed:95,  hp:90,  score:20 }, { type:'wild', speed:110, hp:75, score:25 }],
      [{ type:'wild', speed:120, hp:80,  score:25 }, { type:'man',  speed:100, hp:95, score:20 }, { type:'man', speed:98, hp:90, score:20 }],
      [{ type:'wild', speed:130, hp:85,  score:30 }, { type:'wild', speed:125, hp:85, score:30 }, { type:'man', speed:105, hp:100, score:25 }, { type:'man', speed:100, hp:100, score:25 }],
    ],
    tip: 'Enemies faster & harder! Use your items.',
  },
  3: {
    name: 'HACKER', mode: 'semi', bgSet: 'city3',
    playerDmg: 33, zombieDmg: 11, attackRange: 88,
    itemDropChance: 0.30,
    startItems: { ammo: 4, heals: 1, shield: 0 },
    waves: [
      [{ type:'man',  speed:88,  hp:80,  score:30 }, { type:'wild', speed:105, hp:72, score:35 }],
      [{ type:'wild', speed:115, hp:78,  score:35 }, { type:'wild', speed:112, hp:78, score:35 }, { type:'man', speed:92, hp:85, score:30 }],
      [{ type:'man',  speed:95,  hp:90,  score:40 }, { type:'wild', speed:120, hp:82, score:40 }, { type:'man', speed:90, hp:90, score:40 }, { type:'wild', speed:118, hp:82, score:40 }],
    ],
    tip: 'WASD + Click + ability buttons below',
  },
  4: {
    name: 'CYBORG', mode: 'code', bgSet: 'city1',
    playerDmg: 48, zombieDmg: 13, attackRange: 98,
    itemDropChance: 0.20,
    startItems: { ammo: 0, heals: 0, shield: 0 },
    waves: [
      [{ type:'man',  speed:90,  hp:92,  score:50 }, { type:'wild', speed:110, hp:78, score:55 }, { type:'man', speed:88, hp:92, score:50 }],
      [{ type:'wild', speed:120, hp:82,  score:55 }, { type:'wild', speed:118, hp:82, score:55 }, { type:'man', speed:95, hp:98, score:50 }, { type:'man', speed:92, hp:98, score:50 }],
      [{ type:'man',  speed:100, hp:105, score:60 }, { type:'wild', speed:125, hp:88, score:65 }, { type:'wild', speed:122, hp:88, score:65 }, { type:'man', speed:98, hp:105, score:60 }, { type:'wild', speed:120, hp:88, score:65 }],
    ],
    tip: 'No direct control! Queue commands → EXECUTE()',
  },
  5: {
    name: 'PHANTOM', mode: 'code', bgSet: 'city2',
    playerDmg: 44, zombieDmg: 19, attackRange: 98,
    itemDropChance: 0.12,
    startItems: { ammo: 0, heals: 0, shield: 0 },
    waves: [
      [{ type:'wild', speed:135, hp:95,  score:80 }, { type:'wild', speed:130, hp:95,  score:80  }, { type:'man', speed:118, hp:125, score:100 }],
      [{ type:'wild', speed:142, hp:100, score:85 }, { type:'man',  speed:122, hp:130, score:105 }, { type:'wild', speed:138, hp:100, score:85  }, { type:'man', speed:120, hp:130, score:105 }],
      [{ type:'man',  speed:125, hp:140, score:120}, { type:'wild', speed:145, hp:105, score:90  }, { type:'wild', speed:142, hp:105, score:90  }, { type:'man', speed:122, hp:140, score:120 }, { type:'wild', speed:140, hp:105, score:90 }, { type:'man', speed:120, hp:140, score:120 }],
    ],
    tip: 'Hardest run. Think before you EXECUTE().',
  },
};

// =============================================================
// ASSET LOADER
// =============================================================
const ASSETS = {};
const ANIM   = {};

function loadImage(key, src) {
  return new Promise(res => {
    const img = new Image();
    img.onload  = () => { ASSETS[key] = img; res(img); };
    img.onerror = () => { ASSETS[key] = null; res(null); };
    img.src = src;
  });
}

async function loadAllAssets(onProgress) {
  const tasks = [];
  let loaded = 0;
  function q(key, src) {
    tasks.push(loadImage(key, src).then(r => { loaded++; onProgress(loaded, tasks.length); return r; }));
  }

  const playerAnims = {
    idle: ['idle-00','idle-01','idle-02','idle-03'],
    run:  ['run-00','run-01','run-02','run-03','run-04','run-05'],
    jump: ['jump-00','jump-01','jump-02','jump-03'],
    fall: ['fall-00','fall-01'],
    atk1: ['attack1-00','attack1-01','attack1-02','attack1-03','attack1-04'],
    atk2: ['attack2-00','attack2-01','attack2-02','attack2-03','attack2-04','attack2-05'],
    hurt: ['hurt-00','hurt-01','hurt-02'],
    die:  ['die-00','die-01','die-02','die-03','die-04','die-05','die-06'],
  };
  for (const [anim, frames] of Object.entries(playerAnims))
    for (const f of frames) q(`p_${anim}_${f}`, `assets/player/adventurer-${f}.png`);

  for (const type of ['man','wild'])
    for (const sht of ['Walk','Idle','Run','Attack','Dead','Hurt'])
      q(`z_${type}_${sht}`, `assets/zombie/${type}/${sht}.png`);

  for (const city of ['city1','city2','city3'])
    for (let i = 1; i <= 6; i++) q(`bg_${city}_${i}`, `assets/bg/${city}/${i}.png`);

  await Promise.all(tasks);

  function makeFrameSeq(keys, fps, loop = true) {
    return new FrameSeq(keys.map(k => ASSETS[k]).filter(Boolean), fps, loop);
  }
  function makeSheet(key, cnt, fps, loop = true) {
    return new SpriteSheet(ASSETS[key], ZOMBIE_FRAME, ZOMBIE_FRAME, cnt, fps, loop);
  }

  ANIM.player = {
    idle: makeFrameSeq(playerAnims.idle.map(f => `p_idle_${f}`), 8),
    run:  makeFrameSeq(playerAnims.run.map(f  => `p_run_${f}`),  10),
    jump: makeFrameSeq(playerAnims.jump.map(f => `p_jump_${f}`), 10),
    fall: makeFrameSeq(playerAnims.fall.map(f => `p_fall_${f}`), 8),
    atk1: makeFrameSeq(playerAnims.atk1.map(f => `p_atk1_${f}`), 12, false),
    atk2: makeFrameSeq(playerAnims.atk2.map(f => `p_atk2_${f}`), 12, false),
    hurt: makeFrameSeq(playerAnims.hurt.map(f => `p_hurt_${f}`), 10, false),
    die:  makeFrameSeq(playerAnims.die.map(f  => `p_die_${f}`),  8,  false),
  };

  const ZFRAMES = {
    man:  { walk:8, idle:8, run:7, attack:5, dead:5, hurt:3 },
    wild: { walk:10, idle:9, run:8, attack:4, dead:5, hurt:5 },
  };
  for (const type of ['man','wild']) {
    const fc = ZFRAMES[type];
    ANIM[`z_${type}`] = {
      walk:   makeSheet(`z_${type}_Walk`,   fc.walk,   8),
      idle:   makeSheet(`z_${type}_Idle`,   fc.idle,   8),
      run:    makeSheet(`z_${type}_Run`,    fc.run,    12),
      attack: makeSheet(`z_${type}_Attack`, fc.attack, 8,  false),
      dead:   makeSheet(`z_${type}_Dead`,   fc.dead,   6,  false),
      hurt:   makeSheet(`z_${type}_Hurt`,   fc.hurt,   10, false),
    };
  }
}

// ─── FrameSeq ─────────────────────────────────────────────────
class FrameSeq {
  constructor(imgs, fps, loop = true) {
    this.imgs = imgs; this.fps = fps; this.loop = loop; this.t = 0; this.frame = 0;
  }
  clone() { return new FrameSeq(this.imgs, this.fps, this.loop); }
  reset() { this.t = 0; this.frame = 0; }
  update(dt) {
    this.t += dt;
    if (this.loop) this.frame = Math.floor((this.t % (this.imgs.length / this.fps)) * this.fps) % this.imgs.length;
    else this.frame = Math.min(Math.floor(this.t * this.fps), this.imgs.length - 1);
  }
  done() { return !this.loop && this.t >= this.imgs.length / this.fps; }
  draw(ctx, cx, fy, scale, flip) {
    const img = this.imgs[this.frame]; if (!img) return;
    const fw = img.naturalWidth * scale, fh = img.naturalHeight * scale;
    ctx.save();
    if (flip) { ctx.translate(cx * 2, 0); ctx.scale(-1, 1); }
    ctx.drawImage(img, cx - fw / 2, fy, fw, fh);
    ctx.restore();
  }
}

// ─── SpriteSheet ──────────────────────────────────────────────
class SpriteSheet {
  constructor(img, fw, fh, cnt, fps, loop = true) {
    this.img = img; this.fw = fw; this.fh = fh; this.cnt = cnt; this.fps = fps; this.loop = loop; this.t = 0; this.frame = 0;
  }
  clone() { return new SpriteSheet(this.img, this.fw, this.fh, this.cnt, this.fps, this.loop); }
  reset() { this.t = 0; this.frame = 0; }
  update(dt) {
    this.t += dt;
    if (this.loop) this.frame = Math.floor((this.t % (this.cnt / this.fps)) * this.fps) % this.cnt;
    else this.frame = Math.min(Math.floor(this.t * this.fps), this.cnt - 1);
  }
  done() { return !this.loop && this.t >= this.cnt / this.fps; }
  draw(ctx, cx, fy, scale, flip) {
    if (!this.img) return;
    const dw = this.fw * scale, dh = this.fh * scale;
    ctx.save();
    if (flip) { ctx.translate(cx * 2, 0); ctx.scale(-1, 1); }
    ctx.drawImage(this.img, this.frame * this.fw, 0, this.fw, this.fh, cx - dw / 2, fy, dw, dh);
    ctx.restore();
  }
}

// ─── Particles ────────────────────────────────────────────────
const particles = [];
function spawnParticles(x, y, color, count, vRange) {
  if (!settings.particles) return;
  for (let i = 0; i < count; i++)
    particles.push({ x, y, vx:(Math.random()-.5)*vRange, vy:-Math.random()*vRange*.8, life:0.4+Math.random()*.4, maxLife:0.8, color, r:2+Math.random()*3 });
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 500*dt; p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}
function drawParticles(ctx) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ─── Floating damage/label texts ──────────────────────────────
const floatTexts = [];
function spawnText(x, y, text, color, size = 13) {
  floatTexts.push({ x, y, vy:-80, life:1.1, maxLife:1.1, text, color, size });
}
function updateTexts(dt) {
  for (let i = floatTexts.length-1; i >= 0; i--) {
    const t = floatTexts[i];
    t.y += t.vy*dt; t.vy *= 0.92; t.life -= dt;
    if (t.life <= 0) floatTexts.splice(i, 1);
  }
}
function drawTexts(ctx) {
  ctx.textAlign = 'center';
  for (const t of floatTexts) {
    ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
    ctx.fillStyle = t.color;
    ctx.font = `bold ${t.size}px Orbitron,monospace`;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// ─── Projectiles ──────────────────────────────────────────────
const projectiles = [];
function spawnProjectile(x, y, dir, dmg, color = '#00ffcc') {
  projectiles.push({ x, y, vx:dir*620, dmg, color, life:1.8, w:14, h:4 });
}
function updateProjectiles(dt, zombies) {
  for (let i = projectiles.length-1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx*dt; p.life -= dt;
    if (p.life <= 0 || p.x < 0 || p.x > W) { projectiles.splice(i,1); continue; }
    for (const z of zombies) {
      if (z.isDead) continue;
      if (Math.abs(z.x-p.x) < 48 && Math.abs(z.fy - p.y) < 90) {
        z.hurt(p.dmg, true);
        spawnParticles(p.x, p.y, p.color, 6, 180);
        spawnText(z.x, z.fy-88, `-${Math.round(p.dmg)}`, p.color, 12);
        projectiles.splice(i,1); break;
      }
    }
  }
}
function drawProjectiles(ctx) {
  for (const p of projectiles) {
    ctx.shadowColor = p.color; ctx.shadowBlur = 10;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x-p.w/2, p.y-p.h/2, p.w, p.h);
    ctx.globalAlpha = 0.3;
    ctx.fillRect(p.x-p.w/2 - 14*Math.sign(p.vx), p.y-p.h/2, p.w*.7, p.h*.6);
    ctx.globalAlpha = 1;
  }
  ctx.shadowBlur = 0;
}

// ─── Screen shake ─────────────────────────────────────────────
let shakeTimer = 0, shakeAmt = 0;
function triggerShake(amt, dur) {
  if (!settings.shake) return;
  shakeAmt = Math.max(shakeAmt, amt); shakeTimer = Math.max(shakeTimer, dur);
}

// =============================================================
// PICKUP ITEM SYSTEM
// =============================================================
const ITEM_DEFS = {
  ammo:   { color:'#00ffcc', emoji:'🔫', label:'AMMO x5',  glow:'#00ffcc' },
  heals:  { color:'#00ff88', emoji:'💊', label:'MEDKIT',   glow:'#00ff88' },
  shield: { color:'#ffaa00', emoji:'🛡',  label:'SHIELD',   glow:'#ffaa00' },
};

class PickupItem {
  constructor(type, x) {
    this.type = type; this.x = x; this.fy = GY;
    this.t = 0; this.picked = false;
    this.def = ITEM_DEFS[type];
  }
  update(dt, player) {
    if (this.picked) return;
    this.t += dt;
    if (Math.abs(player.x - this.x) < PICKUP_RANGE && !player.dead) this._pickup(player);
  }
  _pickup(player) {
    this.picked = true;
    if (this.type === 'ammo')   player.inv.ammo   = Math.min(player.inv.ammo   + 5, 20);
    if (this.type === 'heals')  player.inv.heals  = Math.min(player.inv.heals  + 1,  5);
    if (this.type === 'shield') player.inv.shield = Math.min(player.inv.shield + 1,  2);
    spawnParticles(this.x, this.fy-30, this.def.glow, 10, 120);
    spawnText(this.x, this.fy-60, `+${this.def.label}`, this.def.color, 12);
    updateInventoryHUD(player);
  }
  draw(ctx) {
    if (this.picked) return;
    const bob = Math.sin(this.t * 4) * 5;
    const fy  = this.fy - 36 + bob;
    // Glow ring
    ctx.save();
    ctx.globalAlpha = 0.28 + Math.sin(this.t*5)*.12;
    ctx.shadowColor = this.def.glow; ctx.shadowBlur = 20;
    ctx.fillStyle   = this.def.glow;
    ctx.beginPath(); ctx.arc(this.x, fy+18, 17, 0, Math.PI*2); ctx.fill();
    ctx.restore();
    // Emoji icon
    ctx.font = '22px serif'; ctx.textAlign = 'center';
    ctx.fillText(this.def.emoji, this.x, fy+27);
    // Label
    ctx.save(); ctx.globalAlpha = 0.85;
    ctx.fillStyle = this.def.color; ctx.font = '8px Orbitron,monospace';
    ctx.textAlign = 'center'; ctx.fillText(this.def.label.split(' ')[0], this.x, fy-3);
    ctx.restore(); ctx.textAlign = 'left';
  }
}

const pickupItems = [];
function spawnItemAt(type, x) { pickupItems.push(new PickupItem(type, clamp(x, 60, W-60))); }
function spawnDropItems(x, diff) {
  const cfg = DIFFICULTY[diff];
  if (Math.random() > cfg.itemDropChance) return;
  const r = Math.random();
  if      (r < 0.45) spawnItemAt('heals',  x + (Math.random()-.5)*60);
  else if (r < 0.80) spawnItemAt('ammo',   x + (Math.random()-.5)*60);
  else               spawnItemAt('shield', x + (Math.random()-.5)*40);
}

// =============================================================
// PLAYER
// =============================================================
class Player {
  constructor(startInv) {
    this.x = 100; this.fy = GY;
    this.vx = 0; this.vy = 0;
    this.hp = 100; this.maxHp = 100;
    this.onGround = true; this.facing = 1;
    this.state = 'idle';
    this.atkTimer = 0; this.hurtTimer = 0;
    this.jabTimer = 0; this.kickTimer = 0;
    this.shootTimer = 0; this.overclockTimer = 0;
    this.shieldActive = false;
    this.dead = false; this.codeMoveVx = 0;
    this.inv = { ammo: startInv.ammo||0, heals: startInv.heals||0, shield: startInv.shield||0 };
    this.abilityCDs = { shoot:0, hack:0, overclock:0 };
    this.anims = {};
    for (const [k,v] of Object.entries(ANIM.player)) this.anims[k] = v.clone();
    this.anim = this.anims.idle;
  }
  get spriteH() { return 37 * P_SCALE; }

  update(dt, keys, mouse, zombies, mode) {
    this.atkTimer       = Math.max(0, this.atkTimer - dt);
    this.hurtTimer      = Math.max(0, this.hurtTimer - dt);
    this.jabTimer       = Math.max(0, this.jabTimer - dt);
    this.kickTimer      = Math.max(0, this.kickTimer - dt);
    this.shootTimer     = Math.max(0, this.shootTimer - dt);
    this.overclockTimer = Math.max(0, this.overclockTimer - dt);
    for (const k of Object.keys(this.abilityCDs)) this.abilityCDs[k] = Math.max(0, this.abilityCDs[k] - dt);

    if (this.dead) { this.anim.update(dt); return; }
    if (this.state === 'hurt' && this.hurtTimer <= 0) this.state = 'idle';
    if (this.state === 'atk'  && this.anim.done())    this.state = 'idle';

    const actionMode = mode === 'action' || mode === 'semi';

    if (actionMode) {
      const spd = this.overclockTimer > 0 ? 330 : 225;
      if      (keys['a'] || keys['arrowleft'])  { this.vx = -spd; this.facing = -1; }
      else if (keys['d'] || keys['arrowright']) { this.vx =  spd; this.facing =  1; }
      else this.vx = 0;

      if ((keys['w'] || keys[' '] || keys['arrowup']) && this.onGround)
        { this.vy = -700; this.onGround = false; }

      if (mouse.clicked   && this.atkTimer  <= 0 && this.state !== 'atk') this._doMelee(zombies, 'heavy');
      if (keys['q']       && this.jabTimer  <= 0)                          this._doMelee(zombies, 'jab');
      if (keys['e']       && this.kickTimer <= 0)                          this._doMelee(zombies, 'kick');
      if (keys['f']       && this.shootTimer<= 0)                          this._useShoot(zombies);
    }

    if (mode === 'code') this.vx = this.codeMoveVx || 0;

    if (!this.onGround) this.vy += GRAVITY * dt;
    this.x  = clamp(this.x + this.vx * dt, 30, W-30);
    this.fy += this.vy * dt;
    if (this.fy >= GY) { this.fy = GY; this.vy = 0; this.onGround = true; }

    if (this.state !== 'atk' && this.state !== 'hurt' && this.state !== 'dead') {
      if      (!this.onGround)            this.state = this.vy < 0 ? 'jump' : 'fall';
      else if (Math.abs(this.vx) > 5)     this.state = 'run';
      else                                this.state = 'idle';
    }
    this._syncAnim(); this.anim.update(dt);
    updateHUD(this);
  }

  _doMelee(zombies, type) {
    const cfg = game.diffCfg;
    let dmg, range, useAtk2;
    if      (type === 'jab')  { dmg = cfg.playerDmg*.55; range = cfg.attackRange*.8;   this.jabTimer  = 0.28; useAtk2 = false; }
    else if (type === 'kick') { dmg = cfg.playerDmg*.75; range = cfg.attackRange*1.15; this.kickTimer = 0.62; useAtk2 = true;  }
    else                      { dmg = cfg.playerDmg;     range = cfg.attackRange;       this.atkTimer  = 0.52; useAtk2 = Math.random() < .4; }

    this.state = 'atk';
    const a = useAtk2 ? this.anims.atk2 : this.anims.atk1;
    a.reset(); this.anim = a;

    let hit = false;
    for (const z of zombies) {
      if (z.isDead) continue;
      const dx = z.x - this.x;
      if (Math.sign(dx) === this.facing && Math.abs(dx) < range) {
        z.hurt(dmg, true);
        spawnParticles(z.x, z.fy-60, '#ff4466', 7, 200);
        spawnText(z.x, z.fy-90, `-${Math.round(dmg)}`, '#ff4466', 13);
        if (type === 'kick') {
          z.x = clamp(z.x + this.facing * 70, 40, W-40);
          spawnText(z.x, z.fy-110, 'KICK!', '#ffaa00', 12);
        }
        triggerShake(4, 0.12); hit = true;
      }
    }
    if (!hit) spawnParticles(this.x + this.facing*52, this.fy-50, '#00ffcc', 4, 100);
  }

  _useShoot(zombies) {
    if (this.inv.ammo <= 0) { spawnText(this.x, this.fy-80, 'NO AMMO!', '#ff3355', 12); return; }
    this.shootTimer = 0.35; this.inv.ammo--;
    const y = this.fy - this.spriteH * .6;
    spawnProjectile(this.x, y, this.facing, game.diffCfg.playerDmg * 1.4);
    spawnParticles(this.x + this.facing*30, y, '#00ffcc', 5, 80);
    triggerShake(2, 0.07);
    updateInventoryHUD(this);
  }

  _useHeal() {
    if (this.inv.heals <= 0 || this.hp >= this.maxHp) {
      spawnText(this.x, this.fy-80, this.inv.heals<=0?'NO MEDKIT!':'HP FULL!', '#00ff88', 11); return;
    }
    this.inv.heals--;
    const gain = Math.min(35, this.maxHp - this.hp);
    this.hp = Math.min(this.maxHp, this.hp + 35);
    spawnParticles(this.x, this.fy-50, '#00ff88', 10, 90);
    spawnText(this.x, this.fy-80, `+${gain} HP`, '#00ff88', 14);
    updateInventoryHUD(this); updateHUD(this);
  }

  _useShield() {
    if (this.inv.shield <= 0 || this.shieldActive) return;
    this.inv.shield--; this.shieldActive = true;
    spawnParticles(this.x, this.fy-50, '#ffaa00', 12, 100);
    spawnText(this.x, this.fy-80, 'SHIELD ON!', '#ffaa00', 13);
    updateInventoryHUD(this);
  }

  useAbility(name, zombies) {
    if (this.abilityCDs[name] > 0) return;
    const cfg = game.diffCfg;
    if (name === 'shoot') {
      this.abilityCDs.shoot = 3;
      spawnProjectile(this.x, this.fy - this.spriteH*.6, this.facing, cfg.playerDmg*1.3);
    } else if (name === 'hack') {
      this.abilityCDs.hack = 5;
      let closest = null, minD = Infinity;
      for (const z of zombies) { if (z.isDead) continue; const d=Math.abs(z.x-this.x); if (d<minD){minD=d;closest=z;} }
      if (closest) {
        closest.stunTimer = 2.5;
        spawnParticles(closest.x, closest.fy-60, '#cc44ff', 14, 150);
        spawnText(closest.x, closest.fy-100, 'HACKED!', '#cc44ff', 13);
      }
    } else if (name === 'overclock') {
      this.abilityCDs.overclock = 8; this.overclockTimer = 3;
      spawnParticles(this.x, this.fy-40, '#ffaa00', 10, 120);
      spawnText(this.x, this.fy-70, 'OVERCLOCK!', '#ffaa00', 13);
    }
  }

  hurt(dmg) {
    if (this.dead || this.hurtTimer > 0.2) return;
    if (this.shieldActive) {
      this.shieldActive = false;
      spawnParticles(this.x, this.fy-50, '#ffaa00', 12, 150);
      spawnText(this.x, this.fy-80, 'BLOCKED!', '#ffaa00', 14);
      triggerShake(3, 0.1); return;
    }
    this.hp = Math.max(0, this.hp - dmg);
    triggerShake(6, 0.2);
    spawnParticles(this.x, this.fy-40, '#ff3355', 6, 160);
    spawnText(this.x, this.fy-80, `-${dmg}`, '#ff3355', 14);
    if (this.hp <= 0) {
      this.dead = true; this.state = 'dead';
      this.anims.die.reset(); this.anim = this.anims.die;
    } else {
      this.state = 'hurt'; this.hurtTimer = 0.42;
      this.anims.hurt.reset(); this.anim = this.anims.hurt;
    }
    updateHUD(this);
  }

  _syncAnim() {
    const map = { idle:'idle', run:'run', jump:'jump', fall:'fall', dead:'die', atk:'atk1', hurt:'hurt' };
    const key  = map[this.state] || 'idle';
    const next = this.anims[key];
    if (next && next !== this.anim) { next.reset(); this.anim = next; }
  }

  draw(ctx) {
    const flip = this.facing === -1;
    const fy   = this.fy - this.spriteH;
    if (this.hurtTimer > 0 && Math.floor(this.hurtTimer*12)%2===0) ctx.globalAlpha = 0.45;
    if (this.overclockTimer > 0) { ctx.shadowColor='#ffaa00'; ctx.shadowBlur=16; }
    if (this.shieldActive)        { ctx.shadowColor='#ffaa00'; ctx.shadowBlur=22; }
    this.anim.draw(ctx, this.x, fy, P_SCALE, flip);
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    // Shield ring
    if (this.shieldActive) {
      ctx.save(); ctx.strokeStyle='#ffaa00'; ctx.lineWidth=2;
      ctx.globalAlpha = 0.55 + Math.sin(Date.now()/120)*.3;
      ctx.beginPath(); ctx.arc(this.x, this.fy-this.spriteH/2, 36, 0, Math.PI*2); ctx.stroke();
      ctx.restore();
    }
    // HP bar
    const bw=62, bh=6, bx=this.x-bw/2, by=fy-10;
    ctx.fillStyle='#300'; ctx.fillRect(bx,by,bw,bh);
    const pct=this.hp/this.maxHp;
    ctx.fillStyle=pct>.5?'#0f4':pct>.25?'#fa0':'#f22';
    ctx.fillRect(bx,by,bw*pct,bh);
  }
}

// =============================================================
// ZOMBIE
// =============================================================
class Zombie {
  constructor(cfg) {
    this.x = cfg.x; this.fy = GY;
    this.vx = 0; this.hp = cfg.hp; this.maxHp = cfg.hp;
    this.speed = cfg.speed; this.type = cfg.type||'man'; this.score = cfg.score||20;
    this.facing = -1; this.state = 'walk';
    this.hurtTimer = 0; this.atkCooldown = 0; this.stunTimer = 0;
    this.deadDone = false;
    const base = ANIM[`z_${this.type}`];
    this.anims = {};
    for (const [k,v] of Object.entries(base)) this.anims[k] = v.clone();
    this.anim = this.anims.walk;
  }
  get spriteH() { return ZOMBIE_FRAME * Z_SCALE; }
  get isDead()  { return this.state === 'dead'; }

  update(dt, player) {
    this.hurtTimer   = Math.max(0, this.hurtTimer   - dt);
    this.atkCooldown = Math.max(0, this.atkCooldown - dt);
    this.stunTimer   = Math.max(0, this.stunTimer   - dt);

    if (this.state === 'dead') { this.anim.update(dt); if (this.anim.done()) this.deadDone=true; return; }
    if (this.state === 'hurt' && this.hurtTimer <= 0) this.state = 'walk';
    if (this.state === 'atk'  && this.anim.done())    this.state = 'walk';

    // Stun: frozen
    if (this.stunTimer > 0) {
      this.vx = 0;
      const sa = this.anims.hurt || this.anims.idle;
      if (this.anim !== sa) { sa.reset(); this.anim = sa; }
      this.anim.update(dt); return;
    }

    const dx   = player.x - this.x;
    this.facing = dx > 0 ? 1 : -1;
    const dist  = Math.abs(dx);

    if (this.state === 'walk' || this.state === 'run') {
      this.vx    = this.facing * (dist < 200 ? this.speed*1.2 : this.speed);
      this.state = dist < 200 ? 'run' : 'walk';

      // ── Hitbox fix: only deal damage when player is near ground ──
      // player.fy > GY-90 = within 90px of floor (not mid-air jump)
      const playerGrounded = player.fy > GY - 90;
      if (dist < 48 && this.atkCooldown <= 0 && !player.dead && playerGrounded) {
        this.state = 'atk';
        this.anims.attack.reset();
        this.atkCooldown = 1.3;
        const captX = this.x;
        setTimeout(() => {
          if (player.dead) return;
          const dNow    = Math.abs(player.x - captX);
          const gndNow  = player.fy > GY - 90;
          if (dNow < 62 && gndNow) player.hurt(game.diffCfg.zombieDmg);
        }, 340);
      }
    }

    this.x = clamp(this.x + this.vx * dt, 30, W-30);
    this._syncAnim(); this.anim.update(dt);
  }

  // stun=true → apply 0.4s stun
  hurt(dmg, stun = false) {
    if (this.isDead) return;
    this.hp = Math.max(0, this.hp - dmg);
    if (stun) this.stunTimer = Math.max(this.stunTimer, 0.4);
    if (this.hp <= 0) {
      this.state = 'dead'; this.anims.dead.reset(); this.anim = this.anims.dead;
    } else {
      this.state = 'hurt'; this.hurtTimer = 0.25;
      this.anims.hurt.reset(); this.anim = this.anims.hurt;
    }
  }

  _syncAnim() {
    const key  = this.state==='run'?'run': this.state==='atk'?'attack': this.state==='hurt'?'hurt': this.state==='dead'?'dead':'walk';
    const next = this.anims[key] || this.anims.walk;
    if (next !== this.anim) { next.reset(); this.anim = next; }
  }

  draw(ctx) {
    if (this.deadDone) return;
    const flip = this.facing === -1;
    const fy   = this.fy - this.spriteH;
    if (this.hurtTimer > 0 && Math.floor(this.hurtTimer*12)%2===0) ctx.globalAlpha = 0.5;
    if (this.stunTimer > 0) {
      // Stun aura
      ctx.save();
      ctx.globalAlpha = 0.2 + Math.sin(Date.now()/80)*.12;
      ctx.fillStyle = '#cc44ff';
      ctx.beginPath(); ctx.arc(this.x, this.fy-this.spriteH/2, 28, 0, Math.PI*2); ctx.fill();
      ctx.restore();
      ctx.shadowColor = '#cc44ff'; ctx.shadowBlur = 18;
    }
    this.anim.draw(ctx, this.x, fy, Z_SCALE, flip);
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    if (!this.isDead) {
      const bw=52, bh=5, bx=this.x-bw/2, by=fy-8;
      ctx.fillStyle='#400'; ctx.fillRect(bx,by,bw,bh);
      ctx.fillStyle='#f33'; ctx.fillRect(bx,by,bw*(this.hp/this.maxHp),bh);
    }
    if (this.stunTimer > 0.1) {
      ctx.font='bold 8px Orbitron,monospace'; ctx.fillStyle='#cc44ff';
      ctx.textAlign='center'; ctx.fillText('STUNNED', this.x, fy-13); ctx.textAlign='left';
    }
  }
}

// =============================================================
// BACKGROUND
// =============================================================
class Background {
  constructor(bgSet) {
    this.layers = [1,2,3,4,5,6].map(i => ASSETS[`bg_${bgSet}_${i}`]).filter(Boolean);
  }
  update(px) { this._scroll = (px/W - .5)*40; }
  draw(ctx) {
    if (!this.layers.length) { ctx.fillStyle='#050e1a'; ctx.fillRect(0,0,W,H); }
    const sp = [0,.1,.2,.4,.7,1.0];
    this.layers.forEach((img,i) => { if (!img) return; ctx.drawImage(img, (this._scroll||0)*sp[i], 0, W, H); });
    ctx.fillStyle='#050505'; ctx.fillRect(0,GY,W,H-GY);
    const g=ctx.createLinearGradient(0,GY-4,0,GY+4);
    g.addColorStop(0,'rgba(0,255,204,0.4)'); g.addColorStop(1,'transparent');
    ctx.fillStyle=g; ctx.fillRect(0,GY-2,W,4);
  }
}

// =============================================================
// CODE EXECUTION ENGINE (D4-D5)
// =============================================================
class CodeExec {
  constructor() { this.queue=[]; this.running=false; this.timer=0; this.step=0; this.cmdTime=0.5; }

  addCommand(cmd) {
    if (this.running || this.queue.length >= 12) return;
    this.queue.push(cmd); renderCodeDisplay(this.queue);
  }
  clear() {
    if (this.running) return;
    this.queue=[]; renderCodeDisplay([]);
    const s=document.getElementById('exec-status'); if(s) s.textContent='';
  }
  execute(player, zombies) {
    if (this.running || !this.queue.length) return;
    this.running=true; this.step=0; this.timer=0;
    document.getElementById('exec-status').textContent='▶ RUNNING...';
    document.getElementById('btn-execute').disabled=true;
    document.getElementById('btn-clear').disabled=true;
    document.querySelectorAll('.cmd-btn').forEach(b=>b.disabled=true);
    document.getElementById('exec-indicator').textContent=`LINE: 1/${this.queue.length}`;
  }
  update(dt, player, zombies) {
    if (!this.running) return;
    this.timer += dt;
    if (this.timer < this.cmdTime) return;
    this.timer = 0;
    if (this.step >= this.queue.length) { this._finish(player); return; }
    this._runCmd(this.queue[this.step], player, zombies);
    this.step++;
    if (this.step < this.queue.length)
      document.getElementById('exec-indicator').textContent=`LINE: ${this.step+1}/${this.queue.length}`;
    if (this.step >= this.queue.length) setTimeout(()=>this._finish(player), this.cmdTime*1000);
  }
  _runCmd(cmd, player, zombies) {
    const cfg = game.diffCfg;
    player.codeMoveVx = 0;
    if (cmd==='MOVE_LEFT')  { player.facing=-1; player.codeMoveVx=-240; setTimeout(()=>{player.codeMoveVx=0;}, this.cmdTime*900); }
    else if (cmd==='MOVE_RIGHT') { player.facing=1; player.codeMoveVx=240; setTimeout(()=>{player.codeMoveVx=0;}, this.cmdTime*900); }
    else if (cmd==='ATTACK') {
      let hit=false;
      for (const z of zombies) {
        if (z.isDead) continue;
        if (Math.abs(z.x-player.x) < cfg.attackRange) {
          z.hurt(cfg.playerDmg, true);
          spawnParticles(z.x,z.fy-60,'#ff4466',7,200);
          spawnText(z.x,z.fy-90,`-${cfg.playerDmg}`,'#ff4466',13);
          triggerShake(4,.12); hit=true;
        }
      }
      player.state='atk'; player.anims.atk1.reset(); player.anim=player.anims.atk1;
      if (!hit) spawnParticles(player.x+player.facing*50,player.fy-50,'#00ffcc',4,100);
    } else if (cmd==='JUMP') {
      if (player.onGround) { player.vy=-700; player.onGround=false; }
    } else if (cmd==='DODGE') {
      player.x=clamp(player.x-player.facing*85,30,W-30);
      spawnParticles(player.x,player.fy-30,'#00ffcc',5,120);
    } else if (cmd==='SHOOT_ALL') {
      for (const z of zombies) {
        if (z.isDead) continue;
        const d = Math.round(cfg.playerDmg*.85);
        z.hurt(d, true);
        spawnParticles(z.x,z.fy-60,'#00ffcc',6,160);
        spawnText(z.x,z.fy-90,`-${d}`,'#00ffcc',12);
      }
      triggerShake(5,.15);
    }
  }
  _finish(player) {
    this.running=false; this.queue=[];
    if (player) { player.vx=0; player.codeMoveVx=0; }
    renderCodeDisplay([]);
    document.getElementById('exec-status').textContent='✓ DONE';
    document.getElementById('btn-execute').disabled=false;
    document.getElementById('btn-clear').disabled=false;
    document.querySelectorAll('.cmd-btn').forEach(b=>b.disabled=false);
    document.getElementById('exec-indicator').textContent='';
    setTimeout(()=>{ const s=document.getElementById('exec-status'); if(s) s.textContent=''; }, 1500);
  }
}

function renderCodeDisplay(queue) {
  const el=document.getElementById('code-lines'); if(!el) return;
  el.innerHTML = queue.length===0
    ? '<span class="code-comment">// Build your program below</span>'
    : queue.map((c,i)=>`<span class="code-fn">${String(i+1).padStart(2,' ')}: ${c}();</span>`).join('\n');
  const cd=document.getElementById('code-display'); if(cd) cd.scrollTop=cd.scrollHeight;
}

// =============================================================
// WAVE MESSAGE
// =============================================================
let waveMsg = { text:'', alpha:0, timer:0 };
function showWaveMsg(text) { waveMsg.text=text; waveMsg.alpha=1; waveMsg.timer=2.5; }
function updateWaveMsg(dt) { if(waveMsg.timer<=0)return; waveMsg.timer-=dt; waveMsg.alpha=Math.min(1,waveMsg.timer*1.5); }
function drawWaveMsg(ctx) {
  if (waveMsg.alpha<=0.01) return;
  ctx.save(); ctx.globalAlpha=waveMsg.alpha;
  ctx.font='bold 24px Orbitron,monospace'; ctx.textAlign='center';
  ctx.fillStyle='#00ffcc'; ctx.shadowColor='#00ffcc'; ctx.shadowBlur=24;
  ctx.fillText(waveMsg.text, W/2, H/2-8);
  ctx.restore();
}

// =============================================================
// GAME STATE
// =============================================================
const game = {
  state: 'loading',
  difficulty: 1,
  get diffCfg() { return DIFFICULTY[this.difficulty]; },
  player: null, zombies: [], bg: null, codeExec: null,
  lastTs: 0, keys: {}, mouse: { x:0, y:0, clicked:false, down:false },
  totalScore: 0, waveIdx: 0, waveDelay: 0, kills: 0, waveActive: false,
};

// =============================================================
// HUD
// =============================================================
function updateHUD(player) {
  const hpEl=document.getElementById('hp-fill');
  if (!hpEl) return;
  const pct=player.hp/player.maxHp;
  hpEl.style.width=(pct*100)+'%';
  hpEl.style.background=pct>.5?'linear-gradient(90deg,#0c4,#4f4)':pct>.25?'linear-gradient(90deg,#a60,#fc4)':'linear-gradient(90deg,#900,#f44)';
  document.getElementById('hp-text').textContent=Math.ceil(player.hp);
  document.getElementById('hud-score').textContent='SCORE: '+game.totalScore;
  document.getElementById('hud-wave').textContent=`WAVE ${game.waveIdx+1}/${game.diffCfg.waves.length}`;
  document.getElementById('hud-enemies').textContent=game.kills;
  const si=document.getElementById('hud-shield-ind'); if(si) si.classList.toggle('hidden',!player.shieldActive);
}
function updateInventoryHUD(player) {
  const { ammo, heals, shield } = player.inv;
  const ca=document.getElementById('cnt-ammo');
  const ch=document.getElementById('cnt-heals');
  const cs=document.getElementById('cnt-shield');
  if (ca) { ca.textContent=ammo;   document.getElementById('slot-ammo').classList.toggle('slot-empty',ammo===0); }
  if (ch) { ch.textContent=heals;  document.getElementById('slot-heals').classList.toggle('slot-empty',heals===0); }
  if (cs) { cs.textContent=shield; document.getElementById('slot-shield').classList.toggle('slot-empty',shield===0); }
}

// =============================================================
// SCREEN MANAGER
// =============================================================
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s=>{ s.classList.remove('active'); s.classList.add('hidden'); });
  const el=document.getElementById(id);
  el.classList.remove('hidden'); el.classList.add('active');
}

// =============================================================
// DIFFICULTY SELECT GRID
// =============================================================
function buildLevelGrid() {
  const grid=document.getElementById('level-grid');
  grid.innerHTML='';
  const mc={ action:'mode-action', semi:'mode-semi', code:'mode-code' };
  const ml={ action:'ACTION', semi:'SEMI-CODE', code:'FULL CODE' };
  const stars={ 1:'★☆☆☆☆',2:'★★☆☆☆',3:'★★★☆☆',4:'★★★★☆',5:'★★★★★' };
  const descs={ 1:'3 waves · items generous\nAction mode',2:'3 waves · faster enemies\nAction + items',3:'3 waves · semi-coding\nAbility buttons',4:'3 waves · code only\nQueue & execute',5:'3 brutal waves\nFull code hardest' };
  for (let i=1;i<=5;i++) {
    const cfg=DIFFICULTY[i];
    const card=document.createElement('div'); card.className='level-card';
    card.innerHTML=`<div class="lc-num">D-${i}</div><div class="lc-name">${cfg.name}</div><div class="lc-mode ${mc[cfg.mode]}">${ml[cfg.mode]}</div><div class="lc-stars">${stars[i]}</div><div class="lc-desc">${descs[i]}</div><div class="level-num-big">${i}</div>`;
    card.addEventListener('click', ()=>startGame(i));
    grid.appendChild(card);
  }
}

// =============================================================
// START GAME
// =============================================================
function startGame(diff) {
  game.difficulty=diff; game.waveIdx=0; game.kills=0; game.totalScore=0;
  game.waveDelay=0; game.waveActive=true;
  const cfg=game.diffCfg;
  showScreen('screen-game');
  particles.length=0; projectiles.length=0; pickupItems.length=0; floatTexts.length=0;
  game.player   = new Player(cfg.startItems);
  game.zombies  = [];
  game.bg       = new Background(cfg.bgSet);
  game.codeExec = new CodeExec();
  _spawnWave(0);
  document.getElementById('hud-level-name').textContent=`D-${diff}: ${cfg.name}`;
  updateHUD(game.player);
  updateInventoryHUD(game.player);
  document.getElementById('semi-panel').classList.toggle('hidden', cfg.mode!=='semi');
  document.getElementById('code-panel').classList.toggle('hidden', cfg.mode!=='code');
  document.getElementById('shortcut-bar').classList.toggle('hidden', cfg.mode==='code');
  document.querySelectorAll('.level5only').forEach(b=>b.classList.toggle('hidden',diff<5));
  if (cfg.mode==='code') renderCodeDisplay([]);
  document.getElementById('overlay').classList.add('hidden');
  tipAlpha=1; waveMsg.alpha=0;
  game.state='playing';
  document.getElementById('btn-pause').onclick=()=>togglePause();
}

function _spawnWave(idx) {
  const waveDefs=game.diffCfg.waves[idx]; if(!waveDefs) return;
  const xs=[620,700,760,655,725,680,740,600];
  game.zombies=waveDefs.map((zc,i)=>new Zombie({...zc, x:xs[i%xs.length]+i*8}));
  game.waveIdx=idx;
  showWaveMsg(`◈ WAVE ${idx+1} / ${game.diffCfg.waves.length} ◈`);
  updateHUD(game.player);
  // Scatter item drops at start of each wave (D1 & D2 get extras)
  if (game.difficulty <= 2 && idx > 0) {
    spawnItemAt('ammo',  200 + Math.random()*200);
    if (Math.random() < .5) spawnItemAt('heals', 350 + Math.random()*200);
  }
}

function _tryNextWave() {
  const next=game.waveIdx+1;
  if (next >= game.diffCfg.waves.length) { handleWin(); return; }
  game.waveDelay=2.5;
  game.waveActive=false;
  showWaveMsg(`INCOMING — WAVE ${next+1}...`);
}

function updateWaveSystem(dt) {
  if (!game.waveActive) {
    if (game.waveDelay > 0) {
      game.waveDelay -= dt;
      if (game.waveDelay <= 0) {
        game.waveActive=true;
        game.zombies = game.zombies.filter(z=>!z.deadDone);
        projectiles.length=0;
        _spawnWave(game.waveIdx+1);
      }
    }
    return;
  }
  if (game.zombies.length>0 && game.zombies.every(z=>z.isDead)) {
    game.waveActive=false;
    _tryNextWave();
  }
}

// =============================================================
// WIN / LOSE / PAUSE
// =============================================================
function togglePause() {
  if (game.state==='playing') {
    game.state='paused';
    showOverlay('PAUSED','','','RESUME',null,()=>{ game.state='playing'; document.getElementById('overlay').classList.add('hidden'); },null);
  } else if (game.state==='paused') {
    game.state='playing'; document.getElementById('overlay').classList.add('hidden');
  }
}
function handleWin() {
  game.state='win';
  const bonus=game.difficulty*150; game.totalScore+=bonus;
  const next=game.difficulty+1;
  showOverlay('◈ CLEARED ◈',`D-${game.difficulty} ${game.diffCfg.name} complete!`,`SCORE: ${game.totalScore}  (+${bonus} BONUS)`,
    next<=5?`▶ D-${next} ${DIFFICULTY[next].name}`:'↺ PLAY AGAIN','↩ MENU',
    ()=>startGame(next<=5?next:1),
    ()=>{ game.totalScore=0; showScreen('screen-menu'); });
}
function handleDead() {
  game.state='dead';
  showOverlay('◈ SYSTEM FAILURE ◈',`Eliminated on Wave ${game.waveIdx+1}`,`SCORE: ${game.totalScore}`,
    '↺ RETRY','↩ MENU',()=>startGame(game.difficulty),()=>{ game.totalScore=0; showScreen('screen-menu'); });
}
function showOverlay(title,sub,scoreText,btn1,btn2,cb1,cb2) {
  document.getElementById('overlay').classList.remove('hidden');
  document.getElementById('overlay-title').textContent=title;
  document.getElementById('overlay-sub').textContent=sub;
  document.getElementById('overlay-score').textContent=scoreText;
  const b1=document.getElementById('overlay-btn1');
  const b2=document.getElementById('overlay-btn2');
  b1.textContent=btn1||''; b1.style.display=btn1?'':'none'; b1.onclick=cb1||null;
  b2.textContent=btn2||''; b2.style.display=btn2?'':'none'; b2.onclick=cb2||null;
}

// =============================================================
// MAIN LOOP
// =============================================================
const canvas=document.getElementById('canvas');
const ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;

function gameLoop(ts) {
  requestAnimationFrame(gameLoop);
  const dt=Math.min((ts-game.lastTs)/1000, MAX_DT);
  game.lastTs=ts;

  if (game.state !== 'playing') {
    if (game.state==='paused' && game.bg) {
      game.bg.draw(ctx);
      pickupItems.forEach(i=>i.draw(ctx));
      game.zombies.forEach(z=>z.draw(ctx));
      game.player?.draw(ctx);
    }
    return;
  }

  let sx=0,sy=0;
  if (shakeTimer>0) {
    shakeTimer=Math.max(0,shakeTimer-dt);
    const s=shakeAmt*(shakeTimer/.2);
    sx=(Math.random()-.5)*s*2; sy=(Math.random()-.5)*s*2;
  }
  ctx.save(); ctx.translate(sx,sy);

  game.bg.update(game.player.x); game.bg.draw(ctx);

  // Floor grid
  ctx.save(); ctx.globalAlpha=.09; ctx.strokeStyle='#00ffcc'; ctx.lineWidth=.5;
  for (let gx=0;gx<W;gx+=40){ctx.beginPath();ctx.moveTo(gx,GY);ctx.lineTo(gx,H);ctx.stroke();}
  ctx.restore();

  // Scanlines
  ctx.save(); ctx.globalAlpha=.04;
  for (let y=0;y<H;y+=4){ctx.fillStyle='#000';ctx.fillRect(0,y,W,2);}
  ctx.restore();

  // Pickups
  for (const item of pickupItems) { item.update(dt,game.player); item.draw(ctx); }

  // Projectiles
  updateProjectiles(dt,game.zombies); drawProjectiles(ctx);

  // Entities
  game.player.update(dt,game.keys,game.mouse,game.zombies,game.diffCfg.mode);
  game.zombies.forEach(z=>z.update(dt,game.player));
  if (game.diffCfg.mode==='code') game.codeExec.update(dt,game.player,game.zombies);
  if (game.diffCfg.mode==='semi') updateAbilityUI();

  // Particles + texts
  updateParticles(dt); drawParticles(ctx);
  updateTexts(dt);     drawTexts(ctx);

  // Draw entities (z-sorted)
  [...game.zombies, game.player].sort((a,b)=>a.fy-b.fy).forEach(e=>e.draw(ctx));

  // Wave message + tip
  updateWaveMsg(dt); drawWaveMsg(ctx);
  drawTip(ctx);

  ctx.restore();
  game.mouse.clicked=false;
  updateWaveSystem(dt);
  if (game.state==='playing' && game.player.dead && game.player.anims.die.done()) handleDead();
}

// ─── Tip bar ──────────────────────────────────────────────────
let tipAlpha=1;
function drawTip(ctx) {
  const tip=game.diffCfg?.tip||''; if(!tip||tipAlpha<=0) return;
  tipAlpha-=.0006;
  ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(1,tipAlpha));
  ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(0,H-26,W,26);
  ctx.fillStyle='#00ffcc'; ctx.font='10px Orbitron,monospace'; ctx.textAlign='center';
  ctx.fillText(tip,W/2,H-10); ctx.restore();
}

// ─── Semi ability UI ──────────────────────────────────────────
function updateAbilityUI() {
  if (!game.player) return;
  const cds=game.player.abilityCDs;
  for (const name of ['shoot','hack','overclock']) {
    const btn=document.getElementById(`semi-${name}`);
    const cdEl=document.getElementById(`cd-${name}`);
    if (!btn||!cdEl) continue;
    const cd=cds[name];
    btn.disabled=cd>0;
    cdEl.textContent=cd>0?cd.toFixed(1)+'s':'READY';
    cdEl.classList.toggle('cooling',cd>0);
  }
}

// =============================================================
// INPUT
// =============================================================
const _held = new Set();

document.addEventListener('keydown', e => {
  const k=e.key.toLowerCase();
  game.keys[k]=true;
  if (k==='escape') togglePause();
  if (k===' ') e.preventDefault();
  // Single-fire keys
  if (!_held.has(k)) {
    _held.add(k);
    if (game.state==='playing' && game.player) {
      if (k==='r') game.player._useHeal();
      if (k==='g') game.player._useShield();
    }
  }
});
document.addEventListener('keyup', e => { const k=e.key.toLowerCase(); game.keys[k]=false; _held.delete(k); });

canvas.addEventListener('mousemove', e => { const r=canvas.getBoundingClientRect(); game.mouse.x=e.clientX-r.left; game.mouse.y=e.clientY-r.top; });
canvas.addEventListener('mousedown', e => { if(e.button===0){game.mouse.down=true;game.mouse.clicked=true;} });
canvas.addEventListener('mouseup',   e => { if(e.button===0) game.mouse.down=false; });

document.querySelectorAll('.ability-btn').forEach(btn=>btn.addEventListener('click',()=>{ if(game.state==='playing'&&game.player) game.player.useAbility(btn.dataset.ability,game.zombies); }));
document.querySelectorAll('.cmd-btn').forEach(btn=>btn.addEventListener('click',()=>{ if(game.state==='playing'&&game.codeExec) game.codeExec.addCommand(btn.dataset.cmd); }));
document.getElementById('btn-execute')?.addEventListener('click',()=>{ if(game.state==='playing') game.codeExec?.execute(game.player,game.zombies); });
document.getElementById('btn-clear')?.addEventListener('click',  ()=>game.codeExec?.clear());

document.getElementById('btn-play')?.addEventListener('click',     ()=>showScreen('screen-levels'));
document.getElementById('btn-settings')?.addEventListener('click', ()=>showScreen('screen-settings'));
document.getElementById('btn-howto')?.addEventListener('click',    ()=>showScreen('screen-howto'));
document.getElementById('btn-back-levels')?.addEventListener('click',   ()=>showScreen('screen-menu'));
document.getElementById('btn-back-settings')?.addEventListener('click', ()=>showScreen('screen-menu'));
document.getElementById('btn-back-howto')?.addEventListener('click',    ()=>showScreen('screen-menu'));

// =============================================================
// UTIL
// =============================================================
function clamp(v,mn,mx) { return Math.max(mn,Math.min(mx,v)); }

// =============================================================
// INIT
// =============================================================
(async function init() {
  showScreen('screen-loading');

  // Patch: track kills + drop items on zombie death
  const _origHurt = Zombie.prototype.hurt;
  Zombie.prototype.hurt = function(dmg, stun=false) {
    const wasDead=this.isDead;
    _origHurt.call(this, dmg, stun);
    if (!wasDead && this.isDead) {
      game.kills++;
      game.totalScore+=this.score;
      if (game.player) { updateHUD(game.player); spawnDropItems(this.x, game.difficulty); }
    }
  };

  buildLevelGrid();

  const bar=document.getElementById('load-bar');
  const status=document.getElementById('load-status');

  await loadAllAssets((loaded,total)=>{
    bar.style.width=(loaded/total*100)+'%';
    status.textContent=`LOADING... ${loaded}/${total}`;
  });

  status.textContent='READY';
  await new Promise(r=>setTimeout(r,350));
  showScreen('screen-menu');

  requestAnimationFrame(ts=>{ game.lastTs=ts; requestAnimationFrame(gameLoop); });
})();
