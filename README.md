# Portafolio 2026

Portafolio de **Mariana Fuentes** (Creación Digital, Universidad El Bosque).

Al inicio hay un estudio 3D con objetos estilo "clay" (como un render de Blender). Cada objeto abre una parte del portafolio:

| Objeto | Abre |
|---|---|
| Computador | UI/UX & Web |
| Poster | Posters & Publicidad |
| Celular | Creación de contenido |
| Cámara | Foto & Video |
| Estrella | 3D & Render |
| Cerezas / zapatillas de ballet | Sobre mí |
| Dona | Herramientas |
| Apple Watch | Contacto |
| Bola disco | Modo fiesta ✦ |

Los objetos se pueden arrastrar para girarlos. Al bajar, la cámara vuela hacia dentro del estudio.

## Estructura

```
index.html        → esqueleto: carga (Apple Watch), panel y visor
css/studio.css    → estilos (rosado, matcha, cereza)
js/data.js        → TODO el contenido: perfil, trabajos, carrera, herramientas y gustos
js/site.js        → secciones, panel de trabajos, visor, filtros
js/scene.js       → escena 3D (Three.js): objetos, vuelo, arrastrar, modo fiesta
```

## Verlo en local

Usa **Live Server** (clic derecho en `index.html` → *Open with Live Server*). Los módulos JS no funcionan si se abre con doble clic.

## Editar contenido

Todo está en `js/data.js`:

- **Perfil:** nombre, correo, celular, bio y foto.
- **Trabajos:** en cada capítulo, `works`. Pon `image: 'assets/img/mi-trabajo.jpg'` o `video: 'assets/videos/reel.mp4'`; `ratio` es la proporción (`'16/9'`, `'4/5'`…) y `full: true` la muestra sin recortes. Los trabajos sin imagen ni video no se muestran.
- **Herramientas:** lista `tools`.
- **Sobre mí:** lista `about.likes`.
