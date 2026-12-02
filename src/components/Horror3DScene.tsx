import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { 
  MAZE_GRID, CELL_SIZE, ItemSpawn, INITIAL_ITEMS, 
  MonsterEntity, INITIAL_MONSTERS 
} from '../game/mazeData';
import { 
  createWallTexture, createFloorTexture, 
  createCeilingTexture, createDoorTexture 
} from '../game/textures';
import { sound } from '../game/audio';

interface Horror3DSceneProps {
  flashlightOn: boolean;
  onBatteryChange: (val: number | ((prev: number) => number)) => void;
  onHealthChange: (val: number | ((prev: number) => number)) => void;
  onSanityChange: (val: number | ((prev: number) => number)) => void;
  onInventoryAdd: (itemId: string, itemName: string) => void;
  inventory: string[];
  onTriggerJumpscare: (monster: MonsterEntity) => void;
  onVictory: () => void;
  onInteractMessage: (msg: string) => void;
  isPaused: boolean;
}

export const Horror3DScene: React.FC<Horror3DSceneProps> = ({
  flashlightOn,
  onBatteryChange,
  onHealthChange,
  onSanityChange,
  onInventoryAdd,
  inventory,
  onTriggerJumpscare,
  onVictory,
  onInteractMessage,
  isPaused
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Key tracking
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  
  // Player state in 3D
  const playerPos = useRef(new THREE.Vector3(1.5 * CELL_SIZE, 1.6, 1.5 * CELL_SIZE));
  const playerRotation = useRef({ yaw: 0, pitch: 0 });
  const isPointerLocked = useRef(false);

  // Entities
  const itemsRef = useRef<ItemSpawn[]>(JSON.parse(JSON.stringify(INITIAL_ITEMS)));
  const monstersRef = useRef<MonsterEntity[]>(JSON.parse(JSON.stringify(INITIAL_MONSTERS)));
  const openedDoorsRef = useRef<{ [key: string]: boolean }>({});

  // 3D Object references
  const itemMeshes = useRef<{ [id: string]: THREE.Group }>({});
  const doorMeshes = useRef<{ [key: string]: THREE.Mesh }>({});
  const monsterObjects = useRef<{ [id: string]: THREE.Group }>({});
  const flashlightRef = useRef<THREE.SpotLight | null>(null);
  const flashTargetRef = useRef<THREE.Object3D | null>(null);

  // Walking head bob
  const walkTime = useRef(0);

  // Touch look helper for mobile / drag
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. WebGL Software check
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Three.js Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050406');
    scene.fog = new THREE.FogExp2('#050406', 0.055);

    const camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 80);
    camera.position.copy(playerPos.current);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // 3. Lighting Rig
    // Very dim ambient light so unlit areas are pitch black
    const ambientLight = new THREE.AmbientLight(0x1a1218, 0.25);
    scene.add(ambientLight);

    // Flashlight SpotLight attached to camera
    const flashlight = new THREE.SpotLight(0xfff5dd, 4.5, 30, Math.PI / 4.5, 0.45, 1.2);
    flashlight.position.copy(camera.position);
    flashlight.castShadow = !isSoftwareGl;
    flashlight.shadow.mapSize.width = 512;
    flashlight.shadow.mapSize.height = 512;
    flashlight.shadow.bias = -0.001;

    const flashTarget = new THREE.Object3D();
    scene.add(flashTarget);
    flashlight.target = flashTarget;
    scene.add(flashlight);
    flashlightRef.current = flashlight;
    flashTargetRef.current = flashTarget;

    // Red emergency beacon in the distance
    const beaconLight = new THREE.PointLight(0xff0022, 1.5, 18);
    beaconLight.position.set(13 * CELL_SIZE, 3, 13 * CELL_SIZE);
    scene.add(beaconLight);

    // 4. Build 3D Horror Maze
    const wallTex = createWallTexture();
    const floorTex = createFloorTexture();
    const ceilingTex = createCeilingTexture();
    wallTex.repeat.set(1, 1);
    floorTex.repeat.set(16, 16);
    ceilingTex.repeat.set(16, 16);

    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.85,
      metalness: 0.1,
    });

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.7,
      metalness: 0.2,
    });

    const ceilingMat = new THREE.MeshStandardMaterial({
      map: ceilingTex,
      roughness: 0.9,
      metalness: 0.1,
    });

    // Floor and Ceiling
    const totalSize = MAZE_GRID.length * CELL_SIZE;
    const floorGeo = new THREE.PlaneGeometry(totalSize, totalSize);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(totalSize / 2, 0, totalSize / 2);
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const ceilingGeo = new THREE.PlaneGeometry(totalSize, totalSize);
    const ceilingMesh = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceilingMesh.rotation.x = Math.PI / 2;
    ceilingMesh.position.set(totalSize / 2, 3.8, totalSize / 2);
    scene.add(ceilingMesh);

    // Wall geometry
    const wallGeo = new THREE.BoxGeometry(CELL_SIZE, 3.8, CELL_SIZE);

    for (let r = 0; r < MAZE_GRID.length; r++) {
      for (let c = 0; c < MAZE_GRID[r].length; c++) {
        const val = MAZE_GRID[r][c];
        const wx = c * CELL_SIZE + CELL_SIZE / 2;
        const wz = r * CELL_SIZE + CELL_SIZE / 2;

        if (val === 1) {
          const wall = new THREE.Mesh(wallGeo, wallMat);
          wall.position.set(wx, 1.9, wz);
          wall.castShadow = !isSoftwareGl;
          wall.receiveShadow = !isSoftwareGl;
          scene.add(wall);
        } else if (val >= 2) {
          // Door
          const doorGeo = new THREE.BoxGeometry(CELL_SIZE * 0.9, 3.4, 0.4);
          const doorTex = createDoorTexture(true);
          const doorMat = new THREE.MeshStandardMaterial({ map: doorTex });
          const door = new THREE.Mesh(doorGeo, doorMat);
          door.position.set(wx, 1.7, wz);
          door.castShadow = !isSoftwareGl;
          door.receiveShadow = !isSoftwareGl;
          scene.add(door);
          doorMeshes.current[`${c}_${r}`] = door;
        }
      }
    }

    // 5. Items in 3D
    const textureLoader = new THREE.TextureLoader();

    itemsRef.current.forEach(item => {
      if (item.collected) return;
      const group = new THREE.Group();
      group.position.set(item.gridX * CELL_SIZE + CELL_SIZE / 2, 0.8, item.gridZ * CELL_SIZE + CELL_SIZE / 2);

      // Pedestal / Item shape
      let geo: THREE.BufferGeometry;
      if (item.type.includes('key')) {
        geo = new THREE.TorusGeometry(0.2, 0.05, 8, 16);
      } else if (item.type === 'battery') {
        geo = new THREE.CylinderGeometry(0.12, 0.12, 0.4, 12);
      } else {
        geo = new THREE.BoxGeometry(0.3, 0.25, 0.3);
      }

      const mat = new THREE.MeshStandardMaterial({
        color: item.color,
        emissive: item.color,
        emissiveIntensity: 0.6,
        roughness: 0.3,
        metalness: 0.8
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = Math.PI / 4;
      group.add(mesh);

      // Light glow
      const pLight = new THREE.PointLight(item.color, 1.2, 3);
      group.add(pLight);

      scene.add(group);
      itemMeshes.current[item.id] = group;
    });

    // 6. Monsters in 3D
    monstersRef.current.forEach(m => {
      const monsterGroup = new THREE.Group();
      monsterGroup.position.set(m.x, 0, m.z);

      // Monster Body / Silhouette
      const bodyGeo = new THREE.CylinderGeometry(0.5, 0.4, 2.6, 12);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x111116,
        roughness: 0.9,
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 1.3;
      body.castShadow = !isSoftwareGl;
      monsterGroup.add(body);

      // Monster Billboard Face using uploaded image
      const faceTex = textureLoader.load(m.image);
      faceTex.colorSpace = THREE.SRGBColorSpace;
      const faceMat = new THREE.MeshBasicMaterial({
        map: faceTex,
        transparent: true,
        side: THREE.DoubleSide
      });
      const faceGeo = new THREE.PlaneGeometry(1.6, 2.0);
      const face = new THREE.Mesh(faceGeo, faceMat);
      face.position.y = 2.0;
      monsterGroup.add(face);

      // Red glowing eyes
      const eyeGeo = new THREE.SphereGeometry(0.06, 8, 8);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
      const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
      leftEye.position.set(-0.25, 2.1, 0.2);
      const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
      rightEye.position.set(0.25, 2.1, 0.2);
      monsterGroup.add(leftEye);
      monsterGroup.add(rightEye);

      // Red ominous ground glow
      const monsterLight = new THREE.PointLight(0xff0022, 1.8, 5);
      monsterLight.position.set(0, 1.5, 0);
      monsterGroup.add(monsterLight);

      scene.add(monsterGroup);
      monsterObjects.current[m.id] = monsterGroup;
    });

    // 7. Input listeners
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;

      if (e.key.toLowerCase() === 'e') {
        checkDoorInteraction();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === container || isDragging.current) {
        const movementX = e.movementX || 0;
        const movementY = e.movementY || 0;

        playerRotation.current.yaw -= movementX * 0.0028;
        playerRotation.current.pitch -= movementY * 0.0028;
        // Clamp pitch so camera cannot flip upside down
        playerRotation.current.pitch = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, playerRotation.current.pitch));
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      isDragging.current = true;
      lastMousePos.current = { x: e.clientX, y: e.clientY };
      // Request pointer lock for immersion if desired
      if (!document.pointerLockElement) {
        container.requestPointerLock?.();
      }
    };

    const handleMouseUp = () => {
      isDragging.current = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        isDragging.current = true;
        lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isDragging.current && e.touches.length > 0) {
        const dx = e.touches[0].clientX - lastMousePos.current.x;
        const dy = e.touches[0].clientY - lastMousePos.current.y;
        lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };

        playerRotation.current.yaw -= dx * 0.004;
        playerRotation.current.pitch -= dy * 0.004;
        playerRotation.current.pitch = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, playerRotation.current.pitch));
      }
    };

    const handleTouchEnd = () => {
      isDragging.current = false;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('touchstart', handleTouchStart);
    container.addEventListener('touchmove', handleTouchMove);
    container.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('resize', handleResize);

    // Collision helper
    const canMoveTo = (newX: number, newZ: number): boolean => {
      const radius = 0.6;
      const checkPoints = [
        { x: newX - radius, z: newZ - radius },
        { x: newX + radius, z: newZ - radius },
        { x: newX - radius, z: newZ + radius },
        { x: newX + radius, z: newZ + radius },
      ];

      for (const p of checkPoints) {
        const gridC = Math.floor(p.x / CELL_SIZE);
        const gridR = Math.floor(p.z / CELL_SIZE);

        if (gridR < 0 || gridR >= MAZE_GRID.length || gridC < 0 || gridC >= MAZE_GRID[0].length) {
          return false;
        }

        const cellVal = MAZE_GRID[gridR][gridC];
        if (cellVal === 1) return false; // Wall

        // Check if locked door
        if (cellVal >= 2 && !openedDoorsRef.current[`${gridC}_${gridR}`]) {
          return false;
        }
      }
      return true;
    };

    // Check interaction with door in front of player
    const checkDoorInteraction = () => {
      const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, playerRotation.current.yaw, 0));
      const checkPos = playerPos.current.clone().add(forward.multiplyScalar(2.0));
      const c = Math.floor(checkPos.x / CELL_SIZE);
      const r = Math.floor(checkPos.z / CELL_SIZE);

      if (r >= 0 && r < MAZE_GRID.length && c >= 0 && c < MAZE_GRID[0].length) {
        const val = MAZE_GRID[r][c];
        const doorKey = `${c}_${r}`;
        const doorMesh = doorMeshes.current[doorKey];

        if (val === 2) {
          if (inventory.includes('Llave de Bronce')) {
            openedDoorsRef.current[doorKey] = true;
            if (doorMesh) doorMesh.position.y = -10; // Open door
            sound.playDoorUnlocked();
            onInteractMessage('¡Puerta abierta con la Llave de Bronce!');
          } else {
            onInteractMessage('Esta puerta requiere la Llave de Bronce.');
          }
        } else if (val === 3) {
          if (inventory.includes('Llave de Plata')) {
            openedDoorsRef.current[doorKey] = true;
            if (doorMesh) doorMesh.position.y = -10;
            sound.playDoorUnlocked();
            onInteractMessage('¡Puerta de la morgue abierta con la Llave de Plata!');
          } else {
            onInteractMessage('Esta puerta requiere la Llave de Plata.');
          }
        } else if (val === 4) {
          if (inventory.includes('Llave Maestra de Escape')) {
            openedDoorsRef.current[doorKey] = true;
            if (doorMesh) doorMesh.position.y = -10;
            sound.playDoorUnlocked();
            onVictory();
          } else {
            onInteractMessage('¡La SALIDA FINAL está bloqueada! Encuentra la Llave Maestra.');
          }
        }
      }
    };

    // 8. Main Render & Physics Loop
    let lastTime = performance.now();
    let frameId = 0;

    const clock = new THREE.Clock();

    const tick = () => {
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!isPaused) {
        // Player Movement
        const speed = keysPressed.current['shift'] ? 4.8 : 3.0;
        const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, playerRotation.current.yaw, 0));
        const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, playerRotation.current.yaw, 0));

        let moveDir = new THREE.Vector3(0, 0, 0);

        if (keysPressed.current['w'] || keysPressed.current['arrowup']) moveDir.add(forward);
        if (keysPressed.current['s'] || keysPressed.current['arrowdown']) moveDir.sub(forward);
        if (keysPressed.current['d'] || keysPressed.current['arrowright']) moveDir.add(right);
        if (keysPressed.current['a'] || keysPressed.current['arrowleft']) moveDir.sub(right);

        if (moveDir.lengthSq() > 0) {
          moveDir.normalize();
          const targetX = playerPos.current.x + moveDir.x * speed * delta;
          const targetZ = playerPos.current.z + moveDir.z * speed * delta;

          // X movement
          if (canMoveTo(targetX, playerPos.current.z)) {
            playerPos.current.x = targetX;
          }
          // Z movement
          if (canMoveTo(playerPos.current.x, targetZ)) {
            playerPos.current.z = targetZ;
          }

          // Head bobbing
          walkTime.current += delta * (speed > 3.5 ? 12 : 8);
          playerPos.current.y = 1.6 + Math.sin(walkTime.current) * 0.08;

          // Footstep audio trigger
          if (Math.sin(walkTime.current) > 0.95) {
            sound.playFootstep();
          }
        } else {
          playerPos.current.y = 1.6;
        }

        // Camera Orientation
        camera.position.copy(playerPos.current);
        const euler = new THREE.Euler(playerRotation.current.pitch, playerRotation.current.yaw, 0, 'YXZ');
        camera.quaternion.setFromEuler(euler);

        // Flashlight Follow
        if (flashlightRef.current && flashTargetRef.current) {
          flashlightRef.current.position.copy(camera.position);
          const flashForward = new THREE.Vector3(0, 0, -1).applyEuler(euler);
          flashTargetRef.current.position.copy(camera.position).add(flashForward.multiplyScalar(8));
          flashlightRef.current.intensity = flashlightOn ? 4.5 : 0;
        }

        // Animate Items & Collection Check
        itemsRef.current.forEach(item => {
          if (item.collected) return;
          const mesh = itemMeshes.current[item.id];
          if (mesh) {
            mesh.rotation.y += delta * 2;
            const dist = playerPos.current.distanceTo(mesh.position);
            if (dist < 1.4) {
              item.collected = true;
              mesh.visible = false;
              sound.playItemPickup();

              if (item.type === 'battery') {
                onBatteryChange(b => Math.min(100, b + 45));
                onInteractMessage('¡Batería de Linterna obtenida! (+45%)');
              } else if (item.type === 'medkit') {
                onHealthChange(h => Math.min(100, h + 40));
                onSanityChange(s => Math.min(100, s + 35));
                onInteractMessage('¡Botiquín / Sedante usado! (+Salud & +Cordura)');
              } else if (item.type === 'note') {
                onInteractMessage('Nota: "Las tres aberraciones temen la luz, pero los atrae el sonido..."');
              } else {
                onInventoryAdd(item.id, item.name);
                onInteractMessage(`¡Has recogido: ${item.name}!`);
              }
            }
          }
        });

        // Monster AI and Jumpscare Triggers
        monstersRef.current.forEach(m => {
          const mObj = monsterObjects.current[m.id];
          if (!mObj) return;

          // Billboarding: Face always looks towards player
          const face = mObj.children[1];
          if (face) {
            face.lookAt(camera.position);
          }

          const distToPlayer = new THREE.Vector2(m.x, m.z).distanceTo(new THREE.Vector2(playerPos.current.x, playerPos.current.z));

          // Aggro check
          if (distToPlayer < m.aggroDistance) {
            m.state = 'chase';
            sound.playHeartbeat();
          }

          if (m.state === 'chase') {
            // Move directly towards player
            const dir = new THREE.Vector2(playerPos.current.x - m.x, playerPos.current.z - m.z).normalize();
            m.x += dir.x * m.speed * delta;
            m.z += dir.y * m.speed * delta;

            // Audio growl
            if (Math.random() < 0.02) {
              sound.playMonsterProximityRoar(m.id);
            }

            // JUMPSCARE CHECK!
            if (distToPlayer <= m.jumpscareDistance && m.cooldownTimer <= 0) {
              // Trigger violent jumpscare!
              sound.playJumpscareScream(m.id);
              onTriggerJumpscare(m);
              onHealthChange(h => Math.max(0, h - 35));
              onSanityChange(s => Math.max(0, s - 30));

              // Knockback monster to patrol point
              m.cooldownTimer = 8.0;
              m.state = 'patrol';
              m.x = m.patrolPoints[0].x;
              m.z = m.patrolPoints[0].z;
            }
          } else {
            // Patrol route
            const pTarget = m.patrolPoints[m.currentPatrolIdx];
            const pDist = new THREE.Vector2(pTarget.x - m.x, pTarget.z - m.z).length();
            if (pDist < 0.8) {
              m.currentPatrolIdx = (m.currentPatrolIdx + 1) % m.patrolPoints.length;
            } else {
              const pDir = new THREE.Vector2(pTarget.x - m.x, pTarget.z - m.z).normalize();
              m.x += pDir.x * (m.speed * 0.6) * delta;
              m.z += pDir.y * (m.speed * 0.6) * delta;
            }
          }

          if (m.cooldownTimer > 0) {
            m.cooldownTimer -= delta;
          }

          mObj.position.set(m.x, 0, m.z);
        });
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [inventory, isPaused, flashlightOn]);

  return (
    <div className="relative w-full h-full cursor-crosshair select-none overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};
