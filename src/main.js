import * as THREE from 'three';
import './style.css';
import { buildAwpTaijiMap, MAP_BOUNDS } from './map.js';
import { SoundEngine } from './audio.js';
import {
  TAIJI_MOVES,
  ROUTINE_SEQUENCE,
  createTaijiSword,
  SwordTrail,
  createParryShieldMesh,
  createSwordWaveMesh,
  createSpiritSwordMesh,
  createBaguaShockwaveMesh,
  createSlashCrossMesh,
} from './taiji.js';
import {
  createDetailedTaijiMaster,
  createFirstPersonSwordArm,
  updateTaijiMasterAnimation,
} from './character.js';
import { updateCsEnemyAnimation } from './enemies.js';

// ===== DOM 引用 =====
const canvas = document.getElementById('game-canvas');
const overlay = document.getElementById('overlay');
const btnPlay = document.getElementById('btn-play');
const btnDemo = document.getElementById('btn-demo');
const radarCanvas = document.getElementById('radar-canvas');
const radarCtx = radarCanvas.getContext('2d');
const killFeedEl = document.getElementById('kill-feed');
const moveBannerEl = document.getElementById('move-banner');
const moveNameEl = document.getElementById('move-name');
const moveVerseEl = document.getElementById('move-verse');
const hpValEl = document.getElementById('hp-val');
const qiValEl = document.getElementById('qi-val');
const scoreValEl = document.getElementById('score-val');
const camModeEl = document.getElementById('cam-mode');
const alivePillEl = document.getElementById('alive-pill');
const aliveValEl = document.getElementById('alive-val');
const modeStatusEl = document.getElementById('mode-status');
const sniperPillEl = document.getElementById('sniper-pill');
const bgmPillEl = document.getElementById('bgm-pill');
const crosshairEl = document.getElementById('crosshair');
const parryRingEl = document.getElementById('parry-ring');
const parryFlashEl = document.getElementById('parry-flash');
const comboHudEl = document.getElementById('combo-hud');
const comboCountEl = document.getElementById('combo-count');
const comboRankEl = document.getElementById('combo-rank');
const comboTipEl = document.getElementById('combo-tip');
const slotEls = Array.from(document.querySelectorAll('#skill-bar .slot'));
const btnToggleTouch = document.getElementById('btn-toggle-touch');
const modePillEl = document.getElementById('mode-pill');
const touchLookPadEl = document.getElementById('touch-look-pad');
const joystickZoneEl = document.getElementById('joystick-zone');
const joystickKnobEl = document.getElementById('joystick-knob');
const mBtnAttack = document.getElementById('m-btn-attack');
const mAtkLabelEl = document.getElementById('m-atk-label');
const mAtkSubEl = document.getElementById('m-atk-sub');
const mBtnParry = document.getElementById('m-btn-parry');
const mParryLabelEl = document.getElementById('m-parry-label');
const mBtnDash = document.getElementById('m-btn-dash');
const mBtnUlt = document.getElementById('m-btn-ult');
const mBtnJump = document.getElementById('m-btn-jump');
const mBtnCrouch = document.getElementById('m-btn-crouch');
const mBtnCam = document.getElementById('m-btn-cam');
const mBtnFlourish = document.getElementById('m-btn-flourish');
const mBtnReset = document.getElementById('m-btn-reset');
const mBtnMenu = document.getElementById('m-btn-menu');
const mArtBtns = Array.from(document.querySelectorAll('.m-art-btn'));

// ===== H5 移动设备 / 触控状态 =====
const touchInput = {
  joyX: 0, // -1..1 (左右)
  joyY: 0, // -1..1 (前后，上为正)
  jumpQueued: false,
  crouchToggle: false,
  joyPointerId: null,
  joyOriginX: 0,
  joyOriginY: 0,
  lookPointerId: null,
  lookLastX: 0,
  lookLastY: 0,
};

let touchModeOverride = null; // null: 仅确认移动端时自动开启（默认关闭）, true: 手动开启, false: 手动关闭
function detectMobileDevice() {
  // 1. 现代浏览器 User-Agent Client Hints 权威移动设备标志
  if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') {
    if (navigator.userAgentData.mobile) return true;
  }
  const ua = navigator.userAgent || '';
  const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|HarmonyOS|Mobile/i.test(ua);
  // 兼容 iPadOS 13+（UA 伪装为 MacIntel，但多点触控且主指针为 coarse）
  const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const isCoarsePrimary = Boolean(
    window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches &&
      window.matchMedia('(hover: none)').matches
  );
  // 仅当明确识别为移动设备 UA/iPadOS，或主输入明确为纯触屏（无鼠标悬停）时才开启 H5 模式；
  // PC 桌面端（含触控屏笔记本、窄窗口浏览器）一律默认关闭！
  return isMobileUA || isIPadOS || isCoarsePrimary;
}

// ===== Three.js 基础 =====
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(74, window.innerWidth / window.innerHeight, 0.08, 320);
scene.add(camera);

function applyViewportLayout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isTouch = touchModeOverride !== null ? touchModeOverride : detectMobileDevice();
  document.body.classList.toggle('touch-mode', isTouch);
  if (typeof state !== 'undefined') state.touchMode = isTouch;
  if (btnToggleTouch) {
    btnToggleTouch.textContent =
      touchModeOverride === null
        ? `H5 触控模式：${isTouch ? '已自动开启（移动端）' : '关闭（仅移动端自动开启）'}`
        : `H5 触控模式：${isTouch ? '已手动开启' : '已手动关闭'}`;
  }
  // 移动端限制像素比兼顾清晰度与高帧率；仅 H5 竖屏模式下增大 FOV 防止左右视野过窄
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = isTouch && w < h ? 88 : 74;
  camera.updateProjectionMatrix();
}

// 构建 CS 1.6 练狙场地图
const map = buildAwpTaijiMap(scene);
const sound = new SoundEngine();

// ===== 第一人称持剑视图模型（带道袍宽袖护腕右手） & 第三人称精细太极宗师 =====
const fpSwordRig = new THREE.Group();
const fpSword = createTaijiSword(0.86);
const fpArm = createFirstPersonSwordArm();
fpArm.scale.setScalar(0.86);
fpSwordRig.add(fpSword.root, fpArm);
camera.add(fpSwordRig);

const tpAvatar = createDetailedTaijiMaster();
tpAvatar.root.visible = false;
scene.add(tpAvatar.root);

// 太极化劲气盾
const parryShield = createParryShieldMesh();
scene.add(parryShield);

// 剑气拖尾
const swordTrail = new SwordTrail(scene, 24);

// ===== 玩家状态与 CS 1.6 物理参数 =====
const player = {
  pos: new THREE.Vector3(0, 0, 25.5), // 出生在南侧狙击位，一眼看到中场太极阵与对面狙击高台！
  vel: new THREE.Vector3(),
  yaw: 0, // 0 朝向 -Z（面向北端对面狙击位）
  pitch: -0.04,
  radius: 0.42,
  standHeight: 1.72,
  crouchHeight: 1.18,
  grounded: true,
  crouching: false,
  surface: 'sand',
  stepDist: 0,
  bobTime: 0,
  hp: 100,
  qi: 100,
  hits: 0,
  parries: 0,
};

const state = {
  pointerLocked: false,
  touchMode: false,
  thirdPerson: false,
  autoRoutine: false,
  routineIdx: 0,
  routineGap: 0,
  sniperMode: false, // false: 智能演武切磋 AI, true: 高压火力全开
  timeScale: 1.0,
  slowMoTimer: 0,
  comboIndex: 0,
  comboResetTimer: 0,
  hitCombo: 0,
  hitComboTimer: 0,
  dashTimer: 0,
  dashSlashWindow: 0,
  dashCooldown: 0,
  dashDir: new THREE.Vector3(),
  activeMove: null, // { def, elapsed, waveSpawned, meleeHitSet, burstFired }
  bannerTimer: 0,
  screenShake: 0,
};

const keys = Object.create(null);

// ===== 投射物 / AWP 狙击弹 / 灵剑阵 / 特效粒子系统 =====
const swordWaves = [];
const spiritSwords = []; // 万剑归宗自动追踪灵剑
const shockwaves = []; // 太极八卦震荡光阵 & 十字剑痕
const bullets = [];
const particles = [];

// AWP 狙击瞄准激光器
const sniperLaserMat = new THREE.LineBasicMaterial({
  color: 0xff3b30,
  transparent: true,
  opacity: 0.85,
});
const sniperLaserGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const sniperLaser = new THREE.Line(sniperLaserGeo, sniperLaserMat);
sniperLaser.visible = false;
scene.add(sniperLaser);

const sniperAI = {
  cooldown: 1.6,
  charging: false,
  chargeTime: 0,
  chargeDuration: 1.15,
  shooter: null,
  aimPoint: new THREE.Vector3(),
};

// ===== HUD 辅助函数 =====
function addKillFeed(attacker, weapon, victim) {
  const item = document.createElement('div');
  item.className = 'kill-item';
  item.innerHTML = `<span class="attacker">${attacker}</span><span class="weapon">[${weapon}]</span><span class="victim">${victim}</span>`;
  killFeedEl.prepend(item);
  while (killFeedEl.children.length > 5) {
    killFeedEl.lastChild.remove();
  }
  setTimeout(() => item.remove(), 5500);
}

