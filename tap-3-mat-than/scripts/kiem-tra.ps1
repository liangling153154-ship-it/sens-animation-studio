# Chụp mọi góc, soát số liệu, ghép ảnh tổng hợp
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
node scripts/chup.mjs --audit
if ($LASTEXITCODE) { exit 1 }
function Join-Sheet($names, $out) {
  $in = $names | ForEach-Object { '-i'; "anh-kiem-tra/$_.jpg" }
  $sc = (0..2 | ForEach-Object { "[$_]scale=600:-2[s$_]" }) -join ';'
  ffmpeg -v error -y @in -filter_complex "$sc;[s0][s1][s2]hstack=3" -frames:v 1 "anh-kiem-tra/$out"
}
Join-Sheet @('CAM_DAU_DOC','CAM_THEO_XE','CAM_GIUA_DOC') 'tong-hop-1.jpg'
Join-Sheet @('CAM_NGUOC_DOC','CAM_TREN_CAO','CAM_MAT_THAN') 'tong-hop-2.jpg'
Join-Sheet @('KIEM_TOAN_CANH','KIEM_BAI_XE','KIEM_CHECKIN_LEU') 'tong-hop-3.jpg'
