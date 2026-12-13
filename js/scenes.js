import * as THREE from "/vendor/three.module.js";

function setRendererSize(renderer, canvas) {
  const rect = canvas.parentElement?.getBoundingClientRect() || canvas.getBoundingClientRect();
  renderer.setSize(rect.width, rect.height, false);
  return rect;
}

export function initHeroScene(canvas) {
  if (!canvas) return () => {};

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor("#000005", 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
  camera.position.set(0, 2, 9);

  scene.add(new THREE.AmbientLight("#112244", 1.5));
  const sun = new THREE.DirectionalLight("#ffffff", 2);
  sun.position.set(5, 3, 5);
  scene.add(sun);
  const purple = new THREE.PointLight("#8b5cf6", 3, 25);
  purple.position.set(-4, 2, 3);
  scene.add(purple);

  const starPositions = new Float32Array(7000 * 3);
  for (let i = 0; i < starPositions.length; i += 3) {
    const radius = 200 + Math.random() * 40;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
    starPositions[i + 2] = radius * Math.cos(phi);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: "#ffffff", size: 4, sizeAttenuation: true, transparent: true, opacity: 0.8 }));
  scene.add(stars);

  const planet = new THREE.Group();
  const planetMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2, 64, 64),
    new THREE.MeshPhongMaterial({ color: "#1155aa", emissive: "#001133", specular: "#2288ff", shininess: 60 })
  );
  planet.add(planetMesh);

  const continents = [
    { lat: 20, lon: 30, size: 0.55, color: "#2d8a4e" },
    { lat: -15, lon: 80, size: 0.45, color: "#3a9e5a" },
    { lat: 45, lon: -40, size: 0.5, color: "#2d7a42" },
    { lat: 10, lon: -70, size: 0.4, color: "#3a9e5a" },
    { lat: -35, lon: 140, size: 0.38, color: "#c8a85a" },
    { lat: 60, lon: 90, size: 0.42, color: "#4a7a3a" }
  ];
  for (const data of continents) {
    const phi = (90 - data.lat) * Math.PI / 180;
    const theta = (data.lon + 180) * Math.PI / 180;
    for (let i = 0; i < 70; i++) {
      const rPhi = phi + (Math.random() - 0.5) * data.size;
      const rTheta = theta + (Math.random() - 0.5) * data.size;
      const patch = new THREE.Mesh(
        new THREE.SphereGeometry(1, 6, 6),
        new THREE.MeshPhongMaterial({ color: data.color })
      );
      patch.position.set(
        2.01 * Math.sin(rPhi) * Math.cos(rTheta),
        2.01 * Math.cos(rPhi),
        2.01 * Math.sin(rPhi) * Math.sin(rTheta)
      );
      const scale = 0.03 + Math.random() * 0.03;
      patch.scale.setScalar(scale);
      planetMesh.add(patch);
    }
  }
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 32, 32),
    new THREE.MeshPhongMaterial({ color: "#4499ff", transparent: true, opacity: 0.1, side: THREE.BackSide })
  );
  planet.add(atmosphere);
  const wire = new THREE.Mesh(
    new THREE.SphereGeometry(2.08, 32, 32),
    new THREE.MeshPhongMaterial({ color: "#aaccff", transparent: true, opacity: 0.06, wireframe: true })
  );
  wire.rotation.set(0.2, 0, 0.1);
  planet.add(wire);
  scene.add(planet);

  function cruiser(position, scale, rotY, phaseOffset, canFire) {
    const group = new THREE.Group();
    group.position.fromArray(position);
    group.scale.setScalar(scale);
    group.rotation.set(0, rotY, -0.18);
    const metal = new THREE.MeshPhongMaterial({ color: "#888899", specular: "#aaaacc", shininess: 80 });
    const darkMetal = new THREE.MeshPhongMaterial({ color: "#556677", shininess: 60 });
    const chrome = new THREE.MeshPhongMaterial({ color: "#99aacc", shininess: 100 });
    const glow = new THREE.MeshBasicMaterial({ color: "#4488ff" });

    group.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 0.7), metal));
    let mesh = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), chrome);
    mesh.position.set(0.3, 0.28, 0);
    group.add(mesh);
    mesh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.7, 8), chrome);
    mesh.position.set(1.4, 0, 0);
    mesh.rotation.z = -Math.PI / 2;
    group.add(mesh);
    for (const z of [-0.28, 0.28]) {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 1.1, 8), darkMetal);
      mesh.position.set(-0.6, -0.1, z);
      mesh.rotation.z = Math.PI / 2;
      group.add(mesh);
      mesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), glow);
      mesh.position.set(-1.18, -0.1, z);
      group.add(mesh);
    }
    for (const side of [-1, 1]) {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.55), new THREE.MeshPhongMaterial({ color: "#778899", shininess: 70 }));
      mesh.position.set(-0.2, 0, side * 0.6);
      group.add(mesh);
    }
    for (const z of [-0.15, 0.15]) {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), darkMetal);
      mesh.position.set(1, 0.14, z);
      mesh.rotation.z = Math.PI / 2;
      group.add(mesh);
    }
    scene.add(group);
    return { group, position, phaseOffset, canFire, timer: 0 };
  }

  const cruisers = [
    cruiser([3.5, 2.2, 2], 1, Math.PI, 0, true),
    cruiser([4.2, 0.8, -1.5], 0.55, Math.PI + 0.3, 2, true),
    cruiser([5, -0.5, 0.5], 0.35, Math.PI + 0.5, 4, false)
  ];

  const effects = [];
  function fire(origin) {
    const phi = Math.random() * Math.PI;
    const theta = Math.random() * Math.PI * 2;
    const target = new THREE.Vector3(
      2.05 * Math.sin(phi) * Math.cos(theta),
      2.05 * Math.cos(phi),
      2.05 * Math.sin(phi) * Math.sin(theta)
    );
    const from = origin.clone();
    const mid = from.clone().add(target).multiplyScalar(0.5);
    const length = from.distanceTo(target);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, length, 6),
      new THREE.MeshBasicMaterial({ color: "#88aaff", transparent: true, opacity: 1 })
    );
    beam.position.copy(mid);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), target.clone().sub(from).normalize());
    scene.add(beam);
    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 1 })
    );
    flash.position.copy(target);
    scene.add(flash);
    const light = new THREE.PointLight("#ff8844", 5, 3);
    light.position.copy(target);
    scene.add(light);
    effects.push({ beam, flash, light, life: 1 });
  }

  let raf = 0;
  let running = true;
  const clock = new THREE.Clock();
  function animate() {
    if (!running) return;
    raf = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    planetMesh.rotation.y += delta * 0.08;
    atmosphere.rotation.y -= delta * 0.02;
    stars.rotation.y += delta * 0.02;
    stars.rotation.x += delta * 0.003;
    for (const cruiser of cruisers) {
      const t = Date.now() * 0.001 + cruiser.phaseOffset;
      cruiser.group.position.x = cruiser.position[0] + Math.sin(t * 0.3) * 0.25;
      cruiser.group.position.y = cruiser.position[1] + Math.sin(t * 0.5) * 0.18;
      cruiser.group.rotation.x = Math.sin(t * 0.4) * 0.04;
      cruiser.timer -= delta;
      if (cruiser.timer <= 0) {
        cruiser.timer = 0.3 + Math.random() * 0.5;
        if (cruiser.canFire) fire(cruiser.group.getWorldPosition(new THREE.Vector3()));
      }
    }
    for (let i = effects.length - 1; i >= 0; i--) {
      const effect = effects[i];
      effect.life -= delta * 2.5;
      effect.flash.material.opacity = Math.max(effect.life, 0);
      effect.beam.material.opacity = Math.max(effect.life, 0);
      effect.light.intensity = Math.max(effect.life * 5, 0);
      if (effect.life <= 0) {
        scene.remove(effect.beam, effect.flash, effect.light);
        effects.splice(i, 1);
      }
    }
    renderer.render(scene, camera);
  }

  function resize() {
    const rect = setRendererSize(renderer, canvas);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  animate();

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    renderer.dispose();
  };
}

