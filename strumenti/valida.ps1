# Checks the catalogue. Usage: powershell -ExecutionPolicy Bypass -File strumenti/valida.ps1 [-Id croazia] [-Brief]
# Exit code 1 = something is refused. Format: catalogo/FORMATO.md. Keep this file in plain ASCII (PowerShell 5.1).
param([string]$Catalogue, [string]$Id, [string]$Today, [switch]$Brief)
$ErrorActionPreference = 'Stop'
$app = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (-not $Catalogue) { $Catalogue = Join-Path $app 'catalogo' }
$Catalogue = (Resolve-Path $Catalogue).Path
$now = if ($Today) { [datetime]::ParseExact($Today, 'yyyy-MM-dd', $null) } else { (Get-Date).Date }
Add-Type -AssemblyName System.Drawing

$script:errors = New-Object Collections.ArrayList
$script:notes = New-Object Collections.ArrayList
function Add-Err($w, $m) { [void]$script:errors.Add("$w | $m") }
function Add-Note($w, $m) { [void]$script:notes.Add("$w | $m") }

# --- small tests ---
function Test-Has($o, $k) { ($null -ne $o) -and ($null -ne $o.PSObject.Properties[$k]) }
function Test-Text($v) { ($v -is [string]) -and ($v.Trim().Length -gt 0) }
function Test-Num($v) { ($v -is [int]) -or ($v -is [long]) -or ($v -is [decimal]) -or ($v -is [double]) }
function Test-Int($v, $a, $b) { (($v -is [int]) -or ($v -is [long])) -and ($v -ge $a) -and ($v -le $b) }
function Get-Keys($o) { if ($null -eq $o) { @() } else { @($o.PSObject.Properties | ForEach-Object { $_.Name }) } }

function Read-Json($path, $where) {
  if (-not (Test-Path -LiteralPath $path)) { Add-Err $where 'file is missing'; return $null }
  try { return (ConvertFrom-Json ([IO.File]::ReadAllText($path, [Text.Encoding]::UTF8))) }
  catch { Add-Err $where "not valid JSON: $($_.Exception.Message)"; return $null }
}
function Test-Fields($w, $o, $need, $may) {
  foreach ($k in $need) { if (-not (Test-Has $o $k)) { Add-Err $w "'$k' is missing" } }
  foreach ($k in (Get-Keys $o)) { if (($need -notcontains $k) -and ($may -notcontains $k)) { Add-Err $w "unknown key '$k'" } }
}
function Test-Checked($w, $v) {
  $d = [datetime]::MinValue
  if (-not ($v -is [string]) -or -not [datetime]::TryParseExact($v, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture, 'None', [ref]$d)) { Add-Err $w "'checked_at' must be a real date like 2026-12-23"; return }
  if ($d -gt $now) { Add-Err $w "'checked_at' is in the future ($v)"; return }
  if ($d -lt $now.AddMonths(-$rules.limits.stale_months)) { Add-Note $w "STALE: last checked $v, more than $($rules.limits.stale_months) months ago" }
}
function Test-Sources($w, $v, [switch]$Official) {
  $list = @($v | Where-Object { $null -ne $_ })
  if ($list.Count -eq 0) { Add-Err $w "'sources' is missing or empty"; return }
  $ok = $false
  foreach ($s in $list) {
    $u = $null
    if (-not ($s -is [string]) -or -not [Uri]::TryCreate($s, 'Absolute', [ref]$u) -or ($u.Scheme -notmatch '^https?$') -or ($u.Host -notmatch '\.') -or ($s -match '\s')) { Add-Err $w "source is not a web address: '$s'"; continue }
    if (($u.Host -match '(^|\.)example\.') -or ($u.Host -match '(^|\.)(google|bing|duckduckgo)\.' -and $u.AbsolutePath -match '^/(search|maps|$)')) { Add-Err $w "source is a placeholder or a search page: '$s'" }
    foreach ($d in $rules.official_domains) { if (($u.Host -eq $d) -or $u.Host.EndsWith(".$d")) { $ok = $true } }
  }
  if ($Official -and -not $ok) { Add-Err $w "needs at least one official source (see official_domains in regole.json)" }
}
function Test-Months($w, $v) {
  $m = @($v | Where-Object { $null -ne $_ })
  if ($m.Count -eq 0) { Add-Err $w "'months' is missing or empty"; return }
  foreach ($x in $m) { if (-not (Test-Int $x 1 12)) { Add-Err $w "'months' has a wrong value: $x" } }
  if (@($m | Select-Object -Unique).Count -ne $m.Count) { Add-Err $w "'months' repeats a month" }
}
function Test-Prose($w, $k, $v) {
  if (-not (Test-Text $v)) { Add-Err $w "'$k' is empty"; return }
  if ($v -match '(?i)\b(todo|tbd|lorem|xxx)\b') { Add-Err $w "'$k' still has a placeholder" }
  if ($v.Length -gt $rules.limits.text_max) { Add-Err $w "'$k' is too long ($($v.Length) characters, limit $($rules.limits.text_max))" }
}
function Test-Place($w, $ll) {
  $p = @($ll | Where-Object { $null -ne $_ })
  if ($p.Count -ne 2 -or -not (Test-Num $p[0]) -or -not (Test-Num $p[1])) { Add-Err $w "'ll' must be [lat, lng]"; return }
  if ($ctx.box -and ($p[0] -lt $ctx.box[1] -or $p[0] -gt $ctx.box[3] -or $p[1] -lt $ctx.box[0] -or $p[1] -gt $ctx.box[2])) { Add-Err $w "'ll' is outside the map outline: $($p -join ', ')" }
}

