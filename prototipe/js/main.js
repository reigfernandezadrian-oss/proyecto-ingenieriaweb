/* =====================================================================
   GameVault · main.js
   Código común a todas las páginas: datos, favoritos, tema claro/oscuro,
   tarjetas de juego, página de inicio y página de géneros.
   Se usa jQuery ($) para manipular el DOM, leer el JSON y animar.
   ===================================================================== */

// ---------- Constantes ----------
// Lista de géneros: se calcula sola a partir del JSON (ver normalizar), así que
// basta con escribir un género nuevo en un juego para que aparezca en toda la web.
let GENEROS = [];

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
   1b. CARRITO DE COMPRA (ficticio: no hay pagos ni servidor)
   Se guarda en localStorage como una lista de {id, cant}
   --------------------------------------------------------------------- */
function getCarro() {
  try { return JSON.parse(localStorage.getItem("gv-carro")) || []; }
  catch (e) { return []; }
}

function guardarCarro(carro) {
  try { localStorage.setItem("gv-carro", JSON.stringify(carro)); } catch (e) {}
  actualizarContadorCarro();
}

// Suma una unidad (máximo 9 por juego)
function anadirAlCarro(id, nombre) {
  const carro = getCarro();
  const linea = carro.find(x => x.id === id);
  if (linea) linea.cant = Math.min(linea.cant + 1, 9);
  else carro.push({ id: id, cant: 1 });
  guardarCarro(carro);
  aviso(nombre + " se ha añadido al carrito");
}

// Número de unidades junto a "Carrito" en el menú
function actualizarContadorCarro() {
  const n = getCarro().reduce((suma, x) => suma + x.cant, 0);
  $("#num-carro").text(n).toggleClass("d-none", n === 0);
}

$(document).on("click", ".add-carro", function () {
  anadirAlCarro(Number($(this).data("id")), String($(this).data("nombre")));
});


/* ---------------------------------------------------------------------
   2. DATOS: lectura del archivo JSON
   --------------------------------------------------------------------- */
function cargarJuegos(callback) {
  // Cualquier fuente de datos pasa por normalizar() antes de usarse
  function listo(datos) { callback(normalizar(JSON.parse(JSON.stringify(datos)))); }

  // cache:false añade un parámetro a la URL para no leer una copia antigua guardada por el navegador
  $.ajax({ url: "data/videojuegos.json", dataType: "json", cache: false })
    .done(listo)
    .fail(function () {
      // Si el navegador bloquea el JSON (web abierta con doble clic), se usa la copia de respaldo
      if (window.JUEGOS_RESPALDO) {
        listo(window.JUEGOS_RESPALDO);
      } else {
        $("main").prepend(
          '<div class="alert alert-danger" role="alert">No se han podido cargar los datos. ' +
          'Abre la web con Live Server o desde GitHub Pages.</div>');
      }
    });
}

// Convierte el nombre de una plataforma en su familia: "PS5" y "PlayStation 5" -> "PlayStation"
function familiaPlataforma(texto) {
  const t = String(texto).toLowerCase();
  if (t.includes("playstation") || /^ps\d?$/.test(t.trim())) return "PlayStation";
  if (t.includes("xbox"))                                      return "Xbox";
  if (t.includes("switch") || t.includes("nintendo"))          return "Nintendo";
  if (t.includes("android") || t.includes("ios") || t.includes("móvil") || t.includes("movil")) return "Móvil";
  if (t.includes("pc") || t.includes("windows") || t.includes("steam"))                         return "PC";
  return String(texto).trim();
}

// Convierte "Un jugador / Multijugador" en ["Un jugador", "Multijugador"]
function aLista(valor) {
  if (Array.isArray(valor)) return valor.map(x => String(x).trim()).filter(Boolean);
  if (!valor) return [];
  return String(valor).split(/[\/,]/).map(x => x.trim()).filter(Boolean);
}

// Deja todos los juegos con el mismo formato, aunque el JSON se haya escrito con pequeñas
// diferencias (modo como texto, "fecha_lanzamiento", plataformas con otro nombre...).
function normalizar(js) {
  js.forEach(function (j) {
    j.fechaLanzamiento = j.fechaLanzamiento || j.fecha_lanzamiento || "";
    j.generos     = [...new Set(aLista(j.generos))];
    j.plataformas = [...new Set(aLista(j.plataformas).map(familiaPlataforma))];
    j.modo        = aLista(j.modo);
    j.galeria     = aLista(j.galeria);
    j.trailer     = j.trailer || "";
    j.puntuacion  = Number(j.puntuacion) || 0;
    j.precio      = (j.precio === undefined || j.precio === null || isNaN(Number(j.precio))) ? null : Number(j.precio);
  });

  // Géneros que existen en el catálogo, de más a menos juegos
  const cuenta = {};
  js.forEach(j => j.generos.forEach(g => cuenta[g] = (cuenta[g] || 0) + 1));
  GENEROS = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a] || a.localeCompare(b, "es"));
  return js;
}

// Convierte un número a texto con coma decimal: 9.3 -> "9,3"
function nota(n, decimales = 1) {
  return n.toFixed(decimales).replace(".", ",");
}


