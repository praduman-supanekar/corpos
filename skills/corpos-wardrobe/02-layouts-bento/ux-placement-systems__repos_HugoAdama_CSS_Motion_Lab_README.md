/* SOURCE: genome-vault/ux-placement-systems/repos/HugoAdama_CSS_Motion_Lab/README.md */
# CSS Motion Lab

Catalogo interactivo y laboratorio de aprendizaje para consultar, calibrar, probar y copiar animaciones CSS puras con codigo HTML y CSS 100% coordinado.

- **Demo en vivo en GitHub Pages**: [https://hugoadama.github.io/CSS_Motion_Lab/](https://hugoadama.github.io/CSS_Motion_Lab/)
- **Repositorio**: [https://github.com/HugoAdama/CSS_Motion_Lab](https://github.com/HugoAdama/CSS_Motion_Lab)

## Tecnologias

- **Astro 5** (Generador de sitios estaticos de alto rendimiento).
- **HTML5 Semantico** y accesible (roles ARIA, estados `aria-pressed`, `aria-expanded`, elemento `dialog`).
- **CSS Nativo** (Variables CSS, Flexbox, Grid, keyframes acelerados por compositor, View Transitions API).
- **TypeScript / JavaScript Vanilla** (Cero dependencias pesadas, bus de eventos desacoplado, IntersectionObserver).

---

## Ejecutar en Local

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Ejecutar suite de pruebas de calidad
npm test
```

### Compilar para Produccion
```bash
npm run build
npm run preview
```

---

## Despliegue en GitHub Pages

El proyecto se despliega automaticamente mediante GitHub Actions configurado en `.github/workflows/deploy.yml` con Node.js 22 al hacer push a la rama `main`.