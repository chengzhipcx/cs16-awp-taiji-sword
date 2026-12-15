import * as THREE from 'three';
import { createTaijiSword } from './taiji.js';

/** 生成月白绸缎太极道袍织物纹理（正面交领暗纹 + 背面水墨太极八卦绣纹） */
function createRobeTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // 温润月白丝绸底色
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#f3efe4');
  grad.addColorStop(0.65, '#e8e2d2');
  grad.addColorStop(1, '#d6cfbe');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // 细腻丝绸暗云纹
  ctx.strokeStyle = 'rgba(182, 174, 154, 0.25)';
  ctx.lineWidth = 1.5;
  for (let y = 16; y < 512; y += 36) {
    for (let x = 16; x < 512; x += 48) {
      ctx.beginPath();
      ctx.arc(x + ((y / 36) % 2) * 24, y, 12, 0.2, Math.PI * 1.15);
      ctx.stroke();
    }
  }

  // 细微织物经纬线
  ctx.fillStyle = 'rgba(120, 114, 98, 0.045)';
  for (let i = 0; i < 512; i += 4) {
    ctx.fillRect(0, i, 512, 1);
    ctx.fillRect(i, 0, 1, 512);
  }

  // 下摆青黛山水渐变暗边
  const hem = ctx.createLinearGradient(0, 420, 0, 512);
  hem.addColorStop(0, 'rgba(34, 52, 58, 0)');
  hem.addColorStop(0.75, 'rgba(34, 52, 58, 0.28)');
  hem.addColorStop(1, 'rgba(24, 38, 44, 0.62)');
  ctx.fillStyle = hem;
  ctx.fillRect(0, 420, 512, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** 背后水墨太极八卦徽纹贴图（透明底贴于背心，第三人称视角极其醒目） */
function createBackTaijiEmblemTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;
  const R = 76;

  // 外圈青墨八卦环（加粗清晰，第三人称背面一眼可辨）
  ctx.strokeStyle = 'rgba(26, 42, 50, 0.78)';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 32, 0, Math.PI * 2);
  ctx.stroke();

  const trigrams = [
    [1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1],
    [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0],
  ];
  ctx.strokeStyle = 'rgba(24, 38, 46, 0.92)';
  ctx.lineWidth = 5;
  trigrams.forEach((tri, idx) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((idx * Math.PI) / 4);
    tri.forEach((solid, line) => {
      const y = -(R + 10 + line * 7.5);
      ctx.beginPath();
      if (solid) {
        ctx.moveTo(-17, y);
        ctx.lineTo(17, y);
      } else {
        ctx.moveTo(-17, y);
        ctx.lineTo(-3.5, y);
        ctx.moveTo(3.5, y);
        ctx.lineTo(17, y);
      }
      ctx.stroke();
    });
    ctx.restore();
  });

  // 阴阳双鱼
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = 'rgba(246, 241, 230, 0.92)';
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  ctx.fillStyle = 'rgba(28, 38, 42, 0.88)';
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2);
  ctx.arc(cx, cy + R / 2, R / 2, Math.PI / 2, -Math.PI / 2, true);
  ctx.arc(cx, cy - R / 2, R / 2, Math.PI / 2, -Math.PI / 2, false);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy - R / 2, R / 7, 0, Math.PI * 2);
  ctx.fillStyle = '#f2ede0';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy + R / 2, R / 7, 0, Math.PI * 2);
  ctx.fillStyle = '#1c262a';
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(180, 146, 76, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 细腻东方武者面部贴图（剑眉朗目、温和气度） */
function createFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // 柔和自然肤色渐变
  const skin = ctx.createRadialGradient(128, 124, 18, 128, 128, 132);
  skin.addColorStop(0, '#efd0b0');
  skin.addColorStop(0.7, '#e2bc96');
  skin.addColorStop(1, '#cca079');
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 256, 256);

  // 脸颊与眼眶微弱立体阴影
  ctx.fillStyle = 'rgba(168, 112, 76, 0.14)';
  ctx.beginPath();
  ctx.ellipse(92, 118, 20, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(164, 118, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // 剑眉
  ctx.strokeStyle = '#25201c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(74, 104);
  ctx.quadraticCurveTo(95, 96, 113, 102);
  ctx.moveTo(182, 104);
  ctx.quadraticCurveTo(161, 96, 143, 102);
  ctx.stroke();

  // 双眼（丹凤清朗眼型 + 高光）
  const drawEye = (ex, flip) => {
    ctx.fillStyle = '#faf6f0';
    ctx.beginPath();
    ctx.ellipse(ex, 118, 14, 6.5, flip * -0.06, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#221c18';
    ctx.beginPath();
    ctx.arc(ex, 118, 5.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.8, 116.2, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#241e1a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ex - 15, 119);
    ctx.quadraticCurveTo(ex, 110, ex + 15, 118);
    ctx.stroke();
  };
  drawEye(95, 1);
  drawEye(161, -1);

  // 鼻梁淡影
  ctx.strokeStyle = 'rgba(155, 105, 72, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(128, 118);
  ctx.lineTo(125, 144);
  ctx.lineTo(132, 146);
  ctx.stroke();

  // 沉稳嘴唇
  ctx.strokeStyle = '#a46452';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(112, 170);
  ctx.quadraticCurveTo(128, 176, 144, 170);
  ctx.stroke();

  // 发际线鬓角（辅助融合）
  ctx.fillStyle = '#1b1917';
  ctx.fillRect(0, 0, 256, 62);
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.quadraticCurveTo(40, 82, 54, 118);
  ctx.lineTo(0, 128);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(256, 60);
  ctx.quadraticCurveTo(216, 82, 202, 118);
  ctx.lineTo(256, 128);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 构造左手太极「剑指」手型（食指中指修长并拢伸直，其余三指内扣） */
function createSwordFingerHand(skinMat) {
  const hand = new THREE.Group();

  // 手掌
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.086, 0.026), skinMat);
  palm.position.y = -0.042;
  hand.add(palm);

  // 食指 & 中指并拢修长前伸（正宗太极剑指！）
  const fingerGeo = new THREE.CapsuleGeometry(0.0105, 0.095, 4, 8);
  const idxFinger = new THREE.Mesh(fingerGeo, skinMat);
  idxFinger.position.set(0.014, -0.132, 0);
  const midFinger = new THREE.Mesh(fingerGeo, skinMat);
  midFinger.position.set(-0.009, -0.138, 0);
  hand.add(idxFinger, midFinger);

  // 弯曲的无名指、小指与按压的拇指
  const curledRing = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.032, 4, 6), skinMat);
  curledRing.rotation.x = Math.PI * 0.52;
  curledRing.position.set(-0.024, -0.078, -0.016);
  const curledPinky = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.026, 4, 6), skinMat);
  curledPinky.rotation.x = Math.PI * 0.52;
  curledPinky.position.set(-0.036, -0.072, -0.014);
  hand.add(curledRing, curledPinky);

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.042, 4, 8), skinMat);
  thumb.position.set(0.016, -0.068, -0.02);
  thumb.rotation.set(0.55, 0, -0.78);
  hand.add(thumb);

  return hand;
}

