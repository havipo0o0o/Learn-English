"""Tach audio-p1..3.json ({ten: mp3 base64}) cua app cu thanh tung file docs/audio/<ten>.mp3.
Chay: python tools/extract_audio.py <thu muc chua audio-p*.json>
"""
import base64
import json
import pathlib
import sys

SKIP = {"achievement-1", "background-1", "business-trip-1", "collaborate-1", "compared-to-2", "experience-2", "fast-learner-1", "motivated-1", "remote-1", "status-1"}  # cau vi du da duoc thay trong ban web

src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "vocab-app")
out = pathlib.Path(__file__).resolve().parent.parent / "docs" / "audio"
out.mkdir(parents=True, exist_ok=True)
n = 0
for pack in sorted(src.glob("audio-p*.json")):
    for key, b64 in json.loads(pack.read_text(encoding="utf-8")).items():
        if key in SKIP:
            continue
        (out / f"{key}.mp3").write_bytes(base64.b64decode(b64))
        n += 1
print("files:", n)
