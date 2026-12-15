# cd 
$root = (Get-Location).Path
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:8765/")
$listener.Start()

Write-Output "已启动：http://127.0.0.1:8765/"

while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))

    if ([string]::IsNullOrWhiteSpace($rel)) {
        $rel = "index.html"
    }

    $dest = [IO.Path]::GetFullPath((Join-Path $root $rel))

    if (-not $dest.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -or -not [IO.File]::Exists($dest)) {
        $ctx.Response.StatusCode = 404
        $ctx.Response.Close()
        continue
    }

    $ext = [IO.Path]::GetExtension($dest).ToLowerInvariant()

    $mime = switch ($ext) {
        ".html" { "text/html; charset=utf-8" }
        ".js"   { "text/javascript; charset=utf-8" }
        ".css"  { "text/css; charset=utf-8" }
        ".svg"  { "image/svg+xml" }
        ".json" { "application/json; charset=utf-8" }
        default { "application/octet-stream" }
    }

    $ctx.Response.ContentType = $mime
    $bytes = [IO.File]::ReadAllBytes($dest)
    $ctx.Response.ContentLength64 = $bytes.Length
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $ctx.Response.Close()
}