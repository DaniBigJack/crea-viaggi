# Tests the validator: a good made-up destination must pass, and every broken copy must be refused for the right reason.
# Usage: powershell -ExecutionPolicy Bypass -File strumenti/prova-valida.ps1   (plain ASCII, PowerShell 5.1)
param([int]$Part = 1, [int]$Of = 1)   # -Part 2 -Of 4 = only a quarter of the broken cases: the parts can run at the same time
$ErrorActionPreference = 'Stop'
$utf8 = New-Object Text.UTF8Encoding($false)
$tmp = Join-Path ([IO.Path]::GetTempPath()) ("valida-" + [guid]::NewGuid().ToString('N'))
$dir = "$tmp/prova"
New-Item -ItemType Directory -Force "$dir/img" | Out-Null
$rules = [IO.File]::ReadAllText((Join-Path $PSScriptRoot '../catalogo/regole.json'), $utf8)

$good = @'
{
 "indice": { "format": 2, "destinations": ["prova"] },
 "destinazione": { "format": 2, "id": "prova", "name": "Prova", "country": "Provalandia", "continent": "europa", "language": "provese", "thanks": "Grazie!", "timezone": "Europe/Rome",
  "currency": { "code": "EUR", "symbol": "E", "name": "euro", "per_eur": 1, "checked_at": "2026-12-01" },
  "text": "Una destinazione finta.", "cover": "uno", "categories": { "lago": "Lago", "citta": "Citta" }, "labels": [["Uno", 45.1, 15.1, "c"]],
  "airports": [{ "code": "AAA", "name": "Aeroporto", "ll": [45.0, 15.0] }],
  "bases": [{ "id": "alfa", "name": "Alfa", "ll": [45.1, 15.1] }, { "id": "beta", "name": "Beta", "ll": [45.2, 15.2] }],
  "climate": { "base": "alfa", "tmax_c": [5,6,7,8,9,10,11,12,13,14,15,16], "tmin_c": [1,2,3,4,5,6,7,8,9,10,11,12], "years": "2016-2025", "sources": ["https://meteo.org/x"], "checked_at": "2026-12-01" },
  "good_to_know": [{ "months": [6], "text": "Fa caldo." }],
  "packing": [["a", "A", "x"], ["b", "B", "x"], ["c", "C", "x"]], "phrases": [["a", "b"], ["c", "d"], ["e", "f"]],
  "entry": { "documents": "Carta.", "visa": "No.", "health": "Niente.", "safety": "Tranquillo.", "sources": ["https://www.viaggiaresicuri.it/x"], "checked_at": "2026-12-01" },
  "driving": { "rules": ["Piano."], "sources": ["https://europa.eu/x"], "checked_at": "2026-12-01" },
  "emergency": { "numbers": [["112", "Emergenza"]], "sources": ["https://europa.eu/x"], "checked_at": "2026-12-01" },
  "embassy": { "name": "Ambasciata", "address": "Via 1", "phone": "+39 0", "sources": ["https://ambprova.esteri.it/"], "checked_at": "2026-12-01" } },
 "blocchi": { "format": 2, "blocks": [
  { "id": "pr-lago", "destination": "prova", "base": "alfa", "name": "Lago", "category": "lago", "ll": [45.11, 15.11], "months": [5,6,7], "duration_h": 3, "difficulty": 2, "wild": 3, "cost_eur": 10, "optional": false, "weather": true, "text": "Un lago.", "photo": "uno", "chapter": "uno", "art": "laghi", "level": "researched", "sources": ["https://lago.org/"], "checked_at": "2026-12-01" },
  { "id": "pr-grotta", "destination": "prova", "base": "beta", "name": "Grotta", "category": "lago", "ll": [45.21, 15.21], "months": [6], "duration_h": 2, "difficulty": 3, "wild": 3, "cost_eur": null, "cost_note": "prezzo non trovato", "optional": true, "alternative": "Passeggiata", "weather": false, "text": "Una grotta.", "photo": "uno", "level": "visited", "sources": ["https://grotta.org/"], "checked_at": "2026-12-01" } ] },
 "bozze": { "format": 2, "drafts": [ { "id": "pr-bozza", "name": "Bozza" } ] },
 "percorsi": { "format": 2, "routes": [ { "id": "giro", "name": "Giro", "text": "Un giro.", "photo": "uno", "months": [6], "difficulty": 2, "wild": 3, "vehicle": "car", "airport": "AAA", "budget_day_eur": null, "days": [
  { "title": "Arrivo", "art": "arrivo", "base": "alfa", "kind": "arrival", "stops": [], "waiting": ["pr-bozza"] },
  { "title": "Lago", "art": "laghi", "base": "alfa", "stops": [{ "block": "pr-lago", "at": "09:00" }], "plan_b": "Museo." },
  { "title": "Grotta", "art": "grotta", "base": "beta", "stops": [{ "block": "pr-grotta" }] },
  { "title": "Rientro", "art": "rientro", "base": null, "kind": "departure", "stops": [] } ] } ] },
 "foto": { "format": 2, "photos": { "uno": { "author": "Tizio", "licence": "CC BY 4.0", "licence_url": "https://creativecommons.org/licenses/by/4.0/", "url": "https://commons.wikimedia.org/x", "w": 900, "h": 600 } } },
 "extra": { "format": 2, "quiz": [], "facts": [{ "block": "pr-lago", "text": "Fatto." }], "missions": [{ "block": null, "team": "x", "solo": "y" }], "bingo": ["1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16"] },
 "libro": { "format": 2, "style": "hr", "cover": ["Libro", "Storie"], "animal": { "k": "dalmata", "testo": "x" }, "plates": { "uno": ["laghi", 0] }, "chapters": { "uno": { "t": "T", "s": "S", "checked": true } } },
 "tempi": { "format": 2, "sources": ["https://osrm.org/"], "checked_at": "2026-12-01", "points": ["AAA", "alfa", "beta", "pr-lago", "pr-grotta"],
  "min": [[0,30,60,40,70],[30,0,40,20,50],[60,40,0,50,10],[40,20,50,0,60],[70,50,10,60,0]], "km": [[0,1,1,1,1],[1,0,1,1,1],[1,1,0,1,1],[1,1,1,0,1],[1,1,1,1,0]] }
}
'@

