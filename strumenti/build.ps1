# Writes catalogo/sommario.json (what the questions need) and sw.js (file list + version). Run it after every change, before publishing.
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$utf8 = New-Object Text.UTF8Encoding($false)
$skipDir = '^(strumenti|documenti|\.[^/]+)/'
$skip = @('sw.js', 'CLAUDE.md', 'README.md')
$onUse = '^(catalogo/[^/]+/|catalogo/(indice|regole)\.json$|vendor/|audio/)'   # not saved at install: destinations are saved when they are opened, the rest is heavy or already in sommario.json

# the catalogue is checked first: nothing is written if an entry is refused
& (Get-Process -Id $PID).Path -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot/valida.ps1" -Brief
if ($LASTEXITCODE -ne 0) { "sw.js NOT written: fix the catalogue first (strumenti/valida.ps1)"; exit 1 }

# --- catalogo/sommario.json: the app opens with this file only, however many destinations there are. One line each, same key names as the catalogue ---
function Read-Cat($p) { ConvertFrom-Json ([IO.File]::ReadAllText("$root/catalogo/$p", $utf8)) }
function Get-Part($o, $keys) { $h = [ordered]@{}; foreach ($k in $keys) { if ($o.PSObject.Properties[$k] -and -not ($o.$k -is [bool] -and -not $o.$k)) { $h[$k] = $o.$k } }; $h }
$rules = Read-Cat 'regole.json'
$rows = foreach ($id in (Read-Cat 'indice.json').destinations) {
  $d = Read-Cat "$id/destinazione.json"; $routes = @((Read-Cat "$id/percorsi.json").routes); $photos = (Read-Cat "$id/foto.json").photos
  $stops = @($routes | ForEach-Object { $_.days } | ForEach-Object { $_.stops } | Where-Object { $_ })
  $usedB = @($stops | ForEach-Object { $_.block }); $usedL = @($stops | ForEach-Object { $_.link })
  $all = @((Read-Cat "$id/blocchi.json").blocks); $links = @((Read-Cat "$id/collegamenti.json").links | Where-Object { $_ -and $usedL -ccontains $_.id })
  $names = @{}; foreach ($a in $d.airports) { $names[$a.code] = $a.name }; foreach ($p in @($d.hubs) + @($d.bases) + $all) { if ($p) { $names[$p.id] = $p.name } }
  $places = [ordered]@{}; foreach ($l in $links) { foreach ($p in $l.from, $l.to) { $places[$p] = $names[$p] } }
  $covers = [ordered]@{}; foreach ($r in $routes) { $covers[$r.photo] = Get-Part $photos.($r.photo) @('author', 'licence', 'licence_url', 'url') }
  $row = [ordered]@{
    id = $id
    dest = [ordered]@{ name = $d.name; climate = Get-Part $d.climate @('tmax_c', 'tmin_c') }
    routes = @($routes | ForEach-Object {
      $x = Get-Part $_ @('id', 'name', 'photo', 'months', 'difficulty', 'wild', 'vehicle', 'budget_day_eur')
      $x.days = @($_.days | ForEach-Object { $y = [ordered]@{ stops = @($_.stops | Where-Object { $_ } | ForEach-Object { Get-Part $_ @('block', 'link', 'back') }) }; if ($_.over_limit) { $y.over_limit = 1 }; $y })
      $x })
    blocks = @($all | Where-Object { $usedB -ccontains $_.id } | ForEach-Object { $x = Get-Part $_ @('id', 'name', 'months', 'difficulty', 'cost_eur', 'optional', 'photo'); if ($_.alternative) { $x.alternative = 1 }; if ($_.level -ceq 'visited') { $x.visited = 1 }; $x })
    links = @($links | ForEach-Object { Get-Part $_ @('id', 'by', 'from', 'to', 'months', 'cost_eur', 'overnight') })
    photos = $covers
    places = $places
  }
  if (Test-Path -LiteralPath "$root/catalogo/$id/disegni.js") { $row.drawings = $true }
  ConvertTo-Json $row -Depth 12 -Compress
}
$sum = "{`n`"format`":$($rules.format),`n`"regole`":" + (ConvertTo-Json (Get-Part $rules @('limits', 'matching', 'flights')) -Depth 6 -Compress) + ",`n`"destinazioni`":[`n" + (@($rows) -join ",`n") + "`n]}`n"
[IO.File]::WriteAllText("$root/catalogo/sommario.json", $sum, $utf8)

$files = @(); $sb = New-Object Text.StringBuilder
$tpl = [IO.File]::ReadAllText("$PSScriptRoot/sw-modello.js", $utf8)
Get-ChildItem $root -Recurse -File | ForEach-Object { $_.FullName.Substring($root.Length + 1).Replace('\', '/') } | Sort-Object | ForEach-Object {
  if ($_ -match $skipDir -or $_ -match '\.md$' -or $_.StartsWith('.') -or $skip -contains $_) { return }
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
