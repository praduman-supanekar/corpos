---
vault: motion-graphics
repo: icodeayush/SpaceDonutThreeJSAnimation
stars: 12
ai_score: 8/10
query: gsap scrolltrigger website animation
url: https://github.com/icodeayush/SpaceDonutThreeJSAnimation
harvested: 2027-01-02
---
# SpaceDonutThreeJSAnimation (motion-graphics · Score 8/10)
> Space Donut ThreeJS Animation. Golden Ratio Font Size Visual Hierarchy, Three JS GSAP Animation, Mouse UI Animation, GSAP ScrollTrigger, and Responsive Design.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
See extracted source code below.

## Extracted Code Structure & Patterns

### Source File: `CSS/main.css`
```css
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600&display=swap');:root {font-family: 'Noto Sans', sans-serif;--ColorAppleGray: #98989d;--ColorAppleBrown: #ac8e68;--ColorApplePink: #ff375f;--ColorApplePurple: #bf5af2;--ColorAppleIndigo: #5e5ce6;--ColorAppleBlue: #0a84ff;--ColorAppleCyan: #5ac8f5;--ColorAppleTeal: #6ac4dc;--ColorAppleMint: #66d4cf;--ColorAppleGreen: #32d74b;--ColorAppleYellow: #ffd60a;--ColorAppleOrange: #ff9f0a;--ColorAppleRed: #ff453a;--Regular: 400;--SemiBold: 600;--FontH1: 287.11px;--FontH2: 177.45px;--FontH3: 109.67px;--FontH4: 62.78px;--FontH5: 41.89px;--FontParagraph: 25.89px;--FontSubtitle: 16px;--GoldenRatioW1: 1920px;--GoldenRatioW2: 1186.65px;--GoldenRatioW3: 733.40px;--GoldenRatioW4: 453.27px;--GoldenRatioW5: 280.14px;--GoldenRatioW6: 173.14px;--GoldenRatioW7: 107.00px;--GoldenRatioW8: 66.13px;--GoldenRatioW9: 40.87px;--GoldenRatioW10: 25.25px;--GoldenRatioW11: 15.60px;--GoldenRatioW12: 9.64px;--GoldenRatioW13: 5.95px;--GoldenRatioH1: 1080px;--GoldenRatioH2: 667.49px;--GoldenRatioH3: 412.54px;--GoldenRatioH4: 254.96px;--GoldenRatioH5: 157.57px;--GoldenRatioH6: 97.38px;--GoldenRatioH7: 60.18px;--GoldenRatioH8: 37.19px;--GoldenRatioH9: 22.98px;--GoldenRatioH10: 14.2px;--GoldenRatioH11: 8.77px;--GoldenRatioH12: 5.42px;--GoldenRatioH13: 3.34px;}::-webkit-scrollbar {display: none;}* {margin: 0;padding: 0;box-sizing: border-box;color: white;}a {text-decoration: none;}body {background: black;}.Wrapper {position: relative;width: 100%;height: 100vh;display: flex;justify-content: center;align-items: center;}.CanvasWrap {position: fixed;top: 0;left: 0;width: 100%;height: 100vh;}.CanvasElementClass {width: 100%;height: 100%;}.Title {font-size: var(--FontH2);}.CodeBy {position: fixed;bottom: var(--GoldenRatioH7);left: var(--GoldenRatioW9);font-size: var(--FontParagraph);}.CodeBy span {display: inline-block;font-weight: var(--SemiBold);}.ScrollDown {position: absolute;bottom: var(--GoldenRatioH7);}.ScrollDown h1 {font-size: var(--FontParagraph);animation: ScrollDownAni 2.2s infinite alternate-reverse ease;}@keyframes ScrollDownAni {from {opacity: 0;transform: translateY(31%);}to {opacity: 1;transform: translateY(-31%);}}.Wrapper2 h1 {font-size: var(--FontH2);}.Wrapper2 h1 span {display: inline-flex;}@media (max-width: 1920px) {:root {--FontH1: 14.9536vw;--FontH2: 9.2421vw;--FontH3: 5.7119vw;--FontH4: 3.2697vw;--FontH5: 2.1817vw;--FontParagraph: 1.3484vw;--FontSubtitle: 0.8333vw;--GoldenRatioW1: 100vw;--GoldenRatioW2: 61.8046vw;--GoldenRatioW3: 38.1979vw;--GoldenRatioW4: 23.6078vw;--GoldenRatioW5: 14.5906vw;--GoldenRatioW6: 9.0177vw;--GoldenRatioW7: 5.5729vw;--GoldenRatioW8: 3.4442vw;--GoldenRatioW9: 2.1286vw;--GoldenRatioW10: 1.3151vw;--GoldenRatioW11: 0.8125vw;--GoldenRatioW12: 0.5020vw;--GoldenRatioW13: 0.3098vw;--GoldenRatioH1: 100vh;--GoldenRatioH2: 61.8046vh;--GoldenRatioH3: 38.1981vh;--GoldenRatioH4: 23.6074vh;--GoldenRatioH5: 14.5898vh;--GoldenRatioH6: 9.0166vh;--GoldenRatioH7: 5.5722vh;--GoldenRatioH8: 3.4435vh;--GoldenRatioH9: 2.1277vh;--GoldenRatioH10: 1.3148vh;--GoldenRatioH11: 0.8120vh;--GoldenRatioH12: 0.5018vh;--GoldenRatioH13: 0.3092vh;}}@media (max-width: 1080px) {:root {--ColorDark1: #f2f2f2;--ColorDark2: #ebebeb;--ColorDark3: #e3e3e3;--ColorLight3: #1f1f1f;--ColorLight2: #121212;--ColorLight1: #0d0d0d;--FontSubtitle: 1.333vw;--IconSize: calc(var(--FontSubtitle) * 2);}.Title {font-size: var(--FontH1);}.CodeBy {bottom: var(--GoldenRatioW7);left: var(--GoldenRatioW7);font-size: var(--FontH4);}.ScrollDown {bottom: var(--GoldenRatioW5);}.ScrollDown h1 {font-size: var(--FontH4);}.Wrapper2 h1 {font-size: var(--FontH1);}}@media (max-width: 480px) {:root {--FontH1: 59.8145vw;--FontH2: 36.9687vw;--FontH3: 22.8479vw;--FontH4: 13.0791vw;--FontH5: 8.7270vw;--FontParagraph: 5.3937vw;--FontSubtitle: 3.3333vw;--IconSize: calc(var(--FontSubtitle) * 2);--FontBG: 29.9072vw;}.Title {font-size: var(--FontH4);}.CodeBy {bottom: var(--GoldenRatioW5);left: auto;font-size: var(--FontParagraph);}.ScrollDown {bottom: var(--GoldenRatioW3);}.ScrollDown h1 {font-size: var(--FontParagraph);}.Wrapper2 h1 {font-size: var(--FontH4);}}
```

