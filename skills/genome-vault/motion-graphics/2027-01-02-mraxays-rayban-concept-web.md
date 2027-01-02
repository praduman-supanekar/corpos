---
vault: motion-graphics
repo: mraxays/rayban-concept-web
stars: 9
ai_score: 8/10
query: gsap scrolltrigger website animation
url: https://github.com/mraxays/rayban-concept-web
harvested: 2027-01-02
---
# rayban-concept-web (motion-graphics · Score 8/10)
> Ray-Ban concept website add animation using shery js,GSAP 

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
# 🚀 Ray Ban 

This project is a website for showcasing the Ray Ban brand, created by [@mraxays](https://github.com/mraxays) . It features a modern design and includes sections for information about the brand, its services, portfolio of work, and contact details.

![Ray Ban Concept Web](https://github.com/mraxays/rayban-concept-web/assets/107102876/b850109b-12ad-40cd-aba7-4dd4312c7208)

## Project Link

🕵️ The website is live and can be accessed at [Ray Ban Concept Web](https://mraxays.github.io/rayban-concept-web/). 

## Project Structure

- **index.html**: The main HTML file containing the structure of the website.
- **assets/**
  - **css/**
    - **style.css**: The main CSS file for styling the website.
  - **img/**: Contains images used in the website.
  - **script.js**: JavaScript file for adding interactivity to the website.
- **README.md**: This file, providing an overview of the project.

## Getting Started

To view the website locally, follow these steps:

1. Clone the repository: `git clone https://github.com/mraxays/rayban-concept-web.git`
2. Open `index.html` in your web browser.

## Dependencies

- **GSAP**: Used for basic animations and scroll effects.
- **ScrollTrigger**: Plugin for GSAP, used for scroll-based animations.
- **Three.js**: Library for 3D effects.
- **Shery.js**: JavaScript library for animations and effects.

## ❤️ Social Media Links 

Connect with us on social media: <br><br>
 [![Instagram](https://img.shields.io/badge/Instagram-%23E4405F.svg?&style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/mraxays/)
 [![LinkedIn](https://img.shields.io/badge/LinkedIn-%230077B5.svg?&style=for-the-badge&logo=linkedin&logoColor=white)](https://in.linkedin.com/in/mraxays)

## Usage

Feel free to explore the website and customize it according to your needs. You can modify the HTML, CSS, and JavaScript files to add new features or change the design.

## ©️ Credits

- **Sheryians Coding School**: Designed of the project. [@asynchronousJavascriptor
](https://github.com/asynchronousJavascriptor)
## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.


## Extracted Code Structure & Patterns

### Source File: `assets/css/general-sans.css`
```css
/**
* @license
*
* Font Family: General Sans
* Designed by: Frode Helland
* URL: https://www.fontshare.com/fonts/general-sans
* © 2024 Indian Type Foundry
*
* General Sans Extralight 
* General Sans ExtralightItalic 
* General Sans Light 
* General Sans LightItalic 
* General Sans Regular 
* General Sans Italic 
* General Sans Medium 
* General Sans MediumItalic 
* General Sans Semibold 
* General Sans SemiboldItalic 
* General Sans Bold 
* General Sans BoldItalic 
* General Sans Variable (Variable font)
* General Sans VariableItalic (Variable font)

*
*/

/**
* This is a variable font
* You can control variable axes as shown below:
* font-variation-settings: wght 700.0;
*
* available axes:
'wght' (range from 200.0 to 700.0
*/
@font-face {
  font-family: "GeneralSans-Variable";
  src: url("../css/fonts/GeneralSans-Variable.woff2") format("woff2"),
    url("../css/fonts/GeneralSans-Variable.woff") format("woff"),
    url("../css/fonts/GeneralSans-Variable.ttf") format("truetype");
  font-weight: 200 700;
  font-display: swap;
  font-style: normal;
}
/**
* This is a variable font
* You can control variable axes as shown below:
* font-variation-settings: wght 700.0;
*
* available axes:
'wght' (range from 200.0 to 700.0
*/
@font-face {
  font-family: "GeneralSans-VariableItalic";
  src: url("../css/fonts/GeneralSans-VariableItalic.woff2") format("woff2"),
    url("../css/fonts/GeneralSans-VariableItalic.woff") format("woff"),
    url("../css/fonts/GeneralSans-VariableItalic.ttf") format("truetype");
  font-weight: 200 700;
  font-display: swap;
  font-style: italic;
}
@font-face {
  font-family: "Kajiro";
  src:url("../css/fonts/Kajiro.woff") format("woff");
  font-weight: 200 700;
  font-display: swap;
  font-style: italic;
}

```

### Source File: `assets/css/style.css`
```css
@import "general-sans.css";

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: "GeneralSans-Variable", sans-serif;
}

html,
body {
  height: 100%;
  width: 100%;
}

#main {
  width: 100%;
  height: 100vh;
  position: relative;
}

#back {
  width: 100%;
  height: 100vh;
}
#back img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}




