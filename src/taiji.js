import * as THREE from 'three';

/**
 * 太极剑法招式库（取自经典三十二式太极剑精华）
 */
export const TAIJI_MOVES = {
  combo1: {
    id: 'combo1',
    name: '并步点剑',
    verse: '气沉丹田，剑尖轻点如蜻蜓点水',
    duration: 0.52,
    qiCost: 0,
    reach: 4.2,
    projectile: false,
    parryWindow: [0.1, 0.35],
    sound: 'soft',
    trailColor: 0xd9f7ff,
    pose(t) {
      const s = Math.sin(t * Math.PI);
      return {
        pos: [0.32 - s * 0.18, -0.22 + s * 0.14, -0.58 - s * 0.42],
        rot: [-0.45 - s * 0.95, 0.15 - s * 0.25, -0.2 + s * 0.1],
        bodyYaw: s * 0.35,
      };
    },
  },
  combo2: {
    id: 'combo2',
    name: '独立上刺',
    verse: '金鸡独立，寒芒自下而上斜穿长空',
    duration: 0.56,
    qiCost: 0,
    reach: 4.5,
    projectile: false,
    parryWindow: [0.12, 0.38],
    sound: 'sharp',
    trailColor: 0xb8eeff,
    pose(t) {
      const s = Math.sin(t * Math.PI);
      const sweep = (t - 0.5) * 2;
      return {
        pos: [0.22 - sweep * 0.28, -0.32 + s * 0.42, -0.52 - s * 0.38],
        rot: [-0.9 - s * 0.55, 0.45 - t * 0.9, -0.6 + t * 1.1],
        bodyYaw: -0.2 + s * 0.55,
      };
    },
  },
  combo3: {
    id: 'combo3',
    name: '斜飞势 · 双弧撩剑',
    verse: '顺势划双弧，交叉青虹斩裂长空',
    duration: 0.56,
    qiCost: 3,
    reach: 5.0,
    projectile: true,
    projCount: 2,
    projSpeed: 42,
    projShape: 'cross',
    projColor: 0x8ef5ff,
    parryWindow: [0.1, 0.45],
    sound: 'soft',
    trailColor: 0x7ef2ff,
    pose(t) {
      const a = t * Math.PI * 1.2;
      return {
        pos: [0.46 - Math.sin(a) * 0.92, -0.26 + Math.sin(a * 0.85) * 0.38, -0.52 - Math.sin(t * Math.PI) * 0.3],
        rot: [-0.35 - Math.sin(a) * 0.5, 0.95 - t * 2.2, -1.15 + t * 2.1],
        bodyYaw: 0.45 - t * 0.95,
      };
    },
  },
  combo3b: {
    id: 'combo3b',
    name: '凤凰点头 · 三连星刺',
    verse: '电光火石三连点，星芒剑针贯敌胸',
    duration: 0.54,
    qiCost: 6,
    reach: 5.2,
    projectile: true,
    projCount: 3,
    projSpeed: 58,
    projShape: 'pierce',
    projColor: 0xb0ffff,
    parryWindow: [0.08, 0.4],
    sound: 'sharp',
    trailColor: 0xa6f9ff,
    pose(t) {
      const pulse = Math.sin(t * Math.PI * 3);
      return {
        pos: [0.22 - Math.abs(pulse) * 0.14 + Math.cos(t * Math.PI * 6) * 0.06, -0.16 + Math.sin(t * Math.PI * 6) * 0.08, -0.52 - Math.abs(pulse) * 0.52],
        rot: [-1.46 + pulse * 0.12, 0.04, t * Math.PI * 2],
        bodyYaw: 0.25 + pulse * 0.18,
      };
    },
  },
  combo4: {
    id: 'combo4',
    name: '青龙出水 · 破军斩',
    verse: '腰胯合劲龙吟起，金色破军气贯长虹',
    duration: 0.66,
    qiCost: 10,
    reach: 6.0,
    projectile: true,
    piercing: true,
    projSpeed: 60,
    projShape: 'dragon',
    projColor: 0xffd859,
    parryWindow: [0.08, 0.45],
    sound: 'heavy',
    trailColor: 0xffdf72,
    pose(t) {
      const thrust = t < 0.24 ? -Math.sin((t / 0.24) * Math.PI * 0.5) * 0.24 : Math.sin(((t - 0.24) / 0.76) * Math.PI) * 0.74;
      return {
        pos: [0.24 - Math.max(0, thrust) * 0.24, -0.18 + Math.max(0, thrust) * 0.1, -0.48 - thrust],
        rot: [-1.45, 0.05, -0.15 + t * Math.PI * 2.5],
        bodyYaw: thrust * 0.75,
      };
    },
  },
  taijiRing: {
    id: 'taijiRing',
    name: '太极回风 · 八卦斩',
    verse: '连击派生！周身旋出八卦剑环，震敌弹反',
    duration: 0.72,
    qiCost: 14,
    reach: 6.8,
    aoeRadius: 6.8,
    isParry: true,
    projectile: false,
    parryWindow: [0.04, 0.68],
    sound: 'cloud',
    trailColor: 0xffde70,
    pose(t) {
      const ang = t * Math.PI * 4;
      return {
        pos: [Math.cos(ang) * 0.42, -0.16 + Math.sin(ang) * 0.2, -0.62],
        rot: [-1.05, Math.sin(ang) * 1.15, ang * 0.8],
        bodyYaw: t * Math.PI * 2,
      };
    },
  },
  dashSlash: {
    id: 'dashSlash',
    name: '瞬步拔剑 · 一闪',
    verse: '游身步派生！踏雪瞬影，翡翠巨弧横斩',
    duration: 0.46,
    qiCost: 8,
    reach: 6.4,
    projectile: true,
    piercing: true,
    projSpeed: 64,
    projShape: 'crescent',
    projColor: 0x2effb8,
    parryWindow: [0.04, 0.36],
    sound: 'sharp',
    trailColor: 0x2effb8,
    pose(t) {
      const sweep = -1 + t * 2;
      return {
        pos: [-sweep * 0.65, -0.18 + Math.sin(t * Math.PI) * 0.12, -0.58 - Math.sin(t * Math.PI) * 0.36],
        rot: [-1.18, sweep * 1.45, 1.42],
        bodyYaw: sweep * 1.05,
      };
    },
  },
  wanjian: {
    id: 'wanjian',
    name: '万剑归宗 · 两仪剑阵',
    verse: '两仪生四象，八柄青金剑灵御空齐诛群敌！',
    duration: 0.92,
    qiCost: 22,
    reach: 6.2,
    isUltimate: true,
    isParry: true,
    projectile: false,
    parryWindow: [0.05, 0.75],
    sound: 'ultimate',
    trailColor: 0xffe47a,
    pose(t) {
      // 前 0.4s 竖剑结阵，后 0.6s 挥剑前指唤万剑齐射
      if (t < 0.42) {
        const u = t / 0.42;
        return {
          pos: [0.16 - u * 0.14, -0.22 + u * 0.28, -0.6],
          rot: [-0.25 + u * 0.2, 0.08, -0.05],
          bodyYaw: -u * 0.25,
        };
      }
      const d = (t - 0.42) / 0.58;
      const s = Math.sin(d * Math.PI);
      return {
        pos: [0.02 + d * 0.18, 0.06 - d * 0.22, -0.6 - s * 0.45],
        rot: [-1.52, 0, 0],
        bodyYaw: 0.45 * s,
      };
    },
  },
  parry: {
    id: 'parry',
    name: '太极云剑 · 化劲',
    verse: '画圆成盾，四两拨千斤反制飞弹',
    duration: 0.72,
    qiCost: 10,
    reach: 4.2,
    projectile: false,
    isParry: true,
    parryWindow: [0.02, 0.68],
    sound: 'cloud',
    trailColor: 0xffdf7a,
    pose(t) {
      const ang = t * Math.PI * 2;
      return {
        pos: [0.06 + Math.cos(ang) * 0.34, -0.12 + Math.sin(ang) * 0.26, -0.68 - Math.sin(t * Math.PI) * 0.12],
        rot: [-0.85 + Math.sin(ang) * 0.3, Math.cos(ang) * 0.55, -ang * 1.1],
        bodyYaw: Math.sin(ang) * 0.35,
      };
    },
  },
  skill1: {
    id: 'skill1',
    name: '仙人指路',
    verse: '弓步前指，一缕剑气直取百步狙心',
    duration: 0.64,
    qiCost: 12,
    reach: 5.0,
    projectile: true,
    projSpeed: 72,
    projShape: 'pierce',
    projColor: 0x8ef5ff,
    parryWindow: [0.1, 0.35],
    sound: 'sharp',
    trailColor: 0x8ef5ff,
    pose(t) {
      const s = Math.sin(t * Math.PI);
      return {
        pos: [0.22 - s * 0.22, -0.15 + s * 0.06, -0.55 - s * 0.58],
        rot: [-1.52, 0.02, 0],
        bodyYaw: s * 0.45,
      };
    },
  },
  skill2: {
    id: 'skill2',
    name: '大魁星 · 劈剑',
    verse: '提膝架剑，力贯剑锋顺势劈云',
    duration: 0.72,
    qiCost: 14,
    reach: 5.0,
    projectile: true,
    projSpeed: 48,
    projShape: 'vertical',
    projColor: 0xffd56e,
    parryWindow: [0.15, 0.48],
    sound: 'heavy',
    trailColor: 0xffda78,
    pose(t) {
      // 先高举再迅猛下劈
      const lift = t < 0.35 ? t / 0.35 : 1 - (t - 0.35) / 0.65;
      const slash = t < 0.35 ? 0 : Math.min(1, (t - 0.35) / 0.32);
      return {
        pos: [0.24 - slash * 0.2, -0.18 + lift * 0.55 - slash * 0.35, -0.52 - slash * 0.35],
        rot: [0.65 * lift - 1.95 * slash, 0.05, -0.1],
        bodyYaw: -0.25 * lift + 0.4 * slash,
      };
    },
  },
  skill3: {
    id: 'skill3',
    name: '燕子抄水',
    verse: '沉身低掠，半月剑气贴地横扫',
    duration: 0.68,
    qiCost: 14,
    reach: 5.2,
    projectile: true,
    projSpeed: 44,
    projShape: 'arc',
    projColor: 0x8cffd6,
    parryWindow: [0.12, 0.48],
    sound: 'soft',
    trailColor: 0x8cffd6,
    pose(t) {
      const sweep = -1 + t * 2;
      return {
        pos: [-sweep * 0.52, -0.36 + Math.sin(t * Math.PI) * 0.08, -0.62 - Math.sin(t * Math.PI) * 0.25],
        rot: [-1.15, sweep * 1.15, 1.35],
        bodyYaw: sweep * 0.75,
      };
    },
  },
  skill4: {
    id: 'skill4',
    name: '左右拦扫',
    verse: '绵绵不绝，阴阳双弧护身破敌',
    duration: 0.88,
    qiCost: 18,
    reach: 5.2,
    projectile: true,
    projSpeed: 42,
    projShape: 'ring',
    projColor: 0xfff0b3,
    parryWindow: [0.08, 0.78],
    sound: 'cloud',
    trailColor: 0xffe89c,
    pose(t) {
      const wave = Math.sin(t * Math.PI * 2);
      return {
        pos: [wave * 0.48, -0.22 + Math.cos(t * Math.PI * 2) * 0.14, -0.66 - Math.abs(wave) * 0.18],
        rot: [-1.05, -wave * 1.2, wave * 1.1],
        bodyYaw: wave * 0.65,
      };
    },
  },
  skill5: {
    id: 'skill5',
    name: '海底捞月',
    verse: '由沉转升，剑挑太极清气直冲霄汉',
    duration: 0.76,
    qiCost: 16,
    reach: 5.0,
    projectile: true,
    projSpeed: 46,
    projShape: 'ring',
    projColor: 0xa3e4ff,
    parryWindow: [0.12, 0.55],
    sound: 'heavy',
    trailColor: 0xa3e4ff,
    pose(t) {
      const curve = Math.sin(t * Math.PI);
      const lift = t * 1.25 - 0.35;
      return {
        pos: [0.16 - curve * 0.16, -0.45 + lift * 0.68, -0.58 - curve * 0.34],
        rot: [-2.1 + t * 2.65, 0.15 - t * 0.3, -0.25 + t * 0.5],
        bodyYaw: -0.3 + t * 0.6,
      };
    },
  },
  flourish: {
    id: 'flourish',
    name: '太极挽剑花',
    verse: '腕转乾坤，剑花如雪（致敬 CS 检视）',
    duration: 1.05,
    qiCost: 0,
    reach: 0,
    projectile: false,
    parryWindow: [0, 0],
    sound: 'soft',
    trailColor: 0xfff5d1,
    pose(t) {
      const a = t * Math.PI * 4;
      return {
        pos: [0.28 + Math.sin(t * Math.PI * 2) * 0.14, -0.18 + Math.sin(t * Math.PI) * 0.12, -0.62],
        rot: [-0.65 + Math.cos(a) * 0.85, 0.25 + Math.sin(a) * 0.4, a],
        bodyYaw: Math.sin(t * Math.PI * 2) * 0.25,
      };
    },
  },
};