# --- one block ---
$blockNeed = 'id', 'destination', 'base', 'name', 'category', 'll', 'months', 'duration_h', 'difficulty', 'wild', 'cost_eur', 'optional', 'weather', 'text', 'photo', 'level', 'sources', 'checked_at'
$blockMay = 'cost_note', 'alternative', 'warning', 'walk', 'vehicle', 'art', 'chapter'
function Test-Block($b) {
  $w = "$($ctx.id)/$(if (Test-Text $b.id) { $b.id } else { '(block without id)' })"
  Test-Fields $w $b $blockNeed $blockMay
  if (-not ($b.id -is [string]) -or ($b.id -cnotmatch '^[a-z]{2}-[a-z0-9]+(-[a-z0-9]+)*$')) { Add-Err $w "'id' must look like al-osum" }
  if ($b.destination -cne $ctx.id) { Add-Err $w "'destination' is not '$($ctx.id)'" }
  if ($ctx.bases -cnotcontains $b.base) { Add-Err $w "base '$($b.base)' does not exist" }
  if (-not (Test-Text $b.name)) { Add-Err $w "'name' is empty" }
  if ($ctx.categories -cnotcontains $b.category) { Add-Err $w "category '$($b.category)' is not in destinazione.json" }
  Test-Place $w $b.ll
  Test-Months $w $b.months
  if (-not (Test-Num $b.duration_h) -or $b.duration_h -le 0 -or $b.duration_h -gt $rules.limits.day_h) { Add-Err $w "'duration_h' must be more than 0 and at most $($rules.limits.day_h)" }
  foreach ($k in 'difficulty', 'wild') { if (-not (Test-Int $b.$k 1 5)) { Add-Err $w "'$k' must be a whole number from 1 to 5" } }
  if ($null -eq $b.cost_eur) {
    if (Test-Has $b 'cost_eur') { if (Test-Text $b.cost_note) { Add-Note $w "GAP: price unknown ($($b.cost_note))" } else { Add-Err $w "'cost_eur' is null and 'cost_note' does not say why" } }
  } elseif (-not (Test-Num $b.cost_eur) -or $b.cost_eur -lt 0) { Add-Err $w "'cost_eur' must be a number or null" }
  foreach ($k in 'optional', 'weather') { if (-not ($b.$k -is [bool])) { Add-Err $w "'$k' must be true or false" } }
  if (($b.optional -eq $true) -and -not (Test-Text $b.alternative)) { Add-Err $w "optional, but 'alternative' is missing" }
  Test-Prose $w 'text' $b.text
  foreach ($k in 'warning', 'cost_note', 'alternative') { if ((Test-Has $b $k) -and -not (Test-Text $b.$k)) { Add-Err $w "'$k' is there but empty" } }
  if (Test-Has $b 'walk') {
    Test-Fields "$w walk" $b.walk @('km', 'up_m', 'hours') @()
    if ((Test-Num $b.walk.km) -and ($b.walk.km -gt $rules.limits.walk_km)) { Add-Note $w "long walk: $($b.walk.km) km, it must be the main event of the day" }
  }
  if ((Test-Has $b 'vehicle') -and ($b.vehicle -cne '4x4')) { Add-Err $w "'vehicle' can only be '4x4'" }
  if (-not (Test-Text $b.photo)) { Add-Err $w "'photo' is missing" } elseif ($ctx.photos -cnotcontains $b.photo) { Add-Err $w "photo '$($b.photo)' has no credit in foto.json" }
  if ((Test-Has $b 'art') -and ($ctx.art -cnotcontains $b.art)) { Add-Err $w "drawing '$($b.art)' does not exist" }
  if ((Test-Has $b 'chapter') -and ($ctx.chapters -cnotcontains $b.chapter)) { Add-Err $w "chapter '$($b.chapter)' is not in libro.json" }
  if ($rules.levels -cnotcontains $b.level) { Add-Err $w "'level' must be visited or researched" }
  Test-Sources $w $b.sources
  Test-Checked $w $b.checked_at
}

