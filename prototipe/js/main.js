/* =====================================================================
   GameVault · main.js
   Código común a todas las páginas: datos, favoritos, tema claro/oscuro,
   tarjetas de juego, página de inicio y página de géneros.
   Se usa jQuery ($) para manipular el DOM, leer el JSON y animar.
   ===================================================================== */

// ---------- Constantes ----------
const GENEROS = ["Acción", "Aventura", "RPG", "Estrategia", "Simulación",
                 "Deportes", "Terror", "Carreras", "Supervivencia", "Mundo abierto"];

// Imagen de sustitución (SVG incrustado) por si falla la carga de una portada
const SIN_IMG = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900">' +
  '<rect width="600" height="900" fill="#252b4a"/>' +
  '<text x="300" y="450" fill="#9aa3c7" font-size="40" text-anchor="middle" font-family="sans-serif">Sin imagen</text></svg>');

// ¿El usuario prefiere menos animaciones? (accesibilidad)
const MENOS_MOVIMIENTO = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---------------------------------------------------------------------
   1. FAVORITOS (se guardan en localStorage como una lista de ids)
   --------------------------------------------------------------------- */
function getFavs() {
  try { return JSON.parse(localStorage.getItem("gv-favs")) || []; }
  catch (e) { return []; }
}

function esFav(id) {
  return getFavs().includes(id);
}

// Añade o quita un juego de favoritos. Devuelve true si queda como favorito.
function alternarFav(id, nombre) {
  let favs = getFavs();
  const yaEra = favs.includes(id);
  favs = yaEra ? favs.filter(x => x !== id) : favs.concat(id);
  try { localStorage.setItem("gv-favs", JSON.stringify(favs)); } catch (e) {}

  pintarFav(id, !yaEra);
  actualizarContadorFavs();
  aviso(nombre + (yaEra ? " se ha quitado de favoritos" : " se ha añadido a favoritos"));
  $(document).trigger("favsCambian");   // avisa a otras partes de la página
  return !yaEra;
}

// Actualiza el aspecto de todos los corazones de un juego
function pintarFav(id, activo) {
  $('.fav[data-id="' + id + '"]')
    .toggleClass("on", activo)
    .attr("aria-pressed", activo);
}

// Número que aparece junto a "Favoritos" en el menú
function actualizarContadorFavs() {
  const n = getFavs().length;
  $("#num-favs").text(n).toggleClass("d-none", n === 0);
}

// Mensaje emergente (toast de Bootstrap)
function aviso(texto) {
  if ($("#avisos").length === 0) {
    $("body").append('<div id="avisos" class="toast-container position-fixed bottom-0 end-0 p-3"></div>');
  }
  const $toast = $(
    '<div class="toast text-bg-dark border-0" role="status" aria-live="polite" aria-atomic="true">' +
    '<div class="d-flex"><div class="toast-body"></div>' +
    '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>' +
    '</div></div>');
  $toast.find(".toast-body").text(texto);   // .text() evita insertar HTML
  $("#avisos").append($toast);
  $toast.on("hidden.bs.toast", function () { $toast.remove(); });
  new bootstrap.Toast($toast[0], { delay: 2200 }).show();
}

// Un único manejador para TODOS los corazones, incluso los creados después
$(document).on("click", ".fav", function () {
  alternarFav(Number($(this).data("id")), String($(this).data("nombre")));
});


/* ---------------------------------------------------------------------
   2. DATOS: lectura del archivo JSON
   --------------------------------------------------------------------- */
function cargarJuegos(callback) {
  $.getJSON("data/videojuegos.json")
    .done(callback)
    .fail(function () {
      // Si el navegador bloquea el JSON (web abierta con doble clic), se usa la copia de respaldo
      if (window.JUEGOS_RESPALDO) {
        callback(window.JUEGOS_RESPALDO);
      } else {
        $("main").prepend(
          '<div class="alert alert-danger" role="alert">No se han podido cargar los datos. ' +
          'Abre la web con Live Server o desde GitHub Pages.</div>');
      }
    });
}

// Convierte un número a texto con coma decimal: 9.3 -> "9,3"
function nota(n, decimales = 1) {
  return n.toFixed(decimales).replace(".", ",");
}


// Precio orientativo en euros: 29.99 -> "29,99 €"; 0 -> "Gratis"
function precio(n) {
  return n === 0 ? "Gratis" : n.toFixed(2).replace(".", ",") + " €";
}


