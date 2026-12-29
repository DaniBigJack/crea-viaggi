# Checks the catalogue. Usage: powershell -ExecutionPolicy Bypass -File strumenti/valida.ps1 [-Id croazia] [-Brief]
# Exit code 1 = something is refused. Format: catalogo/FORMATO.md. Keep this file in plain ASCII (PowerShell 5.1).
param([string]$Catalogue, [string]$Id, [string]$Today, [switch]$Brief)
$ErrorActionPreference = 'Stop'
$app = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (-not $Catalogue) { $Catalogue = Join-Path $app 'catalogo' }
$Catalogue = (Resolve-Path $Catalogue).Path
$now = if ($Today) { [datetime]::ParseExact($Today, 'yyyy-MM-dd', $null) } else { (Get-Date).Date }

$rules = $null
$script:errors = New-Object Collections.ArrayList
$script:notes = New-Object Collections.ArrayList
function Add-Err($w, $m) { [void]$script:errors.Add("$w | $m") }
function Add-Note($w, $m) { [void]$script:notes.Add("$w | $m") }

# --- small tests ---
function Test-Has($o, $k) { ($null -ne $o) -and ($null -ne $o.PSObject.Properties[$k]) }
function Test-Text($v) { ($v -is [string]) -and ($v.Trim().Length -gt 0) }
function Test-Num($v) { ($v -is [int]) -or ($v -is [long]) -or ($v -is [decimal]) -or ($v -is [double]) }
function Test-Int($v, $a, $b) { (($v -is [int]) -or ($v -is [long])) -and ($v -ge $a) -and ($v -le $b) }
function Test-Word($v, $words) { ($v -is [string]) -and ($words -ccontains $v) }
function Get-Clock($v) { $t = [regex]::Match([string]$v, '^([01]\d|2[0-3]):([0-5]\d)$'); if ($t.Success) { [int]$t.Groups[1].Value * 60 + [int]$t.Groups[2].Value } }   # minutes of the day, nothing if it is not a time
function Get-Late($v) { $t = [regex]::Match([string]$v, '^([01]\d|2[0-6]):([0-5]\d)$'); if ($t.Success) { [int]$t.Groups[1].Value * 60 + [int]$t.Groups[2].Value } }   # the same for a last ride: 24:35 is 35 minutes after midnight
function Get-Hour($m) { '{0:d2}:{1:d2}' -f [int][math]::Floor($m / 60.0), [int]($m % 60) }   # 485 = 08:05
function Get-Keys($o) { if ($null -eq $o) { @() } else { @($o.PSObject.Properties | ForEach-Object { $_.Name }) } }

