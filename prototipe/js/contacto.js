/* =====================================================================
   GameVault · contacto.js
   Validación del formulario de contacto con jQuery.
   No hay servidor: al validar, se muestra un mensaje de confirmación.
   ===================================================================== */
$(function () {
  const $form = $("#form-contacto");

  // Contador de caracteres del mensaje
  $("#c-mensaje").on("input", function () {
    $("#c-contador").text($(this).val().length + " / 300");
  });

  // Marca un campo como válido o no válido
  function marcar($campo, valido) {
    $campo.toggleClass("is-invalid", !valido).toggleClass("is-valid", valido);
    return valido;
  }

  // Reglas de cada campo
  function validar() {
    const nombre  = marcar($("#c-nombre"),  $("#c-nombre").val().trim().length >= 2);
    const email   = marcar($("#c-email"),   /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($("#c-email").val().trim()));
    const asunto  = marcar($("#c-asunto"),  $("#c-asunto").val() !== "");
    const mensaje = marcar($("#c-mensaje"), $("#c-mensaje").val().trim().length >= 10);
    return nombre && email && asunto && mensaje;
  }

  // Si ya se ha intentado enviar, se revisa en vivo mientras se corrige
  $form.on("input change", "input, select, textarea", function () {
    if ($form.data("intentado")) validar();
  });

  $form.on("submit", function (e) {
    e.preventDefault();                 // no se envía a ningún sitio
    $form.data("intentado", true);
    if (!validar()) {
      $form.find(".is-invalid").first().trigger("focus");
      return;
    }
    $("#ok-nombre").text($("#c-nombre").val().trim());
    $form.slideUp(MENOS_MOVIMIENTO ? 0 : 300, function () {
      $("#contacto-ok").prop("hidden", false);
    });
  });
});