export const ROUTINE_SEQUENCE = [
  'combo1',
  'combo2',
  'combo3',
  'combo3b',
  'taijiRing',
  'skill1',
  'skill3',
  'skill2',
  'skill5',
  'combo4',
];

/** 生成精细菱格缠绳剑柄贴图（深棕丝绳交叉编织 + 暗金微边） */
function createSwordGripTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');

  // 底层深檀木/黑鲨皮
  ctx.fillStyle = '#241812';
  ctx.fillRect(0, 0, 128, 256);

  // 交叉菱形缠绳绑带
  const step = 28;
  for (let y = -128; y < 384; y += step) {
    // 左斜绳
    ctx.strokeStyle = '#5c3c24';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y + 64);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(218, 178, 108, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y - 3);
    ctx.lineTo(128, y + 61);
    ctx.stroke();

    // 右斜绳
    ctx.strokeStyle = '#472d1b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.lineTo(0, y + 64);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(20, 12, 8, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(128, y + 4);
    ctx.lineTo(0, y + 68);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * 构建精致 3D 七星太极剑（菱格缠绳剑柄、如意云纹青铜护手、寒光七星剑身、动态物理剑穗）
 */
export function createTaijiSword(scale = 1) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xcfa24f,
    metalness: 0.78,
    roughness: 0.28,
  });
  const antiqueBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x8e6b30,
    metalness: 0.7,
    roughness: 0.4,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xe8f1f7,
    metalness: 0.9,
    roughness: 0.14,
    emissive: 0x162630,
    emissiveIntensity: 0.24,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    map: createSwordGripTexture(),
    roughness: 0.78,
    metalness: 0.08,
  });
  const tasselMat = new THREE.MeshLambertMaterial({ color: 0xd93829 });
  const goldBeadMat = new THREE.MeshStandardMaterial({ color: 0xf4c44e, metalness: 0.82, roughness: 0.22 });

  // 略呈椭圆形的传统缠绳剑柄（握点在原点 y=0，剑尖沿 +Y 方向）
  const gripGeo = new THREE.CylinderGeometry(0.0175, 0.0195, 0.21, 14);
  gripGeo.scale(1.06, 1, 0.88);
  const grip = new THREE.Mesh(gripGeo, gripMat);
  grip.position.y = -0.018;
  root.add(grip);

  // 剑柄上下青铜束箍（紧扣护手与剑首，细节立现）
  [0.08, -0.118].forEach((cy) => {
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.022, 14), bronzeMat);
    ferrule.scale.set(1.08, 1, 0.9);
    ferrule.position.y = cy;
    root.add(ferrule);
  });

  // 八角莲花剑首配重 + 穿穗小铜环
  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.02, 0.036, 8), bronzeMat);
  pommel.position.y = -0.142;
  const pommelCap = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), antiqueBronzeMat);
  pommelCap.position.y = -0.16;
  const pommelRing = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 12), goldBeadMat);
  pommelRing.position.y = -0.175;
  root.add(pommel, pommelCap, pommelRing);

  // 精雕如意云纹青铜护手（中心宝瓶凸脊 + 两侧流畅上卷云翼 + 吞口）
  const guardCore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.044, 8), bronzeMat);
  guardCore.scale.set(1.35, 1, 0.62);
  guardCore.position.y = 0.105;
  root.add(guardCore);

  const guardBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.145, 10), bronzeMat);
  guardBar.rotation.z = Math.PI / 2;
  guardBar.scale.set(1, 1, 0.72);
  guardBar.position.y = 0.098;
  root.add(guardBar);

  [-1, 1].forEach((dir) => {
    // 两侧微翘如意云翼
    const wing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0085, 8, 14, Math.PI * 1.2), bronzeMat);
    wing.position.set(dir * 0.072, 0.114, 0);
    wing.rotation.z = dir > 0 ? -0.45 : Math.PI - 0.15;
    root.add(wing);

    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), goldBeadMat);
    stud.position.set(dir * 0.044, 0.104, 0.016);
    const studBack = stud.clone();
    studBack.position.z = -0.016;
    root.add(stud, studBack);
  });

  // 剑格吞口（护手与剑身平滑咬合的青铜包边）
  const throat = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.052, 4), antiqueBronzeMat);
  throat.scale.set(1.25, 1, 0.38);
  throat.position.y = 0.145;
  root.add(throat);

  // 菱形截面长剑身 + 剑尖
  const bladeLen = 0.88;
  const bladeGeo = new THREE.CylinderGeometry(0.005, 0.026, bladeLen, 4);
  bladeGeo.scale(1.25, 1, 0.34);
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.y = 0.12 + bladeLen / 2;
  root.add(blade);

  // 剑身七星金点装饰（正反双面）
  for (let i = 0; i < 7; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 6, 6), goldBeadMat);
    dot.position.set(0, 0.25 + i * 0.075, 0.0088);
    const dotBack = dot.clone();
    dotBack.position.z = -0.0088;
    root.add(dot, dotBack);
  }

  // 剑尖追踪空节点（用于生成动态剑气拖尾）
  const tipNode = new THREE.Object3D();
  tipNode.position.set(0, 0.12 + bladeLen, 0);
  root.add(tipNode);

  const midNode = new THREE.Object3D();
  midNode.position.set(0, 0.12 + bladeLen * 0.45, 0);
  root.add(midNode);

  // 剑穗（挂在剑首铜环下双节铰链物理摆动）
  const tasselPivot = new THREE.Group();
  tasselPivot.position.set(0, -0.18, 0);
  root.add(tasselPivot);

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6), tasselMat);
  cord.position.y = -0.06;
  tasselPivot.add(cord);

  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), goldBeadMat);
  bead.position.y = -0.125;
  tasselPivot.add(bead);

  const fringe = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.18, 8), tasselMat);
  fringe.position.y = -0.22;
  tasselPivot.add(fringe);

  return { root, tipNode, midNode, tasselPivot };
}

