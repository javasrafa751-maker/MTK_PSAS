import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from './audio';
import {
  findNearestInteractableTerminal,
  GamePhase,
  resolvePlayerMovement,
} from './engine';
import { createGuardRuntime, GuardRuntime, updateGuardsAI } from './guards';
import {
  getLevelMeta,
  GUARD_CONFIGS,
  LEVEL_METAS,
  PLAYER_SPAWN,
  TERMINALS,
  TerminalSlot,
} from './levels';
import {
  BlastDoorRig,
  createBlastDoorModel,
  createGuardRobotModel,
  createHoloCoreModel,
  createLabDeskModel,
  createServerRackModel,
  createTerminalModel,
  GuardRobotRig,
  HoloCoreRig,
  TerminalModelRig,
} from './models';
import { MathQuestion } from './questions';
import {
  createContactShadowTexture,
  createCyberFloorTextures,
  createTerminalScreenTexture,
  createWallPanelTexture,
  updateTerminalScreenTexture,
} from './textures';

export interface SceneCallbacks {
  onNearbyTerminalChange: (terminal: TerminalSlot | null) => void;
  onLevelTimerTick: (remainingSeconds: number, totalElapsedSeconds: number) => void;
  onTimeExpired: () => void;
  onDetectionChange: (detected: boolean) => void;
  onGuardCatch: () => void;
  onEnterLevel: (levelId: 2 | 3) => void;
  onVictorySequenceComplete: () => void;
  onPointerLockChange: (locked: boolean) => void;
}

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _targetColor = new THREE.Color();

