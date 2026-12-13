$(function () {
  const $form = $("#form-contacto");

  $("#c-mensaje").on("input", function () {
    $("#c-contador").text($(this).val().length + " / 300");
  });

  function marcar($campo, valido) {
    $campo.toggleClass("is-invalid", !valido).toggleClass("is-valid", valido);
    return valido;
  }

  function validar() {
    const nombre  = marcar($("#c-nombre"),  $("#c-nombre").val().trim().length >= 2);
    const email   = marcar($("#c-email"),   /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($("#c-email").val().trim()));
    const asunto  = marcar($("#c-asunto"),  $("#c-asunto").val() !== "");
    const mensaje = marcar($("#c-mensaje"), $("#c-mensaje").val().trim().length >= 10);
    return nombre && email && asunto && mensaje;
  }

  $form.on("input change", "input, select, textarea", function () {
    if ($form.data("intentado")) validar();
  });

  $form.on("submit", function (e) {
    e.preventDefault();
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
