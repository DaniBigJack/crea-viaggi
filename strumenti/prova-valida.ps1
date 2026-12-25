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
function New-Case { $c = ConvertFrom-Json $good; Set-Key $c.extra 'quiz' @(1..10 | ForEach-Object { [pscustomobject]@{ q = "D$_"; o = @('a', 'b'); a = 0; x = 'r'; block = $null } }); Set-Key $c 'regole' (ConvertFrom-Json $rules); $c }
function New-Train {   # the same trip without a car: beta is 2 hours away, by train from the station of alfa
  $c = New-Case
  foreach ($p in @(1, 2), @(2, 1), @(0, 2), @(2, 0), @(1, 4), @(4, 1)) { $c.tempi.min[$p[0]][$p[1]] = 120 }
  Set-Key $c 'collegamenti' (ConvertFrom-Json '{ "format": 2, "links": [{ "id": "pr-treno", "by": "train", "from": "alfa", "to": "beta", "both_ways": true, "hours": 2, "months": [5,6,7], "weather": false, "cost_eur": 20, "book_ahead": true, "sources": ["https://treni.org/"], "checked_at": "2026-12-01" }] }')
  $x = $c.percorsi.routes[0]; $x.vehicle = 'public'; $c.destinazione.driving = $null
  $x.days[2].stops = @([pscustomobject]@{ link = 'pr-treno'; at = '08:00' }, [pscustomobject]@{ block = 'pr-grotta'; at = '11:00' })
  $x.days[3].stops = @([pscustomobject]@{ link = 'pr-treno'; back = $true })
  $c
}
$full = @'
{
 "before_min": 120, "to_town": "Con il bus numero 1.", "sources": ["https://aeroporto.org/"], "checked_at": "2026-12-01",
 "sleep": { "area": "Centro", "why": "Si fa tutto a piedi.", "avoid": null, "parking": "Garage vicino alla stazione.", "busy": [7, 8], "search": "Alfa, Provalandia", "ll": [45.12, 15.1], "only": "Rifugio Alfa", "sources": ["https://dormire.org/"], "checked_at": "2026-12-01" },
 "prices": { "high": [7, 8], "car": { "eur": [40, 60], "sources": ["https://auto.org/"], "checked_at": "2026-12-01" }, "car_big": { "eur": [60, 90], "sources": ["https://auto.org/"], "checked_at": "2026-12-01" },
  "car_4x4": { "eur": [90, 120], "sources": ["https://auto.org/"], "checked_at": "2026-12-01" }, "fuel": { "eur": 1.8, "sources": ["https://benzina.org/"], "checked_at": "2026-12-01" }, "food": { "eur": 30, "sources": ["https://cibo.org/"], "checked_at": "2026-12-01" },
  "local": { "eur": 5, "sources": ["https://metro.org/"], "checked_at": "2026-12-01" }, "bed": { "eur": [70, 90], "sources": ["https://letti.org/"], "checked_at": "2026-12-01" } },
 "bed": { "eur": 55, "sources": ["https://letti.org/"], "checked_at": "2026-12-01" }, "car_extra": { "eur": 24, "sources": ["https://pedaggi.org/"], "checked_at": "2026-12-01" },
 "periods": [
  { "name": "Festa del lago", "from": "2027-06-10", "to": "2027-06-12", "avoid": true, "text": "Il paese e pieno.", "sources": ["https://festa.org/"], "checked_at": "2026-12-01" },
  { "name": "Capodanno", "from": "12-29", "to": "01-04", "text": "Quasi tutto chiude.", "sources": ["https://festa.org/"], "checked_at": "2026-12-01" } ],
 "climate": { "base": "beta", "tmax_c": [1,2,3,4,5,6,7,8,9,10,11,12], "tmin_c": [-5,-4,-3,-2,-1,0,1,2,3,4,5,6], "years": "1991-2020", "sources": ["https://meteo.org/y"], "checked_at": "2026-12-01" },
 "variants": [
  { "id": "ritorno-da-b", "airport_out": "BBB", "replace": [3, 4], "text": "Si riparte dall'altro aeroporto.", "months": [6], "days": [
   { "title": "Grotta", "art": "grotta", "base": "beta", "stops": [{ "block": "pr-grotta", "at": "14:00" }] },
   { "title": "Rientro", "art": "rientro", "base": null, "kind": "departure", "stops": [] } ] },
  { "id": "al-contrario", "airport": "BBB", "replace": [1, 4], "text": "Lo stesso giro, al contrario.", "days": [
   { "title": "Arrivo", "art": "arrivo", "base": "beta", "kind": "arrival", "stops": [] },
   { "title": "Grotta", "art": "grotta", "base": "beta", "keep": "Un giorno leggero dopo il volo.", "stops": [{ "block": "pr-grotta", "at": "10:00" }] },
   { "title": "Lago", "art": "laghi", "base": "alfa", "stops": [{ "block": "pr-lago", "at": "12:00" }], "plan_b": "Museo." },
   { "title": "Rientro", "art": "rientro", "base": null, "kind": "departure", "stops": [] } ] } ]
}
'@
function New-When($o) { [pscustomobject]$o }   # a line with its conditions
function New-Full {   # the good trip with every key for flights, nights and prices, a second airport (BBB, 20 minutes from everything) and two variants
  $c = New-Case; $x = ConvertFrom-Json $full; $d = $c.destinazione
  $d.airports += [pscustomobject]@{ code = 'BBB'; name = 'Altro'; ll = @(45.2, 15.2) }
  $c.tempi.points += 'BBB'; $c.tempi.min = @($c.tempi.min | ForEach-Object { , (@($_) + 20) }) + , @(20, 20, 20, 20, 20, 0); $c.tempi.km = $c.tempi.min
  Set-Key $d.driving 'dark' 'never'; Set-Key $d.entry 'border' $true; Set-Key $d 'leave_before' @(1, 2); Set-Key $d 'utc_h' 1
  foreach ($a in $d.airports) { foreach ($k in 'before_min', 'to_town', 'sleep', 'sources', 'checked_at') { Set-Key $a $k (ConvertFrom-Json $full).$k } }
  foreach ($k in $d.bases) { Set-Key $k 'sleep' (ConvertFrom-Json $full).sleep }
  Set-Key $c.blocchi.blocks[0] 'open' @('08:00', '14:00'); Set-Key $c.blocchi.blocks[1] 'open' 'light'
  Set-Key $d 'prices' $x.prices; Set-Key $d.bases[1] 'bed' $x.bed; Set-Key $d.bases[1] 'timezone' 'Europe/Zagreb'; Set-Key $c.percorsi.routes[0] 'car_extra' $x.car_extra
  Set-Key $c.blocchi.blocks[0] 'closed_days' @(1); Set-Key $c.blocchi.blocks[1] 'closed_days' @(1, 2, 7); Set-Key $c.blocchi.blocks[0] 'book_days_before' 30
  Set-Key $c.percorsi.routes[0].days[1] 'keep' 'Il lago e il motivo del viaggio.'; Set-Key $c.percorsi.routes[0] 'variants' $x.variants
  Set-Key $d 'periods' $x.periods; Set-Key $c.percorsi.routes[0] 'climate' $x.climate; Set-Key $c.blocchi.blocks[0] 'book_ahead' $true
  $d.packing += , @('zanzare', 'Antizanzare', 'x', (New-When @{ months = @(6, 7); blocks = @('pr-lago', 'pr-grotta') })); $d.packing += , @('patente', 'Patente', 'x', (New-When @{ car = $true }))
  $d.good_to_know += New-When @{ months = @(6); text = 'Al lago si nuota.'; blocks = @('pr-lago'); car = $true }
  $c.extra.missions += New-When @{ block = $null; team = 'Bagno di sera'; months = @(6) }; $c.extra.bingo = @((New-When @{ text = 'Lucertola'; months = @(6, 7) })) + $c.extra.bingo
  $c
}
function Get-Case($kind) { if ($kind -eq 1) { New-Train } elseif ($kind -eq 2) { New-Full } else { New-Case } }
$names = {   # short names for the cases below
  $b = $c.blocchi.blocks[0]; $g = $c.blocchi.blocks[1]; $d = $c.destinazione; $r = $c.percorsi.routes[0]; $l = $c.collegamenti.links | Select-Object -First 1
  $f = $c.regole.flights; $a = $d.airports[0]; $n = $d.bases[0].sleep; $v = @($r.variants)[0]; $p = $d.prices
  $e = $c.extra; $h = @($d.periods)[0]
}
function Write-Case($c) {
  foreach ($f in 'destinazione', 'blocchi', 'bozze', 'percorsi', 'foto', 'extra', 'libro', 'tempi') { [IO.File]::WriteAllText("$dir/$f.json", (ConvertTo-Json $c.$f -Depth 12), $utf8) }
  [IO.File]::WriteAllText("$tmp/indice.json", (ConvertTo-Json $c.indice), $utf8)
  [IO.File]::WriteAllText("$tmp/regole.json", (ConvertTo-Json $c.regole -Depth 12), $utf8)
  [IO.File]::WriteAllText("$dir/mappa.js", 'window.MAPDATA={"w":1000,"h":1000,"B":[14.5,44.5,15.9,46.0],"K":0.7,"sx":1,"d":""}', $utf8)
  [IO.File]::WriteAllBytes("$dir/img/uno.jpg", [byte[]](0xFF, 0xD8, 0xFF, 0xE0, 0, 4, 0, 0, 0xFF, 0xC0, 0, 17, 8, 2, 88, 3, 132, 3, 1, 17, 0, 2, 17, 0, 3, 17, 0, 0xFF, 0xD9))   # only the header of a 900x600 photo
  if ($c.PSObject.Properties['collegamenti']) { [IO.File]::WriteAllText("$dir/collegamenti.json", (ConvertTo-Json $c.collegamenti -Depth 12), $utf8) } else { [IO.File]::WriteAllText("$dir/collegamenti.json", '{ "format": 2, "links": [] }', $utf8) }
  Get-ChildItem "$dir/img" -File | Where-Object { $_.Name -ne 'uno.jpg' } | Remove-Item -Force
}

