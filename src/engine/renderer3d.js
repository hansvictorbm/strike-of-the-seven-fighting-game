// Strike Of The Seven (SOTS) — Refined 3D PBR WebGL Renderer (Three.js)
// Implements Slide 1 (AAA Photorealistic 3D PBR, Skin Micro-Detail, Lighting, Rim Lights) & Slide 8 (8 Detailed 3D Stages)

window.SOTS = window.SOTS || {};

window.SOTS.Renderer3D = (function () {
  let scene, camera, renderer;
  let containerEl;
  let stageGroup, fightersGroup, fxGroup;
  let keyLight, rimLightLeft, rimLightRight, hemiLight;
  let stagePointLights = [];
  let particleSystem = null;
  let particleData = [];
  let currentStageCfg = null;

  const fighterMeshes = { p1: null, p2: null };
  const impactFlashes = [];
  let cameraShake = 0;
  let cinematicTarget = null;
  let overdriveBlackout = 0;

  const texCache = {};

  function createDetailTexture(key, baseHex, speckHex, scale, contrast, lines, mode) {
    if (texCache[key]) return texCache[key];
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    if (mode === 'cobble') {
      const rows = 8, cols = 8;
      const bw = size / cols, bh = size / rows;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const offset = (r % 2) * (bw * 0.5);
          const x = (col * bw + offset) % size;
          const y = r * bh;
          ctx.fillStyle = speckHex;
          ctx.globalAlpha = 0.14 + Math.random() * 0.12;
          ctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);
          ctx.strokeStyle = '#0a0a0a';
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 2, y + 2, bw - 4, bh - 4);
        }
      }
    } else if (mode === 'tattoo') {
      ctx.strokeStyle = speckHex;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 4;
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        const cx = (i * 73) % size;
        const cy = (i * 137) % size;
        ctx.arc(cx, cy, 18 + (i % 4) * 8, 0, Math.PI * 1.4);
        ctx.stroke();
      }
    } else if (lines) {
      ctx.strokeStyle = speckHex;
      ctx.globalAlpha = contrast || 0.16;
      for (let i = 0; i < size; i += lines) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(size, i);
        ctx.stroke();
      }
      if (mode === 'weave') {
        for (let i = 0; i < size; i += lines) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, size);
          ctx.stroke();
        }
      }
    }

    ctx.fillStyle = speckHex;
    const count = mode === 'leather' ? 6000 : 4500;
    for (let i = 0; i < count; i++) {
      ctx.globalAlpha = Math.random() * (contrast || 0.14);
      const x = Math.random() * size;
      const y = Math.random() * size;
      const s = scale || 2;
      ctx.fillRect(x, y, s, s);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    texCache[key] = tex;
    return tex;
  }

  function makePBRMaterial(colorHex, opts) {
    const o = opts || {};
    const key = colorHex + '_' + (o.texType || 'std');
    let map = null;
    let bumpMap = null;
    let roughnessMap = null;
    let bumpScale = 0.015;
    let clearcoat = 0;
    let clearcoatRoughness = 0.35;

    if (o.texType === 'skin') {
      map = createDetailTexture(key, colorHex, '#4a2518', 1, 0.07);
      bumpMap = createDetailTexture('bump_skin', '#808080', '#5a5a5a', 1, 0.14);
      roughnessMap = createDetailTexture('rough_skin', '#909090', '#b0b0b0', 2, 0.12);
      bumpScale = 0.009;
      clearcoat = 0.12;
      clearcoatRoughness = 0.45;
    } else if (o.texType === 'fabric') {
      map = createDetailTexture(key, colorHex, '#000000', 2, 0.12, 4, 'weave');
      bumpMap = createDetailTexture('bump_fabric', '#808080', '#383838', 2, 0.2, 4, 'weave');
      roughnessMap = createDetailTexture('rough_fabric', '#b8b8b8', '#e0e0e0', 2, 0.15, 4, 'weave');
      bumpScale = 0.02;
    } else if (o.texType === 'leather') {
      map = createDetailTexture(key, colorHex, '#111111', 3, 0.16, 0, 'leather');
      bumpMap = createDetailTexture('bump_leather', '#808080', '#303030', 3, 0.24, 0, 'leather');
      roughnessMap = createDetailTexture('rough_leather', '#707070', '#a0a0a0', 3, 0.2, 0, 'leather');
      bumpScale = 0.022;
      clearcoat = 0.28;
      clearcoatRoughness = 0.32;
    } else if (o.texType === 'wood') {
      map = createDetailTexture(key, colorHex, '#241306', 5, 0.22, 14);
      bumpMap = createDetailTexture('bump_wood', '#808080', '#2a2a2a', 5, 0.28, 14);
      roughnessMap = createDetailTexture('rough_wood', '#989898', '#c8c8c8', 4, 0.18, 14);
      bumpScale = 0.028;
    } else if (o.texType === 'cobble') {
      map = createDetailTexture(key, colorHex, '#1f2937', 3, 0.2, 0, 'cobble');
      bumpMap = createDetailTexture('bump_cobble', '#808080', '#202020', 3, 0.32, 0, 'cobble');
      roughnessMap = createDetailTexture('rough_cobble', '#787878', '#b0b0b0', 3, 0.2, 0, 'cobble');
      bumpScale = 0.035;
    } else if (o.texType === 'metal') {
      map = createDetailTexture(key, colorHex, '#ffffff', 3, 0.1, 3);
      bumpMap = createDetailTexture('bump_metal', '#808080', '#999999', 2, 0.1, 3);
      roughnessMap = createDetailTexture('rough_metal', '#404040', '#707070', 2, 0.15, 3);
      bumpScale = 0.012;
      clearcoat = 0.45;
      clearcoatRoughness = 0.18;
    } else if (o.texType === 'sand') {
      map = createDetailTexture(key, colorHex, '#9a6b32', 3, 0.18, 10);
      bumpMap = createDetailTexture('bump_sand', '#808080', '#505050', 2, 0.28, 10);
      bumpScale = 0.032;
    } else if (o.texType === 'tattoo') {
      map = createDetailTexture(key, colorHex, '#111827', 2, 0.2, 0, 'tattoo');
      bumpMap = createDetailTexture('bump_skin', '#808080', '#5a5a5a', 1, 0.12);
      bumpScale = 0.008;
    }

    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(colorHex),
      map: map,
      bumpMap: bumpMap,
      bumpScale: bumpMap ? bumpScale : 0,
      roughnessMap: roughnessMap,
      roughness: o.roughness !== undefined ? o.roughness : 0.62,
      metalness: o.metalness !== undefined ? o.metalness : 0.08,
      clearcoat: o.clearcoat !== undefined ? o.clearcoat : clearcoat,
      clearcoatRoughness: clearcoatRoughness,
      emissive: o.emissive ? new THREE.Color(o.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: o.emissiveIntensity || 0
    });
  }

  function init(container) {
    containerEl = container;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x080a0f);
    scene.fog = new THREE.FogExp2(0x080a0f, 0.02);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 140);
    camera.position.set(0, 2.35, 8.8);
    camera.lookAt(0, 1.4, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    // PMREMGenerator studio/sky environment reflections for realistic PBR
    if (THREE.PMREMGenerator) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x182030);
      const envGeo = new THREE.SphereGeometry(20, 16, 12);
      const envMat = new THREE.MeshBasicMaterial({ color: 0x3b4d6b, side: THREE.BackSide });
      envScene.add(new THREE.Mesh(envGeo, envMat));
      const envLight1 = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ color: 0xfff1e0, side: THREE.DoubleSide }));
      envLight1.position.set(6, 10, 6);
      envLight1.lookAt(0, 0, 0);
      envScene.add(envLight1);
      scene.environment = pmrem.fromScene(envScene, 0.04).texture;
      pmrem.dispose();
    }

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.68);
    scene.add(hemiLight);

    keyLight = new THREE.DirectionalLight(0xfff1e0, 1.5);
    keyLight.position.set(4.5, 9.5, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 32;
    keyLight.shadow.camera.left = -11;
    keyLight.shadow.camera.right = 11;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    rimLightLeft = new THREE.SpotLight(0x38bdf8, 2.1, 24, Math.PI / 4, 0.45);
    rimLightLeft.position.set(-7.5, 4.8, -4.5);
    scene.add(rimLightLeft);

    rimLightRight = new THREE.SpotLight(0xf43f5e, 2.1, 24, Math.PI / 4, 0.45);
    rimLightRight.position.set(7.5, 4.8, -4.5);
    scene.add(rimLightRight);

    stageGroup = new THREE.Group();
    fightersGroup = new THREE.Group();
    fxGroup = new THREE.Group();
    scene.add(stageGroup);
    scene.add(fightersGroup);
    scene.add(fxGroup);

    window.addEventListener('resize', onResize);
  }

  function onResize() {
    if (!containerEl || !renderer || !camera) return;
    const w = containerEl.clientWidth || window.innerWidth;
    const h = containerEl.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  // --- Sculpted Organic LatheGeometry Helpers ---
  function sculptLimbGeo(rTop, rMid, rBot, len) {
    const pts = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(rBot, len * 0.06),
      new THREE.Vector2(rBot * 1.05, len * 0.25),
      new THREE.Vector2(rMid, len * 0.55),
      new THREE.Vector2(rTop * 1.06, len * 0.85),
      new THREE.Vector2(rTop, len * 0.96),
      new THREE.Vector2(0.001, len)
    ];
    const geo = new THREE.LatheGeometry(pts, 20);
    geo.translate(0, -len * 0.5, 0);
    geo.computeVertexNormals();
    return geo;
  }

  function sculptTorsoGeo(wMult) {
    const pts = [
      new THREE.Vector2(0.001, -0.26),
      new THREE.Vector2(0.16 * wMult, -0.24),
      new THREE.Vector2(0.155 * wMult, -0.10),
      new THREE.Vector2(0.195 * wMult, 0.08),
      new THREE.Vector2(0.225 * wMult, 0.20),
      new THREE.Vector2(0.18 * wMult, 0.27),
      new THREE.Vector2(0.001, 0.28)
    ];
    const geo = new THREE.LatheGeometry(pts, 24);
    geo.computeVertexNormals();
    return geo;
  }

  // --- Refined Articulated 3D Humanoid Fighter Builder ---
  function buildFighterMesh(charCfg, skipGroupAdd) {
    const ap = charCfg.appearance;
    const root = new THREE.Group();

    const scaleMult = ap.build === 'heavy' ? 1.1 : ap.build === 'slim' ? 0.95 : 1.02;
    const widthMult = ap.build === 'heavy' ? 1.18 : ap.build === 'slim' ? 0.88 : 1.03;

    const skinMat = makePBRMaterial(ap.skin, { texType: 'skin', roughness: 0.46, metalness: 0.03 });
    const topMat = makePBRMaterial(ap.topColor, { texType: 'fabric', roughness: 0.76 });
    const underMat = makePBRMaterial(ap.undershirtColor, { texType: 'fabric', roughness: 0.85 });
    const stripeMat = makePBRMaterial(ap.stripeColor, { texType: 'fabric', roughness: 0.6 });
    const pantsMat = makePBRMaterial(ap.pantsColor, { texType: 'fabric', roughness: 0.8 });
    const beltMat = makePBRMaterial(ap.beltColor, { texType: 'fabric', roughness: 0.5 });
    const shoeMat = makePBRMaterial(ap.shoeColor, { texType: 'fabric', roughness: 0.45 });
    const gloveMat = makePBRMaterial(ap.gloveColor, {
      texType: ap.cybernetic ? 'metal' : 'fabric',
      roughness: ap.cybernetic ? 0.24 : 0.55,
      metalness: ap.cybernetic ? 0.86 : 0.05
    });
    const hairMat = makePBRMaterial(ap.hair, { roughness: 0.82 });

    // Contact shadow + Rage Aura ring
    const auraGeo = new THREE.RingGeometry(0.42, 0.74, 32);
    const auraMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(charCfg.accentColor),
      side: THREE.DoubleSide, transparent: true, opacity: 0
    });
    const auraRing = new THREE.Mesh(auraGeo, auraMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.025;
    root.add(auraRing);

    // Pelvis / Hips
    const hips = new THREE.Group();
    hips.position.y = 0.96;
    root.add(hips);

    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * widthMult, 0.2 * widthMult, 0.22, 12), pantsMat);
    pelvisMesh.scale.z = 0.72;
    pelvisMesh.castShadow = true;
    hips.add(pelvisMesh);

    const beltMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.195 * widthMult, 0.195 * widthMult, 0.08, 12), beltMat);
    beltMesh.scale.z = 0.75;
    beltMesh.position.y = 0.09;
    hips.add(beltMesh);

    // Character-specific waist/skirt details
    if (charCfg.id === 'akira') {
      const tieL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.03), beltMat);
      tieL.position.set(-0.08, -0.05, 0.16);
      tieL.rotation.z = 0.22;
      const tieR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.03), beltMat);
      tieR.position.set(0.06, -0.06, 0.16);
      tieR.rotation.z = -0.18;
      hips.add(tieL, tieR);
    } else if (charCfg.id === 'claire') {
      // Trench coat lower flare
      const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.28, 0.44, 14, 1, true), topMat);
      coatSkirt.scale.z = 0.78;
      coatSkirt.position.y = -0.14;
      coatSkirt.castShadow = true;
      hips.add(coatSkirt);
    } else if (charCfg.id === 'koa') {
      // Woven flax piupiu skirt
      const piupiu = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 0.36, 16, 1, true), makePBRMaterial('#a16207', { texType: 'wood', roughness: 0.75 }));
      piupiu.scale.z = 0.78;
      piupiu.position.y = -0.1;
      hips.add(piupiu);
    } else if (charCfg.id === 'omega') {
      const coatTail = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.32, 0.52, 14, 1, true), topMat);
      coatTail.scale.z = 0.78;
      coatTail.position.y = -0.18;
      hips.add(coatTail);
    }

    // Torso (Sculpted Athletic LatheGeometry V-Shape)
    const torso = new THREE.Group();
    torso.position.y = 0.11;
    hips.add(torso);

    const torsoMesh = new THREE.Mesh(sculptTorsoGeo(widthMult), topMat);
    torsoMesh.scale.z = 0.72;
    torsoMesh.position.y = 0.27;
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    torso.add(torsoMesh);

    // Undershirt V-neck
    const underMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16 * widthMult, 0.48, 0.28), underMat);
    underMesh.position.set(0, 0.28, 0.02);
    torso.add(underMesh);

    // Lapel / Jacket Stripes
    const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.5, 0.29), stripeMat);
    stripeL.position.set(-0.12 * widthMult, 0.28, 0.02);
    const stripeR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.5, 0.29), stripeMat);
    stripeR.position.set(0.12 * widthMult, 0.28, 0.02);
    torso.add(stripeL, stripeR);

    // Signature Torso Details
    if (charCfg.id === 'bruno' || charCfg.id === 'koa') {
      const necklaceColor = charCfg.id === 'koa' ? '#10b981' : '#92400e';
      const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 6, 14), makePBRMaterial(necklaceColor, { roughness: 0.35 }));
      necklace.rotation.x = Math.PI / 2.3;
      necklace.position.set(0, 0.5, 0.06);
      torso.add(necklace);
    } else if (charCfg.id === 'asher') {
      // Faux-fur collar on polar vest
      const furCollar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 8, 16), makePBRMaterial('#e2e8f0', { roughness: 0.92 }));
      furCollar.rotation.x = Math.PI / 2;
      furCollar.position.set(0, 0.53, 0);
      torso.add(furCollar);
    } else if (ap.cybernetic) {
      // Glowing OMEGA chest emblem + high collar
      const omegaRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.018, 8, 18),
        makePBRMaterial('#ff1e42', { emissive: '#ff1e42', emissiveIntensity: 1.8, metalness: 0.9, roughness: 0.2 })
      );
      omegaRing.position.set(0, 0.38, 0.17);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.14, 12, 1, true), stripeMat);
      collar.position.set(0, 0.56, -0.02);
      torso.add(omegaRing, collar);
    }

    // Head & Neck
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.55;
    torso.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.14, 12), skinMat);
    neck.position.y = 0.06;
    headGroup.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), skinMat);
    cranium.scale.set(0.92, 1.12, 1.0);
    cranium.position.y = 0.23;
    cranium.castShadow = true;
    headGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), skinMat);
    jaw.scale.set(0.82, 0.78, 0.92);
    jaw.position.set(0, 0.165, 0.02);
    jaw.castShadow = true;
    headGroup.add(jaw);

    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 12), skinMat);
    brow.scale.set(0.95, 0.32, 0.45);
    brow.position.set(0, 0.27, 0.095);
    headGroup.add(brow);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 12), skinMat);
    nose.rotation.x = Math.PI * 0.22;
    nose.position.set(0, 0.215, 0.135);
    headGroup.add(nose);

    // Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: ap.cybernetic ? 0xff1e42 : 0x111111 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
    eyeL.position.set(-0.048, 0.245, 0.118);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
    eyeR.position.set(0.048, 0.245, 0.118);
    headGroup.add(eyeL, eyeR);

    if (ap.scar) {
      const scar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.01), makePBRMaterial('#991b1b', { roughness: 0.7 }));
      scar.position.set(0.065, 0.205, 0.12);
      scar.rotation.z = 0.35;
      headGroup.add(scar);
    }

    if (ap.sunglasses) {
      const glassMat = makePBRMaterial('#050508', { roughness: 0.08, metalness: 0.92 });
      const shades = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.048, 0.04), glassMat);
      shades.position.set(0, 0.245, 0.125);
      headGroup.add(shades);
    }

    if (ap.cybernetic) {
      const implantMat = makePBRMaterial('#475569', { texType: 'metal', metalness: 0.88, roughness: 0.25 });
      const impL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.1), implantMat);
      impL.position.set(-0.095, 0.19, 0.04);
      const impR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.1), implantMat);
      impR.position.set(0.095, 0.19, 0.04);
      headGroup.add(impL, impR);
    }

    // Hair / Hat Styles
    if (ap.hairStyle === 'afro') {
      const afro = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 14), hairMat);
      afro.position.set(0, 0.3, -0.02);
      headGroup.add(afro);
    } else if (ap.hairStyle === 'pompadour') {
      const pomp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.26), hairMat);
      pomp.position.set(0, 0.35, 0.04);
      pomp.rotation.x = -0.15;
      headGroup.add(pomp);
    } else if (ap.hairStyle === 'long_beanie') {
      const longHair = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.26, 10), hairMat);
      longHair.position.set(0, 0.16, -0.06);
      headGroup.add(longHair);
      const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.152, 14, 12), makePBRMaterial(ap.beanieColor, { texType: 'fabric' }));
      beanie.position.set(0, 0.3, 0);
      headGroup.add(beanie);
    } else if (ap.hairStyle === 'tied_back') {
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), hairMat);
      hair.position.set(0, 0.26, -0.02);
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), hairMat);
      bun.position.set(0, 0.23, -0.15);
      const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.145, 0.055, 16), makePBRMaterial(ap.beretColor, { texType: 'fabric' }));
      beret.position.set(0.03, 0.37, 0);
      beret.rotation.z = -0.2;
      headGroup.add(hair, bun, beret);
    } else if (ap.hairStyle === 'fedora') {
      const fedoraMat = makePBRMaterial(ap.fedoraColor, { texType: 'metal', metalness: 0.78, roughness: 0.28 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.018, 18), fedoraMat);
      brim.position.set(0, 0.33, 0.02);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.145, 0.11, 16), fedoraMat);
      crown.position.set(0, 0.39, 0.01);
      const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.024, 16), makePBRMaterial('#ff1e42', { emissive: '#ff1e42', emissiveIntensity: 1.4 }));
      trim.position.set(0, 0.35, 0.01);
      headGroup.add(brim, crown, trim);
    } else {
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.142, 12, 10), hairMat);
      hair.scale.set(1.0, 0.72, 1.05);
      hair.position.set(0, 0.31, -0.01);
      headGroup.add(hair);
      if (charCfg.id === 'akira') {
        const headband = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.035, 14), stripeMat);
        headband.position.set(0, 0.29, 0);
        headGroup.add(headband);
      }
    }

    // Articulated Sculpted Arms (LatheGeometry muscles + elbow joint + articulated hand)
    function makeArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.29 * widthMult, 0.47, 0);
      torso.add(shoulder);

      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), ap.cybernetic ? gloveMat : skinMat);
      deltoid.scale.set(1.0, 1.12, 0.95);
      deltoid.castShadow = true;
      shoulder.add(deltoid);

      const upperArm = new THREE.Mesh(sculptLimbGeo(0.072, 0.076, 0.058, 0.27), skinMat);
      upperArm.position.y = -0.14;
      upperArm.castShadow = true;
      shoulder.add(upperArm);

      if (charCfg.id === 'koa' && side === 1) {
        const taMoko = new THREE.Mesh(sculptLimbGeo(0.075, 0.078, 0.068, 0.13), makePBRMaterial('#18181b', { texType: 'tattoo', roughness: 0.55 }));
        taMoko.position.y = -0.08;
        shoulder.add(taMoko);
      }

      const elbow = new THREE.Group();
      elbow.position.y = -0.27;
      shoulder.add(elbow);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), ap.cybernetic ? gloveMat : skinMat);
      elbow.add(elbowJoint);

      const foreArm = new THREE.Mesh(sculptLimbGeo(0.062, 0.056, 0.044, 0.25), ap.cybernetic ? gloveMat : skinMat);
      foreArm.position.y = -0.125;
      foreArm.castShadow = true;
      elbow.add(foreArm);

      // Articulated Hand (Palm + Fingers + Thumb)
      const hand = new THREE.Group();
      hand.position.y = -0.26;
      const handScale = ap.weapon === 'boxing_gloves' || ap.cybernetic ? 1.35 : 1.0;
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.048 * handScale, 14, 12), gloveMat);
      palm.scale.set(0.95, 1.15, 0.72);
      palm.castShadow = true;
      hand.add(palm);

      const fingers = new THREE.Mesh(new THREE.SphereGeometry(0.042 * handScale, 12, 10), gloveMat);
      fingers.scale.set(0.9, 0.85, 0.65);
      fingers.position.set(0, -0.036 * handScale, 0.015 * handScale);
      hand.add(fingers);

      const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.022 * handScale, 10, 8), gloveMat);
      thumb.scale.set(0.7, 1.3, 0.7);
      thumb.position.set(-side * 0.036 * handScale, -0.01, 0.028 * handScale);
      hand.add(thumb);

      elbow.add(hand);

      return { shoulder, elbow, hand };
    }

    const armL = makeArm(-1);
    const armR = makeArm(1);

    // Signature Weapons
    if (ap.weapon === 'eskrima_sticks') {
      const stickMat = makePBRMaterial('#a16207', { texType: 'wood', roughness: 0.55 });
      const stickR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.64, 10), stickMat);
      stickR.rotation.x = Math.PI / 2;
      stickR.position.set(0, -0.26, 0.28);
      armR.elbow.add(stickR);

      const stickL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.64, 10), stickMat);
      stickL.rotation.x = Math.PI / 2;
      stickL.position.set(0, -0.26, 0.28);
      armL.elbow.add(stickL);
    } else if (ap.weapon === 'small_dull_foil') {
      // Claire's small, short, compact steel fencing foil that is completely dull and not sharp
      const steelMat = makePBRMaterial('#cbd5e1', { texType: 'metal', metalness: 0.88, roughness: 0.28 });
      const guard = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), steelMat);
      guard.scale.set(1, 1, 0.45);
      guard.position.set(0, -0.26, 0.08);
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.44, 8), steelMat);
      blade.rotation.x = Math.PI / 2;
      blade.position.set(0, -0.26, 0.3);
      const bluntTip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), steelMat);
      bluntTip.position.set(0, -0.26, 0.52);
      armR.elbow.add(guard, blade, bluntTip);
    } else if (ap.weapon === 'taiaha_staff') {
      const woodMat = makePBRMaterial('#78350f', { texType: 'wood', roughness: 0.6 });
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.55, 10), woodMat);
      staff.rotation.x = Math.PI / 2;
      staff.position.set(0, -0.26, 0.26);
      const feathers = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 10), makePBRMaterial('#dc2626', { roughness: 0.8 }));
      feathers.rotation.x = Math.PI / 2;
      feathers.position.set(0, -0.26, 0.86);
      armR.elbow.add(staff, feathers);
    }

    // Articulated Sculpted Legs (LatheGeometry thigh/calf + knee joint + sculpted boot)
    function makeLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.125 * widthMult, -0.07, 0);
      hips.add(hip);

      const thigh = new THREE.Mesh(sculptLimbGeo(0.102 * widthMult, 0.098 * widthMult, 0.076 * widthMult, 0.43), pantsMat);
      thigh.position.y = -0.215;
      thigh.castShadow = true;
      hip.add(thigh);

      if (charCfg.id === 'ace' && side === 1) {
        const bandana = new THREE.Mesh(sculptLimbGeo(0.105, 0.105, 0.098, 0.08), makePBRMaterial('#dc2626', { texType: 'fabric' }));
        bandana.position.y = -0.18;
        hip.add(bandana);
      }

      const knee = new THREE.Group();
      knee.position.y = -0.43;
      hip.add(knee);

      const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.074 * widthMult, 14, 12), pantsMat);
      knee.add(kneeJoint);

      const shin = new THREE.Mesh(sculptLimbGeo(0.076 * widthMult, 0.082 * widthMult, 0.056 * widthMult, 0.41), pantsMat);
      shin.position.y = -0.205;
      shin.castShadow = true;
      knee.add(shin);

      const bootMat = makePBRMaterial(ap.shoeColor, { texType: 'leather', roughness: 0.42 });
      const foot = new THREE.Group();
      foot.position.set(0, -0.42, 0.04);
      const heel = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), bootMat);
      heel.scale.set(0.95, 0.72, 1.35);
      heel.castShadow = true;
      const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), bootMat);
      toeCap.scale.set(1.0, 0.58, 1.25);
      toeCap.position.set(0, -0.012, 0.09);
      toeCap.castShadow = true;
      foot.add(heel, toeCap);
      knee.add(foot);

      return { hip, knee };
    }

    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    root.scale.setScalar(scaleMult);
    if (!skipGroupAdd && fightersGroup) {
      fightersGroup.add(root);
    }

    return {
      root, hips, torso, headGroup,
      armL, armR, legL, legR,
      auraRing, auraMat
    };
  }

  // --- Refined 3D Stage Builder ---
  function loadStage(stageCfg) {
    currentStageCfg = stageCfg;
    while (stageGroup.children.length > 0) {
      stageGroup.remove(stageGroup.children[0]);
    }
    stagePointLights.forEach(l => scene.remove(l));
    stagePointLights = [];

    if (particleSystem) {
      fxGroup.remove(particleSystem);
      particleSystem = null;
      particleData = [];
    }

    scene.background = new THREE.Color(stageCfg.skyColor);
    scene.fog = new THREE.FogExp2(stageCfg.fogColor, 0.02);
    hemiLight.color.set(stageCfg.ambientColor);
    keyLight.color.set(stageCfg.sunColor);
    rimLightLeft.color.set(stageCfg.rimColor);
    rimLightRight.color.set(stageCfg.sunColor);

    // Arena Floor
    const floorMat = makePBRMaterial(stageCfg.floorColor, {
      texType: stageCfg.floorType === 'cyber_glass' ? 'metal' :
               stageCfg.floorType === 'sand' ? 'sand' :
               stageCfg.floorType === 'hardwood' || stageCfg.floorType === 'tatami' ? 'wood' : 'fabric',
      roughness: stageCfg.floorType === 'cyber_glass' ? 0.16 : stageCfg.floorType === 'hardwood' ? 0.35 : 0.78,
      metalness: stageCfg.floorType === 'cyber_glass' ? 0.88 : 0.06
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.6, 14), floorMat);
    floor.position.y = -0.3;
    floor.receiveShadow = true;
    stageGroup.add(floor);

    // Subtle arena boundary marker strip
    const edgeStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(11.6, 0.08),
      new THREE.MeshBasicMaterial({ color: stageCfg.rimColor, transparent: true, opacity: 0.35 })
    );
    edgeStrip.rotation.x = -Math.PI / 2;
    edgeStrip.position.set(0, 0.01, 1.2);
    stageGroup.add(edgeStrip);

    const propMatDark = makePBRMaterial('#1e293b', { texType: 'metal', metalness: 0.5, roughness: 0.4 });
    const woodMat = makePBRMaterial('#5c3a21', { texType: 'wood', roughness: 0.68 });

    if (stageCfg.id === 'stage_akira') {
      // Tatami mat ring, wooden pillars, striking post, master cushion & black belt, hanging scroll, sakura trees
      const tatami = new THREE.Mesh(new THREE.BoxGeometry(12, 0.04, 5), makePBRMaterial('#b89b6a', { texType: 'wood', roughness: 0.8 }));
      tatami.position.set(0, 0.02, 0);
      tatami.receiveShadow = true;
      stageGroup.add(tatami);

      for (let x of [-5.2, 5.2]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 5.2, 12), woodMat);
        pillar.position.set(x, 2.6, -3.6);
        pillar.castShadow = true;
        stageGroup.add(pillar);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(12, 0.35, 0.4), woodMat);
      beam.position.set(0, 5.1, -3.6);
      stageGroup.add(beam);

      const strikingPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.8, 10), woodMat);
      strikingPost.position.set(-4.2, 0.9, -2.5);
      stageGroup.add(strikingPost);

      const scroll = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 0.06), makePBRMaterial('#f5f0e1', { texType: 'fabric' }));
      scroll.position.set(0, 2.8, -3.7);
      stageGroup.add(scroll);

      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.95), makePBRMaterial('#991b1b', { texType: 'fabric' }));
      cushion.position.set(0, 0.09, -2.7);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 14), makePBRMaterial('#111827', { texType: 'fabric' }));
      belt.rotation.x = Math.PI / 2;
      belt.position.set(0.15, 0.18, -2.6);
      stageGroup.add(cushion, belt);

      // Sakura canopy
      for (let x of [-6.5, 6.5]) {
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 10), makePBRMaterial('#f9a8d4', { roughness: 0.9 }));
        canopy.position.set(x, 4.2, -5.2);
        stageGroup.add(canopy);
      }
    } else if (stageCfg.id === 'stage_ace') {
      // 1957 Red-and-White Convertible + Starlight Chrome Diner + Neon Lights
      const carBody = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.72, 1.6), makePBRMaterial('#dc2626', { texType: 'metal', metalness: 0.75, roughness: 0.22 }));
      carBody.position.set(-3.4, 0.55, -3.3);
      carBody.castShadow = true;
      const carTrim = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.18, 1.64), makePBRMaterial('#f8fafc', { texType: 'metal', metalness: 0.8, roughness: 0.2 }));
      carTrim.position.set(-3.4, 0.65, -3.3);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 1.4), makePBRMaterial('#dc2626', { texType: 'metal', metalness: 0.75 }));
      hood.position.set(-2.2, 1.15, -3.3);
      hood.rotation.z = 0.45;
      stageGroup.add(carBody, carTrim, hood);

      for (let wx of [-4.5, -2.3]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), makePBRMaterial('#111827', { roughness: 0.8 }));
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.32, -2.5);
        stageGroup.add(wheel);
      }

      const diner = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.8, 1.2), makePBRMaterial('#334155', { texType: 'metal', metalness: 0.6 }));
      diner.position.set(3.2, 1.9, -4.6);
      const neonSign = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.75, 0.2), makePBRMaterial('#f43f5e', { emissive: '#f43f5e', emissiveIntensity: 1.6 }));
      neonSign.position.set(3.2, 3.3, -3.9);
      stageGroup.add(diner, neonSign);

      const neonLight = new THREE.PointLight(0xf43f5e, 2.2, 12);
      neonLight.position.set(3.2, 3.2, -3.0);
      scene.add(neonLight);
      stagePointLights.push(neonLight);
    } else if (stageCfg.id === 'stage_bruno') {
      // Sugarloaf Mountain + Circular Roda + Yellow/Green Carnival Banners
      const mountain = new THREE.Mesh(new THREE.ConeGeometry(5, 7, 16), makePBRMaterial('#3f6212', { roughness: 0.9 }));
      mountain.position.set(0, 3.0, -15);
      stageGroup.add(mountain);

      const rodaRing = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.55, 32), makePBRMaterial('#eab308', { roughness: 0.6 }));
      rodaRing.rotation.x = -Math.PI / 2;
      rodaRing.position.y = 0.015;
      stageGroup.add(rodaRing);

      for (let x = -5.5; x <= 5.5; x += 1.8) {
        const banner = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 3), makePBRMaterial(Math.abs(Math.round(x)) % 2 === 0 ? '#eab308' : '#16a34a', { texType: 'fabric' }));
        banner.rotation.x = Math.PI;
        banner.position.set(x, 3.8, -3.5);
        stageGroup.add(banner);
      }
    } else if (stageCfg.id === 'stage_claire') {
      // Glowing Eiffel Tower + Arched Window Frames + Holographic Table + Investigation Board
      const tower = new THREE.Mesh(new THREE.ConeGeometry(1.4, 9.5, 4), makePBRMaterial('#fbbf24', { emissive: '#f59e0b', emissiveIntensity: 0.85 }));
      tower.position.set(4.2, 4.5, -13);
      stageGroup.add(tower);

      const board = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.3, 0.12), makePBRMaterial('#0f172a', { emissive: '#1e3a8a', emissiveIntensity: 0.45 }));
      board.position.set(-2.0, 2.2, -3.9);
      const holoTable = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.85, 1.1), makePBRMaterial('#0284c7', { emissive: '#38bdf8', emissiveIntensity: 0.9, metalness: 0.7 }));
      holoTable.position.set(2.4, 0.42, -3.2);
      stageGroup.add(board, holoTable);

      const holoLight = new THREE.PointLight(0x38bdf8, 1.8, 10);
      holoLight.position.set(2.4, 1.4, -3.0);
      scene.add(holoLight);
      stagePointLights.push(holoLight);
    } else if (stageCfg.id === 'stage_ousmane') {
      // Circular sand ring + woven fences + ancient baobab trees
      const sandRing = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.8, 0.12, 32), makePBRMaterial('#eab308', { texType: 'sand', roughness: 0.9 }));
      sandRing.position.y = 0.02;
      sandRing.receiveShadow = true;
      stageGroup.add(sandRing);

      for (let x = -6; x <= 6; x += 1.6) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.35, 8), woodMat);
        post.position.set(x, 0.67, -3.8);
        stageGroup.add(post);
      }
      const baobabTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 5.2, 12), woodMat);
      baobabTrunk.position.set(5.8, 2.6, -6.8);
      const baobabTop = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 10), makePBRMaterial('#365314', { roughness: 0.9 }));
      baobabTop.scale.set(1.4, 0.5, 1.2);
      baobabTop.position.set(5.8, 5.2, -6.8);
      stageGroup.add(baobabTrunk, baobabTop);
    } else if (stageCfg.id === 'stage_koa') {
      // Carved Pouwhenua Statues + Roaring Fire Braziers + Magma Fissure
      for (let x of [-4.2, 4.2]) {
        const statue = new THREE.Mesh(new THREE.BoxGeometry(0.75, 3.8, 0.6), woodMat);
        statue.position.set(x, 1.9, -3.6);
        statue.castShadow = true;
        const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.62), makePBRMaterial('#f97316', { emissive: '#ea580c', emissiveIntensity: 1.4 }));
        eyes.position.set(x, 3.0, -3.6);
        stageGroup.add(statue, eyes);

        const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.25, 0.8, 10), propMatDark);
        brazier.position.set(x * 0.72, 0.4, -2.8);
        stageGroup.add(brazier);

        const fireLight = new THREE.PointLight(0xf97316, 2.4, 11);
        fireLight.position.set(x * 0.72, 1.2, -2.8);
        scene.add(fireLight);
        stagePointLights.push(fireLight);
      }
      const magma = new THREE.Mesh(new THREE.PlaneGeometry(15, 0.7), makePBRMaterial('#f97316', { emissive: '#ea580c', emissiveIntensity: 1.7 }));
      magma.rotation.x = -Math.PI / 2;
      magma.position.set(0, 0.015, -2.4);
      stageGroup.add(magma);
    } else if (stageCfg.id === 'stage_asher') {
      // Rooftop Boxing Ring Posts + Frosted Heavy Bag + Manhattan Skyline
      for (let x of [-5.2, 5.2]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.1, 10), makePBRMaterial('#38bdf8', { texType: 'metal', metalness: 0.7 }));
        post.position.set(x, 1.05, -2.8);
        stageGroup.add(post);
      }
      for (let ry of [0.7, 1.15, 1.6]) {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 10.4, 8), makePBRMaterial('#dc2626', { texType: 'fabric' }));
        rope.rotation.z = Math.PI / 2;
        rope.position.set(0, ry, -2.8);
        stageGroup.add(rope);
      }
      const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.45, 14), makePBRMaterial('#1e3a8a', { texType: 'fabric' }));
      bag.position.set(-4.0, 2.0, -3.3);
      stageGroup.add(bag);
      for (let x = -8; x <= 8; x += 2.1) {
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.5 + Math.abs(x % 3) * 2.2, 1.5), propMatDark);
        bldg.position.set(x, 2.2, -13);
        stageGroup.add(bldg);
      }
    } else if (stageCfg.id === 'stage_omega') {
      // Roaring Red Plasma Reactor + Surgical Pods + Cybernetic Grid
      const reactor = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 5.4, 20), makePBRMaterial('#ff1e42', { emissive: '#dc2626', emissiveIntensity: 1.8 }));
      reactor.position.set(0, 2.7, -5.6);
      stageGroup.add(reactor);

      const reactorLight = new THREE.PointLight(0xff1e42, 3.0, 16);
      reactorLight.position.set(0, 2.5, -3.5);
      scene.add(reactorLight);
      stagePointLights.push(reactorLight);

      for (let x of [-4.6, 4.6]) {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 3.0, 14), makePBRMaterial('#7f1d1d', { emissive: '#ef4444', emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.18 }));
        pod.position.set(x, 1.5, -3.6);
        stageGroup.add(pod);
      }
    }

    // Dynamic Stage Particles
    const count = 180;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    particleData = [];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = Math.random() * 6 + 0.2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
      particleData.push({
        vx: (Math.random() - 0.5) * 0.025,
        vy: stageCfg.particleType === 'embers' ? 0.02 + Math.random() * 0.025 : -(0.015 + Math.random() * 0.032),
        vz: (Math.random() - 0.5) * 0.012
      });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({ color: stageCfg.particleColor, size: 0.11, transparent: true, opacity: 0.85 });
    particleSystem = new THREE.Points(geo, pMat);
    fxGroup.add(particleSystem);
  }

  const gltfCache = {};

  function attachBlenderGLB(charCfg, meshObj) {
    if (typeof THREE.GLTFLoader === 'undefined' || !charCfg || !meshObj) return;
    const url = `assets/models/${charCfg.id}.glb`;

    function applyScene(gltfScene) {
      const clone = gltfScene.clone(true);
      clone.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const findNode = (n) => clone.getObjectByName(n);
      const hips = findNode('hips');
      const torso = findNode('torso');
      const headGroup = findNode('headGroup');
      const armL_sh = findNode('armL_shoulder');
      const armL_el = findNode('armL_elbow');
      const armR_sh = findNode('armR_shoulder');
      const armR_el = findNode('armR_elbow');
      const legL_h = findNode('legL_hip');
      const legL_k = findNode('legL_knee');
      const legR_h = findNode('legR_hip');
      const legR_k = findNode('legR_knee');

      if (hips && torso && armL_sh && armR_sh && legL_h && legR_h) {
        if (meshObj.hips && meshObj.hips.parent === meshObj.root) {
          meshObj.root.remove(meshObj.hips);
        }
        meshObj.root.add(clone);
        meshObj.hips = hips;
        meshObj.torso = torso;
        meshObj.headGroup = headGroup || meshObj.headGroup;
        meshObj.armL = { shoulder: armL_sh, elbow: armL_el || armL_sh, hand: armL_el || armL_sh };
        meshObj.armR = { shoulder: armR_sh, elbow: armR_el || armR_sh, hand: armR_el || armR_sh };
        meshObj.legL = { hip: legL_h, knee: legL_k || legL_h };
        meshObj.legR = { hip: legR_h, knee: legR_k || legR_h };
      }
    }

    if (gltfCache[charCfg.id]) {
      applyScene(gltfCache[charCfg.id]);
      return;
    }

    const loader = new THREE.GLTFLoader();
    const b64 = window.SOTS.GLB_DATA && window.SOTS.GLB_DATA[charCfg.id];
    if (b64) {
      try {
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        loader.parse(bytes.buffer, '', (gltf) => {
          gltfCache[charCfg.id] = gltf.scene;
          applyScene(gltf.scene);
        });
        return;
      } catch (e) {}
    }

    loader.load(
      url,
      (gltf) => {
        gltfCache[charCfg.id] = gltf.scene;
        applyScene(gltf.scene);
      },
      undefined,
      () => {}
    );
  }

  function setFighters(p1Cfg, p2Cfg) {
    if (fighterMeshes.p1) fightersGroup.remove(fighterMeshes.p1.root);
    if (fighterMeshes.p2) fightersGroup.remove(fighterMeshes.p2.root);
    fighterMeshes.p1 = buildFighterMesh(p1Cfg);
    fighterMeshes.p2 = buildFighterMesh(p2Cfg);
    attachBlenderGLB(p1Cfg, fighterMeshes.p1);
    attachBlenderGLB(p2Cfg, fighterMeshes.p2);
  }

  function spawnImpact(x, y, colorHex, scale) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex), transparent: true, opacity: 0.95 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(scale || 0.35, 12, 12), mat);
    mesh.position.set(x, y, 0.2);
    fxGroup.add(mesh);
    impactFlashes.push({ mesh, life: 12, maxLife: 12 });
  }

  function triggerShake(amount) {
    cameraShake = Math.max(cameraShake, amount);
  }

  function triggerCinematic(x, y, zoom, frames) {
    cinematicTarget = { x, y, zoom, timer: frames };
  }

  function triggerOverdriveBlackout(frames) {
    overdriveBlackout = frames;
  }

  function updateFighterPose(meshObj, f, tick) {
    if (!meshObj) return;
    meshObj.root.position.set(f.x, f.y, 0);
    meshObj.root.rotation.y = f.facing === 1 ? Math.PI / 2 : -Math.PI / 2;

    if (f.hp > 0 && f.hp < 250) {
      meshObj.auraMat.opacity = 0.45 + Math.sin(tick * 0.25) * 0.25;
      meshObj.auraRing.scale.setScalar(1 + Math.sin(tick * 0.2) * 0.12);
    } else {
      meshObj.auraMat.opacity = 0;
    }

    // Natural martial-arts fighting stance (front fist at chest height, rear fist chambered at ribs)
    meshObj.hips.position.y = 0.90;
    meshObj.hips.rotation.set(0, 0, 0);
    meshObj.torso.rotation.set(0.10, 0.32, 0);
    meshObj.armL.shoulder.rotation.set(-0.48, 0.18, -0.14);
    meshObj.armL.elbow.rotation.set(-1.05, 0, 0.22);
    meshObj.armR.shoulder.rotation.set(0.38, -0.15, 0.16);
    meshObj.armR.elbow.rotation.set(-1.55, 0, -0.18);
    meshObj.legL.hip.rotation.set(-0.34, 0, -0.14);
    meshObj.legL.knee.rotation.set(0.44, 0, 0);
    meshObj.legR.hip.rotation.set(0.28, 0, 0.14);
    meshObj.legR.knee.rotation.set(0.22, 0, 0);

    if (f.state === 'ko') {
      meshObj.hips.position.y = 0.22;
      meshObj.hips.rotation.x = -Math.PI / 2;
      meshObj.armL.shoulder.rotation.x = -0.3;
      meshObj.armR.shoulder.rotation.x = -0.2;
      return;
    }

    if (f.state === 'victory') {
      const bounce = Math.abs(Math.sin(tick * 0.12)) * 0.06;
      meshObj.hips.position.y = 0.96 + bounce;
      meshObj.armR.shoulder.rotation.set(-2.6, 0, -0.25);
      meshObj.armR.elbow.rotation.set(-0.2, 0, 0);
      return;
    }

    if (f.state === 'crouch') {
      meshObj.hips.position.y = 0.62;
      meshObj.torso.rotation.x = 0.25;
      meshObj.legL.hip.rotation.x = -1.1;
      meshObj.legL.knee.rotation.x = 1.6;
      meshObj.legR.hip.rotation.x = -1.1;
      meshObj.legR.knee.rotation.x = 1.6;
    } else if (f.state === 'block') {
      meshObj.torso.rotation.x = -0.1;
      meshObj.armL.shoulder.rotation.set(-1.2, 0.3, 0);
      meshObj.armL.elbow.rotation.set(-1.4, 0, 0);
      meshObj.armR.shoulder.rotation.set(-1.2, -0.3, 0);
      meshObj.armR.elbow.rotation.set(-1.4, 0, 0);
    } else if (f.state === 'walk') {
      const s = Math.sin(tick * 0.25);
      meshObj.legL.hip.rotation.x = s * 0.55;
      meshObj.legR.hip.rotation.x = -s * 0.55;
      meshObj.armL.shoulder.rotation.x = -0.5 - s * 0.35;
      meshObj.armR.shoulder.rotation.x = -0.5 + s * 0.35;
    } else if (f.state === 'hitstun' || f.state === 'juggle') {
      meshObj.torso.rotation.x = -0.45;
      meshObj.armL.shoulder.rotation.x = 0.3;
      meshObj.armR.shoulder.rotation.x = 0.3;
    } else if (f.state === 'attack' || f.state === 'beatdown') {
      const p = f.stateTimer;
      meshObj.torso.rotation.x = 0.25;
      if (f.currentMoveKey === 'heavy' || f.state === 'beatdown') {
        meshObj.armR.shoulder.rotation.set(-1.6, 0, -0.1);
        meshObj.armR.elbow.rotation.set(-0.1, 0, 0);
        meshObj.legR.hip.rotation.set(-1.2 + Math.sin(p * 0.5) * 0.4, 0, 0);
      } else if (f.currentMoveKey === 'medium') {
        meshObj.legR.hip.rotation.set(-1.35, 0, 0);
        meshObj.legR.knee.rotation.set(0.1, 0, 0);
      } else {
        meshObj.armL.shoulder.rotation.set(-1.55, 0, 0);
        meshObj.armL.elbow.rotation.set(-0.05, 0, 0);
      }
    } else {
      const b = Math.sin(tick * 0.08) * 0.03;
      meshObj.hips.position.y = 0.96 + b;
      meshObj.armL.shoulder.rotation.x = -0.65 + b;
      meshObj.armR.shoulder.rotation.x = -0.85 - b;
    }
  }

  function renderFrame(p1, p2, tick) {
    if (!renderer || !scene || !camera) return;

    updateFighterPose(fighterMeshes.p1, p1, tick);
    updateFighterPose(fighterMeshes.p2, p2, tick);

    if (particleSystem) {
      const posAttr = particleSystem.geometry.attributes.position;
      for (let i = 0; i < particleData.length; i++) {
        let x = posAttr.getX(i) + particleData[i].vx;
        let y = posAttr.getY(i) + particleData[i].vy;
        let z = posAttr.getZ(i) + particleData[i].vz;
        if (y < 0.05) y = 6.0;
        if (y > 6.2) y = 0.1;
        if (x > 9) x = -9;
        if (x < -9) x = 9;
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
    }

    for (let i = impactFlashes.length - 1; i >= 0; i--) {
      const f = impactFlashes[i];
      f.life--;
      const t = 1 - f.life / f.maxLife;
      f.mesh.scale.setScalar(1 + t * 2.2);
      f.mesh.material.opacity = Math.max(0, 1 - t);
      if (f.life <= 0) {
        fxGroup.remove(f.mesh);
        impactFlashes.splice(i, 1);
      }
    }

    if (overdriveBlackout > 0) {
      overdriveBlackout--;
      hemiLight.intensity = 0.12;
      keyLight.intensity = 0.35;
      scene.background.setHex(0x020205);
    } else if (currentStageCfg) {
      hemiLight.intensity = 0.68;
      keyLight.intensity = 1.5;
      scene.background.set(currentStageCfg.skyColor);
    }

    const midX = (p1.x + p2.x) * 0.5;
    const dist = Math.abs(p1.x - p2.x);
    let targetX = midX;
    let targetY = 2.25;
    let targetZ = Math.max(6.8, Math.min(11.0, 5.2 + dist * 0.72));

    if (cinematicTarget && cinematicTarget.timer > 0) {
      cinematicTarget.timer--;
      targetX = cinematicTarget.x;
      targetY = cinematicTarget.y;
      targetZ = cinematicTarget.zoom;
    }

    const shakeX = cameraShake > 0 ? (Math.random() - 0.5) * cameraShake : 0;
    const shakeY = cameraShake > 0 ? (Math.random() - 0.5) * cameraShake : 0;
    cameraShake *= 0.85;
    if (cameraShake < 0.005) cameraShake = 0;

    camera.position.x += (targetX - camera.position.x) * 0.14 + shakeX;
    camera.position.y += (targetY - camera.position.y) * 0.14 + shakeY;
    camera.position.z += (targetZ - camera.position.z) * 0.14;
    camera.lookAt(midX, 1.35, 0);

    renderer.render(scene, camera);
  }

  // Captures real 3D WebGL snapshots of each actual 3D stage for the Map Select buttons
  function captureAllStagePreviews(stages) {
    const previews = {};
    if (typeof THREE === 'undefined') return previews;

    const prevRenderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    prevRenderer.setSize(320, 140);
    prevRenderer.shadowMap.enabled = true;
    prevRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    prevRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    prevRenderer.toneMappingExposure = 1.18;

    const prevScene = new THREE.Scene();
    const prevCam = new THREE.PerspectiveCamera(42, 320 / 140, 0.1, 140);
    prevCam.position.set(0, 2.35, 8.8);
    prevCam.lookAt(0, 1.4, 0);

    // Temporarily bind module scene/groups so loadStage() builds the exact 3D map
    const savedScene = scene;
    const savedHemi = hemiLight;
    const savedKey = keyLight;
    const savedRimL = rimLightLeft;
    const savedRimR = rimLightRight;
    const savedStageGroup = stageGroup;
    const savedFxGroup = fxGroup;

    scene = prevScene;
    hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.72);
    prevScene.add(hemiLight);
    keyLight = new THREE.DirectionalLight(0xfff1e0, 1.5);
    keyLight.position.set(4.5, 9.5, 6.5);
    prevScene.add(keyLight);
    rimLightLeft = new THREE.SpotLight(0x38bdf8, 2.1, 24, Math.PI / 4, 0.45);
    rimLightLeft.position.set(-7.5, 4.8, -4.5);
    prevScene.add(rimLightLeft);
    rimLightRight = new THREE.SpotLight(0xf43f5e, 2.1, 24, Math.PI / 4, 0.45);
    rimLightRight.position.set(7.5, 4.8, -4.5);
    prevScene.add(rimLightRight);

    stageGroup = new THREE.Group();
    fxGroup = new THREE.Group();
    prevScene.add(stageGroup);
    prevScene.add(fxGroup);

    stages.forEach(st => {
      loadStage(st);
      prevRenderer.render(prevScene, prevCam);
      previews[st.id] = prevRenderer.domElement.toDataURL('image/png');
    });

    // Clean up preview renderer & texture cache so main battle WebGL context gets fresh textures
    stagePointLights.forEach(l => prevScene.remove(l));
    stagePointLights = [];
    for (const k in texCache) {
      if (texCache[k] && texCache[k].dispose) texCache[k].dispose();
      delete texCache[k];
    }
    prevRenderer.dispose();

    scene = savedScene;
    hemiLight = savedHemi;
    keyLight = savedKey;
    rimLightLeft = savedRimL;
    rimLightRight = savedRimR;
    stageGroup = savedStageGroup;
    fxGroup = savedFxGroup;

    return previews;
  }

  // --- Live 3D Character Preview for Character Select ---
  let previewRenderer = null;
  let previewRaf = null;

  function createCharacterPreview(canvasEl, charCfg) {
    if (!canvasEl || !charCfg) return;
    if (previewRaf) cancelAnimationFrame(previewRaf);
    if (previewRenderer) {
      previewRenderer.dispose();
      previewRenderer = null;
    }

    const w = canvasEl.clientWidth || 240;
    const h = canvasEl.clientHeight || 260;
    const pScene = new THREE.Scene();
    pScene.background = new THREE.Color(0x0b0f19);

    const pCam = new THREE.PerspectiveCamera(36, w / h, 0.1, 30);
    pCam.position.set(0, 1.35, 3.6);
    pCam.lookAt(0, 1.15, 0);

    previewRenderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
    previewRenderer.setSize(w, h, false);
    previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    previewRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    previewRenderer.toneMappingExposure = 1.25;

    pScene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85));
    const kLight = new THREE.DirectionalLight(0xfff1e0, 1.7);
    kLight.position.set(2.5, 4.5, 3.5);
    pScene.add(kLight);
    const rLight = new THREE.SpotLight(new THREE.Color(charCfg.accentColor), 2.4, 14, Math.PI / 3, 0.5);
    rLight.position.set(-2.5, 2.8, -2.2);
    pScene.add(rLight);

    const mesh = buildFighterMesh(charCfg, true);
    pScene.add(mesh.root);
    attachBlenderGLB(charCfg, mesh);

    let angle = 0.25;
    function animPreview() {
      angle += 0.012;
      mesh.root.rotation.y = angle;
      previewRenderer.render(pScene, pCam);
      previewRaf = requestAnimationFrame(animPreview);
    }
    animPreview();
  }

  // --- Tekken 8-Style Dual 3D Character Select Scene ---
  let dualRenderer = null;
  let dualRaf = null;

  function stopDualCharacterSelectScene() {
    if (dualRaf) {
      cancelAnimationFrame(dualRaf);
      dualRaf = null;
    }
    if (dualRenderer) {
      dualRenderer.dispose();
      dualRenderer = null;
    }
  }

  function createDualCharacterSelectScene(canvasEl, p1Cfg, p2Cfg) {
    if (!canvasEl || !p1Cfg || !p2Cfg) return;
    stopDualCharacterSelectScene();

    const w = canvasEl.clientWidth || window.innerWidth;
    const h = canvasEl.clientHeight || window.innerHeight;
    const dScene = new THREE.Scene();

    const dCam = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    dCam.position.set(0, 1.38, 4.45);
    dCam.lookAt(0, 1.18, 0);

    dualRenderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
    dualRenderer.setSize(w, h, false);
    dualRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    dualRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    dualRenderer.toneMappingExposure = 1.25;

    dScene.add(new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.85));
    const keyL = new THREE.DirectionalLight(0xfff1e0, 1.85);
    keyL.position.set(0, 5, 4);
    dScene.add(keyL);

    const rimLeft = new THREE.SpotLight(0x38bdf8, 3.2, 16, Math.PI / 3, 0.45);
    rimLeft.position.set(-4.0, 2.8, -2.5);
    dScene.add(rimLeft);

    const rimRight = new THREE.SpotLight(0xef4444, 3.2, 16, Math.PI / 3, 0.45);
    rimRight.position.set(4.0, 2.8, -2.5);
    dScene.add(rimRight);

    const m1 = buildFighterMesh(p1Cfg, true);
    m1.root.position.set(-1.38, -0.05, 0.25);
    m1.root.rotation.y = 0.42;
    m1.root.scale.multiplyScalar(1.06);
    dScene.add(m1.root);
    attachBlenderGLB(p1Cfg, m1);

    const m2 = buildFighterMesh(p2Cfg, true);
    m2.root.position.set(1.38, -0.05, 0.25);
    m2.root.rotation.y = -0.42;
    m2.root.scale.multiplyScalar(1.06);
    dScene.add(m2.root);
    attachBlenderGLB(p2Cfg, m2);

    function applySignatureStance(m, cfg, mirror, breath) {
      const s = mirror ? -1 : 1;
      const id = cfg.id;
      if (m.hips) m.hips.position.y = 0.90 + breath;

      if (id === 'claire') {
        // Fencing en garde: side-on, foil arm extended forward, rear arm poised
        if (m.torso) m.torso.rotation.set(0.06, s * 0.55, 0);
        if (m.armR?.shoulder) m.armR.shoulder.rotation.set(-0.95, 0, s * -0.12);
        if (m.armR?.elbow) m.armR.elbow.rotation.set(-0.45, 0, 0);
        if (m.armL?.shoulder) m.armL.shoulder.rotation.set(0.35, 0, s * -0.35);
        if (m.armL?.elbow) m.armL.elbow.rotation.set(-1.25, 0, 0);
        if (m.legL?.hip) m.legL.hip.rotation.set(-0.38, 0, s * -0.16);
        if (m.legL?.knee) m.legL.knee.rotation.set(0.50, 0, 0);
        if (m.legR?.hip) m.legR.hip.rotation.set(0.30, 0, s * 0.16);
        if (m.legR?.knee) m.legR.knee.rotation.set(0.24, 0, 0);
      } else if (id === 'asher') {
        // Tight boxer peek-a-boo stance: fists tucked at cheek/chin level, elbows in
        if (m.torso) m.torso.rotation.set(0.14, s * 0.25, 0);
        if (m.armL?.shoulder) m.armL.shoulder.rotation.set(-0.62, s * 0.28, s * -0.08);
        if (m.armL?.elbow) m.armL.elbow.rotation.set(-1.45, 0, s * 0.25);
        if (m.armR?.shoulder) m.armR.shoulder.rotation.set(-0.50, s * -0.25, s * 0.08);
        if (m.armR?.elbow) m.armR.elbow.rotation.set(-1.55, 0, s * -0.25);
        if (m.legL?.hip) m.legL.hip.rotation.set(-0.30, 0, s * -0.14);
        if (m.legL?.knee) m.legL.knee.rotation.set(0.42, 0, 0);
        if (m.legR?.hip) m.legR.hip.rotation.set(0.26, 0, s * 0.14);
        if (m.legR?.knee) m.legR.knee.rotation.set(0.26, 0, 0);
      } else if (id === 'omega') {
        // Intimidating Syndicate Boss: upright, arms folded/low-power stance
        if (m.hips) m.hips.position.y = 0.95 + breath * 0.6;
        if (m.torso) m.torso.rotation.set(-0.04, s * 0.15, 0);
        if (m.armL?.shoulder) m.armL.shoulder.rotation.set(-0.22, s * 0.35, s * -0.15);
        if (m.armL?.elbow) m.armL.elbow.rotation.set(-1.25, 0, s * 0.55);
        if (m.armR?.shoulder) m.armR.shoulder.rotation.set(-0.22, s * -0.35, s * 0.15);
        if (m.armR?.elbow) m.armR.elbow.rotation.set(-1.25, 0, s * -0.55);
        if (m.legL?.hip) m.legL.hip.rotation.set(-0.12, 0, s * -0.14);
        if (m.legL?.knee) m.legL.knee.rotation.set(0.16, 0, 0);
        if (m.legR?.hip) m.legR.hip.rotation.set(0.12, 0, s * 0.14);
        if (m.legR?.knee) m.legR.knee.rotation.set(0.16, 0, 0);
      } else if (id === 'bruno') {
        // Low Capoeira ginga stance
        if (m.hips) m.hips.position.y = 0.84 + breath * 1.4;
        if (m.torso) m.torso.rotation.set(0.18, s * 0.35, 0);
        if (m.armL?.shoulder) m.armL.shoulder.rotation.set(-0.55, s * 0.2, s * -0.25);
        if (m.armL?.elbow) m.armL.elbow.rotation.set(-1.1, 0, s * 0.3);
        if (m.armR?.shoulder) m.armR.shoulder.rotation.set(0.45, 0, s * 0.32);
        if (m.armR?.elbow) m.armR.elbow.rotation.set(-0.9, 0, 0);
        if (m.legL?.hip) m.legL.hip.rotation.set(-0.45, 0, s * -0.20);
        if (m.legL?.knee) m.legL.knee.rotation.set(0.60, 0, 0);
        if (m.legR?.hip) m.legR.hip.rotation.set(0.36, 0, s * 0.20);
        if (m.legR?.knee) m.legR.knee.rotation.set(0.32, 0, 0);
      } else {
        // Classic Martial Arts Stance (Akira, Ace, Ousmane, Koa): lead hand forward, rear fist chambered at hip
        if (m.torso) m.torso.rotation.set(0.10, s * 0.34, 0);
        if (m.armL?.shoulder) m.armL.shoulder.rotation.set(-0.48, s * 0.18, s * -0.14);
        if (m.armL?.elbow) m.armL.elbow.rotation.set(-1.05, 0, s * 0.22);
        if (m.armR?.shoulder) m.armR.shoulder.rotation.set(0.38, s * -0.15, s * 0.16);
        if (m.armR?.elbow) m.armR.elbow.rotation.set(-1.55, 0, s * -0.18);
        if (m.legL?.hip) m.legL.hip.rotation.set(-0.34, 0, s * -0.16);
        if (m.legL?.knee) m.legL.knee.rotation.set(0.44, 0, 0);
        if (m.legR?.hip) m.legR.hip.rotation.set(0.28, 0, s * 0.16);
        if (m.legR?.knee) m.legR.knee.rotation.set(0.22, 0, 0);
      }
    }

    let t = 0;
    function animDual() {
      t += 0.035;
      const b1 = Math.sin(t) * 0.015;
      const b2 = Math.sin(t + 1.4) * 0.015;
      applySignatureStance(m1, p1Cfg, false, b1);
      applySignatureStance(m2, p2Cfg, true, b2);
      dualRenderer.render(dScene, dCam);
      dualRaf = requestAnimationFrame(animDual);
    }
    animDual();
  }

  // --- 3D Fighter Portrait Thumbnails for Roster Grid ---
  function captureAllFighterPortraits(roster, onReady) {
    const portraits = {};
    const pRenderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    pRenderer.setSize(180, 120);
    pRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    pRenderer.toneMappingExposure = 1.25;

    const pCam = new THREE.PerspectiveCamera(26, 180 / 120, 0.1, 20);

    function aimFaceCam(c) {
      const s = c.appearance?.build === 'heavy' ? 1.1 : c.appearance?.build === 'slim' ? 0.95 : 1.02;
      const headY = 1.76 * s;
      pCam.position.set(0.12, headY + 0.02, 0.72 * s);
      pCam.lookAt(0, headY, 0);
    }

    let pending = roster.length;
    function finishOne() {
      pending--;
      if (pending <= 0) {
        pRenderer.dispose();
        if (onReady) onReady(portraits);
      }
    }

    roster.forEach((c) => {
      const pScene = new THREE.Scene();
      pScene.background = new THREE.Color(0x0b1120);
      pScene.add(new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.95));
      const keyL = new THREE.DirectionalLight(0xfff1e0, 1.8);
      keyL.position.set(1.5, 2.5, 2.5);
      pScene.add(keyL);
      const rimL = new THREE.SpotLight(new THREE.Color(c.accentColor || '#38bdf8'), 2.8, 10, Math.PI / 3, 0.5);
      rimL.position.set(-1.5, 2.2, -1.2);
      pScene.add(rimL);

      const b64 = window.SOTS.GLB_DATA && window.SOTS.GLB_DATA[c.id];
      if (b64 && typeof THREE.GLTFLoader !== 'undefined') {
        try {
          const bin = atob(b64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          new THREE.GLTFLoader().parse(bytes.buffer, '', (gltf) => {
            gltf.scene.rotation.y = 0.18;
            pScene.add(gltf.scene);
            aimFaceCam(c);
            pRenderer.render(pScene, pCam);
            portraits[c.id] = pRenderer.domElement.toDataURL('image/png');
            finishOne();
          }, () => {
            const m = buildFighterMesh(c, true);
            m.root.rotation.y = 0.18;
            pScene.add(m.root);
            aimFaceCam(c);
            pRenderer.render(pScene, pCam);
            portraits[c.id] = pRenderer.domElement.toDataURL('image/png');
            finishOne();
          });
          return;
        } catch (e) {}
      }

      const m = buildFighterMesh(c, true);
      m.root.rotation.y = 0.18;
      pScene.add(m.root);
      aimFaceCam(c);
      pRenderer.render(pScene, pCam);
      portraits[c.id] = pRenderer.domElement.toDataURL('image/png');
      finishOne();
    });
  }

  return {
    init,
    loadStage,
    setFighters,
    spawnImpact,
    triggerShake,
    triggerCinematic,
    triggerOverdriveBlackout,
    renderFrame,
    captureAllStagePreviews,
    createCharacterPreview,
    createDualCharacterSelectScene,
    stopDualCharacterSelectScene,
    captureAllFighterPortraits
  };
})();
