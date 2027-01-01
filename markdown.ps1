# Erzeugt zu jeder Seite eine Markdown-Fassung (seite.html -> seite.md) und traegt
# <link rel="alternate" type="text/markdown"> im <head> ein.
# Nach Textaenderungen neu ausfuehren:  powershell -ExecutionPolicy Bypass -File markdown.ps1

$quelle = $PSScriptRoot
$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$utf8 = New-Object System.Text.UTF8Encoding $false
$temp = Join-Path $env:TEMP ('md-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $temp | Out-Null

$konverter = @'
<script>
(function () {
  var basis = 'https://marcboesch.ch/__PFAD__';
  var WEG = 'script,style,nav,form,svg,noscript,button,[hidden],[aria-hidden="true"],.portrait,.photo,.quiz';
  var INLINE = /^(A|SPAN|STRONG|B|EM|I|BR|SMALL|SUP|SUB|ABBR|CODE|TIME)$/;

  function ziel(href) {
    if (!href || href.charAt(0) === '#') return '';
    var u = new URL(href, basis);
    if (u.host === 'marcboesch.ch') {
      u.search = '';
      u.pathname = u.pathname.replace(/\/$/, '/index.html').replace(/\.html$/, '.md');
      u.hash = '';
    }
    return u.href;
  }
  function sauber(s) { return s.replace(/\s+/g, ' ').trim(); }

  function inline(el) {
    var aus = '';
    el.childNodes.forEach(function (k) {
      if (k.nodeType === 3) { aus += k.textContent.replace(/\s+/g, ' '); return; }
      if (k.nodeType !== 1 || k.matches(WEG)) return;
      if (k.tagName === 'BR') { aus += ' '; return; }
      if (k.tagName === 'IMG') { aus += k.alt && !el.textContent.trim() ? k.alt : ''; return; }
      if ((el.tagName === 'A' || el.tagName === 'LI') && k.previousSibling && k.previousSibling.nodeType === 1 && sauber(aus)) aus += ': ';
      else if (k.tagName !== 'I' && k.previousSibling && k.previousSibling.nodeType === 1 && k.previousSibling.tagName !== 'I' && sauber(aus)) aus += ' ';
      if (k.tagName === 'SMALL' && sauber(aus)) aus += ' (';
      var t = inline(k);
      if (k.tagName === 'SMALL' && sauber(aus)) t += ')';
      if ((k.tagName === 'STRONG' || k.tagName === 'B') && sauber(t)) t = '**' + sauber(t) + '**';
      if (k.tagName === 'A') { var z = ziel(k.getAttribute('href')); if (z && sauber(t)) t = '[' + sauber(t) + '](' + z + ')'; }
      aus += t;
    });
    return aus;
  }

  function block(el, aus) {
    if (el.matches(WEG)) return;
    var tag = el.tagName, t;
    if (/^H[1-6]$/.test(tag)) { aus.push('#'.repeat(+tag[1]) + ' ' + sauber(inline(el))); return; }
    if (tag === 'UL' || tag === 'OL') {
      t = [].map.call(el.children, function (li, i) { return (tag === 'OL' ? (i + 1) + '. ' : '- ') + sauber(inline(li)); });
      aus.push(t.join('\n')); return;
    }
    if (tag === 'TABLE') {
      t = [].map.call(el.rows, function (z) { return '| ' + [].map.call(z.cells, function (c) { return sauber(inline(c)); }).join(' | ') + ' |'; });
      if (t.length) t.splice(1, 0, '|' + ' --- |'.repeat(el.rows[0].cells.length));
      aus.push(t.join('\n')); return;
    }
    if (tag === 'SUMMARY') { aus.push('### ' + sauber(inline(el))); return; }
    if (el.parentElement && el.parentElement.classList.contains('stats')) {
      aus.push('- ' + [].map.call(el.children, function (k) { return k.tagName === 'STRONG' ? '**' + sauber(inline(k)) + '**' : sauber(inline(k)); }).join(' ')); return;
    }
    if (el.classList.contains('logos')) {
      t = [].map.call(el.querySelectorAll('img'), function (b) { return b.alt.replace(/^Logo /, ''); }).filter(Boolean);
      aus.push(t.join(', ')); return;
    }
    if (el.classList.contains('buttons') || el.classList.contains('legal')) {
      t = [].filter.call(el.querySelectorAll('a'), function (a) { return ziel(a.getAttribute('href')); })
        .map(function (a) { return '- [' + sauber(a.textContent) + '](' + ziel(a.getAttribute('href')) + ')'; });
      aus.push(t.join('\n')); return;
    }
    if (tag === 'A') { t = sauber(inline(el)); var z = ziel(el.getAttribute('href')); aus.push(z ? '[' + t + '](' + z + ')' : t); return; }
    var nurText = [].every.call(el.children, function (k) { return INLINE.test(k.tagName); });
    if (tag === 'P' || nurText) { aus.push(sauber(inline(el))); return; }
    var lose = '';
    el.childNodes.forEach(function (k) {
      if (k.nodeType === 3) lose += k.textContent;
      else if (k.nodeType === 1) { if (sauber(lose)) aus.push(sauber(lose)); lose = ''; block(k, aus); }
    });
    if (sauber(lose)) aus.push(sauber(lose));
  }

  document.querySelectorAll('.jahr').forEach(function (e) { e.textContent = new Date().getFullYear(); });
  var aus = [];
  document.querySelectorAll('header .hero-grid, main, footer').forEach(function (e) { block(e, aus); });
  var legal = document.querySelector('footer .legal');
  var pre = document.createElement('pre');
  pre.id = 'md';
  pre.textContent = aus.filter(Boolean).join('\n\n') + '\n';
  document.body.textContent = '';
  document.body.appendChild(pre);
})();
</script>
'@

$seiten = @(Get-ChildItem $quelle -Filter *.html) + @(Get-ChildItem (Join-Path $quelle 'en') -Filter *.html) |
  Where-Object { $_.Name -notlike '_*' -and $_.Name -notlike 'google*.html' }

foreach ($seite in $seiten) {
  $ordner = if ($seite.Directory.Name -eq 'en') { 'en/' } else { '' }
  $md = $ordner + $seite.BaseName + '.md'
  $html = [IO.File]::ReadAllText($seite.FullName, $utf8)

  # Verweis im <head> eintragen, falls noch nicht vorhanden
  if ($html -notmatch 'type="text/markdown"') {
    $nl = if ($html.Contains("`r`n")) { "`r`n" } else { "`n" }
    $html = $html.Replace('</head>', "  <link rel=`"alternate`" type=`"text/markdown`" href=`"https://marcboesch.ch/$md`">$nl</head>")
    [IO.File]::WriteAllText($seite.FullName, $html, $utf8)
  }

  # Kopie ohne Seitenskripte, dafuer mit Konverter, in Chrome ausfuehren
  $kopie = [regex]::Replace($html, '(?s)<script\b.*?</script>', '')
  $kopie = [regex]::Replace($kopie, '<link[^>]*rel="stylesheet"[^>]*>', '')
  $kopie = $kopie.Replace('</body>', $konverter.Replace('__PFAD__', $ordner + $seite.Name) + '</body>')
  $datei = Join-Path $temp 'seite.html'
  [IO.File]::WriteAllText($datei, $kopie, $utf8)
  # Chrome ist ein Fensterprogramm: Ausgabe nur ueber eine Datei zuverlaessig lesbar
  $out = Join-Path $temp 'dom.txt'
  Start-Process $chrome -ArgumentList '--headless=new', '--disable-gpu', '--dump-dom', ([Uri]$datei).AbsoluteUri -Wait -NoNewWindow -RedirectStandardOutput $out -RedirectStandardError (Join-Path $temp 'err.txt')
  $dom = [IO.File]::ReadAllText($out, $utf8)
  $treffer = [regex]::Match($dom, '(?s)<pre id="md">(.*?)</pre>')
  if (-not $treffer.Success) { Write-Warning "Keine Ausgabe fuer $($seite.FullName)"; continue }

  $titel = [Net.WebUtility]::HtmlDecode([regex]::Match($html, '<title>(.*?)</title>').Groups[1].Value)
  $url = "https://marcboesch.ch/$ordner$($seite.Name)" -replace '/index\.html$', '/'
  $kopf = "---`ntitle: `"$($titel.Replace('"', '\"'))`"`nurl: $url`n---`n`n"
  [IO.File]::WriteAllText((Join-Path $quelle $md), $kopf + [Net.WebUtility]::HtmlDecode($treffer.Groups[1].Value), $utf8)
  "$md"
}
Remove-Item -LiteralPath $temp -Recurse -Force