# name, what is broken, text the validator must answer with, and which trip: nothing = by car, 1 = by train, 2 = with flights, nights and prices
# $c = whole case, $b = first block, $g = second block, $d = destination, $r = route, $l = the train, $f = flights in regole.json, $a = first airport, $n = where to sleep in the first base, $v = first variant, $p = prices, $e = extra, $h = first holiday
$zones = try { [void][TimeZoneInfo]::FindSystemTimeZoneById('Europe/Rome'); $true } catch { $false }   # Windows PowerShell 5.1 knows no IANA names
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
  @('train: closed dates, a day that does not exist', { Set-Key $l 'closed_dates' @('02-30') }, "link pr-treno closed_dates '02-30' \| must be a day that exists", 1),
  @('train: closed on day 8', { Set-Key $l 'closed_days' @(8) }, "link pr-treno \| 'closed_days' must be a list of weekdays", 1),
  @('train: closed all week', { Set-Key $l 'closed_days' @(1..7) }, "link pr-treno \| 'closed_days' has all seven days", 1),
  @('train: closed months without the days', { Set-Key $l 'closed_days_months' @(1) }, "link pr-treno \| 'closed_days_months' needs 'closed_days'", 1),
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
  @('route: a bed on the last day', { $r.days[3].base = 'beta' }, 'must be null on the last day'),
  @('route: cover of a place that is not there', { Set-Key $c.foto.photos 'due' $c.foto.photos.uno; $r.photo = 'due'; $script:after = { Copy-Item "$dir/img/uno.jpg" "$dir/img/due.jpg" } }, 'is not in any day'),
  @('rules: typing mistake in a part', { Set-Key $c.regole 'flight' $f }, "regole.json \| unknown key 'flight'", 2),
  @('flights: a number is missing', { Remove-Key $f 'exit_min' }, "'exit_min' is missing", 2),
  @('flights: typing mistake in a key', { Set-Key $f 'exitmin' 45 }, "unknown key 'exitmin'", 2),
  @('flights: null', { $f.slow = $null }, "'slow' must be a number", 2),
  @('flights: minutes as text', { $f.before_min = '120' }, "'before_min' must be whole minutes", 2),
  @('flights: wrong time', { $f.wake = '6:00' }, "'wake' must be a time", 2),
  @('flights: more driving than in a normal day', { $f.drive_h = 6 }, "'drive_h' must be a number from 0.5 to 5.5", 2),
  @('flights: faster than the table', { $f.slow = 0.8 }, "'slow' must be a number from 1 to 2", 2),
  @('flights: less time with passport control', { $f.exit_border_min = 30 }, "'exit_min' cannot be more than 'exit_border_min'", 2),
  @('flights: leaving before waking up', { $f.start = '05:30' }, "'wake' cannot be later than 'start'", 2),
  @('driving: unknown word for the dark', { $d.driving.dark = 'mai' }, "'dark' must be never, avoid, ok or null", 2),
  @('driving: the word in a list', { $d.driving.dark = @('never') }, "'dark' must be never, avoid, ok or null", 2),
  @('driving: typing mistake in a key', { Set-Key $d.driving 'darc' 'never' }, "unknown key 'darc'", 2),
  @('entry: border is text', { $d.entry.border = 'si' }, "'border' must be true, false or null", 2),
  @('destination: leaving before, not a list', { $d.leave_before = 1 }, "'leave_before' must be one or two", 2),
  @('destination: leaving before, wrong order', { $d.leave_before = @(2, 1) }, "'leave_before' must be one or two", 2),
  @('destination: leaving 4 dates before', { $d.leave_before = @(1, 4) }, "'leave_before' must be one or two", 2),
  @('destination: clock as text', { $d.utc_h = '+1' }, "'utc_h' must be hours", 2),
  @('destination: clock that does not exist', { $d.utc_h = 1.1 }, "'utc_h' must be hours", 2),
  @('destination: clock with the wrong sign', { $d.utc_h = -4 }, 'too far from the hour of the sun', 2),
  @('airport: 5 minutes before', { $a.before_min = 5 }, "airport AAA \| 'before_min' must be whole minutes", 2),
  @('airport: minutes without a source', { Remove-Key $a 'sources'; $a.to_town = $null }, "airport AAA \| 'sources' is missing", 2),
  @('airport: way to town without a source', { Remove-Key $a 'sources'; $a.before_min = $null }, "airport AAA \| 'sources' is missing", 2),
  @('airport: no check date', { $a.checked_at = $null }, "airport AAA \| 'checked_at' must be a real date", 2),
  @('airport: empty way to town', { $a.to_town = '' }, "'to_town' is empty", 2),
  @('airport: typing mistake in a key', { Set-Key $a 'before' 120 }, "unknown key 'before'", 2),
  @('airport: place to sleep without a source', { Remove-Key $a.sleep 'sources' }, "airport AAA sleep \| 'sources' is missing", 2),
  @('sleep: no source', { $n.sources = @() }, "base alfa sleep \| 'sources' is missing or empty", 2),
  @('sleep: no check date', { Remove-Key $n 'checked_at' }, "base alfa sleep \| 'checked_at' is missing", 2),
  @('sleep: date in the future', { $n.checked_at = '2027-01-10' }, 'in the future', 2),
  @('sleep: no area', { Remove-Key $n 'area' }, "'area' is missing", 2),
  @('sleep: no reason', { $n.why = '' }, "'why' is empty", 2),
  @('sleep: a hotel', { Set-Key $n 'hotel' 'Alfa' }, "unknown key 'hotel'", 2),
  @('sleep: month 13', { $n.busy = @(7, 13) }, "'busy' has a wrong value: 13", 2),
  @('sleep: empty list of months', { $n.busy = @() }, "'busy' is missing or empty", 2),
  @('sleep: address in the words to search', { $n.search = 'https://dormire.org/alfa' }, "'search' must be words", 2),
  @('sleep: far from the base', { $n.ll = @(45.9, 15.1) }, "'ll' is 89 km away", 2),
  @('sleep: outside the map', { $n.ll = @(15.1, 45.1) }, 'outside the map', 2),
  @('open: only one time', { $b.open = @('08:00') }, "'open' must be two times", 2),
  @('open: wrong time', { $b.open = @('8:00', '14:00') }, "'open' must be two times", 2),
  @('open: not a list', { $b.open = '08:00' }, "'open' must be two times", 2),
  @('open: unknown word', { $b.open = 'sempre' }, "'open' must be two times", 2),
  @('open: the word in a list', { $b.open = @('any') }, "'open' must be two times", 2),
  @('open: wrong order', { $b.open = @('14:00', '08:00') }, "'open' is not in order", 2),
  @('open: visit too early', { $b.open = @('09:30', '14:00') }, "route giro day 2 \| 'pr-lago' at 09:00: a visit can start only between 09:30 and 14:00", 2),
  @('open: visit too late', { $r.days[1].stops[0].at = '14:01' }, "'pr-lago' at 14:01", 2),
  @('route: empty reason to keep a day', { $r.days[1].keep = '' }, "'keep' is empty", 2),
  @('variant: no id', { Remove-Key $v 'id' }, "'id' is missing", 2),
  @('variant: wrong id', { $v.id = 'Da B' }, "'id' must look like bergen", 2),
  @('variant: same id twice', { $r.variants[1].id = $v.id }, "two variants with the id 'ritorno-da-b'", 2),
  @('variant: typing mistake in a key', { Set-Key $v 'aiport' 'BBB' }, "variant ritorno-da-b \| unknown key 'aiport'", 2),
  @('variant: no text', { Remove-Key $v 'text' }, "'text' is missing", 2),
  @('variant: which days', { Remove-Key $v 'replace' }, "'replace' is missing", 2),
  @('variant: only one day number', { $v.replace = 3 }, "'replace' must be the first and the last day", 2),
  @('variant: days in the wrong order', { $v.replace = @(4, 3) }, "'replace' must be the first and the last day", 2),
  @('variant: a day after the end', { $v.replace = @(3, 5) }, "replaced, from 1 to 4", 2),
  @('variant: no days', { $v.days = @() }, "'days' is empty", 2),
  @('variant: unknown airport', { $v.airport_out = 'CCC' }, "variant ritorno-da-b \| airport 'CCC' does not exist", 2),
  @('variant: the same way home', { $v.airport_out = 'AAA' }, "'airport_out' is the one of the route", 2),
  @('variant: the same arrival', { Set-Key $v 'airport' 'AAA' }, "'airport' is the one of the route", 2),
  @('variant: month that the route does not have', { $v.months = @(6, 7) }, 'month 7 is not in the months of the route', 2),
  @('variant: too far from the new airport', { $c.tempi.min[2][5] = 400 }, 'variant ritorno-da-b day 4 \| 6.7 h of driving', 2),
  @('variant: too much driving in a day that stays', { $r.variants[1].replace = @(1, 1); $r.variants[1].days = @($r.variants[1].days[0]); $c.tempi.min[2][3] = 400 }, 'variant al-contrario day 2 \| 7 h of driving', 2),
  @('variant: place already in a day that stays', { $v.days[0].stops[0].block = 'pr-lago'; Set-Key $v.days[0] 'plan_b' 'Museo.' }, "variant ritorno-da-b day 3 \| 'pr-lago' is already on day 2", 2),
  @('variant: place that does not exist', { $v.days[0].stops[0].block = 'pr-boh' }, "variant ritorno-da-b day 3 \| block 'pr-boh' does not exist", 2),
  @('variant: visit outside the opening times', { $g.open = @('09:00', '12:00') }, "variant ritorno-da-b day 3 \| 'pr-grotta' at 14:00", 2),
  @('variant: closed that month', { $r.days[1].stops = @(); Set-Key $r.days[1] 'kind' 'transfer'; $b.months = @(7) }, "variant al-contrario day 3 \| month 6: 'pr-lago' is closed", 2),
  @('variant: no plan B', { Remove-Key $r.variants[1].days[2] 'plan_b' }, "variant al-contrario day 3 \| 'plan_b' is missing", 2),
  @('variant: a bed on the last day', { $v.days[1].base = 'beta' }, 'variant ritorno-da-b day 4 \| .base. must be null on the last day', 2),
  @('variant: no bed in the middle', { $v.days[0].base = $null }, 'variant ritorno-da-b day 3 \| no base to sleep in', 2),
  @('variant: too short', { $v.days = @($v.days[1]) }, 'variant ritorno-da-b \| a route has 4 to 21 days, this one has 3', 2),
  @('variant: without the place on the cover', { $v.replace = @(2, 3); foreach ($k in $v.days) { $k.stops = @(); $k.base = 'beta'; Set-Key $k 'kind' 'transfer' } }, "variant ritorno-da-b \| the place on the cover \(photo 'uno'\) is not in any day", 2),
  @('prices: which months are busy', { Remove-Key $p 'high' }, "prices \| 'high' is missing", 2),
  @('prices: busy months, not a list', { $p.high = 7 }, "'high' must be a list of months", 2),
  @('prices: month 13', { $p.high = @(7, 13) }, "'high' has a wrong value: 13", 2),
  @('prices: month 0', { $p.high = @(0) }, "'high' has a wrong value: 0", 2),
  @('prices: month as text', { $p.high = @('7') }, "'high' has a wrong value: 7", 2),
  @('prices: the same month twice', { $p.high = @(7, 7) }, "'high' repeats a month", 2),
  @('prices: every month is busy', { $p.high = @(1..12) }, "'high' has all the months", 2),
  @('prices: two prices, but no busy month', { $p.high = @() }, "prices car \| 'eur' has two prices, but 'high'", 2),
  @('prices: not an object', { $d.prices = @(40, 60) }, "prices \| it must be", 2),
  @('prices: typing mistake in a key', { Set-Key $p 'petrol' $p.fuel }, "prices \| unknown key 'petrol'", 2),
  @('prices: a capital letter in a key', { Remove-Key $p 'food'; Set-Key $p 'Food' $p.fuel }, "prices \| unknown key 'Food'", 2),
  @('prices: only a number', { $p.car = 40 }, "'car' must be \{ eur, sources, checked_at \}", 2),
  @('prices: no price', { Remove-Key $p.car 'eur' }, "prices car \| 'eur' is missing", 2),
  @('prices: null', { $p.fuel.eur = $null }, "prices fuel \| 'eur' must be one number, or two", 2),
  @('prices: text', { $p.food.eur = '30' }, "prices food \| 'eur' must be one number, or two", 2),
  @('prices: three numbers', { $p.car.eur = @(40, 50, 60) }, "prices car \| 'eur' must be one number, or two", 2),
  @('prices: a list with one number', { $p.car.eur = @(40) }, "prices car \| 'eur' must be one number, or two", 2),
  @('prices: one of two is text', { $p.car.eur = @(40, '60') }, "prices car \| 'eur' must be one number, or two", 2),
  @('prices: negative', { $p.car.eur = -40 }, "prices car \| 'eur' is -40, it must be from 5 to 600", 2),
  @('prices: free petrol', { $p.fuel.eur = 0 }, "prices fuel \| 'eur' is 0, it must be", 2),
  @('prices: petrol in local money', { $p.fuel.eur = 176 }, "prices fuel \| 'eur' is 176, it must be", 2),
  @('prices: absurd in the busy months', { $p.car_4x4.eur = @(207, 3670) }, "prices car_4x4 \| 'eur' is 3670, it must be", 2),
  @('prices: absurd city transport', { $p.local.eur = 500 }, "prices local \| 'eur' is 500, it must be", 2),
  @('prices: absurd food', { $p.food.eur = 2 }, "prices food \| 'eur' is 2, it must be", 2),
  @('prices: busy months cheaper', { $p.car_big.eur = @(90, 60) }, "prices car_big \| 'eur' is \[normal months, busy months\]", 2),
  @('prices: no source', { Remove-Key $p.food 'sources' }, "prices food \| 'sources' is missing", 2),
  @('prices: empty sources', { $p.food.sources = @() }, "prices food \| 'sources' is missing or empty", 2),
  @('prices: source is not an address', { $p.food.sources = @('un amico') }, "prices food \| source is not a web address", 2),
  @('prices: no check date', { Remove-Key $p.bed 'checked_at' }, "prices bed \| 'checked_at' is missing", 2),
  @('prices: impossible date', { $p.bed.checked_at = '24-12-2026' }, "prices bed \| 'checked_at' must be a real date", 2),
  @('prices: date in the future', { $p.bed.checked_at = '2027-01-10' }, 'prices bed \| .checked_at. is in the future', 2),
  @('prices: a note, which nobody reads', { Set-Key $p.car 'note' 'Stima.' }, "prices car \| unknown key 'note'", 2),
  @('bed: only a number', { $d.bases[1].bed = 55 }, "base beta \| 'bed' must be \{ eur, sources, checked_at \}", 2),
  @('bed: three numbers', { $d.bases[1].bed.eur = @(50, 60, 70) }, "base beta bed \| 'eur' must be one number, or two", 2),
  @('bed: absurd', { $d.bases[1].bed.eur = 28000 }, "base beta bed \| 'eur' is 28000, it must be from 10 to 1000", 2),
  @('bed: no source', { $d.bases[1].bed.sources = $null }, "base beta bed \| 'sources' is missing or empty", 2),
  @('bed: two prices, and nobody says which months are busy', { $d.bases[1].bed.eur = @(50, 60); Remove-Key $d 'prices' }, "base beta bed \| 'eur' has two prices, but 'high'", 2),
  @('car extra: only a number', { $r.car_extra = 24 }, "route giro \| 'car_extra' must be \{ eur, sources, checked_at \}", 2),
  @('car extra: two numbers', { $r.car_extra.eur = @(24, 30) }, "route giro car_extra \| 'eur' must be one number", 2),
  @('car extra: negative', { $r.car_extra.eur = -1 }, "route giro car_extra \| 'eur' is -1, it must be from 0 to 2000", 2),
  @('car extra: absurd', { $r.car_extra.eur = 5300 }, "route giro car_extra \| 'eur' is 5300, it must be", 2),
  @('car extra: no source', { $r.car_extra.sources = @() }, "route giro car_extra \| 'sources' is missing or empty", 2),
  @('car extra: no check date', { Remove-Key $r.car_extra 'checked_at' }, "route giro car_extra \| 'checked_at' is missing", 2),
  @('car extra: a trip by train', { Set-Key $r 'car_extra' (ConvertFrom-Json $full).car_extra }, "'car_extra' is only for routes with a hire car", 1),
  @('car extra: on a variant', { Set-Key $v 'car_extra' $r.car_extra }, "variant ritorno-da-b \| unknown key 'car_extra'", 2),
  @('closed days: not a list', { $b.closed_days = 1 }, "pr-lago \| 'closed_days' must be a list of weekdays", 2),
  @('closed days: empty', { $b.closed_days = @() }, "'closed_days' must be a list of weekdays", 2),
  @('closed days: day 0', { $b.closed_days = @(0) }, "'closed_days' must be a list of weekdays", 2),
  @('closed days: day 8', { $b.closed_days = @(1, 8) }, "'closed_days' must be a list of weekdays", 2),
  @('closed days: text', { $b.closed_days = @('lunedi') }, "'closed_days' must be a list of weekdays", 2),
  @('closed days: half a day', { $b.closed_days = @(1.5) }, "'closed_days' must be a list of weekdays", 2),
  @('closed days: the same day twice', { $b.closed_days = @(1, 1) }, "'closed_days' repeats a day", 2),
  @('closed days: all seven', { $b.closed_days = @(1..7) }, "'closed_days' has all seven days", 2),
  @('booking: the same day', { $b.book_days_before = 0 }, "pr-lago \| 'book_days_before' must be a whole number", 2),
  @('booking: a negative number', { $b.book_days_before = -30 }, "'book_days_before' must be a whole number", 2),
  @('booking: more than a year', { $b.book_days_before = 366 }, "'book_days_before' must be a whole number", 2),
  @('booking: half a day', { $b.book_days_before = 1.5 }, "'book_days_before' must be a whole number", 2),
  @('booking: a number written as text', { $b.book_days_before = '30' }, "'book_days_before' must be a whole number", 2),
  @('booking: words', { $b.book_days_before = 'un mese' }, "'book_days_before' must be a whole number", 2),
  @('booking: true instead of a number', { $b.book_days_before = $true }, "'book_days_before' must be a whole number", 2),
  @('booking: from and to', { $b.book_days_before = @(30, 60) }, "'book_days_before' must be a whole number", 2),
  @('booking: a base, wrong number', { Set-Key $d.bases[1] 'book_days_before' 0 }, "base beta \| 'book_days_before' must be a whole number", 2),
  @('booking: a base without a place to sleep, so without a source', { Set-Key $d.bases[1] 'book_days_before' 60; $d.bases[1].sleep = $null }, "base beta \| 'book_days_before' needs 'sleep'", 2),
  @('booking: an airport', { Set-Key $a 'book_days_before' 30 }, "airport AAA \| unknown key 'book_days_before'", 2),
  @('booking: a train, wrong number', { Set-Key $l 'book_days_before' 400 }, "link pr-treno \| 'book_days_before' must be a whole number", 1),
  @('booking: a train that need not be booked', { Set-Key $l 'book_days_before' 30; $l.book_ahead = $false }, "link pr-treno \| 'book_days_before' is there, so 'book_ahead' must be true", 1),
  @('booking: a train, book_ahead forgotten', { Set-Key $l 'book_days_before' 30; Remove-Key $l 'book_ahead' }, "link pr-treno \| 'book_days_before' is there, so 'book_ahead' must be true", 1),
  @('on sale: the same day', { Set-Key $g 'book_opens_days' 0 }, "'book_opens_days' must be a whole number", 2),
  @('on sale: more than a year', { Set-Key $g 'book_opens_days' 366 }, "'book_opens_days' must be a whole number", 2),
  @('on sale: half a day', { Set-Key $g 'book_opens_days' 28.5 }, "'book_opens_days' must be a whole number", 2),
  @('on sale: a place without sources', { Set-Key $g 'book_opens_days' 56; Remove-Key $g 'sources' }, "'book_opens_days' needs 'sources'", 2),
  @('booking: a place with an empty list of sources', { $b.sources = @() }, "pr-lago \| 'book_days_before' needs 'sources'", 2),
  @('on sale: a date', { Set-Key $g 'book_opens_days' '2027-04-01' }, "'book_opens_days' must be a whole number", 2),
  @('on sale: a place with both keys', { Set-Key $b 'book_opens_days' 90 }, "pr-lago \| 'book_days_before' and 'book_opens_days' together", 2),
  @('on sale: a base with both keys', { Set-Key $d.bases[1] 'book_days_before' 60; Set-Key $d.bases[1] 'book_opens_days' 90 }, "base beta \| 'book_days_before' and 'book_opens_days' together", 2),
  @('on sale: a train with both keys', { Set-Key $l 'book_days_before' 7; Set-Key $l 'book_opens_days' 28 }, "link pr-treno \| 'book_days_before' and 'book_opens_days' together", 1),
  @('on sale: a base, wrong number', { Set-Key $d.bases[1] 'book_opens_days' 400 }, "base beta \| 'book_opens_days' must be a whole number", 2),
  @('on sale: a base without a place to sleep, so without a source', { Set-Key $d.bases[1] 'book_opens_days' 90; $d.bases[1].sleep = $null }, "base beta \| 'book_opens_days' needs 'sleep'", 2),
  @('on sale: an airport', { Set-Key $a 'book_opens_days' 30 }, "airport AAA \| unknown key 'book_opens_days'", 2),
  @('on sale: a train, wrong number', { Set-Key $l 'book_opens_days' -28 }, "link pr-treno \| 'book_opens_days' must be a whole number", 1),
  @('on sale: a train that need not be booked', { Set-Key $l 'book_opens_days' 28; $l.book_ahead = $false }, "link pr-treno \| 'book_opens_days' is there, so 'book_ahead' must be true", 1),
  @('holiday: 30 February', { $h.from = '2027-02-30'; $h.to = '2027-03-02' }, "period Festa del lago \| 'from' must be a day that exists", 2),
  @('holiday: 29 February of a year that has none', { $h.from = '2027-02-20'; $h.to = '2027-02-29' }, "'to' must be a day that exists", 2),
  @('holiday: 29 February every year', { $h.from = '02-29'; $h.to = '03-02' }, "'from' must be a day that exists", 2),
  @('holiday: month 13', { $h.from = '13-01'; $h.to = '13-02' }, "'from' must be a day that exists", 2),
  @('holiday: day and month swapped', { $h.from = '10-06-2027' }, "'from' must be a day that exists", 2),
  @('holiday: words', { $h.to = 'fine giugno' }, "'to' must be a day that exists", 2),
  @('holiday: a number', { $h.from = 610 }, "'from' must be a day that exists", 2),
  @('holiday: the end before the start', { $h.to = '2027-06-09' }, "period Festa del lago \| 'from' is after 'to'", 2),
  @('holiday: the year only at the start', { $h.to = '06-12' }, "'from' and 'to': the year in both, or in none", 2),
  @('holiday: the year only at the end', { $h.from = '06-10' }, "'from' and 'to': the year in both, or in none", 2),
  @('holiday: every year, start and end swapped', { $h.from = '06-12'; $h.to = '06-10' }, 'it lasts 364 days', 2),
  @('holiday: a whole season', { $h.from = '2027-06-01'; $h.to = '2027-09-01' }, 'it lasts 93 days', 2),
  @('holiday: no source', { Remove-Key $h 'sources' }, "period Festa del lago \| 'sources' is missing", 2),
  @('holiday: never checked', { Remove-Key $h 'checked_at' }, "period Festa del lago \| 'checked_at' is missing", 2),
  @('holiday: no text', { $h.text = ' ' }, "period Festa del lago \| 'text' is empty", 2),
  @('holiday: no name', { $h.name = '' }, "period 1 \| 'name' is empty", 2),
  @('holiday: avoid in words', { $h.avoid = 'si' }, "'avoid' must be true or false", 2),
  @('holiday: unknown key', { Set-Key $h 'until' '2027-06-12' }, "period Festa del lago \| unknown key 'until'", 2),
  @('holiday: before, empty', { Set-Key $h 'before' ' ' }, "period Festa del lago \| 'before' is empty", 2),
  @('holiday: before, too long', { Set-Key $h 'before' ('La spesa si fa oggi. ' * 8) }, "'before' must be one short sentence", 2),
  @('holiday: bases, one word', { Set-Key $h 'bases' 'beta' }, "period Festa del lago \| 'bases' must be a list of bases", 2),
  @('holiday: bases, none', { Set-Key $h 'bases' @() }, "'bases' must be a list of bases", 2),
  @('holiday: bases, one that does not exist', { Set-Key $h 'bases' @('beta', 'gamma') }, "period Festa del lago \| base 'gamma' does not exist", 2),
  @('holiday: bases, the same one twice', { Set-Key $h 'bases' @('beta', 'beta') }, "'bases' repeats a base", 2),
  @('closed dates: not a list', { Set-Key $b 'closed_dates' '12-25' }, "pr-lago \| 'closed_dates' must be a list", 2),
  @('closed dates: empty', { Set-Key $b 'closed_dates' @() }, "'closed_dates' must be a list", 2),
  @('closed dates: a day that does not exist', { Set-Key $b 'closed_dates' @('12-25', '02-30') }, "closed_dates '02-30' \| must be a day that exists", 2),
  @('closed dates: 29 February every year', { Set-Key $b 'closed_dates' @('02-29') }, "closed_dates '02-29' \| must be a day that exists", 2),
  @('closed dates: three days with slashes', { Set-Key $b 'closed_dates' @('12-24/12-25/12-26') }, 'must be a day that exists', 2),
  @('closed dates: half a range', { Set-Key $b 'closed_dates' @('12-24/') }, 'must be a day that exists', 2),
  @('closed dates: a number', { Set-Key $b 'closed_dates' @(1225) }, 'must be a day that exists', 2),
  @('closed dates: the year on one side', { Set-Key $b 'closed_dates' @('2027-12-28/01-01') }, "'from' and 'to': the year in both, or in none", 2),
  @('closed dates: the end before the start', { Set-Key $b 'closed_dates' @('2027-03-28/2027-03-26') }, "'from' is after 'to'", 2),
  @('closed dates: every year, swapped', { Set-Key $b 'closed_dates' @('06-12/06-10') }, 'it lasts 364 days', 2),
  @('closed dates: the same one twice', { Set-Key $b 'closed_dates' @('12-25', '12-25') }, "'closed_dates' repeats a date", 2),
  @('closed months: without the days', { Remove-Key $b 'closed_days'; Set-Key $b 'closed_days_months' @(1) }, "pr-lago \| 'closed_days_months' needs 'closed_days'", 2),
  @('closed months: month 13', { Set-Key $b 'closed_days_months' @(1, 13) }, 'pr-lago closed_days_months \|', 2),
  @('closed months: not a list', { Set-Key $b 'closed_days_months' 7 }, "'closed_days_months' must be a list of months", 2),
  @('closed months: all twelve', { Set-Key $b 'closed_days_months' @(1..12) }, "'closed_days_months' has all twelve months", 2),
  @('holiday: the same one twice', { $d.periods += $h }, 'it is there twice', 2),
  @('holiday: not a list', { $d.periods = $h }, "'periods' must be a list", 2),
  @('conditions: suitcase, a place that does not exist', { $d.packing[3][3].blocks = @('pr-lago', 'pr-mare') }, "packing zanzare \| 'pr-mare' does not exist", 2),
  @('conditions: suitcase, a place in capital letters', { $d.packing[3][3].blocks = @('PR-lago') }, "packing zanzare \| 'PR-lago' does not exist", 2),
  @('conditions: suitcase, one place not in a list', { $d.packing[3][3].blocks = 'pr-lago' }, "'blocks' must be a list of places", 2),
  @('conditions: suitcase, an empty list of places', { $d.packing[3][3].blocks = @() }, "'blocks' must be a list of places", 2),
  @('conditions: suitcase, a place twice', { $d.packing[3][3].blocks = @('pr-lago', 'pr-lago') }, "'blocks' repeats a place", 2),
  @('conditions: suitcase, month 13', { $d.packing[3][3].months = @(6, 13) }, "packing zanzare \| 'months' has a wrong value: 13", 2),
  @('conditions: suitcase, one month not in a list', { $d.packing[3][3].months = 6 }, "packing zanzare \| 'months' must be a list", 2),
  @('conditions: suitcase, no months', { $d.packing[3][3].months = @() }, "packing zanzare \| 'months' is missing or empty", 2),
  @('conditions: suitcase, only for who does not drive', { $d.packing[4][3].car = $false }, "packing patente \| 'car' can only be true", 2),
  @('conditions: suitcase, unknown key', { $d.packing += , @('sci', 'Sci', 'x', (New-When @{ month = @(1) })) }, "packing sci \| unknown key 'month'"),
  @('conditions: suitcase, empty', { $d.packing += , @('sci', 'Sci', 'x', (New-When @{})) }, 'packing sci \| the fourth element must be conditions'),
  @('conditions: suitcase, words', { $d.packing += , @('sci', 'Sci', 'x', "d'inverno") }, 'packing sci \| the fourth element must be conditions'),
  @('suitcase: a line of two', { $d.packing += , @('sci', 'Sci') }, 'packing sci \| a line is'),
  @('suitcase: a line of five', { $d.packing += , @('sci', 'Sci', 'x', (New-When @{ car = $true }), 'y') }, 'packing sci \| a line is'),
  @('suitcase: a line without the reason', { $d.packing += , @('sci', 'Sci', '') }, 'packing sci \| a line is'),
  @('suitcase: an id twice', { $d.packing += , @('a', 'Altro', 'x') }, 'packing a \| id used twice'),
  @('suitcase: an id with a space', { $d.packing += , @('da sci', 'Sci', 'x') }, 'packing da sci \| the id must look like'),
  @('suitcase: only two lines for everybody', { $d.packing = $d.packing[1..4] }, "'packing' needs at least 3 entries without conditions", 2),
  @('conditions: good to know, a place that does not exist', { $d.good_to_know[1].blocks = @('pr-mare') }, "good_to_know 2 \| 'pr-mare' does not exist", 2),
  @('conditions: good to know, months are always there', { Remove-Key $d.good_to_know[1] 'months' }, "good_to_know 2 \| 'months' is missing", 2),
  @('good to know: unknown key', { Set-Key $d.good_to_know[0] 'block' 'pr-lago' }, "good_to_know 1 \| unknown key 'block'"),
  @('conditions: a mission, a place that does not exist', { Set-Key $e.missions[0] 'blocks' @('pr-mare') }, "mission 1 \| 'pr-mare' does not exist"),
  @('conditions: a mission, for who drives, in words', { Set-Key $e.missions[0] 'car' 'si' }, "mission 1 \| 'car' can only be true"),
  @('mission: unknown key', { Set-Key $e.missions[0] 'month' @(6) }, "mission 1 \| unknown key 'month'"),
  @('mission: for nobody', { $e.missions[0].team = ''; $e.missions[0].solo = $null }, "mission 1 \| 'team' or 'solo' is missing"),
  @('conditions: not for the quiz, the app does not read them', { Set-Key $e.quiz[0] 'months' @(6) }, "quiz \| unknown key 'months'"),
  @('conditions: not for the facts, the app does not read them', { Set-Key $e.facts[0] 'blocks' @('pr-lago') }, "facts \| unknown key 'blocks'"),
  @('conditions: bingo, a place that does not exist', { Set-Key $e.bingo[0] 'blocks' @('pr-mare') }, "bingo 1 \| 'pr-mare' does not exist", 2),
  @('conditions: bingo, only 15 squares for everybody', { $e.bingo = $e.bingo[0..15] }, 'the bingo needs 16 squares without conditions, not 15', 2),
  @('conditions: bingo, a square after 16 for everybody', { $e.bingo += New-When @{ text = 'Neve'; months = @(6) } }, 'bingo 18 \| nobody ever sees it', 2),
  @('bingo: 17 squares for everybody', { $e.bingo += '17' }, 'the bingo needs 16 squares without conditions, not 17'),
  @('bingo: a square with a text only', { $e.bingo[0] = New-When @{ text = 'Gatto' } }, 'bingo 1 \| no conditions: write only the text'),
  @('bingo: a square without a text', { Remove-Key $e.bingo[0] 'text' }, "bingo 1 \| 'text' is missing", 2),
  @('bingo: an empty square', { $e.bingo[3] = ' ' }, 'bingo 4 \| a square is a text'),
  @('retired: false', { Set-Key $r 'retired' $false }, "route giro \| 'retired' can only be true", 2),
  @('retired: in words', { Set-Key $r 'retired' 'true' }, "route giro \| 'retired' can only be true", 2),
  @('retired: a variant', { Set-Key $v 'retired' $true }, "unknown key 'retired'", 2),
  @('retired: a mistake inside is still refused', { Set-Key $r 'retired' $true; $r.airport = 'ZZZ' }, "route giro \| airport 'ZZZ' does not exist", 2),
  @('climate of a route: a base that does not exist', { $r.climate.base = 'gamma' }, "route giro climate \| base 'gamma' does not exist", 2),
  @('climate of a route: the base of the destination', { $r.climate.base = 'alfa' }, 'route giro climate \| the base is the one of the destination', 2),
  @('climate of a route: a base where it does not sleep', { $r.days[2].base = 'alfa' }, "route giro climate \| no night of this route is at 'beta'", 2),
  @('climate of a route: eleven months', { $r.climate.tmin_c = @(1..11) }, "route giro climate \| 'tmin_c' must have 12 numbers", 2),
  @('climate of a route: a month in words', { $r.climate.tmax_c[3] = 'mite' }, "route giro climate \| 'tmax_c' must have 12 numbers", 2),
  @('climate of a route: day and night swapped', { $x = $r.climate.tmax_c; $r.climate.tmax_c = $r.climate.tmin_c; $r.climate.tmin_c = $x }, 'route giro climate \| month 1: the night is warmer than the day', 2),
  @('climate of a route: no years', { Remove-Key $r.climate 'years' }, "route giro climate \| 'years' is missing", 2),
  @('climate of a route: no source', { $r.climate.sources = @() }, "route giro climate \| 'sources' is missing or empty", 2),
  @('climate of a route: unknown key', { Set-Key $r.climate 'rain_mm' @(1..12) }, "route giro climate \| unknown key 'rain_mm'", 2),
  @('climate of the destination: thirteen numbers', { $d.climate.tmax_c += 17 }, "destinazione.json climate \| 'tmax_c' must have 12 numbers"),
  @('booking: a place, in words', { $b.book_ahead = 'si' }, "pr-lago \| 'book_ahead' must be true or false", 2),
  @('booking: a place with the days, but not to be booked', { $b.book_ahead = $false }, "pr-lago \| it has the days for booking, so 'book_ahead' cannot be false", 2),
  @('booking: a base, book_ahead', { Set-Key $d.bases[1] 'book_ahead' $true }, "base beta \| unknown key 'book_ahead'", 2),
  @('months: one month not in a list', { $r.months = 6 }, "route giro \| 'months' must be a list"),
  @('time zone: only the town', { $d.bases[1].timezone = 'Zagreb' }, "base beta \| 'timezone' must be a name like", 2),
  @('time zone: hours instead of a name', { $d.bases[1].timezone = 'UTC+1' }, "base beta \| 'timezone' must be a name like", 2),
  @('time zone: a number', { $d.bases[1].timezone = -5 }, "base beta \| 'timezone' must be a name like", 2),
  @('time zone: the same as the destination', { $d.bases[1].timezone = 'Europe/Rome' }, "base beta \| 'timezone' is the one of the destination", 2),
  @('time zone: wrong for the destination too', { $d.timezone = 'Roma' }, "destinazione.json \| 'timezone' must be a name like", 2),
  @('time zone: forgotten for the destination', { $d.timezone = '' }, "destinazione.json \| 'timezone' must be a name like"),
  @('rides: one hour not in a list', { Set-Key $l 'runs' '05:30' }, "link pr-treno \| 'runs' must be the first and the last ride", 1),
  @('rides: only the first', { Set-Key $l 'runs' @('05:30') }, "'runs' must be the first and the last ride", 1),
  @('rides: three hours', { Set-Key $l 'runs' @('05:30', '12:00', '21:40') }, "'runs' must be the first and the last ride", 1),
  @('rides: an empty list', { Set-Key $l 'runs' @() }, "'runs' must be the first and the last ride", 1),
  @('rides: numbers', { Set-Key $l 'runs' @(5.5, 21) }, "'runs' must be the first and the last ride", 1),
  @('rides: an hour without its zero', { Set-Key $l 'runs' @('5:30', '21:40') }, "'runs': the first ride must be a time from 00:00 to 23:59, like 05:30: '5:30'", 1),
  @('rides: sixty minutes', { Set-Key $l 'runs' @('05:30', '21:60') }, "'runs': the last ride must be a time like 21:40", 1),
  @('rides: the last one in words', { Set-Key $l 'runs' @('05:30', 'mezzanotte') }, "'runs': the last ride must be a time like 21:40", 1),
  @('rides: the first one after midnight', { Set-Key $l 'runs' @('24:10', '26:00') }, "'runs': the first ride must be a time from 00:00 to 23:59", 1),
  @('rides: the first after the last', { Set-Key $l 'runs' @('21:40', '05:30') }, "'runs' is not in order: 21:40 - 05:30", 1),
  @('rides: after midnight written as the morning', { Set-Key $l 'runs' @('05:30', '00:35') }, "'runs' is not in order: 05:30 - 00:35. After midnight is written like 24:35", 1),
  @('rides: the last at three in the night', { Set-Key $l 'runs' @('05:30', '27:00') }, "'runs': the last ride must be a time like 21:40, or 24:35 after midnight, at most 26:59: '27:00'", 1),
  @('rides: more than a whole day', { Set-Key $l 'runs' @('01:00', '25:00') }, "'runs' is longer than a day: 01:00 - 25:00", 1),
  @('rides back: a wrong hour', { Set-Key $l 'runs_back' @('05:30', '9:00') }, "'runs_back': the last ride must be a time like 21:40", 1),
  @('rides back: an empty list', { Set-Key $l 'runs_back' @() }, "'runs_back' must be the first and the last ride", 1),
  @('rides back: a train that runs one way', { Set-Key $l 'runs_back' @('05:30', '21:40'); $l.both_ways = $false; $r.days[3].stops = @() }, "link pr-treno \| 'runs_back' is only for a link with 'both_ways' true", 1),
  @('rides: typing mistake in the key', { Set-Key $l 'run_back' @('05:30', '21:40') }, "unknown key 'run_back'", 1),
  @('rides: the trip leaves before the first', { Set-Key $l 'runs' @('08:01', '21:40') }, "day 3 \| 'pr-treno' at 08:00: the rides are only between 08:01 and 21:40 \('runs'\)", 1),
  @('rides: the trip goes back after the last', { Set-Key $l 'runs_back' @('05:30', '18:00'); Set-Key $r.days[3].stops[0] 'at' '18:05' }, "day 4 \| 'pr-treno' at 18:05: the rides are only between 05:30 and 18:00 \('runs_back'\)", 1),
  @('swappable: a place of another day', { Set-Key $r.days[1] 'swappable' @('pr-grotta') }, "route giro day 2 \| 'swappable': 'pr-grotta' is not a stop of this day"),
  @('swappable: a place that does not exist', { Set-Key $r.days[1] 'swappable' @('pr-lago', 'pr-mare') }, "day 2 \| 'swappable': 'pr-mare' is not a stop of this day"),
  @('swappable: a place in capital letters', { Set-Key $r.days[1] 'swappable' @('PR-lago') }, "'swappable': 'PR-lago' is not a stop of this day"),
  @('swappable: a train', { Set-Key $r.days[2] 'swappable' @('pr-treno') }, "day 3 \| 'swappable': 'pr-treno' is not a stop of this day", 1),
  @('swappable: a draft that waits', { Set-Key $r.days[0] 'swappable' @('pr-bozza') }, "day 1 \| 'swappable': 'pr-bozza' is not a stop of this day"),
  @('swappable: one place not in a list', { Set-Key $r.days[1] 'swappable' 'pr-lago' }, "day 2 \| 'swappable' must be a list of stops of this day"),
  @('swappable: true', { Set-Key $r.days[1] 'swappable' $true }, "day 2 \| 'swappable' must be a list of stops of this day"),
  @('swappable: not known', { Set-Key $r.days[1] 'swappable' $null }, "day 2 \| 'swappable' must be a list of stops of this day"),
  @('swappable: a place twice', { Set-Key $r.days[1] 'swappable' @('pr-lago', 'pr-lago') }, "day 2 \| 'swappable' repeats a place"),
  @('swappable: for the whole route', { Set-Key $r 'swappable' @('pr-lago') }, "route giro \| unknown key 'swappable'"),
  @('swappable: a variant, a place of another day', { Set-Key $v.days[0] 'swappable' @('pr-lago') }, "variant ritorno-da-b day 3 \| 'swappable': 'pr-lago' is not a stop of this day", 2),
  @('without a car: in words', { Set-Key $b 'car_free' 'si' }, "pr-lago \| 'car_free' must be true or false"),
  @('without a car: a number', { Set-Key $b 'car_free' 1 }, "pr-lago \| 'car_free' must be true or false"),
  @('without a car: not known', { Set-Key $b 'car_free' $null }, "pr-lago \| 'car_free' must be true or false"),
  @('without a car: a place that needs a 4x4', { Set-Key $b 'car_free' $true; Set-Key $b 'vehicle' '4x4'; $r.vehicle = '4x4' }, "pr-lago \| 'car_free' is true, but 'vehicle' says that it needs a 4x4"),
  @('without a car: on a link', { Set-Key $l 'car_free' $true }, "link pr-treno \| unknown key 'car_free'", 1),
  @('file: broken JSON', { $script:after = { [IO.File]::WriteAllText("$dir/blocchi.json", '{ "blocks": [') } }, 'not valid JSON'),
  @('file: missing', { $script:after = { Remove-Item "$dir/extra.json" } }, 'file is missing')
)