function showMoveBanner(name, verse) {
  moveNameEl.textContent = name;
  moveVerseEl.textContent = verse;
  moveBannerEl.classList.add('show');
  state.bannerTimer = 1.65;
}

function highlightSlot(key) {
  slotEls.forEach((el) => {
    el.classList.toggle('active', el.dataset.key === key);
  });
}

function triggerParryFlash() {
  parryFlashEl.classList.add('flash');
  requestAnimationFrame(() => {
    setTimeout(() => parryFlashEl.classList.remove('flash'), 35);
  });
}

function spawnParticles(pos, colorHex, count = 14, speed = 6.5) {
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const geo = new THREE.SphereGeometry(0.042, 6, 6);
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    const vel = new THREE.Vector3(
      (Math.random() - 0.5) * speed * 2,
      Math.random() * speed * 1.1 + 1.2,
      (Math.random() - 0.5) * speed * 2
    );
    scene.add(mesh);
    particles.push({ mesh, vel, life: 0.45 + Math.random() * 0.35, maxLife: 0.8 });
  }
}

function registerComboHit(bonusTip = '') {
  state.hitCombo += 1;
  state.hitComboTimer = 4.2;
  comboCountEl.textContent = `${state.hitCombo} HIT`;
  let rank = '行云流水';
  if (state.hitCombo >= 12) rank = '太极剑神';
  else if (state.hitCombo >= 8) rank = '一代宗师';
  else if (state.hitCombo >= 4) rank = '游龙惊鸿';
  comboRankEl.textContent = rank;
  comboTipEl.textContent = bonusTip || (state.comboIndex >= 2 ? '按 [右键] 派生八卦斩 · [E] 万剑归宗' : '');
  comboHudEl.classList.add('show', 'pop');
  setTimeout(() => comboHudEl.classList.remove('pop'), 110);
}

function spawnSlashCross(pos, color = 0xfff0a6) {
  const mesh = createSlashCrossMesh(color);
  mesh.position.copy(pos);
  mesh.lookAt(camera.position);
  scene.add(mesh);
  shockwaves.push({ mesh, life: 0.28, maxLife: 0.28, grow: 2.6, spin: 0, isCross: true });
}

function spawnBaguaWave(pos, color = 0xffe07d, radius = 2.6, flat = true, duration = 0.65) {
  const mesh = createBaguaShockwaveMesh(color, radius);
  mesh.position.copy(pos);
  if (flat) {
    mesh.rotation.x = -Math.PI / 2;
  } else {
    mesh.rotation.y = player.yaw;
  }
  scene.add(mesh);
  shockwaves.push({ mesh, life: duration, maxLife: duration, grow: flat ? 2.4 : 0.7, spin: 6.5, isCross: false });
}

/** 万剑归宗 · 两仪剑阵：凌空展开旋转八卦阵并凝聚 8 柄自动追踪青金飞剑 */
function castWanjianUltimate() {
  const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const center = new THREE.Vector3(player.pos.x, player.pos.y + 2.35, player.pos.z).addScaledVector(fwd, 1.8);

  // 空中旋转巨型两仪八卦剑阵
  spawnBaguaWave(center, 0xffe27a, 2.2, false, 1.15);
  spawnBaguaWave(new THREE.Vector3(player.pos.x, player.pos.y + 0.08, player.pos.z), 0x8ef5ff, 3.2, true, 0.9);
  sound.playUltimateCast();
  state.screenShake = 0.75;

  const aliveTargets = map.targets.filter((t) => t.alive);
  const swordCount = 8;
  for (let i = 0; i < swordCount; i++) {
    const ang = (i / swordCount) * Math.PI * 2;
    const offset = right.clone().multiplyScalar(Math.cos(ang) * 1.95).add(new THREE.Vector3(0, Math.sin(ang) * 1.25 + 0.25, 0));
    const spawnPos = center.clone().add(offset);
    const mesh = createSpiritSwordMesh(i % 2 === 0 ? 0x8ef7ff : 0xffe27a);
    mesh.position.copy(spawnPos);
    const target = aliveTargets.length > 0 ? aliveTargets[i % aliveTargets.length] : null;
    const initDir = target
      ? target.getWorldCenter().sub(spawnPos).normalize()
      : fwd.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.25, -0.06, (Math.random() - 0.5) * 0.25)).normalize();
    mesh.lookAt(spawnPos.clone().add(initDir));
    scene.add(mesh);

    spiritSwords.push({
      mesh,
      pos: spawnPos,
      dir: initDir,
      target,
      delay: 0.22 + i * 0.055, // 蓄势悬停后依次齐射，极其华丽！
      speed: 58,
      life: 2.6,
    });
  }
}

/** C 键：太极游身步（高速瞬影滑步 + 残影 + 闪避无敌 + 派生瞬步一闪窗口！） */
function triggerTaijiDash() {
  if (state.dashCooldown > 0) return;
  if (player.qi < 8) {
    showMoveBanner('内力不足', '略作调息，气归丹田');
    return;
  }
  player.qi = Math.max(0, player.qi - 8);
  state.dashCooldown = 0.72;
  state.dashTimer = 0.22;
  state.dashSlashWindow = 1.25;

  const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const dir = new THREE.Vector3();
  if (keys['KeyW']) dir.add(fwd);
  if (keys['KeyS']) dir.sub(fwd);
  if (keys['KeyD']) dir.add(right);
  if (keys['KeyA']) dir.sub(right);
  if (Math.hypot(touchInput.joyX, touchInput.joyY) > 0.15) {
    dir.addScaledVector(fwd, touchInput.joyY);
    dir.addScaledVector(right, touchInput.joyX);
  }
  if (dir.lengthSq() < 0.01) dir.copy(fwd);
  dir.normalize();
  state.dashDir.copy(dir);

  sound.playDashWhoosh();
  highlightSlot('C');
  showMoveBanner('太极游身步', '踏雪无痕瞬影闪避（接左键派生「瞬步拔剑 · 一闪」！）');
  spawnParticles(new THREE.Vector3(player.pos.x, player.pos.y + 0.9, player.pos.z), 0x8ef5ff, 14, 4.5);
  spawnBaguaWave(new THREE.Vector3(player.pos.x, player.pos.y + 0.06, player.pos.z), 0x7affdf, 1.5, true, 0.42);
}

// ===== 太极剑招式触发 =====
function triggerMove(moveKey, slotKey = null) {
  const def = TAIJI_MOVES[moveKey];
  if (!def) return;
  if (player.qi < def.qiCost) {
    showMoveBanner('内力不足', '略作调息，气归丹田');
    return;
  }
  player.qi = Math.max(0, player.qi - def.qiCost);

  state.activeMove = {
    def,
    elapsed: 0,
    waveSpawned: false,
    burstFired: 0,
    aoeTriggered: false,
    meleeHitSet: new Set(),
  };

  // 出招顺势小幅前踏身法（增加实战黏人与打击感）
  if (player.grounded && (moveKey.startsWith('combo') || moveKey === 'dashSlash')) {
    const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const lunge = moveKey === 'dashSlash' ? 11.5 : moveKey === 'combo4' ? 6.5 : 3.2;
    player.vel.x += fwd.x * lunge;
    player.vel.z += fwd.z * lunge;
  }

  swordTrail.setColor(def.trailColor);
  showMoveBanner(def.name, def.verse);
  if (slotKey) highlightSlot(slotKey);

  if (def.sound === 'ultimate') {
    castWanjianUltimate();
  } else if (def.sound === 'cloud') {
    sound.playTaijiCloud();
  } else {
    sound.playSwordWhoosh(def.sound);
  }
}

function triggerLightCombo() {
  // 游身步瞬闪后接左键 -> 立刻派生炫酷「瞬步拔剑 · 一闪」！
  if (state.dashSlashWindow > 0) {
    state.dashSlashWindow = 0;
    state.comboIndex = 2;
    state.comboResetTimer = 1.6;
    triggerMove('dashSlash', 'LMB');
    return;
  }
  const order = ['combo1', 'combo2', 'combo3', 'combo3b', 'combo4'];
  const key = order[state.comboIndex % order.length];
  state.comboIndex = (state.comboIndex + 1) % order.length;
  state.comboResetTimer = 1.65;
  triggerMove(key, 'LMB');
}

function triggerRightClickMove() {
  // 连击 2 段以上按右键 -> 派生炫酷「太极回风 · 八卦斩」！
  if (state.comboIndex >= 2 && state.comboResetTimer > 0) {
    state.comboIndex = 0;
    state.comboResetTimer = 0;
    triggerMove('taijiRing', 'RMB');
  } else {
    triggerMove('parry', 'RMB');
  }
}

function toggleThirdPerson(force = null) {
  state.thirdPerson = force !== null ? force : !state.thirdPerson;
  fpSwordRig.visible = !state.thirdPerson;
  tpAvatar.root.visible = state.thirdPerson;
  swordTrail.clear();
  camModeEl.textContent = state.thirdPerson ? '第三人称' : '第一人称';
}

function toggleAutoRoutine(force = null) {
  state.autoRoutine = force !== null ? force : !state.autoRoutine;
  modeStatusEl.textContent = state.autoRoutine ? '套路自动连舞' : '自由演练';
  highlightSlot(state.autoRoutine ? 'Q' : '');
  if (state.autoRoutine) {
    state.routineIdx = 0;
    state.routineGap = 0;
    showMoveBanner('太极剑套路 · 起势', '行云流水，连绵不断（按 Q 退出自动演练）');
  }
}

