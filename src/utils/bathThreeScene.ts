import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Color,
  DirectionalLight,
  EquirectangularReflectionMapping,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  OrthographicCamera,
  PMREMGenerator,
  PointLight,
  Quaternion,
  RingGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import {
  BATH_STAGE_H,
  BATH_STAGE_W,
  BathParticleWorld,
  MAX_FOAM_PUFFS,
  MAX_WATER_PARTICLES,
  buildFoamClusterSpecs,
} from "./bathParticles";

export interface BathThreeRenderer {
  render: (world: BathParticleWorld) => void;
  dispose: () => void;
}

const MAX_FOAM_LOBES = MAX_FOAM_PUFFS * 4;
const FOAM_TINT_WHITE = new Color(0xffffff);
const FOAM_TINT_BLUE = new Color(0xf0f9ff);
const FOAM_TINT_PINK = new Color(0xfff5fa);

function createBathroomEnvTexture(renderer: WebGLRenderer): {
  canvasTex: CanvasTexture;
  envTarget: ReturnType<PMREMGenerator["fromEquirectangular"]>;
} {
  const envCanvas = document.createElement("canvas");
  envCanvas.width = 256;
  envCanvas.height = 128;
  const ctx = envCanvas.getContext("2d");

  if (ctx) {
    // Pastel sunny bathroom gradient matching bg-bath-room-front.webp
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 128);
    bgGrad.addColorStop(0.0, "#FFFDF7");
    bgGrad.addColorStop(0.28, "#E0F2FE");
    bgGrad.addColorStop(0.55, "#BAE6FD");
    bgGrad.addColorStop(0.78, "#EEF8FF");
    bgGrad.addColorStop(1.0, "#FFFFFF");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 256, 128);

    // Bright arched sunny window hotspot at top-center
    const winGrad = ctx.createRadialGradient(128, 30, 4, 128, 34, 52);
    winGrad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    winGrad.addColorStop(0.45, "rgba(255, 253, 240, 0.85)");
    winGrad.addColorStop(1.0, "rgba(224, 242, 254, 0.0)");
    ctx.fillStyle = winGrad;
    ctx.fillRect(60, 0, 136, 90);

    // Soft pastel pink bounce hint on the right for pearlescent iridescence
    const warmGrad = ctx.createRadialGradient(204, 62, 4, 204, 62, 44);
    warmGrad.addColorStop(0.0, "rgba(255, 232, 244, 0.65)");
    warmGrad.addColorStop(1.0, "rgba(255, 232, 244, 0.0)");
    ctx.fillStyle = warmGrad;
    ctx.fillRect(150, 10, 106, 100);
  }

  const canvasTex = new CanvasTexture(envCanvas);
  canvasTex.mapping = EquirectangularReflectionMapping;
  canvasTex.colorSpace = SRGBColorSpace;
  canvasTex.needsUpdate = true;

  const pmrem = new PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTarget = pmrem.fromEquirectangular(canvasTex);
  pmrem.dispose();

  return { canvasTex, envTarget };
}