export class CyberLabScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private callbacksRef: { current: SceneCallbacks };

  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();

  // State mirror
  private phase: GamePhase = 'title';
  private activeLevel: 1 | 2 | 3 = 1;
  private modalOpen = false;
  private unlockedDoors: Record<1 | 2 | 3, boolean> = { 1: false, 2: false, 3: false };
  private solvedTerminals: Record<string, boolean> = {};
  private levelQuestions: Record<1 | 2 | 3, MathQuestion[]>;
  private securityDisabled = false;

  // Player state
  private playerX: number = PLAYER_SPAWN.x;
  private playerZ: number = PLAYER_SPAWN.z;
  private yaw: number = PLAYER_SPAWN.yaw;
  private pitch: number = PLAYER_SPAWN.pitch;
  private roll = 0;
  private velX = 0;
  private velZ = 0;
  private walkDist = 0;

  // Timers & feedback
  private levelTimeRemaining: number = getLevelMeta(1).timeLimitSeconds;
  private totalElapsedSeconds = 0;
  private lastReportedRemaining = -1;
  private lastReportedTotal = -1;
  private timeExpiredTriggered = false;
  private lastNearbyId: string | null = null;
  private lastDetected = false;
  private playerInvulnTimer = 0;
  private damageShakeTimer = 0;

  // Defeat / Victory camera sequences
  private defeatAnimTime = 0;
  private victorySequenceActive = false;
  private victorySequenceTimer = 0;
  private victoryCompleted = false;

  // Input state
  private keys = new Set<string>();
  private isDraggingLook = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private pointerLocked = false;

  // 3D rigs & lights
  private terminalRigs = new Map<string, { rig: TerminalModelRig; tex: THREE.CanvasTexture; slot: TerminalSlot }>();
  private doors = new Map<1 | 2 | 3, { rig: BlastDoorRig; openAmount: number }>();
  private guardRigs = new Map<string, GuardRobotRig>();
  private guardRuntimes: GuardRuntime[] = [];
  private holoCore!: HoloCoreRig;
  private particles!: THREE.Points;
  private exitBeaconMat!: THREE.MeshStandardMaterial;

  // Per-level dynamic atmosphere lighting
  private hemiLight!: THREE.HemisphereLight;
  private room1Light!: THREE.PointLight;
  private room2Light!: THREE.PointLight;
  private room3Light!: THREE.PointLight;
  private l1StripMat!: THREE.MeshStandardMaterial;
  private l2StripMat!: THREE.MeshStandardMaterial;
  private l3StripMat!: THREE.MeshStandardMaterial;

  // Disposable references
  private resizeObserver: ResizeObserver | null = null;
  private boundHandlers: Array<() => void> = [];

  constructor(
    container: HTMLElement,
    callbacksRef: { current: SceneCallbacks },
    initialQuestions: Record<1 | 2 | 3, MathQuestion[]>
  ) {
    this.container = container;
    this.callbacksRef = callbacksRef;
    this.levelQuestions = initialQuestions;

    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'cyber-lab-canvas');
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050914);
    this.scene.fog = new THREE.FogExp2(0x050914, 0.022);

    this.camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 110);
    this.camera.position.set(PLAYER_SPAWN.x, PLAYER_SPAWN.y, PLAYER_SPAWN.z);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    this.setupLighting();
    this.buildLaboratoryWorld();
    this.buildGuards();
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.lastTime = performance.now();
    this.tick();
  }

  private setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x090d1a, 0.85);
    this.scene.add(this.hemiLight);

    const keyLight = new THREE.DirectionalLight(0xdbeafe, 1.15);
    keyLight.position.set(8, 16, 10);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 90;
      keyLight.shadow.camera.left = -20;
      keyLight.shadow.camera.right = 20;
      keyLight.shadow.camera.top = 42;
      keyLight.shadow.camera.bottom = -42;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    // Level 1: flickering blue abandoned lab light
    this.room1Light = new THREE.PointLight(0x38bdf8, 2.2, 24, 1.4);
    this.room1Light.position.set(0, 4.1, -2.0);
    this.scene.add(this.room1Light);

    // Level 2: darker crimson/red security server light
    this.room2Light = new THREE.PointLight(0xef4444, 2.0, 28, 1.4);
    this.room2Light.position.set(0, 4.1, -25.0);
    this.scene.add(this.room2Light);

    // Level 3: intense crimson/purple core light
    this.room3Light = new THREE.PointLight(0xc026d3, 2.4, 30, 1.4);
    this.room3Light.position.set(0, 4.1, -52.0);
    this.scene.add(this.room3Light);
  }

  private buildLaboratoryWorld() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const floorTextures = createCyberFloorTextures(maxAniso);
    const wallTextures = createWallPanelTexture(maxAniso);
    const shadowTex = createContactShadowTexture();

    // Floor spanning all 3 rooms + extraction bay (width 28m, length 84m, z: 9 to -75)
    floorTextures.map.repeat.set(14, 42);
    floorTextures.roughnessMap.repeat.set(14, 42);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: floorTextures.map,
      roughnessMap: floorTextures.roughnessMap,
      roughness: 0.65,
      metalness: 0.35,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(28, 84), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -32);
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Ceiling
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0x060a13,
      roughness: 0.85,
      metalness: 0.25,
    });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(28, 84), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 4.6, -32);
    this.scene.add(ceiling);

    wallTextures.map.repeat.set(4, 2);
    wallTextures.bumpMap.repeat.set(4, 2);
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: wallTextures.map,
      bumpMap: wallTextures.bumpMap,
      bumpScale: 0.03,
      roughness: 0.55,
      metalness: 0.45,
    });

    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material = wallMat
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      m.castShadow = true;
      this.scene.add(m);
      return m;
    };

    // === LEVEL 1 GEOMETRY (x: -10..10, z: -12..8) ===
    addBox(20.6, 4.6, 0.4, 0, 2.3, 8.1); // South wall
    addBox(0.4, 4.6, 20.4, -10.1, 2.3, -2.0); // West
    addBox(0.4, 4.6, 20.4, 10.1, 2.3, -2.0); // East

    // Level 1 Stealth Cover Pillars (matches l1-cover-w & l1-cover-e)
    const coverMat = new THREE.MeshStandardMaterial({
      color: 0x162238,
      roughness: 0.45,
      metalness: 0.65,
    });
    addBox(1.8, 3.1, 1.8, -3.5, 1.55, 2.3, coverMat);
    addBox(1.8, 3.1, 1.8, 3.5, 1.55, -3.3, coverMat);

    // Partition 1 (z = -12, doorway x in [-1.8, 1.8])
    addBox(8.5, 4.6, 0.4, -6.05, 2.3, -12.0);
    addBox(8.5, 4.6, 0.4, 6.05, 2.3, -12.0);
    addBox(3.8, 1.25, 0.4, 0, 3.975, -12.0);

    // === LEVEL 2 GEOMETRY (x: -12..12, z: -38..-12) ===
    addBox(0.4, 4.6, 26.4, -12.1, 2.3, -25.0);
    addBox(0.4, 4.6, 26.4, 12.1, 2.3, -25.0);

    // Partition 2 (z = -38, doorway x in [-1.8, 1.8])
    addBox(10.5, 4.6, 0.4, -7.05, 2.3, -38.0);
    addBox(10.5, 4.6, 0.4, 7.05, 2.3, -38.0);
    addBox(3.8, 1.25, 0.4, 0, 3.975, -38.0);

    // === LEVEL 3 GEOMETRY (x: -13..13, z: -66..-38) ===
    addBox(0.4, 4.6, 28.4, -13.1, 2.3, -52.0);
    addBox(0.4, 4.6, 28.4, 13.1, 2.3, -52.0);

    // Level 3 Core Shielding Pillars (matches l3-pillar-nw/ne/sw/se)
    const corePillarMat = new THREE.MeshStandardMaterial({
      color: 0x18122b,
      roughness: 0.4,
      metalness: 0.72,
    });
    for (const [px, pz] of [
      [-5.4, -46.5],
      [5.4, -46.5],
      [-5.4, -55.5],
      [5.4, -55.5],
    ] as Array<[number, number]>) {
      addBox(1.6, 4.6, 2.0, px, 2.3, pz, corePillarMat);
    }

    // Partition 3 / Main Exit Wall (z = -66, doorway x in [-1.9, 1.9])
    addBox(11.4, 4.6, 0.4, -7.6, 2.3, -66.0);
    addBox(11.4, 4.6, 0.4, 7.6, 2.3, -66.0);
    addBox(4.0, 1.25, 0.4, 0, 3.975, -66.0);

    // === EXTRACTION AIRLOCK (x: -2.4..2.4, z: -72..-66) ===
    addBox(0.4, 4.6, 6.4, -2.35, 2.3, -69.0);
    addBox(0.4, 4.6, 6.4, 2.35, 2.3, -69.0);
    addBox(5.2, 4.6, 0.4, 0, 2.3, -72.1);

    // Level-specific emissive neon fixture materials (flickered in updateScene)
    this.l1StripMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    this.l2StripMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.35,
      roughness: 0.2,
    });
    this.l3StripMat = new THREE.MeshStandardMaterial({
      color: 0xc026d3,
      emissive: 0xd946ef,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });

    // Instanced ceiling neon fixtures per room
    const fixtureGeo = new THREE.BoxGeometry(2.6, 0.08, 0.2);
    const dummy = new THREE.Object3D();

    const addFixtures = (
      mat: THREE.Material,
      zStart: number,
      zStep: number,
      rows: number,
      xOffset: number
    ) => {
      const inst = new THREE.InstancedMesh(fixtureGeo, mat, rows * 2);
      for (let i = 0; i < rows * 2; i++) {
        const side = i % 2 === 0 ? -xOffset : xOffset;
        const row = Math.floor(i / 2);
        dummy.position.set(side, 4.54, zStart - row * zStep);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.computeBoundingSphere();
      this.scene.add(inst);
    };

    addFixtures(this.l1StripMat, 5.5, 4.2, 4, 3.6);
    addFixtures(this.l2StripMat, -14.5, 4.8, 5, 4.5);
    addFixtures(this.l3StripMat, -41.0, 4.8, 5, 5.2);

    // Vertical wall neon trim strips
    const vPillarGeo = new THREE.BoxGeometry(0.14, 4.2, 0.14);
    const makeWallStrips = (mat: THREE.Material, coords: Array<[number, number]>) => {
      const inst = new THREE.InstancedMesh(vPillarGeo, mat, coords.length);
      coords.forEach(([x, z], idx) => {
        dummy.position.set(x, 2.1, z);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.computeBoundingSphere();
      this.scene.add(inst);
    };

    makeWallStrips(this.l1StripMat, [
      [-9.8, 4.0],
      [-9.8, -2.0],
      [-9.8, -8.0],
      [9.8, 4.0],
      [9.8, -2.0],
      [9.8, -8.0],
    ]);
    makeWallStrips(this.l2StripMat, [
      [-11.8, -16.0],
      [-11.8, -25.0],
      [-11.8, -34.0],
      [11.8, -16.0],
      [11.8, -25.0],
      [11.8, -34.0],
    ]);
    makeWallStrips(this.l3StripMat, [
      [-12.8, -43.0],
      [-12.8, -52.0],
      [-12.8, -61.0],
      [12.8, -43.0],
      [12.8, -52.0],
      [12.8, -61.0],
    ]);

    // Corridor guide strip along center
    const guideMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.22,
    });
    const guideStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 74), guideMat);
    guideStrip.rotation.x = -Math.PI / 2;
    guideStrip.position.set(0, 0.02, -31);
    this.scene.add(guideStrip);

    // Level 1 perimeter Lab Desks (clear of main floor & colliders)
    const deskWest = createLabDeskModel(shadowTex);
    deskWest.position.set(-8.9, 0, -4.5);
    deskWest.rotation.y = Math.PI / 2;
    this.scene.add(deskWest);

    const deskEast = createLabDeskModel(shadowTex);
    deskEast.position.set(8.9, 0, 3.2);
    deskEast.rotation.y = -Math.PI / 2;
    this.scene.add(deskEast);

    // Level 2 Server Rack Aisles (2 racks per collider block for visual fidelity)
    const rackAisleCenters: Array<[number, number, number]> = [
      [-4.3, -19.6, 0xef4444],
      [4.3, -19.6, 0x00e5ff],
      [-4.3, -27.6, 0x00e5ff],
      [4.3, -27.6, 0xef4444],
    ];
    for (const [rx, rz, color] of rackAisleCenters) {
      for (const dz of [-0.7, 0.7]) {
        const rack = createServerRackModel(color, shadowTex);
        rack.position.set(rx, 0, rz + dz);
        rack.rotation.y = rx < 0 ? Math.PI / 2 : -Math.PI / 2;
        this.scene.add(rack);
      }
    }

    // Level 3 Overhead Holographic Encryption Gyroscope
    this.holoCore = createHoloCoreModel();
    this.holoCore.group.position.set(0, 3.65, -52.0);
    this.holoCore.group.scale.setScalar(0.8);
    this.scene.add(this.holoCore.group);

    // Extraction Portal Beacon
    this.exitBeaconMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.8,
      transparent: true,
      opacity: 0.78,
    });
    const exitPortal = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), this.exitBeaconMat);
    exitPortal.position.set(0, 1.8, -71.75);
    this.scene.add(exitPortal);

    // 9 Holographic Terminals (3 per level)
    for (const slot of TERMINALS) {
      const q = this.levelQuestions[slot.levelId][slot.slotIndex];
      const screenTex = createTerminalScreenTexture(slot.code, q, false, maxAniso);
      const rig = createTerminalModel(screenTex, shadowTex);
      rig.group.position.set(slot.position.x, 0, slot.position.z);
      rig.group.rotation.y = slot.position.rotY;
      this.scene.add(rig.group);
      this.terminalRigs.set(slot.id, { rig, tex: screenTex, slot });
    }

    // 3 Automated Security Blast Doors
    for (const meta of LEVEL_METAS) {
      const rig = createBlastDoorModel();
      rig.group.position.set(0, 0, meta.doorZ);
      this.scene.add(rig.group);
      this.doors.set(meta.doorId, { rig, openAmount: 0 });
    }

    // Ambient cyber particles
    const particleCount = 220;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = 0.4 + Math.random() * 3.8;
      positions[i * 3 + 2] = 7 - Math.random() * 76;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.06,
      transparent: true,
      opacity: 0.5,
    });
    this.particles = new THREE.Points(pGeo, pMat);
    this.scene.add(this.particles);
  }

  private buildGuards() {
    const shadowTex = createContactShadowTexture();
    this.guardRuntimes = GUARD_CONFIGS.map((cfg) => {
      const runtime = createGuardRuntime(cfg);
      const rig = createGuardRobotModel(cfg.radarRange, cfg.radarHalfAngle, shadowTex);
      rig.group.position.set(runtime.x, 0, runtime.z);
      rig.group.rotation.y = runtime.yaw;
      this.scene.add(rig.group);
      this.guardRigs.set(cfg.id, rig);
      return runtime;
    });
  }

  private bindEvents() {
    const canvas = this.renderer.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        return;
      }
      this.keys.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      this.keys.delete(e.code);
    };

    const onWindowBlur = () => {
      this.keys.clear();
      this.isDraggingLook = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        this.keys.clear();
        this.isDraggingLook = false;
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (this.phase !== 'playing' || this.modalOpen || this.victorySequenceActive) return;
      this.isDraggingLook = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      if (document.pointerLockElement !== canvas) {
        try {
          const maybePromise = canvas.requestPointerLock?.() as unknown as Promise<void> | undefined;
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(() => {});
          }
        } catch {
          // Fallback drag look remains active
        }
      }
    };

    const onMouseUp = () => {
      this.isDraggingLook = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (this.phase !== 'playing' || this.modalOpen || this.victorySequenceActive) return;
      let dx = 0;
      let dy = 0;

      if (document.pointerLockElement === canvas) {
        dx = e.movementX || 0;
        dy = e.movementY || 0;
      } else if (this.isDraggingLook) {
        dx = e.clientX - this.lastMouseX;
        dy = e.clientY - this.lastMouseY;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      } else {
        return;
      }

      const sensitivity = 0.0024;
      this.yaw -= dx * sensitivity;
      this.pitch = THREE.MathUtils.clamp(
        this.pitch - dy * sensitivity,
        -Math.PI * 0.42,
        Math.PI * 0.42
      );
    };

    const onPointerLockChange = () => {
      this.pointerLocked = document.pointerLockElement === canvas;
      this.callbacksRef.current.onPointerLockChange(this.pointerLocked);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    canvas.addEventListener('webglcontextlost', onContextLost);

    this.resizeObserver = new ResizeObserver(() => {
      if (this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
    this.resizeObserver.observe(this.container);

    this.boundHandlers.push(() => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
    });
  }

  public syncState(params: {
    phase: GamePhase;
    currentLevel: 1 | 2 | 3;
    modalOpen: boolean;
    unlockedDoors: Record<1 | 2 | 3, boolean>;
    solvedTerminals: Record<string, boolean>;
    levelQuestions: Record<1 | 2 | 3, MathQuestion[]>;
  }) {
    const prevPhase = this.phase;
    this.phase = params.phase;
    this.activeLevel = params.currentLevel;
    this.modalOpen = params.modalOpen;
    this.unlockedDoors = { ...params.unlockedDoors };

    if (params.modalOpen || params.phase !== 'playing') {
      this.keys.clear();
      this.isDraggingLook = false;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
    }

    if (params.phase === 'defeat' && prevPhase !== 'defeat') {
      this.defeatAnimTime = 0;
    }

    const questionsChanged = this.levelQuestions !== params.levelQuestions;
    this.levelQuestions = params.levelQuestions;

    for (const slot of TERMINALS) {
      const wasSolved = Boolean(this.solvedTerminals[slot.id]);
      const nowSolved = Boolean(params.solvedTerminals[slot.id]);
      if (wasSolved !== nowSolved || questionsChanged) {
        this.solvedTerminals[slot.id] = nowSolved;
        const entry = this.terminalRigs.get(slot.id);
        if (entry) {
          const q = this.levelQuestions[slot.levelId][slot.slotIndex];
          updateTerminalScreenTexture(entry.tex, slot.code, q, nowSolved);
          const color = nowSolved ? 0x10b981 : 0x00e5ff;
          entry.rig.statusLightMat.color.setHex(color);
          entry.rig.statusLightMat.emissive.setHex(color);
          entry.rig.beaconLight.color.setHex(color);
        }
      }
    }

    for (const meta of LEVEL_METAS) {
      const door = this.doors.get(meta.doorId);
      if (door) {
        const isUnlocked = params.unlockedDoors[meta.doorId];
        const doorColor = isUnlocked ? 0x10b981 : 0xef4444;
        door.rig.statusMat.color.setHex(doorColor);
        door.rig.statusMat.emissive.setHex(doorColor);
        door.rig.doorLight.color.setHex(doorColor);
      }
    }

    if (prevPhase === 'title' && params.phase === 'playing') {
      this.resetFullGame(params.levelQuestions);
    }
  }

  public resetFullGame(questions: Record<1 | 2 | 3, MathQuestion[]>) {
    this.levelQuestions = questions;
    this.activeLevel = 1;
    this.playerX = PLAYER_SPAWN.x;
    this.playerZ = PLAYER_SPAWN.z;
    this.yaw = PLAYER_SPAWN.yaw;
    this.pitch = PLAYER_SPAWN.pitch;
    this.roll = 0;
    this.velX = 0;
    this.velZ = 0;
    this.walkDist = 0;

    this.levelTimeRemaining = getLevelMeta(1).timeLimitSeconds;
    this.totalElapsedSeconds = 0;
    this.lastReportedRemaining = this.levelTimeRemaining;
    this.lastReportedTotal = 0;
    this.timeExpiredTriggered = false;
    this.lastNearbyId = null;
    this.lastDetected = false;
    this.playerInvulnTimer = 0.8;
    this.damageShakeTimer = 0;
    this.securityDisabled = false;
    this.victorySequenceActive = false;
    this.victorySequenceTimer = 0;
    this.victoryCompleted = false;
    this.keys.clear();

    this.solvedTerminals = {};
    this.unlockedDoors = { 1: false, 2: false, 3: false };

    this.resetGuardsForAllLevels();
    this.refreshAllTerminalsAndDoors();
  }

  public resetForLevelCheckpoint(
    levelId: 1 | 2 | 3,
    questions: Record<1 | 2 | 3, MathQuestion[]>
  ) {
    const meta = getLevelMeta(levelId);
    this.levelQuestions = questions;
    this.activeLevel = levelId;
    this.playerX = meta.spawn.x;
    this.playerZ = meta.spawn.z;
    this.yaw = meta.spawn.yaw;
    this.pitch = meta.spawn.pitch;
    this.roll = 0;
    this.velX = 0;
    this.velZ = 0;
    this.walkDist = 0;

    this.levelTimeRemaining = meta.timeLimitSeconds;
    this.lastReportedRemaining = meta.timeLimitSeconds;
    this.timeExpiredTriggered = false;
    this.lastNearbyId = null;
    this.lastDetected = false;
    this.playerInvulnTimer = 1.2;
    this.damageShakeTimer = 0;
    this.securityDisabled = false;
    this.victorySequenceActive = false;
    this.victoryCompleted = false;
    this.keys.clear();

    // Reset guards belonging to this level back to patrol start
    this.guardRuntimes = this.guardRuntimes.map((g) => {
      if (g.config.levelId !== levelId) return g;
      return createGuardRuntime(g.config);
    });
    for (const g of this.guardRuntimes) {
      const rig = this.guardRigs.get(g.config.id);
      if (rig) {
        rig.radarGroup.visible = true;
        rig.group.position.set(g.x, 0, g.z);
        rig.group.rotation.y = g.yaw;
      }
    }

    // Clear solved flags only for this level
    for (const slot of TERMINALS) {
      if (slot.levelId === levelId) {
        this.solvedTerminals[slot.id] = false;
      }
    }
    this.unlockedDoors[levelId] = false;
    this.refreshAllTerminalsAndDoors();
  }

  private resetGuardsForAllLevels() {
    this.guardRuntimes = GUARD_CONFIGS.map((cfg) => createGuardRuntime(cfg));
    for (const g of this.guardRuntimes) {
      const rig = this.guardRigs.get(g.config.id);
      if (rig) {
        rig.radarGroup.visible = true;
        rig.group.position.set(g.x, 0, g.z);
        rig.group.rotation.y = g.yaw;
      }
    }
  }

  private refreshAllTerminalsAndDoors() {
    for (const slot of TERMINALS) {
      const entry = this.terminalRigs.get(slot.id);
      if (entry) {
        const solved = Boolean(this.solvedTerminals[slot.id]);
        const q = this.levelQuestions[slot.levelId][slot.slotIndex];
        updateTerminalScreenTexture(entry.tex, slot.code, q, solved);
        const color = solved ? 0x10b981 : 0x00e5ff;
        entry.rig.statusLightMat.color.setHex(color);
        entry.rig.statusLightMat.emissive.setHex(color);
        entry.rig.beaconLight.color.setHex(color);
      }
    }

    for (const meta of LEVEL_METAS) {
      const door = this.doors.get(meta.doorId);
      if (door) {
        const unlocked = Boolean(this.unlockedDoors[meta.doorId]);
        door.openAmount = unlocked ? 1 : 0;
        door.rig.leftLeaf.position.x = unlocked ? -1.65 : 0;
        door.rig.rightLeaf.position.x = unlocked ? 1.65 : 0;
        door.rig.laserGroup.visible = !unlocked;
        const doorColor = unlocked ? 0x10b981 : 0xef4444;
        door.rig.statusMat.color.setHex(doorColor);
        door.rig.statusMat.emissive.setHex(doorColor);
        door.rig.doorLight.color.setHex(doorColor);
      }
    }
  }

  public triggerDamageEffect() {
    this.damageShakeTimer = 0.45;
  }

  public startVictoryCameraSequence() {
    if (this.victorySequenceActive) return;
    this.securityDisabled = true;
    this.victorySequenceActive = true;
    this.victorySequenceTimer = 0;
    this.victoryCompleted = false;
    this.unlockedDoors[3] = true;
    this.modalOpen = false;
    this.keys.clear();

    // Disable guard radars immediately
    for (const rig of this.guardRigs.values()) {
      rig.radarGroup.visible = false;
      rig.visorMat.color.setHex(0x10b981);
      rig.visorMat.emissive.setHex(0x10b981);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const maxDt = this.isSoftwareGl ? 0.16 : 0.05;
    const dt = Math.min(Math.max(rawDt, 0.001), maxDt);
    const timerDt = Math.min(Math.max(rawDt, 0.001), 1.0);

    this.updateScene(dt, timerDt, now * 0.001);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private updateScene(dt: number, timerDt: number, elapsed: number) {
    // Animate hologram rings & Level 3 gyroscope
    let idx = 0;
    for (const entry of this.terminalRigs.values()) {
      idx++;
      entry.rig.holoRingOuter.rotation.z = elapsed * (0.45 + idx * 0.05);
      entry.rig.holoRingInner.rotation.z = -elapsed * (0.7 + idx * 0.05);
      entry.rig.screenMesh.position.y = 1.98 + Math.sin(elapsed * 2.2 + idx) * 0.035;
    }

    if (this.holoCore) {
      this.holoCore.ringA.rotation.x = elapsed * 0.55;
      this.holoCore.ringA.rotation.y = elapsed * 0.35;
      this.holoCore.ringB.rotation.y = -elapsed * 0.7;
      this.holoCore.ringB.rotation.z = elapsed * 0.4;
      this.holoCore.ringC.rotation.x = -elapsed * 0.9;
      this.holoCore.crystal.rotation.y = elapsed * 1.1;
      this.holoCore.crystal.position.y = Math.sin(elapsed * 2.0) * 0.12;
    }

    if (this.particles) {
      this.particles.rotation.y = Math.sin(elapsed * 0.08) * 0.04;
    }

    // Per-level atmospheric flickering lights
    const flicker1 = 0.85 + 0.15 * Math.sin(elapsed * 13.0) * Math.cos(elapsed * 5.7);
    this.room1Light.intensity = 2.1 * flicker1;
    this.l1StripMat.emissiveIntensity = 1.2 + 0.3 * flicker1;

    const flicker2 = 0.7 + 0.3 * Math.max(0, Math.sin(elapsed * 17.0) + Math.sin(elapsed * 7.3) * 0.5);
    this.room2Light.intensity = 1.85 * flicker2;
    this.l2StripMat.emissiveIntensity = 1.0 + 0.5 * flicker2;

    const pulse3 = 0.75 + 0.25 * Math.sin(elapsed * 9.0);
    this.room3Light.intensity = 2.3 * pulse3;
    this.l3StripMat.emissiveIntensity = 1.2 + 0.5 * pulse3;

    // Smoothly adapt fog & exposure to current level atmosphere
    const fogExp = this.scene.fog as THREE.FogExp2;
    const targetDensity =
      this.activeLevel === 1 ? 0.022 : this.activeLevel === 2 ? 0.031 : 0.035;
    fogExp.density = THREE.MathUtils.damp(fogExp.density, targetDensity, 3.0, dt);
    _targetColor.setHex(
      this.activeLevel === 1 ? 0x050914 : this.activeLevel === 2 ? 0x09040b : 0x0b030c
    );
    fogExp.color.lerp(_targetColor, Math.min(1, dt * 3));
    (this.scene.background as THREE.Color).copy(fogExp.color);

    // Smoothly animate blast doors opening
    for (const [doorId, doorState] of this.doors.entries()) {
      const target = this.unlockedDoors[doorId] ? 1 : 0;
      doorState.openAmount = THREE.MathUtils.damp(doorState.openAmount, target, 4.5, dt);
      doorState.rig.leftLeaf.position.x = -doorState.openAmount * 1.65;
      doorState.rig.rightLeaf.position.x = doorState.openAmount * 1.65;
      doorState.rig.laserGroup.visible = doorState.openAmount < 0.15;
    }

    if (this.phase === 'title') {
      const angle = elapsed * 0.22;
      this.camera.position.set(
        Math.sin(angle) * 3.4,
        2.15 + Math.sin(elapsed * 0.4) * 0.15,
        3.6 + Math.cos(angle) * 1.3
      );
      this.camera.lookAt(-0.4, 1.5, -5.0);
      return;
    }

    // Defeat camera collapse animation
    if (this.phase === 'defeat') {
      this.defeatAnimTime += dt;
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 0.38, 6.0, dt);
      this.pitch = THREE.MathUtils.damp(this.pitch, 0.18, 5.0, dt);
      this.roll = THREE.MathUtils.damp(this.roll, 0.34, 6.0, dt);
      _euler.set(this.pitch, this.yaw, this.roll, 'YXZ');
      this.camera.quaternion.setFromEuler(_euler);
      return;
    }

    // Victory door-open & pan sequence
    if (this.victorySequenceActive) {
      this.victorySequenceTimer += dt;
      // Target facing Door 3 at (0, 1.8, -66.0)
      const dx = 0 - this.playerX;
      const dz = -66.0 - this.playerZ;
      const targetYaw = Math.atan2(-dx, -dz);
      let yawDiff = targetYaw - this.yaw;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      this.yaw += yawDiff * Math.min(1, dt * 4.5);
      this.pitch = THREE.MathUtils.damp(this.pitch, 0.04, 4.5, dt);
      this.roll = THREE.MathUtils.damp(this.roll, 0, 5.0, dt);

      _euler.set(this.pitch, this.yaw, this.roll, 'YXZ');
      this.camera.quaternion.setFromEuler(_euler);

      if (!this.victoryCompleted && this.victorySequenceTimer >= 1.9) {
        this.victoryCompleted = true;
        this.callbacksRef.current.onVictorySequenceComplete();
      }
      return;
    }

    if (this.phase !== 'playing') {
      return;
    }

    // Countdown timer ticks continuously during gameplay EVEN while terminal modal is open!
    if (!this.timeExpiredTriggered) {
      this.levelTimeRemaining = Math.max(0, this.levelTimeRemaining - timerDt);
      this.totalElapsedSeconds += timerDt;

      const remSec = Math.ceil(this.levelTimeRemaining);
      const totSec = Math.floor(this.totalElapsedSeconds);
      if (remSec !== this.lastReportedRemaining || totSec !== this.lastReportedTotal) {
        this.lastReportedRemaining = remSec;
        this.lastReportedTotal = totSec;
        this.callbacksRef.current.onLevelTimerTick(remSec, totSec);
      }

      if (this.levelTimeRemaining <= 0) {
        this.timeExpiredTriggered = true;
        this.callbacksRef.current.onTimeExpired();
        return;
      }
    }

    if (this.playerInvulnTimer > 0) {
      this.playerInvulnTimer = Math.max(0, this.playerInvulnTimer - dt);
    }
    if (this.damageShakeTimer > 0) {
      this.damageShakeTimer = Math.max(0, this.damageShakeTimer - dt);
    }

    // Step Guard AI & Radar Cones
    const guardTick = updateGuardsAI(
      this.guardRuntimes,
      this.activeLevel,
      this.playerX,
      this.playerZ,
      dt,
      this.playerInvulnTimer > 0,
      this.securityDisabled
    );

    let minGuardDist = Infinity;
    for (const g of this.guardRuntimes) {
      const rig = this.guardRigs.get(g.config.id);
      if (!rig) continue;

      rig.group.position.set(g.x, 0, g.z);
      rig.group.rotation.y = g.yaw;

      const hoverBob = Math.sin(elapsed * 4.5 + g.x) * 0.05;
      rig.bodyGroup.position.y = hoverBob;
      const armSwing = Math.sin(elapsed * (g.state === 'chase' ? 11 : 5)) * 0.22;
      rig.leftArm.rotation.x = armSwing;
      rig.rightArm.rotation.x = -armSwing;

      if (!this.securityDisabled) {
        if (g.detectingPlayer) {
          rig.radarMat.color.setHex(0xff1e38);
          rig.radarMat.opacity = 0.42;
          rig.radarEdgeMat.color.setHex(0xff6b81);
          rig.visorMat.emissiveIntensity = 2.6;
        } else {
          rig.radarMat.color.setHex(0xf59e0b);
          rig.radarMat.opacity = 0.22;
          rig.radarEdgeMat.color.setHex(0xfbbf24);
          rig.visorMat.emissiveIntensity = 1.6;
        }
      }

      if (g.config.levelId === this.activeLevel) {
        const d = Math.hypot(this.playerX - g.x, this.playerZ - g.z);
        if (d < minGuardDist) minGuardDist = d;
      }
    }

    if (!this.securityDisabled && minGuardDist < 11) {
      soundEngine.playGuardStep(1 - minGuardDist / 11);
    }

    if (guardTick.anyDetected !== this.lastDetected) {
      this.lastDetected = guardTick.anyDetected;
      if (guardTick.anyDetected) {
        soundEngine.playAlarm();
      }
      this.callbacksRef.current.onDetectionChange(guardTick.anyDetected);
    }

    if (guardTick.caughtPlayer) {
      this.playerInvulnTimer = 2.2;
      this.damageShakeTimer = 0.45;
      this.callbacksRef.current.onGuardCatch();
      return;
    }

    // Freeze player movement/looking while terminal modal is open
    if (this.modalOpen) {
      return;
    }

    // Keyboard turn fallback
    const turnSpeed = 2.05;
    if (this.keys.has('ArrowLeft')) this.yaw += turnSpeed * dt;
    if (this.keys.has('ArrowRight')) this.yaw -= turnSpeed * dt;

    const moveForward =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
    const moveStrafe =
      (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);

    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    _moveDir.set(0, 0, 0);
    _moveDir.addScaledVector(_forward, moveForward);
    _moveDir.addScaledVector(_right, moveStrafe);

    const speed = 5.4;
    if (_moveDir.lengthSq() > 0) {
      _moveDir.normalize().multiplyScalar(speed);
    }

    const dampFactor = 1 - Math.exp(-14 * dt);
    this.velX = THREE.MathUtils.lerp(this.velX, _moveDir.x, dampFactor);
    this.velZ = THREE.MathUtils.lerp(this.velZ, _moveDir.z, dampFactor);

    const nextX = this.playerX + this.velX * dt;
    const nextZ = this.playerZ + this.velZ * dt;

    const resolved = resolvePlayerMovement(
      this.playerX,
      this.playerZ,
      nextX,
      nextZ,
      this.unlockedDoors
    );

    const movedStep = Math.hypot(resolved.x - this.playerX, resolved.z - this.playerZ);
    this.walkDist += movedStep;
    this.playerX = resolved.x;
    this.playerZ = resolved.z;

    // Subtle head-bob + damage hit shake
    const bobOffset = Math.sin(this.walkDist * 2.8) * Math.min(1, movedStep / (dt * 2.5)) * 0.032;
    const shakeX = this.damageShakeTimer > 0 ? Math.sin(elapsed * 55) * 0.07 * this.damageShakeTimer : 0;
    const shakeRoll = this.damageShakeTimer > 0 ? Math.cos(elapsed * 48) * 0.08 * this.damageShakeTimer : 0;

    this.camera.position.set(this.playerX + shakeX, PLAYER_SPAWN.y + bobOffset, this.playerZ);
    _euler.set(this.pitch, this.yaw, shakeRoll, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);

    // Level transition detection (Checkpoint + Reset timer for newly entered level)
    if (this.activeLevel === 1 && this.unlockedDoors[1] && this.playerZ <= -12.6) {
      this.activeLevel = 2;
      this.levelTimeRemaining = getLevelMeta(2).timeLimitSeconds;
      this.lastReportedRemaining = this.levelTimeRemaining;
      this.timeExpiredTriggered = false;
      this.lastDetected = false;
      this.callbacksRef.current.onDetectionChange(false);
      this.callbacksRef.current.onEnterLevel(2);
    } else if (this.activeLevel === 2 && this.unlockedDoors[2] && this.playerZ <= -38.6) {
      this.activeLevel = 3;
      this.levelTimeRemaining = getLevelMeta(3).timeLimitSeconds;
      this.lastReportedRemaining = this.levelTimeRemaining;
      this.timeExpiredTriggered = false;
      this.lastDetected = false;
      this.callbacksRef.current.onDetectionChange(false);
      this.callbacksRef.current.onEnterLevel(3);
    }

    // Nearby terminal check
    const nearby = findNearestInteractableTerminal(
      this.playerX,
      this.playerZ,
      this.unlockedDoors
    );
    const nearbyId = nearby ? nearby.terminal.id : null;
    if (nearbyId !== this.lastNearbyId) {
      this.lastNearbyId = nearbyId;
      this.callbacksRef.current.onNearbyTerminalChange(nearby ? nearby.terminal : null);
    }

    // Extraction trigger if player walks manually out through Door 3
    if (this.unlockedDoors[3] && !this.victoryCompleted && this.playerZ <= -67.2) {
      this.victoryCompleted = true;
      this.callbacksRef.current.onVictorySequenceComplete();
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver?.disconnect();
    this.boundHandlers.forEach((fn) => fn());

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