function toggleSniperMode(force = null) {
  state.sniperMode = force !== null ? force : !state.sniperMode;
  sniperPillEl.textContent = `火力 [T]：${state.sniperMode ? '高压全开' : '智能演武'}`;
  sniperPillEl.className = `hud-pill-btn ${state.sniperMode ? 'on' : 'off'}`;
  if (!state.sniperMode) {
    sniperAI.cooldown = 3.8;
    showMoveBanner('智能演武模式', '敌人正常游走切磋，可自由练习连招与弹刀');
  } else {
    sniperAI.cooldown = 0.8;
    showMoveBanner('高压实战 · 火力全开！', '全员提速压迫！善用游身步 [C]、云剑弹反与万剑归宗 [E]！');
  }
}

function updateAliveHud() {
  const total = map.targets.length;
  const alive = map.targets.filter((t) => t.alive).length;
  if (alive === 0) {
    aliveValEl.textContent = `0 / ${total}（已清场 · 按 R 重开）`;
    alivePillEl.classList.add('cleared');
  } else {
    aliveValEl.textContent = `${alive} / ${total}`;
    alivePillEl.classList.remove('cleared');
  }
  return alive;
}

function resetTargets() {
  map.targets.forEach((t) => {
    t.alive = true;
    t.respawnTimer = 0;
    t.fallAngle = 0;
    t.pivot.rotation.x = 0;
    t.root.position.set(t.baseX, t.baseY, t.baseZ);
    if (t.ai) {
      t.ai.knifeState = 'chase';
      t.ai.kbX = 0;
      t.ai.kbZ = 0;
      t.ai.jumpY = 0;
      t.ai.jumpVel = 0;
    }
  });
  sniperAI.charging = false;
  sniperLaser.visible = false;
  sniperAI.cooldown = 1.6;
  player.hp = 100;
  player.qi = 100;
  updateAliveHud();
  showMoveBanner('新回合开始', '全体 9 名 CS 战术对手已满员就位（每名仅一条命）');
}

// ===== 命中敌人逻辑（每名机器人仅一条命，阵亡后不再复活！） =====
function hitTarget(target, moveName, isHeadshot, hitPos, knockbackForce = 7.5) {
  if (!target.alive) return;
  target.alive = false;
  player.hits += 1;
  player.qi = Math.min(100, player.qi + 10);
  sound.playTargetHit(isHeadshot);
  spawnParticles(hitPos, isHeadshot ? 0xffdf7a : 0x9ef5ff, isHeadshot ? 20 : 14, 8.2);
  spawnSlashCross(hitPos, isHeadshot ? 0xffe27a : 0x98f7ff);
  registerComboHit();

  // 给倒地敌人施加真实击飞推力
  if (target.ai) {
    const pushDir = target.root.position.clone().sub(player.pos);
    pushDir.y = 0;
    if (pushDir.lengthSq() < 0.01) pushDir.set(0, 0, -1);
    pushDir.normalize();
    target.ai.kbX = pushDir.x * knockbackForce;
    target.ai.kbZ = pushDir.z * knockbackForce;
  }

  if (isHeadshot) {
    state.slowMoTimer = Math.max(state.slowMoTimer, 0.055);
  }
  addKillFeed('太极侠', moveName, isHeadshot ? `${target.name} (爆头!)` : target.name);

  // 检查是否已全歼清场
  const aliveLeft = updateAliveHud();
  if (aliveLeft === 0) {
    sniperAI.charging = false;
    sniperLaser.visible = false;
    sound.playUltimateCast();
    showMoveBanner('清场完胜 · 太极独尊！', `全部 ${map.targets.length} 名对手已阵亡 — 按 [R] 开启下一回合`);
    state.bannerTimer = 5.5;
    addKillFeed('回合胜利', '全歼敌军', '按 [R] 开启下一回合');
  }
}

// ===== 发射剑气波（支持单发、双弧交叉、穿透巨剑气） =====
function spawnSwordWave(def, yawOffset = 0) {
  const eyeY = player.pos.y + (player.crouching ? 1.04 : 1.54);
  const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(player.pitch, player.yaw + yawOffset, 0, 'YXZ')).normalize();
  const origin = new THREE.Vector3(player.pos.x, eyeY - 0.12, player.pos.z).addScaledVector(dir, 1.05);

  const mesh = createSwordWaveMesh(def.projShape, def.projColor);
  mesh.position.copy(origin);
  mesh.lookAt(origin.clone().add(dir));
  scene.add(mesh);

  swordWaves.push({
    mesh,
    pos: origin,
    dir,
    speed: def.projSpeed || 46,
    life: def.piercing ? 2.1 : 1.75,
    piercing: !!def.piercing,
    hitSet: new Set(),
    moveName: def.name,
    color: def.projColor,
    shape: def.projShape,
  });
}

// ===== CT 特警消音步枪曳光弹 =====
function fireRifleBullet(shooter, targetPos) {
  const muzzle = shooter.getMuzzleWorld(new THREE.Vector3());
  // 轻微真实散布，不至于枪枪锁死
  const spread = new THREE.Vector3((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.75);
  const dir = targetPos.clone().add(spread).sub(muzzle).normalize();

  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 1.35, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd27a })
  );
  core.rotation.x = Math.PI / 2;
  const glow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.02, 1.9, 6),
    new THREE.MeshBasicMaterial({ color: 0xff9234, transparent: true, opacity: 0.6 })
  );
  glow.rotation.x = Math.PI / 2;
  glow.position.z = -0.35;
  group.add(core, glow);
  group.position.copy(muzzle);
  group.lookAt(muzzle.clone().add(dir));
  scene.add(group);

  sound.playRifleShot();
  spawnParticles(muzzle, 0xffcc66, 4, 3.2);

  bullets.push({
    mesh: group,
    core,
    glow,
    pos: muzzle,
    dir,
    speed: 25,
    life: 2.8,
    deflected: false,
    isRifle: true,
    shooter,
  });
}

// ===== AWP 狙击弹生成 =====
function fireAwpBullet(shooter, targetPos) {
  const muzzle = shooter.getMuzzleWorld(new THREE.Vector3());
  const dir = targetPos.clone().sub(muzzle).normalize();

  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 2.2, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe484 })
  );
  core.rotation.x = Math.PI / 2;
  const glow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.03, 3.2, 8),
    new THREE.MeshBasicMaterial({ color: 0xff5a36, transparent: true, opacity: 0.65 })
  );
  glow.rotation.x = Math.PI / 2;
  glow.position.z = -0.6;
  group.add(core, glow);

  group.position.copy(muzzle);
  group.lookAt(muzzle.clone().add(dir));
  scene.add(group);

  sound.playAwpShot();
  spawnParticles(muzzle, 0xffaa44, 10, 4.5);

  bullets.push({
    mesh: group,
    core,
    glow,
    pos: muzzle,
    dir,
    speed: 31, // 既具狙击凌厉感，又留出人类太极弹反反应窗
    life: 3.5,
    deflected: false,
    shooter,
  });
}

// ===== CS 1.6 风格斜坡与 AABB 碰撞求解 =====
function getRampSurfaceY(x, z) {
  let maxY = -Infinity;
  for (const r of map.ramps) {
    if (x >= r.minX - player.radius * 0.5 && x <= r.maxX + player.radius * 0.5 && z >= r.minZ && z <= r.maxZ) {
      const t = (z - r.minZ) / (r.maxZ - r.minZ);
      const y = r.yStart + (r.yEnd - r.yStart) * t;
      if (y > maxY) maxY = y;
    }
  }
  return maxY;
}

function pointHitsSolid(p, radius = 0.08) {
  if (p.y < 0 || p.x < MAP_BOUNDS.minX || p.x > MAP_BOUNDS.maxX || p.z < MAP_BOUNDS.minZ || p.z > MAP_BOUNDS.maxZ) {
    return true;
  }
  for (const b of map.colliders) {
    if (
      p.x + radius > b.minX &&
      p.x - radius < b.maxX &&
      p.y + radius > b.minY &&
      p.y - radius < b.maxY &&
      p.z + radius > b.minZ &&
      p.z - radius < b.maxZ
    ) {
      return true;
    }
  }
  return false;
}

