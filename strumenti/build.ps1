# Writes catalogo/sommario.json (what the questions need) and sw.js (file list + version). Run it after every change, before publishing.
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$utf8 = New-Object Text.UTF8Encoding($false)
$skipDir = '^(strumenti|servizio|documenti|viaggi|\.[^/]+)/'   # viaggi/ holds the pages for Google: not part of the app. servizio/ runs elsewhere
$skip = @('sw.js', 'CLAUDE.md', 'README.md', 'sitemap.xml', 'robots.txt')
$onUse = '^(catalogo/[^/]+/|catalogo/(indice|regole)\.json$|foto/|vendor/|audio/|icons/(anteprima|icon-512|maskable)|logo\.png$|.*\.txt$)'   # not saved at install: destinations and photos are saved when they are opened, the rest is heavy, or not needed without network, or already in sommario.json

# the catalogue is checked first: nothing is written if an entry is refused
& (Get-Process -Id $PID).Path -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot/valida.ps1" -Brief
if ($LASTEXITCODE -ne 0) { "sw.js NOT written: fix the catalogue first (strumenti/valida.ps1)"; exit 1 }

# --- catalogo/sommario.json: the app opens with this file only, however many destinations there are. One line each, same key names as the catalogue ---
function Read-Cat($p) { ConvertFrom-Json ([IO.File]::ReadAllText("$root/catalogo/$p", $utf8)) }
function Get-Part($o, $keys) { $h = [ordered]@{}; foreach ($k in $keys) { if ($o.PSObject.Properties[$k] -and -not ($o.$k -is [bool] -and -not $o.$k)) { $h[$k] = $o.$k } }; $h }
$rules = Read-Cat 'regole.json'

