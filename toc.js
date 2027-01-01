// Sprungleiste und "Mehr lesen" fuer die Leistungs-Boxen. Ohne JavaScript bleibt alles sichtbar.
(function () {
  var EN = document.documentElement.lang.indexOf('en') === 0;
  function t(de, en) { return EN ? en : de; }
  var NAMEN = {
    modelle: t(['Online-Shops', 'Enterprise', 'Startups', 'Banken', 'Relaunch', 'KI-Suche'], ['Online shops', 'Enterprise', 'Startups', 'Banks', 'Relaunch', 'AI search']),
    leistungen: t(['Audit', 'Technik', 'Content', 'Marke', 'Tracking'], ['Audit', 'Technology', 'Content', 'Brand', 'Tracking'])
  };
  Object.keys(NAMEN).forEach(function (id) {
    var sektion = document.getElementById(id);
    if (!sektion) return;
    var stack = sektion.querySelector('.stack');
    var boxen = stack.querySelectorAll('article');
    var leiste = document.createElement('nav');
    leiste.className = 'sprung';
    leiste.setAttribute('aria-label', t('Inhalt dieses Abschnitts', 'Contents of this section'));
    var links = [];

    boxen.forEach(function (box, i) {
      box.id = id + '-' + (i + 1);
      var a = document.createElement('a');
      a.href = '#' + box.id;
      a.textContent = NAMEN[id][i] || box.querySelector('h3').textContent;
      leiste.appendChild(a);
      links.push(a);
      // Zeigen auf einen Eintrag hebt die passende Box wie beim Hover hervor
      ['mouseenter', 'focus'].forEach(function (ereignis) { a.addEventListener(ereignis, function () { box.classList.add('gezeigt'); }); });
      ['mouseleave', 'blur'].forEach(function (ereignis) { a.addEventListener(ereignis, function () { box.classList.remove('gezeigt'); }); });

      var rest = Array.prototype.slice.call(box.querySelectorAll(':scope > p'), 1);
      if (!rest.length) return;
      var mehr = document.createElement('details');
      mehr.className = 'mehr';
      mehr.innerHTML = '<summary><span class="zu">' + t('Mehr lesen', 'Read more') + '</span><span class="auf">' + t('Weniger anzeigen', 'Show less') + '</span></summary>';
      box.insertBefore(mehr, rest[0]);
      rest.forEach(function (p) { mehr.appendChild(p); });
    });
    sektion.insertBefore(leiste, stack);
    if (location.hash.indexOf("#" + id + "-") === 0) document.getElementById(location.hash.slice(1)).scrollIntoView();

    // Aktive Box in der Leiste markieren
    function markieren() {
      var aktiv = -1;
      boxen.forEach(function (box, i) { if (box.getBoundingClientRect().top < window.innerHeight * 0.4) aktiv = i; });
      boxen.forEach(function (box, i) { box.classList.toggle('aktiv', i === aktiv); });
      links.forEach(function (a, i) {
        if (i !== aktiv) { a.removeAttribute('aria-current'); return; }
        if (a.hasAttribute('aria-current')) return;
        a.setAttribute('aria-current', 'true');
        leiste.scrollTo({ left: a.offsetLeft - (leiste.clientWidth - a.offsetWidth) / 2 });
      });
    }
    window.addEventListener('scroll', markieren, { passive: true });
    markieren();
  });
})();