function updatePlayerPhysics(dt) {
  const crouchWanted = !!keys['ControlLeft'] || !!keys['ControlRight'] || touchInput.crouchToggle;
  const walking = !!keys['ShiftLeft'] || !!keys['ShiftRight'];
  player.crouching = crouchWanted;
  const height = player.crouching ? player.crouchHeight : player.standHeight;

  // 键盘方向键视角微调（兼容未启用 Pointer Lock 场景）
  const turnSpeed = 2.1;
  if (keys['ArrowLeft']) player.yaw += turnSpeed * dt;
  if (keys['ArrowRight']) player.yaw -= turnSpeed * dt;
  if (keys['ArrowUp']) player.pitch = Math.min(1.25, player.pitch + turnSpeed * 0.7 * dt);
  if (keys['ArrowDown']) player.pitch = Math.max(-1.25, player.pitch - turnSpeed * 0.7 * dt);

  // 输入方向（融合 WASD 与 H5 虚拟摇杆 360° 无级输入）
  const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const wishDir = new THREE.Vector3();
  if (keys['KeyW']) wishDir.add(forward);
  if (keys['KeyS']) wishDir.sub(forward);
  if (keys['KeyD']) wishDir.add(right);
  if (keys['KeyA']) wishDir.sub(right);
  const joyMag = Math.hypot(touchInput.joyX, touchInput.joyY);
  if (joyMag > 0.08) {
    wishDir.addScaledVector(forward, touchInput.joyY);
    wishDir.addScaledVector(right, touchInput.joyX);
  }
  const wishScale = wishDir.lengthSq() > 0 ? Math.min(1, joyMag > 0.08 ? joyMag : 1) : 0;
  if (wishDir.lengthSq() > 0) wishDir.normalize();

  // CS 1.6 风格速度：持刀/太极剑满速 7.8 m/s，静步 3.9，蹲行 3.1
  const maxSpeed = (player.crouching ? 3.1 : walking ? 3.9 : 7.8) * (wishScale > 0 ? Math.max(0.35, wishScale) : 1);

  if (player.grounded) {
    // 地面阻尼与响应加速
    const friction = 11.5;
    player.vel.x -= player.vel.x * Math.min(1, friction * dt);
    player.vel.z -= player.vel.z * Math.min(1, friction * dt);

    const accel = 42.0;
    player.vel.x += wishDir.x * accel * dt;
    player.vel.z += wishDir.z * accel * dt;

    const hSpeed = Math.hypot(player.vel.x, player.vel.z);
    if (hSpeed > maxSpeed) {
      player.vel.x = (player.vel.x / hSpeed) * maxSpeed;
      player.vel.z = (player.vel.z / hSpeed) * maxSpeed;
    }

    // 跳跃（支持 CS 经典蹲跳稍高一点，兼容 H5 触控跳跃按钮！）
    if (keys['Space'] || touchInput.jumpQueued) {
      player.vel.y = player.crouching ? 8.15 : 7.65;
      player.grounded = false;
      touchInput.jumpQueued = false;
    }
  } else {
    touchInput.jumpQueued = false;
    // CS 风格空中微调 (air strafe)
    const airAccel = 14.0;
    player.vel.x += wishDir.x * airAccel * dt;
    player.vel.z += wishDir.z * airAccel * dt;
    const hSpeed = Math.hypot(player.vel.x, player.vel.z);
    if (hSpeed > maxSpeed * 1.15) {
      player.vel.x = (player.vel.x / hSpeed) * maxSpeed * 1.15;
      player.vel.z = (player.vel.z / hSpeed) * maxSpeed * 1.15;
    }
  }

  // 游身步瞬影滑步推力覆盖
  if (state.dashTimer > 0) {
    state.dashTimer -= dt;
    player.vel.x = state.dashDir.x * 19.5;
    player.vel.z = state.dashDir.z * 19.5;
    if (Math.random() < 0.65) {
      spawnParticles(new THREE.Vector3(player.pos.x, player.pos.y + 0.95, player.pos.z), 0x8ef5ff, 2, 2.2);
    }
  }
  if (state.dashCooldown > 0) state.dashCooldown -= dt;
  if (state.dashSlashWindow > 0) state.dashSlashWindow -= dt;

  // 重力
  player.vel.y -= 18.6 * dt;

  // 水平轴分离移动 + Step-Up 台阶自动迈步
  const stepMax = 0.58;
  const r = player.radius;

  function resolveAxis(axis, delta) {
    player.pos[axis] += delta;
    for (const b of map.colliders) {
      if (
        player.pos.x + r > b.minX &&
        player.pos.x - r < b.maxX &&
        player.pos.z + r > b.minZ &&
        player.pos.z - r < b.maxZ &&
        player.pos.y < b.maxY - 0.04 &&
        player.pos.y + height > b.minY + 0.04
      ) {
        // 如果方块顶面在可迈步高度内，自动踏上
        if (b.maxY - player.pos.y <= stepMax && player.vel.y <= 0.5) {
          player.pos.y = b.maxY;
          player.surface = b.surface;
          continue;
        }
        if (delta > 0) {
          player.pos[axis] = (axis === 'x' ? b.minX : b.minZ) - r;
        } else if (delta < 0) {
          player.pos[axis] = (axis === 'x' ? b.maxX : b.maxZ) + r;
        }
        player.vel[axis] = 0;
      }
    }
  }

  resolveAxis('x', player.vel.x * dt);
  resolveAxis('z', player.vel.z * dt);

  // 地图外边界夹紧
  player.pos.x = Math.max(MAP_BOUNDS.minX + r, Math.min(MAP_BOUNDS.maxX - r, player.pos.x));
  player.pos.z = Math.max(MAP_BOUNDS.minZ + r, Math.min(MAP_BOUNDS.maxZ - r, player.pos.z));

  // 垂直移动与地面/箱顶/斜坡承托
  const prevY = player.pos.y;
  player.pos.y += player.vel.y * dt;

  let supportY = 0;
  let supportSurface = 'sand';

  // 检查斜坡支撑
  const rampY = getRampSurfaceY(player.pos.x, player.pos.z);
  if (rampY > supportY && prevY >= rampY - 0.65) {
    supportY = rampY;
    supportSurface = 'stone';
  }

  // 检查方块顶面/顶碰
  for (const b of map.colliders) {
    if (
      player.pos.x + r > b.minX + 0.02 &&
      player.pos.x - r < b.maxX - 0.02 &&
      player.pos.z + r > b.minZ + 0.02 &&
      player.pos.z - r < b.maxZ - 0.02
    ) {
      // 落到箱顶 / 高台顶
      if (prevY >= b.maxY - 0.14 && b.maxY > supportY) {
        supportY = b.maxY;
        supportSurface = b.surface;
      }
      // 向上顶头
      if (player.vel.y > 0 && prevY + height <= b.minY + 0.1 && player.pos.y + height > b.minY) {
        player.pos.y = b.minY - height;
        player.vel.y = 0;
      }
    }
  }

  if (player.pos.y <= supportY + (player.grounded && player.vel.y <= 0 ? 0.25 : 0)) {
    if (player.pos.y <= supportY + 0.25 && player.vel.y <= 0) {
      player.pos.y = supportY;
      player.vel.y = 0;
      player.grounded = true;
      player.surface = supportSurface;
    }
  } else {
    player.grounded = false;
  }

  // CS 脚步声 & 视角走路摆动
  const speed = Math.hypot(player.vel.x, player.vel.z);
  if (player.grounded && speed > 0.6) {
    player.bobTime += dt * speed * 1.45;
    player.stepDist += speed * dt;
    if (player.stepDist > 2.35 && !walking && !player.crouching) {
      player.stepDist = 0;
      sound.playStep(player.surface);
    }
  }
}

// ===== 更新相机（支持第一/第三人称与防穿墙） =====
function updateCamera(dt) {
  const eyeH = player.crouching ? 1.04 : 1.56;
  const bob = player.grounded ? Math.sin(player.bobTime) * 0.032 : 0;
  const eyePos = new THREE.Vector3(player.pos.x, player.pos.y + eyeH + bob, player.pos.z);

  if (state.screenShake > 0) {
    state.screenShake = Math.max(0, state.screenShake - dt * 3.8);
    eyePos.x += (Math.random() - 0.5) * 0.08 * state.screenShake;
    eyePos.y += (Math.random() - 0.5) * 0.08 * state.screenShake;
  }

  if (!state.thirdPerson) {
    camera.position.copy(eyePos);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
    camera.rotation.z = 0;
  } else {
    // 第三人称越肩/演武机位（略微拉高视点，让全身从玉冠到千层布鞋完整呈现在招式栏上方）
    const camDir = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(player.pitch * 0.72 - 0.16, player.yaw, 0, 'YXZ'));
    const pivot = new THREE.Vector3(player.pos.x, player.pos.y + 1.38, player.pos.z);
    let dist = 4.05;
    // 防穿墙射线步进检测
    const probe = new THREE.Vector3();
    for (let d = 0.6; d <= dist; d += 0.25) {
      probe.copy(pivot).addScaledVector(camDir, d);
      if (pointHitsSolid(probe, 0.28)) {
        dist = Math.max(1.2, d - 0.35);
        break;
      }
    }
    camera.position.copy(pivot).addScaledVector(camDir, dist);
    const lookTarget = new THREE.Vector3(player.pos.x, player.pos.y + 0.92, player.pos.z).add(
      new THREE.Vector3(-Math.sin(player.yaw), -Math.sin(player.pitch) * 0.55, -Math.cos(player.yaw)).multiplyScalar(2.6)
    );
    camera.lookAt(lookTarget);
  }
}

// ===== 更新太极剑动作、剑气、近战判定与第三人称武者 =====
const _tipWorld = new THREE.Vector3();
const _midWorld = new THREE.Vector3();

function isInParryWindow() {
  if (!state.activeMove) return false;
  const { def, elapsed } = state.activeMove;
  const norm = elapsed / def.duration;
  return norm >= def.parryWindow[0] && norm <= def.parryWindow[1];
}

