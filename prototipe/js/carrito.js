/* =====================================================================
   GameVault · carrito.js
   Carrito de compra FICTICIO: calcula totales, cupón e IVA, pero no hay
   pagos ni servidor. Los datos se guardan en localStorage (gv-carro).
   ===================================================================== */
$(function () {
  const IVA = 0.21;            // el precio ya incluye IVA: solo se desglosa
  const CUPONES = { UAX10: 0.10, NAVIDAD15: 0.15 };   // cupones de ejemplo (porcentaje de descuento)
  let cupon = "";              // cupón aplicado ("" = ninguno)
  let mensajeCupon = "";

  cargarJuegos(function (js) {

    // Une cada línea del carrito con los datos de su juego (si el juego ya no existe, se ignora)
    function lineas() {
      return getCarro()
        .map(x => ({ juego: js.find(j => j.id === x.id), cant: x.cant }))
        .filter(l => l.juego && l.juego.precio !== null);
    }

    function redondear(n) { return Math.round(n * 100) / 100; }

    function calcular(ls) {
      const subtotal  = redondear(ls.reduce((s, l) => s + l.juego.precio * l.cant, 0));
      const descuento = cupon ? redondear(subtotal * CUPONES[cupon]) : 0;
      const total     = redondear(subtotal - descuento);
      const iva       = redondear(total - total / (1 + IVA));
      return { subtotal, descuento, total, iva };
    }

    // ---------- Pintar la página ----------
    function pintar() {
      const ls = lineas();
      if (!ls.length) {
        $("#carrito").html(`
          <div class="vacio text-center py-5">
            <h2 class="h4">Tu carrito está vacío</h2>
            <p class="text-secondary">Añade juegos desde el catálogo con el botón «Añadir».</p>
            <a class="btn btn-gv" href="catalogo.html">Ir al catálogo</a>
          </div>`);
        return;
      }
      const t = calcular(ls);

      const filas = ls.map(l => `
        <li class="linea" data-id="${l.juego.id}">
          <img src="${l.juego.imagen}" alt="Portada de ${l.juego.nombre}" width="60" height="90"
               onerror="this.onerror=null;this.src=SIN_IMG">
          <div class="linea-info">
            <a href="detalle.html?id=${l.juego.id}" class="fw-semibold">${l.juego.nombre}</a>
            <small class="text-secondary d-block">${l.juego.plataformas.join(", ")}</small>
            <small>${precio(l.juego.precio)} por unidad</small>
          </div>
          <div class="cantidad" role="group" aria-label="Cantidad de ${l.juego.nombre}">
            <button type="button" class="menos" aria-label="Quitar una unidad" ${l.cant <= 1 ? "disabled" : ""}>&minus;</button>
            <output>${l.cant}</output>
            <button type="button" class="mas" aria-label="Añadir una unidad" ${l.cant >= 9 ? "disabled" : ""}>+</button>
          </div>
          <strong class="subtotal">${precio(redondear(l.juego.precio * l.cant))}</strong>
          <button type="button" class="quitar btn btn-outline-secondary btn-sm"
                  aria-label="Quitar ${l.juego.nombre} del carrito">Quitar</button>
        </li>`).join("");

      $("#carrito").html(`
        <div class="row g-4">
          <div class="col-12 col-lg-8"><ul class="lista-carro list-unstyled mb-0">${filas}</ul></div>
          <aside class="col-12 col-lg-4" aria-label="Resumen del pedido">
            <div class="resumen">
              <h2 class="h5">Resumen</h2>
              <dl class="resumen-datos">
                <dt>Subtotal</dt><dd>${precio(t.subtotal)}</dd>
                ${cupon ? `<dt>Cupón ${cupon} (−${CUPONES[cupon] * 100} %)</dt><dd class="text-success">−${precio(t.descuento)}</dd>` : ""}
                <dt class="total">Total</dt><dd class="total">${precio(t.total)}</dd>
                <dt class="text-secondary small">IVA incluido (21 %)</dt><dd class="text-secondary small">${precio(t.iva)}</dd>
              </dl>
              <label class="form-label" for="cupon">¿Tienes un cupón?</label>
              <div class="input-group mb-1">
                <input id="cupon" class="form-control" type="text" placeholder="Prueba con UAX10" autocomplete="off">
                <button id="aplicar-cupon" class="btn btn-outline-secondary" type="button">Aplicar</button>
              </div>
              <p id="msg-cupon" class="small mb-3" aria-live="polite">${mensajeCupon}</p>
              <button id="finalizar" class="btn btn-gv w-100 mb-2" type="button">Finalizar compra</button>
              <div class="d-flex gap-2">
                <a class="btn btn-outline-secondary flex-fill" href="catalogo.html">Seguir comprando</a>
                <button id="vaciar" class="btn btn-outline-secondary flex-fill" type="button">Vaciar</button>
              </div>
              <p class="small text-secondary mt-3 mb-0">Compra simulada: no se realiza ningún cobro.</p>
            </div>
          </aside>
        </div>`);
    }

    // ---------- Eventos (delegados sobre #carrito, que se repinta) ----------
    function cambiarCantidad(id, delta) {
      const carro = getCarro();
      const linea = carro.find(x => x.id === id);
      if (!linea) return;
      linea.cant = Math.max(1, Math.min(9, linea.cant + delta));
      guardarCarro(carro);
      pintar();
    }

    $("#carrito")
      .on("click", ".mas",   function () { cambiarCantidad(Number($(this).closest(".linea").data("id")), +1); })
      .on("click", ".menos", function () { cambiarCantidad(Number($(this).closest(".linea").data("id")), -1); })
      .on("click", ".quitar", function () {
        const $fila = $(this).closest(".linea");
        const id = Number($fila.data("id"));
        $fila.fadeOut(MENOS_MOVIMIENTO ? 0 : 200, function () {   // la línea se desvanece y luego se borra
          guardarCarro(getCarro().filter(x => x.id !== id));
          pintar();
        });
      })
      .on("click", "#vaciar", function () {
        guardarCarro([]);
        cupon = ""; mensajeCupon = "";
        pintar();
      })
      .on("click", "#aplicar-cupon", function () {
        const codigo = $("#cupon").val().trim().toUpperCase();
        const valido = CUPONES.hasOwnProperty(codigo);
        cupon = valido ? codigo : "";
        mensajeCupon = valido ? "Cupón aplicado: " + CUPONES[codigo] * 100 + " % de descuento."
                     : (codigo ? "Ese cupón no es válido." : "Escribe un cupón.");
        pintar();
        $("#msg-cupon").toggleClass("text-success", valido).toggleClass("text-danger", !valido);
      })
      .on("click", "#finalizar", function () {
        // Se abre la ventana de pago (paso 1) y se oculta la confirmación (paso 2)
        const t = calcular(lineas());
        $("#form-pago")[0].reset();
        $("#form-pago .is-invalid, #form-pago .is-valid").removeClass("is-invalid is-valid");
        $("#form-pago").data("intentado", false).prop("hidden", false);
        $("#paso-ok").prop("hidden", true);
        $("#t-pedido").text("Finalizar compra");
        $("#pago-total").text(precio(t.total));
        const gratis = t.total === 0;                       // un pedido gratuito no necesita método de pago
        $("#bloque-metodo, #campos-tarjeta").prop("hidden", gratis);
        $("#campos-tarjeta").prop("hidden", gratis || $("input[name=metodo]:checked").val() !== "tarjeta");
        bootstrap.Modal.getOrCreateInstance($("#modal-pedido")[0]).show();
      });

    // ---------- Pago simulado: formato y validación del formulario ----------
    // Solo se muestran los campos de tarjeta si el método elegido es "tarjeta"
    $("input[name=metodo]").on("change", function () {
      $("#campos-tarjeta").prop("hidden", $("input[name=metodo]:checked").val() !== "tarjeta");
    });

    // Formato automático: "1234567812345678" -> "1234 5678 1234 5678" y "1226" -> "12/26"
    $("#p-tarjeta").on("input", function () {
      const digitos = $(this).val().replace(/\D/g, "").slice(0, 16);
      $(this).val(digitos.replace(/(.{4})/g, "$1 ").trim());
    });
    $("#p-caduca").on("input", function () {
      let d = $(this).val().replace(/\D/g, "").slice(0, 4);
      if (d.length > 2) d = d.slice(0, 2) + "/" + d.slice(2);
      $(this).val(d);
    });
    $("#p-cvv").on("input", function () { $(this).val($(this).val().replace(/\D/g, "").slice(0, 3)); });

    function marcar($campo, valido) {
      $campo.toggleClass("is-invalid", !valido).toggleClass("is-valid", valido);
      return valido;
    }

    function caducidadValida(texto) {
      const m = texto.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
      if (!m) return false;
      const hoy = new Date();
      const anio = 2000 + Number(m[2]), mes = Number(m[1]);
      return anio > hoy.getFullYear() || (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1);
    }

    function validarPago(gratis) {
      let ok = true;
      ok = marcar($("#p-nombre"), $("#p-nombre").val().trim().length >= 2) && ok;
      ok = marcar($("#p-email"), /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($("#p-email").val().trim())) && ok;
      if (!gratis && $("input[name=metodo]:checked").val() === "tarjeta") {
        ok = marcar($("#p-tarjeta"), $("#p-tarjeta").val().replace(/\s/g, "").length === 16) && ok;
        ok = marcar($("#p-caduca"), caducidadValida($("#p-caduca").val())) && ok;
        ok = marcar($("#p-cvv"), /^\d{3}$/.test($("#p-cvv").val())) && ok;
      }
      ok = marcar($("#p-acepto"), $("#p-acepto").is(":checked")) && ok;
      return ok;
    }

    $("#form-pago").on("input change", "input", function () {
      if ($("#form-pago").data("intentado")) validarPago(calcular(lineas()).total === 0);
    });

    // Clave de ejemplo con formato XXXX-XXXX-XXXX
    function claveAleatoria() {
      const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let partes = [];
      for (let i = 0; i < 3; i++) {
        let p = "";
        for (let k = 0; k < 4; k++) p += letras.charAt(Math.floor(Math.random() * letras.length));
        partes.push(p);
      }
      return partes.join("-");
    }

    $("#form-pago").on("submit", function (e) {
      e.preventDefault();
      const ls = lineas();
      const t = calcular(ls);
      $(this).data("intentado", true);
      if (!validarPago(t.total === 0)) {
        $(this).find(".is-invalid").first().trigger("focus");
        return;
      }
      // Paso 2: confirmación con número de pedido y claves de ejemplo
      $("#ok-comprador").text($("#p-nombre").val().trim());
      $("#ok-email").text($("#p-email").val().trim());
      $("#pedido-num").text("GV-" + String(Math.floor(100000 + Math.random() * 900000)));
      $("#pedido-lineas").html(ls.map(l =>
        `<li class="d-flex justify-content-between"><span>${l.juego.nombre} × ${l.cant}</span><span>${precio(redondear(l.juego.precio * l.cant))}</span></li>`).join(""));
      $("#pedido-total").text(precio(t.total));
      let claves = "";
      ls.forEach(function (l) {
        for (let n = 0; n < l.cant; n++) claves += `<li><span>${l.juego.nombre}</span> <code>${claveAleatoria()}</code></li>`;
      });
      $("#pedido-claves").html(claves);
      $("#t-pedido").text("¡Pedido confirmado!");
      $("#form-pago").prop("hidden", true);
      $("#paso-ok").prop("hidden", false);
    });

    // Si se cierra la ventana con el pedido ya confirmado, el carrito se vacía (compra "realizada")
    $("#modal-pedido").on("hidden.bs.modal", function () {
      if ($("#paso-ok").prop("hidden")) return;     // cerró sin pagar: el carrito se conserva
      guardarCarro([]);
      cupon = ""; mensajeCupon = "";
      pintar();
    });

    pintar();
  });
});
