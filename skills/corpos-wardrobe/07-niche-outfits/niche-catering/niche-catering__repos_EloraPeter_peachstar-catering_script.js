/* SOURCE: genome-vault/niche-catering/repos/EloraPeter_peachstar-catering/script.js */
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
    scene.