// Precio orientativo en euros: 29.99 -> "29,99 €"; 0 -> "Gratis"
function precio(n) {
  if (n === null) return "Precio por confirmar";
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
          <div class="pie-tarjeta">
            <span class="precio ${j.precio === 0 ? "gratis" : ""}">${precio(j.precio)}</span>
            ${j.precio === null ? "" : `<button type="button" class="add-carro btn btn-sm btn-gv" data-id="${j.id}"
                data-nombre="${j.nombre}" aria-label="Añadir ${j.nombre} al carrito">Añadir</button>`}
          </div>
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
  const ultimos = js.filter(j => j.fechaLanzamiento && j.fechaLanzamiento <= hoy)
                    .sort((a, b) => b.fechaLanzamiento.localeCompare(a.fechaLanzamiento)).slice(0, 6);
  // Los 6 mejor valorados lanzados antes de 2017 (sin repetir los que ya salen en "mejor valorados")
  const idsPopulares = populares.map(j => j.id);
  const clasicos = js.filter(j => j.fechaLanzamiento && j.fechaLanzamiento < "2017-01-01" && !idsPopulares.includes(j.id))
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
   5b. AMBIENTE NAVIDEÑO (del 1 de diciembre al 6 de enero)
   Luces, copos de nieve, gorro en el logo y una franja con cupón.
   Se puede forzar con ?navidad=1 (o quitar con ?navidad=0) y desde el pie de página.
   --------------------------------------------------------------------- */
function esTemporadaNavidena() {
  const hoy = new Date();
  return hoy.getMonth() === 11 || (hoy.getMonth() === 0 && hoy.getDate() <= 6);
}

function navidadActiva() {
  const param = new URLSearchParams(location.search).get("navidad");
  try {
    if (param === "1" || param === "0") localStorage.setItem("gv-navidad", param);
    const pref = localStorage.getItem("gv-navidad");
    if (pref === "1") return true;
    if (pref === "0") return false;
  } catch (e) {}
  return esTemporadaNavidena();
}

function adornosNavidad() {
  $("body").addClass("navidad");

  // Luces bajo el menú
  $("header").append('<div class="luces" aria-hidden="true"></div>');

  // Gorro de Papá Noel sobre el logo
  $(".brand").append(
    '<svg class="gorro" viewBox="0 0 40 30" width="30" height="22" aria-hidden="true">' +
    '<path d="M4 26C6 10 18 2 32 6c-4 4-6 12-4 20z" fill="#e63946"/>' +
    '<rect x="2" y="23" width="30" height="7" rx="3.5" fill="#fff"/>' +
    '<circle cx="33" cy="6" r="4.5" fill="#fff"/></svg>');

  // Franja con el cupón (se puede cerrar y no vuelve a salir en esta sesión)
  let cerrada = false;
  try { cerrada = sessionStorage.getItem("gv-franja") === "1"; } catch (e) {}
  if (!cerrada) {
    const $franja = $(
      '<div class="franja-navidad" role="note">' +
      '<span>Felices fiestas: usa el cupón <strong>NAVIDAD15</strong> en tu carrito y llévate un 15&nbsp;% de descuento. ' +
      '<a href="carrito.html">Ir al carrito</a></span>' +
      '<button type="button" class="btn-close btn-close-white" aria-label="Cerrar aviso"></button></div>');
    $franja.find("button").on("click", function () {
      try { sessionStorage.setItem("gv-franja", "1"); } catch (e) {}
      $franja.slideUp(MENOS_MOVIMIENTO ? 0 : 200);
    });
    $("header").after($franja);
  }

  // Mensaje en el pie
  $("footer .container").prepend('<p class="felicitacion mb-2">Felices fiestas de parte del equipo de GameVault</p>');

  // Nieve (solo si el usuario no ha pedido reducir el movimiento)
  if (!MENOS_MOVIMIENTO) {
    const copos = [];
    for (let i = 0; i < 32; i++) {
      const tam = 3 + Math.random() * 5;
      copos.push('<span class="copo" style="left:' + (Math.random() * 100).toFixed(1) + '%;' +
        'width:' + tam.toFixed(1) + 'px;height:' + tam.toFixed(1) + 'px;' +
        'animation-duration:' + (9 + Math.random() * 9).toFixed(1) + 's,' + (3 + Math.random() * 3).toFixed(1) + 's;' +
        'animation-delay:-' + (Math.random() * 15).toFixed(1) + 's,-' + (Math.random() * 4).toFixed(1) + 's;' +
        'opacity:' + (0.5 + Math.random() * 0.5).toFixed(2) + '"></span>');
    }
    $("body").append('<div id="nieve" aria-hidden="true">' + copos.join("") + '</div>');
  }
}

function quitarAdornosNavidad() {
  $("body").removeClass("navidad");
  $(".luces, .gorro, .franja-navidad, .felicitacion, #nieve").remove();
}

function botonNavidad() {
  const $b = $("#btn-navidad");
  if (!esTemporadaNavidena() && !$("body").hasClass("navidad")) return;   // fuera de temporada solo aparece si se forzó
  $b.removeClass("d-none").text($("body").hasClass("navidad") ? "Quitar adornos navideños" : "Poner adornos navideños");
}

$(document).on("click", "#btn-navidad", function () {
  const activar = !$("body").hasClass("navidad");
  try { localStorage.setItem("gv-navidad", activar ? "1" : "0"); } catch (e) {}
  if (activar) adornosNavidad(); else quitarAdornosNavidad();
  botonNavidad();
});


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
  actualizarContadorCarro();
  if (navidadActiva()) adornosNavidad();
  botonNavidad();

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

// Si algo falla al construir la ficha, se muestra un aviso en lugar de una página vacía
window.addEventListener("error", function () {
  const $d = $("#detalle");
  if ($d.length && !$d.children().length) {
    $d.html('<div class="alert alert-danger">No se ha podido mostrar esta ficha. <a href="catalogo.html">Volver al catálogo</a></div>');
  }
});