function Set-Key($o, $k, $v) { $o | Add-Member -NotePropertyName $k -NotePropertyValue $v -Force }
function Remove-Key($o, $k) { $o.PSObject.Properties.Remove($k) }
function New-Case { $c = ConvertFrom-Json $good; Set-Key $c.extra 'quiz' @(1..10 | ForEach-Object { [pscustomobject]@{ q = "D$_"; o = @('a', 'b'); a = 0; x = 'r'; block = $null } }); $c }
function New-Train {   # the same trip without a car: beta is 2 hours away, by train from the station of alfa
  $c = New-Case
  foreach ($p in @(1, 2), @(2, 1), @(0, 2), @(2, 0), @(1, 4), @(4, 1)) { $c.tempi.min[$p[0]][$p[1]] = 120 }
  Set-Key $c 'collegamenti' (ConvertFrom-Json '{ "format": 2, "links": [{ "id": "pr-treno", "by": "train", "from": "alfa", "to": "beta", "both_ways": true, "hours": 2, "months": [5,6,7], "weather": false, "cost_eur": 20, "book_ahead": true, "sources": ["https://treni.org/"], "checked_at": "2026-12-01" }] }')
  $x = $c.percorsi.routes[0]; $x.vehicle = 'public'; $c.destinazione.driving = $null
  $x.days[2].stops = @([pscustomobject]@{ link = 'pr-treno'; at = '08:00' }, [pscustomobject]@{ block = 'pr-grotta'; at = '11:00' })
  $x.days[3].stops = @([pscustomobject]@{ link = 'pr-treno'; back = $true })
  $c
}
function Write-Case($c) {
  foreach ($f in 'destinazione', 'blocchi', 'bozze', 'percorsi', 'foto', 'extra', 'libro', 'tempi') { [IO.File]::WriteAllText("$dir/$f.json", (ConvertTo-Json $c.$f -Depth 12), $utf8) }
  [IO.File]::WriteAllText("$tmp/indice.json", (ConvertTo-Json $c.indice), $utf8)
  [IO.File]::WriteAllText("$tmp/regole.json", $rules, $utf8)
  [IO.File]::WriteAllText("$dir/mappa.js", 'window.MAPDATA={"w":1000,"h":1000,"B":[14.5,44.5,15.9,46.0],"K":0.7,"sx":1,"d":""}', $utf8)
  [IO.File]::WriteAllBytes("$dir/img/uno.jpg", [byte[]](0xFF, 0xD8, 0xFF, 0xE0, 0, 4, 0, 0, 0xFF, 0xC0, 0, 17, 8, 2, 88, 3, 132, 3, 1, 17, 0, 2, 17, 0, 3, 17, 0, 0xFF, 0xD9))   # only the header of a 900x600 photo
  if ($c.PSObject.Properties['collegamenti']) { [IO.File]::WriteAllText("$dir/collegamenti.json", (ConvertTo-Json $c.collegamenti -Depth 12), $utf8) } else { [IO.File]::WriteAllText("$dir/collegamenti.json", '{ "format": 2, "links": [] }', $utf8) }
  Get-ChildItem "$dir/img" -File | Where-Object { $_.Name -ne 'uno.jpg' } | Remove-Item -Force
}

