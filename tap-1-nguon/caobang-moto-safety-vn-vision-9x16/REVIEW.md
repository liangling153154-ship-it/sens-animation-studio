# QA Review — Mẹo Đi Xe Máy Cao Bằng (VN · Honda Vision 110 · Sen's Homestay)

- **Project:** `caobang-moto-safety-vn-vision-9x16/` (`vn-vision-v1-locked`, native vertical `1080×1920 @ 30fps`, `126.50s`)
- **Brand:** `Sen's Homestay` (strictly single-brand; 3-story townhouse facade modeled from real photo, zero phone number on 3D balcony sign, contact strictly in sky text: `Zalo / Gọi: 082 294 6888`)
- **Vehicle & Rider:** Pearl White Honda Vision 110 (`assets/honda-vision.js`, Smart Key rotary knob `I`/`O`/`SEAT`, flat footboard, front perforated disc brake, dual handlebar brake levers, zero foot/gear pedals) + Vietnamese traveler Anh Nam (`assets/nam-rider.js`)
- **Voiceover:** Owner-supplied **Vivibe** Vietnamese voiceover (`vivibe-raw.wav`, 25/25 spliced & verified clips at 1.0x speed, `minPostVoHold = +0.402s`)
- **Isolation:** V2, V3, and V4 projects and exported folders completely untouched.

## Exported Deliverables (`exported-videos/Moto-Safety-VN-Vision/`)

| File | Video Specs | Size | Audio (measured via `hyperframes audio --json`, not heard) | Status |
| :--- | :--- | :--- | :--- | :--- |
| `Meo-Di-Xe-May-Cao-Bang_VN_Vision_Sens_9x16_1080p.mp4` | `1080×1920 @ 30fps`, `126.500s` (`3795` frames), `H.264 High@L4.0` `yuv420p` CRF 19 (`5491.6 kb/s`), `+faststart` (`moov` @ byte `36`) | `89,823,669` B (`85.66 MiB`) | `AAC-LC 48 kHz` stereo (`181.9 kb/s`), **`-14.7 LUFS`**, **`-2.4 dBTP`**, **`0` clips**, `warnings: []`, `onset 0.098s`, `tailEnd 126.358s` | PASS |
| `Meo-Di-Xe-May-Cao-Bang_VN_Vision_Sens_9x16_lite.mp4` | `720×1280 @ 30fps`, `126.500s` (`3795` frames), `H.264 High@L4.0` `yuv420p` CRF 26 `-preset slow` (`1011.0 kb/s`), `+faststart` (`moov` @ byte `36`) | `18,041,975` B (`17.21 MiB` / `18.04 MB`, **strictly `< 20 MB`**) | `AAC-LC 48 kHz` stereo (`121.2 kb/s`), **`-14.8 LUFS`**, **`-2.1 dBTP`**, **`0` clips**, `warnings: []`, `onset 0.098s`, `tailEnd 126.358s` | PASS |
| `Meo-Di-Xe-May-Cao-Bang_VN_Vision_Sens_9x16.srt` | `25` synced Vivibe VN cues | verified on disk | — | PASS |
| `storyboard.md` | Locked `126.50s` Vivibe-synced storyboard | verified on disk | — | PASS |
| `MUSIC_LICENSE.md` | `Fretless` (Kevin MacLeod, CC BY 4.0) + Tày Đàn Tính credits | verified on disk | — | PASS |
| `preview-vn/` | 4-angle Vision sheet + individual angles, day & lit toned-down Sen's Homestay, 3 Phase 1 drafts | verified on disk | — | PASS |

## Final QA Checklist

1. **HyperFrames Check (`hyperframes check --json`):** **PASS** (`ok: true`, `lint: 0/0`, `runtime: 0 errors`, `layout: 0/0`, `contrast: 13/13`, `craft: 0/0` across `599` samples, `audio: 0/0`).
2. **Vivibe Voiceover & Mix:** **PASS** — 25/25 Vivibe clips verified verbatim (zero stray breath glitches, `minPostVoHold >= +0.402s`), master mix `-14.7 LUFS` (`1080p`) / `-14.8 LUFS` (`lite`), `0` clips, `warnings: []`, crisp Tày Đàn Tính closing button (`126.358s`).
3. **3-Story Sen's Homestay Glare Fix (`#154`):** **PASS** — Visually verified in decoded `1080p` & `lite` frames for BOTH Tip 8 daytime arrival (`t=99.00s`) and End Card dusk lit pullback (`t=125.60s`): warm travertine courtyard tiles, cozy warm-plaster Floor 1 interior with crisp stairs/nón lá/clock/reception, rich ochre-gold facade, soft glowing `Sen's HOMESTAY` sign with ZERO white blowout!
4. **Honda Vision 110 + Smart Key + Dual-Brake Downhill:** **PASS** — Tip 1 Smart Key knob clearly rotates `I` → `O` (`Smart Key: xoay núm về OFF`, zero mechanical key); Tip 2 steep downhill circular timer ring → fiery front-left perforated disc + moderate smoke never blocking Anh Nam's face → unobstructed slow descent (`T2-C` & `T2-E`) → BOTH hands pumping left & right levers (`Không tắt máy thả dốc`).
5. **Tip 4 Wide Dog Glance & Tip 9 Left Pass:** **PASS** — `T4-F` (`t=54.25s`) frames BOTH spotted dog and entire Anh Nam + Pearl White Vision 100% uncropped inside 9:16; `T9-B2` (`t=107.85s`) displays blazing amber left blinker halo on bold straight dashed centerline.
6. **End Card (`119.25–126.50s`):** **PASS** — All 3 lit stories + courtyard + waving Anh Nam (sneakers flush) cleanly below sky text `ĐI VUI, VỀ AN TOÀN` / `Sen's Homestay` / `Zalo / Gọi: 082 294 6888`, zero code box / zero legacy brand text.
7. **Post-Render Decoded Frame Audit:** **PASS** — Inspected 6 decoded `1080×1920` PNGs from `1080p` MP4 and 4 decoded `720×1280` PNGs from `lite` MP4: razor sharp, zero banding, zero corruption.