### Source File: `JS/App.js`
```js
function App(){let e=document.querySelector(".Title"),t=document.querySelector(".CodeBy"),o=document.querySelector(".ScrollDown"),a=document.querySelector(".TriggerClass"),n=document.querySelector(".Wrapper2"),r=document.querySelector(".CanvasElementClass"),i=(new THREE.Color("#ff375f"),new THREE.Color("#ffd60a")),s=new THREE.Color("#ffffff"),d=window.innerWidth,p=window.innerHeight;const c=new THREE.Scene,u=new THREE.WebGLRenderer({canvas:r,antialias:!0,autoSize:!0});u.setPixelRatio(window.devicePixelRatio),u.setSize(d,p);let w=d/p,l=new THREE.PerspectiveCamera(50,w,.1,1e3);l.position.setZ(31),addEventListener("resize",function(){d=window.innerWidth,p=window.innerHeight,u.setSize(d,p),l.aspect=d/p,l.updateProjectionMatrix()});const E=new THREE.PointLight(16772574,.7),h=new THREE.AmbientLight(16777215,.6);c.add(h);const y=(new THREE.TextureLoader).load("./Img/FrostTexture.jpg");y.wrapS=THREE.RepeatWrapping,y.wrapT=THREE.RepeatWrapping,y.anisotropy=u.capabilities.getMaxAnisotropy(),y.repeat.set(3,3);const m=new THREE.Mesh(new THREE.TorusGeometry(7,2.2,31,100),new THREE.MeshStandardMaterial({color:new THREE.Color("#cbb3ff"),bumpMap:y,roughnessMap:y,bumpScale:.007})),f=new THREE.Mesh(new THREE.TetrahedronGeometry(3.1,0),new THREE.MeshStandardMaterial({color:i,bumpMap:y,roughnessMap:y,bumpScale:.013}));c.add(f);const S=new THREE.Group;S.add(m),c.add(S),Array(400).fill().forEach(function(){const e=new THREE.Mesh(new THREE.SphereGeometry(.22,13,13),new THREE.MeshPhysicalMaterial({color:s,roughness:.13})),[t,o,a]=Array(3).fill().map(()=>THREE.MathUtils.randFloatSpread(220));e.position.set(t,o,a),e.castShadow=!0,e.receiveShadow=!0;const n=new THREE.Group;n.add(e),c.add(n),E.position.set(-22,22,-22),n.add(E),gsap.timeline({defaults:{duration:7,ease:"power3.inOut"},repeat:-1,repeatDelay:0,yoyo:1}).to(e.position,{z:"+=31",y:"+=31"},"<+=0.00").to(n.rotation,{y:.31*Math.PI,x:.13*Math.PI,z:.22*Math.PI},"<+=0.00")}),u.shadowMap.enabled=!0,u.shadowMap.type=THREE.PCFSoftShadowMap,E.castShadow=!0,E.shadow.mapSize.width=2200,E.shadow.mapSize.height=2200,E.shadow.camera.near=.5,E.shadow.camera.far=220,m.castShadow=!0,m.receiveShadow=!0,f.castShadow=!0,f.receiveShadow=!0,function e(){f.rotation.x-=.0022,f.rotation.y+=.013,u.render(c,l),requestAnimationFrame(e)}(),gsap.timeline({defaults:{duration:1.3,ease:"power3.inOut",stagger:{from:"end",amount:.7}}}).from(e,{xPercent:-31,opacity:0},"<+=0.00").from(t.querySelector("span"),{yPercent:31},"<+=0.00").to(t.querySelector("span"),{opacity:1},"<+=0.00").to(m.rotation,{x:1*-Math.PI},"<+=0.00"),gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:a,start:"0% 0%",end:"100% 0%",scrub:2.2,onUpdate:function(e){e.progress>.031?gsap.to(o.querySelector("span"),{opacity:0,duration:1.3,ease:"power3.out"}):gsap.to(o.querySelector("span"),{opacity:1,duration:1.3,ease:"power3.out"})}}}).to(e,{y:-700},"<+=0.00").to(o,{y:-310,opacity:0},"<+=0.00").from(n.querySelector("h1"),{opacity:0},"<+=0.00").from(n.querySelector("h1 span"),{yPercent:50},"<+=0.00").to(l,{fov:150,onUpdate:function(){l.updateProjectionMatrix()}},"<+=0.00").to(l.position,{z:50},"<+=0.00").to(l.rotation,{y:.13*Math.PI,z:.7*Math.PI},"<+=0.00").to(S.rotation,{y:2.2*Math.PI},"<+=0.00");const T=new THREE.Group;T.add(l),c.add(T),window.addEventListener("mousemove",function(e){let t=window.innerWidth,o=e.clientX,a=t/2-o;function n(e,t,o,a,n){return XÆAXii=t-o,iXÆAXi=a-n,Number(((e-o)*iXÆAXi/XÆAXii+n).toFixed(4))}a<0&&(a*=-1),iiXÆAX=n(t/2-o,t/2,0,1,0),XiiXÆA=n(a,t/2,0,1,0),gsap.timeline({defaults:{duration:1.3,ease:"power3.out",stagger:{from:"end",amount:.7}}}).to(m.rotation,{y:Math.PI*iiXÆAX/-3},"<+=0.00").to(T.rotation,{y:Math.PI*iiXÆAX/-13},"<+=0.00")})}window.onload=(()=>{App(),gsap.to("body",{opacity:1,duration:.5})});
```

