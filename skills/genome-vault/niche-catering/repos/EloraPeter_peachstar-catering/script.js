// ──────────────────────────────────────────────────────────────
// 0. LENIS SMOOTH SCROLL + SCROLLTRIGGER INTEGRATION
// ──────────────────────────────────────────────────────────────
(function initLenis() {
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
    });

    lenis.on('scroll', ScrollTrigger.update);

    window.lenis = lenis;

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // ── Scroll progress bar ──
    const progressBar = document.querySelector('.scroll-progress-bar');
    if (progressBar) {
        lenis.on('scroll', (e) => {
            const progress = e.animatedScroll / (lenis.limit - window.innerHeight);
            progressBar.style.width = Math.min(100, progress * 100) + '%';
        });
    }

    // ── Section snapping ──
    const snapSections = document.querySelectorAll('.snap-section');
    if (snapSections.length) {
        const snapPoints = [];
        snapSections.forEach((sec) => {
            const offset = sec.getBoundingClientRect().top + window.scrollY;
            snapPoints.push(offset);
        });
        // lenis.options.snap = {
        //     snap: (value) => {
        //         let closest = snapPoints[0];
        //         let minDiff = Infinity;
        //         for (let p of snapPoints) {
        //             const diff = Math.abs(value - p);
        //             if (diff < minDiff) {
        //                 minDiff = diff;
        //                 closest = p;
        //             }
        //         }
        //         return closest;
        //     },
        //     duration: 0.8,
        //     easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        // };
    }
})();