function Get-Drawings($file) {   # names of the drawings: "  laghi() {" inside art.js or disegni.js
  if (-not (Test-Path -LiteralPath $file)) { return @() }
  @([regex]::Matches([IO.File]::ReadAllText($file, [Text.Encoding]::UTF8), '(?m)^\s+([a-z]+)\(\) \{') | ForEach-Object { $_.Groups[1].Value })
}

# --- one destination ---
function Test-Destination($did) {
  $dir = Join-Path $Catalogue $did
  $script:ctx = @{ id = $did; box = $null; bases = @(); categories = @(); photos = @(); art = @(); chapters = @() }
  if (-not (Test-Path -LiteralPath $dir)) { Add-Err $did 'folder is missing'; return }
  $d = Read-Json "$dir/destinazione.json" "$did/destinazione.json"
  $bl = Read-Json "$dir/blocchi.json" "$did/blocchi.json"
  $dr = Read-Json "$dir/bozze.json" "$did/bozze.json"
  $ro = Read-Json "$dir/percorsi.json" "$did/percorsi.json"
  $ph = Read-Json "$dir/foto.json" "$did/foto.json"
  $ex = Read-Json "$dir/extra.json" "$did/extra.json"
  $bk = Read-Json "$dir/libro.json" "$did/libro.json"
  $tm = Read-Json "$dir/tempi.json" "$did/tempi.json"

  # map outline and drawings
  if (Test-Path -LiteralPath "$dir/mappa.js") {
    $m = [regex]::Match([IO.File]::ReadAllText("$dir/mappa.js"), '"B":\[([-\d.,]+)\]')
    if ($m.Success) { $ctx.box = @($m.Groups[1].Value.Split(',') | ForEach-Object { [double]::Parse($_, [Globalization.CultureInfo]::InvariantCulture) }) } else { Add-Err "$did/mappa.js" 'map outline has no bounds (B)' }
  } else { Add-Err "$did/mappa.js" 'map outline is missing' }
  $ctx.art = @(Get-Drawings (Join-Path $app 'art.js')) + @(Get-Drawings "$dir/disegni.js")

  # photos and credits
  $ctx.photos = @(Get-Keys $ph.photos)
  foreach ($k in $ctx.photos) {
    $p = $ph.photos.$k; $w = "$did/photo $k"
    Test-Fields $w $p @('author', 'licence', 'licence_url', 'url', 'w', 'h') @()
    if (-not (Test-Text $p.author)) { Add-Err $w 'credit has no author' }
    if ($rules.licences -cnotcontains $p.licence) { Add-Err $w "licence '$($p.licence)' is not allowed" }
    foreach ($u in 'licence_url', 'url') { if ($p.$u -notmatch '^https://\S+$') { Add-Err $w "credit has no valid '$u'" } }
    $f = "$dir/img/$k.jpg"
    if (-not (Test-Path -LiteralPath $f)) { Add-Err $w 'image file is missing'; continue }
    try { $im = [Drawing.Image]::FromFile($f); $iw = $im.Width; $ih = $im.Height; $im.Dispose() } catch { Add-Err $w 'image file cannot be opened'; continue }
    if ($iw -ne $p.w -or $ih -ne $p.h) { Add-Err $w "size is ${iw}x${ih}, foto.json says $($p.w)x$($p.h)" }
    if ($iw -lt $rules.limits.photo_min_px) { Add-Note $w "GAP: small photo, ${iw}x${ih}" }
  }
  if (Test-Path -LiteralPath "$dir/img") { Get-ChildItem -LiteralPath "$dir/img" -File | ForEach-Object { if ($ctx.photos -cnotcontains $_.BaseName) { Add-Err "$did/photo $($_.BaseName)" 'image without a credit in foto.json' } } }

  # book
  if ($bk) {
    $w = "$did/libro.json"
    Test-Fields $w $bk @('format', 'style', 'cover', 'animal', 'plates', 'chapters') @()
    $ctx.chapters = @(Get-Keys $bk.chapters)
    if ($ctx.chapters.Count -eq 0) { Add-Err $w 'the book has no chapters' }
    $open = 0
    foreach ($k in $ctx.chapters) {
      $c = $bk.chapters.$k
      Test-Fields "$w $k" $c @('t', 's', 'checked') @('f', 'w')
      if (-not (Test-Text $c.t) -or -not (Test-Text $c.s)) { Add-Err "$w $k" 'chapter without title or story' }
      if ($c.checked -ne $true) { $open++ }
      if (-not (Test-Has $bk.plates $k)) { Add-Err "$w $k" 'chapter without a plate' } elseif ($ctx.art -cnotcontains @($bk.plates.$k)[0]) { Add-Err "$w $k" "plate uses a drawing that does not exist: $(@($bk.plates.$k)[0])" }
    }
    if ($open) { Add-Note $w "GAP: $open of $($ctx.chapters.Count) book chapters not checked against a source" }
  }

  # destination
  if ($d) {
    $w = "$did/destinazione.json"
    Test-Fields $w $d @('format', 'id', 'name', 'country', 'language', 'thanks', 'timezone', 'currency', 'text', 'cover', 'categories', 'labels', 'airports', 'bases', 'climate', 'good_to_know', 'packing', 'phrases', 'driving', 'emergency', 'embassy') @('counters')
    if ($d.id -cne $did) { Add-Err $w "'id' is not the folder name" }
    foreach ($k in 'name', 'country', 'language', 'thanks', 'timezone') { if (-not (Test-Text $d.$k)) { Add-Err $w "'$k' is empty" } }
    Test-Prose $w 'text' $d.text
    if ($ctx.photos -cnotcontains $d.cover) { Add-Err $w "cover photo '$($d.cover)' has no credit in foto.json" }
    $ctx.categories = @(Get-Keys $d.categories)
    $ctx.bases = @($d.bases | ForEach-Object { $_.id })
    if ($ctx.bases.Count -eq 0) { Add-Err $w 'no bases' }
    if (@($ctx.bases | Select-Object -Unique).Count -ne $ctx.bases.Count) { Add-Err $w 'two bases with the same id' }
    foreach ($b in $d.bases) { Test-Fields "$w base $($b.id)" $b @('id', 'name', 'll') @(); Test-Place "$w base $($b.id)" $b.ll }
    foreach ($a in $d.airports) { Test-Fields "$w airport $($a.code)" $a @('code', 'name', 'll') @(); Test-Place "$w airport $($a.code)" $a.ll }
    if (@($d.airports).Count -eq 0) { Add-Err $w 'no airports' }
    Test-Fields "$w currency" $d.currency @('code', 'symbol', 'name', 'per_eur', 'checked_at') @('sources')
    if ($d.currency.code -cne 'EUR') { Test-Checked "$w currency" $d.currency.checked_at; Test-Sources "$w currency" $d.currency.sources }
    Test-Fields "$w climate" $d.climate @('base', 'tmax_c', 'tmin_c', 'years', 'sources', 'checked_at') @()
    if ($ctx.bases -cnotcontains $d.climate.base) { Add-Err "$w climate" "base '$($d.climate.base)' does not exist" }
    foreach ($k in 'tmax_c', 'tmin_c') { if (@($d.climate.$k | Where-Object { Test-Num $_ }).Count -ne 12) { Add-Err "$w climate" "'$k' must have 12 numbers" } }
    Test-Sources "$w climate" $d.climate.sources; Test-Checked "$w climate" $d.climate.checked_at
    foreach ($g in $d.good_to_know) { Test-Months "$w good_to_know" $g.months; Test-Prose "$w good_to_know" 'text' $g.text }
    foreach ($k in 'packing', 'phrases') { if (@($d.$k).Count -lt 3) { Add-Err $w "'$k' needs at least 3 entries" } }
    foreach ($k in 'driving', 'emergency', 'embassy') {
      $o = $d.$k
      if ($null -eq $o) { continue }
      Test-Sources "$w $k" $o.sources -Official
      Test-Checked "$w $k" $o.checked_at
    }
    if (@($d.driving.rules).Count -lt 1) { Add-Err "$w driving" 'no rules' }
    if (@($d.emergency.numbers).Count -lt 1) { Add-Err "$w emergency" 'no numbers' }
    foreach ($n in $d.emergency.numbers) { if (@($n).Count -ne 2 -or ($n[0] -notmatch '^[\d +]{3,}$')) { Add-Err "$w emergency" "wrong number: $($n -join ' ')" } }
    foreach ($k in 'name', 'address', 'phone') { if (-not (Test-Text $d.embassy.$k)) { Add-Err "$w embassy" "'$k' is missing" } }
  }

  # blocks and drafts
  $blocks = @{}
  if ($bl) {
    if (@($bl.blocks).Count -eq 0) { Add-Err "$did/blocchi.json" 'no blocks' }
    foreach ($b in $bl.blocks) {
      Test-Block $b
      if (Test-Text $b.id) {
        if ($script:allIds.ContainsKey($b.id)) { Add-Err "$did/$($b.id)" "id already used in $($script:allIds[$b.id])" } else { $script:allIds[$b.id] = $did }
        $blocks[$b.id] = $b
      }
    }
  }
  $drafts = @()
  foreach ($b in @($dr.drafts | Where-Object { $null -ne $_ })) {
    $e0 = $script:errors; $n0 = $script:notes
    $script:errors = New-Object Collections.ArrayList; $script:notes = New-Object Collections.ArrayList
    Test-Block $b
    $miss = @($script:errors | ForEach-Object { ($_ -split ' \| ', 2)[1] }); $script:errors = $e0; $script:notes = $n0
    $gone = @($miss | Where-Object { $_ -match "^'(\w+)' is missing$" } | ForEach-Object { ($_ -split "'")[1] } | Select-Object -Unique)   # one word per missing field, then the other problems
    $other = @($miss | Where-Object { $gone -notcontains ($_ -split "'")[1] })
    $miss = @(if ($gone.Count) { "missing $($gone -join ', ')" }) + $other
    if (-not (Test-Text $b.id) -or -not (Test-Text $b.name)) { Add-Err "$did/bozze.json" "a draft has no id or name" ; continue }
    if ($script:allIds.ContainsKey($b.id)) { Add-Err "$did/$($b.id)" "id already used in $($script:allIds[$b.id])" } else { $script:allIds[$b.id] = "$did (draft)" }
    $drafts += $b.id
    if ($miss.Count) { Add-Note "$did/$($b.id)" "DRAFT: $($miss -join '; ')" } else { Add-Note "$did/$($b.id)" 'DRAFT is complete: move it to blocchi.json' }
  }

  # driving times
  $idx = @{}
  if ($tm) {
    $w = "$did/tempi.json"
    Test-Sources $w $tm.sources; Test-Checked $w $tm.checked_at
    $i = 0; foreach ($p in $tm.points) { $idx[$p] = $i; $i++ }
    foreach ($p in @($d.airports | ForEach-Object { $_.code }) + $ctx.bases + @($blocks.Keys)) { if ($p -and -not $idx.ContainsKey($p)) { Add-Err $w "no driving times for '$p': run strumenti/tempi.ps1 -Id $did" } }
    if (@($tm.min).Count -ne $i -or @($tm.km).Count -ne $i) { Add-Err $w 'table does not match the list of points' }
  }

  # routes
  if ($ro -and @($ro.routes).Count -eq 0) { Add-Err "$did/percorsi.json" 'no ready routes' }
  $seen = @{}
  foreach ($r in $ro.routes) {
    $w = "$did/route $($r.id)"
    Test-Fields $w $r @('id', 'name', 'text', 'photo', 'months', 'difficulty', 'wild', 'vehicle', 'airport', 'budget_day_eur', 'days') @('budget_note')
    if (-not (Test-Text $r.id) -or $seen[$r.id]) { Add-Err $w "'id' is missing or repeated" } else { $seen[$r.id] = 1 }
    if (-not (Test-Text $r.name)) { Add-Err $w "'name' is empty" }
    Test-Prose $w 'text' $r.text
    Test-Months $w $r.months
    if ($ctx.photos -cnotcontains $r.photo) { Add-Err $w "photo '$($r.photo)' has no credit in foto.json" }
    foreach ($k in 'difficulty', 'wild') { if (-not (Test-Int $r.$k 1 5)) { Add-Err $w "'$k' must be a whole number from 1 to 5" } }
    if (@('car', '4x4') -cnotcontains $r.vehicle) { Add-Err $w "'vehicle' must be car or 4x4" }
    if (@($d.airports | ForEach-Object { $_.code }) -cnotcontains $r.airport) { Add-Err $w "airport '$($r.airport)' does not exist" }
    if ($null -eq $r.budget_day_eur) { if (Test-Has $r 'budget_day_eur') { Add-Note $w 'GAP: cost per day unknown' } } elseif (-not (Test-Num $r.budget_day_eur) -or $r.budget_day_eur -le 0) { Add-Err $w "'budget_day_eur' must be a number or null" }
    $used = @{}; $from = $r.airport; $n = 0; $last = @($r.days).Count
    if ($last -lt 4 -or $last -gt 14) { Add-Err $w "a route has 4 to 14 days, this one has $last" }
    foreach ($day in $r.days) {
      $n++; $v = "$w day $n"
      Test-Fields $v $day @('title', 'art', 'base', 'stops') @('drive_h', 'waiting', 'kind', 'plan_b', 'over_limit')
      if (-not (Test-Text $day.title)) { Add-Err $v "'title' is empty" }
      if ($ctx.art -cnotcontains $day.art) { Add-Err $v "drawing '$($day.art)' does not exist" }
      if ($null -eq $day.base) { if ($n -ne $last) { Add-Err $v 'no base to sleep in' } } elseif ($ctx.bases -cnotcontains $day.base) { Add-Err $v "base '$($day.base)' does not exist" }
      if ((Test-Has $day 'kind') -and (@('arrival', 'transfer', 'departure') -cnotcontains $day.kind)) { Add-Err $v "'kind' must be arrival, transfer or departure" }
      foreach ($q in @($day.waiting | Where-Object { $_ })) { if ($blocks.ContainsKey($q)) { Add-Note $v "'$q' is ready now: move it from 'waiting' to 'stops'" } elseif ($drafts -cnotcontains $q) { Add-Err $v "'waiting' names a draft that does not exist: $q" } }
      $stops = @($day.stops | Where-Object { $null -ne $_ })
      if ($stops.Count -eq 0 -and -not (Test-Has $day 'kind')) { Add-Err $v "no stops: add some, or say what the day is with 'kind'" }
      if ($stops.Count -gt $rules.limits.stops_day) { Add-Note $v "$($stops.Count) stops, the rule is $($rules.limits.stops_day)" }
      $path = @($from); $hours = 0.0; $weather = $false; $mt = -1
      foreach ($s in $stops) {
        Test-Fields "$v stop $($s.block)" $s @('block') @('at')
        if (-not $blocks.ContainsKey([string]$s.block)) { Add-Err $v "block '$($s.block)' does not exist or is still a draft"; continue }
        $b = $blocks[$s.block]
        if ($used[$b.id]) { Add-Err $v "'$($b.id)' is already on day $($used[$b.id])" } else { $used[$b.id] = $n }
        foreach ($mo in $r.months) { if (@($b.months) -notcontains $mo) { if ($b.optional) { Add-Note $v "month ${mo}: '$($b.id)' is closed, use its alternative" } else { Add-Err $v "month ${mo}: '$($b.id)' is closed or unsafe" } } }
        if ((Test-Has $b 'vehicle') -and ($r.vehicle -cne '4x4')) { Add-Err $v "'$($b.id)' needs a 4x4" }
        if ((Test-Int $b.difficulty 1 5) -and ($b.difficulty -gt $r.difficulty) -and -not $b.optional) { Add-Err $v "'$($b.id)' is harder than the route and is not optional" }
        if ($b.weather -eq $true) { $weather = $true }
        if (Test-Num $b.duration_h) { $hours += $b.duration_h }
        if (Test-Has $s 'at') {
          $t = [regex]::Match([string]$s.at, '^([01]\d|2[0-3]):([0-5]\d)$')
          if (-not $t.Success) { Add-Err $v "time '$($s.at)' must look like 09:30" } else { $x = [int]$t.Groups[1].Value * 60 + [int]$t.Groups[2].Value; if ($x -le $mt) { Add-Err $v "stops are not in time order at '$($s.at)'" }; $mt = $x }
        }
        $path += $b.id
      }
      if ($weather -and -not (Test-Text $day.plan_b)) { Add-Err $v "'plan_b' is missing: a stop depends on weather, water or season" }
      if ($null -eq $day.base) { $path += $r.airport } else { $path += $day.base }
      # driving: the longer of the tested programme and the table
      $min = 0; $leg = 0; $known = $true
      for ($i = 1; $i -lt $path.Count; $i++) {
        if (-not $idx.ContainsKey([string]$path[$i - 1]) -or -not $idx.ContainsKey([string]$path[$i])) { $known = $false; continue }
        $x = $tm.min[$idx[$path[$i - 1]]][$idx[$path[$i]]]
        if ($null -eq $x) { $known = $false; Add-Note $v "GAP: no road found between $($path[$i - 1]) and $($path[$i])"; continue }
        $min += $x; if ($x -gt $leg) { $leg = $x }
      }
      $dh = [math]::Round($min / 60, 1)
      if (-not $known -and -not (Test-Has $day 'drive_h')) { Add-Err $v "driving time unknown: add 'drive_h'" }
      if (Test-Has $day 'drive_h') { if (-not (Test-Num $day.drive_h) -or $day.drive_h -lt 0) { Add-Err $v "'drive_h' must be a number" } elseif ($day.drive_h -gt $dh) { $dh = $day.drive_h } }
      $over = @()
      if ($dh -gt $rules.limits.drive_h_day) { $over += "$dh h of driving (limit $($rules.limits.drive_h_day))" }
      if ($dh + $hours -gt $rules.limits.day_h) { $over += "$([math]::Round($dh + $hours, 1)) h in all (limit $($rules.limits.day_h))" }
      if ($over.Count) { if (Test-Text $day.over_limit) { Add-Note $v "OVER LIMIT, explained: $($over -join ', ')" } else { Add-Err $v "$($over -join ', '): change the day or explain it in 'over_limit'" } }
      if ($leg / 60 -gt $rules.limits.drive_h_leg) { Add-Note $v "$([math]::Round($leg / 60, 1)) h of driving without a stop" }
      if ($day.base) { $from = $day.base }
    }
  }

  # extras
  if ($ex) {
    $w = "$did/extra.json"
    Test-Fields $w $ex @('format', 'quiz', 'facts', 'missions', 'bingo') @()
    if (@($ex.quiz).Count -lt 10) { Add-Err $w 'the quiz needs at least 10 questions' }
    if (@($ex.bingo).Count -ne 16) { Add-Err $w 'the bingo needs 16 squares' }
    $i = 0
    foreach ($q in $ex.quiz) { $i++; if (-not (Test-Text $q.q) -or -not (Test-Text $q.x) -or @($q.o).Count -lt 2 -or -not (Test-Int $q.a 0 (@($q.o).Count - 1))) { Add-Err $w "question $i is not complete" } }
    foreach ($q in @($ex.quiz) + @($ex.facts) + @($ex.missions)) {
      if (-not (Test-Has $q 'block')) { Add-Err $w "an entry has no 'block' (use null for the whole country)" }
      elseif ($q.block -and -not $blocks.ContainsKey($q.block) -and ($drafts -cnotcontains $q.block)) { Add-Err $w "'$($q.block)' does not exist" }
    }
  }
  $script:count[$did] = "$($blocks.Count) blocks, $($drafts.Count) drafts, $(@($ro.routes | Where-Object { $null -ne $_ }).Count) routes, $($ctx.photos.Count) photos"
}

