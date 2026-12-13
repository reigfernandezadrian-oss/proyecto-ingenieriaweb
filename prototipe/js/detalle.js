/* =====================================================================
   GameVault · detalle.js
   Ficha de un juego. El juego se elige con el parámetro de la URL:
   detalle.html?id=4  ->  Elden Ring
   Incluye: carrito, galería con visor ampliado, tráiler y relacionados.
   ===================================================================== */

// Extrae el identificador de un vídeo de YouTube a partir de un enlace o del propio id
function idYoutube(texto) {
  const t = String(texto || "").trim();
  const m = t.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  if (m) return m[1];
  return /^[\w-]{11}$/.test(t) ? t : "";
}

// Comprueba qué imágenes de la galería existen de verdad y avisa con la lista de las válidas
function comprobarImagenes(rutas, cuandoAcabe) {
  const validas = [];
  let pendientes = rutas.length;
  if (pendientes === 0) { cuandoAcabe([]); return; }
  function fin() {
    pendientes--;
    if (pendientes === 0) cuandoAcabe(validas.filter(Boolean));
  }
  rutas.forEach(function (ruta, i) {
    const img = new Image();
    img.onload  = function () { validas[i] = ruta; fin(); };
    img.onerror = fin;
    img.src = ruta;
  });
}

