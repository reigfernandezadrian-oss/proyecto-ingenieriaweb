# GameVault

Catálogo de videojuegos. Proyecto final de **Ingeniería Web I** (Universidad Alfonso X el Sabio).

**Tecnologías:** HTML5, CSS3, JavaScript, jQuery 3.7.1, Bootstrap 5.3.3 y JSON.

## Cómo verla

- **En línea:** GitHub Pages (la URL está en la documentación PDF).
- **En local:** abrir la carpeta con *Live Server* (VS Code) o con `python -m http.server` y entrar en `http://localhost:8000`.
- **Con doble clic en `index.html`:** también funciona; el navegador bloquea la lectura del JSON y la web usa la copia `data/videojuegos-respaldo.js`.

## Estructura

```
index.html · catalogo.html · detalle.html · generos.html · sobre-nosotros.html
css/      style.css (estilos) · responsive.css (adaptación por tamaños)
js/       main.js (común) · catalogo.js · detalle.js · contacto.js
data/     videojuegos.json (fuente de datos) · videojuegos-respaldo.js
images/   logo.svg · favicon.svg · juegos/ (portadas) · banners/
vendor/   Bootstrap y jQuery (copias locales)
```

## Añadir o editar juegos

1. Editar `data/videojuegos.json` (y añadir la portada en `images/juegos/`).
2. Si se quiere mantener el respaldo para doble clic, copiar el contenido del JSON dentro de `data/videojuegos-respaldo.js` con el formato `window.JUEGOS_RESPALDO = [ ... ];`.