/* ---------------------------------------------------------------------
   3. TARJETA DE JUEGO (se reutiliza en inicio, catálogo y relacionados)
   --------------------------------------------------------------------- */
function tarjeta(j) {
  const fav = esFav(j.id);
  return `
    <div class="col">
      <article class="juego">
        <button type="button" class="fav ${fav ? "on" : ""}" data-id="${j.id}" data-nombre="${j.nombre}"
                aria-pressed="${fav}" aria-label="Favorito: ${j.nombre}">♥</button>
        <img src="${j.imagen}" alt="Portada de ${j.nombre}" width="600" height="900" loading="lazy"
             onerror="this.onerror=null;this.src=SIN_IMG">
        <div class="info">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <a class="titulo stretched-link" href="detalle.html?id=${j.id}">${j.nombre}</a>
            <span class="nota" title="Puntuación">${nota(j.puntuacion)}</span>
          </div>
          <small class="text-secondary d-block">${j.generos.join(", ")}</small>
          <span class="precio ${j.precio === 0 ? "gratis" : ""}">${precio(j.precio)}</span>
        </div>
      </article>
    </div>`;
}

// Pinta una lista de juegos dentro de un contenedor
function pintarTarjetas(selector, lista, vacio) {
  const html = lista.length
    ? lista.map(tarjeta).join("")
    : '<p class="col-12 text-secondary">' + vacio + '</p>';
  $(selector).html(html);
}


/* ---------------------------------------------------------------------
   4. PÁGINA DE INICIO
   --------------------------------------------------------------------- */

// Carrusel de Bootstrap con los juegos marcados como "destacado" en el JSON
function carrusel(destacados) {
  if (!destacados.length) return;
  let indicadores = "", diapositivas = "";
  destacados.forEach(function (j, i) {
    const activo = i === 0 ? "active" : "";
    indicadores += `<button type="button" data-bs-target="#carrusel" data-bs-slide-to="${i}"
        class="${activo}" ${i === 0 ? 'aria-current="true"' : ""} aria-label="Juego destacado ${i + 1}"></button>`;
    diapositivas += `
      <div class="carousel-item ${activo}">
        <img class="hero-img" src="${j.banner || j.imagen}" alt="Imagen promocional de ${j.nombre}"
             ${i === 0 ? "" : 'loading="lazy"'}>
        <div class="hero-cont">
          <span class="nota">Destacado</span>
          <h2 class="mt-2">${j.nombre}</h2>
          <p class="d-none d-md-block">${j.descripcion}</p>
          <a href="detalle.html?id=${j.id}" class="btn btn-gv">Ver ficha</a>
        </div>
      </div>`;
  });
  $("#hero").html(`
    <div id="carrusel" class="carousel slide hero" ${MENOS_MOVIMIENTO ? "" : 'data-bs-ride="carousel"'} data-bs-interval="6000">
      <div class="carousel-indicators">${indicadores}</div>
      <div class="carousel-inner">${diapositivas}</div>
      <button class="carousel-control-prev" type="button" data-bs-target="#carrusel" data-bs-slide="prev">
        <span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Anterior</span>
      </button>
      <button class="carousel-control-next" type="button" data-bs-target="#carrusel" data-bs-slide="next">
        <span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Siguiente</span>
      </button>
    </div>`);
}

// Cuenta animada de 0 hasta "destino" usando $.animate de jQuery
function contar($elemento, destino, decimales) {
  $({ n: 0 }).animate({ n: destino }, {
    duration: MENOS_MOVIMIENTO ? 0 : 1200,
    step: function (valor) { $elemento.text(nota(valor, decimales)); },
    complete: function () { $elemento.text(nota(destino, decimales)); }
  });
}

// Bloque de cifras: todo se calcula a partir del JSON
function cifras(js) {
  const plataformas = [...new Set(js.flatMap(j => j.plataformas))];
  const media = js.reduce((suma, j) => suma + j.puntuacion, 0) / js.length;
  const datos = [
    { valor: js.length,         dec: 0, texto: "juegos en el catálogo" },
    { valor: GENEROS.length,    dec: 0, texto: "géneros" },
    { valor: plataformas.length, dec: 0, texto: "familias de plataformas" },
    { valor: media,             dec: 1, texto: "nota media" }
  ];
  $("#cifras").html(datos.map(d =>
    `<div class="cifra"><strong class="num">0</strong><span>${d.texto}</span></div>`).join(""));
  $("#cifras .num").each(function (i) { contar($(this), datos[i].valor, datos[i].dec); });
}

