# Gera os favicons a partir de favicon.png (raiz do site).
#
# O arquivo de origem e dourado sobre fundo TRANSPARENTE. O fundo preto do
# icone e desenhado aqui, e precisa ser um DISCO — nao um quadrado. Preencher
# a tela inteira com preto opaco deixa um quadrado preto em volta da logo na
# aba do navegador e no resultado do Google.
#
# O apple-touch-icon e a excecao: o iOS preenche transparencia com preto e ja
# aplica a propria mascara arredondada, entao ali o fundo opaco esta correto.
#
#   powershell -ExecutionPolicy Bypass -File scripts/gerar-favicons.ps1

Add-Type -AssemblyName System.Drawing

$dir = Split-Path -Parent $PSScriptRoot
$out = Join-Path $dir "assets"
$ink = [System.Drawing.Color]::FromArgb(255, 11, 11, 11)   # mesmo tom do theme-color

# Raio externo do anel dourado, medido no proprio arquivo de origem:
# 526 de 540 = 0,974 do meio-lado. O disco preto termina exatamente ali, de
# modo que o anel vira a borda do icone.
$proporcaoDoDisco = 0.974

function Reduzir($origem, $alvo) {
  # Reducao progressiva pela metade: um unico salto de 1080 para 16 perde os
  # tracos finos da logo.
  $atual = $origem; $proprio = $false
  while (($atual.Width / 2) -gt $alvo) {
    $l = [int]($atual.Width / 2)
    $tmp = New-Object System.Drawing.Bitmap $l, $l
    $g = [System.Drawing.Graphics]::FromImage($tmp)
    $g.CompositingMode = 'SourceCopy'; $g.InterpolationMode = 'HighQualityBicubic'
    $g.PixelOffsetMode = 'HighQuality'; $g.SmoothingMode = 'HighQuality'
    $g.DrawImage($atual, (New-Object System.Drawing.Rectangle 0, 0, $l, $l))
    $g.Dispose()
    if ($proprio) { $atual.Dispose() }
    $atual = $tmp; $proprio = $true
  }
  $res = New-Object System.Drawing.Bitmap $alvo, $alvo
  $g = [System.Drawing.Graphics]::FromImage($res)
  $g.CompositingMode = 'SourceCopy'; $g.InterpolationMode = 'HighQualityBicubic'
  $g.PixelOffsetMode = 'HighQuality'; $g.SmoothingMode = 'HighQuality'
  $g.DrawImage($atual, (New-Object System.Drawing.Rectangle 0, 0, $alvo, $alvo))
  $g.Dispose()
  if ($proprio) { $atual.Dispose() }
  return $res
}

$origem = [System.Drawing.Image]::FromFile((Join-Path $dir "favicon.png"))
$n = $origem.Width; $centro = $n / 2.0; $raio = $centro * $proporcaoDoDisco

$mestre = New-Object System.Drawing.Bitmap $n, $n
$g = [System.Drawing.Graphics]::FromImage($mestre)
$g.SmoothingMode = 'AntiAlias'
$pincel = New-Object System.Drawing.SolidBrush $ink
$g.FillEllipse($pincel, [float]($centro - $raio), [float]($centro - $raio), [float](2 * $raio), [float](2 * $raio))
$pincel.Dispose()
$g.CompositingQuality = 'HighQuality'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
$g.DrawImage($origem, (New-Object System.Drawing.Rectangle 0, 0, $n, $n))
$g.Dispose()

foreach ($s in @(16, 32, 48, 192, 512)) {
  $b = Reduzir $mestre $s
  $b.Save((Join-Path $out ("favicon-{0}.png" -f $s)), [System.Drawing.Imaging.ImageFormat]::Png)
  "favicon-{0}.png  disco preto, canto alfa={1}" -f $s, $b.GetPixel(0, 0).A
  $b.Dispose()
}

# apple-touch-icon: fundo opaco de ponta a ponta, pelo motivo do cabecalho.
$ios = New-Object System.Drawing.Bitmap 180, 180
$g = [System.Drawing.Graphics]::FromImage($ios)
$g.Clear($ink)
$g.CompositingQuality = 'HighQuality'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
$g.DrawImage($origem, (New-Object System.Drawing.Rectangle 0, 0, 180, 180))
$g.Dispose()
$ios.Save((Join-Path $out "apple-touch-icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)
"apple-touch-icon.png  fundo opaco (iOS)"
$ios.Dispose(); $mestre.Dispose(); $origem.Dispose()
