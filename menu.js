(function () {
  var EN = document.documentElement.lang.indexOf('en') === 0;
  function t(de, en) { return EN ? en : de; }
  var nav = document.querySelector('.nav');
  var toggle = nav.querySelector('.menu-toggle');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? t('Menü schliessen', 'Close menu') : t('Menü öffnen', 'Open menu'));
  }
  nav.classList.add('has-toggle');
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });

})();

// Ohne Formulardienst: oeffnet das E-Mail-Programm mit der ausgefuellten Nachricht.
var formular = document.getElementById('formular');
// Kontaktformular vorausfuellen, wenn man ueber einen Angebots-Button kommt (?anfrage=...).
var ANFRAGEN = {
  sparring:  [['SEO- & GEO-Sparring', 'Ich interessiere mich für das SEO- & GEO-Sparring.\n\nMeine Frage oder mein Thema:'],
              ['SEO & GEO sparring', 'I am interested in SEO & GEO sparring.\n\nMy question or topic:']],
  betreuung: [['SEO- & GEO-Betreuung', 'Ich interessiere mich für die SEO- & GEO-Betreuung.\n\nMeine Website:\nDarum geht es:'],
              ['SEO & GEO ongoing support', 'I am interested in SEO & GEO ongoing support.\n\nMy website:\nWhat it is about:']],
  audit:     [['Offerte SEO- & GEO-Audit und Strategie', 'Ich hätte gern eine Offerte für das SEO- & GEO-Audit mit Strategie.\n\nMeine Website:\nDarum geht es:'],
              ['Quote for SEO & GEO audit and strategy', 'I would like a quote for the SEO & GEO audit and strategy.\n\nMy website:\nWhat it is about:']],
  agentur:   [['White-Label-Zusammenarbeit', 'Wir sind eine Agentur und interessieren uns für eine White-Label-Zusammenarbeit.\n\nUnsere Agentur:\nDarum geht es:'],
              ['White-label collaboration', 'we are an agency and interested in a white-label collaboration.\n\nOur agency:\nWhat it is about:']],
  ngo:       [['Kostenloses Sparring für NGOs', 'Ich möchte das kostenlose Sparring für unser gemeinnütziges Projekt anfragen.\n\nUnser Projekt:\nUnsere Frage:'],
              ['Free sparring for NGOs', 'I would like to request the free sparring for our non-profit project.\n\nOur project:\nOur question:']],
  pilot:     [['Pilotprojekt', 'Ich interessiere mich für das Pilotprojekt.\n\nMeine Website:\nDarum geht es:'],
              ['Pilot project', 'I am interested in the pilot project.\n\nMy website:\nWhat it is about:']]
};
var betreff = '';
(function () {
  if (!formular) return;
  var wahl = new URLSearchParams(location.search).get('anfrage');
  if (!ANFRAGEN.hasOwnProperty(wahl)) return;
  var en = document.documentElement.lang.indexOf('en') === 0;
  var eintrag = ANFRAGEN[wahl][en ? 1 : 0];
  betreff = eintrag[0];
  var feld = formular.elements.nachricht;
  if (!feld.value) feld.value = (en ? 'Hi Marc,\n\n' : 'Hallo Marc\n\n') + eintrag[1] + ' ';
  feld.rows = 8;
})();

if (formular) formular.addEventListener('submit', function (e) {
  e.preventDefault();
  var f = formular.elements;
  var text = f.nachricht.value + '\n\nName: ' + f.name.value + (document.documentElement.lang.indexOf('en') === 0 ? '\nEmail: ' : '\nE-Mail: ') + f.email.value;
  location.href = 'mailto:hallo@marcboesch.ch?subject=' + encodeURIComponent((document.documentElement.lang.indexOf('en') === 0 ? 'Enquiry via marcboesch.ch' : 'Anfrage über marcboesch.ch') + (betreff ? ': ' + betreff : '')) + '&body=' + encodeURIComponent(text);
  formular.querySelector('.notice').hidden = false;
});

// Kundenlogos als endloses Laufband. Ohne JavaScript oder bei reduzierter Bewegung bleibt das Raster.
(function () {
  var reihe = document.querySelector('.intro-logos');
  if (!reihe || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var band = document.createElement('div');
  band.className = 'lauf-band';
  var logos = Array.prototype.slice.call(reihe.children);
  logos.forEach(function (logo) { band.appendChild(logo); });
  // Zweite Kopie fuer den nahtlosen Uebergang, fuer Screenreader unsichtbar
  logos.forEach(function (logo) {
    var kopie = logo.cloneNode(true);
    kopie.alt = '';
    kopie.setAttribute('aria-hidden', 'true');
    band.appendChild(kopie);
  });
  reihe.appendChild(band);
  reihe.classList.add('lauf');
})();

// GEO-Hero: Animation der KI-Namen anhalten, solange der Cursor auf der H1 ist.
// Springt dabei auf die Mitte der laufenden Phase, damit der Name voll sichtbar ist.
(function () {
  var liste = document.querySelector('h1 .ki-wechsel');
  if (!liste || !liste.getAnimations) return;
  var h1 = liste.closest('h1'), dauer = 2000; // Millisekunden je Name, wie in style.css
  h1.addEventListener('mouseenter', function () {
    liste.getAnimations({ subtree: true }).forEach(function (a) {
      a.pause();
      a.currentTime = Math.floor(a.currentTime / dauer) * dauer + dauer / 2;
    });
  });
  h1.addEventListener('mouseleave', function () {
    liste.getAnimations({ subtree: true }).forEach(function (a) { a.play(); });
  });
})();

// Copyright-Jahr im Footer automatisch nachfuehren (die Zahl im HTML ist nur der Ersatzwert).
document.querySelectorAll('.jahr').forEach(function (e) { e.textContent = new Date().getFullYear(); });

// Kontaktseite: WhatsApp-Links uebernehmen den Text aus dem Nachrichtenfeld.
if (formular) document.addEventListener('click', function (e) {
  var link = e.target.closest('a[href^="https://wa.me/"]');
  if (!link) return;
  // Links mit eigenem Text (Quiz-Ergebnis) bleiben unveraendert
  if (!link.dataset.wa) {
    if (link.getAttribute('href').indexOf('?') !== -1) return;
    link.dataset.wa = link.getAttribute('href');
  }
  var text = formular.elements.nachricht.value.trim();
  link.href = link.dataset.wa + (text ? '?text=' + encodeURIComponent(text) : '');
});

// Beim lokalen Oeffnen als Datei gibt es kein "/": Logo dann auf die index.html zeigen lassen.
if (location.protocol === 'file:') document.querySelectorAll('.nav .brand').forEach(function (a) { a.setAttribute('href', 'index.html'); });
// Gleiches fuer den Sprachwechsler auf den beiden Startseiten.
if (location.protocol === 'file:') {
  document.querySelectorAll('.sprachwahl a[href="/en/"]').forEach(function (a) { a.setAttribute('href', 'en/index.html'); });
  document.querySelectorAll('.sprachwahl a[href="/"]').forEach(function (a) { a.setAttribute('href', '../index.html'); });
}
