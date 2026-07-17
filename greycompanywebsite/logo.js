import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas = document.getElementById('logo-canvas');
if (!canvas) {
  return;
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(canvas.clientWidth || 56, canvas.clientHeight || 56, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
camera.position.set(0, 0.2, 3.1);

const ambient = new THREE.AmbientLight(0xffffff, 1.2);
const key = new THREE.DirectionalLight(0xffffff, 2.0);
key.position.set(2.5, 3, 4);
const fill = new THREE.DirectionalLight(0xffffff, 1.8);
fill.position.set(-2.5, -1, -2);
scene.add(ambient, key, fill);

const material = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  metalness: 0.85,
  roughness: 0.18,
  emissive: 0xffffff,
  emissiveIntensity: 0.18,
});

const loader = new GLTFLoader();
let logoObj = null;

function addFallbackLogo(){
  const geo = new THREE.ConeGeometry(0.45, 1.0, 8);
  logoObj = new THREE.Mesh(geo, material);
  logoObj.rotation.x = Math.PI * 0.08;
  logoObj.position.set(0, -0.05, 0);
  scene.add(logoObj);
}

loader.load('./crown.glb', (gltf) => {
  logoObj = gltf.scene;
  logoObj.traverse((child) => {
    if (child.isMesh) {
      child.material = material;
      child.castShadow = false;
      child.receiveShadow = false;
    }
  });
  logoObj.scale.setScalar(1.2);
  logoObj.position.set(0, -0.05, 0);
  logoObj.rotation.x = Math.PI * 0.08;
  scene.add(logoObj);
}, undefined, () => {
  addFallbackLogo();
});

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = new THREE.Clock();

function resizeCanvas(){
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || 56;
  const height = rect.height || 56;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function animate(){
  requestAnimationFrame(animate);
  if (logoObj && !prefersReducedMotion) {
    logoObj.rotation.y += 0.018;
  }
  renderer.render(scene, camera);
}
animate();
