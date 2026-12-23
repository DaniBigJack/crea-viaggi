# Writes sw.js: file list + version. Run it after every change, before publishing.
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$utf8 = New-Object Text.UTF8Encoding($false)
$skipDir = '^(strumenti|documenti|\.[^/]+)/'
$skip = @('sw.js', 'CLAUDE.md', 'README.md')
$onUse = '^(catalogo/[^/]+/img/|catalogo/[^/]+/(bozze|extra|libro|tempi)\.json$|catalogo/(?!albania-sud/)[^/]+/.+\.js$|vendor/|audio/)'   # heavy files and data the questions do not need: not saved at install

# the catalogue is checked first: nothing is written if an entry is refused
& (Get-Process -Id $PID).Path -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot/valida.ps1" -Brief
if ($LASTEXITCODE -ne 0) { "sw.js NOT written: fix the catalogue first (strumenti/valida.ps1)"; exit 1 }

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
