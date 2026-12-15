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

/** 构造 CS 1.6 经典战术匕首（M9 刺刀风格，供试剑教官持握） */
function createTacticalKnife() {
  const knife = new THREE.Group();
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x202322, roughness: 0.8 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xc8d2da, roughness: 0.22, metalness: 0.88 });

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

  return { gun: knife, muzzleNode, lensMat: null };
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
    variant,
  };
}

/**
 * 实时驱动 CS 1.6 战术敌人动画（巡逻屈膝步法、据枪实时瞄准玩家、狙击屏息、受击后仰倒地）
 * 坐标系：敌人正面 +Z，故绕 X 轴负旋转 (-X) 为前抬臂/迈腿，膝关节正旋转 (+X) 为向后屈膝。
 */
export function updateCsEnemyAnimation(enemy, {
  dt,
  rawTime,
  playerPos,
  isChargingSniper,
}) {
  const m = enemy.model;
  const k = Math.min(1, dt * 10);
  const lerp = THREE.MathUtils.lerp;

  const prevX = enemy.prevX ?? enemy.root.position.x;
  const moveSpeed = Math.abs(enemy.root.position.x - prevX) / Math.max(0.001, dt);
  enemy.prevX = enemy.root.position.x;

  if (!enemy.alive) {
    // 逼真受击后仰倒地
    enemy.fallAngle = Math.min(Math.PI * 0.48, enemy.fallAngle + dt * 7.2);
    m.pivot.rotation.x = -enemy.fallAngle;
    m.hips.position.y = lerp(m.hips.position.y, 0.92, k);
    m.rightArm.shoulder.rotation.x = lerp(m.rightArm.shoulder.rotation.x, -2.15, k);
    m.leftArm.shoulder.rotation.x = lerp(m.leftArm.shoulder.rotation.x, -1.95, k);
    m.leftLeg.knee.rotation.x = lerp(m.leftLeg.knee.rotation.x, 0.55, k);
    m.rightLeg.knee.rotation.x = lerp(m.rightLeg.knee.rotation.x, 0.35, k);
    return;
  }

  // 复原起身
  if (enemy.fallAngle > 0) {
    enemy.fallAngle = Math.max(0, enemy.fallAngle - dt * 5.2);
    m.pivot.rotation.x = -enemy.fallAngle;
  }

  // 平滑转向玩家方向（正面 +Z 始终锁定玩家）
  const dx = playerPos.x - enemy.root.position.x;
  const dz = playerPos.z - enemy.root.position.z;
  const desiredYaw = Math.atan2(dx, dz);
  let diff = desiredYaw - m.pivot.rotation.y;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  m.pivot.rotation.y += diff * Math.min(1, dt * 6.5);

  const breath = Math.sin(rawTime * 2.4 + enemy.phase) * 0.02;

  if (m.variant === 'ct_knife') {
    // 近战试剑教官：侧身格斗持刀架势
    m.hips.position.y = lerp(m.hips.position.y, 0.89 + breath, k);
    m.upperBody.rotation.y = lerp(m.upperBody.rotation.y, -0.32, k);
    m.rightArm.shoulder.rotation.set(-0.98 + breath * 2.2, 0.16, 0.24);
    m.rightArm.elbow.rotation.x = -0.82;
    m.leftArm.shoulder.rotation.set(-0.88, -0.25, -0.32);
    m.leftArm.elbow.rotation.x = -1.12;
    m.leftLeg.hip.rotation.x = lerp(m.leftLeg.hip.rotation.x, -0.24, k);
    m.leftLeg.knee.rotation.x = lerp(m.leftLeg.knee.rotation.x, 0.36, k);
    m.rightLeg.hip.rotation.x = lerp(m.rightLeg.hip.rotation.x, 0.22, k);
    m.rightLeg.knee.rotation.x = lerp(m.rightLeg.knee.rotation.x, 0.28, k);
    return;
  }

  // 持枪敌人（AWP 狙击手 / CT 步枪手）
  const crouchAim = isChargingSniper ? 0.15 : 0;
  m.hips.position.y = lerp(m.hips.position.y, 0.92 - crouchAim + breath, k);
  m.upperBody.rotation.x = lerp(m.upperBody.rotation.x, 0.08 + crouchAim * 0.55, k);
  m.upperBody.rotation.y = lerp(m.upperBody.rotation.y, -0.22, k);

  // 双手据枪（右手扣扳机、左手稳托护木）
  m.rightArm.shoulder.rotation.set(-1.12, 0.16, 0.14);
  m.rightArm.elbow.rotation.x = -0.78;
  m.leftArm.shoulder.rotation.set(-1.08, -0.56, -0.28);
  m.leftArm.elbow.rotation.x = -0.76;

  // 狙击镜片红光闪烁警示
  if (m.lensMat) {
    m.lensMat.emissiveIntensity = isChargingSniper
      ? 2.4 + Math.sin(rawTime * 32) * 1.2
      : 0.85;
  }

  // 步法：移动时屈膝迈步，静止时稳健战术据枪步
  if (moveSpeed > 0.35) {
    enemy.walkCycle = (enemy.walkCycle || 0) + dt * moveSpeed * 2.2;
    const s = Math.sin(enemy.walkCycle);
    const c = Math.cos(enemy.walkCycle);
    m.leftLeg.hip.rotation.x = lerp(m.leftLeg.hip.rotation.x, s * 0.52, k);
    m.leftLeg.knee.rotation.x = lerp(m.leftLeg.knee.rotation.x, Math.max(0.1, -c * 0.65 + 0.25), k);
    m.rightLeg.hip.rotation.x = lerp(m.rightLeg.hip.rotation.x, -s * 0.52, k);
    m.rightLeg.knee.rotation.x = lerp(m.rightLeg.knee.rotation.x, Math.max(0.1, c * 0.65 + 0.25), k);
  } else {
    m.leftLeg.hip.rotation.x = lerp(m.leftLeg.hip.rotation.x, -0.18 - crouchAim * 1.3, k);
    m.leftLeg.knee.rotation.x = lerp(m.leftLeg.knee.rotation.x, 0.25 + crouchAim * 2.6, k);
    m.rightLeg.hip.rotation.x = lerp(m.rightLeg.hip.rotation.x, 0.16 - crouchAim * 1.1, k);
    m.rightLeg.knee.rotation.x = lerp(m.rightLeg.knee.rotation.x, 0.22 + crouchAim * 2.4, k);
  }
}