export function initQuantumScene(canvas) {
  if (!canvas) return () => {};

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor("#05010a", 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2("#05010a", 0.045);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(0, 0, 14);
  scene.add(new THREE.AmbientLight("#9f7bff", 1.2));
  const coreLight = new THREE.PointLight("#c084ff", 8, 100);
  scene.add(coreLight);
  scene.add(new THREE.PointLight("#ff2a6d", 3, 50).translateX(4).translateY(-2).translateZ(4));

  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(4, 4, 4),
    new THREE.MeshPhysicalMaterial({ color: "#12081f", emissive: "#b388ff", emissiveIntensity: 2, transmission: 1, transparent: true, roughness: 0, metalness: 0.8, clearcoat: 1 })
  );
  group.add(core);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), new THREE.MeshBasicMaterial({ color: "#ff66ff" }));
  group.add(inner);
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3 + i * 0.4, 0.02, 16, 100),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? "#8b5cf6" : "#ff2a6d" })
    );
    ring.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    group.add(ring);
  }
  scene.add(group);

  const particlePositions = new Float32Array(2500 * 3);
  for (let i = 0; i < particlePositions.length; i += 3) {
    particlePositions[i] = (Math.random() - 0.5) * 80;
    particlePositions[i + 1] = (Math.random() - 0.5) * 80;
    particlePositions[i + 2] = (Math.random() - 0.5) * 80;
  }
  const particlesGeometry = new THREE.BufferGeometry();
  particlesGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particlesGeometry, new THREE.PointsMaterial({ color: "#7dd3fc", size: 0.03, transparent: true, opacity: 0.8 }));
  scene.add(particles);

  for (let i = 0; i < 20; i++) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 20, 6),
      new THREE.MeshBasicMaterial({ color: "#f97316" })
    );
    beam.position.set((Math.random() - 0.5) * 30, Math.random() * 20, (Math.random() - 0.5) * 20);
    beam.rotation.z = Math.random() * 0.4;
    beam.scale.y = 0.5 + Math.random() * 0.8;
    scene.add(beam);
  }
  const grid = new THREE.GridHelper(100, 100, "#8b5cf6", "#222222");
  grid.position.y = -5;
  scene.add(grid);

  let raf = 0;
  let running = true;
  const clock = new THREE.Clock();
  const mouse = { x: 0, y: 0 };
  window.addEventListener("pointermove", onPointerMove);

  function onPointerMove(event) {
    mouse.x = event.clientX / window.innerWidth * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight * 2 - 1);
  }

  function animate() {
    if (!running) return;
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    core.rotation.x += 0.002;
    core.rotation.y += 0.003;
    core.scale.setScalar(1 + Math.sin(t * 2) * 0.03);
    inner.rotation.x -= 0.01;
    inner.rotation.y += 0.01;
    group.rotation.y += 0.002;
    particles.rotation.y += 0.0008;
    coreLight.intensity = 6 + Math.sin(t * 4) * 2;
    camera.position.x += (mouse.x * 4 - camera.position.x) * 0.02;
    camera.position.y += (-mouse.y * 3 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  function resize() {
    const rect = setRendererSize(renderer, canvas);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  animate();

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointerMove);
    renderer.dispose();
  };
}