# trips that must pass: by train, or number 2 as above. The last text must (or, with 'not:', must not) be in the notes
$passes = @(
  @('trip by train, no driving rules', { }),
  @('overnight train', { Set-Key $l 'overnight' $true; $l.hours = 10; $r.days[1].base = $null; $r.days[1].stops += [pscustomobject]@{ link = 'pr-treno' }; $r.days[2].stops = @([pscustomobject]@{ block = 'pr-grotta' }); $r.days[3].stops = @(); $r | Add-Member airport_out 'BBB'
    $d.airports += [pscustomobject]@{ code = 'BBB'; name = 'Altro'; ll = @(45.2, 15.2) }; $c.tempi.points += 'BBB'; $c.tempi.min = @($c.tempi.min | ForEach-Object { , (@($_) + 20) }) + , @(20, 20, 20, 20, 20, 0); $c.tempi.km = $c.tempi.min }),
  @('excursion with pick-up, 4x4 included', { Set-Key $g 'pickup' $true; Set-Key $g 'guide' $true; Set-Key $g 'vehicle' '4x4'; $c.tempi.min[2][4] = 300 }),
  @('guided trip', { $r.vehicle = 'guided'; Set-Key $g 'vehicle' '4x4' }),
  @('car on the ferry', { $r.vehicle = 'car'; $d.driving = (New-Case).destinazione.driving; $l.by = 'ferry'; Set-Key $l 'takes_car' $true; $c.tempi.min[2][4] = 90 }),
  @('flight and another hire car', { $r.vehicle = 'car'; $d.driving = (New-Case).destinazione.driving; $l.by = 'flight'; Set-Key $r.days[2].stops[0] 'new_car' $true; Set-Key $r.days[3].stops[0] 'new_car' $true; $c.tempi.min[2][4] = 90 }),
  @('train trip with one day by car', { $d.driving = (New-Case).destinazione.driving; Set-Key $r.days[1] 'vehicle' 'car'; $c.tempi.min[1][3] = 90; $c.tempi.min[3][1] = 90 }),
  @('tip from the owner', { Set-Key $g 'tip' 'Andate presto.' }),
  @('all the keys for flights and nights: no gap', { }, 2, 'not:flights and nights'),
  @('none of them known: one line in the notes', { $d.driving.dark = $null; $d.entry.border = $null; $d.leave_before = $null; $d.utc_h = $null; $b.open = $null; $g.open = $null; $r.days[1].keep = $null; $r.variants = $null
    foreach ($k in 'before_min', 'to_town', 'sleep', 'sources', 'checked_at') { foreach ($q in $d.airports) { $q.$k = $null } }; foreach ($q in $d.bases) { $q.sleep = $null } }, 2, "driving 'dark'; entry 'border'; 'before_min' of 1 of 1 airports used; 'sleep' of 2 of 2 bases; 'open' of 2 of 2 places"),
  @('rules without the part for flights', { Remove-Key $c.regole 'flights' }, 2),
  @('sleep: only what is required', { foreach ($k in 'avoid', 'parking', 'busy', 'search', 'll', 'only') { Remove-Key $n $k } }, 2),
  @('airport: only a place to sleep, with its own source', { foreach ($k in 'before_min', 'to_town', 'sources', 'checked_at') { Remove-Key $a $k } }, 2),
  @('people leave one date before', { $d.leave_before = @(1) }, 2),
  @('open: first and last minute', { $r.days[1].stops[0].at = '08:00'; $r.variants[1].days[2].stops[0].at = '14:00' }, 2),
  @('open: only one start', { $b.open = @('09:00', '09:00'); $r.variants[1].days[2].stops[0].at = '09:00' }, 2),
  @('open: any time', { $b.open = 'any'; $r.days[1].stops[0].at = '22:30' }, 2),
  @('variant: another arrival, the way home stays', { $r.variants = @($r.variants[1]); $r.variants[0].replace = @(1, 1); $r.variants[0].days = @($r.variants[0].days[0]); $r.variants[0].days[0].base = 'alfa'; $c.tempi.min[2][5] = 400 }, 2),
  @('variant: one day more, with a note', { $v.days = @($v.days[0], (ConvertFrom-Json '{ "title": "Beta", "art": "grotta", "base": "beta", "kind": "transfer", "stops": [] }'), $v.days[1]) }, 2, 'variant ritorno-da-b \| it replaces 2 days with 3'),
  @('prices: all there, no gap', { }, 2, 'not:cost per day'),
  @('prices: one number for the whole year, no busy months', { $p.high = @(); foreach ($k in 'car', 'car_big', 'car_4x4', 'bed') { $p.$k.eur = 60 } }, 2, 'not:cost per day'),
  @('prices: two equal numbers, and decimals', { $p.car.eur = @(40.5, 40.5); $p.food.eur = @(30, 35) }, 2),
  @('prices: the tolls can be 0', { $r.car_extra.eur = 0 }, 2, 'not:cost per day'),
  @('prices: only a part, one note says what is missing', { foreach ($k in 'fuel', 'bed', 'car_big') { Remove-Key $p $k }; $r.car_extra = $null }, 2, "route giro \| GAP: cost per day not calculated. Missing: 'car_big' \(only from 4 people\); 'fuel'; 'bed' of alfa; 'car_extra'"),
  @('prices: a 4x4 has its own', { $r.vehicle = '4x4'; $p.car_4x4 = $null }, 2, "Missing: 'car_4x4'\s"),
  @('prices: none, as before', { Remove-Key $d 'prices'; Remove-Key $d.bases[1] 'bed'; Remove-Key $r 'car_extra' }, 2, "Missing: 'prices'; 'car_extra'"),
  @('prices: by train the city transport is needed', { Set-Key $d 'prices' (ConvertFrom-Json $full).prices; $d.prices.local = $null }, 1, "Missing: 'local'\s"),
  @('prices: by train, all there', { Set-Key $d 'prices' (ConvertFrom-Json $full).prices }, 1, 'not:cost per day'),
  @('prices: a number written in the route is not used any more', { $r.budget_day_eur = 72 }, 2, "'budget_day_eur' is not shown any more"),
  @('prices: a number written in the route, until they are complete', { $r.budget_day_eur = 72; $r.car_extra = $null }, 2, 'the app shows budget_day_eur. Missing'),
  @('closed days: open one day a week, or not known', { $b.closed_days = @(1, 2, 3, 4, 5, 6); $g.closed_days = $null }, 2),
  @('booking: a day or a year before, a base too', { $b.book_days_before = 1; Set-Key $g 'book_days_before' 365; Set-Key $d.bases[1] 'book_days_before' 90 }, 2),
  @('booking: not known', { $b.book_days_before = $null; Set-Key $d.bases[1] 'book_days_before' $null; $d.bases[1].sleep = $null }, 2),
  @('booking: a train, a month before', { Set-Key $l 'book_days_before' 30 }),
  @('on sale: a place, a base, the first and the last number', { Set-Key $g 'book_opens_days' 1; Set-Key $d.bases[1] 'book_opens_days' 365 }, 2),
  @('on sale: one key known, the other not', { Set-Key $b 'book_opens_days' $null; Set-Key $g 'book_days_before' $null; Set-Key $g 'book_opens_days' 56 }, 2),
  @('on sale: a train, a month before', { Set-Key $l 'book_opens_days' 28 }),
  @('on sale: not known', { Set-Key $l 'book_opens_days' $null; $l.book_ahead = $false }),
  @('retired: a route that is not offered any more', { Set-Key $r 'retired' $true }, 2),
  @('holiday: one day, every year', { $h.from = '12-25'; $h.to = '12-25' }, 2),
  @('holiday: three months, not to be avoided', { $h.from = '2027-06-01'; $h.to = '2027-08-31'; $h.avoid = $false }, 2),
  @('holiday: 29 February of a year that has it, across New Year with the year', { $h.from = '2028-02-29'; $h.to = '2028-02-29'; $d.periods[1].from = '2027-12-29'; $d.periods[1].to = '2028-01-04' }, 2),
  @('holiday: the same one in another year', { $x = $h | Select-Object *; $x.from = '2028-06-10'; $x.to = '2028-06-12'; $d.periods += $x }, 2),
  @('holiday: one that is over is only a note', { $h.from = '2026-06-10'; $h.to = '2026-06-12' }, 2, 'period Festa del lago \| it is over \(2026-06-12\)'),
  @('holiday: before and bases', { Set-Key $h 'before' 'La spesa si fa oggi.'; Set-Key $h 'bases' @('beta') }, 2),
  @('closed dates: one day, a range across New Year, both with the year', { Set-Key $b 'closed_dates' @('12-25', '12-28/01-01', '2027-03-26', '2027-12-30/2028-01-02') }, 2),
  @('closed dates: one that is over is only a note', { Set-Key $b 'closed_dates' @('2026-03-26') }, 2, "closed_dates '2026-03-26' \| it is over \(2026-03-26\)"),
  @('train: no ride on Christmas Day, on Easter Sunday and on Sundays in winter', { Set-Key $l 'closed_dates' @('12-25', '2027-03-28'); Set-Key $l 'closed_days' @(7); Set-Key $l 'closed_days_months' @(1, 2) }, 1),
  @('closed dates: not known', { Set-Key $b 'closed_dates' $null }, 2),
  @('closed months: only in summer', { Set-Key $b 'closed_days_months' @(7, 8) }, 2),
  @('holiday: none known', { $d.periods = $null; $r.climate = $null }, 2),
  @('conditions: what somebody sees gives no note', { }, 2, 'not:nobody sees it now'),
  @('conditions: a month without routes is only a note', { $d.packing[3][3].months = @(1) }, 2, 'packing zanzare \| nobody sees it now: no route has one of its months and one of its blocks'),
  @('conditions: a draft is only a note', { Set-Key $e.missions[0] 'blocks' @('pr-bozza') }, 2, 'mission 1 \| nobody sees it now: no route has one of its blocks'),
  @('conditions: who drives, in a trip by train, is only a note', { $d.packing += , @('patente', 'Patente', 'x', (New-When @{ car = $true })) }, 1, 'packing patente \| nobody sees it now: no route has a hire car'),
  @('conditions: a place that is only in a variant', { $r.days[2].stops = @(); Set-Key $r.days[2] 'kind' 'transfer'; $d.packing[3][3].blocks = @('pr-grotta') }, 2, 'not:nobody sees it now'),
  @('conditions: bingo, many squares, the last one before the sixteenth', { $x = New-When @{ text = 'Neve'; blocks = @('pr-lago') }; $e.bingo = @($e.bingo[0..15]) + $x + $e.bingo[16] }, 2),
  @('booking: a place, without the days', { Remove-Key $b 'book_days_before'; Set-Key $g 'book_ahead' $false }, 2),
  @('booking: a train that need not be booked, not known', { Set-Key $l 'book_days_before' $null; $l.book_ahead = $false }),
  @('time zone: a name in three parts, or not known', { $d.bases[1].timezone = 'America/Argentina/Salta'; Set-Key $d.bases[0] 'timezone' $null }, 2),
  @('rides: both directions, read by the app', { $l.from = 'AAA'; Set-Key $l 'runs' @('05:30', '21:40'); Set-Key $l 'runs_back' @('05:00', '24:35') }, 1, 'not:nobody sees the first and last ride'),
  @('rides: only one direction is known, on a train that runs one way', { $l.both_ways = $false; $r.days[3].stops = @(); $r.airport = 'AAA'; $c.tempi.min[2][0] = 30; Set-Key $l 'runs' @('05:30', '21:40') }),
  @('rides: only the way back is known', { Set-Key $l 'runs' $null; Set-Key $l 'runs_back' @('05:00', '21:00'); Set-Key $r.days[3].stops[0] 'at' '21:00' }),
  @('rides: one a day, at the hour of the trip', { Set-Key $l 'runs' @('08:00', '08:00') }),
  @('rides: all day and all night, or until 26:59', { Set-Key $l 'runs' @('00:00', '23:59'); Set-Key $l 'runs_back' @('03:00', '26:59') }),
  @('rides: the trip leaves after midnight, before the last', { Set-Key $l 'runs_back' @('05:30', '24:35'); Set-Key $r.days[3].stops[0] 'at' '00:35' }),
  @('rides: not known', { Set-Key $l 'runs' $null; Set-Key $l 'runs_back' $null }, 1, 'not:nobody sees the first and last ride'),
  @('rides: away from the airports, or on a ship, is only a note', { Set-Key $l 'runs' @('05:30', '21:40') }, 1, 'link pr-treno \| nobody sees the first and last ride'),
  @('rides: a ship from the airport is only a note', { $l.from = 'AAA'; $l.by = 'boat'; Set-Key $l 'runs' @('05:30', '21:40') }, 1, 'link pr-treno \| nobody sees the first and last ride'),
  @('swappable: a stop that can change', { $r.photo = 'due'; Set-Key $c.foto.photos 'due' $c.foto.photos.uno; $g.photo = 'due'; $b.weather = $false; Set-Key $r.days[1] 'swappable' @('pr-lago'); $script:after = { Copy-Item "$dir/img/uno.jpg" "$dir/img/due.jpg" } }, 0, "not:'swappable'"),
  @('swappable: an empty list, nothing changes here', { Set-Key $r.days[1] 'swappable' @() }, 0, "not:'swappable'"),
  @('swappable: in a variant', { Set-Key $v.days[0] 'swappable' @('pr-grotta') }, 2, "variant ritorno-da-b day 3 \| 'swappable': the app never changes 'pr-grotta': 'optional' is true, it is the cover photo"),
  @('swappable: a stop that the app never changes is only a note', { Set-Key $r.days[1] 'swappable' @('pr-lago') }, 0, "day 2 \| 'swappable': the app never changes 'pr-lago': 'weather' is true, it is the cover photo"),
  @('swappable: a day with a train is only a note', { Set-Key $r.days[2] 'swappable' @('pr-grotta') }, 1, "day 3 \| 'swappable': the app never changes 'pr-grotta': there is a ride on that day"),
  @('without a car: yes, and no', { Set-Key $b 'car_free' $true; Set-Key $g 'car_free' $false }, 0, "not:'car_free'"),
  @('without a car: a 4x4 that picks people up', { Set-Key $g 'car_free' $true; Set-Key $g 'vehicle' '4x4'; Set-Key $g 'pickup' $true }),
  @('without a car: far from its base is only a note', { Set-Key $b 'car_free' $true; $c.tempi.min[1][3] = 41 }, 0, "pr-lago \| 'car_free' is true, but its base is 41 minutes away"),
  @('variant: the notes of the route are not said twice', { }, 2, 'not:variant'),
  @('variant: a note about its own days, also when the route has the same one', { $c.tempi.min[2][0] = 200; $c.tempi.min[2][5] = 200 }, 2, 'variant ritorno-da-b day 4 \| 3.3 h of driving without a stop')
)

