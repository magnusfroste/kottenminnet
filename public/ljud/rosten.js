/* rosten.js – spelar förinspelade mp3-filer ur /ljud.
 * ljud/lines.js fyller window.__ROST = { "exakt mening": "filnamn" }.
 * Ingen webbläsartalsyntes någonstans: saknas filen blir appen tyst och
 * skriver en varning i konsolen i stället.
 *
 *   window.__rost(text)        -> true om en fil spelades
 *   window.__rost(text, true)  -> samma, men stoppar det som spelas först
 *   window.__rostStopp()       -> stoppar pågående fil
 *   window.__rostFinns(text)   -> true om texten har en fil
 */
(function () {
  var ROST = (window.__ROST = window.__ROST || {});
  var inne = null;

  function stopp() {
    if (inne) {
      try { inne.pause(); } catch (e) {}
      try { inne.currentTime = 0; } catch (e) {}
      inne = null;
    }
  }
  window.__rostStopp = stopp;
  window.__rostFinns = function (text) { return !!(text && ROST[String(text).trim()]); };
  window.__rostSpelar = function () { return !!inne && !inne.paused; };

  window.__rost = function (text, nu) {
    if (!text) return false;
    var id = ROST[String(text).trim()];
    if (!id) return false;
    stopp(); /* en röst i taget */
    try {
      var a = new Audio('ljud/' + id + '.mp3');
      a.preload = 'auto';
      inne = a;
      var p = a.play();
      if (p && p.catch) p.catch(function () { /* tyst: ljud kräver ett tryck först */ });
      return true;
    } catch (e) {
      return false;
    }
  };

  /* iOS: lås upp ljudet på första trycket */
  function lasUpp() {
    try {
      var a = new Audio('ljud/' + (Object.values(ROST)[0] || '') + '.mp3');
      a.volume = 0;
      var p = a.play();
      if (p && p.then) p.then(function () { a.pause(); }).catch(function () {});
    } catch (e) {}
    document.removeEventListener('pointerdown', lasUpp);
  }
  document.addEventListener('pointerdown', lasUpp, { once: true });
})();