# name, what is broken, text the validator must answer with. $c = whole case, $b = first block, $g = second block, $d = destination, $r = route
$tests = @(
  @('block: no sources', { Remove-Key $b 'sources' }, "'sources' is missing"),
  @('block: empty sources', { $b.sources = @() }, "'sources' is missing or empty"),
  @('block: source is not an address', { $b.sources = @('guida cartacea') }, 'not a web address'),
  @('block: source is a search page', { $b.sources = @('https://www.google.com/search?q=lago') }, 'search page'),
  @('block: source is a placeholder', { $b.sources = @('https://www.example.com/') }, 'placeholder'),
  @('block: no months', { Remove-Key $b 'months' }, "'months' is missing"),
  @('block: empty months', { $b.months = @() }, "'months' is missing or empty"),
  @('block: month 13', { $b.months = @(6, 13) }, 'wrong value: 13'),
  @('block: no photo', { Remove-Key $b 'photo' }, "'photo' is missing"),
  @('block: photo without credit', { $b.photo = 'due' }, 'no credit in foto.json'),
  @('photo: no author', { $c.foto.photos.uno.author = '' }, 'no author'),
  @('photo: no licence', { Remove-Key $c.foto.photos.uno 'licence' }, "'licence' is missing"),
  @('photo: licence not allowed', { $c.foto.photos.uno.licence = 'CC BY-NC 2.0' }, 'not allowed'),
  @('photo: no link', { $c.foto.photos.uno.url = '' }, "no valid 'url'"),
  @('photo: wrong size', { $c.foto.photos.uno.w = 1000 }, 'size is 900x600'),
  @('photo: file missing', { $script:after = { Remove-Item "$dir/img/uno.jpg" } }, 'image file is missing'),
  @('photo: file without credit', { $script:after = { Copy-Item "$dir/img/uno.jpg" "$dir/img/tre.jpg" } }, 'image without a credit'),
  @('block: no check date', { Remove-Key $b 'checked_at' }, "'checked_at' is missing"),
  @('block: impossible date', { $b.checked_at = '2026-02-31' }, 'must be a real date'),
  @('block: date in the future', { $b.checked_at = '2027-01-10' }, 'in the future'),
  @('block: difficulty 6', { $b.difficulty = 6 }, "'difficulty' must be"),
  @('block: price is text', { $b.cost_eur = 'dieci' }, "'cost_eur' must be"),
  @('block: unknown price not explained', { Remove-Key $g 'cost_note' }, 'does not say why'),
  @('block: optional without alternative', { Remove-Key $g 'alternative' }, "'alternative' is missing"),
  @('block: unknown base', { $b.base = 'gamma' }, "base 'gamma' does not exist"),
  @('block: unknown category', { $b.category = 'terme' }, "category 'terme'"),
  @('block: outside the map', { $b.ll = @(15.11, 45.11) }, 'outside the map'),
  @('block: unknown drawing', { $b.art = 'puffin' }, "drawing 'puffin' does not exist"),
  @('block: unknown chapter', { $b.chapter = 'due' }, "chapter 'due'"),
  @('block: wrong level', { $b.level = 'forse' }, "'level' must be"),
  @('block: wrong id', { $b.id = 'Lago' }, 'must look like'),
  @('block: same id twice', { $g.id = 'pr-lago' }, 'already used'),
  @('block: typing mistake in a key', { Set-Key $b 'dificulty' 2 }, "unknown key 'dificulty'"),
  @('block: placeholder text', { $b.text = 'TODO scrivere' }, 'placeholder'),
  @('destination: emergency from a blog', { $d.emergency.sources = @('https://blogdiviaggi.it/numeri') }, 'official source'),
  @('destination: embassy without source', { $d.embassy.sources = @() }, "embassy \| 'sources' is missing"),
  @('destination: embassy without phone', { $d.embassy.phone = '' }, "'phone' is missing"),
  @('destination: no packing list', { Remove-Key $d 'packing' }, "'packing' is missing"),
  @('destination: 11 months of climate', { $d.climate.tmax_c = @(1..11) }, 'must have 12 numbers'),
  @('destination: no map', { $script:after = { Remove-Item "$dir/mappa.js" } }, 'map outline is missing'),
  @('route: block that does not exist', { $r.days[1].stops[0].block = 'pr-inventato' }, 'does not exist or is still a draft'),
  @('route: uses a draft', { $r.days[1].stops[0].block = 'pr-bozza' }, 'still a draft'),
  @('route: closed that month', { $r.months = @(6, 8) }, "month 8: 'pr-lago' is closed"),
  @('route: too hard', { $r.difficulty = 1 }, 'harder than the route'),
  @('route: no plan B', { Remove-Key $r.days[1] 'plan_b' }, "'plan_b' is missing"),
  @('route: too much driving', { Set-Key $r.days[1] 'drive_h' 7 }, 'of driving'),
  @('route: too much driving in the table', { $c.tempi.min[1][3] = 400 }, 'of driving'),
  @('route: needs a 4x4', { Set-Key $b 'vehicle' '4x4' }, 'needs a 4x4'),
  @('route: empty day', { Remove-Key $r.days[0] 'kind' }, 'no stops'),
  @('route: no bed', { $r.days[1].base = $null }, 'no base to sleep in'),
  @('route: same place twice', { $r.days[2].stops[0].block = 'pr-lago' }, 'is already on day'),
  @('times: place not in the table', { $c.tempi.points[3] = 'pr-altro' }, "no driving times for 'pr-lago'"),
  @('quiz: answer that does not exist', { $c.extra.quiz[0].a = 5 }, 'question 1 is not complete'),
  @('extra: unknown block', { $c.extra.facts[0].block = 'pr-boh' }, "'pr-boh' does not exist"),
  @('file: no links file', { $script:after = { Remove-Item "$dir/collegamenti.json" } }, 'file is missing'),
  @('file: old format', { $c.blocchi.format = 1 }, "'format' must be 2"),
  @('photo: not a photo', { $script:after = { [IO.File]::WriteAllText("$dir/img/uno.jpg", 'ciao') } }, 'cannot be opened'),
  @('block: tip for a place never visited', { Set-Key $b 'tip' 'Andate presto.' }, "'tip' is only for"),
  @('destination: unknown continent', { $d.continent = 'atlantide' }, "'continent' must be"),
  @('destination: entry rules from a blog', { $d.entry.sources = @('https://blogdiviaggi.it/visto') }, 'official source'),
  @('destination: entry rules forgotten', { Remove-Key $d 'entry' }, "'entry' is missing"),
  @('destination: no emergency numbers', { $d.emergency = $null }, "'emergency' cannot be null"),
  @('destination: route by car without driving rules', { $d.driving = $null }, 'a route is by car'),
  @('route: unknown way of travelling', { $r.vehicle = 'cammello' }, "'vehicle' must be one of"),
  @('route: link that does not exist', { $r.days[1].stops += [pscustomobject]@{ link = 'pr-boh' } }, 'not in collegamenti.json'),
  @('route: 22 days', { $r.days = @(1..19 | ForEach-Object { $r.days[0] }) + @($r.days[1..3]) }, 'a route has 4 to 21 days'),
  @('train: no source', { $l.sources = @() }, "'sources' is missing or empty", 1),
  @('train: unknown station', { $l.to = 'gamma' }, "'to' is not an airport", 1),
  @('train: unknown kind', { $l.by = 'razzo' }, "'by' must be one of", 1),
  @('train: no hours', { Remove-Key $l 'hours' }, "'hours' is missing", 1),
  @('train: price not explained', { $l.cost_eur = $null }, 'does not say why', 1),
  @('train: does not run that month', { $l.months = @(7) }, "month 6: 'pr-treno' does not run", 1),
  @('train: one way only', { $l.both_ways = $false }, 'does not run in the other direction', 1),
  @('train: depends on weather, no plan B', { $l.weather = $true }, "'plan_b' is missing", 1),
  @('train: forgotten in the route', { $r.days[2].stops = @($r.days[2].stops[1]) }, 'add a link', 1),
  @('train: a day of 9 hours', { $l.hours = 9 }, 'of travelling', 1),
  @('train: place that needs a 4x4', { Set-Key $b 'vehicle' '4x4' }, 'needs a 4x4', 1),
  @('train: overnight but with a bed', { Set-Key $l 'overnight' $true; $r.days[2].stops = @($r.days[2].stops[0]); Set-Key $r.days[2] 'kind' 'transfer' }, "'base' must be null", 1),
  @('train: the hire car stays behind', { $r.vehicle = 'car'; $d.driving = (New-Case).destinazione.driving; $c.tempi.min[2][4] = 90 }, 'the car stayed at alfa', 1),
  @('file: broken JSON', { $script:after = { [IO.File]::WriteAllText("$dir/blocchi.json", '{ "blocks": [') } }, 'not valid JSON'),
  @('file: missing', { $script:after = { Remove-Item "$dir/extra.json" } }, 'file is missing')
)

