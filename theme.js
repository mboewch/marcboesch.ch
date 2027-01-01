// Hell-/Dunkelmodus. Laeuft im <head>, damit die Seite nicht kurz hell aufblitzt.
// Standard ist hell; der Schalter im Menue merkt sich die Wahl.
(function () {
  var wurzel = document.documentElement;
  var EN = wurzel.lang.indexOf('en') === 0;
  function gewaehlt() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
  function dunkel() { return gewaehlt() === 'dark'; }
  var aktiv = dunkel();

  function anwenden() {
    wurzel.setAttribute('data-theme', aktiv ? 'dark' : 'light');
    var logo = document.querySelector('.nav .brand img');
    if (logo) logo.src = logo.getAttribute('src').replace(/logo(-dark)?\.svg$/, aktiv ? 'logo-dark.svg' : 'logo.svg');
    var knopf = document.querySelector('.theme-btn');
    if (knopf) {
      var text = aktiv ? (EN ? 'Switch to light mode' : 'Zum hellen Modus wechseln') : (EN ? 'Switch to dark mode' : 'Zum dunklen Modus wechseln');
      knopf.textContent = aktiv ? '\u2600\uFE0E' : '\u263E\uFE0E';
      knopf.setAttribute('aria-label', text);
      knopf.title = text;
    }
  }

  function einbauen() {
    var sprache = document.querySelector('.sprachwahl') || document.querySelector('.nav .btn');
    if (sprache && !document.querySelector('.theme-btn')) {
      var knopf = document.createElement('button');
      knopf.type = 'button';
      knopf.className = 'theme-btn';
      knopf.addEventListener('click', function () {
        aktiv = !aktiv;
        try { localStorage.setItem('theme', aktiv ? 'dark' : 'light'); } catch (e) {}
        anwenden();
      });
      sprache.parentNode.insertBefore(knopf, sprache);
    }
    anwenden();
  }

  anwenden();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', einbauen);
  else einbauen();
})();
