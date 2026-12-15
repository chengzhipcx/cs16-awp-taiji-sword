import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, crisp = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (crisp) {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
  }
  tex.anisotropy = 4;
  return tex;
}

function addGoldSrcNoise(ctx, w, h, amount = 14) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amount * 2;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

/** CS 1.6 沙漠砂岩沙地 (awp_india / de_dust 风格) */
export function createSandTexture(repeatX = 12, repeatY = 24) {
  const { c, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#c8aa78';
  ctx.fillRect(0, 0, 128, 128);

  // 柔和沙纹与石板缝
  for (let y = 0; y < 128; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(150, 118, 72, 0.18)' : 'rgba(232, 206, 155, 0.12)';
    ctx.fillRect(0, y, 128, 4);
  }
  // 砂岩方砖大格
  ctx.strokeStyle = 'rgba(105, 82, 50, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 62, 62);
  ctx.strokeRect(65, 1, 62, 62);
  ctx.strokeRect(1, 65, 62, 62);
  ctx.strokeRect(65, 65, 62, 62);

  addGoldSrcNoise(ctx, 128, 128, 13);
  return finalizeTexture(c, repeatX, repeatY);
}

/** CS 1.6 经典砂岩砖墙 (awp_india 围墙与高台墙) */
export function createSandstoneWallTexture(repeatX = 6, repeatY = 2) {
  const { c, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#b99a6b';
  ctx.fillRect(0, 0, 128, 128);

  const rows = 4;
  const rh = 128 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 32;
    for (let x = -32; x < 128; x += 64) {
      const shade = (Math.random() - 0.5) * 18;
      ctx.fillStyle = `rgb(${182 + shade}, ${152 + shade * 0.85}, ${106 + shade * 0.7})`;
      ctx.fillRect(x + offset + 2, r * rh + 2, 60, rh - 4);
      // 砖面高光边缘
      ctx.fillStyle = 'rgba(245, 224, 184, 0.22)';
      ctx.fillRect(x + offset + 2, r * rh + 2, 60, 2);
      // 砖缝阴影
      ctx.fillStyle = 'rgba(72, 54, 34, 0.45)';
      ctx.fillRect(x + offset, r * rh, 64, 2);
      ctx.fillRect(x + offset, r * rh, 2, rh);
    }
  }
  // 底部轻微风化暗斑
  const grad = ctx.createLinearGradient(0, 96, 0, 128);
  grad.addColorStop(0, 'rgba(70, 52, 32, 0)');
  grad.addColorStop(1, 'rgba(70, 52, 32, 0.3)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 96, 128, 32);

  addGoldSrcNoise(ctx, 128, 128, 12);
  return finalizeTexture(c, repeatX, repeatY);
}

/** CS 1.6 石砌地台/斜坡表面 */
export function createStonePlatformTexture(repeatX = 2, repeatY = 4) {
  const { c, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#9e8e74';
  ctx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const v = (Math.random() - 0.5) * 16;
      ctx.fillStyle = `rgb(${156 + v}, ${142 + v}, ${118 + v})`;
      ctx.fillRect(i * 32 + 1, j * 32 + 1, 30, 30);
    }
  }
  ctx.strokeStyle = 'rgba(65, 56, 44, 0.45)';
  ctx.lineWidth = 2;
  for (let k = 0; k <= 128; k += 32) {
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(k, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, k);
    ctx.lineTo(128, k);
    ctx.stroke();
  }
  addGoldSrcNoise(ctx, 128, 128, 11);
  return finalizeTexture(c, repeatX, repeatY);
}

/** CS 1.6 最标志性的军需木箱 (Crate) */
export function createCrateTexture(stamp = 'AWP-1.6') {
  const { c, ctx } = makeCanvas(128, 128);
  // 木板底色
  ctx.fillStyle = '#9a7144';
  ctx.fillRect(0, 0, 128, 128);

  // 水平木板条
  for (let y = 0; y < 128; y += 16) {
    const shade = (Math.random() - 0.5) * 14;
    ctx.fillStyle = `rgb(${154 + shade}, ${113 + shade * 0.8}, ${68 + shade * 0.6})`;
    ctx.fillRect(0, y, 128, 15);
    ctx.fillStyle = 'rgba(54, 34, 16, 0.55)';
    ctx.fillRect(0, y + 15, 128, 1);
  }

  // 对角加固木条
  ctx.save();
  ctx.strokeStyle = '#7e5932';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(14, 14);
  ctx.lineTo(114, 114);
  ctx.stroke();
  ctx.strokeStyle = '#5a3d1f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 10);
  ctx.lineTo(118, 108);
  ctx.moveTo(10, 20);
  ctx.lineTo(108, 118);
  ctx.stroke();
  ctx.restore();

  // 外框加固木条
  ctx.strokeStyle = '#77532d';
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, 112, 112);

  // 黑色铁钉角扣
  ctx.fillStyle = '#332920';
  const corners = [
    [6, 6],
    [114, 6],
    [6, 114],
    [114, 114],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillRect(cx, cy, 8, 8);
  }

  // 复古军需黑墨喷字
  ctx.fillStyle = 'rgba(28, 22, 16, 0.62)';
  ctx.font = 'bold 14px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(stamp, 64, 105);

  addGoldSrcNoise(ctx, 128, 128, 10);
  return finalizeTexture(c, 1, 1);
}