/**
 * 构建第三人称太极练功武者模型（青白太极练功服，供 V 键第三人称观赏身法与套路）
 */
export function createTaijiPractitioner() {
  const root = new THREE.Group();

  const robeWhite = new THREE.MeshLambertMaterial({ color: 0xeae5d5 });
  const sashInk = new THREE.MeshLambertMaterial({ color: 0x262c2b });
  const pantsInk = new THREE.MeshLambertMaterial({ color: 0x2f3636 });
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xe2b992 });
  const hairMat = new THREE.MeshLambertMaterial({ color: 0x1e1d1b });

  // 躯干组（可随剑招转身）
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.92;
  root.add(upperBody);

  // 太极上衣
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.25), robeWhite);
  torso.position.y = 0.3;
  torso.castShadow = true;
  upperBody.add(torso);

  // 墨色腰带
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.27), sashInk);
  belt.position.y = 0.03;
  upperBody.add(belt);

  // 胸前斜襟边
  const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.45, 0.265), sashInk);
  lapel.position.set(0.06, 0.34, 0);
  lapel.rotation.z = -0.32;
  upperBody.add(lapel);

  // 头部 + 道髻/发髻
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), skinMat);
  head.position.y = 0.77;
  head.castShadow = true;
  upperBody.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.168, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 0.79;
  upperBody.add(hair);

  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), hairMat);
  bun.position.set(0, 0.96, -0.05);
  upperBody.add(bun);

  // 左臂（剑指辅助平衡）
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.3, 0.54, 0);
  upperBody.add(leftArmPivot);
  const leftSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), robeWhite);
  leftSleeve.position.y = -0.22;
  leftSleeve.castShadow = true;
  leftArmPivot.add(leftSleeve);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
  leftHand.position.y = -0.49;
  leftArmPivot.add(leftHand);

  // 右臂 + 手持七星太极剑
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.3, 0.54, 0);
  upperBody.add(rightArmPivot);
  const rightSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), robeWhite);
  rightSleeve.position.y = -0.22;
  rightSleeve.castShadow = true;
  rightArmPivot.add(rightSleeve);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
  rightHand.position.y = -0.49;
  rightArmPivot.add(rightHand);

  const sword = createTaijiSword(1.08);
  sword.root.position.set(0, -0.5, -0.04);
  sword.root.rotation.set(-Math.PI * 0.45, 0, 0);
  rightArmPivot.add(sword.root);

  // 双腿（练功宽裤 + 布鞋）
  function makeLeg(x) {
    const p = new THREE.Group();
    p.position.set(x, 0.9, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.78, 0.18), pantsInk);
    leg.position.y = -0.39;
    leg.castShadow = true;
    p.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.26), sashInk);
    shoe.position.set(0, -0.83, -0.04);
    p.add(shoe);
    root.add(p);
    return p;
  }
  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);

  return {
    root,
    upperBody,
    leftArmPivot,
    rightArmPivot,
    leftLeg,
    rightLeg,
    sword,
  };
}