function updateTaijiCombat(dt, rawTime) {
  // 内力与气血自然调息回复
  player.qi = Math.min(100, player.qi + 11.5 * dt);
  if (player.hp < 100) {
    player.hp = Math.min(100, player.hp + 2.5 * dt);
  }

  if (state.comboResetTimer > 0) {
    state.comboResetTimer -= dt;
    if (state.comboResetTimer <= 0) state.comboIndex = 0;
  }
  if (state.hitComboTimer > 0) {
    state.hitComboTimer -= dt;
    if (state.hitComboTimer <= 0) {
      state.hitCombo = 0;
      comboHudEl.classList.remove('show');
    }
  }

  // 自动套路连舞模式 (Q)
  if (state.autoRoutine && !state.activeMove) {
    state.routineGap -= dt;
    if (state.routineGap <= 0) {
      const nextKey = ROUTINE_SEQUENCE[state.routineIdx % ROUTINE_SEQUENCE.length];
      state.routineIdx += 1;
      player.qi = Math.max(player.qi, 40); // 套路连舞保持气息充沛
      triggerMove(nextKey, 'Q');
      state.routineGap = 0.22;
    }
  }

  // 默认持剑待机姿势（略微抬升，让精细五指握柄、八角剑首红穗与鎏金护腕完整呈现在右下 HUD 上方）
  const idleSway = Math.sin(rawTime * 1.9) * 0.016;
  const moveSway = player.grounded ? Math.sin(player.bobTime * 0.5) * 0.022 : 0;
  let pos = [0.27 + moveSway, -0.175 + idleSway, -0.55];
  let rot = [-0.46 + idleSway * 1.4, 0.24, -0.22];
  let bodyYaw = 0;
  let trailActive = false;

  if (state.activeMove) {
    const m = state.activeMove;
    m.elapsed += dt;
    const t = Math.min(1, m.elapsed / m.def.duration);
    const p = m.def.pose(t);
    pos = p.pos;
    rot = p.rot;
    bodyYaw = p.bodyYaw || 0;
    trailActive = t > 0.05 && t < 0.92;

    // 剑气发射时间点（支持三连星刺连发 & 双弧交叉齐射！）
    if (m.def.projectile) {
      if (m.def.id === 'combo3b') {
        const thresholds = [0.16, 0.44, 0.72];
        while (m.burstFired < thresholds.length && t >= thresholds[m.burstFired]) {
          const offset = (m.burstFired - 1) * 0.04;
          spawnSwordWave(m.def, offset);
          sound.playSwordWhoosh('sharp');
          m.burstFired += 1;
        }
      } else if (!m.waveSpawned && t >= (m.def.id === 'dashSlash' ? 0.14 : 0.3)) {
        m.waveSpawned = true;
        if (m.def.projCount === 2) {
          spawnSwordWave(m.def, -0.055);
          spawnSwordWave(m.def, 0.055);
        } else {
          spawnSwordWave(m.def, 0);
        }
      }
    }

    // 太极回风·八卦斩：周身 360° 爆发巨型八卦剑环震退斩杀周围敌人！
    if (m.def.aoeRadius && !m.aoeTriggered && t >= 0.25) {
      m.aoeTriggered = true;
      spawnBaguaWave(new THREE.Vector3(player.pos.x, player.pos.y + 0.12, player.pos.z), 0xffe07d, 3.6, true, 0.75);
      spawnBaguaWave(new THREE.Vector3(player.pos.x, player.pos.y + 1.15, player.pos.z), 0x8ef5ff, 3.0, true, 0.55);
      state.screenShake = 0.65;
      for (const target of map.targets) {
        if (!target.alive || m.meleeHitSet.has(target)) continue;
        const center = target.getWorldCenter();
        if (center.distanceTo(player.pos) <= m.def.aoeRadius) {
          m.meleeHitSet.add(target);
          hitTarget(target, m.def.name, false, center, 13.5);
        }
      }
    }

    // 近战剑招命中敌人判定
    if (m.def.reach > 0 && t >= 0.16 && t <= 0.78) {
      const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
      const eye = new THREE.Vector3(player.pos.x, player.pos.y + 1.35, player.pos.z);
      for (const target of map.targets) {
        if (!target.alive || m.meleeHitSet.has(target)) continue;
        const center = target.getWorldCenter();
        const toT = center.clone().sub(eye);
        const dist = toT.length();
        if (dist <= m.def.reach) {
          toT.y = 0;
          if (toT.lengthSq() < 0.01 || fwd.dot(toT.normalize()) > 0.22) {
            m.meleeHitSet.add(target);
            const kb = m.def.id === 'combo4' || m.def.id === 'dashSlash' ? 12.0 : 7.5;
            hitTarget(target, m.def.name, false, center, kb);
          }
        }
      }
    }

    if (m.elapsed >= m.def.duration) {
      state.activeMove = null;
      if (!state.autoRoutine) highlightSlot('');
    }
  }

  // 应用第一人称剑位姿（挽剑花时仅剑身绕腕旋转、手臂保持自然微摆，避免断袖穿帮）
  if (state.activeMove && state.activeMove.def.id === 'flourish') {
    const t = Math.min(1, state.activeMove.elapsed / state.activeMove.def.duration);
    fpSwordRig.position.set(0.28 + Math.sin(t * Math.PI * 2) * 0.08, -0.2 + Math.sin(t * Math.PI) * 0.08, -0.6);
    fpSwordRig.rotation.set(-0.55 + Math.sin(t * Math.PI * 2) * 0.14, 0.2, -0.22);
    fpSword.root.rotation.set(Math.sin(t * Math.PI * 4) * 0.35, 0, t * Math.PI * 4);
  } else {
    fpSwordRig.position.set(pos[0], pos[1], pos[2]);
    fpSwordRig.rotation.set(rot[0], rot[1], rot[2]);
    fpSword.root.rotation.set(0, 0, 0);
  }

  // 剑穗柔和物理摆动
  const swingStrength = state.activeMove ? 0.55 : 0.14;
  fpSword.tasselPivot.rotation.x = Math.sin(rawTime * 7.5) * swingStrength + 0.25;
  fpSword.tasselPivot.rotation.z = Math.cos(rawTime * 6.2) * swingStrength;

  // 更新第三人称精细太极宗师全身骨骼身法
  const hSpeed = Math.hypot(player.vel.x, player.vel.z);
  tpAvatar.root.position.copy(player.pos);
  tpAvatar.root.rotation.y = player.yaw;
  updateTaijiMasterAnimation(tpAvatar, {
    dt,
    rawTime,
    hSpeed,
    bobTime: player.bobTime,
    grounded: player.grounded,
    crouching: player.crouching,
    activeMove: state.activeMove,
    swordRot: rot,
    bodyYaw,
  });

  // 更新太极云剑化劲护盾（右键化劲或处于化劲窗口）
  const parryActive = isInParryWindow() && state.activeMove?.def.isParry;
  parryRingEl.classList.toggle('active', !!parryActive);
  if (parryActive) {
    const dir = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    parryShield.visible = true;
    parryShield.position.set(player.pos.x, player.pos.y + 1.32, player.pos.z).addScaledVector(dir, 1.25);
    parryShield.rotation.set(0, player.yaw, rawTime * 4.5);
  } else {
    parryShield.visible = false;
  }

  // 更新动态准星张合（CS 1.6 动态准星反馈）
  const gap = state.activeMove ? 12 : Math.min(14, 5 + hSpeed * 0.85);
  crosshairEl.style.setProperty('--gap', `${gap.toFixed(1)}px`);

  // 更新世界空间剑气拖尾（第一人称取 fpSword，第三人称取 tpAvatar.sword）
  camera.updateMatrixWorld();
  tpAvatar.root.updateMatrixWorld(true);
  const activeSword = state.thirdPerson ? tpAvatar.sword : fpSword;
  activeSword.tipNode.getWorldPosition(_tipWorld);
  activeSword.midNode.getWorldPosition(_midWorld);
  swordTrail.push(_tipWorld, _midWorld, trailActive);
}