$(function () {
  cargarJuegos(function (js) {
    const id = Number(new URLSearchParams(location.search).get("id"));
    const j = js.find(x => x.id === id);

    // Si el id no existe, se avisa y se ofrece volver
    if (!j) {
      $("#detalle").html('<div class="alert alert-warning">Juego no encontrado. <a href="catalogo.html">Volver al catálogo</a></div>');
      return;
    }

    // Título de la pestaña y descripción adaptados al juego
    document.title = j.nombre + " | GameVault";
    $('meta[name="description"]').attr("content", j.nombre + ": " + j.descripcion);

    const fecha = j.fechaLanzamiento
      ? new Date(j.fechaLanzamiento + "T00:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })
      : "Fecha por confirmar";
    const fondo = encodeURI(j.banner || j.imagen);   // imagen de fondo de la cabecera

    // Juegos relacionados: los que comparten más géneros con este
    const relacionados = js
      .filter(x => x.id !== j.id)
      .map(x => ({ juego: x, comunes: x.generos.filter(g => j.generos.includes(g)).length }))
      .filter(x => x.comunes > 0)
      .sort((a, b) => b.comunes - a.comunes || b.juego.puntuacion - a.juego.puntuacion)
      .slice(0, 6)
      .map(x => x.juego);

    // Tráiler: vídeo incrustado si hay enlace en el JSON; si no, botón de búsqueda en YouTube
    const video = idYoutube(j.trailer);
    const busqueda = "https://www.youtube.com/results?search_query=" + encodeURIComponent(j.nombre + " tráiler oficial");
    const htmlTrailer = video
      ? `<div class="ratio ratio-16x9 trailer">
           <iframe src="https://www.youtube-nocookie.com/embed/${video}" title="Tráiler de ${j.nombre}"
                   loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
         </div>`
      : `<div class="sin-trailer">
           <p class="mb-3">Esta ficha todavía no tiene un tráiler incrustado.</p>
           <a class="btn btn-outline-secondary" href="${busqueda}" target="_blank" rel="noopener">Buscar el tráiler en YouTube</a>
         </div>`;

    $("#detalle").html(`
      <nav aria-label="Ruta de navegación" class="mb-3">
        <ol class="breadcrumb mb-0">
          <li class="breadcrumb-item"><a href="index.html">Inicio</a></li>
          <li class="breadcrumb-item"><a href="catalogo.html">Catálogo</a></li>
          <li class="breadcrumb-item active" aria-current="page">${j.nombre}</li>
        </ol>
      </nav>

      <section class="cabecera">
        <div class="fondo ${j.banner ? "con-banner" : ""}" style="background-image:url('${fondo}')"></div>
        <div class="row g-4 align-items-end cabecera-cont">
          <div class="col-6 col-sm-4 col-lg-3">
            <img class="portada-det" src="${j.imagen}" alt="Portada de ${j.nombre}" width="600" height="900"
                 onerror="this.onerror=null;this.src=SIN_IMG">
          </div>
          <div class="col-12 col-sm-8 col-lg-9">
            <p class="mb-2">${j.generos.map(g => `<a class="chip chip-sm" href="catalogo.html?genero=${encodeURIComponent(g)}">${g}</a>`).join(" ")}</p>
            <h1 class="mb-3">${j.nombre}</h1>
            <div class="d-flex align-items-center gap-3 flex-wrap">
              <span class="nota nota-grande" title="Puntuación sobre 10">${nota(j.puntuacion)} / 10</span>
              <span class="precio precio-grande ${j.precio === 0 ? "gratis" : ""}" title="Precio orientativo">${precio(j.precio)}</span>
              ${j.precio === null ? "" : '<button id="btn-carro" class="btn btn-light fw-semibold" type="button">Añadir al carrito</button>'}
              <button id="btn-fav" class="btn btn-gv" type="button"></button>
            </div>
          </div>
        </div>
      </section>

      <div class="row g-4 mt-1">
        <section class="col-12 col-lg-7" aria-labelledby="t-sinopsis">
          <h2 id="t-sinopsis" class="h4">Sobre el juego</h2>
          <p class="lead">${j.descripcion}</p>
          <h2 class="h6 mt-4 mb-2">Puntuación</h2>
          <div class="progress" role="progressbar" aria-label="Puntuación de ${j.nombre}"
               aria-valuenow="${j.puntuacion}" aria-valuemin="0" aria-valuemax="10">
            <div class="progress-bar barra-nota" style="width:0%"></div>
          </div>
        </section>
        <section class="col-12 col-lg-5" aria-labelledby="t-datos">
          <h2 id="t-datos" class="h4">Ficha técnica</h2>
          <dl class="ficha">
            <dt>Desarrolladora</dt><dd>${j.desarrolladora}${j.editora ? " · Editora: " + j.editora : ""}</dd>
            <dt>Lanzamiento</dt><dd>${fecha}</dd>
            <dt>Precio orientativo</dt><dd>${precio(j.precio)}</dd>
            <dt>Plataformas</dt><dd>${j.plataformas.join(", ")}</dd>
            <dt>Modo de juego</dt><dd>${j.modo.length ? j.modo.join(", ") : "Sin datos"}</dd>
          </dl>
        </section>
      </div>

      <section id="galeria" class="seccion" aria-labelledby="t-galeria" hidden>
        <h2 id="t-galeria" class="h4 mb-3">Galería</h2>
        <div id="miniaturas" class="row row-cols-2 row-cols-md-3 g-3"></div>
      </section>

      <section class="seccion" aria-labelledby="t-trailer">
        <h2 id="t-trailer" class="h4 mb-3">Tráiler</h2>
        ${htmlTrailer}
      </section>

      <section class="seccion" aria-labelledby="t-rel">
        <h2 id="t-rel" class="h4 mb-3">Si te gusta este juego</h2>
        <div id="relacionados" class="row row-cols-2 row-cols-md-3 row-cols-xl-6 g-3"></div>
      </section>`);

    pintarTarjetas("#relacionados", relacionados, "No hay juegos relacionados.");

    // La barra de puntuación se llena con una animación de jQuery
    $(".barra-nota").animate({ width: (j.puntuacion * 10) + "%" }, MENOS_MOVIMIENTO ? 0 : 900);

    // Botón de favoritos de la ficha
    function textoBoton() {
      $("#btn-fav").text(esFav(j.id) ? "Quitar de favoritos" : "Añadir a favoritos");
    }
    textoBoton();
    $("#btn-fav").on("click", function () {
      alternarFav(j.id, j.nombre);
      textoBoton();
    });

    // Botón de carrito
    $("#btn-carro").on("click", function () { anadirAlCarro(j.id, j.nombre); });

    // ---------- Galería: banner + imágenes de la galería que existan de verdad ----------
    const candidatas = [...new Set(j.galeria.concat(j.banner ? [j.banner] : []))].filter(r => r !== j.imagen);
    comprobarImagenes(candidatas, function (imagenes) {
      if (!imagenes.length) return;      // sin imágenes válidas, la sección sigue oculta

      $("#miniaturas").html(imagenes.map((ruta, i) => `
        <div class="col">
          <button type="button" class="miniatura" data-indice="${i}" aria-label="Ampliar imagen ${i + 1} de ${j.nombre}">
            <img src="${ruta}" alt="Imagen ${i + 1} de ${j.nombre}" loading="lazy">
          </button>
        </div>`).join(""));
      $("#galeria").prop("hidden", false);

      // Visor ampliado: ventana modal de Bootstrap con un carrusel dentro
      $("body").append(`
        <div class="modal fade" id="visor" tabindex="-1" aria-label="Galería de ${j.nombre}" aria-hidden="true">
          <div class="modal-dialog modal-xl modal-dialog-centered">
            <div class="modal-content bg-black">
              <div class="modal-header border-0">
                <h2 class="modal-title h6 text-white">${j.nombre}</h2>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
              </div>
              <div id="carrusel-visor" class="carousel slide" data-bs-interval="false">
                <div class="carousel-inner">
                  ${imagenes.map((ruta, i) => `
                  <div class="carousel-item ${i === 0 ? "active" : ""}">
                    <img class="d-block w-100 visor-img" src="${ruta}" alt="Imagen ${i + 1} de ${j.nombre}">
                  </div>`).join("")}
                </div>
                ${imagenes.length > 1 ? `
                <button class="carousel-control-prev" type="button" data-bs-target="#carrusel-visor" data-bs-slide="prev">
                  <span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Anterior</span>
                </button>
                <button class="carousel-control-next" type="button" data-bs-target="#carrusel-visor" data-bs-slide="next">
                  <span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Siguiente</span>
                </button>` : ""}
              </div>
            </div>
          </div>
        </div>`);

      // Al pulsar una miniatura se abre el visor justo en esa imagen
      $("#miniaturas").on("click", ".miniatura", function () {
        const i = Number($(this).data("indice"));
        $("#carrusel-visor .carousel-item").removeClass("active").eq(i).addClass("active");
        bootstrap.Modal.getOrCreateInstance($("#visor")[0]).show();
      });
    });
  });
});
