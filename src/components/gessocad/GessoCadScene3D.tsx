import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, AlertTriangle } from 'lucide-react';
import {
  GessoCadCalculation,
  GessoCadProject,
  getBoardColorPalette,
  LED_PRESETS,
} from '../../types/gessocad';

type CameraPreset = 'iso' | 'inside' | 'front' | 'top';

interface GessoCadScene3DProps {
  project: GessoCadProject;
  calculation: GessoCadCalculation;
  onUpdateProject: <K extends keyof GessoCadProject>(key: K, value: GessoCadProject[K]) => void;
}

const _targetVec = new THREE.Vector3();
const _camPosVec = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function createConcreteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1800; i++) {
      const x = (i * 73) % size;
      const y = (i * 137 + Math.floor(i / 20) * 17) % size;
      const shade = 85 + ((i * 29) % 40);
      ctx.fillStyle = `rgba(${shade}, ${shade + 8}, ${shade + 18}, 0.28)`;
      ctx.fillRect(x, y, 3, 3);
    }
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.22)';
    ctx.lineWidth = 1;
    for (let k = 0; k < size; k += 64) {
      ctx.beginPath();
      ctx.moveTo(k, 0);
      ctx.lineTo(k, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, k);
      ctx.lineTo(size, k);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createFloorTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#3b4a5f';
    ctx.fillRect(4, 4, size / 2 - 6, size / 2 - 6);
    ctx.fillRect(size / 2 + 2, size / 2 + 2, size / 2 - 6, size / 2 - 6);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, size / 2, size / 2);
    ctx.strokeRect(size / 2, 0, size / 2, size / 2);
    ctx.strokeRect(0, size / 2, size / 2, size / 2);
    ctx.strokeRect(size / 2, size / 2, size / 2, size / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function disposeGroup(group: THREE.Group) {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();

  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.InstancedMesh) {
      if (obj.geometry && !disposedGeos.has(obj.geometry)) {
        disposedGeos.add(obj.geometry);
        obj.geometry.dispose();
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m && !disposedMats.has(m)) {
          disposedMats.add(m);
          m.dispose();
        }
      });
    }
  });
  group.clear();
}

