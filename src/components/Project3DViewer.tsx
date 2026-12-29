import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Camera, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { FINISH_COLORS, GLASS_OPTIONS } from '../data/catalogPresets';
import type { CalculatorConfig, FinishColorId, GlassTypeId } from '../types';

interface Props {
  config: CalculatorConfig;
  onChangeFinish?: (color: FinishColorId) => void;
  onChangeGlass?: (glass: GlassTypeId) => void;
  onCaptureSnapshot?: (dataUrl: string) => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function disposeGroup(group: THREE.Group): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
}

function buildStructureGroup(config: CalculatorConfig): THREE.Group {
  const root = new THREE.Group();
  const finishHex = FINISH_COLORS.find((f) => f.id === config.finishColor)?.hex ?? '#1e2024';
  const glassOpt = GLASS_OPTIONS.find((g) => g.id === config.glassType) ?? GLASS_OPTIONS[0];

  const metalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finishHex),
    metalness: config.finishColor === 'aco_galvanizado' ? 0.85 : 0.65,
    roughness: config.finishColor === 'preto_fosco' ? 0.55 : 0.32,
  });

  const accentSteelMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#94a3b8'),
    metalness: 0.88,
    roughness: 0.25,
  });

  const motorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d97706'),
    metalness: 0.35,
    roughness: 0.45,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(glassOpt.priceM2 > 0 ? glassOpt.hex : '#bae6fd'),
    metalness: 0.05,
    roughness: 0.08,
    transparent: true,
    opacity: glassOpt.priceM2 > 0 ? glassOpt.opacity : 0.35,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const w = Math.max(0.6, Math.min(8, config.widthM));
  const h = Math.max(0.6, Math.min(5, config.heightM));
  const d = Math.max(0.5, Math.min(6, config.depthOrProjectionM || 3));
  const frameT = 0.055;

  const addBox = (
    bw: number,
    bh: number,
    bd: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };

  if (config.typology === 'cobertura_metalica') {
    const postCount = Math.max(2, Math.min(6, Math.ceil(w / 2.2) + 1));
    for (let i = 0; i < postCount; i++) {
      const px = -w / 2 + (i * w) / Math.max(1, postCount - 1);
      addBox(0.08, h, 0.08, px, h / 2, -d / 2 + 0.1, metalMat);
      addBox(0.08, h * 0.92, 0.08, px, (h * 0.92) / 2, d / 2 - 0.1, metalMat);
    }
    const trussCount = Math.max(2, Math.min(8, Math.ceil(w / 1.1) + 1));
    const slopeAngle = Math.atan2(h * 0.08, d);
    for (let i = 0; i < trussCount; i++) {
      const tx = -w / 2 + (i * w) / Math.max(1, trussCount - 1);
      const beam = addBox(0.05, 0.1, d + 0.25, tx, h * 0.97, 0, metalMat);
      beam.rotation.x = slopeAngle;
    }
    const roof = addBox(w + 0.25, 0.03, d + 0.35, 0, h * 1.01, 0, accentSteelMat);
    roof.rotation.x = slopeAngle;
  } else if (config.typology === 'guarda_corpo_vidro' || config.typology === 'corrimao_aco') {
    const postCount = Math.max(2, Math.min(10, Math.ceil(w / Math.max(0.5, config.barSpacingCm / 100)) + 1));
    // Handrail
    addBox(w, 0.05, 0.06, 0, h, 0, metalMat);
    for (let i = 0; i < postCount; i++) {
      const px = -w / 2 + (i * w) / Math.max(1, postCount - 1);
      addBox(0.045, h, 0.045, px, h / 2, 0, metalMat);
      addBox(0.11, 0.015, 0.11, px, 0.008, 0, accentSteelMat);
    }
    if (config.typology === 'guarda_corpo_vidro') {
      addBox(w - 0.08, h - 0.14, 0.014, 0, h / 2, 0, glassMat);
    } else {
      const rails = Math.max(1, Math.min(5, config.horizontalRails));
      for (let r = 1; r <= rails; r++) {
        const ry = (r * (h - 0.1)) / (rails + 1);
        addBox(w, 0.024, 0.024, 0, ry, 0, metalMat);
      }
    }
  } else {
    // Gates, Grilles, Windows, Box, Pivot Doors
    // Outer Frame
    addBox(w, frameT, frameT, 0, h - frameT / 2, 0, metalMat); // Top
    addBox(w, frameT, frameT, 0, frameT / 2, 0, metalMat); // Bottom
    addBox(frameT, h, frameT, -w / 2 + frameT / 2, h / 2, 0, metalMat); // Left
    addBox(frameT, h, frameT, w / 2 - frameT / 2, h / 2, 0, metalMat); // Right

    if (config.typology === 'portao_basculante') {
      addBox(0.12, h + 0.18, 0.12, -w / 2 - 0.08, (h + 0.18) / 2, 0, metalMat);
      addBox(0.12, h + 0.18, 0.12, w / 2 + 0.08, (h + 0.18) / 2, 0, metalMat);
    }

    if (config.typology === 'portao_deslizante') {
      addBox(w * 1.4, 0.02, 0.06, w * 0.2, 0.01, 0, accentSteelMat);
    }

    const isGlassTypology =
      config.infillMode === 'vidro_temperado' ||
      config.typology === 'janela_vidro_esquadria' ||
      config.typology === 'box_temperado' ||
      config.typology === 'porta_pivotante_vidro';

    if (isGlassTypology) {
      if (config.typology === 'janela_vidro_esquadria' || config.typology === 'box_temperado') {
        addBox(0.035, h - frameT * 2, 0.04, 0, h / 2, 0.01, metalMat);
        addBox(w / 2 - frameT, h - frameT * 2, 0.012, -w / 4, h / 2, -0.01, glassMat);
        addBox(w / 2 - frameT, h - frameT * 2, 0.012, w / 4, h / 2, 0.015, glassMat);
      } else {
        addBox(w - frameT * 2, h - frameT * 2, 0.014, 0, h / 2, 0, glassMat);
        addBox(0.03, 0.55, 0.09, w / 2 - 0.16, h * 0.48, 0, accentSteelMat); // Puxador
      }
    } else if (config.infillMode === 'chapa_lisa' || config.infillMode === 'lambril') {
      addBox(w - frameT * 2, h - frameT * 2, 0.018, 0, h / 2, 0, metalMat);
      if (config.infillMode === 'lambril') {
        const slats = Math.min(28, Math.max(6, Math.floor(w / 0.13)));
        for (let i = 1; i < slats; i++) {
          const sx = -w / 2 + frameT + (i * (w - frameT * 2)) / slats;
          addBox(0.012, h - frameT * 2, 0.026, sx, h / 2, 0, accentSteelMat);
        }
      }
    } else {
      const spacingM = Math.max(0.08, config.barSpacingCm / 100);
      const count = Math.min(36, Math.max(2, Math.floor((w - 0.1) / spacingM)));
      for (let i = 1; i <= count; i++) {
        const bx = -w / 2 + (i * w) / (count + 1);
        addBox(0.022, h - frameT * 2, 0.022, bx, h / 2, 0, metalMat);
      }
    }

    const rails = Math.min(4, Math.max(0, config.horizontalRails));
    for (let r = 1; r <= rails; r++) {
      const ry = (r * h) / (rails + 1);
      addBox(w - frameT * 2, 0.03, 0.03, 0, ry, 0, metalMat);
    }

    if (config.includeLockAndHardware) {
      addBox(0.08, 0.16, 0.07, w / 2 - 0.09, h * 0.45, 0, accentSteelMat);
    }

    if (
      config.includeAutomation &&
      (config.typology === 'portao_deslizante' || config.typology === 'portao_basculante')
    ) {
      addBox(0.24, 0.22, 0.2, w / 2 - 0.2, 0.11, 0.18, motorMat);
    }
  }

  return root;
}

