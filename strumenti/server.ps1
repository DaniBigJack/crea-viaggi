# Local test server (this computer only). Usage: powershell -File strumenti/server.ps1 -Port 8123
param([int]$Port = 8123)
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$mime = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json'; '.webmanifest'='application/manifest+json'; '.png'='image/png'; '.jpg'='image/jpeg'; '.webp'='image/webp'; '.svg'='image/svg+xml'; '.woff2'='font/woff2'; '.m4a'='audio/mp4'; '.webm'='audio/webm' }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
$l.Start()
Write-Host "http://localhost:$Port/"
while ($l.IsListening) {
  $c = $l.GetContext(); $res = $c.Response
  try {
    $rel = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq '' -or $rel.EndsWith('/')) { $rel += 'index.html' }
    $p = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if ($p.StartsWith($root + '\') -and (Test-Path -LiteralPath $p -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($p); $t = $mime[[IO.Path]::GetExtension($p).ToLower()]
      $res.ContentType = $(if ($t) { $t } else { 'application/octet-stream' })
      $res.Headers['Cache-Control'] = 'no-store'
    } else { $res.StatusCode = 404; $b = [Text.Encoding]::UTF8.GetBytes('404'); Write-Host "404 $rel" }
    $res.ContentLength64 = $b.Length
    if ($c.Request.HttpMethod -ne 'HEAD') { $res.OutputStream.Write($b, 0, $b.Length) }
  } catch { Write-Host "error $($_.Exception.Message)" } finally { try { $res.Close() } catch {} }
}
