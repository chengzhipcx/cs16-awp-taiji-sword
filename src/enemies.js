import * as THREE from 'three';

/** 生成 CS 1.6 风格战术作战服/防弹衣织物纹理 */
function createTacticalFabricTexture(baseHex, camoHexA, camoHexB, badgeText = '') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // 低饱和度经典 1.6 迷彩/战术格纹
  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = i % 2 === 0 ? camoHexA : camoHexB;
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * 256,
      Math.random() * 256,
      14 + Math.random() * 26,
      8 + Math.random() * 18,
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // 防刮格纹
  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  for (let i = 0; i < 256; i += 6) {
    ctx.fillRect(0, i, 256, 1);
    ctx.fillRect(i, 0, 1, 256);
  }

  if (badgeText) {
    ctx.fillStyle = 'rgba(235, 240, 242, 0.88)';
    ctx.font = 'bold 28px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, 128, 124);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 生成 CS 1.6 经典巴拉克拉法头套面部贴图（露眼窗 + 锐利目光 + 针织纹理） */
function createBalaclavaFaceTexture(maskColor = '#232624') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = maskColor;
  ctx.fillRect(0, 0, 256, 256);

  // 针织竖纹
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let x = 0; x < 256; x += 4) {
    ctx.fillRect(x, 0, 1, 256);
  }

  // 露眼开口
  ctx.fillStyle = '#dcb58e';
  ctx.beginPath();
  ctx.roundRect(68, 96, 120, 38, 16);
  ctx.fill();
  ctx.strokeStyle = '#121413';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 浓眉与锐利双眼
  ctx.strokeStyle = '#1e1a16';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(78, 107);
  ctx.lineTo(114, 111);
  ctx.moveTo(178, 107);
  ctx.lineTo(142, 111);
  ctx.stroke();

  [96, 160].forEach((ex) => {
    ctx.fillStyle = '#f5f2eb';
    ctx.beginPath();
    ctx.ellipse(ex, 117, 12, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b1714';
    ctx.beginPath();
    ctx.arc(ex, 117, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.5, 115.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 嘴部呼吸织网
  ctx.fillStyle = 'rgba(10, 12, 11, 0.48)';
  ctx.beginPath();
  ctx.ellipse(128, 164, 24, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 构造精致 CS 1.6 经典墨绿 AWP 重型狙击枪（沿 +Z 指向前方） */
function createAwpWeapon() {
  const gun = new THREE.Group();

  const stockMat = new THREE.MeshStandardMaterial({ color: 0x41583c, roughness: 0.68, metalness: 0.14 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x222528, roughness: 0.4, metalness: 0.8 });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xff3b2f,
    emissive: 0xff2211,
    emissiveIntensity: 0.9,
    roughness: 0.15,
    metalness: 0.5,
  });

  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.115, 0.72), stockMat);
  stock.position.set(0, 0, 0.05);
  stock.castShadow = true;
  gun.add(stock);

  const butt = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.135, 0.05), metalMat);
  butt.position.set(0, -0.01, -0.32);
  const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.04, 0.18), metalMat);
  cheek.position.set(0, 0.072, -0.18);
  gun.add(butt, cheek);

  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.135, 0.11), metalMat);
  mag.position.set(0, -0.1, 0.15);
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 6), metalMat);
  bolt.rotation.z = Math.PI / 2;
  bolt.position.set(-0.048, 0.04, 0.06);
  gun.add(mag, bolt);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.74, 10), metalMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.032, 0.72);
  barrel.castShadow = true;
  const brake = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.038, 0.09), metalMat);
  brake.position.set(0, 0.032, 1.09);
  gun.add(barrel, brake);

  const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.34, 10), metalMat);
  scopeTube.rotation.x = Math.PI / 2;
  scopeTube.position.set(0, 0.11, 0.18);
  const scopeBell = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.09, 10), metalMat);
  scopeBell.rotation.x = Math.PI / 2;
  scopeBell.position.set(0, 0.11, 0.36);
  const scopeLens = new THREE.Mesh(new THREE.CircleGeometry(0.026, 12), lensMat);
  scopeLens.position.set(0, 0.11, 0.408);
  gun.add(scopeTube, scopeBell, scopeLens);

  [-0.028, 0.028].forEach((bx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 6), metalMat);
    leg.rotation.x = Math.PI / 2;
    leg.position.set(bx, -0.045, 0.48);
    gun.add(leg);
  });

  const muzzleNode = new THREE.Object3D();
  muzzleNode.position.set(0, 0.032, 1.16);
  gun.add(muzzleNode);

  return { gun, muzzleNode, lensMat };
}

