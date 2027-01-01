# Baut die verschluesselte (passwortgeschuetzte) Fassung der Website in einen Zielordner.
# Aufruf:  powershell -ExecutionPolicy Bypass -File deploy.ps1 -Ziel <Klon des Repos> -User <name> -Passwort <passwort>
# Das Passwort steht bewusst NICHT in dieser Datei.
param(
  [Parameter(Mandatory)][string]$Ziel,
  [Parameter(Mandatory)][string]$User,
  [Parameter(Mandatory)][string]$Passwort
)
$ErrorActionPreference = 'Stop'
$quelle = $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
$iterationen = 600000

$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$salt = New-Object byte[] 16; $rng.GetBytes($salt)
$kdf = New-Object System.Security.Cryptography.Rfc2898DeriveBytes(
  $utf8.GetBytes($User.ToLower() + ':' + $Passwort), $salt, $iterationen,
  [System.Security.Cryptography.HashAlgorithmName]::SHA256)
$key = $kdf.GetBytes(32)

$vorlage = @'
<!DOCTYPE html>
<html lang="de-CH">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>Marc B&ouml;sch &ndash; gesch&uuml;tzter Bereich</title>
<link rel="icon" href="images/logo.svg">
<style>
@font-face { font-family:Inter; src:url(fonts/inter-latin.woff2) format("woff2"); font-weight:100 900; }
* { box-sizing:border-box; margin:0; }
body { min-height:100vh; display:grid; place-items:center; padding:20px; background:#111116; font-family:Inter, system-ui, sans-serif; }
form { width:min(360px, 100%); background:#fff; border-radius:18px; padding:32px; display:grid; gap:16px; color:#1a1a1a; }
h1 { font-size:1.3rem; }
label { display:grid; gap:6px; font-size:.9rem; }
input { font:inherit; padding:12px; border:1px solid #d6d6de; border-radius:10px; }
button { font:inherit; font-weight:700; padding:13px; border:0; border-radius:100px; background:#111116; color:#fff; cursor:pointer; }
p { color:#c4003f; font-size:.9rem; }
[hidden] { display:none; }
</style>
</head>
<body>
<form id="login" hidden>
  <h1>Diese Website ist noch gesch&uuml;tzt</h1>
  <label>Benutzername<input name="user" autocomplete="username" required></label>
  <label>Passwort<input name="pass" type="password" autocomplete="current-password" required></label>
  <button type="submit">Anmelden</button>
  <p role="alert" hidden>Benutzername oder Passwort stimmt nicht.</p>
</form>
<script>
(function () {
  var SALT = '__SALT__', IV = '__IV__', DATA = '__DATA__', ITER = __ITER__;
  var form = document.getElementById('login');
  var fehler = form.querySelector('p');
  function bytes(b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); }
  function oeffnen(raw) {
    return crypto.subtle.importKey('raw', raw, 'AES-CBC', false, ['decrypt'])
      .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-CBC', iv: bytes(IV) }, k, bytes(DATA)); })
      .then(function (buf) {
        var html = new TextDecoder('utf-8', { fatal: true }).decode(buf);
        if (html.indexOf('<!DOCTYPE') !== 0) throw new Error('falsch');
        sessionStorage.setItem('schluessel', btoa(String.fromCharCode.apply(null, new Uint8Array(raw))));
        document.open(); document.write(html); document.close();
        if (location.hash) setTimeout(function () {
          var ziel = document.getElementById(location.hash.slice(1));
          if (ziel) ziel.scrollIntoView();
        }, 100);
      });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    fehler.hidden = true;
    var geheim = new TextEncoder().encode(form.elements.user.value.trim().toLowerCase() + ':' + form.elements.pass.value);
    crypto.subtle.importKey('raw', geheim, 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(SALT), iterations: ITER }, k, 256); })
      .then(oeffnen)
      .catch(function () { fehler.hidden = false; });
  });
  var gemerkt = sessionStorage.getItem('schluessel');
  if (gemerkt) window.addEventListener('load', function () { oeffnen(bytes(gemerkt).buffer).catch(function () { sessionStorage.removeItem('schluessel'); form.hidden = false; }); });
  else form.hidden = false;
})();
</script>
</body>
</html>
'@

# Seiten verschluesseln
$seiten = @(Get-ChildItem $quelle -Filter *.html) + @(Get-ChildItem (Join-Path $quelle 'en') -Filter *.html)
New-Item -ItemType Directory -Force (Join-Path $Ziel 'en') | Out-Null
$texte = @([IO.File]::ReadAllText((Join-Path $quelle 'style.css')), [IO.File]::ReadAllText((Join-Path $quelle 'theme.js')), 'images/logo-dark.svg')  # auch Bilder aus dem CSS mitkopieren
foreach ($seite in $seiten) {
  $html = [IO.File]::ReadAllText($seite.FullName, $utf8).TrimStart([char]0xFEFF)
  $texte += $html
  $aes = [System.Security.Cryptography.Aes]::Create()
  $aes.Key = $key; $aes.GenerateIV()
  $klar = $utf8.GetBytes($html)
  $geheim = $aes.CreateEncryptor().TransformFinalBlock($klar, 0, $klar.Length)
  $englisch = $seite.Directory.Name -eq 'en'
  $gate = $vorlage
  if ($englisch) {
    $gate = $gate.Replace('lang="de-CH"', 'lang="en-GB"').Replace('href="images/', 'href="../images/').Replace('url(fonts/', 'url(../fonts/')
    $gate = $gate.Replace('gesch&uuml;tzter Bereich', 'protected area').Replace('Diese Website ist noch gesch&uuml;tzt', 'This website is still protected').Replace('Benutzername<input', 'Username<input').Replace('Passwort<input', 'Password<input').Replace('>Anmelden<', '>Sign in<').Replace('Benutzername oder Passwort stimmt nicht.', 'Wrong username or password.')
  }
  $aus = $gate.Replace('__SALT__', [Convert]::ToBase64String($salt)).Replace('__IV__', [Convert]::ToBase64String($aes.IV)).Replace('__ITER__', "$iterationen").Replace('__DATA__', [Convert]::ToBase64String($geheim))
  [IO.File]::WriteAllText((Join-Path $Ziel $(if ($englisch) { 'en\' + $seite.Name } else { $seite.Name })), $aus, $utf8)
}

# .nojekyll: sonst wandelt GitHub Pages spaeter die .md-Dateien in HTML um und ueberschreibt die Seiten.
# Die .md-Dateien selbst werden hier bewusst NICHT mitkopiert: sie waeren trotz Login-Schutz lesbar.
[IO.File]::WriteAllText((Join-Path $Ziel '.nojekyll'), '')

# Nur tatsaechlich verwendete Dateien mitgeben
Copy-Item (Join-Path $quelle 'style.css'), (Join-Path $quelle 'menu.js'), (Join-Path $quelle 'booking.js'), (Join-Path $quelle 'quiz.js'), (Join-Path $quelle 'toc.js'), (Join-Path $quelle 'theme.js'), (Join-Path $quelle 'robots.txt') $Ziel -Force
Copy-Item (Join-Path $quelle 'fonts') $Ziel -Recurse -Force
New-Item -ItemType Directory -Force (Join-Path $Ziel 'images') | Out-Null
[regex]::Matches(($texte -join "`n"), 'images/[\w.\-]+') | ForEach-Object Value | Sort-Object -Unique |
  ForEach-Object { Copy-Item (Join-Path $quelle $_) (Join-Path $Ziel 'images') -Force }
"Fertig: $($seiten.Count) Seiten verschluesselt."