/** 构造精细分指右手握剑手掌（四指环握剑柄 + 对握大拇指，告别球团手） */
function createGripHand(skinMat) {
  const hand = new THREE.Group();

  // 手背掌体（圆润流线型，自然贴合剑柄）
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), skinMat);
  palm.scale.set(0.82, 1.24, 0.72);
  palm.position.set(0.012, -0.01, 0.018);
  hand.add(palm);

  // 四根并排弯曲环握剑柄的手指（食/中/无名/小指）
  const fingerYs = [0.024, 0.002, -0.02, -0.04];
  const fingerRadii = [0.0105, 0.0105, 0.0098, 0.0088];
  fingerYs.forEach((fy, idx) => {
    const r = fingerRadii[idx];
    // 指根节（向前包裹）
    const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(r, 0.036, 4, 8), skinMat);
    seg1.rotation.x = Math.PI / 2;
    seg1.position.set(-0.016, fy, -0.002);
    // 指尖节（绕过剑柄前侧）
    const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.92, 0.028, 4, 8), skinMat);
    seg2.rotation.z = Math.PI / 2;
    seg2.position.set(0.002, fy, -0.024);
    hand.add(seg1, seg2);
  });

  // 大拇指斜扣护手下方剑柄
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0115, 0.048, 4, 8), skinMat);
  thumb.position.set(0.018, 0.034, -0.015);
  thumb.rotation.set(0.75, 0.25, 0.65);
  hand.add(thumb);

  return hand;
}

/**
 * 第一人称持剑右手臂（带加长月白道袍宽袖 + 暗金云纹护腕 + 分指握剑手），挂于 fpSwordRig 上
 */
export function createFirstPersonSwordArm() {
  const armGroup = new THREE.Group();

  const robeTex = createRobeTexture();
  const robeMat = new THREE.MeshStandardMaterial({ map: robeTex, roughness: 0.82, metalness: 0.04 });
  const cuffMat = new THREE.MeshStandardMaterial({ color: 0x20343c, roughness: 0.65, metalness: 0.15 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xcfa44a, roughness: 0.35, metalness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2bc96, roughness: 0.72 });

  // 精细分指握剑右手（原点为剑柄握点）
  const hand = createGripHand(skinMat);
  hand.position.set(0, -0.005, 0.005);
  armGroup.add(hand);

  // 小臂（沿右下方自然延伸至画面外，杜绝断袖悬空穿帮）
  const forearmGroup = new THREE.Group();
  forearmGroup.position.set(0.012, -0.055, 0.022);
  forearmGroup.rotation.set(0.86, 0.14, -0.18);
  armGroup.add(forearmGroup);

  // 暗青紧口护腕
  const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.054, 0.16, 14), cuffMat);
  bracer.position.y = -0.08;
  forearmGroup.add(bracer);

  // 护腕鎏金边环
  const trim1 = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.0055, 8, 16), goldTrimMat);
  trim1.rotation.x = Math.PI / 2;
  trim1.position.y = -0.01;
  const trim2 = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.0055, 8, 16), goldTrimMat);
  trim2.rotation.x = Math.PI / 2;
  trim2.position.y = -0.155;
  forearmGroup.add(trim1, trim2);

  // 加长宽松月白道袍袖管（总长 0.72m 深入屏幕右下角画外，大动作绝不穿帮）
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.135, 0.72, 16), robeMat);
  sleeve.position.y = -0.51;
  forearmGroup.add(sleeve);

  return armGroup;
}

