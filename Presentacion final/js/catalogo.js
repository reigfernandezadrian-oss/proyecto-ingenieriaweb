$(function () {
  cargarJuegos(function (js) {
    const p = new URLSearchParams(location.search);
    GENEROS.forEach(g => $("#fg").append(new Option(g, g)));
    [...new Set(js.flatMap(j => j.plataformas))].sort().forEach(x => $("#fp").append(new Option(x, x)));
    $("#q").val(p.get("q") || "");
    if (GENEROS.includes(p.get("genero"))) $("#fg").val(p.get("genero"));

    function pintar() {
      const q = $("#q").val().trim().toLowerCase(), g = $("#fg").val(), pl = $("#fp").val(), o = $("#orden").val(), soloFav = $("#solofav").is(":checked");
      const r = js.filter(j =>
        (!q || j.nombre.toLowerCase().includes(q) || j.desarrolladora.toLowerCase().includes(q)) &&
        (!g || j.generos.includes(g)) && (!pl || j.plataformas.includes(pl)) && (!soloFav || esFav(j.id)));
      r.sort(o === "nombre" ? (a, b) => a.nombre.localeCompare(b.nombre, "es")
           : o === "fecha" ? (a, b) => b.fechaLanzamiento.localeCompare(a.fechaLanzamiento)
           : (a, b) => b.puntuacion - a.puntuacion);
      $("#contador").text(r.length + (r.length === 1 ? " resultado" : " resultados"));
      $("#resultados").html(r.length ? r.map(j => tarjeta(j)).join("") : '<p class="col-12 text-secondary">Ningún juego coincide con los filtros.</p>').hide().fadeIn(150);
    }
    $("#q").on("input", pintar);
    $("#fg,#fp,#orden,#solofav").on("change", pintar);
    $("#limpiar").on("click", function () { $("#q").val(""); $("#fg,#fp").val(""); $("#orden").val("puntuacion"); $("#solofav").prop("checked", false); pintar(); });
    pintar();
  });
});