### Source File: `index.html`
```html
<!DOCTYPE html>
<html lang="en">

<head>
  <title>Space Donut ThreeJS Animation</title>
  <meta name="description" content="Space Donut ThreeJS Animation Created By iCodeAyush.">
  <meta name="author" content="Ayush Shukla">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
  <!-- Main.CSS -->
  <link rel="stylesheet" href="CSS/main.css">
</head>

<body style="opacity: 0;">

  <!-----------------------------------TriggerClass----------------------------------->
  <div class="Wrapper TriggerClass">

    <!------------Canvas------------->
    <div class="CanvasWrap">
      <Canvas class="CanvasElementClass"></Canvas>
    </div>
    <!------------/Canvas------------->

    <!------------Title------------->
    <h1 class="Title">Space Donut</h1>
    <!------------/Title------------->

    <!------------CodeBy------------->
    <a class="CodeBy" target="_blank" href="https://icodeayush.github.io/">Code By <span>iCodeAyush</span></a>
    <!------------/CodeBy------------->

    <!------------ScrollDown------------->
    <div class="ScrollDown">
      <h1><span>Scroll Down</span></h1>
    </div>
    <!------------/ScrollDown------------->

  </div>
  <!-----------------------------------/TriggerClass----------------------------------->

  <!-----------------------------------Wrapper----------------------------------->
  <div class="Wrapper Wrapper2">
    <h1>THREE.<span>JS</span></h1>
  </div>
  <!-----------------------------------/Wrapper----------------------------------->

  <!-- THREE.JS -->
  <script src="https://cdn.jsdelivr.net/npm/three@0.139.0/build/three.min.js"></script>
  <!-- OrbitControls.js -->
  <script src="https://cdn.jsdelivr.net/npm/three@0.139.0/examples/js/controls/OrbitControls.js"></script>
  <!-- GSAP.js -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.9.1/gsap.min.js"></script>
  <!-- ScrollTrigger.js -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.9.1/ScrollTrigger.min.js"></script>
  <!-- App.js -->
  <script src="JS/App.js"></script>
</body>

</html>
```