export function createBathThreeRenderer(
  canvas: HTMLCanvasElement
): BathThreeRenderer | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
      premultipliedAlpha: true,
    });
  } catch {
    return null;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(BATH_STAGE_W, BATH_STAGE_H, false);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const { canvasTex, envTarget } = createBathroomEnvTexture(renderer);
  scene.environment = envTarget.texture;

  // Standard Y-up Orthographic camera matching 378x672 virtual stage
  const camera = new OrthographicCamera(0, BATH_STAGE_W, BATH_STAGE_H, 0, 1, 1000);
  camera.position.set(0, 0, 500);
  camera.lookAt(0, 0, 0);

  // Sunny pastel studio 3-point lighting matching the pre-rendered 3D bathroom
  const hemiLight = new HemisphereLight(0xffffff, 0xbbe6ff, 1.35);
  scene.add(hemiLight);

  const keyLight = new DirectionalLight(0xfffdf5, 1.15);
  keyLight.position.set(160, 580, 420);
  scene.add(keyLight);

  const fillLight = new DirectionalLight(0xd8f0ff, 0.55);
  fillLight.position.set(-140, 260, 260);
  scene.add(fillLight);

  const rimLight = new PointLight(0xffedf7, 0.42, 600);
  rimLight.position.set(280, 400, 200);
  scene.add(rimLight);

  // 1. Creamy 3D Volumetric Soap Foam (zero outlines, soft sheen + clearcoat)
  const foamGeo = new SphereGeometry(1, 24, 18);
  const foamMat = new MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    sheen: 0.9,
    sheenColor: new Color(0xe4f6ff),
    sheenRoughness: 0.32,
    envMapIntensity: 0.95,
  });
  const foamMesh = new InstancedMesh(foamGeo, foamMat, MAX_FOAM_LOBES);
  foamMesh.frustumCulled = false;
  foamMesh.count = 0;
  foamMesh.renderOrder = 1;
  scene.add(foamMesh);

  // 2. Iridescent Translucent 3D Soap Bubbles perched on foam mounds
  const bubbleGeo = new SphereGeometry(1, 22, 16);
  const bubbleMat = new MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.44,
    roughness: 0.04,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    iridescence: 1.0,
    iridescenceIOR: 1.33,
    iridescenceThicknessRange: [180, 480],
    envMapIntensity: 1.45,
    depthWrite: false,
  });
  const bubbleMesh = new InstancedMesh(bubbleGeo, bubbleMat, MAX_FOAM_PUFFS);
  bubbleMesh.frustumCulled = false;
  bubbleMesh.count = 0;
  bubbleMesh.renderOrder = 3;
  scene.add(bubbleMesh);

  // 3. Glossy 3D Crystal Water Jets & Splash Droplets
  const waterGeo = new SphereGeometry(1, 14, 12);
  const waterMat = new MeshPhysicalMaterial({
    color: 0xdff6ff,
    transparent: true,
    opacity: 0.78,
    roughness: 0.05,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.4,
    depthWrite: false,
  });
  const waterMesh = new InstancedMesh(waterGeo, waterMat, MAX_WATER_PARTICLES);
  waterMesh.frustumCulled = false;
  waterMesh.count = 0;
  waterMesh.renderOrder = 2;
  scene.add(waterMesh);

  // 4. Translucent Waterline Ripples
  const rippleGeo = new RingGeometry(0.82, 1.0, 28);
  const rippleMat = new MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const rippleMesh = new InstancedMesh(rippleGeo, rippleMat, MAX_WATER_PARTICLES);
  rippleMesh.frustumCulled = false;
  rippleMesh.count = 0;
  rippleMesh.renderOrder = 0;
  scene.add(rippleMesh);

  // Pre-allocated scratch objects for zero-GC 60fps loop
  const mat4 = new Matrix4();
  const pos = new Vector3();
  const quat = new Quaternion();
  const scale = new Vector3();
  const zAxis = new Vector3(0, 0, 1);
  const rippleColor = new Color();

  const render = (world: BathParticleWorld): void => {
    let lobeIdx = 0;
    let bubbleIdx = 0;

    for (let i = 0; i < world.puffs.length; i++) {
      const puff = world.puffs[i];
      if (puff.r < 1.8) continue;

      const cluster = buildFoamClusterSpecs(puff, world.time);
      for (let j = 0; j < cluster.lobes.length && lobeIdx < MAX_FOAM_LOBES; j++) {
        const lobe = cluster.lobes[j];
        pos.set(lobe.x, BATH_STAGE_H - lobe.y, lobe.z);
        quat.identity();
        scale.set(lobe.rx, lobe.ry, lobe.rz);
        mat4.compose(pos, quat, scale);
        foamMesh.setMatrixAt(lobeIdx, mat4);

        const col =
          lobe.tint === "blue"
            ? FOAM_TINT_BLUE
            : lobe.tint === "pink"
              ? FOAM_TINT_PINK
              : FOAM_TINT_WHITE;
        foamMesh.setColorAt(lobeIdx, col);
        lobeIdx += 1;
      }

      if (cluster.bubble && bubbleIdx < MAX_FOAM_PUFFS) {
        const b = cluster.bubble;
        pos.set(b.x, BATH_STAGE_H - b.y, b.z);
        quat.identity();
        scale.set(b.r, b.r, b.r);
        mat4.compose(pos, quat, scale);
        bubbleMesh.setMatrixAt(bubbleIdx, mat4);
        bubbleIdx += 1;
      }
    }

    foamMesh.count = lobeIdx;
    foamMesh.instanceMatrix.needsUpdate = true;
    if (foamMesh.instanceColor) foamMesh.instanceColor.needsUpdate = true;

    bubbleMesh.count = bubbleIdx;
    bubbleMesh.instanceMatrix.needsUpdate = true;

    let waterIdx = 0;
    let rippleIdx = 0;

    for (let i = 0; i < world.water.length; i++) {
      const w = world.water[i];
      if (w.kind === "ripple") {
        if (rippleIdx >= MAX_WATER_PARTICLES) continue;
        const fade = Math.max(0.05, 1 - w.life / w.maxLife);
        pos.set(w.x, BATH_STAGE_H - w.y, 4);
        quat.identity();
        scale.set(w.r, w.r * 0.28, 1);
        mat4.compose(pos, quat, scale);
        rippleMesh.setMatrixAt(rippleIdx, mat4);
        const rippleTone = 0.55 + fade * 0.45;
        rippleColor.setRGB(rippleTone, rippleTone, 1);
        rippleMesh.setColorAt(rippleIdx, rippleColor);
        rippleIdx += 1;
        continue;
      }

      if (waterIdx >= MAX_WATER_PARTICLES) continue;
      const t = w.life / w.maxLife;
      const lifeScale = Math.max(0.35, 1 - t * 0.45);
      pos.set(w.x, BATH_STAGE_H - w.y, w.kind === "jet" ? 42 : 46);

      if (w.kind === "jet") {
        // Velocity mapped into Y-up Three.js space
        const angle = Math.atan2(-w.vy, w.vx);
        const streakLen = Math.min(18, Math.max(w.r * 2.2, Math.hypot(w.vx, w.vy) * 0.044));
        quat.setFromAxisAngle(zAxis, angle);
        scale.set(streakLen * 0.55, w.r * 0.85 * lifeScale, w.r * 0.85 * lifeScale);
      } else {
        quat.identity();
        const r = w.r * lifeScale;
        scale.set(r, r, r);
      }

      mat4.compose(pos, quat, scale);
      waterMesh.setMatrixAt(waterIdx, mat4);
      waterIdx += 1;
    }

    waterMesh.count = waterIdx;
    waterMesh.instanceMatrix.needsUpdate = true;

    rippleMesh.count = rippleIdx;
    rippleMesh.instanceMatrix.needsUpdate = true;
    if (rippleMesh.instanceColor) rippleMesh.instanceColor.needsUpdate = true;

    renderer.render(scene, camera);
  };

  const dispose = (): void => {
    foamGeo.dispose();
    foamMat.dispose();
    bubbleGeo.dispose();
    bubbleMat.dispose();
    waterGeo.dispose();
    waterMat.dispose();
    rippleGeo.dispose();
    rippleMat.dispose();
    canvasTex.dispose();
    envTarget.dispose();
    renderer.dispose();
  };

  return { render, dispose };
}