# What costi.js needs to know about a route, the same as Componi.prezza() in the app: km and days by hire car, and one room for all the nights, [normal months, dear months].
# The way is followed like guida() in componi.js: after a ferry or a train the car stays behind, until they are back or take another one
function Get-Km($a, $z, $table) { if ($a -ceq $z) { return 0 }; if ($at.ContainsKey([string]$a) -and $at.ContainsKey([string]$z)) { $times.$table[$at[[string]$a]][$at[[string]$z]] } }
function Move-Car($to) {
  $a = $go.pos; $go.pos = $to; if ($a -ceq $to) { return }
  foreach ($p in @(@($a, $to), @($to, $a))) { $b = $byId[[string]$p[0]]; if ($b -and $b.pickup -eq $true -and $b.base -ceq $p[1]) { return } }
  if ($go.left) { $x = if ($go.left -ceq $a) { 0 } else { Get-Km $a $go.left 'min' }; if ($null -ne $x -and $x -le $rules.limits.local_min) { $go.left = $null } }
  if ($go.left -or $go.mode -cnotin 'car', '4x4') { return }
  $x = Get-Km $a $to 'km'; if ($x) { $go.km += $x }
  $x = Get-Km $a $to 'min'; if ($x) { $go.today += $x }
}
function Get-Pair($p) { if (@($p).Count -eq 2) { ,@($p) } else { ,@($p, $p) } }
function Get-Cost($r, $d) {
  $go = @{ pos = $r.airport; left = $null; mode = $null; km = 0; min = 0; today = 0 }; $was = $null; $first = -1; $last = -1; $n = @($r.days).Count
  for ($i = 0; $i -lt $n; $i++) {
    $go.today = 0; $day = @($r.days)[$i]; $go.mode = if ($day.vehicle) { $day.vehicle } else { $r.vehicle }
    if ($go.mode -cne $was) { $go.left = $null }; $was = $go.mode
    if ($go.mode -cin 'car', '4x4') { if ($first -lt 0) { $first = $i }; $last = $i }
    foreach ($s in @($day.stops | Where-Object { $_ })) {
      if (-not $s.link) { Move-Car $s.block; continue }
      $l = $byId[[string]$s.link]; $from, $to = if ($s.back) { $l.to, $l.from } else { $l.from, $l.to }
      Move-Car $from
      if ($s.new_car) { $go.left = $null } elseif ($go.mode -cin 'car', '4x4' -and -not $l.takes_car -and -not $go.left) { $go.left = $from }
      $go.pos = $to
    }
    if ($day.base) { Move-Car $day.base } elseif ($i -eq $n - 1) { Move-Car $(if ($r.airport_out) { $r.airport_out } else { $r.airport }) }
    if ($go.mode -cin 'car', '4x4') { $go.min += [math]::Max($go.today, 60 * $day.drive_h) }   # minutes at the wheel, as the app says them day by day: drive_h when it is longer
  }
  $c = [ordered]@{ km = $go.km; min = [int][math]::Floor($go.min + .5); car_days = $(if ($first -lt 0) { 0 } else { $last - $first + 1 }) }
  $beds = @($r.days | Where-Object { $_.base } | ForEach-Object { $k = $_.base; $b = @($d.bases | Where-Object { $_.id -ceq $k })[0].bed; if ($b) { $b } elseif ($d.prices.bed) { $d.prices.bed } else { $false } })
  if ($beds.Count -and $beds -notcontains $false) {
    $low = 0; $high = 0; foreach ($b in $beds) { $p = Get-Pair $b.eur; $low += $p[0]; $high += $p[1] }
    $c.bed = @($low, $high); $c.bed_at = @($beds | ForEach-Object { $_.checked_at } | Sort-Object)[0]
  }
  if ($r.car_extra) { $c.extra = $r.car_extra.eur }
  $c
}
$rows = foreach ($id in (Read-Cat 'indice.json').destinations) {
  $d = Read-Cat "$id/destinazione.json"; $routes = @((Read-Cat "$id/percorsi.json").routes | Where-Object { $_.retired -ne $true });   # a retired route is not offered any more: only the trips already made with it still open
  $photos = (Read-Cat "$id/foto.json").photos
  $stops = @($routes | ForEach-Object { $_.days } | ForEach-Object { $_.stops } | Where-Object { $_ })
  $usedB = @($stops | ForEach-Object { $_.block }); $usedL = @($stops | ForEach-Object { $_.link })
  $all = @((Read-Cat "$id/blocchi.json").blocks); $links = @((Read-Cat "$id/collegamenti.json").links | Where-Object { $_ -and $usedL -ccontains $_.id })
  $times = Read-Cat "$id/tempi.json"; $at = @{}; for ($i = 0; $i -lt $times.points.Count; $i++) { $at[$times.points[$i]] = $i }; $byId = @{}; foreach ($x in $all + $links) { $byId[$x.id] = $x }
  $names = @{}; foreach ($a in $d.airports) { $names[$a.code] = $a.name }; foreach ($p in @($d.hubs) + @($d.bases) + $all) { if ($p) { $names[$p.id] = $p.name } }
  $places = [ordered]@{}; foreach ($l in $links) { foreach ($p in $l.from, $l.to) { $places[$p] = $names[$p] } }
  $covers = [ordered]@{}; foreach ($r in $routes) { $covers[$r.photo] = Get-Part $photos.($r.photo) @('author', 'licence', 'licence_url', 'url') }
  $slept = @($routes | ForEach-Object { $_.days } | ForEach-Object { $_.base } | Where-Object { $_ })
  $sleep = [ordered]@{}; foreach ($b in $d.bases) { if ($slept -ccontains $b.id) { $sleep[$b.id] = @($b.name, [math]::Round($b.ll[0], 3), [math]::Round($b.ll[1], 3)) } }
  $row = [ordered]@{
    id = $id
    dest = [ordered]@{ name = $d.name; country = $d.country; towns = @($d.bases | ForEach-Object { $_.name }); climate = Get-Part $d.climate @('tmax_c', 'tmin_c') }   # country and towns: racconto.js knows which places a sentence names
    routes = @($routes | ForEach-Object {
      $x = Get-Part $_ @('id', 'name', 'photo', 'months', 'difficulty', 'wild', 'vehicle', 'budget_day_eur')
      $x.cost = Get-Cost $_ $d
      if ($_.climate) { $x.climate = Get-Part $_.climate @('tmax_c', 'tmin_c') }
      $x.beds = @(); $last = $null   # where one sleeps, in order: [place, nights]. The road drawn on every card (Cartina.strada)
      foreach ($day in $_.days) { if (!$day.base) { continue }; if ($day.base -ceq $last) { $x.beds[-1][1]++ } else { $x.beds += , @($day.base, 1); $last = $day.base } }
      $x.days = @($_.days | ForEach-Object { $y = [ordered]@{ stops = @($_.stops | Where-Object { $_ } | ForEach-Object { Get-Part $_ @('block', 'link', 'back') }) }; if ($_.over_limit) { $y.over_limit = 1 }; $y })
      $x })
    blocks = @($all | Where-Object { $usedB -ccontains $_.id } | ForEach-Object { $x = Get-Part $_ @('id', 'name', 'months', 'difficulty', 'cost_eur', 'optional', 'photo', 'category'); if ($_.walk) { $x.walk = Get-Part $_.walk @('km', 'hours') }; if ($_.alternative) { $x.alternative = 1 }; if ($_.level -ceq 'visited') { $x.visited = 1 }; $x })
    links = @($links | ForEach-Object { Get-Part $_ @('id', 'by', 'from', 'to', 'months', 'cost_eur', 'overnight') })
    sleep = $sleep
    photos = $covers
    places = $places
  }
  if ($d.prices) {
    $row.dest.prices = [ordered]@{ high = @($d.prices.high) }
    foreach ($k in 'car', 'car_big', 'car_4x4', 'fuel', 'food', 'local') { if ($d.prices.$k) { $row.dest.prices[$k] = Get-Part $d.prices.$k @('eur', 'checked_at') } }
  }
  if (Test-Path -LiteralPath "$root/catalogo/$id/disegni.js") { $row.drawings = $true }
  ConvertTo-Json $row -Depth 12 -Compress
}
$sum = "{`n`"format`":$($rules.format),`n`"regole`":" + (ConvertTo-Json (Get-Part $rules @('limits', 'matching', 'flights', 'official_domains')) -Depth 6 -Compress) + ",`n`"destinazioni`":[`n" + (@($rows) -join ",`n") + "`n]}`n"
[IO.File]::WriteAllText("$root/catalogo/sommario.json", $sum, $utf8)
# --- catalogo/breve.json: what the page of one trip needs of the summary, 1 KB instead of 55: the rules, the destinations there are, and which ones have drawings ---
$draw = [ordered]@{}; foreach ($id in (Read-Cat 'indice.json').destinations) { $draw[$id] = Test-Path -LiteralPath "$root/catalogo/$id/disegni.js" }
[IO.File]::WriteAllText("$root/catalogo/breve.json", "{`n`"regole`":" + (ConvertTo-Json (Get-Part $rules @('limits', 'matching', 'flights', 'official_domains')) -Depth 6 -Compress) + ",`n`"disegni`":" + (ConvertTo-Json $draw -Compress) + "`n}`n", $utf8)

# --- foto/: the light copies of the photos, made by foto-leggere.py. A copy of a photo that has changed or is gone is deleted: the app then shows the photo of the catalogue ---
$made = ConvertFrom-Json ([IO.File]::ReadAllText("$root/foto/fonti.json", $utf8)); $todo = 0
Get-ChildItem "$root/foto" -Recurse -Filter '*.avif' | ForEach-Object {
  $n = $_.Directory.Name + '/' + ($_.BaseName -replace '-p$', ''); $src = "$root/catalogo/$($n.Replace('/', '/img/')).jpg"
  if (-not $made.$n -or -not (Test-Path -LiteralPath $src) -or (Get-FileHash -LiteralPath $src -Algorithm SHA256).Hash -ne $made.$n) { Remove-Item -LiteralPath $_.FullName }
}
foreach ($id in (Read-Cat 'indice.json').destinations) { Get-ChildItem "$root/catalogo/$id/img" -Filter '*.jpg' | ForEach-Object { if (-not (Test-Path -LiteralPath "$root/foto/$id/$($_.BaseName).avif")) { $todo++ } } }
if ($todo) { "foto: $todo photos have no light copy. The app works, but these are slow on a phone. Make them with: python strumenti/foto-leggere.py, then run this again" }

# --- viaggi/ and sitemap.xml: the pages for Google, made by pagine.js when strumenti/sito.json says so. Before sw.js, because it also writes the address of the site in index.html ---
if (Get-Command node -ErrorAction SilentlyContinue) {
  node "$PSScriptRoot/pagine.js"
  if ($LASTEXITCODE -ne 0) { "sw.js NOT written: the pages for Google failed (strumenti/pagine.js)"; exit 1 }
} else { "pages for Google: NOT made, node is missing. Run this again where node is installed" }

$files = @(); $sb = New-Object Text.StringBuilder
$tpl = [IO.File]::ReadAllText("$PSScriptRoot/sw-modello.js", $utf8)
Get-ChildItem $root -Recurse -File | ForEach-Object { $_.FullName.Substring($root.Length + 1).Replace('\', '/') } | Sort-Object | ForEach-Object {
  if ($_ -match $skipDir -or $_ -match '\.md$' -or $_ -match '^google[0-9a-f]+\.html$' -or $_.StartsWith('.') -or $skip -contains $_) { return }
  [void]$sb.Append($_).Append((Get-FileHash -LiteralPath (Join-Path $root $_) -Algorithm SHA256).Hash)
  if ($_ -notmatch $onUse) { $files += "./$_" }
}
[void]$sb.Append($tpl)
$h = [Security.Cryptography.SHA256]::Create().ComputeHash($utf8.GetBytes($sb.ToString()))
$ver = (-join ($h | ForEach-Object { $_.ToString('x2') })).Substring(0, 10)
$list = "[`n" + ((@('./') + $files | ForEach-Object { "  `"$_`"" }) -join ",`n") + "`n]"
[IO.File]::WriteAllText("$root/sw.js", $tpl.Replace('__VERSION__', $ver).Replace('__FILES__', $list), $utf8)
"sw.js $ver, $($files.Count + 1) files"
"catalogo/sommario.json $([math]::Round($utf8.GetByteCount($sum) / 1024, 1)) KB, $(@($rows).Count) destinations"