if ($zones) { $tests += , @('time zone: a town that does not exist', { $d.bases[1].timezone = 'America/Cancunn' }, "base beta \| 'timezone' must be a name like", 2) }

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
  $c = New-Full; Write-Case $c; $x = Invoke-Valida '2027-12-02'
  if ($x.code -ne 0 -or $x.out -notmatch 'base alfa sleep \| STALE' -or $x.out -notmatch 'airport AAA \| STALE' -or $x.out -notmatch 'prices car \| STALE' -or $x.out -notmatch 'base beta bed \| STALE' -or $x.out -notmatch 'route giro car_extra \| STALE' -or $x.out -notmatch 'route giro climate \| STALE' -or $x.out -notmatch 'period Capodanno \| STALE') { $fail++; "FAIL  old checks of airports, places to sleep and prices are not flagged:`n$($x.out)" } else { 'ok    checks of airports, places to sleep and prices grow old too' }
  foreach ($t in $passes) {
    $c = Get-Case $(if ($t.Count -gt 2) { $t[2] } else { 1 }); . $names; $script:after = $null
    . $t[1]
    Write-Case $c; if ($script:after) { . $script:after }
    $x = Invoke-Valida
    $no = ($t.Count -gt 3) -and $t[3].StartsWith('not:')
    if ($x.code -ne 0) { $fail++; "FAIL  $($t[0]): refused:`n$($x.out)" }
    elseif (($t.Count -gt 3) -and (($x.out -match $t[3].Replace('not:', '')) -eq $no)) { $fail++; "FAIL  $($t[0]): the notes are wrong:`n$($x.out)" }
    else { "ok    accepted, $($t[0])" }
  }
  foreach ($t in $tests) {
    $c = Get-Case $(if ($t.Count -gt 3) { $t[3] } else { 0 }); . $names; $script:after = $null
    . $t[1]
    Write-Case $c; if ($script:after) { . $script:after }
    $x = Invoke-Valida
    if ($x.code -eq 0) { $fail++; "FAIL  $($t[0]): accepted" }
    elseif (($x.out -split "`nNOTES")[0] -notmatch $t[2]) { $fail++; "FAIL  $($t[0]): refused, but not for this reason:`n$($x.out)" }
    else { "ok    refused, $($t[0])" }
  }
} finally { Remove-Item -Recurse -Force -LiteralPath $tmp }
"`n$($tests.Count + $passes.Count + 6 - $fail) of $($tests.Count + $passes.Count + 6) tests passed"
if ($fail) { exit 1 }
exit 0
