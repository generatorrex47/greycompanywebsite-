import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* ============================================================
   THE GREY COMPANY — hero scene
   Americas globe (enlarged, centered behind headline)
   Crown + Voyager models floating above it like satellites
   Starfield background, sky-blue rim glow via bloom
   ============================================================ */

const MODEL_BASE = './';
const isMobile = window.matchMedia('(max-width: 780px)').matches;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- HERO SCENE ---------- */
const heroSection = document.querySelector('.hero');
const canvas = document.getElementById('scene-canvas');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0c0d0f, 0.028);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
camera.position.set(0, 0.35, 9.5);

function sizeRenderer(){
  const w = heroSection.clientWidth;
  const h = heroSection.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  composer && composer.setSize(w, h);
  bloomPass && bloomPass.setSize(w, h);
}

/* ---------- LIGHTS ---------- */
const ambient = new THREE.AmbientLight(0x3c5a6e, 0.9);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0x9fe4ff, 2.6);
keyLight.position.set(4, 5, 6);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x6fd6ff, 3.2);
rimLight.position.set(-6, 2, -4);
scene.add(rimLight);

const bounceLight = new THREE.PointLight(0x2f7fb0, 1.4, 30);
bounceLight.position.set(0, -4, 4);
scene.add(bounceLight);

