"""Download the four open Blender films (CC BY) and transcode them to HLS.

    docker compose run --rm backend python -m scripts.fetch_blender_movies
    docker compose exec backend python -m scripts.register_videos

About 2.8 GB to download and 20-40 minutes of transcoding. Files that are already in
media/source are not downloaded again, and films that already have a stream in
media/hls are skipped, so the command can be re-run after an interruption.
"""

import shutil
import subprocess
import sys
import urllib.request
import zipfile
from pathlib import Path

from app.core.config import Settings

BASE_URL = "https://download.blender.org"

# HLS folder (as in register_videos.py) -> path on download.blender.org, video file name
FILMS = {
    "big-buck-bunny": (
        "peach/bigbuckbunny_movies/big_buck_bunny_1080p_h264.mov.zip",
        "big_buck_bunny_1080p_h264.mov",
    ),
    "sintel": ("durian/movies/Sintel.2010.1080p.mkv", "Sintel.2010.1080p.mkv"),
    "tears-of-steel": ("demo/movies/ToS/tears_of_steel_1080p.mov.zip", "tears_of_steel_1080p.mov"),
    "elephants-dream": (
        "ED/elephantsdream-1024-h264-st-aac.mov",
        "elephantsdream-1024-h264-st-aac.mov",
    ),
}

TRANSCODE = Path(__file__).with_name("transcode.sh")
MAKE_AD = Path(__file__).with_name("make_ad.sh")


def download(url: str, target: Path) -> None:
    partial = target.with_suffix(target.suffix + ".part")
    print(f"  downloading {url}")
    with urllib.request.urlopen(url) as response, partial.open("wb") as out:
        total = int(response.headers.get("Content-Length", 0))
        done = 0
        while chunk := response.read(1 << 20):
            out.write(chunk)
            done += len(chunk)
            if total:
                print(f"\r  {done * 100 // total:3d}% of {total >> 20} MB", end="", flush=True)
    print()
    partial.rename(target)


def source_file(source_dir: Path, remote_path: str, video_name: str) -> Path:
    video = source_dir / video_name
    if video.exists():
        return video
    if remote_path.endswith(".zip"):
        archive = source_dir / Path(remote_path).name
        if not archive.exists():
            download(f"{BASE_URL}/{remote_path}", archive)
        print(f"  unpacking {archive.name}")
        with zipfile.ZipFile(archive) as zf:
            member = next(n for n in zf.namelist() if n.endswith(video_name))
            with zf.open(member) as src, video.open("wb") as dst:
                shutil.copyfileobj(src, dst)
        archive.unlink()
    else:
        download(f"{BASE_URL}/{remote_path}", video)
    return video


def main() -> int:
    media = Settings.instance().media_root
    source_dir, hls_root = media / "source", media / "hls"
    source_dir.mkdir(parents=True, exist_ok=True)

    for folder, (remote_path, video_name) in FILMS.items():
        if (hls_root / folder / "master.m3u8").exists():
            print(f"skip {folder}: a stream is already there")
            continue
        print(f"{folder}:")
        video = source_file(source_dir, remote_path, video_name)
        subprocess.run(["bash", str(TRANSCODE), str(video), str(hls_root / folder)], check=True)

    if not (hls_root / "ads" / "demo" / "master.m3u8").exists():
        subprocess.run(["bash", str(MAKE_AD), str(hls_root / "ads" / "demo")], check=True)

    print("Done. Now attach the streams: docker compose exec backend python -m scripts.register_videos")
    return 0


if __name__ == "__main__":
    sys.exit(main())