# trips that must pass. $l = the train
$passes = @(
  @('trip by train, no driving rules', { }),
  @('overnight train', { Set-Key $l 'overnight' $true; $l.hours = 10; $r.days[1].base = $null; $r.days[1].stops += [pscustomobject]@{ link = 'pr-treno' }; $r.days[2].stops = @([pscustomobject]@{ block = 'pr-grotta' }); $r.days[3].stops = @(); $r | Add-Member airport_out 'BBB'
    $d.airports += [pscustomobject]@{ code = 'BBB'; name = 'Altro'; ll = @(45.2, 15.2) }; $c.tempi.points += 'BBB'; $c.tempi.min = @($c.tempi.min | ForEach-Object { , (@($_) + 20) }) + , @(20, 20, 20, 20, 20, 0); $c.tempi.km = $c.tempi.min }),
  @('excursion with pick-up, 4x4 included', { Set-Key $g 'pickup' $true; Set-Key $g 'guide' $true; Set-Key $g 'vehicle' '4x4'; $c.tempi.min[2][4] = 300 }),
  @('guided trip', { $r.vehicle = 'guided'; Set-Key $g 'vehicle' '4x4' }),
  @('car on the ferry', { $r.vehicle = 'car'; $d.driving = (New-Case).destinazione.driving; $l.by = 'ferry'; Set-Key $l 'takes_car' $true; $c.tempi.min[2][4] = 90 }),
  @('flight and another hire car', { $r.vehicle = 'car'; $d.driving = (New-Case).destinazione.driving; $l.by = 'flight'; Set-Key $r.days[2].stops[0] 'new_car' $true; Set-Key $r.days[3].stops[0] 'new_car' $true; $c.tempi.min[2][4] = 90 }),
  @('train trip with one day by car', { $d.driving = (New-Case).destinazione.driving; Set-Key $r.days[1] 'vehicle' 'car'; $c.tempi.min[1][3] = 90; $c.tempi.min[3][1] = 90 }),
  @('tip from the owner', { Set-Key $g 'tip' 'Andate presto.' })
)

