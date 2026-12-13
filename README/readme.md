# GameVault

Catálogo de videojuegos. Proyecto final de **Ingeniería Web I** (Universidad Alfonso X el Sabio).

**Tecnologías:** HTML5, CSS3, JavaScript, jQuery 3.7.1, Bootstrap 5.3.3 y JSON.

## Cómo verla

- **En línea:** GitHub Pages (la URL está en la documentación PDF).
- **En local:** abrir la carpeta con *Live Server* (VS Code) o con `python -m http.server` y entrar en `http://localhost:8000`.
- **Con doble clic en `index.html`:** también funciona; el navegador bloquea la lectura del JSON y la web usa la copia `data/videojuegos-respaldo.js`.

## Extras

- **Carrito ficticio** con pago simulado. Cupones de ejemplo: `UAX10` (10 %) y `NAVIDAD15` (15 %).
- **Ambiente navideño** del 1 de diciembre al 6 de enero. Se puede quitar o poner desde el pie, o con `?navidad=0` / `?navidad=1`.

## Estructura

```
index.html · catalogo.html · detalle.html · generos.html · carrito.html · sobre-nosotros.html
css/      style.css (estilos) · responsive.css (adaptación por tamaños)
js/       main.js (común) · catalogo.js · detalle.js · carrito.js · contacto.js
data/     videojuegos.json (fuente de datos) · videojuegos-respaldo.js
images/   logo.svg · favicon.svg · juegos/ (portadas) · banners/
vendor/   Bootstrap y jQuery (copias locales)
```

## Añadir o editar juegos

1. Editar `data/videojuegos.json` y poner la portada en `images/juegos/`. Los géneros, las plataformas (PS5, Switch, Android... se agrupan solas), el modo de juego y las fechas se normalizan al cargar.
2. Opcional: `"galeria": ["images/juegos/x1.jpg", ...]` (solo se muestran las imágenes que existan) y `"trailer": "https://www.youtube.com/watch?v=..."`.
3. El respaldo `data/videojuegos-respaldo.js` (para abrir la web con doble clic) se regenera con el script de construcción; si no lo usas, copia el JSON dentro con el formato `window.JUEGOS_RESPALDO = [ ... ];`.

### URL
- https://reigfernandezadrian-oss.github.io/proyecto-ingenieriaweb/