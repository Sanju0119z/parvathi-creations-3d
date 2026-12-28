import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

(() => {
  "use strict";
  const root = document.getElementById("storeWorld");
  const canvas = document.getElementById("store3dCanvas");
  if (!root || !canvas) return;

  const mobile = matchMedia("(max-width: 700px)").matches;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer = null;
  let animationFrame = 0;
  let entering = false;
  let inside = false;
  let doorLeft;
  let doorRight;
  let signTexture;
  let signContext;
  let signCanvas;
  const labelPanels = [];
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x19080e);
  scene.fog = new THREE.Fog(0x19080e, 28, 62);

  const camera = new THREE.PerspectiveCamera(mobile ? 62 : 48, 1, 0.1, 100);
  const outsidePosition = new THREE.Vector3(0, 4.2, mobile ? 22 : 19);
  const insidePosition = new THREE.Vector3(0, 4.6, -6.5);
  const outsideTarget = new THREE.Vector3(0, 4.1, -0.4);
  const insideTarget = new THREE.Vector3(0, 3.8, -14);
  camera.position.copy(outsidePosition);
  camera.lookAt(outsideTarget);

  const materials = {
    burgundy: new THREE.MeshStandardMaterial({ color: 0x54172b, roughness: 0.72 }),
    deep: new THREE.MeshStandardMaterial({ color: 0x210b14, roughness: 0.55 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc59b5e, metalness: 0.72, roughness: 0.3 }),
    champagne: new THREE.MeshStandardMaterial({ color: 0xf0d8ae, metalness: 0.38, roughness: 0.34 }),
    cream: new THREE.MeshStandardMaterial({ color: 0xe9ddc9, roughness: 0.78 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xb7838e, metalness: 0.18, roughness: 0.12, transparent: true, opacity: 0.3, clearcoat: 1 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x6c3444, roughness: 0.6 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x38202a, roughness: 0.58 })
  };

  function addBox(width, height, depth, material, x, y, z, parent = scene) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function addCylinder(top, bottom, height, material, x, y, z, parent = scene, radial = 24) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, radial), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function addSphere(radius, material, x, y, z, parent = scene) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 16), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function makeLabel(text, width = 3.2) {
    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 768;
    labelCanvas.height = 192;
    const ctx = labelCanvas.getContext("2d");
    const texture = new THREE.CanvasTexture(labelCanvas);
    const paint = value => {
      ctx.clearRect(0, 0, 768, 192);
      ctx.fillStyle = "#35101e";
      ctx.fillRect(0, 0, 768, 192);
      ctx.strokeStyle = "#d7b779";
      ctx.lineWidth = 7;
      ctx.strokeRect(12, 12, 744, 168);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff0d6";
      let size = 54;
      const language = document.documentElement.lang || "en";
      const family = language === "te" ? '"Noto Sans Telugu", sans-serif' : language === "hi" ? '"Noto Sans Devanagari", sans-serif' : "Georgia";
      ctx.font = "600 " + size + "px " + family;
      while (ctx.measureText(value).width > 690 && size > 30) {
        size -= 2;
        ctx.font = "600 " + size + "px " + family;
      }
      ctx.fillText(value, 384, 98);
      texture.needsUpdate = true;
    };
    paint(text);
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(width, width * 0.25),
      new THREE.MeshBasicMaterial({ map: texture })
    );
    panel.userData.setText = paint;
    labelPanels.push(panel);
    return panel;
  }

  function addTube(points, radius, material, parent) {
    const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(point[0], point[1], point[2])));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, radius, 7, false), material);
    parent.add(mesh);
    return mesh;
  }

  function addMannequin(x, z, dressColor, scale = 1) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.scale.setScalar(scale);
    scene.add(group);

    const fabric = new THREE.MeshStandardMaterial({ color: dressColor, roughness: 0.48, side: THREE.DoubleSide });
    const blouseFabric = new THREE.MeshStandardMaterial({ color: dressColor, roughness: 0.38, metalness: 0.08 });
    const thread = new THREE.MeshStandardMaterial({ color: 0xe4c27e, metalness: 0.66, roughness: 0.3 });
    const pearl = new THREE.MeshStandardMaterial({ color: 0xf3e5d0, metalness: 0.18, roughness: 0.2 });
    const hair = new THREE.MeshStandardMaterial({ color: 0x24131b, roughness: 0.9 });

    // Tailored lehenga skirt, shaped as a real revolved 3D garment rather than a flat cone.
    const skirtProfile = [
      new THREE.Vector2(0.82, 0.02), new THREE.Vector2(0.78, 0.16),
      new THREE.Vector2(0.68, 0.4), new THREE.Vector2(0.56, 0.76),
      new THREE.Vector2(0.44, 1.1), new THREE.Vector2(0.34, 1.34)
    ];
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtProfile, 36), fabric);
    skirt.position.y = 0.12;
    group.add(skirt);

    // Fitted blouse and neckline.
    const blouseProfile = [
      new THREE.Vector2(0.2, 0), new THREE.Vector2(0.29, 0.16),
      new THREE.Vector2(0.32, 0.42), new THREE.Vector2(0.24, 0.66),
      new THREE.Vector2(0.17, 0.82)
    ];
    const blouse = new THREE.Mesh(new THREE.LatheGeometry(blouseProfile, 28), blouseFabric);
    blouse.position.y = 1.43;
    group.add(blouse);
    addCylinder(0.11, 0.12, 0.2, materials.cream, 0, 2.25, 0, group);
    addSphere(0.2, materials.cream, 0, 2.55, 0, group);
    addSphere(0.205, hair, 0, 2.61, -0.075, group);

    // Sleeves, arms and embellished cuffs.
    const leftSleeve = addCylinder(0.1, 0.16, 0.62, blouseFabric, -0.39, 1.93, 0, group);
    leftSleeve.rotation.z = 0.28;
    const rightSleeve = addCylinder(0.1, 0.16, 0.62, blouseFabric, 0.39, 1.93, 0, group);
    rightSleeve.rotation.z = -0.28;
    const leftArm = addCylinder(0.065, 0.085, 0.7, materials.cream, -0.52, 1.48, 0.015, group);
    leftArm.rotation.z = 0.22;
    const rightArm = addCylinder(0.065, 0.085, 0.7, materials.cream, 0.52, 1.48, 0.015, group);
    rightArm.rotation.z = -0.22;
    for (const side of [-1, 1]) {
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.022, 8, 24), thread);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(side * 0.64, 1.23, 0.02);
      group.add(cuff);
      addSphere(0.045, pearl, side * 0.69, 1.1, 0.03, group);
    }

    // Three-dimensional waist jewellery and embroidered borders.
    const waist = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 10, 36), thread);
    waist.rotation.x = Math.PI / 2;
    waist.position.y = 1.58;
    group.add(waist);
    for (const [y, radius] of [[0.28, 0.78], [0.55, 0.67], [0.83, 0.55], [1.1, 0.42]]) {
      const border = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.018, 7, 40), thread);
      border.rotation.x = Math.PI / 2;
      border.position.y = y;
      group.add(border);
    }
    // Fine vertical threadwork and pearl motifs on the front of the skirt.
    for (const x of [-0.36, -0.18, 0, 0.18, 0.36]) {
      addTube([[x * 0.45, 1.35, 0.16], [x * 0.72, 0.9, 0.46], [x, 0.42, 0.68]], 0.012, thread, group);
      for (const y of [0.55, 0.82, 1.08]) addSphere(0.035, pearl, x * (0.5 + y * 0.42), y, 0.45 + (1.1 - y) * 0.18, group);
    }
    // A soft draped dupatta curves from the shoulder to the lehenga hem.
    const dupatta = new THREE.MeshStandardMaterial({ color: 0xe8d2ad, roughness: 0.58, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
    addTube([[-0.3, 2.1, 0.08], [-0.58, 1.72, 0.18], [-0.48, 1.12, 0.44], [-0.22, 0.42, 0.68]], 0.055, dupatta, group);
    addTube([[-0.24, 0.42, 0.68], [0, 0.34, 0.7], [0.22, 0.42, 0.68]], 0.025, thread, group);

    // Necklace, earrings, stand and circular brass foot.
    const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.025, 8, 32), thread);
    necklace.rotation.x = Math.PI / 2;
    necklace.position.set(0, 2.12, 0.08);
    group.add(necklace);
    for (const side of [-1, 1]) addSphere(0.055, thread, side * 0.22, 2.47, 0.04, group);
    addCylinder(0.06, 0.06, 1.15, materials.gold, 0, 0.04, 0, group);
    addCylinder(0.42, 0.42, 0.08, materials.gold, 0, 0.02, 0, group);
    return group;
  }

  function addChandelier(x, z) {
    addCylinder(0.035, 0.035, 1.2, materials.gold, x, 8.25, z);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 10, 36), materials.gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 7.65, z);
    scene.add(ring);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      const px = x + Math.cos(angle) * 0.48;
      const pz = z + Math.sin(angle) * 0.48;
      addSphere(0.12, new THREE.MeshStandardMaterial({ color: 0xffdfaa, emissive: 0x9b5520, emissiveIntensity: 0.7 }), px, 7.55, pz);
    }
  }

  // Warm boutique lighting; static shadows are deliberately disabled for mid-range phones.
  scene.add(new THREE.HemisphereLight(0xffe8cc, 0x32121f, 2.15));
  const keyLight = new THREE.PointLight(0xffc77c, 115, 42);
  keyLight.position.set(-4, 9, 5);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0xc05b78, 80, 35);
  fillLight.position.set(7, 6, -13);
  scene.add(fillLight);
  const interiorLight = new THREE.PointLight(0xffdfb0, 95, 32);
  interiorLight.position.set(0, 7, -13);
  scene.add(interiorLight);

  // Storefront: two display wings and a high lintel leave a real central doorway.
  addBox(5.5, 9, 1.1, materials.burgundy, -6.25, 4.2, -1.1);
  addBox(5.5, 9, 1.1, materials.burgundy, 6.25, 4.2, -1.1);
  addBox(7.2, 2.1, 1.1, materials.burgundy, 0, 7.65, -1.1);
  addBox(18, 0.34, 2.2, materials.deep, 0, 9, -1.1);
  addBox(17.8, 0.16, 2.3, materials.gold, 0, 9.2, -1.05);

  // Display windows with layered frames, glass and textile-like displays.
  for (const x of [-6.25, 6.25]) {
    addBox(3.9, 5.1, 0.22, materials.deep, x, 4.1, -0.48);
    addBox(3.62, 4.82, 0.1, materials.glass, x, 4.1, -0.31);
    for (const edge of [-1.86, 1.86]) addBox(0.09, 5, 0.12, materials.gold, x + edge, 4.1, -0.22);
    for (const y of [1.62, 6.58]) addBox(3.8, 0.09, 0.12, materials.gold, x, y, -0.22);
    for (const y of [2.6, 4.05, 5.5]) addBox(3.35, 0.035, 0.08, materials.gold, x, y, -0.16);
  }
  addMannequin(-6.25, -0.02, 0x8f2546, 0.86);
  addMannequin(6.25, -0.02, 0xb58a4c, 0.86);

  // Boutique nameplate with crisp canvas typography.
  addBox(7.8, 1.75, 0.36, materials.deep, 0, 7.35, -0.38);
  addBox(7.62, 1.58, 0.12, materials.gold, 0, 7.35, -0.17);
  signCanvas = document.createElement("canvas");
  signCanvas.width = 1400;
  signCanvas.height = 300;
  signContext = signCanvas.getContext("2d");
  signTexture = new THREE.CanvasTexture(signCanvas);
  const signMaterial = new THREE.MeshBasicMaterial({ map: signTexture });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.35, 1.55), signMaterial);
  sign.position.set(0, 7.35, -0.08);
  scene.add(sign);

  // Gold pilasters, carved-looking medallions and canopy.
  for (const x of [-8.85, -3.72, 3.72, 8.85]) {
    addBox(0.16, 8.8, 0.22, materials.gold, x, 4.2, -0.42);
    const medallion = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 10, 28), materials.gold);
    medallion.position.set(x, 7.0, -0.22);
    scene.add(medallion);
  }
  for (let i = 0; i < 14; i++) {
    addBox(1.25, 0.13, 1.45, i % 2 ? materials.burgundy : materials.champagne, -8.1 + i * 1.25, 6.35, 0.1);
  }

  // Door leaves hinge at the outer edges of the central opening.
  doorLeft = new THREE.Group();
  doorLeft.position.set(-2.42, 0, 0.25);
  scene.add(doorLeft);
  addBox(2.38, 4.75, 0.2, materials.burgundy, 1.19, 2.38, 0, doorLeft);
  addBox(2.16, 4.5, 0.06, materials.gold, 1.19, 2.38, 0.14, doorLeft);
  addBox(1.94, 4.25, 0.05, materials.deep, 1.19, 2.38, 0.2, doorLeft);
  doorRight = new THREE.Group();
  doorRight.position.set(2.42, 0, 0.25);
  scene.add(doorRight);
  addBox(2.38, 4.75, 0.2, materials.burgundy, -1.19, 2.38, 0, doorRight);
  addBox(2.16, 4.5, 0.06, materials.gold, -1.19, 2.38, 0.14, doorRight);
  addBox(1.94, 4.25, 0.05, materials.deep, -1.19, 2.38, 0.2, doorRight);
  addSphere(0.105, materials.champagne, -0.32, 2.35, 0.58);
  addSphere(0.105, materials.champagne, 0.32, 2.35, 0.58);

  // Outdoor forecourt with real tile geometry and a centered welcome path.
  addBox(24, 0.3, 19, materials.wood, 0, -0.2, 8.2);
  for (let x = -10; x <= 10; x += 2) addBox(0.025, 0.012, 18, materials.gold, x, -0.035, 8.2);
  for (let z = 0; z <= 17; z += 2) addBox(24, 0.012, 0.025, materials.gold, 0, -0.03, z);
  addBox(6.1, 0.06, 13, materials.gold, 0, -0.01, 6.4);
  addBox(5.8, 0.08, 12.7, materials.deep, 0, 0.035, 6.4);

  // Interior: continuous boutique floor, ceiling, walls and a patterned central runner.
  addBox(20, 0.25, 28, materials.floor, 0, -0.16, -13.8);
  addBox(20, 0.3, 28, materials.deep, 0, 9, -13.8);
  addBox(0.3, 9, 28, materials.gold, -9.8, 4.35, -13.8);
  addBox(0.3, 9, 28, materials.gold, 9.8, 4.35, -13.8);
  addBox(3.4, 0.04, 21, materials.gold, 0, -0.015, -13.5);
  addBox(3.15, 0.06, 20.7, materials.burgundy, 0, 0.025, -13.5);
  for (let z = -4; z >= -24; z -= 2) {
    addBox(3.12, 0.012, 0.025, materials.champagne, 0, 0.065, z);
  }
  for (const z of [-6, -12, -18, -24]) addBox(20, 0.12, 0.16, materials.gold, 0, 8.55, z);
  for (const x of [-6, 0, 6]) addChandelier(x, -11);

  const stations = [
    { x: -5.5, z: -7.4, color: 0x8d2345, key: "gallery" },
    { x: 5.5, z: -7.4, color: 0xa77b42, key: "craft" },
    { x: -5.5, z: -17.2, color: 0x78324c, key: "studio" },
    { x: 5.5, z: -17.2, color: 0x9a2949, key: "bridal" }
  ];

  stations.forEach((station, index) => {
    // Each room gets a counter, a framed display, swatches, rails and a dressed mannequin.
    addBox(4.25, 1.05, 2.25, materials.wood, station.x, 0.55, station.z);
    addBox(4.42, 0.13, 2.42, materials.gold, station.x, 1.12, station.z);
    addBox(3.8, 2.9, 0.18, materials.deep, station.x, 3.7, station.z - 1.28);
    addBox(3.58, 2.68, 0.06, materials.glass, station.x, 3.7, station.z - 1.16);
    for (let row = 0; row < 3; row++) {
      addBox(3.48, 0.055, 0.09, materials.gold, station.x, 2.85 + row * 0.78, station.z - 1.05);
    }
    const swatchColors = [0x9d234b, 0xd7b36f, 0x6c334c, 0xe6d0b0, 0x446052];
    swatchColors.forEach((color, i) => {
      const swatch = addBox(0.48, 0.56, 0.08, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }), station.x - 1.42 + i * 0.7, 4.15, station.z - 1.04);
      swatch.rotation.z = (i - 2) * 0.045;
    });
    const label = makeLabel("DESIGN GALLERY", 3.5);
    label.position.set(station.x, 5.75, station.z - 1.43);
    scene.add(label);
    addMannequin(station.x, station.z + 1.25, station.color, 0.82);
    addBox(0.1, 2.3, 0.1, materials.gold, station.x - 2.0, 2.3, station.z + 0.35);
    addBox(0.1, 2.3, 0.1, materials.gold, station.x + 2.0, 2.3, station.z + 0.35);
    addBox(4.1, 0.08, 0.12, materials.gold, station.x, 3.45, station.z + 0.35);
  });

  // A central consultation table and seating make the interior feel like a working boutique.
  addCylinder(0.16, 0.2, 1.35, materials.gold, 0, 0.68, -21.5);
  addCylinder(1.55, 1.55, 0.16, materials.wood, 0, 1.38, -21.5, scene, 48);
  addCylinder(1.42, 1.42, 0.08, materials.gold, 0, 1.49, -21.5, scene, 48);
  for (const x of [-2.4, 2.4]) {
    addCylinder(0.48, 0.48, 0.18, materials.wood, x, 0.7, -21.5);
    addCylinder(0.08, 0.08, 1.2, materials.gold, x, 0.08, -21.5);
  }

  function updateSign(language) {
    const copy = {
      en: ["Parvathi Creations", "BOUTIQUE  ·  CUSTOM DESIGN  ·  HANDCRAFTED"],
      te: ["పార్వతి క్రియేషన్స్", "బుటిక్  ·  కస్టమ్ డిజైన్లు  ·  చేతిపని"],
      hi: ["पार्वती क्रिएशन्स", "बुटीक  ·  कस्टम डिज़ाइन  ·  हस्तनिर्मित"]
    }[language] || ["Parvathi Creations", "BOUTIQUE  ·  CUSTOM DESIGN  ·  HANDCRAFTED"];
    signContext.clearRect(0, 0, 1400, 300);
    signContext.fillStyle = "#35101e";
    signContext.fillRect(0, 0, 1400, 300);
    signContext.strokeStyle = "#d7b779";
    signContext.lineWidth = 8;
    signContext.strokeRect(18, 18, 1364, 264);
    signContext.textAlign = "center";
    signContext.fillStyle = "#fff0d6";
    const language = document.documentElement.lang || "en";
    const titleFont = language === "te" ? '600 84px "Noto Sans Telugu", sans-serif' : language === "hi" ? '600 84px "Noto Sans Devanagari", sans-serif' : "italic 84px Georgia";
    const subFont = language === "te" ? '500 30px "Noto Sans Telugu", sans-serif' : language === "hi" ? '500 30px "Noto Sans Devanagari", sans-serif' : "30px Georgia";
    signContext.font = titleFont;
    signContext.fillText(copy[0], 700, 132);
    signContext.font = subFont;
    signContext.fillText(copy[1], 700, 215);
    signTexture.needsUpdate = true;
  }

  function updateLabels() {
    const language = document.documentElement.lang || "en";
    const labels = {
      en: ["DESIGN GALLERY", "MAGGAM & EMBROIDERY", "STITCHING STUDIO", "BRIDAL & OCCASION"],
      te: ["డిజైన్ గ్యాలరీ", "మగ్గం & ఎంబ్రాయిడరీ", "స్టిచింగ్ స్టూడియో", "పెళ్లి & ప్రత్యేక దుస్తులు"],
      hi: ["डिज़ाइन गैलरी", "मग्गम और कढ़ाई", "सिलाई स्टूडियो", "ब्राइडल और खास परिधान"]
    };
    const current = labels[language] || labels.en;
    labelPanels.forEach((panel, index) => panel.userData.setText(current[index]));
    updateSign(language);
    draw();
  }

  function draw() {
    if (!renderer || document.hidden) return;
    renderer.render(scene, camera);
  }

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !mobile,
      alpha: false,
      powerPreference: "low-power",
      failIfMajorPerformanceCaveat: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.4));
    renderer.setSize(root.clientWidth, root.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = false;
    root.classList.add("store-webgl-ready");
  } catch (error) {
    root.classList.add("store-fallback");
    renderer = null;
  }

  function resize() {
    if (!renderer) return;
    const width = root.clientWidth;
    const height = root.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(resize);
    observer.observe(root);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  function animateEntrance() {
    if (entering || inside) return;
    entering = true;
    const start = performance.now();
    const duration = reducedMotion ? 1 : 2900;
    const fromPosition = camera.position.clone();
    const fromTarget = outsideTarget.clone();
    const toPosition = insidePosition.clone();
    const toTarget = insideTarget.clone();

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      doorLeft.rotation.y = -eased * 1.18;
      doorRight.rotation.y = eased * 1.18;
      camera.position.lerpVectors(fromPosition, toPosition, eased);
      const target = new THREE.Vector3().lerpVectors(fromTarget, toTarget, eased);
      camera.lookAt(target);
      draw();
      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      } else {
        camera.position.copy(toPosition);
        camera.lookAt(toTarget);
        entering = false;
        inside = true;
        draw();
      }
    }
    animationFrame = requestAnimationFrame(step);
  }

  // Queue the request in case a visitor taps before the module finishes downloading.
  root.addEventListener("store:enter", animateEntrance);
  if (root.dataset.enterRequested === "true") animateEntrance();

  // A gentle drag-to-look interaction is disabled when reduced motion is requested.
  if (!reducedMotion) {
    let pointerX = 0;
    let pointerY = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    canvas.addEventListener("pointerdown", event => {
      if (entering) return;
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture?.(event.pointerId);
    });
    canvas.addEventListener("pointermove", event => {
      if (entering) return;
      if (dragging) {
        pointerX = THREE.MathUtils.clamp(pointerX + (event.clientX - lastX) * 0.012, -0.8, 0.8);
        pointerY = THREE.MathUtils.clamp(pointerY + (event.clientY - lastY) * 0.008, -0.35, 0.35);
        lastX = event.clientX;
        lastY = event.clientY;
      } else {
        const rect = canvas.getBoundingClientRect();
        pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.42;
        pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.18;
      }
      const base = inside ? insideTarget : outsideTarget;
      camera.lookAt(base.x + pointerX, base.y - pointerY, base.z);
      draw();
    });
    const releasePointer = () => { dragging = false; };
    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("pointerleave", () => {
      if (!dragging) {
        pointerX = 0;
        pointerY = 0;
        camera.lookAt(inside ? insideTarget : outsideTarget);
        draw();
      }
    });
  }
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    root.classList.remove("store-webgl-ready");
    root.classList.add("store-fallback");
  });

  updateSign(document.documentElement.lang || "en");
  document.addEventListener("parvathi-language-changed", updateLabels);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateLabels).catch(() => {});
  document.addEventListener("visibilitychange", draw);
  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(animationFrame);
    if (renderer) renderer.dispose();
  }, { once: true });
  draw();
})();
