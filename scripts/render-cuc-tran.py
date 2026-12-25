"""Render bundled clips on a development machine (Python 3.13, donglaotts==1.0.4, ffmpeg).

Build https://github.com/DongLaoAI/donglao-tts at 8c022f9:
  cmake -S cpp -B cpp/build-native -DCMAKE_BUILD_TYPE=Release
  cmake --build cpp/build-native --target dtts_c -j4
Download student-q8_0.gguf and phonemes.json from
https://huggingface.co/DongLao/DongLao-TTS-v1-q8_0-gguf
Run: python scripts/render-cuc-tran.py /path/to/donglao-tts/cpp /path/to/model
"""

import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from donglaotts.voices import load_builtin


def main(cpp: Path, model: Path):
    sys.path.insert(0, str(cpp / "tools"))
    from dtts_py import CppTTS

    root = Path(__file__).resolve().parents[1]
    manifest = (root / "src/constants/cuc-tran.ts").read_text(encoding="utf-8")
    clips = re.findall(r"'([^']+)', require\('\.\./\.\./assets/cuc-tran/([\w-]+\.mp3)'\)", manifest)
    if not clips or len(clips) != manifest.count("require("):
        raise ValueError("Check the clip entries in src/constants/cuc-tran.ts")

    lib = "libdtts_c.dylib" if sys.platform == "darwin" else "libdtts_c.so"
    tts = CppTTS(model / "student-q8_0.gguf", lib=cpp / "build-native" / lib,
                 vocab=model / "phonemes.json")
    voice = load_builtin("cuc-tran")
    for text, filename in clips:
        wav, _ = tts.synthesize(text, voice, seed=0)
        if not wav.size or not np.isfinite(wav).all() or not wav.any():
            raise ValueError(f"Invalid audio for {filename}")
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(tts.sample_rate),
            "-i", "pipe:0", "-af", "loudnorm=I=-18:TP=-2:LRA=7", "-ar", "24000",
            "-b:a", "64k", root / "assets/cuc-tran" / filename,
        ], input=wav.tobytes(), check=True)


if __name__ == "__main__":
    main(*map(Path, sys.argv[1:]))