/**
 * 构建精细多关节第三人称太极宗师角色模型
 * - 真实 1:7.2 修长人体比例、Lathe/Capsule 圆润体型、手绘面部与道髻发冠
 * - 织物暗纹月白道袍 + 背后水墨太极八卦绣纹 + 青玉腰佩 + 4片飘动衣摆 + 飘带发带
 * - 完整分层骨骼（hips / spine / head / 双肩双肘 / 双髋双膝）支持太极弓步、马步、金鸡独立、仆步等全身身法！
 */
export function createDetailedTaijiMaster() {
  const root = new THREE.Group();

  // 共享材质
  const robeTex = createRobeTexture();
  const robeMat = new THREE.MeshStandardMaterial({
    map: robeTex,
    roughness: 0.84,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });
  const trimInkMat = new THREE.MeshStandardMaterial({
    color: 0x1e3038,
    roughness: 0.72,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x263238,
    roughness: 0.88,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe3be98,
    roughness: 0.74,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: createFaceTexture(),
    roughness: 0.7,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1c1a18,
    roughness: 0.62,
  });
  const jadeMat = new THREE.MeshStandardMaterial({
    color: 0x7bc2b2,
    roughness: 0.25,
    metalness: 0.18,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a94e,
    roughness: 0.32,
    metalness: 0.78,
  });
  const shoeSoleMat = new THREE.MeshStandardMaterial({ color: 0xefe9db, roughness: 0.9 });
  const shoeUpperMat = new THREE.MeshStandardMaterial({ color: 0x1d2022, roughness: 0.85 });

  // ===== 1. 骨盆/腰胯根关节 (Hips，y=0.95，支持沉胯马步/仆步) =====
  const hips = new THREE.Group();
  hips.position.y = 0.95;
  root.add(hips);

  // 胯部衔接过渡体（贴合裤腰，避免两腿间露出多余暗块）
  const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.12, 14), pantsMat);
  pelvisMesh.scale.set(1.06, 1, 0.68);
  pelvisMesh.position.y = -0.01;
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // 宽大深青靛蓝束腰锦带
  const sashGeo = new THREE.CylinderGeometry(0.178, 0.182, 0.115, 16);
  const sash = new THREE.Mesh(sashGeo, trimInkMat);
  sash.scale.set(1.12, 1, 0.78);
  sash.position.y = 0.04;
  sash.castShadow = true;
  hips.add(sash);

  // 腰带金丝上下镶边
  [0.095, -0.015].forEach((by) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.007, 8, 22), goldMat);
    band.rotation.x = Math.PI / 2;
    band.scale.set(1.12, 0.78, 1);
    band.position.y = by;
    hips.add(band);
  });

  // 正腰温润青玉腰佩（带微凸玉环）
  const jadePendant = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.016, 16), jadeMat);
  jadePendant.rotation.x = Math.PI / 2;
  jadePendant.position.set(0, 0.035, -0.145);
  hips.add(jadePendant);
  const jadeRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.006, 8, 16), goldMat);
  jadeRing.position.set(0, 0.035, -0.148);
  hips.add(jadeRing);

  // 两根物理飘动的腰间长丝带
  const waistRibbons = [];
  [-0.07, 0.07].forEach((rx, idx) => {
    const piv = new THREE.Group();
    piv.position.set(rx, -0.01, -0.142);
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.44 - idx * 0.06, 0.008), trimInkMat);
    ribbon.position.y = -(0.22 - idx * 0.03);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.04, 0.01), goldMat);
    tip.position.y = -(0.43 - idx * 0.06);
    piv.add(ribbon, tip);
    hips.add(piv);
    waistRibbons.push(piv);
  });

  // 四片独立铰链飘逸道袍下摆（前、后、左、右开衩）
  const robePanels = {};
  function makeRobePanel(name, x, z, w, h, rotY, tintDark = false) {
    const piv = new THREE.Group();
    piv.position.set(x, 0.01, z);
    piv.rotation.y = rotY;
    // 梯形垂坠布片（上窄下阔）
    const shape = new THREE.Shape();
    shape.moveTo(-w * 0.46, 0);
    shape.lineTo(w * 0.46, 0);
    shape.lineTo(w * 0.62, -h);
    shape.lineTo(-w * 0.62, -h);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape, 4);
    const panel = new THREE.Mesh(geo, tintDark ? trimInkMat : robeMat);
    panel.castShadow = true;
    panel.receiveShadow = true;

    // 下摆深青滚边条
    const border = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.24, 0.035), trimInkMat);
    border.position.set(0, -h + 0.018, 0.003);
    panel.add(border);

    piv.add(panel);
    hips.add(piv);
    robePanels[name] = piv;
  }
  makeRobePanel('front', 0, -0.135, 0.34, 0.56, Math.PI);
  makeRobePanel('back', 0, 0.135, 0.38, 0.64, 0);
  makeRobePanel('left', -0.185, 0, 0.24, 0.54, -Math.PI / 2);
  makeRobePanel('right', 0.185, 0, 0.24, 0.54, Math.PI / 2);

  // ===== 2. 上半身脊柱/胸腔 (UpperBody / Spine) =====
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.06;
  hips.add(upperBody);

  // 用 LatheGeometry 车出修长收腰阔肩的武者躯干轮廓（拒绝大砖块！）
  const torsoPts = [
    new THREE.Vector2(0.155, 0.0),
    new THREE.Vector2(0.148, 0.12),
    new THREE.Vector2(0.168, 0.28),
    new THREE.Vector2(0.195, 0.44),
    new THREE.Vector2(0.172, 0.51),
    new THREE.Vector2(0.088, 0.54),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 18);
  torsoGeo.scale(1.18, 1.0, 0.72);
  const torso = new THREE.Mesh(torsoGeo, robeMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  upperBody.add(torso);

  // 中式立领 & 交领右衽深青滚边
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.095, 0.065, 16, 1, true), trimInkMat);
  collar.position.y = 0.555;
  upperBody.add(collar);

  // 胸前斜襟滚边（Y字交领右衽）
  const lapelLeft = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.36, 0.016), trimInkMat);
  lapelLeft.position.set(0.045, 0.37, -0.132);
  lapelLeft.rotation.z = -0.34;
  upperBody.add(lapelLeft);

  const lapelRight = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.24, 0.016), trimInkMat);
  lapelRight.position.set(-0.045, 0.42, -0.13);
  lapelRight.rotation.z = 0.34;
  upperBody.add(lapelRight);

  // 胸前 4 颗精致中式盘扣
  for (let i = 0; i < 4; i++) {
    const frog = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.011, 0.012), goldMat);
    frog.position.set(0.095 - i * 0.008, 0.43 - i * 0.09, -0.138);
    upperBody.add(frog);
  }

  // 背后水墨太极八卦徽纹（第三人称视角绝美点睛！）
  const backEmblem = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.28),
    new THREE.MeshLambertMaterial({
      map: createBackTaijiEmblemTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  backEmblem.position.set(0, 0.32, 0.145);
  upperBody.add(backEmblem);

  // 左右圆润云肩垂褶（让肩膀衔接极其自然）
  [-0.22, 0.22].forEach((sx) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10), robeMat);
    cap.scale.set(1.05, 0.78, 0.92);
    cap.position.set(sx, 0.46, 0);
    cap.castShadow = true;
    upperBody.add(cap);
  });

  // ===== 3. 颈部、精细头颅、道髻玉冠与飘动发带 =====
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.56;
  upperBody.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.1, 12), skinMat);
  neck.position.y = 0.04;
  headPivot.add(neck);

  // 东方修长脸型（朝向 -Z 为正面）
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 16), faceMat);
  headMesh.scale.set(0.92, 1.12, 0.96);
  // Three.js Sphere UV 的中心在 +X/-Z，调整旋转让手绘脸正对 -Z 前方
  headMesh.rotation.y = Math.PI / 2;
  headMesh.position.y = 0.185;
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // 立体微凸鼻梁 + 双耳（侧面剪影更立体）
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.036, 6), skinMat);
  nose.rotation.x = -Math.PI * 0.45;
  nose.position.set(0, 0.178, -0.116);
  headPivot.add(nose);

  [-0.106, 0.106].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), skinMat);
    ear.scale.set(0.45, 1.1, 0.75);
    ear.position.set(ex, 0.18, -0.005);
    headPivot.add(ear);
  });

  // 乌黑长发发罩（微向后倾，露额显眉目，后脑垂发自然） + 后脑束发轮廓
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.124, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.scale.set(0.95, 1.08, 0.99);
  hairCap.rotation.x = 0.36;
  hairCap.position.set(0, 0.198, 0.012);
  headPivot.add(hairCap);

  const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), hairMat);
  backHair.scale.set(0.92, 1.05, 0.72);
  backHair.position.set(0, 0.175, 0.048);
  headPivot.add(backHair);

  // 高束道髻 + 鎏金发冠 + 青玉横簪
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), hairMat);
  bun.scale.set(0.95, 1.15, 0.95);
  bun.position.set(0, 0.34, 0.015);
  headPivot.add(bun);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.046, 0.046, 12), goldMat);
  crown.position.set(0, 0.325, 0.015);
  headPivot.add(crown);

  const hairpin = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.16, 8), jadeMat);
  hairpin.rotation.z = Math.PI / 2;
  hairpin.position.set(0, 0.335, 0.015);
  headPivot.add(hairpin);

  // 脑后飘逸双发带（青碧绸缎双节长飘带，向 +Z 背后飘扬，与月白道袍相得益彰）
  const hairRibbonMat = new THREE.MeshStandardMaterial({
    color: 0x356e78,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const hairRibbons = [];
  [-0.036, 0.036].forEach((hx, idx) => {
    const piv = new THREE.Group();
    piv.position.set(hx, 0.315, 0.072);
    const len1 = 0.32 + idx * 0.05;
    const seg1 = new THREE.Mesh(new THREE.PlaneGeometry(0.038, len1), hairRibbonMat);
    seg1.position.y = -len1 / 2;
    piv.add(seg1);

    // 二段垂尾（金丝镶边，随风轻扬）
    const subPiv = new THREE.Group();
    subPiv.position.y = -len1;
    const len2 = 0.28 + idx * 0.04;
    const seg2 = new THREE.Mesh(new THREE.PlaneGeometry(0.032, len2), hairRibbonMat);
    seg2.position.y = -len2 / 2;
    const tipGold = new THREE.Mesh(new THREE.PlaneGeometry(0.034, 0.03), goldMat);
    tipGold.position.set(0, -len2 + 0.015, 0.002);
    seg2.add(tipGold);
    subPiv.add(seg2);
    piv.add(subPiv);

    headPivot.add(piv);
    hairRibbons.push({ root: piv, tail: subPiv });
  });

  // ===== 4. 双臂双关节（肩 -> 上臂宽袖 -> 肘 -> 护腕小臂 -> 剑指 / 握剑） =====
  function createArm(isRight) {
    const side = isRight ? 1 : -1;
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.245, 0.46, 0);
    upperBody.add(shoulder);

    // 上臂宽松道袍袖
    const upperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 0.29, 12), robeMat);
    upperSleeve.position.y = -0.145;
    upperSleeve.castShadow = true;
    shoulder.add(upperSleeve);

    // 肘关节
    const elbow = new THREE.Group();
    elbow.position.y = -0.285;
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), robeMat);
    elbow.add(elbowJoint);

    // 小臂前半宽袖 + 暗青紧口护腕 + 金边
    const lowerSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.052, 0.14, 12), robeMat);
    lowerSleeve.position.y = -0.068;
    lowerSleeve.castShadow = true;
    elbow.add(lowerSleeve);

    const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.13, 12), trimInkMat);
    bracer.position.y = -0.19;
    bracer.castShadow = true;
    elbow.add(bracer);

    const cuffGold = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.0045, 8, 14), goldMat);
    cuffGold.rotation.x = Math.PI / 2;
    cuffGold.position.y = -0.25;
    elbow.add(cuffGold);

    // 手腕节点
    const wrist = new THREE.Group();
    wrist.position.y = -0.265;
    elbow.add(wrist);

    if (isRight) {
      wrist.add(createGripHand(skinMat));
    } else {
      wrist.add(createSwordFingerHand(skinMat));
    }

    return { shoulder, elbow, wrist };
  }

  const leftArm = createArm(false);
  const rightArm = createArm(true);

  // 七星太极剑正握挂在右手腕（严格按右手坐标系：剑尖顺手腕指向前方偏上，红穗自然下垂）
  const sword = createTaijiSword(1.06);
  sword.root.position.set(0, -0.045, -0.025);
  sword.root.rotation.set(-Math.PI * 0.72, 0, 0);
  rightArm.wrist.add(sword.root);

  // ===== 5. 双腿双关节（髋 -> 宽裤大腿 -> 膝 -> 绑腿小腿 -> 千层底云头布鞋） =====
  function createLeg(isRight) {
    const side = isRight ? 1 : -1;
    const hip = new THREE.Group();
    hip.position.set(side * 0.11, -0.04, 0);
    hips.add(hip);

    // 练功宽松灯笼大腿裤
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.088, 0.42, 12), pantsMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    // 膝关节
    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), pantsMat);
    knee.add(kneeCap);

    // 膝下宽松收口裤 + 干练武者绑腿
    const upperShin = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.056, 0.2, 12), pantsMat);
    upperShin.position.y = -0.1;
    upperShin.castShadow = true;
    knee.add(upperShin);

    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.044, 0.21, 12), trimInkMat);
    wrap.position.y = -0.295;
    wrap.castShadow = true;
    knee.add(wrap);

    // 绑腿缠带细节环
    [-0.23, -0.29, -0.35].forEach((wy) => {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.004, 6, 12), goldMat);
      strap.rotation.x = Math.PI / 2;
      strap.position.y = wy;
      knee.add(strap);
    });

    // 脚踝 + 传统千层底中式布鞋
    const ankle = new THREE.Group();
    ankle.position.y = -0.415;
    knee.add(ankle);

    // 白色千层厚鞋底
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.024, 0.225), shoeSoleMat);
    sole.position.set(0, -0.05, -0.042);
    ankle.add(sole);

    // 黑色布鞋帮 + 圆润鞋头
    const upperShoe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.048, 0.16), shoeUpperMat);
    upperShoe.position.set(0, -0.018, -0.015);
    upperShoe.castShadow = true;
    ankle.add(upperShoe);

    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), shoeUpperMat);
    toe.scale.set(1, 0.56, 1.25);
    toe.position.set(0, -0.024, -0.105);
    ankle.add(toe);

    return { hip, knee, ankle };
  }

  const leftLeg = createLeg(false);
  const rightLeg = createLeg(true);

  return {
    root,
    hips,
    upperBody,
    headPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    robePanels,
    waistRibbons,
    hairRibbons,
    sword,
  };
}

