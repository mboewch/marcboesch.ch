(function () {
  // Fragen haben "antworten", Ergebnisse haben "text". Texte hier anpassen.
  var schritte = {
    start: { antworten: [
      ['Ich will in Google und KI besser gefunden werden', 'ziel'],
      ['Meine Website wird neu gebaut oder zieht um', 'relaunch'],
      ['Mein Traffic ist eingebrochen', 'einbruch'],
      ['Ich hätte gern eine zweite Meinung', 'meinung'],
      ['Ich habe eine Fachfrage und benötige einen Sparringspartner', 'sparring']] },
    ziel: { frage: 'Wo willst du vor allem sichtbarer werden?', antworten: [
      ['In KI-Antworten von ChatGPT, Gemini und Co.', 'geo'],
      ['In Google oder in beidem', 'plan']] },
    plan: { frage: 'Hast du schon einen Plan für SEO und GEO?', antworten: [
      ['Ja, aber bei der Umsetzung hapert es', 'umsetzung'],
      ['Nein, noch nicht', 'strategie']] },

    relaunch: { titel: 'Relaunch- und Migrationsbegleitung', text: 'Beim Umbau entscheidet sich, ob deine Sichtbarkeit erhalten bleibt. Am besten bin ich früh dabei.' },
    einbruch: { titel: 'SEO-Analyse und Recovery', text: 'Ich suche die Ursache für den Rückgang und zeige dir, was du zuerst beheben solltest.' },
    meinung: { titel: 'Zweite Meinung', text: 'Ich schaue mir an, was bisher läuft, und sage dir verständlich, was wirkt und was nicht.' },
    sparring: { titel: 'SEO- und GEO-Sparring', text: 'Du bringst deine Frage mit, wir schauen sie gemeinsam an, und du weisst danach, wie es weitergeht.' },
    geo: { titel: 'GEO-Audit für KI-Sichtbarkeit', text: 'Ich prüfe, ob und wie KI-Systeme deine Marke nennen, und zeige dir, wo du ansetzen kannst.' },
    umsetzung: { titel: 'Laufende Umsetzungsbegleitung', text: 'Ich setze mit dir Prioritäten und begleite dich Schritt für Schritt, direkt und ohne Umwege.' },
    strategie: { titel: 'SEO- und GEO-Strategie', text: 'Du erhältst einen Fahrplan, priorisiert nach deinen Zielen und Ressourcen.' }
  };

  // Englische Texte (Seiten unter /en). Schluessel = deutscher Text; bei Aenderungen beide anpassen.
  var EN = document.documentElement.lang.indexOf('en') === 0;
  var ENGLISCH = {
    'Ich will in Google und KI besser gefunden werden': 'I want to be found more easily on Google and in AI',
    'Meine Website wird neu gebaut oder zieht um': 'My website is being rebuilt or moved',
    'Mein Traffic ist eingebrochen': 'My traffic has collapsed',
    'Ich hätte gern eine zweite Meinung': 'I would like a second opinion',
    'Ich habe eine Fachfrage und benötige einen Sparringspartner': 'I have a specialist question and need a sparring partner',
    'SEO- und GEO-Sparring': 'SEO and GEO sparring',
    'Du bringst deine Frage mit, wir schauen sie gemeinsam an, und du weisst danach, wie es weitergeht.': 'You bring your question, we look at it together, and afterwards you know how to proceed.',
    'Wo willst du vor allem sichtbarer werden?': 'Where do you most want to become more visible?',
    'In KI-Antworten von ChatGPT, Gemini und Co.': 'In AI answers from ChatGPT, Gemini and similar',
    'In Google oder in beidem': 'On Google, or both',
    'Hast du schon einen Plan für SEO und GEO?': 'Do you already have a plan for SEO and GEO?',
    'Ja, aber bei der Umsetzung hapert es': 'Yes, but implementation is stalling',
    'Nein, noch nicht': 'No, not yet',
    'Relaunch- und Migrationsbegleitung': 'Relaunch and migration support',
    'Beim Umbau entscheidet sich, ob deine Sichtbarkeit erhalten bleibt. Am besten bin ich früh dabei.': 'A rebuild decides whether your visibility survives. It is best to involve me early.',
    'SEO-Analyse und Recovery': 'SEO analysis and recovery',
    'Ich suche die Ursache für den Rückgang und zeige dir, was du zuerst beheben solltest.': 'I find the cause of the drop and show you what to fix first.',
    'Zweite Meinung': 'Second opinion',
    'Ich schaue mir an, was bisher läuft, und sage dir verständlich, was wirkt und was nicht.': 'I look at what is being done so far and tell you in plain language what works and what does not.',
    'GEO-Audit für KI-Sichtbarkeit': 'GEO audit for AI visibility',
    'Ich prüfe, ob und wie KI-Systeme deine Marke nennen, und zeige dir, wo du ansetzen kannst.': 'I check whether and how AI systems mention your brand, and show you where to start.',
    'Laufende Umsetzungsbegleitung': 'Ongoing implementation support',
    'Ich setze mit dir Prioritäten und begleite dich Schritt für Schritt, direkt und ohne Umwege.': 'I set priorities with you and support you step by step, directly and without detours.',
    'SEO- und GEO-Strategie': 'SEO and GEO strategy',
    'Du erhältst einen Fahrplan, priorisiert nach deinen Zielen und Ressourcen.': 'You get a roadmap, prioritised according to your goals and resources.',
    'Per WhatsApp anfragen': 'Ask via WhatsApp',
    'Per E-Mail anfragen': 'Ask by email',
    'Hallo Marc, ich interessiere mich für: ': 'Hello Marc, I am interested in: ',
    'Ins Formular übernehmen': 'Add to the form',
    'Meine Situation:': 'My situation:',
    'Das passt zu dir:': 'This suits you:',
    '← Zurück': '← Back',
    'Nochmal starten': 'Start again'
  };
  function t(text) { return EN && ENGLISCH[text] || text; }

  var box = document.getElementById('quiz');
  if (!box) return;
  var inhalt = box.querySelector('.quiz-inhalt');
  var verlauf = ['start'];
  var uebernommen = '';

  function el(tag, text, klasse) {
    var e = document.createElement(tag);
    if (text) e.textContent = t(text);
    if (klasse) e.className = klasse;
    return e;
  }
  function knopf(text, klasse, aktion) {
    var b = el('button', text, klasse);
    b.type = 'button';
    b.addEventListener('click', aktion);
    return b;
  }
  function zeigen(fokus) {
    var s = schritte[verlauf[verlauf.length - 1]];
    inhalt.textContent = '';
    var titel = el('h3', s.frage || s.titel);
    titel.tabIndex = -1;
    if (s.antworten) {
      if (s.frage) inhalt.append(titel);
      var liste = el('div', '', 'quiz-antworten');
      s.antworten.forEach(function (a) {
        liste.append(knopf(a[0], 'quiz-antwort', function () { verlauf.push(a[1]); zeigen(true); }));
      });
      inhalt.append(liste);
    } else {
      var cta = el('a', 'Per WhatsApp anfragen', 'btn btn-dark');
      cta.href = 'https://wa.me/41774840378?text=' + encodeURIComponent(t('Hallo Marc, ich interessiere mich für: ') + t(s.titel));
      cta.target = '_blank';
      cta.rel = 'noopener';
      var mail = el('a', 'Per E-Mail anfragen', 'btn quiz-mail');
      mail.href = 'mailto:hallo@marcboesch.ch?subject=' + encodeURIComponent(t(s.titel));
      var reihe = el('div', '', 'buttons');
      reihe.append(cta, mail);
      inhalt.append(el('p', 'Das passt zu dir:', 'quiz-vorspann'), titel, el('p', s.text), reihe);
      // Kontaktseite (data-formular): Ergebnis direkt ins Formular uebernehmen.
      var feld = box.hasAttribute('data-formular') && document.querySelector('#formular [name="nachricht"]');
      if (feld) {
        cta.className = 'btn quiz-mail';
        reihe.replaceChildren(knopf('Ins Formular übernehmen', 'btn btn-dark', function () {
          var angaben = verlauf.slice(0, -1).map(function (schritt, i) {
            return '- ' + t(schritte[schritt].antworten.filter(function (a) { return a[1] === verlauf[i + 1]; })[0][0]);
          });
          var neu = t('Hallo Marc, ich interessiere mich für: ') + t(s.titel) + '.\n\n' + t('Meine Situation:') + '\n' + angaben.join('\n') + '\n\n';
          // Selbst geschriebenen Text behalten, nur den frueheren Quiz-Text ersetzen
          var eigenes = feld.value.replace(uebernommen, '');
          uebernommen = neu;
          feld.value = neu + eigenes;
          feld.rows = 9;
          feld.scrollIntoView({ block: 'center' });
          feld.focus({ preventScroll: true });
        }), cta);
      }
    }
    if (verlauf.length > 1) {
      var fuss = el('div', '', 'quiz-fuss');
      fuss.append(knopf('← Zurück', 'quiz-link', function () { verlauf.pop(); zeigen(true); }),
                  knopf('Nochmal starten', 'quiz-link', function () { verlauf = ['start']; zeigen(true); }));
      inhalt.append(fuss);
    }
    if (fokus) (titel.isConnected ? titel : inhalt.querySelector('button')).focus({ preventScroll: true });
  }
  box.hidden = false;
  zeigen(false);
})();