/**
 * 动态水墨/青金剑气拖尾（Ribbon Mesh）
 */
export class SwordTrail {
  constructor(scene, maxSegments = 22) {
    this.maxSegments = maxSegments;
    this.points = []; // [{ tip: Vector3, mid: Vector3 }]
    const vertCount = maxSegments * 2;
    this.positions = new Float32Array(vertCount * 3);
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    const indices = [];
    for (let i = 0; i < maxSegments - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    this.geometry.setIndex(indices);

    this.material = new THREE.MeshBasicMaterial({
      color: 0xccf4ff,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
  }

  setColor(hex) {
    this.material.color.setHex(hex);
  }

  push(tipWorld, midWorld, active) {
    if (active) {
      this.points.unshift({ tip: tipWorld.clone(), mid: midWorld.clone() });
      if (this.points.length > this.maxSegments) {
        this.points.pop();
      }
      this.material.opacity = 0.56;
    } else if (this.points.length > 0) {
      this.points.pop();
      this.material.opacity = Math.max(0, (this.points.length / this.maxSegments) * 0.45);
    }

    if (this.points.length < 2) {
      this.mesh.visible = false;
      return;
    }
    this.mesh.visible = true;

    const last = this.points[this.points.length - 1];
    for (let i = 0; i < this.maxSegments; i++) {
      const p = this.points[i] || last;
      const idx = i * 6;
      this.positions[idx] = p.tip.x;
      this.positions[idx + 1] = p.tip.y;
      this.positions[idx + 2] = p.tip.z;
      this.positions[idx + 3] = p.mid.x;
      this.positions[idx + 4] = p.mid.y;
      this.positions[idx + 5] = p.mid.z;
    }
    this.geometry.attributes.position.needsUpdate = true;
  }

  clear() {
    this.points.length = 0;
    this.mesh.visible = false;
  }
}

/**
 * 构建太极云剑化劲八卦护盾光环
 */
export function createParryShieldMesh() {
  const group = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffdf7a,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const outer = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.78, 32), ringMat);
  const inner = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.38, 24), ringMat);
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 32),
    new THREE.MeshBasicMaterial({
      color: 0xffeeb0,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  group.add(outer, inner, disc);
  group.visible = false;
  return group;
}

/**
 * 生成远射剑气波网格（支持月牙、十字双弧、破军龙卷、居合一闪巨弧、太极光环）
 */
export function createSwordWaveMesh(shape = 'arc', color = 0x9de8ff) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  if (shape === 'pierce') {
    const geo = new THREE.ConeGeometry(0.22, 1.95, 8);
    geo.rotateX(-Math.PI / 2);
    return new THREE.Mesh(geo, mat);
  }
  if (shape === 'vertical') {
    const geo = new THREE.RingGeometry(0.55, 1.12, 22, 1, -Math.PI * 0.44, Math.PI * 0.88);
    geo.rotateY(Math.PI / 2);
    return new THREE.Mesh(geo, mat);
  }
  if (shape === 'ring') {
    const geo = new THREE.TorusGeometry(0.75, 0.09, 8, 28);
    return new THREE.Mesh(geo, mat);
  }
  if (shape === 'cross') {
    const g = new THREE.Group();
    const arcGeo = new THREE.RingGeometry(0.52, 1.04, 20, 1, -Math.PI * 0.42, Math.PI * 0.84);
    const a1 = new THREE.Mesh(arcGeo, mat);
    a1.rotation.set(Math.PI / 2, 0.55, Math.PI / 2);
    const a2 = new THREE.Mesh(arcGeo, mat);
    a2.rotation.set(Math.PI / 2, -0.55, Math.PI / 2);
    g.add(a1, a2);
    return g;
  }
  if (shape === 'crescent') {
    const geo = new THREE.RingGeometry(0.72, 1.62, 26, 1, -Math.PI * 0.46, Math.PI * 0.92);
    geo.rotateX(Math.PI / 2);
    geo.rotateZ(Math.PI / 2);
    return new THREE.Mesh(geo, mat);
  }
  if (shape === 'dragon') {
    const g = new THREE.Group();
    const spear = new THREE.Mesh(new THREE.ConeGeometry(0.38, 2.5, 10), mat);
    spear.rotation.x = -Math.PI / 2;
    const halo1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.075, 8, 24), mat);
    halo1.position.z = -0.35;
    const halo2 = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 20), mat);
    halo2.position.z = 0.42;
    g.add(spear, halo1, halo2);
    return g;
  }
  // 默认水平月牙弧形剑气
  const geo = new THREE.RingGeometry(0.55, 1.08, 22, 1, -Math.PI * 0.42, Math.PI * 0.84);
  geo.rotateX(Math.PI / 2);
  geo.rotateZ(Math.PI / 2);
  return new THREE.Mesh(geo, mat);
}

