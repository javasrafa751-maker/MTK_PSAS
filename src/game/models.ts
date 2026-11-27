import * as THREE from 'three';

export interface TerminalModelRig {
  group: THREE.Group;
  holoRingOuter: THREE.Mesh;
  holoRingInner: THREE.Mesh;
  screenMesh: THREE.Mesh;
  statusLightMat: THREE.MeshStandardMaterial;
  beaconLight: THREE.PointLight;
}

export interface BlastDoorRig {
  group: THREE.Group;
  leftLeaf: THREE.Group;
  rightLeaf: THREE.Group;
  laserGroup: THREE.Group;
  statusMat: THREE.MeshStandardMaterial;
  doorLight: THREE.PointLight;
}

export interface HoloCoreRig {
  group: THREE.Group;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
  ringC: THREE.Mesh;
  crystal: THREE.Mesh;
}

export interface GuardRobotRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  visorMat: THREE.MeshStandardMaterial;
  radarMat: THREE.MeshBasicMaterial;
  radarEdgeMat: THREE.LineBasicMaterial;
  radarGroup: THREE.Group;
}

/**
 * Composite 9-part Holographic Terminal Console (pivoted at bottom-center y=0).
 */
export function createTerminalModel(
  screenTexture: THREE.CanvasTexture,
  shadowTexture: THREE.CanvasTexture
): TerminalModelRig {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.72,
    metalness: 0.4,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.28,
    metalness: 0.85,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x0b1324,
    roughness: 0.35,
    metalness: 0.6,
  });
  const statusLightMat = new THREE.MeshStandardMaterial({
    color: 0x00e5ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.1,
  });

  const shadowPlane = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 24),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  group.add(shadowPlane);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.84, 0.18, 8), baseMat);
  plinth.position.y = 0.09;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.14, 8), trimMat);
  collar.position.y = 0.25;
  collar.castShadow = true;
  group.add(collar);

  const strutGeo = new THREE.BoxGeometry(0.16, 0.88, 0.36);
  const leftStrut = new THREE.Mesh(strutGeo, baseMat);
  leftStrut.position.set(-0.26, 0.72, -0.04);
  leftStrut.rotation.x = -0.1;
  leftStrut.castShadow = true;
  group.add(leftStrut);

  const rightStrut = new THREE.Mesh(strutGeo, baseMat);
  rightStrut.position.set(0.26, 0.72, -0.04);
  rightStrut.rotation.x = -0.1;
  rightStrut.castShadow = true;
  group.add(rightStrut);

  const consoleHousing = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.16, 0.68), trimMat);
  consoleHousing.position.set(0, 1.15, 0.05);
  consoleHousing.rotation.x = 0.26;
  consoleHousing.castShadow = true;
  group.add(consoleHousing);

  const keyDeck = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.42), deckMat);
  keyDeck.position.set(0, 1.22, 0.1);
  keyDeck.rotation.x = 0.26;
  group.add(keyDeck);

  const emitterBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.08, 16), trimMat);
  emitterBase.position.set(0, 1.27, -0.14);
  group.add(emitterBase);

  const emitterGlow = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.025, 10, 24),
    statusLightMat
  );
  emitterGlow.rotation.x = Math.PI / 2;
  emitterGlow.position.set(0, 1.32, -0.14);
  group.add(emitterGlow);

  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTexture,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.08), screenMat);
  screenMesh.position.set(0, 1.98, -0.16);
  group.add(screenMesh);

  const holoRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.014, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.55 })
  );
  holoRingOuter.position.set(0, 1.98, -0.16);
  group.add(holoRingOuter);

  const holoRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.012, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.5 })
  );
  holoRingInner.position.set(0, 1.98, -0.16);
  group.add(holoRingInner);

  const beaconLight = new THREE.PointLight(0x00e5ff, 1.8, 6.0, 1.8);
  beaconLight.position.set(0, 2.1, 0.25);
  group.add(beaconLight);

  return {
    group,
    holoRingOuter,
    holoRingInner,
    screenMesh,
    statusLightMat,
    beaconLight,
  };
}

/**
 * Composite 8-part Futuristic Automated Security Blast Door.
 */