// ===== 更新标靶动画、剑气波、AWP 狙击靶场与弹反 =====
function updateTargetsAndProjectiles(dt, rawTime) {
  // 1. CS 1.6 战术敌人全面智能 AI（每名敌人仅一条命，阵亡后保持倒地不再自动复活）
  const playerAimPos = new THREE.Vector3(player.pos.x, player.pos.y + (player.crouching ? 0.9 : 1.32), player.pos.z);
  for (const t of map.targets) {
    const isChargingSniper = sniperAI.charging && sniperAI.shooter === t;
    updateCsEnemyAnimation(t, {
      dt,
      rawTime,
      playerPos: player.pos,
      isChargingSniper,
      highIntensity: state.sniperMode,
      incomingWaves: swordWaves,
      onRifleShoot: (enemy) => {
        fireRifleBullet(enemy, playerAimPos);
      },
      onKnifeStrike: (enemy, dist) => {
        if (dist > 3.55) return;
        // 若玩家正在游身步瞬闪 -> 踏雪无痕完美闪避！
        if (state.dashTimer > 0) {
          showMoveBanner('踏雪无痕 · 瞬闪！', '完美躲过教官劈刺，接左键一闪反击！');
          registerComboHit('瞬闪成功！按左键反杀！');
          return;
        }
        // 若玩家处于太极剑弹反/化劲窗口 -> 金铁弹刀震入大破防硬直！
        if (isInParryWindow()) {
          sound.playBladeClash();
          triggerParryFlash();
          state.slowMoTimer = 0.095;
          state.screenShake = 0.65;
          player.parries += 1;
          player.qi = Math.min(100, player.qi + 22);
          if (enemy.ai) {
            enemy.ai.knifeState = 'stagger';
            enemy.ai.knifeTimer = 1.9;
          }
          const clashPos = enemy.getWorldCenter().lerp(playerAimPos, 0.45);
          spawnParticles(clashPos, 0xffe27a, 22, 8.5);
          spawnSlashCross(clashPos, 0xffe27a);
          showMoveBanner('金铁弹刀 · 破防！', `震退${enemy.name}，趁其破防一剑斩之！`);
          registerComboHit('弹刀破防！');
          addKillFeed('太极侠', '太极弹刀', `${enemy.name} (破防!)`);
        } else {
          player.hp = Math.max(10, player.hp - 10);
          state.screenShake = 0.5;
          sound.playSwordWhoosh('sharp');
          spawnParticles(playerAimPos, 0xff5a36, 10, 4.5);
          addKillFeed(enemy.name, 'M9 战术匕首', '太极侠 (-10气血)');
        }
      },
    });
  }

  // 2. 更新玩家发射的剑气波（支持青龙破军/瞬步一闪穿透多名敌人！）
  for (let i = swordWaves.length - 1; i >= 0; i--) {
    const w = swordWaves[i];
    w.life -= dt;
    w.pos.addScaledVector(w.dir, w.speed * dt);
    w.mesh.position.copy(w.pos);
    if (w.shape === 'ring' || w.shape === 'dragon') {
      w.mesh.rotation.z += dt * 12;
    }
    w.mesh.scale.addScalar(dt * 0.42);

    let stopped = false;
    for (const target of map.targets) {
      if (!target.alive || w.hitSet.has(target)) continue;
      const head = target.getHeadCenter();
      const body = target.getWorldCenter();
      const hitRadius = w.piercing ? 1.48 : 1.15;
      if (w.pos.distanceTo(head) < 0.78) {
        w.hitSet.add(target);
        hitTarget(target, w.moveName, true, head, w.piercing ? 13 : 8);
        if (!w.piercing) { stopped = true; break; }
      } else if (w.pos.distanceTo(body) < hitRadius) {
        w.hitSet.add(target);
        hitTarget(target, w.moveName, false, body, w.piercing ? 12 : 7.5);
        if (!w.piercing) { stopped = true; break; }
      }
    }

    if (stopped || w.life <= 0 || pointHitsSolid(w.pos, 0.12)) {
      if (!stopped && w.life > 0) {
        spawnParticles(w.pos, w.color, 6, 3.2);
      }
      scene.remove(w.mesh);
      swordWaves.splice(i, 1);
    }
  }

  // 2.5 更新万剑归宗自动追踪青金飞剑！
  for (let i = spiritSwords.length - 1; i >= 0; i--) {
    const s = spiritSwords[i];
    if (s.delay > 0) {
      s.delay -= dt;
      s.mesh.rotation.z += dt * 8;
      if (s.delay <= 0) {
        sound.playSwordWhoosh('sharp');
      }
      continue;
    }
    s.life -= dt;
    // 自动重新索敌（如果原目标已倒，飞剑智能改道追杀下一个活着的敌人！）
    if (!s.target || !s.target.alive) {
      const candidates = map.targets.filter((t) => t.alive);
      if (candidates.length > 0) {
        candidates.sort((a, b) => a.getWorldCenter().distanceTo(s.pos) - b.getWorldCenter().distanceTo(s.pos));
        s.target = candidates[0];
      }
    }
    if (s.target && s.target.alive) {
      const desired = s.target.getHeadCenter().sub(s.pos).normalize();
      s.dir.lerp(desired, Math.min(1, dt * 8.5)).normalize();
    }
    s.pos.addScaledVector(s.dir, s.speed * dt);
    s.mesh.position.copy(s.pos);
    s.mesh.lookAt(s.pos.clone().add(s.dir));

    let hit = false;
    for (const target of map.targets) {
      if (!target.alive) continue;
      if (s.pos.distanceTo(target.getHeadCenter()) < 1.05 || s.pos.distanceTo(target.getWorldCenter()) < 1.25) {
        hitTarget(target, '万剑归宗 · 灵剑', true, target.getHeadCenter(), 14);
        hit = true;
        break;
      }
    }
    if (hit || s.life <= 0 || pointHitsSolid(s.pos, 0.1)) {
      spawnParticles(s.pos, 0x98f7ff, 8, 5.0);
      scene.remove(s.mesh);
      spiritSwords.splice(i, 1);
    }
  }

  // 2.8 更新八卦震荡光阵 & 十字剑痕闪光
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.life -= dt;
    const prog = 1 - Math.max(0, sw.life / sw.maxLife);
    sw.mesh.scale.setScalar(1 + prog * sw.grow);
    if (sw.spin) sw.mesh.rotation.z += dt * sw.spin;
    if (sw.isCross) sw.mesh.lookAt(camera.position);
    sw.mesh.traverse((ch) => {
      if (ch.material) ch.material.opacity = Math.max(0, (1 - prog) * 0.9);
    });
    if (sw.life <= 0) {
      scene.remove(sw.mesh);
      shockwaves.splice(i, 1);
    }
  }

  // 3. AWP 狙击手闪身 Peek 激光锁定 AI（智能演武模式温和试探，T 键高压实战高频交叉狙击！）
  if (!sniperAI.charging) {
    sniperAI.cooldown -= dt;
    if (sniperAI.cooldown <= 0) {
      const aliveSnipers = map.sniperPoints.filter((s) => s.alive);
      if (aliveSnipers.length > 0) {
        sniperAI.shooter = aliveSnipers[Math.floor(Math.random() * aliveSnipers.length)];
        sniperAI.charging = true;
        sniperAI.chargeTime = 0;
        sniperAI.chargeDuration = state.sniperMode ? 0.95 : 1.3;
      } else {
        sniperAI.cooldown = 1.2;
      }
    }
  } else {
    if (!sniperAI.shooter || !sniperAI.shooter.alive) {
      sniperAI.charging = false;
      sniperLaser.visible = false;
      sniperAI.cooldown = state.sniperMode ? 1.1 : 3.2;
    } else {
      sniperAI.chargeTime += dt;
      const muzzle = sniperAI.shooter.getMuzzleWorld(new THREE.Vector3());
      sniperAI.aimPoint.set(player.pos.x, player.pos.y + (player.crouching ? 0.9 : 1.35), player.pos.z);

      sniperLaser.visible = true;
      const posAttr = sniperLaser.geometry.attributes.position;
      posAttr.setXYZ(0, muzzle.x, muzzle.y, muzzle.z);
      posAttr.setXYZ(1, sniperAI.aimPoint.x, sniperAI.aimPoint.y, sniperAI.aimPoint.z);
      posAttr.needsUpdate = true;

      const urgency = sniperAI.chargeTime / sniperAI.chargeDuration;
      sniperLaserMat.opacity = urgency > 0.72 ? (Math.sin(rawTime * 45) > 0 ? 1 : 0.2) : 0.72;

      if (sniperAI.chargeTime >= sniperAI.chargeDuration) {
        fireAwpBullet(sniperAI.shooter, sniperAI.aimPoint);
        // 开完一枪后狙击手立刻下蹲换位（地道 CS 老狙习惯！）
        if (sniperAI.shooter.ai) {
          sniperAI.shooter.ai.crouchTarget = 0.9;
          sniperAI.shooter.ai.strafeTimer = 1.4;
        }
        sniperAI.charging = false;
        sniperLaser.visible = false;
        sniperAI.cooldown = state.sniperMode ? 1.5 + Math.random() * 0.9 : 4.2 + Math.random() * 2.0;
      }
    }
  }

  // 4. 更新 AWP 狙击弹道 & 太极剑「四两拨千斤」完美弹反判定！
  const playerCenter = new THREE.Vector3(player.pos.x, player.pos.y + 1.25, player.pos.z);
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.life -= dt;
    b.pos.addScaledVector(b.dir, b.speed * dt);
    b.mesh.position.copy(b.pos);

    if (!b.deflected) {
      const distToPlayer = b.pos.distanceTo(playerCenter);

      // 检测太极弹反窗口！（云剑化劲半径更大，其他挥剑也有精准拨挡窗口）
      const parryRadius = state.activeMove?.def.isParry ? 3.2 : 2.35;
      if (distToPlayer < parryRadius && isInParryWindow()) {
        b.deflected = true;
        b.speed = 78;
        b.life = 2.4;
        // 原路精准反弹回原狙击靶爆头位置
        const backTarget = b.shooter && b.shooter.alive
          ? b.shooter.getHeadCenter()
          : playerCenter.clone().addScaledVector(b.dir, -40);
        b.dir.copy(backTarget).sub(b.pos).normalize();
        b.mesh.lookAt(b.pos.clone().add(b.dir));
        b.core.material.color.setHex(0x98f7ff);
        b.glow.material.color.setHex(0xffdf7a);

        player.parries += 1;
        player.qi = Math.min(100, player.qi + 25);
        state.slowMoTimer = 0.11;
        state.screenShake = 0.85;
        sound.playParryDeflect();
        triggerParryFlash();
        spawnParticles(b.pos, 0xffe27a, 24, 9.0);
        showMoveBanner('四两拨千斤！', '太极化劲原路弹反 AWP 狙击弹');
        continue;
      }

      // 游身步瞬影闪避无敌窗口：直接化影躲过子弹！
      if (distToPlayer < 1.15 && state.dashTimer > 0) {
        continue;
      }

      // 未能弹反被击中
      if (distToPlayer < 0.72) {
        const dmg = b.isRifle ? 7 : 15;
        player.hp = Math.max(10, player.hp - dmg);
        state.screenShake = b.isRifle ? 0.32 : 0.65;
        spawnParticles(b.pos, 0xff5a36, b.isRifle ? 7 : 12, 5.5);
        addKillFeed(b.shooter ? b.shooter.name : '敌方火力', b.isRifle ? 'M4A1-S' : 'AWP', `太极侠 (-${dmg}气血)`);
        scene.remove(b.mesh);
        bullets.splice(i, 1);
        continue;
      }
    } else {
      // 已弹反的太极灵弹：击碎沿途或原狙击标靶！
      let hit = false;
      for (const target of map.targets) {
        if (!target.alive) continue;
        if (b.pos.distanceTo(target.getHeadCenter()) < 1.35 || b.pos.distanceTo(target.getWorldCenter()) < 1.55) {
          hitTarget(target, '四两拨千斤 · 弹反AWP', true, target.getHeadCenter());
          hit = true;
          break;
        }
      }
      if (hit) {
        scene.remove(b.mesh);
        bullets.splice(i, 1);
        continue;
      }
    }

    if (b.life <= 0 || pointHitsSolid(b.pos, 0.08)) {
      spawnParticles(b.pos, b.deflected ? 0x98f7ff : 0xffaa44, 7, 4.0);
      scene.remove(b.mesh);
      bullets.splice(i, 1);
    }
  }

  // 5. 更新粒子
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.vel.y -= 14 * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.rotation.x += dt * 7;
    p.mesh.rotation.y += dt * 5;
    const s = Math.max(0.01, p.life / p.maxLife);
    p.mesh.scale.setScalar(s);
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }
}

