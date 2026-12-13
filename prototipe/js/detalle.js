/* =====================================================================
   GameVault · detalle.js
   Ficha de un juego. El juego se elige con el parámetro de la URL:
   detalle.html?id=4  ->  Elden Ring
   ===================================================================== */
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

    const fecha = new Date(j.fechaLanzamiento + "T00:00:00")
      .toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
    const fondo = j.banner || j.imagen;   // imagen de fondo de la cabecera

    // Juegos relacionados: los que comparten más géneros con este
    const relacionados = js
      .filter(x => x.id !== j.id)
      .map(x => ({ juego: x, comunes: x.generos.filter(g => j.generos.includes(g)).length }))
      .filter(x => x.comunes > 0)
      .sort((a, b) => b.comunes - a.comunes || b.juego.puntuacion - a.juego.puntuacion)
      .slice(0, 6)
      .map(x => x.juego);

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
            <dt>Desarrolladora</dt><dd>${j.desarrolladora}</dd>
            <dt>Lanzamiento</dt><dd>${fecha}</dd>
            <dt>Precio orientativo</dt><dd>${precio(j.precio)}</dd>
            <dt>Plataformas</dt><dd>${j.plataformas.join(", ")}</dd>
            <dt>Modo de juego</dt><dd>${(j.modo || []).join(", ")}</dd>
          </dl>
        </section>
      </div>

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
  });
});
