(function () {
  var EN = document.documentElement.lang.indexOf('en') === 0;
  function t(de, en) { return EN ? en : de; }
  // Buchungskalender (Cal.com). Leer lassen, um stattdessen den Platzhalter zu zeigen.
  var KALENDER_URL = 'https://cal.com/marc-z1tjrn/30min';

  var knoepfe = document.querySelectorAll('[data-buchen]');
  if (!knoepfe.length || !window.HTMLDialogElement) return;

  var modal = document.createElement('dialog');
  modal.className = 'modal';
  modal.setAttribute('aria-labelledby', 'modal-titel');
  modal.innerHTML =
    '<div class="modal-kopf"><h2 id="modal-titel">' + t('Kostenloses Erstgespräch buchen', 'Book a free intro call') + '</h2>' +
    '<button type="button" class="modal-zu" aria-label="' + t('Fenster schliessen', 'Close window') + '">✕</button></div>' +
    '<div class="modal-inhalt"></div>';
  document.body.append(modal);
  var inhalt = modal.querySelector('.modal-inhalt');

  var platzhalter =
    '<div class="modal-platzhalter"><p><strong>' + t('Hier erscheint bald der Kalender.', 'The calendar will appear here soon.') + '</strong></p>' +
    '<p>' + t('30 Minuten zum Kennenlernen, kostenlos und unverbindlich. Konkrete Fachfragen klären wir im Sparring. Bis dahin erreichst du mich direkt:', '30 minutes to get to know each other, free and without obligation. We tackle specific specialist questions in a sparring session. Until then, you can reach me directly:') + '</p>' +
    '<div class="buttons">' +
    '<a class="btn btn-dark" href="https://wa.me/41774840378" target="_blank" rel="noopener">' + t('WhatsApp schreiben', 'Message me on WhatsApp') + '</a>' +
    '<a class="btn modal-mail" href="mailto:hallo@marcboesch.ch">' + t('E-Mail schreiben', 'Send an email') + '</a></div></div>';

  function oeffnen(e) {
    e.preventDefault();
    // Der Kalender wird erst beim Klick geladen
    if (!inhalt.firstChild) {
      if (KALENDER_URL) {
        var frame = document.createElement('iframe');
        frame.src = KALENDER_URL + '?embed=true&theme=' + (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
        frame.title = t('Termin wählen', 'Choose a time');
        inhalt.append(frame);
        inhalt.insertAdjacentHTML('beforeend', '<p class="modal-extern"><a href="' + KALENDER_URL + '" target="_blank" rel="noopener">' + t('Kalender in neuem Tab öffnen', 'Open the calendar in a new tab') + '</a></p>');
      } else {
        inhalt.innerHTML = platzhalter;
      }
    }
    modal.showModal();
    document.documentElement.classList.add('modal-offen');
  }

  knoepfe.forEach(function (k) { k.addEventListener('click', oeffnen); });
  modal.querySelector('.modal-zu').addEventListener('click', function () { modal.close(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', function () { document.documentElement.classList.remove('modal-offen'); });
})();