// ===== 绘制 CS 1.6 经典左上角雷达 =====
function drawRadar() {
  const w = radarCanvas.width;
  const h = radarCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const scale = 1.95; // 世界米 -> 雷达像素

  radarCtx.clearRect(0, 0, w, h);

  // 雷达网格圆环与十字线
  radarCtx.strokeStyle = 'rgba(130, 215, 130, 0.2)';
  radarCtx.lineWidth = 1;
  [26, 52, 76].forEach((rad) => {
    radarCtx.beginPath();
    radarCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    radarCtx.stroke();
  });
  radarCtx.beginPath();
  radarCtx.moveTo(cx, 6);
  radarCtx.lineTo(cx, h - 6);
  radarCtx.moveTo(6, cy);
  radarCtx.lineTo(w - 6, cy);
  radarCtx.stroke();

  // 旋转坐标系使玩家前方始终指向上方（地道 CS 雷达体验）
  radarCtx.save();
  radarCtx.translate(cx, cy);
  radarCtx.rotate(player.yaw);

  // 场地外框
  radarCtx.strokeStyle = 'rgba(218, 198, 138, 0.45)';
  radarCtx.lineWidth = 1.5;
  radarCtx.strokeRect(
    (-19 - player.pos.x) * scale,
    (-42 - player.pos.z) * scale,
    38 * scale,
    84 * scale
  );

  // 中央太极阵圆圈标记
  radarCtx.beginPath();
  radarCtx.arc((0 - player.pos.x) * scale, (0 - player.pos.z) * scale, 5.8 * scale, 0, Math.PI * 2);
  radarCtx.strokeStyle = 'rgba(255, 224, 130, 0.5)';
  radarCtx.stroke();

  // 地图高台与木箱轮廓
  for (const s of map.radarShapes) {
    radarCtx.fillStyle = s.color;
    radarCtx.fillRect(
      (s.x - s.w / 2 - player.pos.x) * scale,
      (s.z - s.d / 2 - player.pos.z) * scale,
      s.w * scale,
      s.d * scale
    );
  }

  // 存活标靶红点 / 橙点
  for (const t of map.targets) {
    if (!t.alive) continue;
    const rx = (t.root.position.x - player.pos.x) * scale;
    const rz = (t.root.position.z - player.pos.z) * scale;
    radarCtx.fillStyle = t.isSniper ? '#ff4d4d' : '#f6b93b';
    radarCtx.beginPath();
    radarCtx.arc(rx, rz, t.isSniper ? 3.5 : 2.6, 0, Math.PI * 2);
    radarCtx.fill();
  }

  // 飞行中的 AWP 子弹闪点
  for (const b of bullets) {
    const bx = (b.pos.x - player.pos.x) * scale;
    const bz = (b.pos.z - player.pos.z) * scale;
    radarCtx.fillStyle = b.deflected ? '#8ef5ff' : '#ffffff';
    radarCtx.beginPath();
    radarCtx.arc(bx, bz, 3.0, 0, Math.PI * 2);
    radarCtx.fill();
  }

  radarCtx.restore();

  // 雷达中心：玩家视锥 & 绿点
  radarCtx.fillStyle = 'rgba(110, 255, 130, 0.2)';
  radarCtx.beginPath();
  radarCtx.moveTo(cx, cy);
  radarCtx.arc(cx, cy, 24, -Math.PI * 0.72, -Math.PI * 0.28);
  radarCtx.closePath();
  radarCtx.fill();

  radarCtx.fillStyle = '#7dff8b';
  radarCtx.beginPath();
  radarCtx.arc(cx, cy, 3.6, 0, Math.PI * 2);
  radarCtx.fill();
}

// ===== 输入事件绑定（PC 键鼠 + H5 多点触控） =====
applyViewportLayout();

function requestLock() {
  sound.ensureContext();
  if (state.touchMode) return; // H5 移动端不请求 Pointer Lock，直接走多指摇杆+划屏
  if (canvas.requestPointerLock) {
    try {
      const res = canvas.requestPointerLock();
      if (res && typeof res.catch === 'function') {
        res.catch(() => {});
      }
    } catch {
      // 某些嵌套容器不支持 Pointer Lock，退化为方向键/点击操控
    }
  }
}

function resetTouchControlsState() {
  touchInput.joyX = 0;
  touchInput.joyY = 0;
  touchInput.joyPointerId = null;
  touchInput.lookPointerId = null;
  touchInput.jumpQueued = false;
  if (joystickKnobEl) {
    joystickKnobEl.style.transform = 'translate(-50%, -50%)';
  }
}

btnPlay.addEventListener('click', () => {
  overlay.classList.add('hidden');
  fpSwordRig.visible = !state.thirdPerson;
  tpAvatar.root.visible = state.thirdPerson;
  toggleAutoRoutine(false);
  requestLock();
});

btnDemo.addEventListener('click', () => {
  overlay.classList.add('hidden');
  // 站到场地正中央太极八卦阵上，切第三人称演练太极剑！
  player.pos.set(0, 0, 0);
  player.vel.set(0, 0, 0);
  player.yaw = 0.45;
  player.pitch = -0.18;
  toggleThirdPerson(true);
  toggleAutoRoutine(true);
  requestLock();
});

btnToggleTouch.addEventListener('click', () => {
  if (touchModeOverride === null) touchModeOverride = !state.touchMode;
  else if (touchModeOverride === true) touchModeOverride = false;
  else touchModeOverride = null;
  applyViewportLayout();
});

// 顶部状态栏可点击（PC / H5 均支持一键点选）
modePillEl.addEventListener('click', (e) => {
  e.stopPropagation();
  sound.ensureContext();
  toggleAutoRoutine();
});
sniperPillEl.addEventListener('click', (e) => {
  e.stopPropagation();
  sound.ensureContext();
  toggleSniperMode();
});
bgmPillEl.addEventListener('click', (e) => {
  e.stopPropagation();
  const on = sound.toggleGuqinBgm();
  bgmPillEl.textContent = `古琴 [M]：${on ? '开' : '关'}`;
  bgmPillEl.className = `hud-pill-btn ${on ? 'on' : 'off'}`;
});

// H5 移动端快捷顶栏按钮
function bindTap(el, handler) {
  if (!el) return;
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    sound.ensureContext();
    handler(e);
  });
}

bindTap(mBtnCam, () => toggleThirdPerson());
bindTap(mBtnFlourish, () => {
  if (state.autoRoutine) toggleAutoRoutine(false);
  triggerMove('flourish');
});
bindTap(mBtnReset, () => resetTargets());
bindTap(mBtnMenu, () => {
  resetTouchControlsState();
  overlay.classList.remove('hidden');
});

// H5 右手战斗轮盘按键
bindTap(mBtnAttack, () => {
  if (state.autoRoutine) toggleAutoRoutine(false);
  triggerLightCombo();
});
bindTap(mBtnParry, () => {
  if (state.autoRoutine) toggleAutoRoutine(false);
  triggerRightClickMove();
});
bindTap(mBtnDash, () => {
  if (state.autoRoutine) toggleAutoRoutine(false);
  triggerTaijiDash();
});
bindTap(mBtnUlt, () => {
  if (state.autoRoutine) toggleAutoRoutine(false);
  triggerMove('wanjian', 'E');
});
bindTap(mBtnJump, () => {
  touchInput.jumpQueued = true;
});
bindTap(mBtnCrouch, () => {
  touchInput.crouchToggle = !touchInput.crouchToggle;
  mBtnCrouch.classList.toggle('active', touchInput.crouchToggle);
});

// H5 中下五式快捷招式胶囊
mArtBtns.forEach((btn, idx) => {
  bindTap(btn, () => {
    if (state.autoRoutine) toggleAutoRoutine(false);
    triggerMove(btn.dataset.move, String(idx + 1));
  });
});

