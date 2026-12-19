# 图标资源

PowerPoint 加载项清单 `manifest.xml` 引用以下图标，首次侧载前放入本目录：

- `icon-16.png`
- `icon-32.png`
- `icon-80.png`

可先用纯色方块占位（建议 PNG 透明底）。Windows PowerShell 生成 80x80 占位图：

```powershell
Add-Type -AssemblyName System.Drawing
$bmp = New-Object System.Drawing.Bitmap 80,80
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(37,99,235))
$bmp.Save("$PWD\icon-80.png", [System.Drawing.Imaging.ImageFormat]::Png)
```