// ──────────────────────────────────────────────────────────────
// 1. CINEMATIC HERO — Three.js scene
// ──────────────────────────────────────────────────────────────
(function initHeroScene() {
    var container = document.getElementById('three-canvas');
    if (!container) return;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0806);

    var camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 3.0, 7.5);
    camera.lookAt(0, -0.2, 0);

    var renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: true,
        powerPreference: "high-performance"
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lights
    var ambient = new THREE.AmbientLight(0x443830, 0.3);
    scene.add(ambient);
    var hemi = new THREE.HemisphereLight(0xd4a373, 0x1a1410, 0.5);
    scene.add(hemi);
    var keyLight = new THREE.DirectionalLight(0xf0d5b0, 1.2);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 512;
    keyLight.shadow.mapSize.height = 512;
    scene.add(keyLight);
    var keyLightHelper = new THREE.DirectionalLight(0xd4a373, 0.6);
    keyLightHelper.position.set(-3, 5, -2);
    scene.add(keyLightHelper);
    var fillLight = new THREE.DirectionalLight(0x8a7a6a, 0.3);
    fillLight.position.set(-2, 1, 5);
    scene.add(fillLight);
    var orbitLight = new THREE.PointLight(0xd4a373, 0.8, 15);
    orbitLight.position.set(3, 2, 3);
    scene.add(orbitLight);
    var orbitLight2 = new THREE.PointLight(0xc48a5e, 0.4, 12);
    orbitLight2.position.set(-3, 1, -2);
    scene.add(orbitLight2);

    // Food objects — built procedurally (displaced primitives + canvas textures),
    // no external models or loaders, so no new dependencies.
    var foodObjects = [];

    function makeSpeckleTexture(size, base, variants, count, dotSize) {
        var canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, size, size);
        for (var i = 0; i < count; i++) {
            ctx.fillStyle = variants[Math.floor(Math.random() * variants.length)];
            ctx.globalAlpha = 0.12 + Math.random() * 0.3;
            var x = Math.random() * size, y = Math.random() * size;
            var r = dotSize * (0.4 + Math.random() * 0.9);
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        var tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    // Nudges surface vertices outward/inward with layered sine noise to fake
    // peel dimples / crust ridges without needing a bump-map asset.
    function roughenSurface(geo, freq, amp) {
        var pos = geo.attributes.position;
        for (var i = 0; i < pos.count; i++) {
            var vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
            var len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
            var n = (Math.sin(vx * freq) + Math.sin(vy * freq * 0.9) + Math.sin(vz * freq * 1.1)) * amp;
            pos.setXYZ(i, vx + (vx / len) * n, vy + (vy / len) * n, vz + (vz / len) * n);
        }
        geo.computeVertexNormals();
        return geo;
    }

    function buildOrange() {
        var group = new THREE.Group();
        var geo = roughenSurface(new THREE.SphereGeometry(0.5, 32, 32), 42, 0.006);
        var tex = makeSpeckleTexture(256, '#e8791f', ['#d4640f', '#f0913a', '#c9560c'], 900, 4);
        var mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4 });
        group.add(new THREE.Mesh(geo, mat));
        var leaf = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), new THREE.MeshStandardMaterial({ color: 0x4a7c3a, roughness: 0.6 }));
        leaf.position.set(0.05, 0.5, 0);
        leaf.rotation.z = 0.5;
        group.add(leaf);
        return group;
    }

    function buildBreadRoll() {
        var group = new THREE.Group();
        var geo = new THREE.SphereGeometry(0.55, 24, 16);
        geo.scale(1, 0.62, 0.85);
        roughenSurface(geo, 14, 0.02);
        var tex = makeSpeckleTexture(256, '#c98a4b', ['#8a5a2c', '#e0b579', '#a86b35'], 700, 5);
        var mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.85, clearcoat: 0.05 });
        group.add(new THREE.Mesh(geo, mat));
        return group;
    }

    function buildCroissant() {
        var group = new THREE.Group();
        var geo = new THREE.TorusGeometry(0.45, 0.16, 12, 24, Math.PI * 1.35);
        geo.scale(1, 0.8, 1);
        roughenSurface(geo, 20, 0.012);
        var tex = makeSpeckleTexture(256, '#d99a4e', ['#a9701f', '#f0c583', '#8a5a20'], 500, 4);
        var mesh = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.7, clearcoat: 0.1 }));
        mesh.rotation.x = Math.PI / 2.4;
        group.add(mesh);
        return group;
    }

    function buildGrapeCluster() {
        var group = new THREE.Group();
        var mat = new THREE.MeshPhysicalMaterial({
            color: 0x5b2a6e, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.15,
            transparent: true, opacity: 0.88, emissive: 0x2a1035, emissiveIntensity: 0.05,
        });
        var grapes = [[0, 0.35, 0], [-0.18, 0.15, 0.05], [0.18, 0.15, -0.05], [0, -0.05, 0.1], [-0.22, -0.1, -0.1], [0.22, -0.1, 0.1], [0, -0.28, 0]];
        grapes.forEach(function (p) {
            var m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), mat);
            m.position.set(p[0], p[1], p[2]);
            group.add(m);
        });
        var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.25, 6), new THREE.MeshStandardMaterial({ color: 0x5a4a2a, roughness: 0.8 }));
        stem.position.set(0, 0.5, 0);
        group.add(stem);
        return group;
    }

    function buildMacaron() {
        var group = new THREE.Group();
        var shellColor = [0xf2b6c6, 0xd8f0c2, 0xf7dfa0][Math.floor(Math.random() * 3)];
        var shellMat = new THREE.MeshPhysicalMaterial({ color: shellColor, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.3 });
        var topGeo = roughenSurface(new THREE.CylinderGeometry(0.42, 0.44, 0.18, 28), 30, 0.006);
        var top = new THREE.Mesh(topGeo, shellMat);
        top.position.y = 0.14;
        group.add(top);
        var bottom = top.clone();
        bottom.position.y = -0.14;
        group.add(bottom);
        var filling = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.1, 28), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, transparent: true, opacity: 0.9 }));
        group.add(filling);
        return group;
    }

    var foodBuilders = [buildOrange, buildBreadRoll, buildCroissant, buildGrapeCluster, buildMacaron];
    var foodPositions = [
        { x: -2.5, y: 0.8, z: -0.5 },
        { x: 2.0, y: -0.3, z: -0.8 },
        { x: -1.0, y: -0.6, z: 1.2 },
        { x: 1.8, y: 1.0, z: 0.5 },
        { x: -2.8, y: -0.4, z: 1.5 },
        { x: 0.0, y: 0.2, z: -1.8 },
        { x: 3.2, y: 0.5, z: -0.2 },
        { x: -1.8, y: 1.2, z: -1.2 },
    ];
    for (var i = 0; i < foodPositions.length; i++) {
        var mesh = foodBuilders[i % foodBuilders.length]();
        var pos = foodPositions[i];
        mesh.position.set(pos.x, pos.y, pos.z);
        mesh.rotation.set(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2);
        var scale = 0.75 + Math.random() * 0.4;
        mesh.scale.setScalar(scale);
        mesh.traverse(function (child) {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        scene.add(mesh);
        foodObjects.push({
            mesh: mesh,
            rotSpeedX: (Math.random() - 0.5) * 0.006,
            rotSpeedY: (Math.random() - 0.5) * 0.006,
            rotSpeedZ: (Math.random() - 0.5) * 0.004,
            floatSpeed: 0.3 + Math.random() * 0.4,
            floatAmp: 0.08 + Math.random() * 0.12,
            phase: Math.random() * Math.PI * 2,
            baseX: pos.x,
            baseY: pos.y,
            baseZ: pos.z,
        });
    }

    // Steam particles
    var steamCount = 180;
    var steamGeo = new THREE.BufferGeometry();
    var steamPos = new Float32Array(steamCount * 3);
    var steamSizes = new Float32Array(steamCount);
    var steamVel = [];
    var steamPhase = [];
    for (var i = 0; i < steamCount; i++) {
        var radius = 3.5 + Math.random() * 3;
        var angle = Math.random() * Math.PI * 2;
        var height = (Math.random() - 0.3) * 5;
        steamPos[i * 3] = Math.cos(angle) * radius * (0.5 + Math.random() * 0.5);
        steamPos[i * 3 + 1] = height - 1;
        steamPos[i * 3 + 2] = Math.sin(angle) * radius * (0.5 + Math.random() * 0.5);
        steamSizes[i] = 0.08 + Math.random() * 0.25;
        steamVel.push({ x: (Math.random() - 0.5) * 0.004, y: 0.004 + Math.random() * 0.012, z: (Math.random() - 0.5) * 0.004 });
        steamPhase.push(Math.random() * Math.PI * 2);
    }
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    steamGeo.setAttribute('size', new THREE.BufferAttribute(steamSizes, 1));
    var steamMat = new THREE.PointsMaterial({
        color: 0xf5efe8,
        size: 0.25,
        transparent: true,
        opacity: 0.12,
        blending: THREE.NormalBlending,
        depthWrite: false,
        sizeAttenuation: true,
    });
    var steamSystem = new THREE.Points(steamGeo, steamMat);
    scene.add(steamSystem);

    // Glow particles
    var glowCount = 300;
    var glowGeo = new THREE.BufferGeometry();
    var glowPos = new Float32Array(glowCount * 3);
    var glowSizes = new Float32Array(glowCount);
    var glowData = [];
    for (var i = 0; i < glowCount; i++) {
        var radius = 4 + Math.random() * 5;
        var angle = Math.random() * Math.PI * 2;
        var height = (Math.random() - 0.5) * 6;
        glowPos[i * 3] = Math.cos(angle) * radius * (0.3 + Math.random() * 0.7);
        glowPos[i * 3 + 1] = height;
        glowPos[i * 3 + 2] = Math.sin(angle) * radius * (0.3 + Math.random() * 0.7);
        glowSizes[i] = 0.015 + Math.random() * 0.045;
        glowData.push({
            phase: Math.random() * Math.PI * 2,
            speed: 0.2 + Math.random() * 0.4,
            amp: 0.1 + Math.random() * 0.2,
            baseX: glowPos[i * 3],
            baseY: glowPos[i * 3 + 1],
            baseZ: glowPos[i * 3 + 2],
        });
    }
    glowGeo.setAttribute('position', new THREE.BufferAttribute(glowPos, 3));
    glowGeo.setAttribute('size', new THREE.BufferAttribute(glowSizes, 1));
    var glowMat = new THREE.PointsMaterial({
        color: 0xd4a373,
        size: 0.06,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
    });
    var glowSystem = new THREE.Points(glowGeo, glowMat);
    scene.add(glowSystem);

    // Floor rings
    var ringGeo = new THREE.RingGeometry(2.8, 3.2, 64);
    var ringMat = new THREE.MeshBasicMaterial({
        color: 0xd4a373,
        transparent: true,
        opacity: 0.04,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
    var ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -1.5;
    scene.add(ring);
    var ring2 = new THREE.RingGeometry(4.2, 4.6, 64);
    var ringMat2 = new THREE.MeshBasicMaterial({
        color: 0xd4a373,
        transparent: true,
        opacity: 0.025,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
    var ring2Mesh = new THREE.Mesh(ring2, ringMat2);
    ring2Mesh.rotation.x = -Math.PI / 2;
    ring2Mesh.position.y = -1.5;
    scene.add(ring2Mesh);

    var time = 0;
    var cameraAngle = 0;

    function resize() {
        var w = container.clientWidth;
        var h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', resize);
    var ro = new ResizeObserver(resize);
    ro.observe(container);

    function animate() {
        requestAnimationFrame(animate);
        time += 0.008;
        cameraAngle += 0.0012;
        var targetX = Math.sin(cameraAngle) * 1.2;
        var targetZ = 12 + Math.sin(cameraAngle * 0.7) * 0.6;
        var targetY = 1 + Math.sin(cameraAngle * 0.5) * 0.3;
        camera.position.x += (targetX - camera.position.x) * 0.015;
        camera.position.y += (targetY - camera.position.y) * 0.015;
        camera.position.z += (targetZ - camera.position.z) * 0.015;
        camera.lookAt(0, 0.2, 0);

        var lightAngle = time * 0.3;
        orbitLight.position.x = Math.sin(lightAngle) * 4.5;
        orbitLight.position.z = Math.cos(lightAngle) * 4.5;
        orbitLight.position.y = 1.5 + Math.sin(lightAngle * 0.7) * 0.8;
        orbitLight2.position.x = Math.sin(lightAngle + 2.1) * 3.5;
        orbitLight2.position.z = Math.cos(lightAngle + 2.1) * 3.5;
        orbitLight2.position.y = 0.5 + Math.cos(lightAngle * 0.5) * 0.6;

        foodObjects.forEach(function (fo) {
            fo.mesh.rotation.x += fo.rotSpeedX;
            fo.mesh.rotation.y += fo.rotSpeedY;
            fo.mesh.rotation.z += fo.rotSpeedZ;
            var offsetY = Math.sin(time * fo.floatSpeed + fo.phase) * fo.floatAmp;
            var offsetX = Math.cos(time * fo.floatSpeed * 0.6 + fo.phase) * fo.floatAmp * 0.3;
            fo.mesh.position.x = fo.baseX + offsetX;
            fo.mesh.position.y = fo.baseY + offsetY;
            fo.mesh.position.z = fo.baseZ + Math.sin(time * fo.floatSpeed * 0.5 + fo.phase + 1) * fo.floatAmp * 0.3;
        });

        var positions = steamSystem.geometry.attributes.position.array;
        for (var i = 0; i < steamCount; i++) {
            positions[i * 3] += steamVel[i].x + Math.sin(time * 0.5 + steamPhase[i]) * 0.002;
            positions[i * 3 + 1] += steamVel[i].y;
            positions[i * 3 + 2] += steamVel[i].z + Math.cos(time * 0.5 + steamPhase[i]) * 0.002;
            if (positions[i * 3 + 1] > 3.5) {
                var radius = 3 + Math.random() * 3;
                var angle = Math.random() * Math.PI * 2;
                positions[i * 3] = Math.cos(angle) * radius * (0.5 + Math.random() * 0.5);
                positions[i * 3 + 1] = -1.5 + Math.random() * 0.5;
                positions[i * 3 + 2] = Math.sin(angle) * radius * (0.5 + Math.random() * 0.5);
                steamVel[i] = { x: (Math.random() - 0.5) * 0.004, y: 0.004 + Math.random() * 0.012, z: (Math.random() - 0.5) * 0.004 };
            }
        }
        steamSystem.geometry.attributes.position.needsUpdate = true;

        var glowPositions = glowSystem.geometry.attributes.position.array;
        for (var i = 0; i < glowCount; i++) {
            var gd = glowData[i];
            glowPositions[i * 3] = gd.baseX + Math.sin(time * gd.speed + gd.phase) * gd.amp;
            glowPositions[i * 3 + 1] = gd.baseY + Math.sin(time * gd.speed * 1.3 + gd.phase + 0.5) * gd.amp * 0.5;
            glowPositions[i * 3 + 2] = gd.baseZ + Math.cos(time * gd.speed * 0.8 + gd.phase + 1) * gd.amp;
        }
        glowSystem.geometry.attributes.position.needsUpdate = true;

        var pulse = 0.03 + Math.sin(time * 0.4) * 0.015;
        ringMat.opacity = pulse;
        ringMat2.opacity = pulse * 0.7;
        var scale = 1 + Math.sin(time * 0.3) * 0.02;
        ring.scale.setScalar(scale);
        ring2Mesh.scale.setScalar(scale * 1.02);

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('beforeunload', function () { renderer.dispose(); });
})();


// ──────────────────────────────────────────────────────────────
// 2. FOOD SHOWCASE — a three-act, scroll-driven cooking journey
//    Act I   "Gather"  – raw ingredients fly in from the void
//    Act II  "Sear"    – they swirl and cook inside a wok
//    Act III "Plate"   – the dish pours out, garnish falls, camera
//                         rises into a slow hero orbit of the plate
// ──────────────────────────────────────────────────────────────
(function initShowcase() {
    const container = document.getElementById('showcase-canvas');
    if (!container) return;

    const P1_END = 0.34; // Gather → Sear
    const P2_END = 0.70; // Sear → Plate

    // ── Scene ──
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0806);
    scene.fog = new THREE.FogExp2(0x0a0806, 0.05);

    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 50);
    camera.position.set(0, 4.2, 11);
    camera.lookAt(0, -0.3, 0);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance'
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // ── Helpers ──
    const clamp01 = v => Math.max(0, Math.min(1, v));
    const smoothstep = (a, b, x) => {
        const t = clamp01((x - a) / (b - a));
        return t * t * (3 - 2 * t);
    };
    const easeInOut = t => {
        t = clamp01(t);
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    };
    const lerp = (a, b, t) => a + (b - a) * t;
    const lerpV = (out, a, b, t) => {
        out.x = lerp(a.x, b.x, t);
        out.y = lerp(a.y, b.y, t);
        out.z = lerp(a.z, b.z, t);
        return out;
    };
    const rotateYAround = (v, center, angle) => {
        const dx = v.x - center.x,
            dz = v.z - center.z;
        const c = Math.cos(angle),
            s = Math.sin(angle);
        return new THREE.Vector3(
            center.x + dx * c - dz * s,
            v.y,
            center.z + dx * s + dz * c
        );
    };

    // ── Lights ──
    const ambient = new THREE.AmbientLight(0x443830, 0.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf0d5b0, 1.5);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 512;
    keyLight.shadow.mapSize.height = 512;
    scene.add(keyLight);
    const keyColorCook = new THREE.Color(0xff9a4d);
    const keyColorPlate = new THREE.Color(0xfff0d0);
    const keyColorBase = keyLight.color.clone();

    const fillLight = new THREE.DirectionalLight(0x8a7a6a, 0.5);
    fillLight.position.set(-4, 2, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xd4a373, 0.6);
    rimLight.position.set(-2, 1, -6);
    scene.add(rimLight);

    const warmGlow = new THREE.PointLight(0xd4a373, 0.3, 12);
    warmGlow.position.set(0, 1, 0);
    scene.add(warmGlow);

    const flameLight = new THREE.PointLight(0xff7a30, 0.0, 6);
    flameLight.position.set(0, -1.3, 0);
    scene.add(flameLight);

    // ── Floor (shadow catcher) ──
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 20),
        new THREE.ShadowMaterial({ opacity: 0.3 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.8;
    floor.receiveShadow = true;
    scene.add(floor);

    // ── Wok ──
    const wokGroup = new THREE.Group();
    const wokMat = new THREE.MeshPhysicalMaterial({
        color: 0x2a2420,
        metalness: 0.85,
        roughness: 0.3,
        clearcoat: 0.5,
        transparent: true,
        opacity: 0
    });
    const wokBowl = new THREE.Mesh(
        new THREE.SphereGeometry(1.6, 32, 20, 0, Math.PI * 2, Math.PI * 0.15, Math.PI * 0.5),
        wokMat
    );
    wokBowl.position.y = -0.9;
    wokBowl.castShadow = true;
    wokBowl.receiveShadow = true;
    wokGroup.add(wokBowl);

    const wokRimMat = new THREE.MeshPhysicalMaterial({
        color: 0x3a332c,
        metalness: 0.9,
        roughness: 0.25,
        transparent: true,
        opacity: 0
    });
    const wokRim = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.05, 12, 40), wokRimMat);
    wokRim.rotation.x = Math.PI / 2;
    wokRim.position.y = -0.55;
    wokGroup.add(wokRim);

    const handleMat = new THREE.MeshPhysicalMaterial({
        color: 0x1a1512,
        metalness: 0.4,
        roughness: 0.6,
        transparent: true,
        opacity: 0
    });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.1, 12), handleMat);
    handle.position.set(1.9, -0.55, 0);
    handle.rotation.z = Math.PI / 2.3;
    wokGroup.add(handle);
    scene.add(wokGroup);
    const wokMaterials = [wokMat, wokRimMat, handleMat];
    const wokCenter = new THREE.Vector3(0, -0.75, 0);

    // ── Plate ──
    const plateGroup = new THREE.Group();
    const plateMat = new THREE.MeshPhysicalMaterial({
        color: 0xf5efe8,
        metalness: 0.05,
        roughness: 0.2,
        clearcoat: 0.1,
        transparent: true,
        opacity: 0
    });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.0, 0.15, 48), plateMat);
    plate.position.y = -1.6;
    plate.receiveShadow = true;
    plate.castShadow = true;
    plateGroup.add(plate);

    const plateRimMat = new THREE.MeshPhysicalMaterial({
        color: 0xe8dccc,
        metalness: 0.1,
        roughness: 0.15,
        transparent: true,
        opacity: 0
    });
    const plateRim = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.08, 16, 48), plateRimMat);
    plateRim.position.y = -1.5;
    plateRim.rotation.x = Math.PI / 2;
    plateGroup.add(plateRim);

    // ── Rice mound (solid base so the plate reads as one cooked dish, not
    // scattered ingredients — individual rice-grain meshes texture its surface) ──
    const moundCenter = new THREE.Vector3(0, -1.5, 0);
    const moundRadius = 1.05;
    const moundPeak = 0.76;
    function moundSurfaceY(r) {
        const t = Math.min(Math.max(r / moundRadius, 0), 1);
        return moundCenter.y + moundPeak * Math.cos(t * Math.PI * 0.5);
    }
    const moundGeo = new THREE.SphereGeometry(moundRadius, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52);
    moundGeo.scale(1, moundPeak / moundRadius, 1);
    roughenSurface(moundGeo, 9, 0.05);
    const moundTex = makeSkinTexture(256, '#b8452a', ['#c9603a', '#a83a20', '#d4703f', '#8f3018'], 1400, 5);
    const moundMat = new THREE.MeshPhysicalMaterial({
        map: moundTex,
        color: 0xb8452a,
        roughness: 0.78,
        clearcoat: 0.05,
        transparent: true,
        opacity: 0
    });
    const mound = new THREE.Mesh(moundGeo, moundMat);
    mound.position.copy(moundCenter);
    mound.receiveShadow = true;
    mound.castShadow = true;
    plateGroup.add(mound);
    scene.add(plateGroup);

    // ── Ingredients ──
    const ingredients = [];
    const scatterRadius = 5.5;

    function makeIngredient(mesh, opts) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.position.copy(opts.startPos);
        scene.add(mesh);
        ingredients.push({
            mesh,
            startPos: opts.startPos,
            wokAngle: opts.wokAngle,
            wokRadius: opts.wokRadius,
            platePos: opts.platePos,
            baseColor: opts.baseColor,
            cookedColor: opts.cookedColor,
            baseRough: opts.baseRough,
            cookRough: opts.cookRough,
            startRot: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
            phase: Math.random() * Math.PI * 2,
            delay: opts.delay || 0,
        });
    }

    function swirlPos(d, p2val) {
        const ang = d.wokAngle + p2val * Math.PI * 2 * 1.35;
        const rad = d.wokRadius * (0.85 + 0.15 * Math.sin(p2val * Math.PI * 3 + d.phase));
        const bob = Math.sin(p2val * Math.PI * 6 + d.phase) * 0.07 * Math.sin(Math.max(0.001, p2val) * Math.PI);
        return new THREE.Vector3(
            wokCenter.x + Math.cos(ang) * rad,
            wokCenter.y + bob,
            wokCenter.z + Math.sin(ang) * rad
        );
    }

    // Shared helpers for ingredient realism (canvas textures + surface noise,
    // no external assets/loaders — same approach used in the hero scene)
    function roughenSurface(geo, freq, amp) {
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
            const len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
            const n = (Math.sin(vx * freq) + Math.sin(vy * freq * 0.9) + Math.sin(vz * freq * 1.1)) * amp;
            pos.setXYZ(i, vx + (vx / len) * n, vy + (vy / len) * n, vz + (vz / len) * n);
        }
        geo.computeVertexNormals();
        return geo;
    }
    function makeSkinTexture(size, base, variants, count, dotSize) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < count; i++) {
            ctx.fillStyle = variants[Math.floor(Math.random() * variants.length)];
            ctx.globalAlpha = 0.08 + Math.random() * 0.18;
            const x = Math.random() * size, y = Math.random() * size;
            const r = dotSize * (0.4 + Math.random() * 0.9);
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    // Tomatoes (3)
    for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 + 0.2;
        const geo = roughenSurface(new THREE.SphereGeometry(0.42, 24, 24), 30, 0.012);
        const skinTex = makeSkinTexture(128, '#cc2233', ['#e0424f', '#a81a26', '#d94a52'], 200, 5);
        const mat = new THREE.MeshPhysicalMaterial({
            map: skinTex,
            color: 0xcc2233,
            roughness: 0.3,
            metalness: 0.05,
            clearcoat: 0.4,
            clearcoatRoughness: 0.15,
            emissive: 0x661122,
            emissiveIntensity: 0.05
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.scale.set(1, 0.85, 1);
        mesh.userData.baseScale = new THREE.Vector3(1, 0.85, 1);
        const calyx = new THREE.Mesh(
            new THREE.ConeGeometry(0.08, 0.06, 5),
            new THREE.MeshStandardMaterial({ color: 0x3f7a3f, roughness: 0.7 })
        );
        calyx.position.y = 0.38;
        calyx.castShadow = true;
        mesh.add(calyx);
        const plateAngle = Math.random() * Math.PI * 2;
        const plateRadius = 0.15 + Math.random() * 0.7;
        makeIngredient(mesh, {
            startPos: new THREE.Vector3(
                Math.cos(angle + 0.5) * (scatterRadius + 0.5),
                -0.2 + Math.random(),
                Math.sin(angle + 0.5) * (scatterRadius + 0.5)
            ),
            wokAngle: angle,
            wokRadius: 1.0,
            platePos: new THREE.Vector3(
                Math.cos(plateAngle) * plateRadius,
                moundSurfaceY(plateRadius) + 0.13 + Math.random() * 0.05,
                Math.sin(plateAngle) * plateRadius
            ),
            baseColor: new THREE.Color(0xcc2233),
            cookedColor: new THREE.Color(0x8a1f1f),
            baseRough: 0.3,
            cookRough: 0.15,
            delay: 0,
        });
    }

    // Peppers (2)
    const pepperBase = [0x33aa44, 0xcc8833];
    const pepperCook = [0x1f5c2a, 0x8a4d18];
    for (let i = 0; i < 2; i++) {
        const angle = (i / 2) * Math.PI * 2 + 0.8;
        const geo = roughenSurface(new THREE.SphereGeometry(0.36, 16, 16), 16, 0.02);
        const mat = new THREE.MeshPhysicalMaterial({
            color: pepperBase[i],
            roughness: 0.4,
            metalness: 0.02,
            clearcoat: 0.2
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.scale.set(0.9, 0.7, 0.9);
        mesh.userData.baseScale = new THREE.Vector3(0.9, 0.7, 0.9);
        const pPlateAngle = Math.random() * Math.PI * 2;
        const pPlateRadius = 0.2 + Math.random() * 0.75;
        makeIngredient(mesh, {
            startPos: new THREE.Vector3(
                Math.cos(angle + 1.2) * (scatterRadius + 0.3),
                -0.4 + Math.random() * 1.2,
                Math.sin(angle + 1.2) * (scatterRadius + 0.3)
            ),
            wokAngle: angle + 0.9,
            wokRadius: 0.75,
            platePos: new THREE.Vector3(
                Math.cos(pPlateAngle) * pPlateRadius,
                moundSurfaceY(pPlateRadius) + 0.08 + Math.random() * 0.05,
                Math.sin(pPlateAngle) * pPlateRadius
            ),
            baseColor: new THREE.Color(pepperBase[i]),
            cookedColor: new THREE.Color(pepperCook[i]),
            baseRough: 0.4,
            cookRough: 0.25,
            delay: 0.02,
        });
    }

    // Chicken (4)
    for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + 1.5;
        const geo = roughenSurface(new THREE.IcosahedronGeometry(0.34, 1), 10, 0.045);
        const searTex = makeSkinTexture(128, '#e3c9a8', ['#c9a878', '#8a5a28', '#f0ddc0'], 260, 6);
        const mat = new THREE.MeshPhysicalMaterial({
            map: searTex,
            color: 0xe3c9a8,
            roughness: 0.7,
            metalness: 0.02,
            emissive: 0x8a6b4a,
            emissiveIntensity: 0.02
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.scale.set(1.0, 0.75, 0.85);
        mesh.userData.baseScale = new THREE.Vector3(1.0, 0.75, 0.85);
        // First 3 pieces pile near the center on top of the mound like a
        // restaurant plating; the 4th sits tucked beside it on the plate.
        const isBeside = i === 3;
        const cPlateAngle = Math.random() * Math.PI * 2;
        const cPlateRadius = isBeside ? 1.0 + Math.random() * 0.15 : Math.random() * 0.4;
        const topSit = isBeside ? 0.03 : 0.18 + Math.random() * 0.08;
        makeIngredient(mesh, {
            startPos: new THREE.Vector3(
                Math.cos(angle + 0.7) * (scatterRadius + 0.8),
                -0.6 + Math.random() * 1.4,
                Math.sin(angle + 0.7) * (scatterRadius + 0.8)
            ),
            wokAngle: angle + 0.3,
            wokRadius: 0.45,
            platePos: new THREE.Vector3(
                Math.cos(cPlateAngle) * cPlateRadius,
                moundSurfaceY(cPlateRadius) + topSit,
                Math.sin(cPlateAngle) * cPlateRadius
            ),
            baseColor: new THREE.Color(0xe3c9a8),
            cookedColor: new THREE.Color(0x9a5a28),
            baseRough: 0.7,
            cookRough: 0.35,
            delay: 0.045,
        });
    }

    // ── Rice grains ──
    const riceGroup = new THREE.Group();
    const riceItems = [];
    const riceColors = [0xc24a2e, 0xb8452a, 0xcf5a34, 0xa83f24, 0xd4703f];
    for (let i = 0; i < 70; i++) {
        const geo = new THREE.SphereGeometry(0.032, 6, 6);
        const mat = new THREE.MeshPhysicalMaterial({
            color: riceColors[Math.floor(Math.random() * riceColors.length)],
            roughness: 0.6,
            metalness: 0.0
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.scale.set(1.8, 0.6, 0.6);
        const startAngle = Math.random() * Math.PI * 2;
        const startRadius = 1.0 + Math.random() * 3.5;
        const startPos = new THREE.Vector3(
            Math.cos(startAngle) * startRadius,
            1.2 + Math.random() * 2.0,
            Math.sin(startAngle) * startRadius
        );
        mesh.position.copy(startPos);
        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        mesh.castShadow = true;
        riceGroup.add(mesh);
        const wokAngle = Math.random() * Math.PI * 2;
        const riceRadius = Math.sqrt(Math.random()) * moundRadius * 0.92;
        const riceAngle = Math.random() * Math.PI * 2;
        riceItems.push({
            mesh,
            startPos,
            phase: Math.random() * Math.PI * 2,
            wokAngle,
            wokRadius: 0.3 + Math.random() * 0.85,
            platePos: new THREE.Vector3(
                Math.cos(riceAngle) * riceRadius,
                moundSurfaceY(riceRadius) + (Math.random() - 0.3) * 0.04,
                Math.sin(riceAngle) * riceRadius
            ),
            delay: Math.random() * 0.1,
        });
    }
    scene.add(riceGroup);

    // ── Spices ──
    const spiceGroup = new THREE.Group();
    const spiceColors = [0xd4a373, 0xcc8833, 0xaa5533, 0x88aa44, 0xcc4444];
    const spiceItems = [];
    for (let i = 0; i < 36; i++) {
        const geo = new THREE.SphereGeometry(0.04, 6, 6);
        const mat = new THREE.MeshPhysicalMaterial({
            color: spiceColors[i % spiceColors.length],
            roughness: 0.8,
            metalness: 0.0
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        spiceGroup.add(mesh);
        spiceItems.push({
            mesh,
            phase: Math.random() * Math.PI * 2,
            ring: 0.1 + Math.random() * 0.85,
            angleOffset: Math.random() * Math.PI * 2,
        });
    }
    scene.add(spiceGroup);

    // ── Garnish ──
    const garnishGroup = new THREE.Group();
    const garnishColors = [0x3f7a3f, 0x5a8f4a, 0xcc6622];
    const garnishItems = [];
    for (let i = 0; i < 14; i++) {
        const geo = new THREE.BoxGeometry(0.09, 0.012, 0.035);
        const mat = new THREE.MeshStandardMaterial({
            color: garnishColors[i % garnishColors.length],
            roughness: 0.7
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        garnishGroup.add(mesh);
        const a = Math.random() * Math.PI * 2,
            r = Math.random() * 1.5;
        garnishItems.push({
            mesh,
            phase: Math.random() * Math.PI * 2,
            startPos: new THREE.Vector3(Math.cos(a) * r, 3.2 + Math.random() * 1.5, Math.sin(a) * r),
            restPos: new THREE.Vector3(Math.cos(a) * r, -1.48 + Math.random() * 0.04, Math.sin(a) * r),
            spin: (Math.random() - 0.5) * 6,
        });
    }
    scene.add(garnishGroup);

    // ── Steam ──
    const steamCount = 120;
    const steamGeo = new THREE.BufferGeometry();
    const steamPos = new Float32Array(steamCount * 3);
    const steamVel = [];
    const steamPhase = [];
    for (let i = 0; i < steamCount; i++) {
        const radius = 1.2 + Math.random() * 2.2;
        const angle = Math.random() * Math.PI * 2;
        steamPos[i * 3] = Math.cos(angle) * radius * (0.4 + Math.random() * 0.5);
        steamPos[i * 3 + 1] = -1.0 + Math.random() * 0.5;
        steamPos[i * 3 + 2] = Math.sin(angle) * radius * (0.4 + Math.random() * 0.5);
        steamVel.push({
            x: (Math.random() - 0.5) * 0.003,
            y: 0.005 + Math.random() * 0.015,
            z: (Math.random() - 0.5) * 0.003
        });
        steamPhase.push(Math.random() * Math.PI * 2);
    }
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    const steamMat = new THREE.PointsMaterial({
        color: 0xf5efe8,
        size: 0.2,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        sizeAttenuation: true,
    });
    const steamSystem = new THREE.Points(steamGeo, steamMat);
    scene.add(steamSystem);

    // ── Scroll tracking ──
    let progress = 0,
        targetProgress = 0;
    const progressEl = document.getElementById('showcase-progress');

    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.create({
        trigger: '#showcase',
        start: 'top top',
        end: 'bottom bottom',
        pin: "#showcase-canvas",
        pinSpacing: false,
        anticipatePin: 1,
        onUpdate: self => {
            targetProgress = self.progress;
            if (progressEl) {
                const pct = Math.round(self.progress * 100);
                const phase = self.progress < P1_END ? 'Gathering' :
                    self.progress < P2_END ? 'Searing' :
                        self.progress < 0.92 ? 'Plating' : 'Ready to Serve';
                progressEl.textContent = phase + ' · ' + pct + '%';
                progressEl.style.opacity = (self.progress > 0.01 && self.progress < 0.99) ? '1' : '0.2';
            }
        }
    });

    // ── Camera waypoints ──
    const camA0 = new THREE.Vector3(0, 4.2, 11),
        camA1 = new THREE.Vector3(2.4, 2.6, 7.5);
    const camB1 = new THREE.Vector3(-1.9, 1.05, 4.9);
    const camC1 = new THREE.Vector3(0, 1.8, 4.5);
    const lookA0 = new THREE.Vector3(0, -0.3, 0),
        lookA1 = new THREE.Vector3(0, -0.6, 0);
    const lookB1 = new THREE.Vector3(0, -0.95, 0);
    const lookC1 = new THREE.Vector3(0, -1.5, 0);
    const plateCenter = new THREE.Vector3(0, -1.5, 0);
    const camTmp = new THREE.Vector3(),
        lookTmp = new THREE.Vector3();

    // ── Resize ──
    function resizeShowcase() {
        const w = container.clientWidth,
            h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', resizeShowcase);
    const ro = new ResizeObserver(resizeShowcase);
    ro.observe(container);

    // ── Render loop ──
    let time = 0;

    function animateShowcase() {
        requestAnimationFrame(animateShowcase);
        time += 0.01;
        progress += (targetProgress - progress) * 0.1;

        const gp1 = smoothstep(0, P1_END, progress);
        const gp2 = smoothstep(P1_END, P2_END, progress);
        const gp3 = smoothstep(P2_END, 1, progress);
        const inAct1 = progress <= P1_END,
            inAct2 = progress > P1_END && progress <= P2_END;

        // ── Camera ──
        if (inAct1) {
            lerpV(camTmp, camA0, camA1, gp1);
            lerpV(lookTmp, lookA0, lookA1, gp1);
        } else if (inAct2) {
            lerpV(camTmp, camA1, camB1, gp2);
            lerpV(lookTmp, lookA1, lookB1, gp2);
            const wobble = Math.sin(gp2 * Math.PI);
            camTmp.x += Math.sin(time * 2.3) * 0.05 * wobble;
            camTmp.y += Math.sin(time * 3.1 + 1) * 0.03 * wobble;
        } else {
            lerpV(camTmp, camB1, camC1, gp3);
            lerpV(lookTmp, lookB1, lookC1, gp3);
            const orbited = rotateYAround(camTmp, plateCenter, gp3 * Math.PI * 0.4);
            camTmp.copy(orbited);
        }
        camera.position.copy(camTmp);
        camera.lookAt(lookTmp);

        // ── Wok ──
        const wokIn = smoothstep(0.06, 0.22, progress);
        const wokOut = smoothstep(P2_END, P2_END + 0.12, progress);
        const wokOpacity = wokIn * (1 - wokOut);
        wokMaterials.forEach(m => m.opacity = wokOpacity * (m === wokMat ? 1 : 0.9));
        wokGroup.rotation.z = wokOut * -1.1;
        wokGroup.position.y = wokOut * -0.4;

        // ── Plate ──
        const plateOpacity = smoothstep(P2_END, P2_END + 0.16, progress);
        plateMat.opacity = plateOpacity * 0.95;
        plateRimMat.opacity = plateOpacity * 0.85;
        moundMat.opacity = plateOpacity * 0.95;

        // ── Ingredients ──
        ingredients.forEach(d => {
            const mesh = d.mesh;
            const localGp1 = smoothstep(d.delay, P1_END, progress);
            let pos;
            if (progress <= P1_END) {
                pos = new THREE.Vector3().lerpVectors(d.startPos, swirlPos(d, 0), localGp1);
            } else if (progress <= P2_END) {
                pos = swirlPos(d, gp2);
            } else {
                pos = new THREE.Vector3().lerpVectors(swirlPos(d, 1), d.platePos, gp3);
            }
            mesh.position.copy(pos);

            if (progress <= P1_END) {
                mesh.rotation.x = d.startRot.x * (1 - localGp1);
                mesh.rotation.y = d.startRot.y * (1 - localGp1) + time * 0.15;
                mesh.rotation.z = d.startRot.z * (1 - localGp1);
            } else if (progress <= P2_END) {
                mesh.rotation.y = gp2 * Math.PI * 3.2 + d.phase;
                mesh.rotation.x = Math.sin(gp2 * Math.PI * 2 + d.phase) * 0.3;
            } else {
                mesh.rotation.x *= (1 - gp3 * 0.15);
                mesh.rotation.y *= (1 - gp3 * 0.15);
                mesh.rotation.z *= (1 - gp3 * 0.15);
            }

            const cookAmt = easeInOut(gp2 + (progress > P2_END ? 1 : 0) * 0);
            mesh.material.color.copy(d.baseColor).lerp(d.cookedColor, cookAmt);
            mesh.material.roughness = lerp(d.baseRough, d.cookRough, cookAmt);
            const sizzle = 1 + Math.sin(time * 8 + d.phase) * 0.025 * gp2 * (1 - gp3);
            const bs = mesh.userData.baseScale || { x: 1, y: 1, z: 1 };
            mesh.scale.set(bs.x * sizzle, bs.y * sizzle, bs.z * sizzle);
        });

        // ── Rice ──
        riceItems.forEach(r => {
            const localGp1 = smoothstep(r.delay, P1_END, progress);
            const wokP = new THREE.Vector3(
                wokCenter.x + Math.cos(r.wokAngle + gp2 * Math.PI * 2) * r.wokRadius,
                wokCenter.y + Math.sin(time * 3 + r.phase) * 0.03,
                wokCenter.z + Math.sin(r.wokAngle + gp2 * Math.PI * 2) * r.wokRadius
            );
            let pos;
            if (progress <= P1_END) pos = new THREE.Vector3().lerpVectors(r.startPos, wokP, localGp1);
            else if (progress <= P2_END) pos = wokP;
            else pos = new THREE.Vector3().lerpVectors(wokP, r.platePos, gp3);
            r.mesh.position.copy(pos);
            r.mesh.rotation.x += 0.01 * (1 - gp3);
            r.mesh.rotation.y += 0.014 * (1 - gp3);
        });

        // ── Spices ──
        spiceItems.forEach((s, i) => {
            const ang = s.angleOffset + time * (0.15 + gp2 * 0.6);
            const wideRadius = 0.9 + (1 - gp1) * 3.8;
            const searRadius = 0.5 + Math.sin(time * 2 + s.phase) * 0.15;
            const radius = progress <= P1_END ? wideRadius :
                progress <= P2_END ? lerp(wideRadius, searRadius, gp2) :
                    lerp(searRadius, s.ring, gp3);
            const height = progress <= P2_END ?
                lerp(2.2 * (1 - gp1), wokCenter.y + 0.1, gp2) :
                lerp(wokCenter.y + 0.1, moundSurfaceY(radius) + 0.02, gp3);
            s.mesh.position.set(
                Math.cos(ang) * radius,
                height + Math.sin(time + i) * 0.03,
                Math.sin(ang) * radius
            );
        });

        // ── Garnish ──
        const gp4 = smoothstep(0.82, 0.98, progress);
        garnishItems.forEach(g => {
            const pos = new THREE.Vector3().lerpVectors(g.startPos, g.restPos, easeInOut(gp4));
            g.mesh.position.copy(pos);
            g.mesh.rotation.y += g.spin * 0.01 * (1 - gp4);
        });

        // ── Steam ──
        const steamTarget = progress <= P1_END ? lerp(0.03, 0.12, gp1) :
            progress <= P2_END ? lerp(0.12, 0.42, gp2) :
                lerp(0.42, 0.18, gp3);
        steamMat.opacity = steamTarget;
        const steamSpeed = 0.5 + gp2 * 0.8;
        const steamArr = steamSystem.geometry.attributes.position.array;
        for (let i = 0; i < steamCount; i++) {
            steamArr[i * 3] += steamVel[i].x + Math.sin(time * 0.4 + steamPhase[i]) * 0.002;
            steamArr[i * 3 + 1] += steamVel[i].y * steamSpeed;
            steamArr[i * 3 + 2] += steamVel[i].z + Math.cos(time * 0.4 + steamPhase[i]) * 0.002;
            if (steamArr[i * 3 + 1] > 2.3 + progress * 1.2) {
                const rr = 1.0 + Math.random() * 2.0,
                    aa = Math.random() * Math.PI * 2;
                steamArr[i * 3] = Math.cos(aa) * rr * (0.3 + Math.random() * 0.4);
                steamArr[i * 3 + 1] = -0.8 + Math.random() * 0.3;
                steamArr[i * 3 + 2] = Math.sin(aa) * rr * (0.3 + Math.random() * 0.4);
                steamVel[i] = {
                    x: (Math.random() - 0.5) * 0.003,
                    y: 0.005 + Math.random() * 0.015,
                    z: (Math.random() - 0.5) * 0.003
                };
            }
        }
        steamSystem.geometry.attributes.position.needsUpdate = true;

        // ── Lighting ──
        if (progress <= P1_END) {
            keyLight.color.copy(keyColorBase);
            warmGlow.intensity = lerp(0.2, 0.35, gp1);
            flameLight.intensity = 0;
        } else if (progress <= P2_END) {
            keyLight.color.copy(keyColorBase).lerp(keyColorCook, gp2);
            const flicker = 0.75 + Math.sin(time * 9) * 0.15 + Math.sin(time * 23 + 1) * 0.08;
            flameLight.intensity = flicker * gp2 * (1 - Math.pow(gp2, 3) * 0.2);
            warmGlow.intensity = 0.4 + flicker * 0.3;
        } else {
            keyLight.color.copy(keyColorCook).lerp(keyColorPlate, gp3);
            keyLight.intensity = lerp(1.5, 1.85, gp3);
            flameLight.intensity = lerp(flameLight.intensity, 0, 0.1);
            warmGlow.intensity = lerp(0.6, 0.45, gp3);
        }
        warmGlow.position.y = -0.5 + progress * 1.1;

        renderer.render(scene, camera);
    }

    animateShowcase();

    window.addEventListener('beforeunload', () => renderer.dispose());
})();


// ──────────────────────────────────────────────────────────────
// 3. EMAILJS — order & booking forms
// ──────────────────────────────────────────────────────────────
(function initEmailJS() {
    var PUBLIC_KEY = 'Ec6aYjk_PpsDJCMzO';
    var SERVICE_ID = 'service_59eac1b';
    var ORDER_TEMPLATE = 'template_jt8yl6o';
    var BOOK_TEMPLATE = 'template_i0w89wm';

    var isConfigured = PUBLIC_KEY !== 'YOUR_PUBLIC_KEY';

    if (isConfigured) {
        emailjs.init(PUBLIC_KEY);
    } else {
        console.warn('EmailJS not configured. Please set your keys in the script.');
    }

    var toast = document.getElementById('toast');

    function showToast(message, type) {
        type = type || 'success';
        toast.textContent = message;
        toast.className = 'toast ' + type + ' show';
        clearTimeout(toast._timer);
        toast._timer = setTimeout(function () { toast.classList.remove('show'); }, 5000);
    }

    function generateRef() {
        return 'PS-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    }

    function getTimestamp() {
        return new Date().toLocaleString('en-NG', { timeZone: 'Africa/Lagos' });
    }

    function formatSubmission(data, type) {
        var lines = [];
        for (var key in data) {
            if (data.hasOwnProperty(key) && data[key] && typeof data[key] === 'string' && data[key].trim()) {
                lines.push(key + ': ' + data[key]);
            }
        }
        return lines.join('\n');
    }

    function handleSubmit(e, formId, templateId, type) {
        e.preventDefault();
        var form = document.getElementById(formId);
        var submitBtn = form.querySelector('button[type="submit"]');
        var textEl = submitBtn.querySelector('span:first-child');
        var spinnerEl = submitBtn.querySelector('span:last-child');

        var data = {};
        var inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(function (inp) {
            if (inp.name) data[inp.name] = inp.value;
        });

        for (var i = 0; i < inputs.length; i++) {
            var inp = inputs[i];
            if (inp.hasAttribute('required') && !inp.value.trim()) {
                showToast('Please fill in "' + (inp.placeholder || inp.name) + '"', 'error');
                inp.focus();
                return;
            }
        }

        var ref = generateRef();
        var ts = getTimestamp();

        var payload = {
            ...data,
            ref: ref,
            timestamp: ts,
            submission_type: type,
            message: formatSubmission({ ...data, ref: ref, timestamp: ts }, type),
        };

        submitBtn.disabled = true;
        textEl.style.display = 'none';
        spinnerEl.style.display = 'inline';

        var sendFn = isConfigured ?
            function () { return emailjs.send(SERVICE_ID, templateId, payload); } :
            function () {
                console.log('📧 EmailJS disabled. Submission data:', payload);
                return new Promise(function (resolve) { setTimeout(resolve, 800); });
            };

        sendFn()
            .then(function () {
                showToast('✅ ' + type + ' submitted! Reference: ' + ref, 'success');
                form.reset();
            })
            .catch(function (err) {
                console.error(err);
                showToast('❌ Something went wrong. Please try again.', 'error');
            })
            .finally(function () {
                submitBtn.disabled = false;
                textEl.style.display = 'inline';
                spinnerEl.style.display = 'none';
            });
    }

    document.getElementById('order-form')?.addEventListener('submit', function (e) {
        handleSubmit(e, 'order-form', ORDER_TEMPLATE, 'Food Order');
    });
    document.getElementById('book-form')?.addEventListener('submit', function (e) {
        handleSubmit(e, 'book-form', BOOK_TEMPLATE, 'Culinary Booking');
    });
})();


// ──────────────────────────────────────────────────────────────
// 4. MOBILE NAV
// ──────────────────────────────────────────────────────────────
document.getElementById('menu-toggle')?.addEventListener('click', function () {
    document.getElementById('mobile-nav').style.transform = 'translateY(0)';
});
document.getElementById('menu-close')?.addEventListener('click', function () {
    document.getElementById('mobile-nav').style.transform = 'translateY(-100%)';
});
document.querySelectorAll('#mobile-nav a').forEach(function (a) {
    a.addEventListener('click', function () {
        document.getElementById('mobile-nav').style.transform = 'translateY(-100%)';
    });
});


// ──────────────────────────────────────────────────────────────
// 5. REVEAL ANIMATIONS using GSAP ScrollTrigger
// ──────────────────────────────────────────────────────────────
(function initReveals() {
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.fromTo(el,
            { opacity: 0, y: 60, scale: 0.92 },
            {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 1.2,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse',
                }
            }
        );
    });
})();


// ──────────────────────────────────────────────────────────────
// 6. PARALLAX using GSAP ScrollTrigger
// ──────────────────────────────────────────────────────────────
(function initParallax() {
    gsap.utils.toArray('[data-speed]').forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-speed')) || 0.5;
        const yOffset = 100 * speed;
        gsap.fromTo(el,
            { y: 0 },
            {
                y: yOffset,
                ease: 'none',
                scrollTrigger: {
                    trigger: el,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1,
                }
            }
        );
    });
})();


// ──────────────────────────────────────────────────────────────
// 7. LENIS — update ScrollTrigger on resize / refresh
// ──────────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
    ScrollTrigger.refresh();
});
ScrollTrigger.refresh();


// ──────────────────────────────────────────────────────────────
// 8. SMOOTH SCROLL for anchor links (enhanced with Lenis)
// ──────────────────────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target && window.lenis) {
            e.preventDefault();
            window.lenis.scrollTo(target, { offset: 0, duration: 1.2 });
        } else if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});