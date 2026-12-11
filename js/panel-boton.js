/* "Entrar al panel": el rojo se expande desde el botón y, con la pantalla ya roja, se abre el panel.
   Ctrl/Cmd+clic o clic central siguen abriendo en otra pestaña con normalidad. */
(function () {
  var DESTINO_MS = 760;
  function expandir(origen, url) {
    if (document.getElementById('tr-panel')) return;
    var r = origen.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
    var capa = document.createElement('div');
    capa.id = 'tr-panel';
    capa.setAttribute('aria-hidden', 'true');
    capa.style.setProperty('--x', x + 'px');
    capa.style.setProperty('--y', y + 'px');
    capa.style.setProperty('--k', String((radio * 2) / 200));
    capa.innerHTML = '<div class="fondo"></div><div class="cont"><div class="tab">' +
      '<u style="left:18px;top:18px;width:28px;height:36px;--t:.06s"></u><u style="left:62px;top:18px;width:28px;height:20px;--t:.18s"></u>' +
      '<u style="left:62px;top:54px;width:28px;height:36px;--t:.30s"></u><u style="left:18px;top:70px;width:28px;height:20px;--t:.42s"></u>' +
      '</div><span class="txt">Entrando al panel</span></div>';
    document.body.appendChild(capa);
    requestAnimationFrame(function () { capa.classList.add('abre'); });
    var reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () { location.href = url; }, reducido ? 0 : DESTINO_MS);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-panel]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    expandir(a, a.href);
  });
  // Al volver con "atrás" la página puede restaurarse con el rojo encima: se quita.
  addEventListener('pageshow', function () { var c = document.getElementById('tr-panel'); if (c) c.remove(); });
})();
