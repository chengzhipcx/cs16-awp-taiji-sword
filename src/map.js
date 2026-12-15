import * as THREE from 'three';
import {
  createSandTexture,
  createSandstoneWallTexture,
  createStonePlatformTexture,
  createCrateTexture,
  createTaijiFloorTexture,
  createSkyTexture,
} from './textures.js';
import { createCsEnemyCharacter } from './enemies.js';

export const MAP_BOUNDS = {
  minX: -18.4,
  maxX: 18.4,
  minZ: -41.4,
  maxZ: 41.4,
};

/**
 * 构建 CS 1.6 经典练狙场 (awp_india × awp_map 风格)
 * 返回场景物件、碰撞箱、斜坡定义、标靶列表、狙击炮台点位及雷达轮廓
 */
export function buildAwpTaijiMap(scene) {
  const colliders = []; // { minX, maxX, minY, maxY, minZ, maxZ, surface }
  const ramps = []; // { minX, maxX, minZ, maxZ, yStart, yEnd, axis: 'z', dir: 1|-1, surface }
  const radarShapes = []; // 用于左上角 CS 雷达绘制 { x, z, w, d, color }
  const targets = []; // 可击倒/复原的 CS 标靶
  const sniperPoints = []; // AWP 自动狙击点位

  // 天空穹顶
  const skyGeo = new THREE.SphereGeometry(220, 32, 20);
  const skyMat = new THREE.MeshBasicMaterial({
    map: createSkyTexture(),
    side: THREE.BackSide,
    fog: false,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // 沙漠暖调雾气（经典 GoldSrc 远景空气感）
  scene.fog = new THREE.FogExp2(0xd8c39b, 0.0068);

  // 光照：沙漠晴空直射太阳 + 半球天光
  const hemiLight = new THREE.HemisphereLight(0xffe9c2, 0x8f744c, 0.95);
  scene.add(hemiLight);

  const sun = new THREE.DirectionalLight(0xfff1d0, 1.35);
  sun.position.set(36, 54, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 160;
  sun.shadow.camera.left = -52;
  sun.shadow.camera.right = 52;
  sun.shadow.camera.top = 52;
  sun.shadow.camera.bottom = -52;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // 共享材质
  const sandMat = new THREE.MeshLambertMaterial({ map: createSandTexture(14, 30) });
  const wallLongMat = new THREE.MeshLambertMaterial({ map: createSandstoneWallTexture(18, 3) });
  const wallShortMat = new THREE.MeshLambertMaterial({ map: createSandstoneWallTexture(9, 3) });
  const pillarMat = new THREE.MeshLambertMaterial({ map: createSandstoneWallTexture(2, 2) });
  const platformMat = new THREE.MeshLambertMaterial({ map: createStonePlatformTexture(3, 5) });
  const rampMat = new THREE.MeshLambertMaterial({ map: createStonePlatformTexture(2, 3) });
  const crateMatA = new THREE.MeshLambertMaterial({ map: createCrateTexture('AWP-1.6') });
  const crateMatB = new THREE.MeshLambertMaterial({ map: createCrateTexture('TAIJI') });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0x866d4a });

  // 辅助函数：添加带碰撞体的方块
  function addBox(x, y, z, w, h, d, mat, surface = 'stone', radarColor = null) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    colliders.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minY: y,
      maxY: y + h,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      surface,
    });

    if (radarColor) {
      radarShapes.push({ x, z, w, d, color: radarColor });
    }
    return mesh;
  }

  // 辅助函数：添加实体楔形斜坡（沿 Z 轴爬升）
  function addRampZ(x, zCenter, width, length, height, climbPositiveZ) {
    // 自定义楔形几何体
    const hw = width / 2;
    const hl = length / 2;
    const y0 = climbPositiveZ ? 0 : height;
    const y1 = climbPositiveZ ? height : 0;

    // 用 ExtrudeGeometry 或自定义 BufferGeometry 生成精准斜坡
    const shape = new THREE.Shape();
    shape.moveTo(-hl, 0);
    shape.lineTo(hl, 0);
    if (climbPositiveZ) {
      shape.lineTo(hl, height);
    } else {
      shape.lineTo(-hl, height);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
    // shape 在 XY 平面，depth 在 +Z；旋转使其沿 Z 延伸，宽沿 X
    geo.translate(0, 0, -hw);
    geo.rotateY(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, rampMat);
    mesh.position.set(x, 0, zCenter);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    ramps.push({
      minX: x - hw,
      maxX: x + hw,
      minZ: zCenter - hl,
      maxZ: zCenter + hl,
      yStart: y0,
      yEnd: y1,
      surface: 'stone',
    });

    radarShapes.push({ x, z: zCenter, w: width, d: length, color: 'rgba(195, 178, 128, 0.45)' });
  }

  // ===== 1. 地面 + 中央太极八卦石刻阵 =====
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 86), sandMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const taijiDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(11.6, 11.6),
    new THREE.MeshLambertMaterial({
      map: createTaijiFloorTexture(),
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  taijiDisc.rotation.x = -Math.PI / 2;
  taijiDisc.position.set(0, 0.015, 0);
  taijiDisc.receiveShadow = true;
  scene.add(taijiDisc);

  // ===== 2. 四周高耸砂岩围墙 + 顶部压檐 =====
  const wallH = 12.5;
  addBox(-19.5, 0, 0, 1.2, wallH, 86, wallLongMat, 'stone');
  addBox(19.5, 0, 0, 1.2, wallH, 86, wallLongMat, 'stone');
  addBox(0, 0, -42.5, 40.2, wallH, 1.2, wallShortMat, 'stone');
  addBox(0, 0, 42.5, 40.2, wallH, 1.2, wallShortMat, 'stone');

  // 围墙压檐装饰（增强 1.6 建筑立体感）
  const capGeoLong = new THREE.BoxGeometry(1.8, 0.55, 86.6);
  const capGeoShort = new THREE.BoxGeometry(40.8, 0.55, 1.8);
  [-19.5, 19.5].forEach((wx) => {
    const cap = new THREE.Mesh(capGeoLong, trimMat);
    cap.position.set(wx, wallH + 0.25, 0);
    scene.add(cap);
  });
  [-42.5, 42.5].forEach((wz) => {
    const cap = new THREE.Mesh(capGeoShort, trimMat);
    cap.position.set(0, wallH + 0.25, wz);
    scene.add(cap);
  });

  // ===== 3. 对称二层狙击高台 & 标志性斜坡 (awp_india 精髓!) =====
  const deckH = 3.2;
  // 四角高台：左南、右南、左北、右北
  const deckPositions = [
    { side: -1, end: 1 },  // 左南 (CT 左侧)
    { side: 1, end: 1 },   // 右南 (CT 右侧)
    { side: -1, end: -1 }, // 左北 (T 左侧)
    { side: 1, end: -1 },  // 右北 (T 右侧)
  ];

  deckPositions.forEach(({ side, end }) => {
    const x = side * 15.6;
    const zDeck = end * 25.5;
    // 主高台地基
    addBox(x, 0, zDeck, 6.4, deckH, 13.0, platformMat, 'stone', 'rgba(180, 165, 130, 0.55)');

    // 靠中场方向宽斜坡：从 z = end * 19.0 坡向 z = end * 11.0
    const rampZ = end * 15.0;
    addRampZ(x, rampZ, 5.2, 8.0, deckH, end === 1);

    // 高台临场半身狙击掩体墙（高度 1.15m，可站起对狙/蹲下躲枪）
    const innerX = side * 12.75;
    addBox(innerX, deckH, zDeck - end * 1.2, 0.65, 1.15, 7.6, pillarMat, 'stone', 'rgba(220, 185, 110, 0.85)');

    // 高台尽头标志性补给木箱
    addBox(x + side * 1.4, deckH, zDeck + end * 4.5, 1.5, 1.5, 1.5, crateMatA, 'wood', '#b6854c');
  });

  // 两侧贯通的端头横桥（模拟 awp_india 出生点后排高台视野）
  [37.2, -37.2].forEach((endZ) => {
    addBox(0, 0, endZ, 24.5, 1.4, 3.8, platformMat, 'stone', 'rgba(170, 152, 115, 0.5)');
    const stepDir = endZ > 0 ? -1 : 1;
    // 两侧低阶台阶直接一步跨上后排台
    addBox(-7.5, 0, endZ + stepDir * 2.5, 3.4, 0.48, 1.2, platformMat, 'stone');
    addBox(-7.5, 0, endZ + stepDir * 1.5, 3.4, 0.96, 1.2, platformMat, 'stone');
    addBox(7.5, 0, endZ + stepDir * 2.5, 3.4, 0.48, 1.2, platformMat, 'stone');
    addBox(7.5, 0, endZ + stepDir * 1.5, 3.4, 0.96, 1.2, platformMat, 'stone');
  });

  // ===== 4. 经典中场立柱 & CS 军需木箱群（支持跳箱连跳！） =====
  // 中场四根经典大石柱（围出中间太极练武广场 + 经典中门狙击缝）
  const midPillars = [
    [-7.2, -8.5],
    [7.2, -8.5],
    [-7.2, 8.5],
    [7.2, 8.5],
  ];
  midPillars.forEach(([px, pz]) => {
    addBox(px, 0, pz, 2.2, 4.4, 2.2, pillarMat, 'stone', '#d4b47c');
    // 柱顶装饰
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 2.6), trimMat);
    cap.position.set(px, 4.55, pz);
    scene.add(cap);
  });

  // 中路双端低矮狙击掩体矮墙（留出中门对狙视角）
  [-18.5, 18.5].forEach((z) => {
    addBox(-5.2, 0, z, 5.2, 1.75, 1.2, pillarMat, 'stone', '#cfa96c');
    addBox(5.2, 0, z, 5.2, 1.75, 1.2, pillarMat, 'stone', '#cfa96c');
  });

  // 经典 CS 叠箱群（单箱 1.35m 可直接跳上，旁配 0.85m 矮箱方便二段跳上 2.7m 叠箱）
  const crateClusters = [
    // 南半场（玩家出生侧）右侧练跳箱组
    { x: 9.2, z: 22.0, s: 1.55, y: 0, mat: crateMatA },
    { x: 9.2, z: 22.0, s: 1.45, y: 1.55, mat: crateMatB },
    { x: 7.7, z: 22.4, s: 0.95, y: 0, mat: crateMatA },
    // 南半场左侧掩体箱
    { x: -9.0, z: 23.5, s: 1.5, y: 0, mat: crateMatA },
    { x: -10.5, z: 23.0, s: 1.1, y: 0, mat: crateMatB },
    // 北半场对称箱群
    { x: -9.2, z: -22.0, s: 1.55, y: 0, mat: crateMatA },
    { x: -9.2, z: -22.0, s: 1.45, y: 1.55, mat: crateMatB },
    { x: -7.7, z: -22.4, s: 0.95, y: 0, mat: crateMatA },
    { x: 9.0, z: -23.5, s: 1.5, y: 0, mat: crateMatA },
    { x: 10.5, z: -23.0, s: 1.1, y: 0, mat: crateMatB },
    // 中场左右通道经典木箱
    { x: -13.4, z: 0, s: 1.6, y: 0, mat: crateMatA },
    { x: -13.4, z: 1.75, s: 1.1, y: 0, mat: crateMatB },
    { x: 13.4, z: 0, s: 1.6, y: 0, mat: crateMatA },
    { x: 13.4, z: -1.75, s: 1.1, y: 0, mat: crateMatB },
    // 出生点掩体双箱
    { x: -2.6, z: 28.5, s: 1.45, y: 0, mat: crateMatB },
    { x: 2.6, z: -28.5, s: 1.45, y: 0, mat: crateMatB },
  ];
  crateClusters.forEach((c) => {
    addBox(c.x, c.y, c.z, c.s, c.s, c.s, c.mat, 'wood', '#b6854c');
  });

  // ===== 5. 致敬 awp_map：出生点地面摆放复古墨绿 AWP 模型 =====
  function buildAwpProp(x, y, z, rotY) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x3b5038 }); // 经典 AWP 军绿枪托
    const metalMat = new THREE.MeshLambertMaterial({ color: 0x26282a });
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.95), bodyMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.95, 8), metalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.05, -0.72);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.42, 8), metalMat);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.15, -0.1);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.18, 0.14), metalMat);
    mag.position.set(0, -0.11, -0.12);
    g.add(stock, barrel, scope, mag);
    g.position.set(x, y + 0.1, z);
    g.rotation.set(0, rotY, Math.PI / 2.2);
    scene.add(g);
  }
  buildAwpProp(-4.2, 0, 31.2, 0.4);
  buildAwpProp(4.5, 0, 31.5, -0.6);
  buildAwpProp(0.2, 1.4, 36.8, 1.55);
  buildAwpProp(-3.8, 0, -31.0, 2.4);
  buildAwpProp(4.1, 0, -31.4, -2.2);

  // ===== 6. CS 1.6 经典战术敌人（T 沙漠狙击手 / CT 特警 / 近战试剑教官） =====
  function createTarget({ name, x, y, z, moveAxis = null, moveRange = 0, moveSpeed = 0, isSniper = false, variant = 'ct_rifle' }) {
    const model = createCsEnemyCharacter(variant);
    model.root.position.set(x, y, z);
    scene.add(model.root);

    const targetObj = {
      name,
      root: model.root,
      pivot: model.pivot,
      model,
      baseX: x,
      baseY: y,
      baseZ: z,
      moveAxis,
      moveRange,
      moveSpeed,
      phase: Math.random() * Math.PI * 2,
      alive: true,
      respawnTimer: 0,
      fallAngle: 0,
      isSniper,
      getWorldCenter(out = new THREE.Vector3()) {
        return out.set(model.root.position.x, model.root.position.y + 1.05, model.root.position.z);
      },
      getHeadCenter(out = new THREE.Vector3()) {
        return out.set(model.root.position.x, model.root.position.y + 1.66, model.root.position.z);
      },
      getMuzzleWorld(out = new THREE.Vector3()) {
        model.root.updateMatrixWorld(true);
        return model.muzzleNode.getWorldPosition(out);
      },
    };
    targets.push(targetObj);
    if (isSniper) {
      sniperPoints.push(targetObj);
    }
    return targetObj;
  }

  // 布置 9 名 CS 1.6 风格战术对手（覆盖近战试剑、中路游走、二层 AWP 狙击位）
  createTarget({ name: '中路游走特警', x: 0, y: 0, z: -12.5, moveAxis: 'x', moveRange: 3.4, moveSpeed: 1.5, variant: 'ct_rifle' });
  createTarget({ name: '左翼特警', x: -10.8, y: 0, z: -8.5, variant: 'ct_rifle' });
  createTarget({ name: '右翼特警', x: 10.8, y: 0, z: -8.5, variant: 'ct_rifle' });
  createTarget({ name: '中门游走AWP狙手', x: 0, y: 0, z: -23.5, moveAxis: 'x', moveRange: 4.8, moveSpeed: 2.1, isSniper: true, variant: 't_sniper' });
  createTarget({ name: '北左二层AWP狙手', x: -15.0, y: deckH, z: -21.8, isSniper: true, variant: 't_sniper' });
  createTarget({ name: '北右二层AWP狙手', x: 15.0, y: deckH, z: -21.8, isSniper: true, variant: 't_sniper' });
  createTarget({ name: 'T家远端高台狙神', x: 0, y: 1.4, z: -36.5, moveAxis: 'x', moveRange: 5.5, moveSpeed: 1.4, isSniper: true, variant: 't_sniper' });
  // 太极阵身旁两位近战持刀教官（方便随时近身试剑拆招！）
  createTarget({ name: '东侧持刀教官', x: 6.4, y: 0, z: 4.0, variant: 'ct_knife' });
  createTarget({ name: '西侧持刀教官', x: -6.4, y: 0, z: 4.0, variant: 'ct_knife' });

  return {
    colliders,
    ramps,
    radarShapes,
    targets,
    sniperPoints,
  };
}