/** 构造 CS 1.6 经典 M4A1 消音步枪 */
function createRifleWeapon() {
  const gun = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x272a2e, roughness: 0.45, metalness: 0.72 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.8 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.095, 0.44), bodyMat);
  body.position.set(0, 0, 0.12);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.105, 0.24), gripMat);
  stock.position.set(0, -0.008, -0.2);
  const carryHandle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.04, 0.18), bodyMat);
  carryHandle.position.set(0, 0.068, 0.06);
  const handguard = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.24, 8), gripMat);
  handguard.rotation.x = Math.PI / 2;
  handguard.position.set(0, 0.015, 0.44);
  const silencer = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.24, 10), bodyMat);
  silencer.rotation.x = Math.PI / 2;
  silencer.position.set(0, 0.015, 0.68);
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.15, 0.075), bodyMat);
  mag.rotation.x = 0.2;
  mag.position.set(0, -0.1, 0.22);

  gun.add(body, stock, carryHandle, handguard, silencer, mag);

  const muzzleNode = new THREE.Object3D();
  muzzleNode.position.set(0, 0.015, 0.82);
  gun.add(muzzleNode);

  return { gun, muzzleNode, lensMat: null };
}

/** 构造 CS 1.6 经典战术匕首（M9 刺刀风格，带蓄力警示红芒供弹刀预判） */
function createTacticalKnife() {
  const knife = new THREE.Group();
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x202322, roughness: 0.8 });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc8d2da,
    roughness: 0.22,
    metalness: 0.88,
    emissive: 0x000000,
    emissiveIntensity: 0,
  });

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.13, 8), handleMat);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.024), handleMat);
  guard.position.y = 0.068;
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.28, 4), steelMat);
  blade.scale.set(1.2, 1, 0.3);
  blade.position.y = 0.21;
  knife.add(grip, guard, blade);

  const muzzleNode = new THREE.Object3D();
  muzzleNode.position.set(0, 0.32, 0);
  knife.add(muzzleNode);

  return { gun: knife, muzzleNode, lensMat: null, knifeMat: steelMat };
}

/**
 * 构建高精度 CS 1.6 战术敌人 3D 角色模型（正面朝向 +Z）
 * variant: 't_sniper' (经典沙漠匪徒狙击手) | 'ct_rifle' (经典 SAS/GIGN 特警) | 'ct_knife' (近战持刀教官)
 */
