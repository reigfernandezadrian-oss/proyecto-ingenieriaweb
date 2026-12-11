const GENEROS = ["Acción","Aventura","RPG","Estrategia","Simulación","Deportes","Terror","Carreras","Supervivencia","Mundo abierto"];
const SIN_IMG = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><rect width="600" height="900" fill="#252b4a"/><text x="300" y="450" fill="#9aa3c7" font-size="40" text-anchor="middle" font-family="sans-serif">Sin imagen</text></svg>');

// ---- Favoritos (localStorage) ----
function getFavs() { try { return JSON.parse(localStorage.getItem("gv-favs")) || []; } catch (e) { return []; } }
function esFav(id) { return getFavs().includes(id); }
function alternarFav(id) {
  let f = getFavs();
  f = f.includes(id) ? f.filter(x => x !== id) : f.concat(id);
  try { localStorage.setItem("gv-favs", JSON.stringify(f)); } catch (e) {}
  $('.fav[data-id="' + id + '"]').toggleClass("on", f.includes(id));
  return f.includes(id);
}

// ---- Datos y tarjetas ----
function cargarJuegos(callback) {
  $.getJSON("data/videojuegos.json").done(callback).fail(function () {
    $("main").prepend('<div class="alert alert-danger">No se han podido cargar los datos. Abre la web con Live Server o GitHub Pages.</div>');
  });
}
function tarjeta(j) {
  return `<div class="col"><a class="juego" href="detalle.html?id=${j.id}">
    <span class="fav ${esFav(j.id) ? "on" : ""}" data-id="${j.id}" role="button" aria-label="Favorito">♥</span>
    <img src="${j.imagen}" alt="Portada de ${j.nombre}" loading="lazy" onerror="this.onerror=null;this.src=SIN_IMG">
    <div class="info"><div class="d-flex justify-content-between align-items-start gap-2"><strong>${j.nombre}</strong><span class="nota">${j.puntuacion.toFixed(1)}</span></div>
    <small class="text-secondary">${j.generos.join(" · ")}</small></div></a></div>`;
}
$(document).on("click", ".fav", function (e) {
  e.preventDefault(); e.stopPropagation();
  alternarFav(Number($(this).data("id")));
});

// ---- Páginas ----
function inicio(js) {
  const dest = js.filter(j => j.destacado);
  const ban = dest[Math.floor(Math.random() * dest.length)] || js[0];
  $("#banner").css("background-image", `url('${ban.banner || ban.imagen}')`).html(
    `<div class="cont"><span class="nota">Destacado</span><h1 class="mt-2">${ban.nombre}</h1>
     <p class="d-none d-md-block col-md-8">${ban.descripcion}</p><a href="detalle.html?id=${ban.id}" class="btn btn-gv">Ver ficha</a></div>`);
  const hoy = new Date().toISOString().slice(0, 10);
  const pop = [...js].sort((a, b) => b.puntuacion - a.puntuacion).slice(0, 5);
  const ult = js.filter(j => j.fechaLanzamiento <= hoy).sort((a, b) => b.fechaLanzamiento.localeCompare(a.fechaLanzamiento)).slice(0, 5);
  const prox = js.filter(j => j.fechaLanzamiento > hoy);
  $("#populares").html(pop.map(j => tarjeta(j)).join(""));
  $("#ultimos").html(ult.map(j => tarjeta(j)).join(""));
  $("#proximos").html(prox.length ? prox.map(j => tarjeta(j)).join("") : '<p class="col-12 text-secondary">No hay próximos lanzamientos en el catálogo por ahora.</p>');
  $("#chips-generos").html(GENEROS.map(g => `<a class="btn btn-outline-primary btn-sm" href="catalogo.html?genero=${encodeURIComponent(g)}">${g}</a>`).join(" "));
}
function paginaGeneros(js) {
  $("#lista-generos").html(GENEROS.map(g => {
    const n = js.filter(j => j.generos.includes(g)).length;
    return `<div class="col"><a class="genero" href="catalogo.html?genero=${encodeURIComponent(g)}"><h2 class="h5">${g}</h2><span class="text-secondary">${n} ${n === 1 ? "juego" : "juegos"}</span></a></div>`;
  }).join(""));
}

// ---- Arranque común: tema, menú activo y páginas ----
function aplicarTema(t) {
  document.documentElement.setAttribute("data-bs-theme", t);
  $("#tema").text(t === "dark" ? "Modo claro" : "Modo oscuro");
}
$(function () {
  let tema = "dark";
  try { tema = localStorage.getItem("gv-tema") || "dark"; } catch (e) {}
  aplicarTema(tema);
  $("#tema").on("click", function () {
    tema = tema === "dark" ? "light" : "dark";
    aplicarTema(tema);
    try { localStorage.setItem("gv-tema", tema); } catch (e) {}
  });
  const pag = location.pathname.split("/").pop() || "index.html";
  $(".navbar .nav-link").each(function () { if ($(this).attr("href") === pag) $(this).addClass("active"); });
  if ($("#banner").length) cargarJuegos(inicio);
  if ($("#lista-generos").length) cargarJuegos(paginaGeneros);
});