# --- run ---
$rules = Read-Json "$Catalogue/regole.json" 'regole.json'
if (-not $rules) { $script:errors; exit 1 }
$script:allIds = @{}; $script:count = @{}
$index = Read-Json "$Catalogue/indice.json" 'indice.json'
$list = @($index.destinations | Where-Object { $_ })
if ($list.Count -eq 0) { Add-Err 'indice.json' 'no destinations' }
Get-ChildItem -LiteralPath $Catalogue -Directory | ForEach-Object { if ($list -cnotcontains $_.Name) { Add-Note $_.Name 'folder is not in indice.json: the app will not offer it' } }
if ($Id) { $list = @($Id) }
foreach ($x in $list) {
  $e0 = $script:errors.Count
  Test-Destination $x
  $bad = $script:errors.Count - $e0
  "{0,-14} {1}  ({2})" -f $x, $(if ($bad) { "REFUSED, $bad problems" } else { 'OK' }), $script:count[$x]
}
if ($script:errors.Count) { "`nREFUSED"; $script:errors | ForEach-Object { "  $_" } }
if ($script:notes.Count) { if ($Brief) { "$($script:notes.Count) notes (run strumenti/valida.ps1 to read them)" } else { "`nNOTES"; $script:notes | ForEach-Object { "  $_" } } }
if ($script:errors.Count) { exit 1 }
exit 0