/* ---------- STARFIELD ---------- */
function buildStarfield(){
  const count = isMobile ? 2600 : 5200;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colorMix = new Float32Array(count);

  for(let i = 0; i < count; i++){
    const radius = 40 + Math.random() * 120;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    positions[i*3]     = radius * Math.sin(phi) * Math.cos(theta);
    positions[i*3 + 1] = radius * Math.cos(phi) * 0.6;
    positions[i*3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 20;
    sizes[i] = Math.random() * 1.6 + 0.3;
    colorMix[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aMix', new THREE.BufferAttribute(colorMix, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSize;
      attribute float aMix;
      varying float vMix;
      varying float vTwinkle;
      uniform float uTime;
      void main(){
        vMix = aMix;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vTwinkle = sin(uTime * (1.0 + aMix * 2.0) + aMix * 40.0) * 0.5 + 0.5;
        gl_PointSize = aSize * (300.0 / -mv.z) * (0.6 + vTwinkle * 0.6);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vMix;
      varying float vTwinkle;
      void main(){
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        float alpha = smoothstep(0.5, 0.0, d);
        vec3 warm = vec3(0.93, 0.95, 1.0);
        vec3 cool = vec3(0.55, 0.86, 1.0);
        vec3 color = mix(warm, cool, vMix);
        gl_FragColor = vec4(color, alpha * (0.45 + vTwinkle * 0.55));
      }
    `
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);
  return { points, mat };
}
const stars = buildStarfield();

/* ---------- MODEL LOADING ---------- */
const loader = new GLTFLoader();
const rimBlueMat = (base) => new THREE.MeshStandardMaterial({
  color: base,
  metalness: 0.65,
  roughness: 0.38,
  emissive: new THREE.Color(0x0a2a3a),
  emissiveIntensity: 0.5,
  side: THREE.DoubleSide,
});

function createFallbackModel(type){
  const group = new THREE.Group();
  let mesh;

  if(type === 'americas'){
    const geo = new THREE.IcosahedronGeometry(1, 4);
    mesh = new THREE.Mesh(geo, rimBlueMat(0x6fa3c4));
  } else if(type === 'crown'){
    const geo = new THREE.ConeGeometry(0.8, 1.8, 8);
    mesh = new THREE.Mesh(geo, rimBlueMat(0x7c9aad));
  } else {
    const geo = new THREE.OctahedronGeometry(0.9, 2);
    mesh = new THREE.Mesh(geo, rimBlueMat(0x8fa8b5));
  }

  group.add(mesh);
  return group;
}

function loadModel(file){
  return new Promise((resolve) => {
    loader.load(MODEL_BASE + file, (gltf) => {
      const obj = gltf.scene;
      obj.traverse((child) => {
        if(child.isMesh){
          child.material = rimBlueMat(child.material?.color || 0x7c828a);
          child.castShadow = false;
          child.receiveShadow = false;
        }
      });
      resolve(obj);
    }, undefined, () => {
      console.warn(`Failed to load model: ${file}. Using fallback shape instead.`);
      resolve(createFallbackModel(file.replace('.glb', '')));
    });
  });
}

const rig = new THREE.Group(); // whole hero rig, gets subtle parallax tilt
scene.add(rig);

let globe, crownSat, nebulaSat;
const targetScale = {};
let loadElapsed = null;
const clock = new THREE.Clock();

Promise.all([
  loadModel('americas.glb'),
  loadModel('crown.glb'),
  loadModel('nebula.glb'),
]).then(([americas, crown, nebula]) => {

  /* --- GLOBE: enlarged, centered behind the headline --- */
  globe = americas;
  targetScale.globe = 2.6;
  globe.scale.setScalar(0.001);
  globe.position.set(0, -0.6, -1.2);
  globe.traverse((c) => { if(c.isMesh){
    c.material.emissive = new THREE.Color(0x0e3a52);
    c.material.emissiveIntensity = 0.65;
    c.material.roughness = 0.5;
    c.material.metalness = 0.55;
  }});
  rig.add(globe);

  const globeGlow = new THREE.PointLight(0x6fd6ff, 2.2, 14);
  globeGlow.position.set(0, -0.4, 1.6);
  rig.add(globeGlow);

  /* --- CROWN: floating satellite / accessory, orbit 1 --- */
  crownSat = crown;
  targetScale.crown = 0.62;
  crownSat.scale.setScalar(0.001);
  rig.add(crownSat);

  /* --- NEBULA VOYAGER: floating satellite / accessory, orbit 2 --- */
  nebulaSat = nebula;
  targetScale.nebula = 0.5;
  nebulaSat.scale.setScalar(0.001);
  rig.add(nebulaSat);

  loadElapsed = clock.getElapsedTime();
  heroSection.classList.add('scene-ready');
});

/* ---------- POST PROCESSING (bloom for the sky-blue glow) ---------- */
let composer, bloomPass;
function buildComposer(){
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.85, 0.7, 0.18);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
}
buildComposer();
sizeRenderer();

/* ---------- POINTER PARALLAX ---------- */
let targetRotX = 0, targetRotY = 0;
window.addEventListener('pointermove', (e) => {
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = (e.clientY / window.innerHeight) * 2 - 1;
  targetRotY = nx * 0.12;
  targetRotX = ny * 0.06;
});

/* ---------- ANIMATE ---------- */
function animate(){
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  stars.mat.uniforms.uTime.value = t;
  stars.points.rotation.y = t * 0.006;

  let introEase = 1;
  if(loadElapsed !== null){
    const since = t - loadElapsed;
    introEase = Math.min(since / 1.1, 1);
    introEase = 1 - Math.pow(1 - introEase, 3); // ease-out cubic
  }

  if(globe){
    globe.rotation.y = t * 0.08;
    globe.scale.setScalar(targetScale.globe * introEase);
  }
  if(crownSat){
    crownSat.scale.setScalar(targetScale.crown * introEase);
    const r = 4.3, speed = 0.22, incline = 0.32;
    crownSat.position.set(
      Math.cos(t * speed) * r,
      1.7 + Math.sin(t * speed * 1.4) * 0.4 + Math.sin(t * incline) * 0.3,
      Math.sin(t * speed) * r * 0.5 - 0.5
    );
    crownSat.rotation.y = t * 0.4;
    crownSat.rotation.z = Math.sin(t * 0.3) * 0.15;
  }
  if(nebulaSat){
    nebulaSat.scale.setScalar(targetScale.nebula * introEase);
    const r = 5.4, speed = -0.16;
    nebulaSat.position.set(
      Math.cos(t * speed + 2.1) * r * 0.85,
      1.15 + Math.sin(t * speed * 1.7 + 1.0) * 0.35,
      Math.sin(t * speed + 2.1) * r * 0.4 - 1.4
    );
    nebulaSat.rotation.x = t * 0.25;
    nebulaSat.rotation.y = t * 0.18 + 1.4;
  }

  if(!prefersReducedMotion){
    rig.rotation.y += (targetRotY - rig.rotation.y) * 0.03;
    rig.rotation.x += (targetRotX - rig.rotation.x) * 0.03;
  }

  composer.render();
}
animate();

window.addEventListener('resize', sizeRenderer);

/* ============================================================
   NAV LOGO — small standalone scene rendering the Crown model
   ============================================================ */
(function buildLogo(){
  const logoCanvas = document.getElementById('logo-canvas');
  if(!logoCanvas) return;

  const logoRenderer = new THREE.WebGLRenderer({ canvas: logoCanvas, antialias: true, alpha: true });
  logoRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  logoRenderer.setSize(56, 56, false);
  logoRenderer.outputColorSpace = THREE.SRGBColorSpace;

  const logoScene = new THREE.Scene();
  const logoCam = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
  logoCam.position.set(0, 0.2, 3.1);

  const a1 = new THREE.AmbientLight(0xffffff, 1.2);
  const d1 = new THREE.DirectionalLight(0xffffff, 2.0);
  d1.position.set(2.5, 3, 4);
  const d2 = new THREE.DirectionalLight(0xffffff, 1.8);
  d2.position.set(-2.5, -1, -2);
  logoScene.add(a1, d1, d2);

  const logoLoader = new GLTFLoader();
  let logoObj;
  logoLoader.load(MODEL_BASE + 'crown.glb', (gltf) => {
    logoObj = gltf.scene;
    logoObj.traverse((c) => {
      if(c.isMesh){
        c.material = new THREE.MeshStandardMaterial({
          color: 0xffffff, metalness: 0.85, roughness: 0.18,
          emissive: 0xffffff, emissiveIntensity: 0.18,
        });
      }
    });
    logoObj.scale.setScalar(1.2);
    logoObj.position.set(0, -0.05, 0);
    logoObj.rotation.x = Math.PI * 0.08;
    logoScene.add(logoObj);
  }, undefined, () => {
    const fallbackGeo = new THREE.ConeGeometry(0.45, 1.0, 8);
    logoObj = new THREE.Mesh(fallbackGeo, new THREE.MeshStandardMaterial({
      color: 0xffffff, metalness: 0.85, roughness: 0.18,
      emissive: 0xffffff, emissiveIntensity: 0.18,
    }));
    logoObj.rotation.x = Math.PI * 0.08;
    logoObj.position.set(0, -0.05, 0);
    logoScene.add(logoObj);
  });

  function tick(){
    requestAnimationFrame(tick);
    if(logoObj && !prefersReducedMotion) logoObj.rotation.y += 0.012;
    logoRenderer.render(logoScene, logoCam);
  }
  tick();
})();

/* ============================================================
   HUD CLOCK
   ============================================================ */
const hudClock = document.getElementById('hud-clock');
function tickClock(){
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  hudClock.textContent = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}Z`;
}
tickClock();
setInterval(tickClock, 1000);

/* ============================================================
   MOBILE NAV
   ============================================================ */
const burger = document.getElementById('burger');
const navLinks = document.querySelector('.nav__links');
burger?.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => navLinks.classList.remove('open')));

/* ============================================================
   STAT COUNT-UP
   ============================================================ */
const statEls = document.querySelectorAll('.stat__num');
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if(!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseFloat(el.dataset.count);
    const isFloat = String(target).includes('.');
    const duration = 1400;
    const start = performance.now();
    function step(now){
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = isFloat ? val.toFixed(2) : Math.round(val).toString();
      if(p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    statObserver.unobserve(el);
  });
}, { threshold: 0.5 });
statEls.forEach((el) => statObserver.observe(el));

/* ============================================================
   BRIEFING FORM
   ============================================================ */
const form = document.getElementById('briefing-form');
const note = document.getElementById('form-note');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  note.textContent = 'Request received — a member of the operations team will follow up shortly.';
  form.reset();
});