/** 万剑归宗 · 发光青金灵剑虚影（沿 +Z 指向飞行方向） */
export function createSpiritSwordMesh(color = 0x8ef7ff) {
  const g = new THREE.Group();
  const bladeMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfff7cf,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.085, 1.35, 4), bladeMat);
  blade.scale.set(1.25, 1, 0.35);
  blade.rotation.x = Math.PI / 2;
  blade.position.z = 0.28;

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 1.05, 6), coreMat);
  core.rotation.x = Math.PI / 2;
  core.position.z = 0.16;

  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.055), coreMat);
  guard.position.z = -0.36;

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.065, 1.1, 6), bladeMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.z = -0.9;
  tail.material = bladeMat.clone();
  tail.material.opacity = 0.45;

  g.add(blade, core, guard, tail);
  return g;
}

/** 巨型太极八卦震荡光阵（用于太极回风·八卦斩 / 万剑归宗结阵） */
export function createBaguaShockwaveMesh(color = 0xffe07d, radius = 2.6) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const outer = new THREE.Mesh(new THREE.RingGeometry(radius * 0.86, radius, 40), mat);
  const mid = new THREE.Mesh(new THREE.RingGeometry(radius * 0.46, radius * 0.54, 32), mat);
  // 八卦辐射金芒线
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(radius * 0.34, radius * 0.06), mat);
    bar.position.set(Math.cos(a) * radius * 0.7, Math.sin(a) * radius * 0.7, 0);
    bar.rotation.z = a + Math.PI / 2;
    g.add(bar);
  }
  g.add(outer, mid);
  return g;
}

/** 命中敌人瞬间炸开的凌厉 3D 剑痕十字光闪 */
export function createSlashCrossMesh(color = 0xfff0a6) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const s1 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.14), mat);
  s1.rotation.z = Math.PI * 0.25 + (Math.random() - 0.5) * 0.3;
  const s2 = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.1), mat);
  s2.rotation.z = -Math.PI * 0.25 + (Math.random() - 0.5) * 0.3;
  g.add(s1, s2);
  return g;
}