export const Project3DViewer: React.FC<Props> = ({
  config,
  onChangeFinish,
  onChangeGlass,
  onCaptureSnapshot,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [snapshotNotice, setSnapshotNotice] = useState('');

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const cameraTargetPosRef = useRef<THREE.Vector3 | null>(null);
  const cameraLookAtRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 1.1, 0));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(360, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eef2f6');
    scene.fog = new THREE.Fog('#eef2f6', 10, 26);
    sceneRef.current = scene;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(3.2, 2.1, 4.4);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 1.5;
    controls.maxDistance = 14;
    controls.target.set(0, 1.05, 0);
    controlsRef.current = controls;

    // 3-Point + Hemisphere Lighting
    const hemiLight = new THREE.HemisphereLight('#e2e8f0', '#94a3b8', 0.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff7ed', 2.0);
    keyLight.position.set(5, 7, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#cbd5e1', 0.9);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    // Architectural concrete ground + grid
    const floorGeo = new THREE.PlaneGeometry(32, 32);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e2e8f0'),
      roughness: 0.9,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 32, '#94a3b8', '#cbd5e1');
    grid.position.y = 0.005;
    scene.add(grid);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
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
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        if (cameraTargetPosRef.current) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            cameraTargetPosRef.current.x,
            6,
            dt,
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            cameraTargetPosRef.current.y,
            6,
            dt,
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            cameraTargetPosRef.current.z,
            6,
            dt,
          );
          controls.target.lerp(cameraLookAtRef.current, 0.16);
          if (camera.position.distanceTo(cameraTargetPosRef.current) < 0.03) {
            cameraTargetPosRef.current = null;
          } else {
            renderDirty = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;

    controls.addEventListener('start', () => {
      cameraTargetPosRef.current = null;
    });
    controls.addEventListener('change', requestRender);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(360, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      if (modelGroupRef.current) {
        disposeGroup(modelGroupRef.current);
      }
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (modelGroupRef.current) {
      scene.remove(modelGroupRef.current);
      disposeGroup(modelGroupRef.current);
    }
    const group = buildStructureGroup(config);
    modelGroupRef.current = group;
    scene.add(group);
    cameraLookAtRef.current.set(0, Math.max(0.7, config.heightM * 0.48), 0);
    if (controlsRef.current) {
      controlsRef.current.target.copy(cameraLookAtRef.current);
    }
    requestRenderRef.current();
  }, [config]);

  const setCameraPreset = (preset: 'frontal' | 'perspectiva' | 'lateral') => {
    const maxDim = Math.max(config.widthM, config.heightM, 2.2);
    if (preset === 'frontal') {
      cameraTargetPosRef.current = new THREE.Vector3(0, config.heightM * 0.55, maxDim * 1.45);
    } else if (preset === 'lateral') {
      cameraTargetPosRef.current = new THREE.Vector3(maxDim * 1.3, config.heightM * 0.65, maxDim * 0.7);
    } else {
      cameraTargetPosRef.current = new THREE.Vector3(maxDim * 0.95, config.heightM * 0.8, maxDim * 1.35);
    }
    requestRenderRef.current();
  };

  const handleCaptureImage = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    onCaptureSnapshot?.(dataUrl);
    setSnapshotNotice('Imagem 3D anexada à proposta do cliente');
    window.setTimeout(() => setSnapshotNotice(''), 3000);
  };

  return (
    <div className="relative w-full h-[560px] rounded-xl border border-slate-200 bg-slate-100 overflow-hidden select-none">
      <div ref={mountRef} className="w-full h-full" />

      {/* Top-Left Spec Overlay */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 bg-white/95 border border-slate-200 rounded-lg px-3.5 py-2 shadow-sm">
        <div className="text-xs font-medium text-slate-500">Visualização 3D para Cliente</div>
        <div className="text-sm font-semibold text-slate-900">{config.title}</div>
        <div className="text-xs font-mono text-slate-600">
          {config.widthM.toFixed(2)}m × {config.heightM.toFixed(2)}m
        </div>
      </div>

      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-100 text-slate-700 text-sm">
          Contexto WebGL pausado. Recarregue a visualização.
        </div>
      )}

      {snapshotNotice && (
        <div className="absolute top-4 right-4 z-20 bg-emerald-700 text-white text-xs font-medium px-3.5 py-2 rounded-lg shadow-sm">
          {snapshotNotice}
        </div>
      )}

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(920px,94%)] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-900 text-white text-xs font-medium shadow-sm hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          {dockOpen ? 'Recolher Controles 3D' : 'Mostrar Controles 3D'}
        </button>

        {dockOpen && (
          <div className="w-full bg-white/95 border border-slate-200 rounded-xl p-3 shadow-md flex flex-wrap items-center justify-between gap-3">
            {/* Finishes */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">Pintura:</span>
              <div className="flex items-center gap-1.5">
                {FINISH_COLORS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    title={f.name}
                    onClick={() => onChangeFinish?.(f.id)}
                    className={`w-6 h-6 rounded-full border transition-transform ${
                      config.finishColor === f.id
                        ? 'border-amber-600 ring-2 ring-amber-500/40 scale-110'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: f.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Glass Finish */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">Vidro:</span>
              <select
                value={config.glassType}
                onChange={(e) => onChangeGlass?.(e.target.value as GlassTypeId)}
                className="text-xs border border-slate-300 rounded-md px-2 py-1.5 bg-white text-slate-800"
              >
                {GLASS_OPTIONS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Camera Views + Snapshot */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCameraPreset('frontal')}
                className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 whitespace-nowrap shrink-0"
              >
                Frontal
              </button>
              <button
                type="button"
                onClick={() => setCameraPreset('perspectiva')}
                className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3 inline mr-1" />
                3D
              </button>
              <button
                type="button"
                onClick={() => setCameraPreset('lateral')}
                className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 whitespace-nowrap shrink-0"
              >
                Lateral
              </button>
              {onCaptureSnapshot && (
                <button
                  type="button"
                  onClick={handleCaptureImage}
                  className="px-3 py-1.5 text-xs font-semibold rounded-md bg-amber-600 hover:bg-amber-700 text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Anexar 3D ao Orçamento
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
