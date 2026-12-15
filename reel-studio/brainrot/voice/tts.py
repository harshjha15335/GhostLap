"""Generate narration with edge-tts and save word timestamps.

Usage: python tts.py --voice en-US-BrianNeural --rate +20% --text-file lines.txt --out out/name
Writes out/name.mp3 and out/name.words.json ([{word, start, end}] in seconds).
"""
import argparse
import asyncio
import json
import ssl

import edge_tts
import edge_tts.communicate


async def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True)
    ap.add_argument("--rate", default="+0%")
    ap.add_argument("--pitch", default="+0Hz")
    ap.add_argument("--text-file", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--cafile", help="extra CA bundle to trust (e.g. a TLS-intercepting proxy's CA)")
    a = ap.parse_args()
    if a.cafile:
        # communicate.py reads its module-level SSL_CTX at call time
        edge_tts.communicate.SSL_CTX = ssl.create_default_context(cafile=a.cafile)
    text = open(a.text_file, encoding="utf-8").read().strip()
    com = edge_tts.Communicate(text, a.voice, rate=a.rate, pitch=a.pitch, boundary="WordBoundary")
    words = []
    with open(a.out + ".mp3", "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 1e7
                words.append({"word": chunk["text"], "start": round(s, 3), "end": round(s + chunk["duration"] / 1e7, 3)})
    json.dump({"voice": a.voice, "rate": a.rate, "pitch": a.pitch, "words": words}, open(a.out + ".words.json", "w"), indent=1)
    print(a.out, len(words), "words, ends", words[-1]["end"] if words else None)


asyncio.run(main())