export function createCsEnemyCharacter(variant = 'ct_rifle') {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const isT = variant === 't_sniper';
  const isKnife = variant === 'ct_knife';

  const uniformTex = isT
    ? createTacticalFabricTexture('#6e654c', 'rgba(84,74,50,0.45)', 'rgba(138,122,88,0.35)')
    : isKnife
      ? createTacticalFabricTexture('#3b4147', 'rgba(34,38,42,0.5)', 'rgba(88,94,102,0.32)')
      : createTacticalFabricTexture('#283c54', 'rgba(24,36,54,0.52)', 'rgba(64,88,116,0.32)');

  const vestTex = createTacticalFabricTexture(
    isT ? '#3a3b34' : '#1f252e',
    'rgba(22,24,22,0.4)',
    'rgba(68,72,64,0.28)',
    isT ? 'AWP' : 'CT'
  );

  const uniformMat = new THREE.MeshStandardMaterial({ map: uniformTex, roughness: 0.84, metalness: 0.05 });
  const vestMat = new THREE.MeshStandardMaterial({ map: vestTex, roughness: 0.78, metalness: 0.1 });
  const darkGearMat = new THREE.MeshStandardMaterial({ color: 0x1d2022, roughness: 0.68, metalness: 0.18 });
  const strapMat = new THREE.MeshStandardMaterial({ color: isT ? 0x4f4632 : 0x192028, roughness: 0.8 });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: isKnife ? 0x2b3036 : 0x1f3146,
    roughness: 0.48,
    metalness: 0.24,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: isT ? 0xe0a238 : 0x3b96ba,
    emissive: isT ? 0x613e0c : 0x134c66,
    emissiveIntensity: 0.55,
    roughness: 0.14,
    metalness: 0.85,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdcb48c, roughness: 0.72 });
  const maskFaceMat = new THREE.MeshStandardMaterial({
    map: createBalaclavaFaceTexture(isT ? '#242520' : '#1b2026'),
    roughness: 0.78,
  });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0x823628, roughness: 0.86 });

  // ===== 1. 腰胯根关节 (Hips, y=0.94) =====
  const hips = new THREE.Group();
  hips.position.y = 0.94;
  pivot.add(hips);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.15, 14), uniformMat);
  pelvis.scale.set(1.12, 1, 0.74);
  pelvis.castShadow = true;
  hips.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.18, 0.075, 16), darkGearMat);
  belt.scale.set(1.14, 1, 0.78);
  belt.position.y = 0.04;
  hips.add(belt);

  // 腰侧战术挂包与绿色 M67 手雷
  const pouchL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.095), strapMat);
  pouchL.position.set(0.2, 0.01, 0.02);
  const pouchR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.095), strapMat);
  pouchR.position.set(-0.2, 0.01, -0.02);
  const grenade = new THREE.Mesh(
    new THREE.SphereGeometry(0.036, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b4f34, roughness: 0.65 })
  );
  grenade.position.set(-0.18, 0.02, 0.095);
  hips.add(pouchL, pouchR, grenade);

  // ===== 2. 上半身躯干 + 重型防弹背心 =====
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.06;
  hips.add(upperBody);

  const torsoPts = [
    new THREE.Vector2(0.155, 0.0),
    new THREE.Vector2(0.162, 0.15),
    new THREE.Vector2(0.185, 0.34),
    new THREE.Vector2(0.205, 0.47),
    new THREE.Vector2(0.175, 0.52),
    new THREE.Vector2(0.088, 0.55),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 16);
  torsoGeo.scale(1.18, 1, 0.76);
  const torso = new THREE.Mesh(torsoGeo, uniformMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  upperBody.add(torso);

  const vestBody = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.18, 0.41, 14), vestMat);
  vestBody.scale.set(1.14, 1, 0.82);
  vestBody.position.y = 0.27;
  vestBody.castShadow = true;
  upperBody.add(vestBody);

  // 胸前 3 联弹匣袋
  [-0.085, 0, 0.085].forEach((mx) => {
    const magPouch = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.135, 0.042), strapMat);
    magPouch.position.set(mx, 0.19, 0.165);
    upperBody.add(magPouch);
  });

  // 左肩战术无线电与天线
  const radio = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.1, 0.036), darkGearMat);
  radio.position.set(0.14, 0.36, 0.14);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.24, 6), darkGearMat);
  antenna.position.set(0.155, 0.5, 0.14);
  upperBody.add(radio, antenna);

  // 圆润战术护肩
  [-0.235, 0.235].forEach((sx) => {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), vestMat);
    pad.scale.set(1.02, 0.82, 0.92);
    pad.position.set(sx, 0.465, 0);
    pad.castShadow = true;
    upperBody.add(pad);
  });

  // 颈部红褐围巾 (T) 或高领护颈 (CT)
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.086, 0.028, 8, 16),
    isT ? scarfMat : darkGearMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.545;
  upperBody.add(collar);

  // ===== 3. 头部（头套 + 经典沙漠护目镜头带 / CT 头盔防毒面具） =====
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.56;
  upperBody.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.072, 0.075, 10), darkGearMat);
  neck.position.y = 0.028;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.118, 16, 14), maskFaceMat);
  head.scale.set(0.94, 1.08, 0.98);
  head.rotation.y = -Math.PI / 2; // 正面朝 +Z
  head.position.y = 0.172;
  head.castShadow = true;
  headPivot.add(head);

  if (isT) {
    // T 沙漠狙击手：琥珀反光护目镜 + 经典暗红头带 + 脑后飘尾
    const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.188, 0.058, 0.074), visorMat);
    goggles.position.set(0, 0.192, 0.09);
    const goggleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.206, 0.072, 0.064), darkGearMat);
    goggleFrame.position.set(0, 0.192, 0.076);
    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.016, 8, 18), scarfMat);
    headband.rotation.x = Math.PI / 2 + 0.12;
    headband.position.set(0, 0.245, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.008), scarfMat);
    tail.position.set(-0.04, 0.198, -0.125);
    tail.rotation.set(0.35, 0, 0.2);
    headPivot.add(goggleFrame, goggles, headband, tail);
  } else {
    // CT 特警：经典 Kevlar 战术防弹头盔 + 蓝绿反光护目镜 + SAS 呼吸滤罐
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.138, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      helmetMat
    );
    helmet.scale.set(1.02, 1.04, 1.08);
    helmet.position.set(0, 0.192, -0.006);
    helmet.castShadow = true;
    headPivot.add(helmet);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.184, 0.062, 0.064), visorMat);
    visor.position.set(0, 0.184, 0.096);
    headPivot.add(visor);

    const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.055, 10), darkGearMat);
    canister.rotation.x = Math.PI / 2 + 0.35;
    canister.position.set(-0.042, 0.112, 0.115);
    headPivot.add(canister);
  }

  // ===== 4. 双臂双关节（正面朝 +Z，故角色右侧在 -X、左侧在 +X） =====
  function createArm(isRight) {
    const side = isRight ? -1 : 1;
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.255, 0.46, 0);
    upperBody.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.29, 10), uniformMat);
    upperArm.position.y = -0.145;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.285;
    shoulder.add(elbow);

    const elbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 8), darkGearMat);
    elbow.add(elbowPad);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.26, 10), uniformMat);
    forearm.position.y = -0.13;
    forearm.castShadow = true;
    elbow.add(forearm);

    // 圆润半指手套与弯曲握持指节
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), darkGearMat);
    hand.scale.set(0.95, 1.12, 0.88);
    hand.position.y = -0.275;
    elbow.add(hand);

    const fingerCurl = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.032, 4, 8), skinMat);
    fingerCurl.rotation.z = Math.PI / 2;
    fingerCurl.position.set(0, -0.296, 0.018);
    elbow.add(fingerCurl);

    return { shoulder, elbow, hand };
  }

  const leftArm = createArm(false);
  const rightArm = createArm(true);

  const weaponMount = new THREE.Group();
  upperBody.add(weaponMount);

  const weaponObj = isT
    ? createAwpWeapon()
    : isKnife
      ? createTacticalKnife()
      : createRifleWeapon();

  if (isKnife) {
    weaponObj.gun.position.set(0, -0.29, 0.025);
    weaponObj.gun.rotation.set(Math.PI * 0.45, 0, 0);
    rightArm.elbow.add(weaponObj.gun);
  } else {
    // 端持于右肩胸前（-X 侧），并微微抵消侧身据枪角使枪口正对 +Z 玩家
    weaponMount.position.set(-0.13, 0.35, 0.25);
    weaponMount.rotation.y = 0.22;
    weaponMount.add(weaponObj.gun);
  }

  // ===== 5. 双腿双关节（护膝 + 大腿战术枪套 + 高帮作战军靴） =====
  function createLeg(isRight) {
    const side = isRight ? -1 : 1;
    const hip = new THREE.Group();
    hip.position.set(side * 0.115, -0.04, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.082, 0.42, 10), uniformMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    if (isRight) {
      const holster = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.15, 0.095), darkGearMat);
      holster.position.set(-0.09, -0.18, 0.01);
      hip.add(holster);
    }

    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hip.add(knee);

    const kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), darkGearMat);
    kneePad.scale.set(0.95, 1.1, 1.05);
    kneePad.position.set(0, 0, 0.022);
    knee.add(kneePad);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.054, 0.36, 10), uniformMat);
    shin.position.y = -0.18;
    shin.castShadow = true;
    knee.add(shin);

    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.056, 0.14, 10), darkGearMat);
    bootShaft.position.y = -0.37;
    const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.075, 0.24), darkGearMat);
    bootFoot.position.set(0, -0.445, 0.052);
    bootFoot.castShadow = true;
    knee.add(bootShaft, bootFoot);

    return { hip, knee };
  }

  const leftLeg = createLeg(false);
  const rightLeg = createLeg(true);

  return {
    root,
    pivot,
    hips,
    upperBody,
    headPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    weaponMount,
    muzzleNode: weaponObj.muzzleNode,
    lensMat: weaponObj.lensMat,
    knifeMat: weaponObj.knifeMat || null,
    variant,
  };
}

