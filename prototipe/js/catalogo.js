/* =====================================================================
   GameVault · catalogo.js
   Catálogo con búsqueda, filtros y ordenación en tiempo real.
   ===================================================================== */
$(function () {
  cargarJuegos(function (js) {
    const params = new URLSearchParams(location.search);

    // 1) Rellenar los desplegables con los datos
    GENEROS.forEach(g => $("#fg").append(new Option(g, g)));
    [...new Set(js.flatMap(j => j.plataformas))].sort()
      .forEach(p => $("#fp").append(new Option(p, p)));

    // 2) Valores iniciales que llegan por la URL (por ejemplo ?genero=RPG)
    $("#q").val(params.get("q") || "");
    if (GENEROS.includes(params.get("genero"))) $("#fg").val(params.get("genero"));
    if (["puntuacion", "nombre", "fecha", "precio"].includes(params.get("orden"))) $("#orden").val(params.get("orden"));
    if (params.get("favoritos") === "1") $("#solofav").prop("checked", true);

    // 3) Filtrar, ordenar y pintar
    function pintar() {
      const texto   = $("#q").val().trim().toLowerCase();
      const genero  = $("#fg").val();
      const plataf  = $("#fp").val();
      const orden   = $("#orden").val();
      const minimo  = Number($("#nota-min").val());
      const soloFav = $("#solofav").is(":checked");
      const maxPrecio = Number($("#precio-max").val());   // 70 = sin límite

      $("#nota-min-valor").text(nota(minimo));
      $("#precio-max-valor").text(maxPrecio >= 70 ? "sin límite" : precio(maxPrecio));

      const resultado = js.filter(j =>
        (!texto  || j.nombre.toLowerCase().includes(texto) || j.desarrolladora.toLowerCase().includes(texto)) &&
        (!genero || j.generos.includes(genero)) &&
        (!plataf || j.plataformas.includes(plataf)) &&
        j.puntuacion >= minimo &&
        (maxPrecio >= 70 || j.precio <= maxPrecio) &&
        (!soloFav || esFav(j.id)));

      if (orden === "nombre")      resultado.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      else if (orden === "precio") resultado.sort((a, b) => a.precio - b.precio || b.puntuacion - a.puntuacion);
      else if (orden === "fecha")  resultado.sort((a, b) => b.fechaLanzamiento.localeCompare(a.fechaLanzamiento));
      else                         resultado.sort((a, b) => b.puntuacion - a.puntuacion);

      $("#contador").text(resultado.length + (resultado.length === 1 ? " resultado" : " resultados"));

      // Mensaje adaptado a la situación cuando no hay resultados
      let vacio = "Ningún juego coincide con los filtros. Prueba a pulsar «Limpiar filtros».";
      if (soloFav && getFavsVacios()) vacio = "Todavía no tienes favoritos. Pulsa el corazón de cualquier juego para guardarlo aquí.";

      pintarTarjetas("#resultados", resultado, vacio);
      if (!MENOS_MOVIMIENTO) $("#resultados").hide().fadeIn(150);
    }

    function getFavsVacios() { return getFavs().length === 0; }

    // 4) Eventos: cada cambio vuelve a pintar
    $("#q, #nota-min, #precio-max").on("input", pintar);
    $("#fg, #fp, #orden, #solofav").on("change", pintar);
    $(document).on("favsCambian", function () {
      if ($("#solofav").is(":checked")) pintar();   // al quitar un favorito, desaparece de la lista
    });
    $("#limpiar").on("click", function () {
      $("#q").val("");
      $("#fg, #fp").val("");
      $("#orden").val("puntuacion");
      $("#nota-min").val(0);
      $("#precio-max").val(70);
      $("#solofav").prop("checked", false);
      pintar();
    });

    pintar();
  });
});
