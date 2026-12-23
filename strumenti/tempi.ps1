# Writes catalogo/<id>/tempi.json: driving minutes and km between airports, hubs, bases and ready blocks.
# Usage: powershell -ExecutionPolicy Bypass -File strumenti/tempi.ps1 -Id croazia
# Sends only the public coordinates of the places to the public OSRM server. Plain ASCII file (PowerShell 5.1).
param([Parameter(Mandatory = $true)][string]$Id)
$ErrorActionPreference = 'Stop'
$dir = Join-Path (Resolve-Path (Join-Path $PSScriptRoot '..')).Path "catalogo/$Id"
$utf8 = New-Object Text.UTF8Encoding($false)
$inv = [Globalization.CultureInfo]::InvariantCulture
function Read-Json($f) { ConvertFrom-Json ([IO.File]::ReadAllText((Join-Path $dir $f), $utf8)) }
$d = Read-Json 'destinazione.json'; $b = Read-Json 'blocchi.json'
$points = @(); $xy = @()
foreach ($p in @($d.airports | ForEach-Object { @{ id = $_.code; ll = $_.ll } }) + @($d.hubs | Where-Object { $_ } | ForEach-Object { @{ id = $_.id; ll = $_.ll } }) + @($d.bases | ForEach-Object { @{ id = $_.id; ll = $_.ll } }) + @($b.blocks | ForEach-Object { @{ id = $_.id; ll = $_.ll } })) {
  $points += $p.id
  $xy += ([double]$p.ll[1]).ToString($inv) + ',' + ([double]$p.ll[0]).ToString($inv)
}
if ($points.Count -gt 100) { throw "$($points.Count) points: the public server takes at most 100 at a time" }
$url = "https://router.project-osrm.org/table/v1/driving/$($xy -join ';')?annotations=duration,distance"
$tmp = [IO.Path]::GetTempFileName()
$curl = "$env:SystemRoot\System32\curl.exe"; if (-not (Test-Path -LiteralPath $curl)) { $curl = 'curl' }   # outside Windows
& $curl -sS --max-time 60 -A "catalogue-times/1.0" -o $tmp $url   # Invoke-RestMethod cannot open this server on PowerShell 5.1
if ($LASTEXITCODE -ne 0) { throw "no answer from the OSRM server" }
$r = ConvertFrom-Json ([IO.File]::ReadAllText($tmp, $utf8)); [IO.File]::Delete($tmp)
if ($r.code -ne 'Ok') { throw "OSRM answered $($r.code)" }
function Format-Table2($rows, $div) {
  (@($rows | ForEach-Object { '    [' + ((@($_) | ForEach-Object { if ($null -eq $_) { 'null' } else { [string][int][math]::Round($_ / $div) } }) -join ', ') + ']' }) -join ",`n")
}
$names = ($points | ForEach-Object { '"' + $_ + '"' }) -join ', '
$json = "{`n  ""format"": 2,`n  ""sources"": [""https://project-osrm.org/"", ""https://www.openstreetmap.org/copyright""],`n  ""checked_at"": ""$((Get-Date).ToString('yyyy-MM-dd'))"",`n  ""points"": [$names],`n  ""min"": [`n$(Format-Table2 $r.durations 60)`n  ],`n  ""km"": [`n$(Format-Table2 $r.distances 1000)`n  ]`n}`n"
[IO.File]::WriteAllText((Join-Path $dir 'tempi.json'), $json, $utf8)
"${Id}: $($points.Count) points"
# places far from a road: the driving time stops at the nearest road
for ($i = 0; $i -lt $points.Count; $i++) { $m = $r.destinations[$i].distance; if ($m -gt 1000) { "  $($points[$i]) is $([math]::Round($m / 1000, 1)) km from the nearest road the server knows" } }