function inicio(js) {
  carrusel(js.filter(j => j.destacado));
  cifras(js);

  const hoy = new Date().toISOString().slice(0, 10);   // fecha de hoy: "2026-12-13"

  // Los 6 mejor valorados (se copia el array con [...js] para no alterar el original)
  const populares = [...js].sort((a, b) => b.puntuacion - a.puntuacion).slice(0, 6);
  // Los 6 más recientes que ya han salido
  const ultimos = js.filter(j => j.fechaLanzamiento <= hoy)
                    .sort((a, b) => b.fechaLanzamiento.localeCompare(a.fechaLanzamiento)).slice(0, 6);
  // Los 6 mejor valorados lanzados antes de 2017 (sin repetir los que ya salen en "mejor valorados")
  const idsPopulares = populares.map(j => j.id);
  const clasicos = js.filter(j => j.fechaLanzamiento < "2017-01-01" && !idsPopulares.includes(j.id))
                     .sort((a, b) => b.puntuacion - a.puntuacion).slice(0, 6);

  pintarTarjetas("#populares", populares, "No hay juegos que mostrar.");
  pintarTarjetas("#ultimos", ultimos, "No hay juegos que mostrar.");
  pintarTarjetas("#clasicos", clasicos, "No hay juegos que mostrar.");

  $("#chips-generos").html(GENEROS.map(function (g) {
    const n = js.filter(j => j.generos.includes(g)).length;
    return `<a class="chip" href="catalogo.html?genero=${encodeURIComponent(g)}">${g} <span>${n}</span></a>`;
  }).join(""));
}


/* ---------------------------------------------------------------------
   5. PÁGINA DE GÉNEROS
   --------------------------------------------------------------------- */
function paginaGeneros(js) {
  const usados = [];   // portadas ya elegidas, para no repetir imagen en varios géneros
  $("#lista-generos").html(GENEROS.map(function (g) {
    const delGenero = js.filter(j => j.generos.includes(g))
                        .sort((a, b) => b.puntuacion - a.puntuacion);
    // Primer juego del género (de mayor a menor nota) que aún no se haya usado
    const elegido = delGenero.find(j => !usados.includes(j.id)) || delGenero[0];
    usados.push(elegido.id);
    const n = delGenero.length;
    return `
      <div class="col">
        <a class="genero" href="catalogo.html?genero=${encodeURIComponent(g)}">
          <img src="${elegido.imagen}" alt="" loading="lazy" onerror="this.onerror=null;this.src=SIN_IMG">
          <div class="genero-txt">
            <h2 class="h4">${g}</h2>
            <span>${n} ${n === 1 ? "juego" : "juegos"}</span>
            <small>Destacado: ${elegido.nombre} (${nota(elegido.puntuacion)})</small>
          </div>
        </a>
      </div>`;
  }).join(""));
}


/* ---------------------------------------------------------------------
   6. ARRANQUE COMÚN (cuando el documento está listo)
   --------------------------------------------------------------------- */
function aplicarTema(tema) {
  document.documentElement.setAttribute("data-bs-theme", tema);
  $("#tema").text(tema === "dark" ? "Modo claro" : "Modo oscuro");
}

$(function () {
  // Tema claro / oscuro con memoria
  let tema = document.documentElement.getAttribute("data-bs-theme") || "dark";
  aplicarTema(tema);
  $("#tema").on("click", function () {
    tema = tema === "dark" ? "light" : "dark";
    aplicarTema(tema);
    try { localStorage.setItem("gv-tema", tema); } catch (e) {}
  });

  actualizarContadorFavs();

  // Botón "volver arriba": aparece al bajar y sube con animación
  $("body").append('<button id="arriba" type="button" aria-label="Volver arriba">&#8593;</button>');
  $(window).on("scroll", function () { $("#arriba").toggleClass("visible", $(window).scrollTop() > 400); });
  $("#arriba").on("click", function () {
    $("html, body").animate({ scrollTop: 0 }, MENOS_MOVIMIENTO ? 0 : 400);
  });

  // Cada página arranca su propia carga de datos
  if ($("#hero").length)         cargarJuegos(inicio);
  if ($("#lista-generos").length) cargarJuegos(paginaGeneros);
});