/**
 * 实时驱动 CS 1.6 战术敌人智能 AI 与全身动画：
 * - ct_knife（持刀教官）：主动绕步逼近、侧闪剑气、红光蓄力劈砍（可被玩家弹刀破防！）
 * - ct_rifle（特警步枪手）：经典 CS ADAD 变速急停、小跳躲剑气、急停三连消音点射
 * - t_sniper（AWP 狙击手）：掩体蹲伏躲剑气、闪身站起 Peek 瞄准、开火后下蹲换位
 */
export function updateCsEnemyAnimation(enemy, {
  dt,
  rawTime,
  playerPos,
  isChargingSniper,
  highIntensity = false,
  incomingWaves = [],
  onRifleShoot = null,
  onKnifeStrike = null,
}) {
  const m = enemy.model;
  const k = Math.min(1, dt * 11);
  const lerp = THREE.MathUtils.lerp;

  // 懒初始化 AI 脑状态
  if (!enemy.ai) {
    enemy.ai = {
      strafeDir: Math.random() < 0.5 ? -1 : 1,
      strafeTimer: 0.7 + Math.random() * 1.1,
      pauseTimer: 0,
      jumpY: 0,
      jumpVel: 0,
      dodgeCooldown: 0,
      crouchTarget: 0,
      crouchNow: 0,
      rifleCooldown: 2.2 + Math.random() * 2.4,
      burstLeft: 0,
      burstGap: 0,
      knifeState: 'chase', // chase | windup | strike | recover | stagger
      knifeTimer: 0,
      hitFlashed: 0,
      kbX: 0,
      kbZ: 0,
      homeX: enemy.baseX,
      homeY: enemy.baseY,
      homeZ: enemy.baseZ,
    };
  }
  const ai = enemy.ai;

  // 重置光效
  if (m.knifeMat) {
    m.knifeMat.emissive.setHex(0x000000);
    m.knifeMat.emissiveIntensity = 0;
  }

  // ===== 倒地与击飞物理 =====
  if (!enemy.alive) {
    enemy.fallAngle = Math.min(Math.PI * 0.48, enemy.fallAngle + dt * 7.5);
    m.pivot.rotation.x = -enemy.fallAngle;
    // 击飞滑行衰减
    if (Math.hypot(ai.kbX, ai.kbZ) > 0.1) {
      enemy.root.position.x = Math.max(-17.4, Math.min(17.4, enemy.root.position.x + ai.kbX * dt));
      enemy.root.position.z = Math.max(-40.2, Math.min(40.2, enemy.root.position.z + ai.kbZ * dt));
      ai.kbX *= Math.max(0, 1 - dt * 5.2);
      ai.kbZ *= Math.max(0, 1 - dt * 5.2);
    }
    ai.jumpY = Math.max(0, ai.jumpY - dt * 5.0);
    enemy.root.position.y = enemy.baseY + ai.jumpY;
    m.hips.position.y = lerp(m.hips.position.y, 0.92, k);
    m.rightArm.shoulder.rotation.x = lerp(m.rightArm.shoulder.rotation.x, -2.15, k);
    m.leftArm.shoulder.rotation.x = lerp(m.leftArm.shoulder.rotation.x, -1.95, k);
    m.leftLeg.knee.rotation.x = lerp(m.leftLeg.knee.rotation.x, 0.55, k);
    m.rightLeg.knee.rotation.x = lerp(m.rightLeg.knee.rotation.x, 0.35, k);
    return;
  }

  // 刚复活时归位附近并清理异常状态
  if (enemy.fallAngle > 0) {
    enemy.fallAngle = Math.max(0, enemy.fallAngle - dt * 5.5);
    m.pivot.rotation.x = -enemy.fallAngle;
    if (enemy.fallAngle === 0) {
      ai.knifeState = 'chase';
      ai.kbX = 0;
      ai.kbZ = 0;
    }
  }

  const prevX = enemy.root.position.x;
  const prevZ = enemy.root.position.z;

  // 玩家相对向量
  const toPlayerX = playerPos.x - enemy.root.position.x;
  const toPlayerZ = playerPos.z - enemy.root.position.z;
  const distToPlayer = Math.hypot(toPlayerX, toPlayerZ);
  const dirToPlayerX = distToPlayer > 0.01 ? toPlayerX / distToPlayer : 0;
  const dirToPlayerZ = distToPlayer > 0.01 ? toPlayerZ / distToPlayer : 1;
  // 侧向单位向量（用于绕步/侧闪）
  const sideX = -dirToPlayerZ;
  const sideZ = dirToPlayerX;

  // 感知飞向自己的剑气波 -> 触发 CS 小跳或侧向急闪！
  ai.dodgeCooldown = Math.max(0, ai.dodgeCooldown - dt);
  let incomingThreat = false;
  if (ai.dodgeCooldown <= 0 && incomingWaves.length > 0) {
    for (const w of incomingWaves) {
      const wx = enemy.root.position.x - w.pos.x;
      const wz = enemy.root.position.z - w.pos.z;
      const d = Math.hypot(wx, wz);
      if (d < 8.5 && (wx * w.dir.x + wz * w.dir.z) > 0.55 * d) {
        incomingThreat = true;
        ai.dodgeCooldown = 1.65;
        ai.strafeDir = Math.random() < 0.5 ? -1 : 1;
        ai.strafeTimer = 0.65;
        ai.pauseTimer = 0;
        // 50% 概率 CS 经典急跳躲剑气！
        if (ai.jumpY <= 0.01 && Math.random() < 0.52) {
          ai.jumpVel = 5.6;
        }
        break;
      }
    }
  }

  // 垂直跳跃物理
  if (ai.jumpY > 0 || ai.jumpVel > 0) {
    ai.jumpVel -= 17.5 * dt;
    ai.jumpY += ai.jumpVel * dt;
    if (ai.jumpY <= 0) {
      ai.jumpY = 0;
      ai.jumpVel = 0;
    }
  }
  enemy.root.position.y = enemy.baseY + ai.jumpY;

  // 平滑转向玩家方向（正面 +Z 始终锁定玩家）
  const desiredYaw = Math.atan2(toPlayerX, toPlayerZ);
  let diff = desiredYaw - m.pivot.rotation.y;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  m.pivot.rotation.y += diff * Math.min(1, dt * 7.5);

  const breath = Math.sin(rawTime * 2.6 + enemy.phase) * 0.022;

  // =========================================================================
  // 1. 近战持刀教官 AI（绕步压迫、侧闪剑气、红光蓄力劈砍、可弹刀破防硬直！）
  // =========================================================================
  if (m.variant === 'ct_knife') {
    ai.strafeTimer -= dt;
    if (ai.strafeTimer <= 0) {
      ai.strafeDir = Math.random() < 0.5 ? -1 : 1;
      ai.strafeTimer = 0.9 + Math.random() * 1.1;
    }

    if (ai.knifeState === 'stagger') {
      // 被玩家完美弹刀震入大破防硬直！
      ai.knifeTimer -= dt;
      m.hips.position.y = lerp(m.hips.position.y, 0.86, k);
      m.upperBody.rotation.x = lerp(m.upperBody.rotation.x, -0.32, k);
      m.upperBody.rotation.y = lerp(m.upperBody.rotation.y, Math.sin(rawTime * 16) * 0.25, k);
      m.rightArm.shoulder.rotation.set(-0.35, 0.65, 0.85);
      m.leftArm.shoulder.rotation.set(-0.35, -0.65, -0.85);
      if (ai.knifeTimer <= 0) ai.knifeState = 'chase';
    } else if (ai.knifeState === 'windup') {
      // 举刀红光蓄力预警（0.48s 供玩家格挡弹刀或游身步闪避！）
      ai.knifeTimer -= dt;
      if (m.knifeMat) {
        m.knifeMat.emissive.setHex(0xff3824);
        m.knifeMat.emissiveIntensity = 1.6 + Math.sin(rawTime * 40) * 0.8;
      }
      m.hips.position.y = lerp(m.hips.position.y, 0.84, k);
      m.upperBody.rotation.y = lerp(m.upperBody.rotation.y, 0.55, k);
      m.rightArm.shoulder.rotation.set(-2.35, -0.25, 0.45);
      m.rightArm.elbow.rotation.x = -0.95;
      m.leftArm.shoulder.rotation.set(-0.9, -0.35, -0.3);
      if (ai.knifeTimer <= 0) {
        ai.knifeState = 'strike';
        ai.knifeTimer = 0.26;
        // 向前滑步突刺并判定命中/弹刀
        enemy.root.position.x += dirToPlayerX * 0.85;
        enemy.root.position.z += dirToPlayerZ * 0.85;
        if (onKnifeStrike) onKnifeStrike(enemy, distToPlayer);
      }
    } else if (ai.knifeState === 'strike') {
      // 迅猛斜劈
      ai.knifeTimer -= dt;
      m.hips.position.y = lerp(m.hips.position.y, 0.82, k);
      m.upperBody.rotation.y = lerp(m.upperBody.rotation.y, -0.75, k);
      m.rightArm.shoulder.rotation.set(-0.85, 0.72, -0.35);
      m.rightArm.elbow.rotation.x = -0.25;
      if (ai.knifeTimer <= 0) {
        ai.knifeState = 'recover';
        ai.knifeTimer = highIntensity ? 0.55 : 0.95;
      }
    } else if (ai.knifeState === 'recover') {
      // 收招拉扯撤步
      ai.knifeTimer -= dt;
      enemy.root.position.x += (sideX * ai.strafeDir * 2.4 - dirToPlayerX * 1.4) * dt;
      enemy.root.position.z += (sideZ * ai.strafeDir * 2.4 - dirToPlayerZ * 1.4) * dt;
      m.hips.position.y = lerp(m.hips.position.y, 0.9 + breath, k);
      m.upperBody.rotation.y = lerp(m.upperBody.rotation.y, -0.3, k);
      m.rightArm.shoulder.rotation.set(-1.0, 0.16, 0.24);
      m.rightArm.elbow.rotation.x = -0.82;
      if (ai.knifeTimer <= 0) ai.knifeState = 'chase';
    } else {
      // 主动绕步追击（限制在地面中场活动范围，不卡墙不上高台）
      const chaseSpeed = highIntensity ? 4.2 : 3.2;
      const distHome = Math.hypot(enemy.root.position.x - ai.homeX, enemy.root.position.z - ai.homeZ);
      let vx = 0;
      let vz = 0;
      if (distToPlayer < 16 && playerPos.y < 1.8) {
        // 环绕逼近玩家
        const approach = distToPlayer > 2.9 ? 0.78 : -0.25;
        vx = (dirToPlayerX * approach + sideX * ai.strafeDir * 0.65) * chaseSpeed;
        vz = (dirToPlayerZ * approach + sideZ * ai.strafeDir * 0.65) * chaseSpeed;
        if (distToPlayer < 3.1 && ai.jumpY <= 0.05) {
          ai.knifeState = 'windup';
          ai.knifeTimer = highIntensity ? 0.42 : 0.52;
        }
      } else if (distHome > 2.0) {
        // 玩家跑远或上了高台时，在中场戒备游走巡逻
        vx = ((ai.homeX - enemy.root.position.x) / distHome) * 2.2;
        vz = ((ai.homeZ - enemy.root.position.z) / distHome) * 2.2;
      } else {
        vx = sideX * ai.strafeDir * 1.6;
        vz = sideZ * ai.strafeDir * 1.6;
      }
      enemy.root.position.x = Math.max(-11.2, Math.min(11.2, enemy.root.position.x + vx * dt));
      enemy.root.position.z = Math.max(-14.5, Math.min(16.0, enemy.root.position.z + vz * dt));

      m.hips.position.y = lerp(m.hips.position.y, 0.89 + breath, k);
      m.upperBody.rotation.x = lerp(m.upperBody.rotation.x, 0.08, k);
      m.upperBody.rotation.y = lerp(m.upperBody.rotation.y, -0.32, k);
      m.rightArm.shoulder.rotation.set(-0.98 + breath * 2.2, 0.16, 0.24);
      m.rightArm.elbow.rotation.x = -0.82;
      m.leftArm.shoulder.rotation.set(-0.88, -0.25, -0.32);
      m.leftArm.elbow.rotation.x = -1.12;
    }
  } else if (m.variant === 'ct_rifle') {
    // =========================================================================
    // 2. CT 反恐特警步枪手：经典 CS 1.6 ADAD 变速急停 + 小跳躲剑气 + 消音三连点射
    // =========================================================================
    const maxOffset = enemy.moveRange > 0 ? enemy.moveRange : 3.2;
    if (ai.pauseTimer > 0) {
      ai.pauseTimer -= dt;
    } else {
      ai.strafeTimer -= dt;
      const spd = (incomingThreat ? 5.2 : 3.5) * (highIntensity ? 1.2 : 1.0);
      enemy.root.position.x += ai.strafeDir * spd * dt;
      if (enemy.root.position.x > ai.homeX + maxOffset) {
        enemy.root.position.x = ai.homeX + maxOffset;
        ai.strafeDir = -1;
      } else if (enemy.root.position.x < ai.homeX - maxOffset) {
        enemy.root.position.x = ai.homeX - maxOffset;
        ai.strafeDir = 1;
      }
      if (ai.strafeTimer <= 0) {
        // 急停顿挫（经典 CS 急停瞄准点射！）
        ai.pauseTimer = 0.42 + Math.random() * 0.35;
        ai.strafeDir = Math.random() < 0.65 ? -ai.strafeDir : ai.strafeDir;
        ai.strafeTimer = 0.65 + Math.random() * 1.05;
        // 偶发蹲射
        ai.crouchTarget = Math.random() < 0.38 ? 0.75 : 0;
      }
    }
    if (ai.pauseTimer <= 0) ai.crouchTarget = 0;

    // 消音 M4A1 三连点射逻辑
    ai.rifleCooldown -= dt;
    if (ai.burstLeft > 0) {
      ai.burstGap -= dt;
      if (ai.burstGap <= 0) {
        ai.burstLeft -= 1;
        ai.burstGap = 0.14;
        if (onRifleShoot && distToPlayer < 36) onRifleShoot(enemy);
      }
    } else if (ai.rifleCooldown <= 0 && ai.pauseTimer > 0.05 && distToPlayer < 34) {
      ai.burstLeft = highIntensity ? 3 : 2;
      ai.burstGap = 0;
      ai.rifleCooldown = highIntensity ? 2.1 + Math.random() * 1.4 : 4.2 + Math.random() * 2.5;
    }
  } else if (m.variant === 't_sniper') {
    // =========================================================================
    // 3. T 沙漠 AWP 狙击手：地道 CS 1.6 闪身瞬狙（掩体下蹲隐蔽 -> Peek 站起开火 -> 蹲下换位）
    // =========================================================================
    const maxOffset = enemy.moveRange > 0 ? enemy.moveRange : 2.1;
    if (isChargingSniper) {
      // 闪身站起屏息锁定！
      ai.crouchTarget = 0.08;
    } else {
      ai.strafeTimer -= dt;
      if (ai.strafeTimer <= 0) {
        ai.strafeDir = Math.random() < 0.5 ? -1 : 1;
        ai.strafeTimer = 0.9 + Math.random() * 1.3;
        // 平时 60% 时间蹲伏躲剑气，或横移晃身找角度
        ai.crouchTarget = Math.random() < 0.58 ? 0.85 : 0;
      }
      if (ai.crouchTarget < 0.3) {
        const spd = (incomingThreat ? 4.8 : 2.7) * (highIntensity ? 1.2 : 1.0);
        enemy.root.position.x += ai.strafeDir * spd * dt;
        if (enemy.root.position.x > ai.homeX + maxOffset) {
          enemy.root.position.x = ai.homeX + maxOffset;
          ai.strafeDir = -1;
        } else if (enemy.root.position.x < ai.homeX - maxOffset) {
          enemy.root.position.x = ai.homeX - maxOffset;
          ai.strafeDir = 1;
        }
      }
    }
  }

  // ===== 持枪敌人（AWP / CT步枪）上半身据枪姿势 =====
  ai.crouchNow = lerp(ai.crouchNow, ai.crouchTarget, Math.min(1, dt * 8));
  if (m.variant !== 'ct_knife') {
    const crouchDrop = ai.crouchNow * 0.34 + (isChargingSniper ? 0.08 : 0);
    m.hips.position.y = lerp(m.hips.position.y, 0.92 - crouchDrop + breath, k);
    m.upperBody.rotation.x = lerp(m.upperBody.rotation.x, 0.08 + ai.crouchNow * 0.16, k);
    m.upperBody.rotation.y = lerp(m.upperBody.rotation.y, -0.22, k);

    m.rightArm.shoulder.rotation.set(-1.12, 0.16, 0.14);
    m.rightArm.elbow.rotation.x = -0.78;
    m.leftArm.shoulder.rotation.set(-1.08, -0.56, -0.28);
    m.leftArm.elbow.rotation.x = -0.76;

    if (m.lensMat) {
      m.lensMat.emissiveIntensity = isChargingSniper
        ? 2.8 + Math.sin(rawTime * 36) * 1.4
        : 0.85;
    }
  }

  // ===== 统一双腿动态步法（根据真实位移速度屈膝迈步 / 跳跃收腿 / 蹲伏马步） =====
  const moveSpeed = Math.hypot(enemy.root.position.x - prevX, enemy.root.position.z - prevZ) / Math.max(0.001, dt);
  if (ai.jumpY > 0.08) {
    // 空中经典 CS 收腿跳
    m.leftLeg.hip.rotation.x = lerp(m.leftLeg.hip.rotation.x, -0.85, k);
    m.leftLeg.knee.rotation.x = lerp(m.leftLeg.knee.rotation.x, 1.35, k);
    m.rightLeg.hip.rotation.x = lerp(m.rightLeg.hip.rotation.x, -0.55, k);
    m.rightLeg.knee.rotation.x = lerp(m.rightLeg.knee.rotation.x, 1.05, k);
  } else if (ai.crouchNow > 0.35) {
    // 战术下蹲（蹲掩体躲剑气！）
    m.leftLeg.hip.rotation.x = lerp(m.leftLeg.hip.rotation.x, -0.82 * ai.crouchNow, k);
    m.leftLeg.knee.rotation.x = lerp(m.leftLeg.knee.rotation.x, 1.48 * ai.crouchNow, k);
    m.rightLeg.hip.rotation.x = lerp(m.rightLeg.hip.rotation.x, -0.68 * ai.crouchNow, k);
    m.rightLeg.knee.rotation.x = lerp(m.rightLeg.knee.rotation.x, 1.32 * ai.crouchNow, k);
  } else if (moveSpeed > 0.35) {
    enemy.walkCycle = (enemy.walkCycle || 0) + dt * moveSpeed * 2.3;
    const s = Math.sin(enemy.walkCycle);
    const c = Math.cos(enemy.walkCycle);
    m.leftLeg.hip.rotation.x = lerp(m.leftLeg.hip.rotation.x, s * 0.56, k);
    m.leftLeg.knee.rotation.x = lerp(m.leftLeg.knee.rotation.x, Math.max(0.1, -c * 0.68 + 0.25), k);
    m.rightLeg.hip.rotation.x = lerp(m.rightLeg.hip.rotation.x, -s * 0.56, k);
    m.rightLeg.knee.rotation.x = lerp(m.rightLeg.knee.rotation.x, Math.max(0.1, c * 0.68 + 0.25), k);
  } else {
    m.leftLeg.hip.rotation.x = lerp(m.leftLeg.hip.rotation.x, -0.2, k);
    m.leftLeg.knee.rotation.x = lerp(m.leftLeg.knee.rotation.x, 0.28, k);
    m.rightLeg.hip.rotation.x = lerp(m.rightLeg.hip.rotation.x, 0.18, k);
    m.rightLeg.knee.rotation.x = lerp(m.rightLeg.knee.rotation.x, 0.24, k);
  }
}