// H5 左下 360° 虚拟摇杆（Pointer Events 多指独立跟踪）
const JOY_MAX_RADIUS = 44;
function updateJoystickByClient(clientX, clientY) {
  let dx = clientX - touchInput.joyOriginX;
  let dy = clientY - touchInput.joyOriginY;
  const dist = Math.hypot(dx, dy);
  if (dist > JOY_MAX_RADIUS) {
    dx = (dx / dist) * JOY_MAX_RADIUS;
    dy = (dy / dist) * JOY_MAX_RADIUS;
  }
  touchInput.joyX = dx / JOY_MAX_RADIUS;
  touchInput.joyY = -dy / JOY_MAX_RADIUS; // 向上推为前进 (+1)
  joystickKnobEl.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px))`;
}

joystickZoneEl.addEventListener('pointerdown', (e) => {
  if (touchInput.joyPointerId !== null) return;
  e.preventDefault();
  e.stopPropagation();
  sound.ensureContext();
  touchInput.joyPointerId = e.pointerId;
  const rect = joystickZoneEl.getBoundingClientRect();
  touchInput.joyOriginX = rect.left + rect.width / 2;
  touchInput.joyOriginY = rect.top + rect.height / 2;
  joystickZoneEl.setPointerCapture?.(e.pointerId);
  updateJoystickByClient(e.clientX, e.clientY);
});

joystickZoneEl.addEventListener('pointermove', (e) => {
  if (e.pointerId !== touchInput.joyPointerId) return;
  e.preventDefault();
  updateJoystickByClient(e.clientX, e.clientY);
});

function releaseJoystick(e) {
  if (e.pointerId !== touchInput.joyPointerId) return;
  touchInput.joyPointerId = null;
  touchInput.joyX = 0;
  touchInput.joyY = 0;
  joystickKnobEl.style.transform = 'translate(-50%, -50%)';
}
joystickZoneEl.addEventListener('pointerup', releaseJoystick);
joystickZoneEl.addEventListener('pointercancel', releaseJoystick);

// H5 空白区划屏自由转视角（支持与左手摇杆并发！）
touchLookPadEl.addEventListener('pointerdown', (e) => {
  if (touchInput.lookPointerId !== null) return;
  if (!overlay.classList.contains('hidden')) return;
  e.preventDefault();
  sound.ensureContext();
  touchInput.lookPointerId = e.pointerId;
  touchInput.lookLastX = e.clientX;
  touchInput.lookLastY = e.clientY;
  touchLookPadEl.setPointerCapture?.(e.pointerId);
});

touchLookPadEl.addEventListener('pointermove', (e) => {
  if (e.pointerId !== touchInput.lookPointerId) return;
  e.preventDefault();
  const dx = e.clientX - touchInput.lookLastX;
  const dy = e.clientY - touchInput.lookLastY;
  touchInput.lookLastX = e.clientX;
  touchInput.lookLastY = e.clientY;
  const sens = 0.0052;
  player.yaw -= dx * sens;
  player.pitch = Math.max(-1.25, Math.min(1.25, player.pitch - dy * sens));
});

function releaseLook(e) {
  if (e.pointerId !== touchInput.lookPointerId) return;
  touchInput.lookPointerId = null;
}
touchLookPadEl.addEventListener('pointerup', releaseLook);
touchLookPadEl.addEventListener('pointercancel', releaseLook);

canvas.addEventListener('click', () => {
  if (!state.touchMode && !state.pointerLocked && overlay.classList.contains('hidden')) {
    requestLock();
  }
});

document.addEventListener('pointerlockchange', () => {
  state.pointerLocked = document.pointerLockElement === canvas;
  if (!state.pointerLocked && !state.touchMode) {
    overlay.classList.remove('hidden');
    for (const k in keys) keys[k] = false;
  } else if (state.pointerLocked) {
    overlay.classList.add('hidden');
  }
});

document.addEventListener('mousemove', (e) => {
  if (!state.pointerLocked) return;
  const sens = 0.0021;
  player.yaw -= e.movementX * sens;
  player.pitch = Math.max(-1.25, Math.min(1.25, player.pitch - e.movementY * sens));
});

document.addEventListener('mousedown', (e) => {
  if (!overlay.classList.contains('hidden')) return;
  if (state.touchMode) return; // H5 触控模式由专属按钮处理，防止点按钮/划屏误出剑
  if (e.target && e.target.closest && e.target.closest('button, #top-bar, #mobile-top-actions, #touch-controls')) return;
  sound.ensureContext();
  if (state.autoRoutine) toggleAutoRoutine(false);
  if (e.button === 0) {
    triggerLightCombo();
  } else if (e.button === 2) {
    triggerRightClickMove();
  }
});

window.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Escape' && !state.pointerLocked && overlay.classList.contains('hidden')) {
    overlay.classList.remove('hidden');
    return;
  }
  if (!overlay.classList.contains('hidden')) return;

  switch (e.code) {
    case 'Digit1':
      if (state.autoRoutine) toggleAutoRoutine(false);
      triggerMove('skill1', '1');
      break;
    case 'Digit2':
      if (state.autoRoutine) toggleAutoRoutine(false);
      triggerMove('skill2', '2');
      break;
    case 'Digit3':
      if (state.autoRoutine) toggleAutoRoutine(false);
      triggerMove('skill3', '3');
      break;
    case 'Digit4':
      if (state.autoRoutine) toggleAutoRoutine(false);
      triggerMove('skill4', '4');
      break;
    case 'Digit5':
      if (state.autoRoutine) toggleAutoRoutine(false);
      triggerMove('skill5', '5');
      break;
    case 'KeyC':
      if (state.autoRoutine) toggleAutoRoutine(false);
      triggerTaijiDash();
      break;
    case 'KeyE':
      if (state.autoRoutine) toggleAutoRoutine(false);
      triggerMove('wanjian', 'E');
      break;
    case 'KeyF':
      if (state.autoRoutine) toggleAutoRoutine(false);
      triggerMove('flourish');
      break;
    case 'KeyQ':
      toggleAutoRoutine();
      break;
    case 'KeyV':
      toggleThirdPerson();
      break;
    case 'KeyT':
      toggleSniperMode();
      break;
    case 'KeyR':
      resetTargets();
      break;
    case 'KeyM': {
      const on = sound.toggleGuqinBgm();
      bgmPillEl.textContent = `古琴 [M]：${on ? '开' : '关'}`;
      bgmPillEl.className = `hud-pill-btn ${on ? 'on' : 'off'}`;
      break;
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

window.addEventListener('resize', applyViewportLayout);
window.addEventListener('orientationchange', () => setTimeout(applyViewportLayout, 120));

// ===== 主循环 =====
const clock = new THREE.Clock();
let elapsedTotal = 0;

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, clock.getDelta());

  // 弹反慢动作顿帧时间缩放
  if (state.slowMoTimer > 0) {
    state.slowMoTimer -= rawDt;
    state.timeScale = 0.24;
  } else {
    state.timeScale = THREE.MathUtils.lerp(state.timeScale, 1.0, Math.min(1, rawDt * 12));
  }
  const dt = rawDt * state.timeScale;
  elapsedTotal += dt;

  // 菜单打开时展示缓慢巡场视角，隐藏后正常操控
  if (overlay.classList.contains('hidden')) {
    updatePlayerPhysics(dt);
    updateTaijiCombat(dt, elapsedTotal);
    updateTargetsAndProjectiles(dt, elapsedTotal);
    updateCamera(dt);
  } else {
    // 菜单背景：中近景环绕展示太极宗师在 CS 1.6 练狙场中央起势呼吸
    const t = performance.now() * 0.00032;
    camera.position.set(Math.sin(t) * 6.8, 3.2, Math.cos(t) * 8.2);
    camera.lookAt(0, 1.15, 0);
    fpSwordRig.visible = false;
    tpAvatar.root.visible = true;
    tpAvatar.root.position.set(0, 0, 0);
    tpAvatar.root.rotation.y = Math.PI * 0.15;
    updateTaijiMasterAnimation(tpAvatar, {
      dt: rawDt,
      rawTime: performance.now() * 0.001,
      hSpeed: 0,
      bobTime: 0,
      grounded: true,
      crouching: false,
      activeMove: null,
      swordRot: [-0.52 + Math.sin(t * 5) * 0.12, 0.22, -0.26],
      bodyYaw: Math.sin(t * 2.5) * 0.18,
    });
  }

  // 更新招式提示条淡出
  if (state.bannerTimer > 0) {
    state.bannerTimer -= rawDt;
    if (state.bannerTimer <= 0) {
      moveBannerEl.classList.remove('show');
    }
  }

  // 更新 HUD 数值、H5 动态派生按钮高亮与雷达
  hpValEl.textContent = Math.round(player.hp);
  qiValEl.textContent = Math.round(player.qi);
  scoreValEl.textContent = `${player.hits} / ${player.parries}`;
  if (state.touchMode) {
    const dashReady = state.dashSlashWindow > 0;
    mBtnAttack.classList.toggle('derive', dashReady);
    mAtkLabelEl.textContent = dashReady ? '一闪' : '连剑';
    mAtkSubEl.textContent = dashReady ? '派生!' : `${(state.comboIndex % 5) + 1}/5式`;

    const baguaReady = state.comboIndex >= 2 && state.comboResetTimer > 0;
    mBtnParry.classList.toggle('derive', baguaReady);
    mParryLabelEl.textContent = baguaReady ? '八卦斩' : '化劲';
  }
  drawRadar();

  renderer.render(scene, camera);
}

animate();