.top {
  pointer-events: none;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
}

.workingarea {
  width: 80%;
  max-width: 1920px;
  margin: 0 auto;
  height: 100vh;
  position: relative;
  /* border: #fff 1px solid; */
}

nav {
  pointer-events: all;
  width: 100%;
  padding: 20px 0px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

nav .nav-left,
nav .nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

nav .nav-left a,
nav .nav-right a {
  text-decoration: none;
  text-transform: uppercase;
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 2.5px;
}

nav .nav-left img {
  height: 60px;
}

.hero {
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  display: flex;
  justify-content: space-between;
  transform: translate(0%, -50%);
  -webkit-transform: translate(0%, -50%);
  -moz-transform: translate(0%, -50%);
  -ms-transform: translate(0%, -50%);
  -o-transform: translate(0%, -50%);
}

.hero-left {
  min-width: 50%;
}
.hero-left .elem{
  height: 8vw;
  position: relative;
  overflow: hidden;
}

.hero-left .elem h1:nth-child(1){
  top: 0;
}
.hero-left .elem h1{
  position: absolute;
  top: 100%;
  left: 0;
  font-family: 'Kajiro';
  font-size: 9vw;
  line-height: 0.9;
  color: #fff;
}

.hero-left button{
  pointer-events: all;
  background-color: #fff;
  font-family: 'Kajiro';
  font-size: 2vw;
  letter-spacing: 2px;
  padding: 0.4vw 1.6vw;
  margin-top: 2.3vw;
  cursor: pointer;
}

.hero-right {
  display: flex;
  flex-direction: column;
  align-items: end;
  gap: 1vw;
  width: 25%;
  color: #fff;
}

.hero-right .imgdiv{
  width: 100%;
  height: 170px;
  margin-bottom: 30px;
  background-image:
  url('https://img.freepik.com/free-photo/studio-close-up-portrait-young-fresh-blonde-woman-brown-straw-poncho-wool-black-trendy-hat-round-glasses-looking-camera-green-leather-had-bag_273443-1121.jpg?t=st=1713463872~exp=1713467472~hmac=b95885b5ee5b8748d36cbad6545744b7874fb320a33df339e7655a882c360155&w=1060');
  background-size: cover;
  background-position: center;

}

.hero-right p{
  text-align: end;
  font-size: 14px;
  font-weight: 300;
}
```

### Source File: `assets/script.js`
```js
Shery.imageEffect("#back", {
  style: 1,
  //   debug:true,
  config: {
    a: { value: 2, range: [0, 30] },
    b: { value: 0.75, range: [-1, 1] },
    zindex: { value: -9996999, range: [-9999999, 9999999] },
    aspect: { value: 2.066376561504168 },
    ignoreShapeAspect: { value: true },
    shapePosition: { value: { x: 0, y: 0 } },
    shapeScale: { value: { x: 0.5, y: 0.5 } },
    shapeEdgeSoftness: { value: 0, range: [0, 0.5] },
    shapeRadius: { value: 0, range: [0, 2] },
    currentScroll: { value: 0 },
    scrollLerp: { value: 0.07 },
    gooey: { value: true },
    infiniteGooey: { value: true },
    growSize: { value: 4, range: [1, 15] },
    durationOut: { value: 1, range: [0.1, 5] },
    durationIn: { value: 1.5, range: [0.1, 5] },
    displaceAmount: { value: 0.5 },
    masker: { value: false },
    maskVal: { value: 1, range: [1, 5] },
    scrollType: { value: 0 },
    geoVertex: { range: [1, 64], value: 1 },
    noEffectGooey: { value: true },
    onMouse: { value: 1 },
    noise_speed: { value: 0.46, range: [0, 10] },
    metaball: { value: 0.2, range: [0, 2], _gsap: { id: 3 } },
    discard_threshold: { value: 0.5, range: [0, 1] },
    antialias_threshold: { value: 0, range: [0, 0.1] },
    noise_height: { value: 0.5, range: [0, 2] },
    noise_scale: { value: 10, range: [0, 100] },
  },

  gooey: true,
});

var elems = document.querySelectorAll(".elem");
elems.forEach(function (elem) {
  var h1s = elem.querySelectorAll("h1");
  var index = 0;
  var animating = false;

  document.querySelector("#main").addEventListener("click", function () {
    if (!animating) {
      animating = true;
      gsap.to(h1s[index], {
        top: "-=100%",
        ease: Expo.easeInOut,
        duration: 1,
        onComplete: function () {
          gsap.set(this._targets[0], { top: "100%" });
          animating = false;
        },
      });
      index === h1s.length - 1 ? (index = 0) : index++;
      gsap.to(h1s[index], {
        top: "-=100%",
        ease: Expo.easeInOut,
        duration: 1,
      });
    }
  });
});

```