export function createBlastDoorModel(): BlastDoorRig {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x161f33,
    roughness: 0.55,
    metalness: 0.75,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.85,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.25,
    metalness: 0.9,
  });
  const statusMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 1.05,
    roughness: 0.25,
  });

  const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.4, 0.52), frameMat);
  leftJamb.position.set(-1.96, 1.7, 0);
  leftJamb.castShadow = true;
  leftJamb.receiveShadow = true;
  group.add(leftJamb);

  const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.4, 0.52), frameMat);
  rightJamb.position.set(1.96, 1.7, 0);
  rightJamb.castShadow = true;
  rightJamb.receiveShadow = true;
  group.add(rightJamb);

  const topHeader = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.45, 0.56), frameMat);
  topHeader.position.set(0, 3.38, 0);
  group.add(topHeader);

  const statusBar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 0.6), statusMat);
  statusBar.position.set(0, 3.38, 0);
  group.add(statusBar);

  const makeLeaf = (side: -1 | 1) => {
    const leaf = new THREE.Group();
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.82, 3.15, 0.24), doorMat);
    panel.position.set(side * 0.91, 1.575, 0);
    panel.castShadow = true;
    panel.receiveShadow = true;
    leaf.add(panel);

    const brace = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.26, 0.29), trimMat);
    brace.position.set(side * 0.91, 1.58, 0);
    leaf.add(brace);

    const verticalStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.7, 0.28), statusMat);
    verticalStrip.position.set(side * 0.16, 1.575, 0);
    leaf.add(verticalStrip);

    return leaf;
  };

  const leftLeaf = makeLeaf(-1);
  const rightLeaf = makeLeaf(1);
  group.add(leftLeaf, rightLeaf);

  const laserGroup = new THREE.Group();
  const laserMat = new THREE.MeshBasicMaterial({
    color: 0xff2a4b,
    transparent: true,
    opacity: 0.85,
  });
  for (const y of [0.7, 1.5, 2.3]) {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 3.55, 8), laserMat);
    beam.rotation.z = Math.PI / 2;
    beam.position.set(0, y, 0.18);
    laserGroup.add(beam);
  }
  group.add(laserGroup);

  const doorLight = new THREE.PointLight(0xef4444, 1.6, 6.0, 1.8);
  doorLight.position.set(0, 2.9, 0.6);
  group.add(doorLight);

  return {
    group,
    leftLeaf,
    rightLeaf,
    laserGroup,
    statusMat,
    doorLight,
  };
}

/**
 * Composite 9-part Menacing Security Guard Robot with 3D Floor Radar Cone.
 * Local forward is +Z so yaw = Math.atan2(dx, dz) points directly down the cone.
 */
