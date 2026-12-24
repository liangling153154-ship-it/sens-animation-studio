# .venv\Scripts\python scripts\giong-thu.py  -> giong/thu/: giọng thử 3 câu (edge-tts, vi-VN-NamMinhNeural)
import asyncio
import sys
from pathlib import Path

import edge_tts

sys.stdout.reconfigure(encoding="utf-8")
GIONG, TOC_DO = "vi-VN-NamMinhNeural", "+8%"
RA = Path(__file__).resolve().parent.parent / "giong" / "thu"
CAU = {
    "1-mo-dau": "Đi núi Mắt Thần mà không về được? Đừng như anh Nam.",
    "2-xe-nga": "Xe đổ, gãy luôn ổ khóa.",
    # hai cách viết để so phát âm tên homestay; chữ trên màn hình không đổi
    "3-ket-A-viet-nguyen": "Đi vui, về an toàn. Cần chỗ nghỉ, gọi Sen's Homestay.",
    "3-ket-B-viet-phien-am": "Đi vui, về an toàn. Cần chỗ nghỉ, gọi Sen hôm xtây.",
}


async def main():
    RA.mkdir(parents=True, exist_ok=True)
    for ten, loi in CAU.items():
        moc, tieng = [], b""
        async for m in edge_tts.Communicate(loi, GIONG, rate=TOC_DO, boundary="WordBoundary").stream():
            if m["type"] == "audio":
                tieng += m["data"]
            else:
                moc.append(f"{m['text']}@{m['offset'] / 1e7:.2f}+{m['duration'] / 1e7:.2f}")
        (RA / f"{ten}.mp3").write_bytes(tieng)
        print(ten, len(tieng), " ".join(moc))


asyncio.run(main())