/** 场地中央石刻太极八卦练武地砖阵 */
export function createTaijiFloorTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;
  const R = 216;

  // 外圈石刻八卦环
  ctx.beginPath();
  ctx.arc(cx, cy, R + 28, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(138, 116, 82, 0.55)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(66, 52, 34, 0.72)';
  ctx.stroke();

  // 八卦卦象刻痕
  const trigrams = [
    [1, 1, 1],
    [0, 1, 1],
    [1, 0, 1],
    [0, 0, 1],
    [1, 1, 0],
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, 0],
  ];
  ctx.strokeStyle = 'rgba(54, 42, 26, 0.8)';
  ctx.lineWidth = 5;
  trigrams.forEach((tri, idx) => {
    const a = (idx * Math.PI) / 4;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    tri.forEach((solid, line) => {
      const y = -(R + 8 + line * 8);
      if (solid) {
        ctx.beginPath();
        ctx.moveTo(-22, y);
        ctx.lineTo(22, y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-22, y);
        ctx.lineTo(-4, y);
        ctx.moveTo(4, y);
        ctx.lineTo(22, y);
        ctx.stroke();
      }
    });
    ctx.restore();
  });

  // 阴阳双鱼本体（自然做旧石雕色）
  const r = R - 18;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // 阳面（浅砂白）
  ctx.fillStyle = 'rgba(232, 218, 186, 0.86)';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // 阴面（墨石青灰）
  ctx.fillStyle = 'rgba(42, 46, 42, 0.84)';
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
  ctx.arc(cx, cy + r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true);
  ctx.arc(cx, cy - r / 2, r / 2, Math.PI / 2, -Math.PI / 2, false);
  ctx.closePath();
  ctx.fill();

  // 鱼眼
  ctx.beginPath();
  ctx.arc(cx, cy - r / 2, r / 7.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(232, 218, 186, 0.9)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy + r / 2, r / 7.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(42, 46, 42, 0.88)';
  ctx.fill();
  ctx.restore();

  // 阴阳外环刻线
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(66, 52, 34, 0.78)';
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** CS 练枪经典人形狙击标靶贴图 */
export function createTargetTexture() {
  const { c, ctx } = makeCanvas(256, 384);
  ctx.fillStyle = '#d9caa5';
  ctx.fillRect(0, 0, 256, 384);

  // 木板边框
  ctx.strokeStyle = '#5e4427';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 244, 372);

  // 人形剪影
  ctx.fillStyle = '#2d312c';
  // 头
  ctx.beginPath();
  ctx.arc(128, 76, 34, 0, Math.PI * 2);
  ctx.fill();
  // 躯干
  ctx.beginPath();
  ctx.moveTo(56, 134);
  ctx.quadraticCurveTo(128, 114, 200, 134);
  ctx.lineTo(212, 340);
  ctx.lineTo(44, 340);
  ctx.closePath();
  ctx.fill();

  // 爆头红心圈
  ctx.strokeStyle = '#e74c3c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 76, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(128, 76, 8, 0, Math.PI * 2);
  ctx.fill();

  // 胸口同心环
  const rings = [58, 40, 22];
  rings.forEach((rad, i) => {
    ctx.strokeStyle = i === 2 ? '#f6b93b' : '#f1e7cc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 210, rad, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 标号
  ctx.fillStyle = '#4b3b24';
  ctx.font = 'bold 20px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AWP TARGET', 128, 366);

  addGoldSrcNoise(ctx, 256, 384, 8);
  return finalizeTexture(c, 1, 1, false);
}

/** 沙漠晴空 CS 1.6 天空穹顶纹理 */
export function createSkyTexture() {
  const { c, ctx } = makeCanvas(512, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#4f7ea8');
  grad.addColorStop(0.36, '#84abc9');
  grad.addColorStop(0.62, '#d9c59b');
  grad.addColorStop(0.76, '#e8cf9b');
  grad.addColorStop(1.0, '#c29f6d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // 淡薄云丝
  ctx.fillStyle = 'rgba(255, 248, 232, 0.25)';
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * 512;
    const y = 30 + Math.random() * 95;
    const w = 45 + Math.random() * 95;
    const h = 6 + Math.random() * 14;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 远山沙漠剪影
  ctx.fillStyle = 'rgba(164, 134, 92, 0.6)';
  ctx.beginPath();
  ctx.moveTo(0, 198);
  for (let x = 0; x <= 512; x += 24) {
    const h = 165 + Math.sin(x * 0.03) * 14 + Math.cos(x * 0.07) * 8;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(512, 256);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