/**
 * 依据当前招式、移动速度、蹲伏状态实时驱动全身多关节太极身法与布料飘动
 * 坐标系约定（人物朝向 -Z，上方 +Y，右侧 +X）：
 * - 肢体自然下垂为 -Y；绕 X 轴正旋转 (+X) 使其向前 (-Z) 抬起，负旋转 (-X) 使其向后 (+Z) 摆动。
 * - 肘关节向前弯折为 elbow.x > 0；膝关节向后弯折为 knee.x < 0。
 */
export function updateTaijiMasterAnimation(avatar, {
  dt,
  rawTime,
  hSpeed,
  bobTime,
  grounded,
  crouching,
  activeMove,
  swordRot,
  bodyYaw,
}) {
  const k = Math.min(1, dt * 11);
  const lerp = THREE.MathUtils.lerp;

  // 目标骨骼参数
  let hipsY = 0.95;
  let spinePitch = 0.04;
  let spineYaw = bodyYaw;
  let spineRoll = 0;

  // 站立太极起势微屈膝（正 X 抬腿前伸，负 X 屈膝后折）
  let lHipX = 0.14, lHipZ = -0.1, lKneeX = -0.24;
  let rHipX = -0.08, rHipZ = 0.1, rKneeX = -0.2;

  // 左手太极剑指默认位置（前抬微曲肘，剑指优雅护于胸前左侧）
  let lShX = 0.55 + Math.sin(rawTime * 2.0) * 0.06;
  let lShY = -0.22;
  let lShZ = -0.34;
  let lElbX = 1.05;

  // 右手持剑手臂默认：优雅前伸抱剑（shoulder.x + elbow.x ≈ +1.25 rad，剑尖指向正前斜上方！）
  let rShX = 0.65 + Math.sin(rawTime * 1.9) * 0.04;
  let rShY = 0.18;
  let rShZ = 0.22;
  let rElbX = 0.68;
  let rWristX = 0;
  let rWristZ = 0;

  const isMoving = grounded && hSpeed > 0.45;

  if (crouching) {
    // 蹲伏：稳健太极低马步
    hipsY = 0.66;
    spinePitch = -0.14;
    lHipX = 0.72; lHipZ = -0.32; lKneeX = -1.28;
    rHipX = 0.72; rHipZ = 0.32; rKneeX = -1.28;
  } else if (!grounded) {
    // 腾空轻功提膝姿态
    hipsY = 0.96;
    spinePitch = -0.08;
    lHipX = 0.85; lKneeX = -1.25;
    rHipX = 0.28; rKneeX = -0.58;
  } else if (isMoving) {
    // 真实屈膝抬腿迈步
    const s = Math.sin(bobTime);
    const c = Math.cos(bobTime);
    hipsY = 0.92 + Math.abs(c) * 0.04;
    spinePitch = -0.08 - Math.min(0.06, hSpeed * 0.008);
    lHipX = s * 0.62;
    lKneeX = -Math.max(0.08, -c * 0.75 + 0.32);
    rHipX = -s * 0.62;
    rKneeX = -Math.max(0.08, c * 0.75 + 0.32);
  } else {
    // 站立呼吸微沉
    hipsY = 0.93 + Math.sin(rawTime * 1.9) * 0.015;
  }

  // 根据每一招太极剑精调全身骨骼与正握剑路（确保剑尖精准指向目标、绝不插地！）
  if (activeMove) {
    const id = activeMove.def.id;
    const t = Math.min(1, activeMove.elapsed / activeMove.def.duration);
    const s = Math.sin(t * Math.PI);

    if (id === 'combo1') {
      // 并步点剑：弓步前探，右臂舒展前平点剑（剑尖直指前方略上）
      if (!isMoving) {
        hipsY -= s * 0.14;
        lHipX = 0.62 * s + 0.12; lKneeX = -0.92 * s - 0.2;
        rHipX = -0.45 * s - 0.08; rKneeX = -0.18;
      }
      spinePitch = -0.18 * s;
      rShX = 0.75 + s * 0.82;
      rShY = 0.1 - s * 0.18;
      rShZ = 0.18 - s * 0.12;
      rElbX = 0.65 - s * 0.55;
      rWristX = -0.15 * s;
      lShX = 0.25 - s * 0.65; lShZ = -0.4 - s * 0.65; lElbX = 0.45;
    } else if (id === 'combo2') {
      // 独立上刺：左膝高提金鸡独立，右臂由低斜向上刺穿长空（剑尖昂扬直指斜上方！）
      if (!isMoving) {
        hipsY += s * 0.04;
        lHipX = 1.28 * s; lKneeX = -1.48 * s;
        rHipX = -0.05; rKneeX = -0.12;
      }
      spinePitch = 0.08 * s;
      rShX = 0.65 + s * 1.48;
      rShY = 0.35 - t * 0.65;
      rShZ = 0.32 - s * 0.25;
      rElbX = 0.55 - s * 0.42;
      rWristX = 0.22 * s;
      lShX = 1.85 * s + 0.4; lShZ = -0.45; lElbX = 0.95;
    } else if (id === 'combo3') {
      // 斜飞势·撩剑：顺势由右下斜撩至左上，划出大弧
      const sweep = -1 + t * 2;
      spineRoll = s * 0.1;
      rShX = 0.85 + s * 0.78;
      rShY = -sweep * 0.92;
      rShZ = 0.45 + sweep * 0.35;
      rElbX = 0.32;
      lShX = 1.15 * s + 0.35; lShZ = -0.55 - s * 0.45; lElbX = 0.65;
    } else if (id === 'combo4' || id === 'skill1') {
      // 青龙出水 / 仙人指路：先收蓄势再顺剑平刺，剑尖水平直刺前方靶心
      const thrust = t < 0.25 ? -(t / 0.25) * 0.35 : Math.sin(((t - 0.25) / 0.75) * Math.PI);
      if (!isMoving) {
        hipsY -= Math.max(0, thrust) * 0.16;
        lHipX = 0.68 * Math.max(0, thrust) + 0.1; lKneeX = -0.98 * Math.max(0, thrust) - 0.2;
        rHipX = -0.5 * Math.max(0, thrust) - 0.1; rKneeX = -0.16;
      }
      spinePitch = -0.22 * Math.max(0, thrust);
      rShX = 0.85 + thrust * 0.72;
      rShY = 0.05;
      rShZ = 0.12;
      rElbX = Math.max(0.08, 0.85 - thrust * 0.78);
      rWristX = -0.22 * Math.max(0, thrust);
      lShX = 0.2 - Math.max(0, thrust) * 0.85; lShZ = -0.35 - Math.max(0, thrust) * 0.75; lElbX = 0.35;
    } else if (id === 'skill2') {
      // 大魁星·劈剑：先提膝高举亮剑（剑指苍穹），再迅猛顺势前劈（剑锋平斩前方）
      const lift = t < 0.38 ? t / 0.38 : Math.max(0, 1 - (t - 0.38) / 0.28);
      const slash = t < 0.38 ? 0 : Math.min(1, (t - 0.38) / 0.34);
      if (!isMoving) {
        hipsY += lift * 0.05 - slash * 0.14;
        lHipX = 1.25 * lift + 0.45 * slash; lKneeX = -1.45 * lift - 0.7 * slash;
        rHipX = -0.25 * slash; rKneeX = -0.18;
      }
      spinePitch = 0.1 * lift - 0.22 * slash;
      rShX = 0.75 + lift * 1.85 + slash * 0.45;
      rShY = 0.08;
      rShZ = 0.15;
      rElbX = 0.45 * lift + 0.18;
      rWristX = 0.35 * lift - 0.3 * slash;
      lShX = 1.95 * lift + 0.45; lShZ = -0.5; lElbX = 0.85;
    } else if (id === 'skill3') {
      // 燕子抄水：大幅沉胯低身，右臂平展由右向左横扫掠过（剑身水平横扫绝不扎地！）
      const sweep = -1 + t * 2;
      hipsY -= s * 0.24;
      spinePitch = -0.28 * s;
      if (!isMoving) {
        lHipX = 0.55 * s; lHipZ = -0.52 * s; lKneeX = -0.95 * s;
        rHipX = 0.28 * s; rHipZ = 0.46 * s; rKneeX = -0.45 * s;
      }
      rShX = 1.05 + s * 0.32;
      rShY = -sweep * 1.05;
      rShZ = 0.65;
      rElbX = 0.25;
      rWristZ = 0.75 * s;
      lShX = 0.75; lShZ = -0.95 * s - 0.35; lElbX = 0.45;
    } else if (id === 'parry' || id === 'skill4') {
      // 太极云剑化劲 / 左右拦扫：马步稳扎，右手在身前立圆画太极，左手剑指紧随护腕
      const ang = t * Math.PI * 2;
      if (!isMoving) {
        hipsY -= s * 0.16;
        lHipX = 0.45 * s; lHipZ = -0.28 * s; lKneeX = -0.82 * s;
        rHipX = 0.45 * s; rHipZ = 0.28 * s; rKneeX = -0.82 * s;
      }
      rShX = 1.15 + Math.sin(ang) * 0.45;
      rShY = Math.cos(ang) * 0.68;
      rShZ = 0.25 + Math.cos(ang) * 0.28;
      rElbX = 0.42;
      rWristZ = -Math.sin(ang) * 0.55;
      lShX = 1.05 + Math.sin(ang) * 0.3;
      lShY = -0.35 + Math.cos(ang) * 0.3;
      lShZ = 0.15;
      lElbX = 0.95;
    } else if (id === 'skill5') {
      // 海底捞月：先沉身前探，再顺势向上撩起直指苍穹（剑尖高高挑起！）
      const rise = t;
      hipsY += (rise - 0.45) * 0.16;
      spinePitch = -0.22 * (1 - rise) + 0.12 * rise;
      rShX = 0.65 + rise * 1.75;
      rShY = 0.2 - rise * 0.35;
      rShZ = 0.22;
      rElbX = 0.35 - rise * 0.2;
      rWristX = -0.25 + rise * 0.65;
      lShX = 0.65 + rise * 1.2; lShZ = -0.45 - s * 0.45; lElbX = 0.65;
    } else if (id === 'flourish') {
      // 太极挽剑花：身姿挺拔，右臂斜前展，手腕灵巧挽转剑花
      rShX = 1.08;
      rShY = 0.25 + Math.sin(t * Math.PI * 2) * 0.22;
      rShZ = 0.3;
      rElbX = 0.48;
      rWristZ = t * Math.PI * 4;
      lShX = 0.85; lShZ = -0.45; lElbX = 1.15;
    }
  }

  // 平滑插值到各关节
  avatar.hips.position.y = lerp(avatar.hips.position.y, hipsY, k);
  avatar.upperBody.rotation.x = lerp(avatar.upperBody.rotation.x, spinePitch, k);
  avatar.upperBody.rotation.y = lerp(avatar.upperBody.rotation.y, spineYaw, k);
  avatar.upperBody.rotation.z = lerp(avatar.upperBody.rotation.z, spineRoll, k);

  // 头部自然平视前方
  avatar.headPivot.rotation.y = lerp(avatar.headPivot.rotation.y, -spineYaw * 0.55, k);
  avatar.headPivot.rotation.x = lerp(avatar.headPivot.rotation.x, -spinePitch * 0.5, k);

  // 双腿关节
  avatar.leftLeg.hip.rotation.x = lerp(avatar.leftLeg.hip.rotation.x, lHipX, k);
  avatar.leftLeg.hip.rotation.z = lerp(avatar.leftLeg.hip.rotation.z, lHipZ, k);
  avatar.leftLeg.knee.rotation.x = lerp(avatar.leftLeg.knee.rotation.x, lKneeX, k);

  avatar.rightLeg.hip.rotation.x = lerp(avatar.rightLeg.hip.rotation.x, rHipX, k);
  avatar.rightLeg.hip.rotation.z = lerp(avatar.rightLeg.hip.rotation.z, rHipZ, k);
  avatar.rightLeg.knee.rotation.x = lerp(avatar.rightLeg.knee.rotation.x, rKneeX, k);

  // 左臂（太极剑指）
  avatar.leftArm.shoulder.rotation.x = lerp(avatar.leftArm.shoulder.rotation.x, lShX, k);
  avatar.leftArm.shoulder.rotation.y = lerp(avatar.leftArm.shoulder.rotation.y, lShY, k);
  avatar.leftArm.shoulder.rotation.z = lerp(avatar.leftArm.shoulder.rotation.z, lShZ, k);
  avatar.leftArm.elbow.rotation.x = lerp(avatar.leftArm.elbow.rotation.x, lElbX, k);

  // 右臂（持剑）与手腕
  avatar.rightArm.shoulder.rotation.x = lerp(avatar.rightArm.shoulder.rotation.x, rShX, k);
  avatar.rightArm.shoulder.rotation.y = lerp(avatar.rightArm.shoulder.rotation.y, rShY, k);
  avatar.rightArm.shoulder.rotation.z = lerp(avatar.rightArm.shoulder.rotation.z, rShZ, k);
  avatar.rightArm.elbow.rotation.x = lerp(avatar.rightArm.elbow.rotation.x, rElbX, k);
  avatar.rightArm.wrist.rotation.x = lerp(avatar.rightArm.wrist.rotation.x, rWristX, k);
  avatar.rightArm.wrist.rotation.z = lerp(avatar.rightArm.wrist.rotation.z, rWristZ, k);

  // 道袍下摆、腰带飘带、脑后双节青白发带物理飘扬
  const breeze = Math.sin(rawTime * 2.8) * 0.06;
  const moveBillow = Math.min(0.45, hSpeed * 0.055) + (activeMove ? 0.18 : 0);
  const legSpread = Math.max(Math.abs(lHipX), Math.abs(rHipX)) * 0.38;

  // 后衣摆与脑后发带均绕 X 轴负旋转，使垂片自然向 +Z（背后）飘扬
  avatar.robePanels.back.rotation.x = lerp(avatar.robePanels.back.rotation.x, -(0.14 + moveBillow * 0.9 + breeze), k);
  avatar.robePanels.front.rotation.x = lerp(avatar.robePanels.front.rotation.x, 0.08 + legSpread + breeze * 0.5, k);
  avatar.robePanels.left.rotation.z = lerp(avatar.robePanels.left.rotation.z, -(0.12 + moveBillow * 0.4 + Math.abs(lHipZ)), k);
  avatar.robePanels.right.rotation.z = lerp(avatar.robePanels.right.rotation.z, 0.12 + moveBillow * 0.4 + Math.abs(rHipZ), k);

  avatar.waistRibbons.forEach((r, i) => {
    r.rotation.x = 0.12 + legSpread * 0.7 + Math.sin(rawTime * 4.5 + i * 1.4) * (0.08 + moveBillow * 0.35);
    r.rotation.z = Math.cos(rawTime * 3.8 + i) * (0.06 + moveBillow * 0.25);
  });

  avatar.hairRibbons.forEach((hr, i) => {
    const wave = Math.sin(rawTime * 4.8 + i * 1.4);
    hr.root.rotation.x = -(0.36 + moveBillow * 1.15 + wave * 0.14);
    hr.root.rotation.z = (i === 0 ? -0.18 : 0.18) + Math.cos(rawTime * 3.9 + i) * (0.1 + moveBillow * 0.35);
    hr.tail.rotation.x = -(0.22 + Math.sin(rawTime * 5.6 + i * 1.4 - 0.8) * 0.24);
    hr.tail.rotation.z = Math.cos(rawTime * 4.4 + i - 0.6) * 0.18;
  });

  // 剑穗物理摆动
  const swingStrength = activeMove ? 0.52 : 0.14;
  avatar.sword.tasselPivot.rotation.x = Math.sin(rawTime * 7.5) * swingStrength + 0.2;
  avatar.sword.tasselPivot.rotation.z = Math.cos(rawTime * 6.2) * swingStrength;
}