export function createGuardRobotModel(
  radarRange: number,
  radarHalfAngle: number,
  shadowTexture: THREE.CanvasTexture
): GuardRobotRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.42,
    metalness: 0.78,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x272e3f,
    roughness: 0.25,
    metalness: 0.9,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.8,
    roughness: 0.15,
  });

  // 1. Contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 18),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  // 2. Hover thruster skirt
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.52, 0.34, 8), armorMat);
  skirt.position.y = 0.28;
  skirt.castShadow = true;
  bodyGroup.add(skirt);

  // 3. Glow core ring
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 24), visorMat);
  coreRing.rotation.x = Math.PI / 2;
  coreRing.position.y = 0.46;
  bodyGroup.add(coreRing);

  // 4. Armored torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.78, 0.54), hullMat);
  torso.position.y = 0.95;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // 5. Shoulder pauldrons
  const pauldronGeo = new THREE.BoxGeometry(0.28, 0.26, 0.62);
  const leftPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  leftPauldron.position.set(-0.48, 1.24, 0);
  leftPauldron.rotation.z = 0.22;
  bodyGroup.add(leftPauldron);

  const rightPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  rightPauldron.position.set(0.48, 1.24, 0);
  rightPauldron.rotation.z = -0.22;
  bodyGroup.add(rightPauldron);

  // 6. Head & sinister red visor
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.44), armorMat);
  head.position.set(0, 1.54, 0.02);
  head.castShadow = true;
  bodyGroup.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.1), visorMat);
  visor.position.set(0, 1.55, 0.23);
  bodyGroup.add(visor);

  // 7. Twin scanner / stun arms
  const armGeo = new THREE.BoxGeometry(0.18, 0.65, 0.24);
  const leftArm = new THREE.Mesh(armGeo, hullMat);
  leftArm.position.set(-0.5, 0.9, 0.12);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, hullMat);
  rightArm.position.set(0.5, 0.9, 0.12);
  bodyGroup.add(rightArm);

  // 8. Visual 3D Detection Radar Cone projected on floor along +Z
  const radarGroup = new THREE.Group();
  radarGroup.position.y = 0.038;

  // Build custom sector geometry in XZ plane centered around +Z
  const segments = 20;
  const positions: number[] = [];
  const edgePts: THREE.Vector3[] = [new THREE.Vector3(0, 0.01, 0)];
  for (let i = 0; i < segments; i++) {
    const a0 = -radarHalfAngle + (i / segments) * (radarHalfAngle * 2);
    const a1 = -radarHalfAngle + ((i + 1) / segments) * (radarHalfAngle * 2);
    const x0 = Math.sin(a0) * radarRange;
    const z0 = Math.cos(a0) * radarRange;
    const x1 = Math.sin(a1) * radarRange;
    const z1 = Math.cos(a1) * radarRange;

    positions.push(0, 0, 0, x0, 0, z0, x1, 0, z1);
    edgePts.push(new THREE.Vector3(x0, 0.01, z0));
    if (i === segments - 1) {
      edgePts.push(new THREE.Vector3(x1, 0.01, z1));
      edgePts.push(new THREE.Vector3(0, 0.01, 0));
    }
  }

  const sectorGeo = new THREE.BufferGeometry();
  sectorGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const radarMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const sectorMesh = new THREE.Mesh(sectorGeo, radarMat);
  radarGroup.add(sectorMesh);

  const edgeGeo = new THREE.BufferGeometry().setFromPoints(edgePts);
  const radarEdgeMat = new THREE.LineBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.72,
  });
  const edgeLine = new THREE.Line(edgeGeo, radarEdgeMat);
  radarGroup.add(edgeLine);

  group.add(radarGroup);

  return {
    group,
    bodyGroup,
    leftArm,
    rightArm,
    visorMat,
    radarMat,
    radarEdgeMat,
    radarGroup,
  };
}

/**
 * Composite 5-part Cyberpunk Server Rack (pivoted bottom-center).
 */
export function createServerRackModel(
  accentColor: number,
  shadowTexture: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0b101d,
    roughness: 0.7,
    metalness: 0.45,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.28,
    metalness: 0.85,
  });
  const ledMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.1, 16),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.9, 1.05), bodyMat);
  chassis.position.y = 1.45;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 1.12), bezelMat);
  topCap.position.y = 2.96;
  group.add(topCap);

  for (let i = 0; i < 6; i++) {
    const y = 0.4 + i * 0.42;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.26, 1.09), bezelMat);
    blade.position.y = y;
    group.add(blade);

    const led = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 1.11), ledMat);
    led.position.y = y + 0.04;
    group.add(led);
  }

  return group;
}

/**
 * Composite 4-part Overhead Holographic Encryption Gyroscope for Level 3.
 */
export function createHoloCoreModel(): HoloCoreRig {
  const group = new THREE.Group();

  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x00e5ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.8,
  });
  const purpleMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0xa855f7,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.8,
  });

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.035, 12, 48), cyanMat);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.03, 12, 42), purpleMat);
  const ringC = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.025, 12, 36), cyanMat);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), purpleMat);

  group.add(ringA, ringB, ringC, crystal);

  return { group, ringA, ringB, ringC, crystal };
}

/**
 * Composite 5-part Scientific Lab Workstation Desk.
 */
export function createLabDeskModel(shadowTexture: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.85,
  });
  const topMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.65,
    metalness: 0.25,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.4, 16),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.0, 1.3, 1);
  shadow.position.y = 0.015;
  group.add(shadow);

  const legGeo = new THREE.BoxGeometry(0.12, 0.82, 0.86);
  const leftLeg = new THREE.Mesh(legGeo, metalMat);
  leftLeg.position.set(-0.92, 0.41, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, metalMat);
  rightLeg.position.set(0.92, 0.41, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 1.05), topMat);
  tableTop.position.set(0, 0.85, 0);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.12), metalMat);
  stand.position.set(0, 1.05, -0.28);
  group.add(stand);

  const monitor = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.56, 0.05), glowMat);
  monitor.position.set(0, 1.24, -0.22);
  group.add(monitor);

  return group;
}