function Invoke-Valida([string]$day = '2026-12-23') { $out = & "$PSScriptRoot/valida.ps1" -Catalogue $tmp -Today $day | Out-String; @{ code = $LASTEXITCODE; out = $out } }
if ($Of -gt 1) { $k = 0; $tests = @($tests | Where-Object { ($k++ % $Of) -eq ($Part - 1) }) }
$fail = 0
try {
  $c = New-Case; Write-Case $c; $x = Invoke-Valida
  if ($x.code -ne 0) { $fail++; "FAIL  the good destination was refused:`n$($x.out)" } else { 'ok    good destination accepted' }
  if ($x.out -notmatch 'DRAFT: ' -or $x.out -notmatch 'GAP: price unknown') { $fail++; 'FAIL  drafts and gaps are not reported' } else { 'ok    drafts and unknown prices are listed' }
  $x = Invoke-Valida '2027-12-02'
  if ($x.code -ne 0 -or $x.out -notmatch 'pr-lago \| STALE') { $fail++; 'FAIL  old checks are not flagged' } else { 'ok    checks older than 12 months are flagged' }
  $x = Invoke-Valida '2027-12-01'
  if ($x.out -match 'STALE') { $fail++; 'FAIL  a check of exactly 12 months is flagged' } else { 'ok    exactly 12 months is still fine' }
  $c = New-Case; Set-Key $c.percorsi.routes[0].days[1] 'drive_h' 7; Set-Key $c.percorsi.routes[0].days[1] 'over_limit' 'Pista lenta.'; Write-Case $c; $x = Invoke-Valida
  if ($x.code -ne 0 -or $x.out -notmatch 'OVER LIMIT, explained') { $fail++; 'FAIL  an explained long day should pass with a note' } else { 'ok    a long day passes only when explained' }
  foreach ($t in $passes) {
    $c = New-Train; $b = $c.blocchi.blocks[0]; $g = $c.blocchi.blocks[1]; $d = $c.destinazione; $r = $c.percorsi.routes[0]; $l = $c.collegamenti.links[0]
    . $t[1]
    Write-Case $c; $x = Invoke-Valida
    if ($x.code -ne 0) { $fail++; "FAIL  $($t[0]): refused:`n$($x.out)" } else { "ok    accepted, $($t[0])" }
  }
  foreach ($t in $tests) {
    $c = if ($t.Count -gt 3) { New-Train } else { New-Case }; $b = $c.blocchi.blocks[0]; $g = $c.blocchi.blocks[1]; $d = $c.destinazione; $r = $c.percorsi.routes[0]; $l = $c.collegamenti.links | Select-Object -First 1; $script:after = $null
    . $t[1]
    Write-Case $c; if ($script:after) { . $script:after }
    $x = Invoke-Valida
    if ($x.code -eq 0) { $fail++; "FAIL  $($t[0]): accepted" }
    elseif (($x.out -split "`nNOTES")[0] -notmatch $t[2]) { $fail++; "FAIL  $($t[0]): refused, but not for this reason:`n$($x.out)" }
    else { "ok    refused, $($t[0])" }
  }
} finally { Remove-Item -Recurse -Force -LiteralPath $tmp }
"`n$($tests.Count + $passes.Count + 5 - $fail) of $($tests.Count + $passes.Count + 5) tests passed"
if ($fail) { exit 1 }
exit 0