export const GessoCadScene3D: React.FC<GessoCadScene3DProps> = ({
  project,
  calculation,
  onUpdateProject,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [contextLost, setContextLost] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const sceneRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    assembly: THREE.Group;
    concreteTex: THREE.CanvasTexture;
    floorTex: THREE.CanvasTexture;
    isSoftwareGl: boolean;
    requestRender: () => void;
    setPreset: (preset: CameraPreset, dims: { W: number; L: number; H: number }) => void;
  } | null>(null);

  const dimsRef = useRef({
    W: project.largura,
    L: project.comprimento,
    H: project.peDireito,
  });

  useEffect(() => {
    dimsRef.current = {
      W: project.largura,
      L: project.comprimento,
      H: project.peDireito,
    };
  }, [project.largura, project.comprimento, project.peDireito]);

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL indisponível neste dispositivo. Utilize a aba 2D para visualizar o projeto.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initWidth = Math.max(container.clientWidth, 320);
    const initHeight = Math.max(container.clientHeight, 360);
    renderer.setSize(initWidth, initHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.FogExp2(0x0f172a, 0.032);

    // Zero-dependency procedural studio environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(46, initWidth / initHeight, 0.1, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxDistance = 26;
    controls.minDistance = 1.2;
    controls.maxPolarAngle = Math.PI * 0.88;

    // 3-point warm/cool studio lighting rig (1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.35);
    keyLight.position.set(6, 9, 7);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 30;
      const d = 9;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.5);
    rimLight.position.set(-6, 4, -7);
    scene.add(rimLight);

    // Subtle reference ground grid far below floor to avoid z-fighting
    const gridHelper = new THREE.GridHelper(28, 28, 0x334155, 0x1e293b);
    gridHelper.position.y = -0.03;
    scene.add(gridHelper);

    const assembly = new THREE.Group();
    scene.add(assembly);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const concreteTex = createConcreteTexture(maxAniso);
    const floorTex = createFloorTileTexture(maxAniso);

    // On-demand render & camera transition state
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    let lastTime = performance.now();

    function computePreset(preset: CameraPreset, dims: { W: number; L: number; H: number }) {
      const span = Math.max(dims.W, dims.L);
      if (preset === 'inside') {
        _camPosVec.set(dims.W * 0.34, Math.max(1.2, dims.H * 0.48), dims.L * 0.38);
        _targetVec.set(-dims.W * 0.1, dims.H * 0.88, -dims.L * 0.12);
      } else if (preset === 'front') {
        _camPosVec.set(0, dims.H * 0.62, span * 1.65);
        _targetVec.set(0, dims.H * 0.65, 0);
      } else if (preset === 'top') {
        _camPosVec.set(0.01, Math.max(span * 1.65, dims.H * 2.5), 0.2);
        _targetVec.set(0, dims.H * 0.8, 0);
      } else {
        // Architectural isometric cutaway corner
        _camPosVec.set(dims.W * 1.05, dims.H * 1.25, dims.L * 1.15);
        _targetVec.set(0, dims.H * 0.56, 0);
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        if (transitionActive) {
          if (isSoftwareGl) {
            camera.position.copy(_camPosVec);
            controls.target.copy(_targetVec);
            transitionActive = false;
          } else {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPosVec.x, 7, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPosVec.y, 7, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPosVec.z, 7, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetVec.x, 7, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetVec.y, 7, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetVec.z, 7, dt);

            if (
              camera.position.distanceTo(_camPosVec) < 0.02 &&
              controls.target.distanceTo(_targetVec) < 0.02
            ) {
              camera.position.copy(_camPosVec);
              controls.target.copy(_targetVec);
              transitionActive = false;
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || transitionActive) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const setPreset = (preset: CameraPreset, dims: { W: number; L: number; H: number }) => {
      computePreset(preset, dims);
      transitionActive = true;
      requestRender();
    };

    // Set initial camera directly without animation
    computePreset('iso', dimsRef.current);
    camera.position.copy(_camPosVec);
    controls.target.copy(_targetVec);
    controls.update();

    controls.addEventListener('start', () => {
      transitionActive = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 200);
      const h = Math.max(entry.contentRect.height, 200);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    sceneRef.current = {
      renderer,
      scene,
      camera,
      controls,
      assembly,
      concreteTex,
      floorTex,
      isSoftwareGl,
      requestRender,
      setPreset,
    };

    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      disposeGroup(assembly);
      concreteTex.dispose();
      floorTex.dispose();
      envTarget.dispose();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  // Rebuild parametric ceiling/sanca/LED/F47 geometry whenever project params change
  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;

    const { assembly, concreteTex, floorTex, requestRender, isSoftwareGl } = ctx;
    disposeGroup(assembly);

    const W = project.largura;
    const L = project.comprimento;
    const H = project.peDireito;
    const drop = Math.min(project.rebaixo, H - 1.5);
    const s = calculation.effectiveSancaWidth;
    const innerW = Math.max(0.2, W - s * 2);
    const innerL = Math.max(0.2, L - s * 2);
    const ySancaBottom = H - drop;
    const ySancaCenter = ySancaBottom + drop / 2;
    const slabThickness = 0.14;
    const boardPalette = getBoardColorPalette(project.placaType);

    // 1. Floor plane with procedural tile texture
    floorTex.repeat.set(Math.max(1, W / 1.2), Math.max(1, L / 1.2));
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.78,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, L), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = !isSoftwareGl;
    assembly.add(floorMesh);

    // 2. Concrete upper slab (laje)
    if (project.mostrarLaje) {
      concreteTex.repeat.set(Math.max(1, W / 1.8), Math.max(1, L / 1.8));
      const slabMat = new THREE.MeshStandardMaterial({
        map: concreteTex,
        color: 0x94a3b8,
        roughness: 0.92,
        metalness: 0.05,
      });
      const slabMesh = new THREE.Mesh(
        new THREE.BoxGeometry(W + 0.12, slabThickness, L + 0.12),
        slabMat
      );
      slabMesh.position.set(0, H + slabThickness / 2, 0);
      assembly.add(slabMesh);
    }

    // 3. Architectural cutaway back & left walls (keep front open for clear inspection)
    if (project.mostrarParedes) {
      const wallThick = 0.08;
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.85,
        metalness: 0.05,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      });

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, wallThick), wallMat);
      backWall.position.set(0, H / 2, -L / 2 - wallThick / 2);
      assembly.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, H, L), wallMat);
      leftWall.position.set(-W / 2 - wallThick / 2, H / 2, 0);
      assembly.add(leftWall);

      // Subtle architectural corner wireframe lines
      const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, L));
      const lineMat = new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.55 });
      const roomWire = new THREE.LineSegments(boxEdges, lineMat);
      roomWire.position.set(0, H / 2, 0);
      assembly.add(roomWire);
    }

    // 4. Perimeter 4-sided Sanca (dropped fascia box around room)
    const sancaMat = new THREE.MeshStandardMaterial({
      color: boardPalette.hex3d,
      roughness: 0.84,
      metalness: 0.02,
    });
    const sancaLipMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.72,
      metalness: 0.04,
    });

    const addBeam = (bw: number, bh: number, bd: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      m.position.set(x, y, z);
      m.castShadow = !isSoftwareGl;
      m.receiveShadow = !isSoftwareGl;
      assembly.add(m);
    };

    // North & South sanca beams
    addBeam(W, drop, s, 0, ySancaCenter, -L / 2 + s / 2, sancaMat);
    addBeam(W, drop, s, 0, ySancaCenter, L / 2 - s / 2, sancaMat);
    // West & East sanca beams (between north and south)
    addBeam(s, drop, innerL, -W / 2 + s / 2, ySancaCenter, 0, sancaMat);
    addBeam(s, drop, innerL, W / 2 - s / 2, ySancaCenter, 0, sancaMat);

    // Small upturned inner lip molding ("aba da sanca") hiding the LED tape
    const lipH = Math.min(0.045, drop * 0.32);
    const lipT = 0.022;
    const lipY = ySancaBottom + lipH / 2 + 0.005;
    addBeam(innerW + lipT * 2, lipH, lipT, 0, lipY, -innerL / 2 - lipT / 2, sancaLipMat);
    addBeam(innerW + lipT * 2, lipH, lipT, 0, lipY, innerL / 2 + lipT / 2, sancaLipMat);
    addBeam(lipT, lipH, innerL, -innerW / 2 - lipT / 2, lipY, 0, sancaLipMat);
    addBeam(lipT, lipH, innerL, innerW / 2 + lipT / 2, lipY, 0, sancaLipMat);

    // 5. Central recessed plasterboard ceiling inside sanca cavity
    const innerCeilingY = H - Math.max(0.02, drop * 0.16);
    const innerCeilingMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.9,
      metalness: 0.0,
    });
    const innerCeiling = new THREE.Mesh(
      new THREE.BoxGeometry(innerW, 0.025, innerL),
      innerCeilingMat
    );
    innerCeiling.position.set(0, innerCeilingY, 0);
    assembly.add(innerCeiling);

    // 6. Optional Tabica perimeter reveal profile (shadow line)
    if (project.possuiTabica) {
      const tabicaMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.35,
        metalness: 0.72,
      });
      const tT = 0.02;
      const tH = 0.025;
      const tY = ySancaBottom - tH / 2 + 0.01;
      addBeam(W, tH, tT, 0, tY, -L / 2 + tT / 2, tabicaMat);
      addBeam(W, tH, tT, 0, tY, L / 2 - tT / 2, tabicaMat);
      addBeam(tT, tH, L, -W / 2 + tT / 2, tY, 0, tabicaMat);
      addBeam(tT, tH, L, W / 2 - tT / 2, tY, 0, tabicaMat);
    }

    // 7. Galvanized Steel F47 Profiles + Instanced Tirantes (hanging rods)
    if (project.mostrarGradeF47) {
      const spacingM = project.espacamentoF47Cm === 40 ? 0.4 : 0.6;
      const f47Mat = new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        metalness: 0.85,
        roughness: 0.28,
      });
      const f47Y = Math.min(H - 0.05, innerCeilingY + 0.032);
      const linesZ: number[] = [];
      for (let z = -L / 2 + 0.15; z <= L / 2 - 0.12; z += spacingM) {
        linesZ.push(z);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(W - 0.08, 0.018, 0.047), f47Mat);
        rail.position.set(0, f47Y, z);
        assembly.add(rail);
      }

      // Threaded hanger rods ("tirantes") via InstancedMesh for 1 draw call
      const rodHeight = Math.max(0.05, H - f47Y);
      const rodPositions: Array<[number, number]> = [];
      for (const z of linesZ) {
        for (let x = -W / 2 + 0.45; x <= W / 2 - 0.35; x += 0.9) {
          rodPositions.push([x, z]);
        }
      }
      if (rodPositions.length > 0) {
        const rodGeo = new THREE.CylinderGeometry(0.005, 0.005, rodHeight, 6);
        const rodMat = new THREE.MeshStandardMaterial({
          color: 0xcbd5e1,
          metalness: 0.9,
          roughness: 0.22,
        });
        const instancedRods = new THREE.InstancedMesh(rodGeo, rodMat, rodPositions.length);
        rodPositions.forEach(([x, z], idx) => {
          _dummy.position.set(x, f47Y + rodHeight / 2, z);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.set(1, 1, 1);
          _dummy.updateMatrix();
          instancedRods.setMatrixAt(idx, _dummy.matrix);
        });
        instancedRods.instanceMatrix.needsUpdate = true;
        instancedRods.computeBoundingSphere();
        assembly.add(instancedRods);
      }
    }

    // 8. CORRECTED: 4 Perimeter Recessed Linear LED Strips (no solid slab in center!)
    if (project.ledAtivo) {
      const ledHex = new THREE.Color(project.corLed || '#ffd28a');
      const intensity = Math.max(0.2, Math.min(3.0, project.ledIntensidade || 1.5));
      const ledMat = new THREE.MeshStandardMaterial({
        color: ledHex,
        emissive: ledHex,
        emissiveIntensity: intensity * 1.4,
        roughness: 0.2,
        metalness: 0.0,
      });

      const stripThick = 0.022;
      const stripH = 0.014;
      const stripY = ySancaBottom + Math.min(0.05, drop * 0.4);
      const offsetInset = 0.035;
      const spanX = Math.max(0.1, innerW - offsetInset * 2);
      const spanZ = Math.max(0.1, innerL - offsetInset * 2);

      const ledNorth = new THREE.Mesh(new THREE.BoxGeometry(spanX, stripH, stripThick), ledMat);
      ledNorth.position.set(0, stripY, -innerL / 2 + offsetInset);
      assembly.add(ledNorth);

      const ledSouth = new THREE.Mesh(new THREE.BoxGeometry(spanX, stripH, stripThick), ledMat);
      ledSouth.position.set(0, stripY, innerL / 2 - offsetInset);
      assembly.add(ledSouth);

      const ledWest = new THREE.Mesh(new THREE.BoxGeometry(stripThick, stripH, spanZ), ledMat);
      ledWest.position.set(-innerW / 2 + offsetInset, stripY, 0);
      assembly.add(ledWest);

      const ledEast = new THREE.Mesh(new THREE.BoxGeometry(stripThick, stripH, spanZ), ledMat);
      ledEast.position.set(innerW / 2 - offsetInset, stripY, 0);
      assembly.add(ledEast);

      // Soft warm/cool indirect bounce light inside the cove recess
      const coveLight = new THREE.PointLight(ledHex, intensity * 2.1, Math.max(W, L) * 1.8, 1.5);
      coveLight.position.set(0, innerCeilingY - 0.14, 0);
      assembly.add(coveLight);
    }

    requestRender();
  }, [project, calculation]);

  const handleSelectPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    sceneRef.current?.setPreset(preset, dimsRef.current);
  };

  if (webglError) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-900 text-slate-100 p-10 min-h-[420px] text-center gap-3 border border-slate-800">
        <AlertTriangle className="w-8 h-8 text-amber-400" />
        <p className="text-sm font-semibold">{webglError}</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[540px] sm:h-[600px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 select-none">
      {/* Isolated WebGL canvas mount container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Minimal top-left room spec readout (unboxed typography, zero pills) */}
      <div className="pointer-events-none absolute top-3.5 left-4 z-10 text-xs text-slate-200/90 space-y-0.5">
        <div className="font-bold text-white tracking-tight text-sm">{project.nomeComodo}</div>
        <div className="font-mono tabular-nums text-[11px] text-slate-300">
          {project.largura.toFixed(2)}m × {project.comprimento.toFixed(2)}m · Pé-direito {project.peDireito.toFixed(2)}m · Rebaixo {Math.round(project.rebaixo * 100)}cm
        </div>
      </div>

      {/* Camera presets top-right */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-xl bg-slate-950/88 p-1 border border-slate-700/80">
        {(
          [
            { id: 'iso', label: 'Isométrica' },
            { id: 'inside', label: 'Interna' },
            { id: 'front', label: 'Frontal' },
            { id: 'top', label: 'Topo' },
          ] as Array<{ id: CameraPreset; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectPreset(item.id)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              cameraPreset === item.id
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleSelectPreset('iso')}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title="Resetar câmera"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Context lost fallback overlay */}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/92 text-slate-100 gap-2 p-6 text-center">
          <AlertTriangle className="w-7 h-7 text-amber-400" />
          <p className="text-sm font-semibold">Contexto 3D interrompido temporariamente.</p>
          <p className="text-xs text-slate-400">Aguardando restauração do WebGL…</p>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock (solid rgba surface, NO backdrop-blur over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[94%] max-w-[820px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockExpanded((prev) => !prev)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-t-xl bg-slate-950/92 border border-b-0 border-slate-700/80 text-[11px] font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer"
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-amber-400" />
              <span>Recolher controles</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-amber-400" />
              <span>Controles da maquete 3D</span>
            </>
          )}
        </button>

        {dockExpanded && (
          <div className="w-full rounded-2xl bg-slate-950/92 border border-slate-700/80 p-3.5 text-xs text-slate-200 shadow-2xl space-y-3">
            {/* Row 1: Sanca, Rebaixo, LED Intensity */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <label className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Largura da sanca</span>
                  <span className="font-mono tabular-nums font-bold text-white">
                    {Math.round(calculation.effectiveSancaWidth * 100)} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={1.2}
                  step={0.05}
                  value={project.larguraSanca}
                  onChange={(e) => onUpdateProject('larguraSanca', Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Rebaixo do forro</span>
                  <span className="font-mono tabular-nums font-bold text-white">
                    {Math.round(project.rebaixo * 100)} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={0.08}
                  max={0.5}
                  step={0.01}
                  value={project.rebaixo}
                  onChange={(e) => onUpdateProject('rebaixo', Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Intensidade do LED</span>
                  <span className="font-mono tabular-nums font-bold text-white">
                    {project.ledAtivo ? `${Math.round((project.ledIntensidade / 2.5) * 100)}%` : 'Desligado'}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={2.5}
                  step={0.1}
                  disabled={!project.ledAtivo}
                  value={project.ledIntensidade}
                  onChange={(e) => onUpdateProject('ledIntensidade', Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer disabled:opacity-40"
                />
              </label>
            </div>

            {/* Row 2: Toggles & LED Color Temperature */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: 'ledAtivo' as const, label: 'LED Perimetral' },
                  { key: 'mostrarParedes' as const, label: 'Paredes' },
                  { key: 'mostrarGradeF47' as const, label: 'Perfis F47' },
                  { key: 'mostrarLaje' as const, label: 'Laje' },
                  { key: 'possuiTabica' as const, label: 'Tabica' },
                ].map((toggle) => {
                  const active = project[toggle.key];
                  return (
                    <button
                      key={toggle.key}
                      type="button"
                      onClick={() => onUpdateProject(toggle.key, !active)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-slate-100 text-slate-950'
                          : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {toggle.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                {LED_PRESETS.map((preset) => {
                  const active = project.ledTemperaturaK === preset.tempK;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onUpdateProject('corLed', preset.hex);
                        onUpdateProject('ledTemperaturaK', preset.tempK);
                        if (!project.ledAtivo) onUpdateProject('ledAtivo', true);
                      }}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-slate-800 text-white border border-amber-400'
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                      }`}
                      title={`Cor do LED: ${preset.label}`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-slate-600 shrink-0"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span>{preset.tempK}K</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