function Read-Json($path, $where) {
  if (-not (Test-Path -LiteralPath $path)) { Add-Err $where 'file is missing'; return $null }
  try { $o = ConvertFrom-Json ([IO.File]::ReadAllText($path, [Text.Encoding]::UTF8)) }
  catch { Add-Err $where "not valid JSON: $($_.Exception.Message)"; return $null }
  if ($rules -and ($o.format -ne $rules.format)) { Add-Err $where "'format' must be $($rules.format)" }
  $o
}
function Get-JpegSize($path) {   # width and height from the file header: no image library, so it also runs outside Windows
  $x = [IO.File]::ReadAllBytes($path)
  if ($x.Length -lt 4 -or $x[0] -ne 0xFF -or $x[1] -ne 0xD8) { throw 'not a JPEG' }
  $i = 2
  while ($i + 8 -lt $x.Length) {
    if ($x[$i] -ne 0xFF) { throw 'broken JPEG' }
    $m = $x[$i + 1]
    if ($m -eq 0xFF) { $i++; continue }
    if ($m -ge 0xC0 -and $m -le 0xCF -and (@(0xC4, 0xC8, 0xCC) -notcontains $m)) { return @((256 * $x[$i + 7] + $x[$i + 8]), (256 * $x[$i + 5] + $x[$i + 6])) }
    $i += 2 + 256 * $x[$i + 2] + $x[$i + 3]
  }
  throw 'no size in the JPEG'
}
function Test-Fields($w, $o, $need, $may) {
  foreach ($k in $need) { if (-not (Test-Has $o $k)) { Add-Err $w "'$k' is missing" } }
  foreach ($k in (Get-Keys $o)) { if (($need -cnotcontains $k) -and ($may -cnotcontains $k)) { Add-Err $w "unknown key '$k'" } }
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
function Test-Months($w, $v, $k = 'months') {
  $m = @($v | Where-Object { $null -ne $_ })
  if ($m.Count -eq 0) { Add-Err $w "'$k' is missing or empty"; return }
  if (-not ($v -is [array])) { Add-Err $w "'$k' must be a list, like [6]"; return }
  foreach ($x in $m) { if (-not (Test-Int $x 1 12)) { Add-Err $w "'$k' has a wrong value: $x" } }
  if (@($m | Select-Object -Unique).Count -ne $m.Count) { Add-Err $w "'$k' repeats a month" }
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

function Get-Km($a, $z) {   # as the crow flies, between two [lat, lng]. Nothing if one of them is not a place: that is said elsewhere
  $p = @($a) + @($z)
  if ($p.Count -ne 4 -or @($p | Where-Object { Test-Num $_ }).Count -ne 4) { return }
  $p = @($p | ForEach-Object { [double]$_ }); $x = ($p[3] - $p[1]) * [math]::Cos($p[0] * [math]::PI / 180); $y = $p[2] - $p[0]
  111 * [math]::Sqrt($x * $x + $y * $y)
}

# --- 'flights' in regole.json: our margins, like the limits. The part may be missing, but not one of its numbers ---
function Test-Flights($f) {
  $w = 'regole.json flights'; $e0 = $script:errors.Count
  $mins = 'exit_min', 'exit_border_min', 'car_out_min', 'car_in_min', 'before_min', 'before_border_min', 'late_min'
  $clocks = 'night_until', 'wake', 'start', 'base_until', 'car_desk_until'
  Test-Fields $w $f ($mins + $clocks + @('drive_h', 'drive_h_far', 'far_h', 'rest_h', 'slow')) @()
  foreach ($k in $mins) { if ((Test-Has $f $k) -and -not (Test-Int $f.$k 0 600)) { Add-Err $w "'$k' must be whole minutes, from 0 to 600" } }
  foreach ($k in $clocks) { if ((Test-Has $f $k) -and ($null -eq (Get-Clock $f.$k))) { Add-Err $w "'$k' must be a time like 21:00" } }
  foreach ($p in @('drive_h', 0.5, $rules.limits.drive_h_day), @('drive_h_far', 0, $rules.limits.drive_h_day), @('far_h', 1, 14), @('rest_h', 1, 14), @('slow', 1, 2)) {
    $x = $f.($p[0]); if ((Test-Has $f $p[0]) -and (-not (Test-Num $x) -or $x -lt $p[1] -or $x -gt $p[2])) { Add-Err $w "'$($p[0])' must be a number from $($p[1]) to $($p[2])" }
  }
  if ($script:errors.Count -gt $e0) { return }
  foreach ($p in @('exit_min', 'exit_border_min'), @('before_min', 'before_border_min'), @('drive_h_far', 'drive_h')) { if ($f.($p[0]) -gt $f.($p[1])) { Add-Err $w "'$($p[0])' cannot be more than '$($p[1])'" } }
  foreach ($p in @('night_until', 'wake'), @('wake', 'start'), @('start', 'base_until'), @('start', 'car_desk_until')) { if ((Get-Clock $f.($p[0])) -gt (Get-Clock $f.($p[1]))) { Add-Err $w "'$($p[0])' cannot be later than '$($p[1])'" } }
}

# --- where to sleep, at a base or near an airport. $at = where that is ---
function Test-Sleep($w, $s, $at) {
  Test-Fields $w $s @('area', 'why', 'sources', 'checked_at') @('avoid', 'parking', 'busy', 'search', 'll', 'only')
  foreach ($k in 'area', 'why') { if (Test-Has $s $k) { Test-Prose $w $k $s.$k } }
  foreach ($k in 'avoid', 'parking', 'search', 'only') { if ($null -ne $s.$k) { Test-Prose $w $k $s.$k } }
  if ($s.search -match '://|www\.') { Add-Err $w "'search' must be words, not a web address" }
  if ($null -ne $s.busy) { Test-Months $w $s.busy 'busy' }
  if ($null -ne $s.ll) {
    Test-Place $w $s.ll
    $km = Get-Km $s.ll $at; if (($null -ne $km) -and ([math]::Round($km) -gt 30)) { Add-Err $w "'ll' is $([math]::Round($km)) km away (limit 30): that is another base" }
  }
  Test-Sources $w $s.sources
  Test-Checked $w $s.checked_at
}

# --- prices, for the cost per day that costi.js calculates. The numbers are only a net for typing mistakes (a price in local money, a missing point) ---
$priceRange = @{ car = 5, 600; car_big = 5, 800; car_4x4 = 5, 1000; fuel = 0.1, 5; food = 5, 200; local = 0, 60; bed = 10, 1000; car_extra = 0, 2000 }
function Test-Price($w, $k, $p, $high) {   # $high = the busy months, only to know if there are any
  if (-not ($p -is [Management.Automation.PSCustomObject])) { Add-Err $w "'$k' must be { eur, sources, checked_at }"; return }
  $w = "$w $k"
  Test-Fields $w $p @('eur', 'sources', 'checked_at') @()
  if (Test-Has $p 'eur') {
    $e = $p.eur; $min, $max = $priceRange[$k]
    if ($k -ceq 'car_extra') { if (-not (Test-Num $e)) { Add-Err $w "'eur' must be one number: euros per car for the whole trip"; $e = $null } }
    elseif (-not (Test-Num $e) -and -not ($e -is [array] -and $e.Count -eq 2 -and (Test-Num $e[0]) -and (Test-Num $e[1]))) { Add-Err $w "'eur' must be one number, or two: [normal months, busy months]"; $e = $null }
    foreach ($x in @($e | Where-Object { $null -ne $_ })) { if ($x -lt $min -or $x -gt $max) { Add-Err $w "'eur' is $x, it must be from $min to $max euros" } }
    if ($e -is [array]) {
      if ($e[0] -gt $e[1]) { Add-Err $w "'eur' is [normal months, busy months]: the second cannot be lower ($($e -join ', '))" }
      if (@($high | Where-Object { $null -ne $_ }).Count -eq 0) { Add-Err $w "'eur' has two prices, but 'high' in 'prices' names no busy month" }
    }
  }
  if (Test-Has $p 'sources') { Test-Sources $w $p.sources }
  if (Test-Has $p 'checked_at') { Test-Checked $w $p.checked_at }
}
function Test-Prices($w, $p) {
  if (-not ($p -is [Management.Automation.PSCustomObject])) { Add-Err $w "it must be { high, car, fuel, food... }"; return }
  $items = 'car', 'car_big', 'car_4x4', 'fuel', 'food', 'local', 'bed'
  Test-Fields $w $p @('high') $items
  if (Test-Has $p 'high') {   # [] = no month is dearer than the others
    if (-not ($p.high -is [array])) { Add-Err $w "'high' must be a list of months, like [7, 8]" }
    elseif ($p.high.Count -ge 12) { Add-Err $w "'high' has all the months: the normal prices would never be used" }
    elseif ($p.high.Count) { Test-Months $w $p.high 'high' }
  }
  foreach ($k in $items) { if ($null -ne $p.$k) { Test-Price $w $k $p.$k $p.high } }
}
function Get-CostGaps($r) {   # what costi.js still needs for this route: if something is missing the app says "da calcolare"
  $p = $d.prices; $miss = @(); $car = $false
  foreach ($day in $r.days) { if (@('car', '4x4') -ccontains $(if (Test-Has $day 'vehicle') { $day.vehicle } else { $r.vehicle })) { $car = $true } }
  if ($null -eq $p) { $miss += "'prices'" } else {
    foreach ($k in @('food') + $(if (-not $car) { 'local' } elseif ($r.vehicle -ceq '4x4') { 'car_4x4', 'fuel' } else { 'car', 'car_big', 'fuel' })) { if ($null -eq $p.$k) { $miss += "'$k'$(if ($k -ceq 'car_big') { ' (only from 4 people)' })" } }
    $beds = @($r.days | ForEach-Object { $_.base } | Where-Object { $_ } | Select-Object -Unique | Where-Object { $x = $_; $null -eq $p.bed -and $null -eq @($d.bases | Where-Object { $_.id -ceq $x })[0].bed })
    if ($beds.Count) { $miss += "'bed' of $($beds -join ', ')" }
  }
  if ($car -and $null -eq $r.car_extra) { $miss += "'car_extra'" }
  $miss
}

# --- time zone: an IANA name, the only kind that a phone understands ---
$knowsZones = try { [void][TimeZoneInfo]::FindSystemTimeZoneById('Europe/Rome'); $true } catch { $false }   # Windows PowerShell 5.1 does not: there only the shape is checked
function Test-Zone($w, $v) {
  $ok = ($v -is [string]) -and ($v -cmatch '^(Africa|America|Antarctica|Arctic|Asia|Atlantic|Australia|Europe|Indian|Pacific)(/[A-Z][A-Za-z_-]+){1,2}$')
  if ($ok -and $knowsZones) { try { [void][TimeZoneInfo]::FindSystemTimeZoneById($v) } catch { $ok = $false } }
  if (-not $ok) { Add-Err $w "'timezone' must be a name like America/Cancun: '$v'" }
}

function Test-Climate($w, $c) {   # of a destination or of a route
  Test-Fields $w $c @('base', 'tmax_c', 'tmin_c', 'years', 'sources', 'checked_at') @()
  if ((Test-Has $c 'base') -and ($ctx.bases -cnotcontains $c.base)) { Add-Err $w "base '$($c.base)' does not exist" }
  $full = $true
  foreach ($k in 'tmax_c', 'tmin_c') { if (-not ($c.$k -is [array]) -or $c.$k.Count -ne 12 -or @($c.$k | Where-Object { Test-Num $_ }).Count -ne 12) { $full = $false; if (Test-Has $c $k) { Add-Err $w "'$k' must have 12 numbers" } } }
  if ($full) { foreach ($i in 0..11) { if ($c.tmin_c[$i] -gt $c.tmax_c[$i]) { Add-Err $w "month $($i + 1): the night is warmer than the day ($($c.tmin_c[$i]) and $($c.tmax_c[$i]))" } } }
  if ((Test-Has $c 'years') -and -not (Test-Text $c.years)) { Add-Err $w "'years' is empty" }
  Test-Sources $w $c.sources; Test-Checked $w $c.checked_at
}

# --- holidays and special days ---
function Get-Day($v) {   # 2027-04-29 or, for every year, 12-29. Nothing if there is no such day. 29 February is not in every year
  $x = [datetime]::MinValue
  foreach ($y in '', '2027-') { if (($v -is [string]) -and [datetime]::TryParseExact("$y$v", 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture, 'None', [ref]$x)) { return $x } }
}
function Test-Span($w, $a, $z, $yearA, $yearZ, $long) {   # from $a to $z, both days that exist, with the year or without
  if ($yearA -ne $yearZ) { Add-Err $w "'from' and 'to': the year in both, or in none"; return }
  $n = ($z - $a).Days + 1
  if ($yearA -and ($n -lt 1)) { Add-Err $w "'from' is after 'to'"; return }
  if ($n -lt 1) { $n += 365 }   # across New Year
  if ($n -gt 92) { Add-Err $w "it lasts $n days: more than three months is $long, or 'from' and 'to' are swapped" }
  if ($yearA -and ($z -lt $now)) { Add-Note $w "it is over ($($z.ToString('yyyy-MM-dd'))): write the next one" }
}
function Test-Period($w, $p) {
  Test-Fields $w $p @('name', 'from', 'to', 'text', 'sources', 'checked_at') @('avoid', 'before', 'bases')
  if (Test-Has $p 'before') { Test-Prose $w 'before' $p.before; if ("$($p.before)".Length -gt 140) { Add-Err $w "'before' must be one short sentence: $("$($p.before)".Length) characters, limit 140" } }
  if (Test-Has $p 'bases') {
    if (-not ($p.bases -is [array]) -or $p.bases.Count -eq 0) { Add-Err $w "'bases' must be a list of bases, like ['rovaniemi']" }
    else {
      foreach ($x in $p.bases) { if ($ctx.bases -cnotcontains $x) { Add-Err $w "base '$x' does not exist" } }
      if (@($p.bases | Select-Object -Unique).Count -ne $p.bases.Count) { Add-Err $w "'bases' repeats a base" }
    }
  }
  if ((Test-Has $p 'name') -and -not (Test-Text $p.name)) { Add-Err $w "'name' is empty" }
  if (Test-Has $p 'text') { Test-Prose $w 'text' $p.text }
  if ((Test-Has $p 'avoid') -and -not ($p.avoid -is [bool])) { Add-Err $w "'avoid' must be true or false" }
  Test-Sources $w $p.sources; Test-Checked $w $p.checked_at
  $a = Get-Day $p.from; $z = Get-Day $p.to
  foreach ($k in 'from', 'to') { if ((Test-Has $p $k) -and ($null -eq (Get-Day $p.$k))) { Add-Err $w "'$k' must be a day that exists, like 2027-04-29, or 12-29 for every year: '$($p.$k)'" } }
  if (($null -eq $a) -or ($null -eq $z)) { return }
  Test-Span $w $a $z ($p.from.Length -eq 10) ($p.to.Length -eq 10) "a season (use 'months' in good_to_know)"
}

# --- a line that holds only in some trips: in these months, with one of these places, for who drives. $trips, $blocks, $drafts come from Test-Destination ---
$whenKeys = 'months', 'blocks', 'car'
function Test-When($w, $o) {
  $has = @($whenKeys | Where-Object { Test-Has $o $_ })
  if ($has.Count -eq 0) { return }
  $e0 = $script:errors.Count
  if ($has -ccontains 'months') { Test-Months $w $o.months }
  if ($has -ccontains 'blocks') {
    $x = $o.blocks
    if (-not ($x -is [array]) -or $x.Count -eq 0) { Add-Err $w "'blocks' must be a list of places, like ['al-osum']" }
    else {
      foreach ($k in $x) { if ((@($blocks.Keys) -cnotcontains $k) -and ($drafts -cnotcontains $k)) { Add-Err $w "'$k' does not exist" } }
      if (@($x | Select-Object -Unique).Count -ne $x.Count) { Add-Err $w "'blocks' repeats a place" }
    }
  }
  if (($has -ccontains 'car') -and (-not ($o.car -is [bool]) -or -not $o.car)) { Add-Err $w "'car' can only be true (only for who drives): leave it out for everybody" }
  if ($script:errors.Count -gt $e0) { return }
  foreach ($t in $trips) {
    if (($null -ne $o.months) -and @($o.months | Where-Object { $t.months -contains $_ }).Count -eq 0) { continue }
    if (($null -ne $o.blocks) -and @($o.blocks | Where-Object { $t.blocks -ccontains $_ }).Count -eq 0) { continue }
    if ($o.car -and -not $t.car) { continue }
    return
  }
  Add-Note $w "nobody sees it now: no route has $(@($has | ForEach-Object { if ($_ -ceq 'car') { 'a hire car' } else { "one of its $_" } }) -join ' and ')"
}

# --- days when a place is closed, or when a ride does not run at all ---
function Test-Closed($w, $b) {
  if ($null -ne $b.closed_days) {   # 1 = Monday, 7 = Sunday
    $x = $b.closed_days
    if (-not ($x -is [array]) -or $x.Count -eq 0 -or @($x | Where-Object { Test-Int $_ 1 7 }).Count -ne $x.Count) { Add-Err $w "'closed_days' must be a list of weekdays from 1 (Monday) to 7 (Sunday), like [1]" }
    elseif (@($x | Select-Object -Unique).Count -ne $x.Count) { Add-Err $w "'closed_days' repeats a day: $($x -join ', ')" }
    elseif ($x.Count -eq 7) { Add-Err $w "'closed_days' has all seven days: it is never open" }
  }
  if (Test-Has $b 'closed_days_months') {
    if ($null -eq $b.closed_days) { Add-Err $w "'closed_days_months' needs 'closed_days'" }
    if (-not ($b.closed_days_months -is [array])) { Add-Err $w "'closed_days_months' must be a list of months, like [1, 7]" }
    else { Test-Months "$w closed_days_months" $b.closed_days_months; if ($b.closed_days_months.Count -eq 12) { Add-Err $w "'closed_days_months' has all twelve months: leave it out" } }
  }
  if ($null -ne $b.closed_dates) {
    if (-not ($b.closed_dates -is [array]) -or $b.closed_dates.Count -eq 0) { Add-Err $w "'closed_dates' must be a list, like ['12-25', '12-28/01-01']" }
    else {
      if (@($b.closed_dates | Select-Object -Unique).Count -ne $b.closed_dates.Count) { Add-Err $w "'closed_dates' repeats a date" }
      foreach ($x in $b.closed_dates) {
        $p = @("$x".Split('/')); $a = Get-Day $p[0]; $z = Get-Day $p[-1]; $v = "$w closed_dates '$x'"
        if (-not ($x -is [string]) -or $p.Count -gt 2 -or ($null -eq $a) -or ($null -eq $z)) { Add-Err $v 'must be a day that exists, 12-25 or 2027-03-26, or two with a slash, 12-28/01-01'; continue }
        Test-Span $v $a $z ($p[0].Length -eq 10) ($p[-1].Length -eq 10) 'a season: use months'
      }
    }
  }
}

# --- when it is dark, and when the sun sets: the same calculation as sole() in voli.js, with the sun 12 degrees below the horizon (NOTTE), or 0.833 for the sunset, and nothing after 23:30 (MEZZANOTTE). If one changes, the other must change too ---
$darkSun = -12; $setSun = -0.833; $darkLast = 23 * 60 + 30
# Windows PowerShell 5.1 knows only the names of Windows. A zone that is not here: a note says that the dark was not checked
$winZones = @{ 'Europe/Tirane' = 'Central Europe'; 'Atlantic/Canary' = 'GMT'; 'America/Costa_Rica' = 'Central America'; 'Europe/Athens' = 'GTB'; 'Europe/Zagreb' = 'Central European'; 'Asia/Tokyo' = 'Tokyo'; 'Atlantic/Reykjavik' = 'Greenwich'; 'Europe/Helsinki' = 'FLE'; 'Africa/Casablanca' = 'Morocco'; 'America/Cancun' = 'Eastern Standard Time (Mexico)'
  'America/Merida' = 'Central Standard Time (Mexico)'; 'Europe/Oslo' = 'W. Europe'; 'Europe/Rome' = 'W. Europe'; 'Pacific/Auckland' = 'New Zealand'; 'Europe/Warsaw' = 'Central European'; 'Asia/Bangkok' = 'SE Asia'; 'Europe/Istanbul' = 'Turkey' }
function Find-Zone($name) {
  $win = $winZones[[string]$name]; if ($win -and ($win -notmatch 'Standard Time')) { $win += ' Standard Time' }
  foreach ($x in $name, $win) { if ($x) { try { return [TimeZoneInfo]::FindSystemTimeZoneById($x) } catch { } } }
}
function Get-Dark($ll, $day, $zone, $utc, $sun = $darkSun) {   # minutes of the day when it gets dark, or infinity. With $setSun the sunset, not rounded; minus infinity = the sun does not rise
  $r = [math]::PI / 180; $n = ($day - [datetime]'1970-01-01').Days + 0.5 + 2440587.5 - 2451545 + 0.0008; $j = $n - $ll[1] / 360
  $m = (357.5291 + 0.98560028 * $j) % 360; $c = 1.9148 * [math]::Sin($m * $r) + 0.02 * [math]::Sin(2 * $m * $r) + 0.0003 * [math]::Sin(3 * $m * $r); $l = ($m + $c + 282.9372) % 360
  $noon = 2451545 + $j + 0.0053 * [math]::Sin($m * $r) - 0.0069 * [math]::Sin(2 * $l * $r); $sd = [math]::Sin($l * $r) * [math]::Sin(23.4397 * $r)
  $cos = ([math]::Sin($sun * $r) - [math]::Sin($ll[0] * $r) * $sd) / ([math]::Cos($ll[0] * $r) * [math]::Cos([math]::Asin($sd)))
  if ($cos -lt -1) { return [double]::PositiveInfinity }
  if (($sun -eq $setSun) -and $cos -gt 1) { return [double]::NegativeInfinity }
  $h = if ($null -ne $utc) { $utc } else { $zone.GetUtcOffset([datetime]::SpecifyKind($day.AddHours(12), 'Utc')).TotalHours }
  $x = ($noon + $(if ($cos -gt 1) { 0 } else { [math]::Acos($cos) / $r / 360 }) - 2440587.5 - ($day - [datetime]'1970-01-01').Days) * 1440 + $h * 60
  if ($x -gt $darkLast) { [double]::PositiveInfinity } elseif ($sun -eq $setSun) { $x } else { [math]::Ceiling($x / 5 - 1e-6) * 5 }
}
function Get-DarkMonth($b, $mo, $sun = $darkSun) {   # the earliest and the latest hour of that month (next year), at that place. Infinity = on some days it comes too late, or never. Nothing = it cannot be calculated
  $k = "$($b.id) $mo $sun"
  if (-not $ctx.dark.ContainsKey($k)) {
    $ctx.dark[$k] = $null; $ll = @($b.ll | Where-Object { Test-Num $_ }); $base = @($d.bases | Where-Object { $_.id -ceq $b.base })[0]
    $utc = if ($null -eq $base.timezone) { $d.utc_h }; $zone = Find-Zone $(if ($null -ne $base.timezone) { $base.timezone } else { $d.timezone })
    if ($ll.Count -eq 2 -and (($null -ne $utc) -or $zone)) {
      $day = New-Object datetime ($now.Year + 1), $mo, 1
      $x = @(while ($day.Month -eq $mo) { Get-Dark $ll $day $zone $utc $sun; $day = $day.AddDays(1) }) | Measure-Object -Minimum -Maximum
      $ctx.dark[$k] = @($x.Minimum, $x.Maximum)
    }
  }
  if ($null -ne $ctx.dark[$k]) { , $ctx.dark[$k] }
}
function Test-Dark($w, $b) {
  $m = @($b.months | Where-Object { Test-Int $_ 1 12 }); $late = @(); $gap = $false
  foreach ($mo in $m) { $x = Get-DarkMonth $b $mo; if ($null -eq $x) { $gap = $true } elseif ([double]::IsInfinity($x[1])) { $late += $mo } }
  if ($late.Count) { Add-Err $w "'open' is 'dark', but in month $($late -join ', ') it gets dark after $(Get-Hour $darkLast), or never: the app has no hour to write. Take these months out, or write the two hours of 'open'" }
  if ($gap) { Add-Note $w "the hour of the dark is not checked: this PowerShell does not know the time zone '$($d.timezone)'. Run it with PowerShell 7" }
}
# At sunset (alTramonto in voli.js): the sun goes down while they are there, never in the first or in the last quarter of the visit, 30 minutes at most
function Get-SunsetHour($b, $at, $set) {   # the hour people read on a day with that sunset. $at = the written one, or nothing
  $long = $b.duration_h * 60; $edge = [math]::Min(30, $long / 4)
  [math]::Min([math]::Floor(($set - $edge) / 5 + 1e-6) * 5, [math]::Max([math]::Ceiling(($set - $long + $edge) / 5 - 1e-6) * 5, [int]$at))
}
function Test-Sunset($w, $b) {
  $late = @(); $never = @(); $gap = $false
  foreach ($mo in @($b.months | Where-Object { Test-Int $_ 1 12 })) { $x = Get-DarkMonth $b $mo $setSun; if ($null -eq $x) { $gap = $true } elseif ([double]::IsNegativeInfinity($x[0])) { $never += $mo } elseif ([double]::IsPositiveInfinity($x[1])) { $late += $mo } }
  if ($late.Count) { Add-Err $w "'open' is 'sunset', but in month $($late -join ', ') the sun sets after $(Get-Hour $darkLast), or never. Take these months out, or write another 'open'" }
  if ($never.Count) { Add-Err $w "'open' is 'sunset', but in month $($never -join ', ') there are days when the sun does not rise. Take these months out, or write another 'open'" }
  if ($gap) { Add-Note $w "the hour of the sunset is not checked: this PowerShell does not know the time zone '$($d.timezone)'. Run it with PowerShell 7" }
}
# The stops of a day with a visit for the sunset: it cannot end on the next stop, nor begin before the one before ends (contro in voli.js). A note says when people read another hour
function Test-SunsetDay($v, $stops, $months) {
  $long = { param($s) 60 * $(if ($s.link) { $links[[string]$s.link].hours } else { $blocks[[string]$s.block].duration_h }) }
  for ($k = 0; $k -lt $stops.Count; $k++) {
    $s = $stops[$k]; $b = $blocks[[string]$s.block]; if (-not $s.block -or -not $b -or -not (Test-Word $b.open @('sunset')) -or -not (Test-Num $b.duration_h)) { continue }
    $at = if (Test-Has $s 'at') { Get-Clock $s.at }; $moved = @(); $clash = @(); $hours = @()
    $next = @($stops | Select-Object -Skip ($k + 1) | Where-Object { Test-Has $_ 'at' })[0]; $prev = @($stops | Select-Object -First $k | Where-Object { Test-Has $_ 'at' })[-1]
    foreach ($mo in @($months | Where-Object { @($b.months) -contains $_ })) {
      $q = Get-DarkMonth $b $mo $setSun; if (($null -eq $q) -or [double]::IsInfinity($q[0]) -or [double]::IsInfinity($q[1])) { continue }
      foreach ($set in $q) {
        $h = Get-SunsetHour $b $at $set; if ($h -eq $at) { continue }
        if ($null -ne $at) { $moved += $mo; $hours += $h }
        if ($next -and ((Get-Clock $next.at) -lt $h + (& $long $s))) { $clash += $mo; $with = $next }
        elseif ($prev -and (($null -eq $at) -or $h -lt $at) -and ((Get-Clock $prev.at) + (& $long $prev) -gt $h)) { $clash += $mo; $with = $prev }
      }
    }
    if ($clash.Count) { Add-Err $v "'$($b.id)' is for the sunset, but in month $(@($clash | Select-Object -Unique) -join ', ') there is no time for it next to '$($with.block)$($with.link)' at $($with.at): change the day, or the 'open' of the place" }
    elseif ($moved.Count) { $m = $hours | Measure-Object -Minimum -Maximum; Add-Note $v "'$($b.id)' is for the sunset: in month $(@($moved | Select-Object -Unique) -join ', ') people read another hour, not $($s.at) (from $(Get-Hour $m.Minimum) to $(Get-Hour $m.Maximum))" }
  }
}

# --- one block ---
$bookKeys = 'book_days_before', 'book_opens_days'
function Test-Book($w, $o, $needs, $there) {   # days before the visit, the ride or the night: book by then, or on sale from then
  $has = @($bookKeys | Where-Object { $null -ne $o.$_ })
  foreach ($k in $has) {
    if (-not (Test-Int $o.$k 1 365)) { Add-Err $w "'$k' must be a whole number of days from 1 to 365, like 30" }
    if ($needs -and -not $there) { Add-Err $w "'$k' $needs" }
  }
  if ($has.Count -gt 1) { Add-Err $w "'book_days_before' and 'book_opens_days' together: keep one" }
}
$blockNeed = 'id', 'destination', 'base', 'name', 'category', 'll', 'months', 'duration_h', 'difficulty', 'wild', 'cost_eur', 'optional', 'weather', 'text', 'photo', 'level', 'sources', 'checked_at'
$blockMay = 'cost_note', 'alternative', 'warning', 'walk', 'vehicle', 'guide', 'pickup', 'tip', 'art', 'chapter', 'open', 'closed_days', 'closed_days_months', 'closed_dates', 'book_ahead', 'book_days_before', 'book_opens_days', 'car_free'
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
  if (Test-Word $b.open @('dark')) { Test-Dark $w $b } elseif (Test-Word $b.open @('sunset')) { Test-Sunset $w $b }
  elseif (($null -ne $b.open) -and -not (Test-Word $b.open @('light', 'any'))) {
    $x = @($b.open | ForEach-Object { Get-Clock $_ })   # a wrong time gives nothing, so the count is not 2
    if (-not ($b.open -is [array]) -or $b.open.Count -ne 2 -or $x.Count -ne 2) { Add-Err $w "'open' must be two times like ['08:00', '14:00'], or 'sunset', or 'light', or 'dark', or 'any'" } elseif ($x[0] -gt $x[1]) { Add-Err $w "'open' is not in order: $($b.open -join ' - ')" }
  }
  Test-Closed $w $b
  Test-Book $w $b "needs 'sources', with the page that says it" (@($b.sources | Where-Object { $_ }).Count -gt 0)
  if ((Test-Has $b 'vehicle') -and ($b.vehicle -cne '4x4')) { Add-Err $w "'vehicle' can only be '4x4'" }
  if (($b.book_ahead -is [bool]) -and -not $b.book_ahead -and (($null -ne $b.book_days_before) -or ($null -ne $b.book_opens_days))) { Add-Err $w "it has the days for booking, so 'book_ahead' cannot be false" }
  foreach ($k in 'guide', 'pickup', 'book_ahead', 'car_free') { if ((Test-Has $b $k) -and -not ($b.$k -is [bool])) { Add-Err $w "'$k' must be true or false" } }
  if (($b.car_free -eq $true) -and ($b.vehicle -ceq '4x4') -and ($b.pickup -ne $true)) { Add-Err $w "'car_free' is true, but 'vehicle' says that it needs a 4x4" }
  if (Test-Has $b 'tip') { Test-Prose $w 'tip' $b.tip; if ($b.level -cne 'visited') { Add-Err $w "'tip' is only for places the owner has visited" } }
  if (-not (Test-Text $b.photo)) { Add-Err $w "'photo' is missing" } elseif ($ctx.photos -cnotcontains $b.photo) { Add-Err $w "photo '$($b.photo)' has no credit in foto.json" }
  if ((Test-Has $b 'art') -and ($ctx.art -cnotcontains $b.art)) { Add-Err $w "drawing '$($b.art)' does not exist" }
  if ((Test-Has $b 'chapter') -and ($ctx.chapters -cnotcontains $b.chapter)) { Add-Err $w "chapter '$($b.chapter)' is not in libro.json" }
  if ($rules.levels -cnotcontains $b.level) { Add-Err $w "'level' must be visited or researched" }
  Test-Sources $w $b.sources
  Test-Checked $w $b.checked_at
}

# --- first and last ride of the day. The app (fuoriOrario in voli.js) takes the hours before 03:00 as the end of the evening before: so the last ride is at most 26:59 ---
function Test-Runs($w, $l) {
  foreach ($k in 'runs', 'runs_back') {
    if ($null -eq $l.$k) { continue }
    $x = $l.$k
    if (-not ($x -is [array]) -or $x.Count -ne 2 -or @($x | Where-Object { $_ -is [string] }).Count -ne 2) { Add-Err $w "'$k' must be the first and the last ride of the day, like ['05:30', '21:40']"; continue }
    $a = Get-Clock $x[0]; $z = Get-Late $x[1]
    if ($null -eq $a) { Add-Err $w "'$k': the first ride must be a time from 00:00 to 23:59, like 05:30: '$($x[0])'" }
    if ($null -eq $z) { Add-Err $w "'$k': the last ride must be a time like 21:40, or 24:35 after midnight, at most 26:59: '$($x[1])'" }
    if (($null -eq $a) -or ($null -eq $z)) { continue }
    if ($a -gt $z) { Add-Err $w "'$k' is not in order: $($x -join ' - '). After midnight is written like 24:35" }
    elseif ($z - $a -ge 1440) { Add-Err $w "'$k' is longer than a day: $($x -join ' - ')" }
  }
  if (($null -ne $l.runs_back) -and ($l.both_ways -ne $true)) { Add-Err $w "'runs_back' is only for a link with 'both_ways' true" }
  if (($null -eq $l.every_min) -and (($null -ne $l.runs) -or ($null -ne $l.runs_back)) -and ((@('train', 'bus', 'transfer') -cnotcontains $l.by) -or @($d.airports | Where-Object { @($l.from, $l.to) -ccontains $_.code }).Count -eq 0)) { Add-Note $w "nobody sees the first and last ride: the app reads them only on a train, bus or transfer from or to an airport, or with 'every_min'" }
}

# --- a ride that comes by often: who misses one takes the next. The app (dopo in voli.js) counts from the 'at' of the route, never after the last of 'runs' ---
$oftenMax = 240   # minutes: a ride every four hours or more is not one to wait for
function Test-Often($w, $l) {
  $x = $l.every_min
  if ($null -eq $x) { return }
  if (-not (Test-Int $x 1 $oftenMax)) { Add-Err $w "'every_min' must be whole minutes between two rides, from 1 to $oftenMax, like 30: '$x'. A ride that comes less often has no 'every_min'" }
  if (($rules.link_types -ccontains $l.by) -and (@('train', 'bus', 'cable_car') -cnotcontains $l.by)) { Add-Err $w "'every_min' is only for a train, a bus or a cable car: a $($l.by) $(if ($l.by -ceq 'transfer') { 'comes when it is called' } else { 'leaves at its own hours, and is not taken by chance' })" }
  if ($l.book_ahead -eq $true) { Add-Err $w "'every_min' with 'book_ahead' true: a booked seat is on one ride, who misses it cannot take the next" }
  if ($l.overnight -eq $true) { Add-Err $w "'every_min' with 'overnight' true: a night on board is one ride" }
  if (-not (Test-Int $x 1 1439)) { return }
  foreach ($k in 'runs', 'runs_back') {
    if (-not ($l.$k -is [array]) -or $l.$k.Count -ne 2) { continue }
    $a = Get-Clock $l.$k[0]; $z = Get-Late $l.$k[1]
    if (($null -ne $a) -and ($null -ne $z) -and ($a -le $z) -and ($x -gt $z - $a)) { Add-Err $w "'every_min' is $x, but from the first to the last ride there are only $($z - $a) minutes ('$k')" }
  }
}

# --- the stop or the station where people get on. The app writes "Si sale qui: <name>." and "Naviga" goes there ---
$boardKm = 15; $boardName = 40   # an airport or a big bus station is up to about 10 km from the middle of its town. 40 letters: one line of a phone
function Get-Where($id) {   # where a link starts or ends
  $x = @(@($d.airports | Where-Object { $_.code -ceq $id }) + @($d.hubs | Where-Object { $_ -and ($_.id -ceq $id) }) + @($d.bases | Where-Object { $_.id -ceq $id }))[0]
  if ($null -eq $x) { $x = $blocks[[string]$id] }
  if ($null -ne $x) { , @($x.ll) }
}
function Test-Board($w, $l) {
  $far = @{}
  foreach ($p in @('board', 'from', 'to'), @('board_back', 'to', 'from')) {
    $k = $p[0]; $x = $l.$k
    if ($null -eq $x) { continue }
    if (-not ($x -is [Management.Automation.PSCustomObject])) { Add-Err $w "'$k' must be { name, ll }"; continue }
    $v = "$w $k"
    Test-Fields $v $x @('name', 'll') @()
    if (Test-Has $x 'name') {
      if (-not (Test-Text $x.name)) { Add-Err $v "'name' is empty" }
      else {
        Test-Prose $v 'name' $x.name
        if ($x.name.Length -gt $boardName) { Add-Err $v "'name' is too long for one line of a phone ($($x.name.Length) characters, limit $boardName): the rest goes in 'text'" }
        if ($x.name -cne $x.name.Trim() -or $x.name -match '[.\r\n]$|\s\s|[\r\n]') { Add-Err $v "'name' must be one line, without spaces around it and without a full stop: the app adds it" }
      }
    }
    if (-not (Test-Has $x 'll')) { continue }
    if (-not ($x.ll -is [array]) -or $x.ll.Count -ne 2 -or @($x.ll | Where-Object { Test-Num $_ }).Count -ne 2) { Add-Err $v "'ll' must be [lat, lng]"; continue }
    $km = Get-Km $x.ll (Get-Where $l.($p[1])); $other = Get-Km $x.ll (Get-Where $l.($p[2]))
    if ($null -eq $km) { continue }
    if ($km -gt $boardKm) { Add-Err $v "'ll' is $([math]::Round($km, 1)) km from '$($l.($p[1]))' (limit $boardKm): $(if (($null -ne $other) -and ($other -le $boardKm)) { "it is the stop of '$($l.($p[2]))'" } else { 'another place, or [lat, lng] in the wrong order' })" }
    elseif (($null -ne $other) -and ($other -lt $km)) { $far[$k] = "$v | 'll' is nearer to '$($l.($p[2]))' than to '$($l.($p[1]))'" }
  }
  if ($far.Count -eq 2) { Add-Err $w "'board' and 'board_back' are swapped: 'board' is where people get on at '$($l.from)', 'board_back' at '$($l.to)'" }
  else { foreach ($m in $far.Values) { Add-Note ($m -split ' \| ', 2)[0] "$(($m -split ' \| ', 2)[1]): is it the stop of the other end?" } }
  if (($null -ne $l.board_back) -and ($l.both_ways -ne $true)) { Add-Err $w "'board_back' is only for a link with 'both_ways' true" }
}

# --- one link: train, ferry, flight... ---
function Test-Link($l) {
  $w = "$($ctx.id)/link $($l.id)"
  Test-Fields $w $l @('id', 'by', 'from', 'to', 'both_ways', 'hours', 'months', 'weather', 'cost_eur', 'sources', 'checked_at') @('cost_note', 'operator', 'text', 'warning', 'book_ahead', 'book_days_before', 'book_opens_days', 'overnight', 'takes_car', 'closed_days', 'closed_days_months', 'closed_dates', 'runs', 'runs_back', 'every_min', 'board', 'board_back')
  Test-Closed $w $l
  Test-Runs $w $l
  Test-Often $w $l
  Test-Board $w $l
  if (-not ($l.id -is [string]) -or ($l.id -cnotmatch '^[a-z]{2}-[a-z0-9]+(-[a-z0-9]+)*$')) { Add-Err $w "'id' must look like jp-treno-tokyo-kyoto" }
  if ($rules.link_types -cnotcontains $l.by) { Add-Err $w "'by' must be one of: $($rules.link_types -join ', ')" }
  foreach ($k in 'from', 'to') { if ($ctx.places -cnotcontains $l.$k) { Add-Err $w "'$k' is not an airport, hub, base or ready block: '$($l.$k)'" } }
  if ($l.from -and ($l.from -ceq $l.to)) { Add-Err $w "'from' and 'to' are the same place" }
  if (-not (Test-Num $l.hours) -or $l.hours -le 0 -or $l.hours -gt 48) { Add-Err $w "'hours' must be more than 0 and at most 48" }
  Test-Months $w $l.months
  foreach ($k in 'both_ways', 'weather') { if (-not ($l.$k -is [bool])) { Add-Err $w "'$k' must be true or false" } }
  foreach ($k in 'book_ahead', 'overnight', 'takes_car') { if ((Test-Has $l $k) -and -not ($l.$k -is [bool])) { Add-Err $w "'$k' must be true or false" } }
  Test-Book $w $l "is there, so 'book_ahead' must be true" ($l.book_ahead -eq $true)
  foreach ($k in 'cost_note', 'operator', 'warning') { if ((Test-Has $l $k) -and -not (Test-Text $l.$k)) { Add-Err $w "'$k' is there but empty" } }
  if (Test-Has $l 'text') { Test-Prose $w 'text' $l.text }
  if ($null -eq $l.cost_eur) {
    if (Test-Has $l 'cost_eur') { if (Test-Text $l.cost_note) { Add-Note $w "GAP: price unknown ($($l.cost_note))" } else { Add-Err $w "'cost_eur' is null and 'cost_note' does not say why" } }
  } elseif (-not (Test-Num $l.cost_eur) -or $l.cost_eur -lt 0) { Add-Err $w "'cost_eur' must be a number or null" }
  Test-Sources $w $l.sources
  Test-Checked $w $l.checked_at
}

# --- moving through a route. $go: where we are, how we travel, where the hire car was left, minutes of the day ---
function Get-Minutes($a, $z) { if ($idx.ContainsKey([string]$a) -and $idx.ContainsKey([string]$z)) { $tm.min[$idx[$a]][$idx[$z]] } }
function Move-To($v, $to) {
  $a = $go.pos; $go.pos = $to
  if ($a -ceq $to) { return }
  foreach ($p in @(@($a, $to), @($to, $a))) { $b = $blocks[[string]$p[0]]; if ($b -and ($b.pickup -eq $true) -and ($b.base -ceq $p[1])) { return } }   # the organiser drives, and duration_h includes it
  if ($go.carAt) { $x = if ($go.carAt -ceq $a) { 0 } else { Get-Minutes $a $go.carAt }; if ($null -ne $x -and $x -le $rules.limits.local_min) { $go.carAt = $null } }   # back at the car
  $x = Get-Minutes $a $to
  if ($go.mode -ceq 'public' -or $go.carAt) {
    if ($null -eq $x -or $x -gt $rules.limits.local_min) { Add-Err $v "no way to go from $a to ${to}: add a link$(if ($go.carAt) { " (the car stayed at $($go.carAt))" })"; return }
  } elseif ($null -eq $x) {
    $go.known = $false
    if ($idx.ContainsKey([string]$a) -and $idx.ContainsKey([string]$to)) { Add-Note $v "GAP: no road found between $a and $to" }
    return
  }
  $go.min += $x; if ($x -gt $go.leg) { $go.leg = $x }
}

function Get-Drawings($file) {   # names of the drawings: "  laghi() {" inside art.js or disegni.js
  if (-not (Test-Path -LiteralPath $file)) { return @() }
  @([regex]::Matches([IO.File]::ReadAllText($file, [Text.Encoding]::UTF8), '(?m)^\s+([a-z]+)\(\) \{') | ForEach-Object { $_.Groups[1].Value })
}

# --- the stops of a day that can change for another place ("Su misura", scambi.js). With this list the app no longer guesses from the title and the plan_b which ones they are; [] = nothing changes here ---
function Test-Swappable($v, $day, $stops, $r, $edge) {
  $x = $day.swappable
  if (-not ($x -is [array])) { Add-Err $v "'swappable' must be a list of stops of this day, like ['al-osum'], or [] if none can change"; return }
  if (@($x | Select-Object -Unique).Count -ne $x.Count) { Add-Err $v "'swappable' repeats a place" }
  $all = @($(if ($edge) { 'the first and the last day stay as they are' }), $(if (@($stops | Where-Object { Test-Has $_ 'link' }).Count) { 'there is a ride on that day' }), $(if ($null -ne $day.over_limit) { "the day has 'over_limit'" }))
  foreach ($k in $x) {
    $s = @($stops | Where-Object { ($k -is [string]) -and ($_.block -ceq $k) })[0]
    if ($null -eq $s) { Add-Err $v "'swappable': '$k' is not a stop of this day"; continue }
    $b = $blocks[$k]; if ($null -eq $b) { continue }
    $why = $all + @('optional', 'weather', 'guide', 'book_ahead' | Where-Object { $b.$_ -eq $true } | ForEach-Object { "'$_' is true" }) + @($(if ($b.photo -ceq $r.photo) { 'it is the cover photo' }), $(if (Test-Word $b.open @('dark')) { 'it is seen in the dark' } elseif (Test-Word $b.open @('sunset')) { 'it is for the sunset' } elseif (-not (Test-Has $s 'at')) { "it has no 'at'" }))
    $why = @($why | Where-Object { $_ }); if ($why.Count) { Add-Note $v "'swappable': the app never changes '$k': $($why -join ', ')" }
  }
}

# --- an hour that changes on a date: "at_before": ["2027-03-15", "08:23"] = before that day the hour is 08:23 (nelGiorno in voli.js) ---
function Get-Before($s) {   # its date and its minutes. Nothing if there is no 'at_before', or if it is wrong
  $x = $s.at_before
  if (-not ($x -is [array]) -or $x.Count -ne 2 -or @($x | Where-Object { $_ -is [string] }).Count -ne 2 -or $x[0].Length -ne 10) { return }
  $q = Get-Day $x[0]; $m = Get-Clock $x[1]
  if (($null -ne $q) -and ($null -ne $m)) { @{ day = $q; min = $m; text = $x[0] } }
}
function Test-Before($v, $s) {
  $x = Get-Before $s
  if ($null -eq $x) { Add-Err $v "'at_before' must be the day of the change and the hour before that day, like ['2027-03-15', '08:23']: '$(@($s.at_before) -join ', ')'"; return }
  if (-not (Test-Has $s 'at')) { Add-Err $v "'at_before' needs 'at', the hour from $($x.text) on" }
  elseif ((Get-Clock $s.at) -eq $x.min) { Add-Err $v "'at_before' has the same hour as 'at' ($($s.at)): leave it out" }
  if ($x.day -lt $now) { Add-Note $v "the hours changed on $($x.text), and it is past: 'at_before' can go" }
}
# The stops of a day must be in order with every timetable, also when two of them change on different dates, and in every month if one of them is seen in the dark
function Test-Order($v, $stops, $months) {
  $dates = @($stops | ForEach-Object { Get-Before $_ } | ForEach-Object { $_.text } | Sort-Object -Unique)
  $isDark = @($stops | Where-Object { $_.block -and (Test-Word $blocks[[string]$_.block].open @('dark')) }).Count -gt 0
  $said = @{}; $slow = New-Object Collections.Specialized.OrderedDictionary
  foreach ($i in $dates.Count..0) {   # the timetable in force from $dates[$i - 1] on. Last the one before all the dates
    $when = if ($i -eq $dates.Count) { '' } elseif ($i -eq 0) { ", before $($dates[0])" } else { ", from $($dates[$i - 1]) until $($dates[$i])" }
    foreach ($mo in $(if ($isDark) { $months } else { 0 })) {
      $last = $null; $k = 0
      foreach ($s in $stops) {
        $k++; $x = Get-Before $s; $at = if (Test-Has $s 'at') { Get-Clock $s.at }
        if (($null -ne $x) -and ($null -ne $at) -and ([array]::IndexOf($dates, $x.text) -ge $i)) { $at = $x.min }
        $lo = $at; $hi = $at; $b = $blocks[[string]$s.block]; $night = $false
        if ($isDark -and $b -and (Test-Word $b.open @('dark'))) {
          $q = if (@($b.months) -contains $mo) { Get-DarkMonth $b $mo }
          if (($null -ne $q) -and -not [double]::IsInfinity($q[1])) { $night = $true; $lo = [math]::Max($q[0], [int]$at); $hi = [math]::Max($q[1], [int]$at) }
        }
        if ($null -eq $lo) { continue }
        if (($null -ne $last) -and ($lo -le $last.hi)) {
          if ($night -or $last.night) {
            $t = "'$($s.block)$($s.link)' at $(Get-Hour $lo) is not after '$($last.id)' at $(Get-Hour $last.hi)$when"
            if (-not $said["$k dark"]) { $said["$k dark"] = $t; $slow[$t] = @() }
            if (@($slow[$said["$k dark"]]) -notcontains $mo) { $slow[$said["$k dark"]] += $mo }
          } elseif (-not $said["$k $($last.hi) $lo"]) { $said["$k $($last.hi) $lo"] = 1; Add-Err $v "stops are not in time order at '$(Get-Hour $lo)'$when" }
        }
        $last = @{ hi = $hi; night = $night; id = "$($s.block)$($s.link)" }
      }
    }
  }
  foreach ($t in $slow.Keys) { Add-Err $v "stops are not in time order in month $($slow[$t] -join ', '), when it gets dark: $t" }
}

# --- one route, or a route with a variant. $w = the name in the messages. It uses the tables of Test-Destination, like Move-To ---
function Test-Route($r, $w) {
  Test-Fields $w $r @('id', 'name', 'text', 'photo', 'months', 'difficulty', 'wild', 'vehicle', 'airport', 'budget_day_eur', 'days') @('budget_note', 'airport_out', 'tested', 'variants', 'car_extra', 'climate', 'retired', 'early_visits')
  if ((Test-Has $r 'retired') -and -not (($r.retired -is [bool]) -and $r.retired)) { Add-Err $w "'retired' can only be true: leave it out for a route that is offered" }
  if (-not (Test-Text $r.name)) { Add-Err $w "'name' is empty" }
  Test-Prose $w 'text' $r.text
  Test-Months $w $r.months
  if ($ctx.photos -cnotcontains $r.photo) { Add-Err $w "photo '$($r.photo)' has no credit in foto.json" }
  foreach ($k in 'difficulty', 'wild') { if (-not (Test-Int $r.$k 1 5)) { Add-Err $w "'$k' must be a whole number from 1 to 5" } }
  if ($rules.vehicles -cnotcontains $r.vehicle) { Add-Err $w "'vehicle' must be one of: $($rules.vehicles -join ', ')" }
  if (@($d.airports | ForEach-Object { $_.code }) -cnotcontains $r.airport) { Add-Err $w "airport '$($r.airport)' does not exist" }
  $gaps = @(Get-CostGaps $r)
  if ($r.vehicle -cne 'guided') { if ($gaps.Count) { if (Test-Has $r 'budget_day_eur') { Add-Note $w "GAP: cost per day not calculated$(if ($null -ne $r.budget_day_eur) { ', the app shows budget_day_eur' }). Missing: $($gaps -join '; ')" } } elseif ($null -ne $r.budget_day_eur) { Add-Note $w "'budget_day_eur' is not shown any more: the cost calculated from the prices wins" } }
  elseif (($null -eq $r.budget_day_eur) -and (Test-Has $r 'budget_day_eur')) { Add-Note $w 'GAP: cost per day unknown' }
  if ($null -ne $r.car_extra) {
    Test-Price $w 'car_extra' $r.car_extra
    if (@($r.days | Where-Object { @('car', '4x4') -ccontains $(if (Test-Has $_ 'vehicle') { $_.vehicle } else { $r.vehicle }) }).Count -eq 0) { Add-Err $w "'car_extra' is only for routes with a hire car" }
  }
  if ($null -eq $r.budget_day_eur) { } elseif (-not (Test-Num $r.budget_day_eur) -or $r.budget_day_eur -le 0) { Add-Err $w "'budget_day_eur' must be a number or null" }
  if ((Test-Has $r 'airport_out') -and (@($d.airports | ForEach-Object { $_.code }) -cnotcontains $r.airport_out)) { Add-Err $w "airport '$($r.airport_out)' does not exist" }
  foreach ($k in 'airport', 'airport_out') { if ($r.$k) { $ctx.ports[$r.$k] = 1 } }
  if ((Test-Has $r 'tested') -and -not ($r.tested -is [bool])) { Add-Err $w "'tested' must be true or false" }
  $used = @{}; $n = 0; $last = @($r.days).Count; $before = $null
  $script:go = @{ pos = $r.airport; carAt = $null }
  if ($last -lt $rules.limits.days_min -or $last -gt $rules.limits.days_max) { Add-Err $w "a route has $($rules.limits.days_min) to $($rules.limits.days_max) days, this one has $last" }
  if ($rules.matching -and ($last -gt $rules.matching.days[1] + $rules.matching.days_shift)) { Add-Note $w "$last days: the app only asks for up to $($rules.matching.days[1]). Raise 'matching.days' in regole.json or nobody will see it" }
  foreach ($day in $r.days) {
    $n++; $v = "$w day $n"
    Test-Fields $v $day @('title', 'art', 'base', 'stops') @('drive_h', 'waiting', 'kind', 'plan_b', 'over_limit', 'vehicle', 'keep', 'swappable')
    if (-not (Test-Text $day.title)) { Add-Err $v "'title' is empty" }
    if ($ctx.art -cnotcontains $day.art) { Add-Err $v "drawing '$($day.art)' does not exist" }
    if ($null -ne $day.keep) { Test-Prose $v 'keep' $day.keep }
    $mode = $r.vehicle
    if (Test-Has $day 'vehicle') { $mode = $day.vehicle; if ($rules.vehicles -cnotcontains $mode) { Add-Err $v "'vehicle' must be one of: $($rules.vehicles -join ', ')" } }
    if ($mode -cne $before) { $go.carAt = $null }   # another way of travelling starts here
    $before = $mode; $go.mode = $mode; $go.min = 0; $go.leg = 0; $go.known = $true
    if (@('car', '4x4') -ccontains $mode) { $ctx.drives = $true }
    if ((Test-Has $day 'kind') -and (@('arrival', 'transfer', 'departure') -cnotcontains $day.kind)) { Add-Err $v "'kind' must be arrival, transfer or departure" }
    foreach ($q in @($day.waiting | Where-Object { $_ })) { if ($blocks.ContainsKey($q)) { Add-Note $v "'$q' is ready now: move it from 'waiting' to 'stops'" } elseif ($drafts -cnotcontains $q) { Add-Err $v "'waiting' names a draft that does not exist: $q" } }
    $stops = @($day.stops | Where-Object { $null -ne $_ })
    $visits = @($stops | Where-Object { -not (Test-Has $_ 'link') }).Count
    if ($visits -eq 0 -and -not (Test-Has $day 'kind')) { Add-Err $v "no stops: add some, or say what the day is with 'kind'" }
    if ($visits -gt $rules.limits.stops_day) { Add-Note $v "$visits stops, the rule is $($rules.limits.stops_day)" }
    if (Test-Has $day 'swappable') { Test-Swappable $v $day $stops $r (($n -eq 1) -or ($n -eq $last)) }
    $hours = 0.0; $ride = 0.0; $weather = $false; $k = 0; $night = $false
    Test-Order $v $stops $r.months; Test-SunsetDay $v $stops $r.months
    foreach ($s in $stops) {
      $k++
      $at = $null; $clocks = @()   # the hour, and the one before a change of timetable: each must be good
      if (Test-Has $s 'at') {
        $at = Get-Clock $s.at
        if ($null -eq $at) { Add-Err $v "time '$($s.at)' must look like 09:30" } else { $clocks += @{ min = $at; text = [string]$s.at } }
      }
      if (Test-Has $s 'at_before') { Test-Before $v $s; $x = Get-Before $s; if ($null -ne $x) { $clocks += @{ min = $x.min; text = "$(Get-Hour $x.min) (before $($x.text))" } } }
      if (Test-Has $s 'link') {
        Test-Fields "$v link $($s.link)" $s @('link') @('at', 'at_before', 'back', 'new_car')
        if (-not $links.ContainsKey([string]$s.link)) { Add-Err $v "link '$($s.link)' is not in collegamenti.json"; continue }
        $l = $links[$s.link]; $a = $l.from; $z = $l.to
        foreach ($f in 'back', 'new_car') { if ((Test-Has $s $f) -and -not ($s.$f -is [bool])) { Add-Err $v "'$f' must be true or false" } }
        if ($s.back -eq $true) { $a = $l.to; $z = $l.from; if ($l.both_ways -ne $true) { Add-Err $v "'$($l.id)' does not run in the other direction" } }
        foreach ($mo in $r.months) { if (@($l.months) -notcontains $mo) { Add-Err $v "month ${mo}: '$($l.id)' does not run" } }
        if ($l.weather -eq $true) { $weather = $true }
        if ($null -ne $at) { $ctx.timed[$l.id] = 1 }
        $k2 = if ($s.back -eq $true) { 'runs_back' } else { 'runs' }
        if ($l.$k2 -is [array]) {
          $first = Get-Clock $l.$k2[0]; $until = Get-Late $l.$k2[1]
          foreach ($q in $clocks) { if (($null -ne $first) -and ($null -ne $until) -and ($q.min -lt $first -or $q.min -gt $until) -and ($q.min + 1440 -gt $until)) { Add-Err $v "'$($l.id)' at $($q.text): the rides are only between $($l.$k2 -join ' and ') ('$k2')" } }
        }
        Move-To $v $a
        if ($s.new_car -eq $true) { $go.carAt = $null } elseif ((@('car', '4x4') -ccontains $mode) -and ($l.takes_car -ne $true) -and -not $go.carAt) { $go.carAt = $a }
        $go.pos = $z
        if ($l.overnight -eq $true) { $night = $true; if ($k -ne $stops.Count) { Add-Err $v "'$($l.id)' is overnight: it must be the last thing of the day" } } elseif (Test-Num $l.hours) { $ride += $l.hours }
        continue
      }
      Test-Fields "$v stop $($s.block)" $s @('block') @('at', 'at_before')
      if (-not $blocks.ContainsKey([string]$s.block)) { Add-Err $v "block '$($s.block)' does not exist or is still a draft"; continue }
      $b = $blocks[$s.block]
      if ($b.open -is [array]) {
        $x = @($b.open | ForEach-Object { Get-Clock $_ }); foreach ($q in $clocks) { if ($x.Count -eq 2 -and ($q.min -lt $x[0] -or $q.min -gt $x[1])) { Add-Err $v "'$($b.id)' at $($q.text): a visit can start only between $($b.open -join ' and ') ('open')" } }
      }
      if (($null -ne $at) -and (Test-Word $b.open @('dark'))) {
        $x = @($r.months | Where-Object { @($b.months) -contains $_ } | ForEach-Object { , (Get-DarkMonth $b $_) } | Where-Object { $null -ne $_ } | ForEach-Object { $_[0] })
        if ($x.Count -and @($clocks | Where-Object { $_.min -gt ($x | Measure-Object -Minimum).Minimum }).Count -eq 0) { Add-Note $v "'$($b.id)' is seen in the dark, and it is never dark before $($s.at): 'at' changes nothing, leave it out" }
      }
      if ($n -le 2 -or $n -ge $last - 1) { $ctx.edge[$b.id] = $b }   # near a flight: these are the first that may have to move
      if ($used[$b.id]) { Add-Err $v "'$($b.id)' is already on day $($used[$b.id])" } else { $used[$b.id] = $n }
      foreach ($mo in $r.months) { if (@($b.months) -notcontains $mo) { if ($b.optional) { Add-Note $v "month ${mo}: '$($b.id)' is closed, use its alternative" } else { Add-Err $v "month ${mo}: '$($b.id)' is closed or unsafe" } } }
      if ((Test-Has $b 'vehicle') -and (@('4x4', 'guided') -cnotcontains $mode) -and ($b.pickup -ne $true)) { Add-Err $v "'$($b.id)' needs a 4x4" }
      if ((Test-Int $b.difficulty 1 5) -and ($b.difficulty -gt $r.difficulty) -and -not $b.optional) { Add-Err $v "'$($b.id)' is harder than the route and is not optional" }
      if ($b.weather -eq $true) { $weather = $true }
      if (Test-Num $b.duration_h) { $hours += $b.duration_h }
      Move-To $v $b.id
    }
    if ($weather -and -not (Test-Text $day.plan_b)) { Add-Err $v "'plan_b' is missing: a stop depends on weather, water or season" }
    if ($null -ne $day.base) {
      if ($n -eq $last) { Add-Err $v "'base' must be null on the last day: it ends at the airport" }
      if ($ctx.bases -cnotcontains $day.base) { Add-Err $v "base '$($day.base)' does not exist" }
      if ($night) { Add-Err $v "the night is spent travelling: 'base' must be null" } else { Move-To $v $day.base }
    } elseif ($n -eq $last) { if ($night) { Add-Err $v 'the last day cannot end on an overnight link' } else { Move-To $v $(if (Test-Has $r 'airport_out') { $r.airport_out } else { $r.airport }) } }
    elseif (-not $night) { Add-Err $v 'no base to sleep in' }
    # driving: the longer of the tested programme and the table
    $dh = [math]::Round($go.min / 60, 1)
    if (-not $go.known -and -not (Test-Has $day 'drive_h')) { Add-Err $v "driving time unknown: add 'drive_h'" }
    if (Test-Has $day 'drive_h') { if (-not (Test-Num $day.drive_h) -or $day.drive_h -lt 0) { Add-Err $v "'drive_h' must be a number" } elseif ($day.drive_h -gt $dh) { $dh = $day.drive_h } }
    $over = @()
    if ($dh -gt $rules.limits.drive_h_day) { $over += "$dh h of driving (limit $($rules.limits.drive_h_day))" }
    if ($ride -gt 0 -and ($dh + $ride -gt $rules.limits.travel_h_day)) { $over += "$([math]::Round($dh + $ride, 1)) h of travelling (limit $($rules.limits.travel_h_day))" }
    if ($dh + $ride + $hours -gt $rules.limits.day_h) { $over += "$([math]::Round($dh + $ride + $hours, 1)) h in all (limit $($rules.limits.day_h))" }
    if ($over.Count) { if (Test-Text $day.over_limit) { Add-Note $v "OVER LIMIT, explained: $($over -join ', ')" } else { Add-Err $v "$($over -join ', '): change the day or explain it in 'over_limit'" } }
    if ($go.leg / 60 -gt $rules.limits.drive_h_leg) { Add-Note $v "$([math]::Round($go.leg / 60, 1)) h of driving without a stop" }
  }
  if (@($used.Keys | Where-Object { $blocks[$_].photo -ceq $r.photo }).Count -eq 0) { Add-Err $w "the place on the cover (photo '$($r.photo)') is not in any day" }
}

# --- a place more on day 1, for who lands early (inAnticipo in voli.js). $r is the whole route: the places of its variants count too ---
$earlyH = 2   # LEGGERA_H in voli.js
function Test-Early($r, $w) {
  $x = $r.early_visits
  if (-not ($x -is [array]) -or $x.Count -lt 1 -or $x.Count -gt 2 -or @($x | Where-Object { Test-Text $_ }).Count -ne $x.Count) { Add-Err $w "'early_visits' must be a list of one or two places, the best first, like ['al-osum']: leave it out if there are none"; return }
  if (@($x | Select-Object -Unique).Count -ne $x.Count) { Add-Err $w "'early_visits' repeats a place" }
  $first = @($r.days)[0]; $bed = $first.base
  $drive = @('car', '4x4') -ccontains $(if (Test-Has $first 'vehicle') { $first.vehicle } else { $r.vehicle }); $rough = $(if (Test-Has $first 'vehicle') { $first.vehicle } else { $r.vehicle }) -ceq '4x4'
  $days = @($r.days) + @($r.variants | Where-Object { $null -ne $_ } | ForEach-Object { $_.days }); $there = @($days | ForEach-Object { $_.stops } | ForEach-Object { $_.block } | Where-Object { $_ })
  if (@($first.stops | Where-Object { Test-Has $_ 'block' }).Count) { Add-Note $w "nobody sees 'early_visits': day 1 has a visit already" }
  if ($null -eq $bed) { Add-Err $w "'early_visits' needs a bed on day 1"; return }
  foreach ($k in $x) {
    $b = $blocks[$k]
    if ($null -eq $b) { Add-Err $w "'early_visits': '$k' does not exist or is still a draft"; continue }
    $far = Get-Minutes $bed $k; $shut = @($r.months | Where-Object { @($b.months) -notcontains $_ })
    $why = @(
      $(if ($there -ccontains $k) { 'the route or a variant already goes there' })
      $(if ($b.difficulty -ne 1) { "'difficulty' is $($b.difficulty), not 1" })
      $(if ($b.duration_h -gt $earlyH) { "it lasts $($b.duration_h) h, more than $earlyH" })
      $(if ($null -eq $b.open) { "'open' is not known" } elseif (Test-Word $b.open @('dark')) { "'open' is 'dark', and this visit is never in the dark" } elseif (Test-Word $b.open @('sunset')) { "'open' is 'sunset', and this visit is never in the evening" })
      $(if (-not (Test-Num $b.cost_eur) -or $b.cost_eur -ne 0) { "'cost_eur' is not 0" })
      @('weather', 'guide', 'pickup', 'book_ahead' | Where-Object { $b.$_ -eq $true } | ForEach-Object { "'$_' is true" })
      @($bookKeys | Where-Object { $null -ne $b.$_ } | ForEach-Object { "it has '$_'" })
      $(if ($shut.Count) { "closed or unsafe in month $($shut -join ', ')" })
      $(if ($null -eq $far) { "minutes from '$bed' not known" } elseif ($far -gt $rules.limits.local_min) { "it is $far minutes from '$bed', the first bed (limit $($rules.limits.local_min))" })
      $(if ($drive -and -not $rough -and ($b.vehicle -ceq '4x4')) { 'it needs a 4x4' })
      $(if (-not $drive -and ($b.car_free -ne $true)) { "there is no car, and 'car_free' is not true" })
      $(if (-not $drive -and ($b.base -cne $bed)) { "there is no car, and its 'base' is '$($b.base)', not the first bed '$bed'" })
    ) | Where-Object { $_ }
    if ($why) { Add-Err $w "'early_visits': '$k' does not fit: $($why -join '; ')" }
  }
}

# --- a variant: the whole route is built again with its days, and gets the checks of any route ---
function Test-Variant($r, $x, $w) {
  $vw = "$w variant $($x.id)"
  Test-Fields $vw $x @('id', 'text', 'replace', 'days') @('airport', 'airport_out', 'months')
  if (-not ($x.id -is [string]) -or ($x.id -cnotmatch '^[a-z0-9]+(-[a-z0-9]+)*$')) { Add-Err $vw "'id' must look like bergen" }
  if (Test-Has $x 'text') { Test-Prose $vw 'text' $x.text }
  $out = if ($r.airport_out) { $r.airport_out } else { $r.airport }
  if (($null -ne $x.airport) -and ($x.airport -ceq $r.airport)) { Add-Err $vw "'airport' is the one of the route: leave it out" }
  if (($null -ne $x.airport_out) -and ($x.airport_out -ceq $out)) { Add-Err $vw "'airport_out' is the one of the route: leave it out" }
  if ($null -ne $x.months) { foreach ($mo in @($x.months)) { if (@($r.months) -notcontains $mo) { Add-Err $vw "month ${mo} is not in the months of the route" } } }
  $old = @($r.days); $new = @($x.days | Where-Object { $null -ne $_ }); $p = $x.replace
  if (-not ($p -is [array]) -or $p.Count -ne 2 -or -not (Test-Int $p[0] 1 $old.Count) -or -not (Test-Int $p[1] $p[0] $old.Count)) { if (Test-Has $x 'replace') { Add-Err $vw "'replace' must be the first and the last day replaced, from 1 to $($old.Count), like [2, 3]" }; return }
  if ($new.Count -eq 0) { if (Test-Has $x 'days') { Add-Err $vw "'days' is empty" }; return }
  if ($new.Count -ne $p[1] - $p[0] + 1) { Add-Note $vw "it replaces $($p[1] - $p[0] + 1) days with $($new.Count): the trip changes length" }
  $full = $r | Select-Object *   # a copy: the route stays as it is
  $full | Add-Member -NotePropertyMembers @{
    airport = $(if ($null -ne $x.airport) { $x.airport } else { $r.airport })
    airport_out = $(if ($null -ne $x.airport_out) { $x.airport_out } else { $out })   # always written: in a round trip a new 'airport' must not move the way home
    months = @(if ($null -ne $x.months) { $x.months } else { $r.months })
    days = @($old | Select-Object -First ($p[0] - 1)) + $new + @($old | Select-Object -Skip $p[1])
  } -Force
  $e0 = $script:errors.Count; $n0 = $script:notes.Count
  Test-Route $full $vw
  # what was already said about the days that stay is not said twice
  foreach ($pair in @($script:errors, $e0), @($script:notes, $n0)) {
    $all = $pair[0]
    for ($i = $all.Count - 1; $i -ge $pair[1]; $i--) {
      $rest = $all[$i].Substring($vw.Length); $m = [regex]::Match($rest, '^ day (\d+)')
      if ($m.Success -and ([int]$m.Groups[1].Value -ge $p[0]) -and ([int]$m.Groups[1].Value -lt $p[0] + $new.Count)) { continue }
      if ($all.IndexOf("$w$rest") -ge 0) { $all.RemoveAt($i) }
    }
  }
}

# --- one destination ---
function Test-Destination($did) {
  $dir = Join-Path $Catalogue $did
  $script:ctx = @{ id = $did; box = $null; bases = @(); categories = @(); places = @(); photos = @(); art = @(); chapters = @(); drives = $false; ports = @{}; edge = @{}; timed = @{}; dark = @{} }
  if (-not (Test-Path -LiteralPath $dir)) { Add-Err $did 'folder is missing'; return }
  $d = Read-Json "$dir/destinazione.json" "$did/destinazione.json"
  $bl = Read-Json "$dir/blocchi.json" "$did/blocchi.json"
  $dr = Read-Json "$dir/bozze.json" "$did/bozze.json"
  $ro = Read-Json "$dir/percorsi.json" "$did/percorsi.json"
  $ph = Read-Json "$dir/foto.json" "$did/foto.json"
  $ex = Read-Json "$dir/extra.json" "$did/extra.json"
  $bk = Read-Json "$dir/libro.json" "$did/libro.json"
  $tm = Read-Json "$dir/tempi.json" "$did/tempi.json"
  $li = Read-Json "$dir/collegamenti.json" "$did/collegamenti.json"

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
    try { $iw, $ih = Get-JpegSize $f } catch { Add-Err $w 'image file cannot be opened'; continue }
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
    Test-Fields $w $d @('format', 'id', 'name', 'country', 'continent', 'language', 'thanks', 'timezone', 'currency', 'text', 'cover', 'categories', 'labels', 'airports', 'bases', 'climate', 'good_to_know', 'packing', 'phrases', 'entry', 'driving', 'emergency', 'embassy') @('counters', 'hubs', 'leave_before', 'utc_h', 'prices', 'periods')
    if ($d.id -cne $did) { Add-Err $w "'id' is not the folder name" }
    foreach ($k in 'name', 'country', 'language', 'thanks') { if (-not (Test-Text $d.$k)) { Add-Err $w "'$k' is empty" } }
    if (Test-Has $d 'timezone') { Test-Zone $w $d.timezone }
    if ($null -ne $d.prices) { Test-Prices "$w prices" $d.prices }
    if ($rules.continents -cnotcontains $d.continent) { Add-Err $w "'continent' must be one of: $($rules.continents -join ', ')" }
    Test-Prose $w 'text' $d.text
    if ($ctx.photos -cnotcontains $d.cover) { Add-Err $w "cover photo '$($d.cover)' has no credit in foto.json" }
    $ctx.categories = @(Get-Keys $d.categories)
    $ctx.bases = @($d.bases | ForEach-Object { $_.id })
    if ($ctx.bases.Count -eq 0) { Add-Err $w 'no bases' }
    if (@($ctx.bases | Select-Object -Unique).Count -ne $ctx.bases.Count) { Add-Err $w 'two bases with the same id' }
    foreach ($b in $d.bases) {
      $v = "$w base $($b.id)"
      Test-Fields $v $b @('id', 'name', 'll') @('sleep', 'bed', 'timezone', 'book_days_before', 'book_opens_days'); Test-Place $v $b.ll
      if ($null -ne $b.bed) { Test-Price $v 'bed' $b.bed $d.prices.high }
      if ($null -ne $b.timezone) { if ($b.timezone -ceq $d.timezone) { Add-Err $v "'timezone' is the one of the destination: leave it out" } else { Test-Zone $v $b.timezone } }
      if ($null -ne $b.sleep) { Test-Sleep "$v sleep" $b.sleep $b.ll }
      Test-Book $v $b "needs 'sleep': the page that says it goes in its 'sources'" ($null -ne $b.sleep)
    }
    foreach ($a in $d.airports) {
      $v = "$w airport $($a.code)"
      Test-Fields $v $a @('code', 'name', 'll') @('before_min', 'to_town', 'sleep', 'sources', 'checked_at'); Test-Place $v $a.ll
      if (($null -ne $a.before_min) -and -not (Test-Int $a.before_min 30 360)) { Add-Err $v "'before_min' must be whole minutes, from 30 to 360, or null" }
      if ($null -ne $a.to_town) { Test-Prose $v 'to_town' $a.to_town }
      if ($null -ne $a.sleep) { Test-Sleep "$v sleep" $a.sleep $a.ll }   # it has its own sources
      if (@('before_min', 'to_town', 'sources', 'checked_at' | Where-Object { $null -ne $a.$_ }).Count) { Test-Sources $v $a.sources; Test-Checked $v $a.checked_at }
    }
    if (@($d.airports).Count -eq 0) { Add-Err $w 'no airports' }
    if ($null -ne $d.leave_before) {
      $x = $d.leave_before
      if (-not ($x -is [array]) -or $x.Count -lt 1 -or $x.Count -gt 2 -or @($x | Where-Object { Test-Int $_ 0 3 }).Count -ne $x.Count -or ($x.Count -eq 2 -and $x[0] -ge $x[1])) { Add-Err $w "'leave_before' must be one or two whole numbers from 0 to 3, in order, like [1, 2]" }
    }
    if ($null -ne $d.utc_h) {
      if (-not (Test-Num $d.utc_h) -or $d.utc_h -lt -12 -or $d.utc_h -gt 14 -or ($d.utc_h * 4 % 1)) { Add-Err $w "'utc_h' must be hours from -12 to 14, like 0 or 5.5" }
      elseif ($ctx.box) { $x = [math]::Abs($d.utc_h - ($ctx.box[0] + $ctx.box[2]) / 30); if ([math]::Min($x, 24 - $x) -gt 4) { Add-Err $w "'utc_h' is $($d.utc_h), too far from the hour of the sun in this place: check the sign" } }   # 15 degrees = 1 hour
    }
    foreach ($h in @($d.hubs | Where-Object { $_ })) { Test-Fields "$w hub $($h.id)" $h @('id', 'name', 'kind', 'll') @(); Test-Place "$w hub $($h.id)" $h.ll; if (@('station', 'port', 'airstrip') -cnotcontains $h.kind) { Add-Err "$w hub $($h.id)" "'kind' must be station, port or airstrip" } }
    $ctx.places = @($d.airports | ForEach-Object { $_.code }) + @($d.hubs | Where-Object { $_ } | ForEach-Object { $_.id }) + $ctx.bases
    if (@($ctx.places | Select-Object -Unique).Count -ne $ctx.places.Count) { Add-Err $w 'an airport, hub or base id is used twice' }
    Test-Fields "$w currency" $d.currency @('code', 'symbol', 'name', 'per_eur', 'checked_at') @('sources')
    if ($d.currency.code -cne 'EUR') { Test-Checked "$w currency" $d.currency.checked_at; Test-Sources "$w currency" $d.currency.sources }
    if (Test-Has $d 'climate') { Test-Climate "$w climate" $d.climate }
    if ($null -ne $d.periods) {
      if (-not ($d.periods -is [array])) { Add-Err $w "'periods' must be a list" }
      $twice = @{}; $i = 0
      foreach ($p in $d.periods) {
        $i++; $v = "$w period $(if (Test-Text $p.name) { $p.name } else { $i })"
        Test-Period $v $p
        if ($twice["$($p.name) $($p.from)"]) { Add-Err $v "it is there twice, from $($p.from)" }; $twice["$($p.name) $($p.from)"] = 1
      }
    }
    if (@($d.phrases).Count -lt 3) { Add-Err $w "'phrases' needs at least 3 entries" }
    foreach ($p in $d.phrases) { if (@($p).Count -lt 2 -or @($p).Count -gt 3) { Add-Err $w "a phrase is [phrase, Italian] or [phrase, Italian, how to say it]: $($p -join ' / ')" } }
    foreach ($k in 'entry', 'driving', 'emergency', 'embassy') {
      $o = $d.$k
      if ($null -eq $o) {
        if (Test-Has $d $k) { if ($k -ceq 'entry') { Add-Note $w "GAP: entry rules (documents, visa, health, safety) not checked" } elseif ($k -cne 'driving') { Add-Err $w "'$k' cannot be null" } }
        continue
      }
      Test-Sources "$w $k" $o.sources -Official
      Test-Checked "$w $k" $o.checked_at
    }
    if ($d.entry) { Test-Fields "$w entry" $d.entry @('documents', 'visa', 'health', 'safety', 'sources', 'checked_at') @('border'); foreach ($k in 'documents', 'visa', 'health', 'safety') { Test-Prose "$w entry" $k $d.entry.$k } }
    if (($null -ne $d.entry.border) -and -not ($d.entry.border -is [bool])) { Add-Err "$w entry" "'border' must be true, false or null" }
    if ($d.driving) {
      Test-Fields "$w driving" $d.driving @('rules', 'sources', 'checked_at') @('dark')
      if (@($d.driving.rules | Where-Object { $_ }).Count -lt 1) { Add-Err "$w driving" 'no rules' }
      if (($null -ne $d.driving.dark) -and -not (Test-Word $d.driving.dark @('never', 'avoid', 'ok'))) { Add-Err "$w driving" "'dark' must be never, avoid, ok or null" }
    }
    if ($d.emergency -and @($d.emergency.numbers | Where-Object { $_ }).Count -lt 1) { Add-Err "$w emergency" 'no numbers' }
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
  $mute = @($blocks.Values | Where-Object { $_.level -ceq 'visited' -and -not (Test-Has $_ 'tip') }).Count
  if ($mute) { Add-Note "$did/blocchi.json" "GAP: $mute visited places have no 'tip' from the owner" }

  # links
  $links = @{}
  $ctx.places += @($blocks.Keys)
  if ($li -and -not (Test-Has $li 'links')) { Add-Err "$did/collegamenti.json" "'links' is missing" }
  foreach ($l in @($li.links | Where-Object { $_ })) {
    Test-Link $l
    if (Test-Text $l.id) {
      if ($script:allIds.ContainsKey($l.id)) { Add-Err "$did/link $($l.id)" "id already used in $($script:allIds[$l.id])" } else { $script:allIds[$l.id] = $did }
      $links[$l.id] = $l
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

  # driving times (used by Move-To too)
  $idx = @{}
  if ($tm) {
    $w = "$did/tempi.json"
    Test-Sources $w $tm.sources; Test-Checked $w $tm.checked_at
    $i = 0; foreach ($p in $tm.points) { $idx[$p] = $i; $i++ }
    foreach ($p in $ctx.places) { if ($p -and -not $idx.ContainsKey($p)) { Add-Err $w "no driving times for '$p': run strumenti/tempi.ps1 -Id $did" } }
    foreach ($b in $blocks.Values) { $x = if ($b.car_free -eq $true) { Get-Minutes $b.base $b.id }; if ($x -gt $rules.limits.local_min) { Add-Note "$did/$($b.id)" "'car_free' is true, but its base is $x minutes away: without a car the app only offers places up to $($rules.limits.local_min) minutes from the stop before and the one after" } }
    if (@($tm.min).Count -ne $i -or @($tm.km).Count -ne $i) { Add-Err $w 'table does not match the list of points' }
  }

  # routes
  if ($ro -and @($ro.routes).Count -eq 0) { Add-Err "$did/percorsi.json" 'no ready routes' }
  $seen = @{}
  foreach ($r in $ro.routes) {
    $w = "$did/route $($r.id)"
    if (-not (Test-Text $r.id) -or $seen[$r.id]) { Add-Err $w "'id' is missing or repeated" } else { $seen[$r.id] = 1 }
    Test-Route $r $w
    if (Test-Has $r 'early_visits') { Test-Early $r $w }   # here and not in Test-Route: once, with the days of all its variants
    if ($null -ne $r.climate) {   # here and not in Test-Route: a variant may sleep elsewhere
      Test-Climate "$w climate" $r.climate
      if ($d.climate.base -ceq $r.climate.base) { Add-Err "$w climate" 'the base is the one of the destination: leave it out' }
      elseif (@($r.days | ForEach-Object { $_.base }) -cnotcontains $r.climate.base) { Add-Err "$w climate" "no night of this route is at '$($r.climate.base)': the app would not show it" }
    }
    $ids = @{}
    foreach ($x in @($r.variants | Where-Object { $null -ne $_ })) {
      if (Test-Text $x.id) { if ($ids[$x.id]) { Add-Err $w "two variants with the id '$($x.id)'" }; $ids[$x.id] = 1 }
      Test-Variant $r $x $w
    }
  }
  # the app never reads 'every_min' on the ride from the airport after landing, or to it for the flight
  foreach ($l in $links.Values) { if (($null -ne $l.every_min) -and (-not $ctx.timed[$l.id] -or @($d.airports | Where-Object { @($l.from, $l.to) -ccontains $_.code }).Count)) { Add-Note "$did/link $($l.id)" "nobody reads 'every_min': it needs an 'at' in a route, on a ride that is not from or to an airport" } }
  if ($d -and $ctx.drives -and ($null -eq $d.driving)) { Add-Err "$did/destinazione.json" "'driving' is null, but a route is by car" }

  # suitcase and good to know, with their conditions
  $trips = @($ro.routes | Where-Object { $null -ne $_ } | ForEach-Object {
    $t = $_; $days = @($t.days) + @($t.variants | Where-Object { $null -ne $_ } | ForEach-Object { $_.days })
    @{ months = @($t.months); blocks = @($days | ForEach-Object { $_.stops } | ForEach-Object { $_.block } | Where-Object { $_ }); car = @($days | Where-Object { @('car', '4x4') -ccontains $(if (Test-Has $_ 'vehicle') { $_.vehicle } else { $t.vehicle }) }).Count -gt 0 }
  })
  if ($d) {
    $w = "$did/destinazione.json"; $plain = 0; $i = 0; $seen = @{}
    foreach ($p in $d.packing) {
      $i++; $v = "$w packing $(if (Test-Text @($p)[0]) { @($p)[0] } else { $i })"
      if (-not ($p -is [array]) -or $p.Count -lt 3 -or $p.Count -gt 4 -or @($p[0..2] | Where-Object { Test-Text $_ }).Count -ne 3) { Add-Err $v "a line is [id, thing, why] or [id, thing, why, { conditions }]"; continue }
      if ($p[0] -cnotmatch '^[a-z0-9]+(-[a-z0-9]+)*$') { Add-Err $v "the id must look like antizanzare" }
      if ($seen[$p[0]]) { Add-Err $v 'id used twice: the ticks of the user are saved under it' }; $seen[$p[0]] = 1
      if ($p.Count -eq 3) { $plain++; continue }
      if (-not ($p[3] -is [Management.Automation.PSCustomObject]) -or @(Get-Keys $p[3]).Count -eq 0) { Add-Err $v "the fourth element must be conditions, like { 'months': [6, 7, 8] }"; continue }
      Test-Fields $v $p[3] @() $whenKeys; Test-When $v $p[3]
    }
    if ($plain -lt 3) { Add-Err $w "'packing' needs at least 3 entries without conditions" }
    $i = 0
    foreach ($g in $d.good_to_know) { $i++; $v = "$w good_to_know $i"; Test-Fields $v $g @('months', 'text') @('blocks', 'car'); Test-Prose $v 'text' $g.text; Test-When $v $g }
  }

  # what is not known yet about flights and nights: one line for the whole destination
  if ($d) {
    $gap = @()
    if ($d.driving -and ($null -eq $d.driving.dark)) { $gap += "driving 'dark'" }
    if ($d.entry -and ($null -eq $d.entry.border)) { $gap += "entry 'border'" }
    $x = @($d.airports | Where-Object { $ctx.ports[[string]$_.code] }); $y = @($x | Where-Object { $null -eq $_.before_min }).Count
    if ($y) { $gap += "'before_min' of $y of $($x.Count) airports used" }
    $y = @($d.bases | Where-Object { $null -eq $_.sleep }).Count
    if ($y) { $gap += "'sleep' of $y of $($ctx.bases.Count) bases" }
    $y = @($ctx.edge.Values | Where-Object { $null -eq $_.open }).Count
    if ($y) { $gap += "'open' of $y of $($ctx.edge.Count) places in the first and last two days" }
    if ($gap.Count) { Add-Note "$did/destinazione.json" "GAP: flights and nights, not known yet: $($gap -join '; ')" }
  }

  # extras
  if ($ex) {
    $w = "$did/extra.json"
    Test-Fields $w $ex @('format', 'quiz', 'facts', 'missions', 'bingo') @()
    if (@($ex.quiz).Count -lt 10) { Add-Err $w 'the quiz needs at least 10 questions' }
    $plain = 0; $i = 0
    foreach ($x in $ex.bingo) {   # the app takes the first 16 squares that hold for the trip
      $i++; $v = "$w bingo $i"
      if (Test-Text $x) { $plain++; continue }
      if (-not ($x -is [Management.Automation.PSCustomObject])) { Add-Err $v "a square is a text, or { 'text', and its conditions }"; continue }
      Test-Fields $v $x @('text') $whenKeys; Test-When $v $x
      if ((Test-Has $x 'text') -and -not (Test-Text $x.text)) { Add-Err $v "'text' is empty" }
      if (@(Get-Keys $x | Where-Object { $whenKeys -ccontains $_ }).Count -eq 0) { Add-Err $v 'no conditions: write only the text' }
      if ($plain -ge 16) { Add-Err $v 'nobody ever sees it: the app takes the first 16 squares, and 16 without conditions come before. Move it up' }
    }
    if ($plain -ne 16) { Add-Err $w "the bingo needs 16 squares without conditions, not $plain" }
    $i = 0
    foreach ($q in $ex.quiz) { $i++; if (-not (Test-Text $q.q) -or -not (Test-Text $q.x) -or @($q.o).Count -lt 2 -or -not (Test-Int $q.a 0 (@($q.o).Count - 1))) { Add-Err $w "question $i is not complete" } }
    foreach ($q in $ex.quiz) { Test-Fields "$w quiz" $q @() @('block', 'q', 'o', 'a', 'x') }
    foreach ($q in $ex.facts) { Test-Fields "$w facts" $q @('text') @('block') }
    $i = 0
    foreach ($q in $ex.missions) {
      $i++; $v = "$w mission $i"
      Test-Fields $v $q @() (@('block', 'team', 'solo') + $whenKeys); Test-When $v $q
      if (-not (Test-Text $q.team) -and -not (Test-Text $q.solo)) { Add-Err $v "'team' or 'solo' is missing" }
    }
    foreach ($q in @($ex.quiz) + @($ex.facts) + @($ex.missions)) {
      if (-not (Test-Has $q 'block')) { Add-Err $w "an entry has no 'block' (use null for the whole country)" }
      elseif ($q.block -and -not $blocks.ContainsKey($q.block) -and ($drafts -cnotcontains $q.block)) { Add-Err $w "'$($q.block)' does not exist" }
    }
  }
  $script:count[$did] = "$($blocks.Count) blocks, $($drafts.Count) drafts, $($links.Count) links, $(@($ro.routes | Where-Object { $null -ne $_ }).Count) routes, $($ctx.photos.Count) photos"
}

# --- run ---
$rules = Read-Json "$Catalogue/regole.json" 'regole.json'
if (-not $rules) { $script:errors; exit 1 }
Test-Fields 'regole.json' $rules @('format', 'limits', 'levels', 'vehicles', 'link_types', 'continents', 'licences', 'official_domains') @('matching', 'flights')
if ($null -ne $rules.flights) { Test-Flights $rules.flights }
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
