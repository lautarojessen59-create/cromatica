"""Asset pipeline for CROMATICA.

- Copies the Kenney packs we actually use into assets/kenney
- Converts the OGG audio we use into M4A as well (iOS/Safari has no Vorbis)
- Prints a manifest of what got copied so CREDITS.md stays honest
"""
import os, shutil, subprocess, json, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, "packs")
A = os.path.join(ROOT, "assets")

MAP = [
    ("pixel-platformer/Tilemap/tilemap.png", "kenney/pixel-platformer/tiles.png"),
    ("pixel-platformer/Tilemap/tilemap-characters.png", "kenney/pixel-platformer/chars.png"),
    ("pixel-platformer/Tilemap/tilemap-backgrounds.png", "kenney/pixel-platformer/bg.png"),
    ("pixel-platformer/License.txt", "kenney/pixel-platformer/License.txt"),
    ("1-bit-platformer-pack/Tilemap/monochrome_tilemap_transparent.png", "kenney/1bit/tiles.png"),
    ("1-bit-platformer-pack/License.txt", "kenney/1bit/License.txt"),
    ("pixel-ui-pack/Spritesheet/UIpackSheet_transparent.png", "kenney/pixel-ui/ui.png"),
    ("pixel-ui-pack/License.txt", "kenney/pixel-ui/License.txt"),
    ("input-prompts-pixel/Tilemap/tilemap.png", "kenney/input-prompts/tiles.png"),
    ("input-prompts-pixel/License.txt", "kenney/input-prompts/License.txt"),
    ("kenney-fonts/Fonts/Kenney Mini Square.ttf", "fonts/KenneyMiniSquare.ttf"),
    ("kenney-fonts/Fonts/Kenney Pixel Square.ttf", "fonts/KenneyPixelSquare.ttf"),
    ("kenney-fonts/Fonts/Kenney Mini.ttf", "fonts/KenneyMini.ttf"),
    ("kenney-fonts/License.txt", "kenney/fonts-License.txt"),
    ("digital-audio/License.txt", "kenney/digital-audio-License.txt"),
    ("interface-sounds/License.txt", "kenney/interface-sounds-License.txt"),
    ("music-jingles/License.txt", "kenney/music-jingles-License.txt"),
]

# Kenney Digital Audio (CC0)
SFX_DIGITAL = {
    "jump": "phaseJump1.ogg",
    "jump2": "phaseJump4.ogg",
    "dash": "phaserUp3.ogg",
    "attack": "phaserDown2.ogg",
    "coin": "pepSound1.ogg",
    "coin2": "pepSound2.ogg",
    "hurt": "lowDown.ogg",
    "hit": "zapTwoTone.ogg",
    "stomp": "lowRandom.ogg",
    "checkpoint": "powerUp10.ogg",
    "shard": "powerUp1.ogg",
    "explode": "spaceTrash3.ogg",
    "shoot": "laser1.ogg",
    "shoot2": "laser4.ogg",
    "die": "zapThreeToneDown.ogg",
    "break": "spaceTrash1.ogg",
    "switch": "twoTone1.ogg",
    "splash": "lowThreeTone.ogg",
    "bossHit": "phaserDown3.ogg",
}

SFX_IFACE = {
    "uiMove": "click_003.ogg",
    "uiSelect": "select_002.ogg",
    "uiBack": "back_002.ogg",
    "uiError": "error_004.ogg",
    "uiOpen": "open_001.ogg",
    "uiClose": "close_001.ogg",
    "pause": "maximize_002.ogg",
    "unpause": "minimize_002.ogg",
    "frame": "scroll_002.ogg",
    "glass": "glass_002.ogg",
    "glitch": "glitch_002.ogg",
    "tick": "tick_001.ogg",
    "toggle": "toggle_002.ogg",
    "pluck": "pluck_001.ogg",
}

# 8-bit jingles (CC0) - roles we need
JINGLES = {
    "jingleVictory": "8-Bit jingles/jingles_NES15.ogg",
    "jingleWorld": "8-Bit jingles/jingles_NES05.ogg",
    "jingleGameOver": "8-Bit jingles/jingles_NES03.ogg",
    "jingleBoss": "8-Bit jingles/jingles_NES13.ogg",
    "jingleShard": "8-Bit jingles/jingles_NES08.ogg",
    "jingleUnlock": "8-Bit jingles/jingles_NES01.ogg",
}

AUDIO_EXT = ".ogg"


def copy_files():
    got = []
    for src, dst in MAP:
        s = os.path.join(P, src)
        d = os.path.join(A, dst)
        os.makedirs(os.path.dirname(d), exist_ok=True)
        if not os.path.exists(s):
            print("MISSING", s)
            continue
        shutil.copy2(s, d)
        got.append((dst, os.path.getsize(d)))
    return got


def conv(src, out_base):
    """Convert ogg -> m4a (aac 96k mono). Returns bytes written."""
    os.makedirs(os.path.dirname(out_base), exist_ok=True)
    shutil.copy2(src, out_base + ".ogg")
    r = subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", src, "-ac", "1", "-ar", "44100",
        "-c:a", "aac", "-b:a", "80k", out_base + ".m4a",
    ], capture_output=True, text=True)
    if r.returncode != 0:
        print("FFMPEG FAIL", src, r.stderr[:200])
        return 0
    return os.path.getsize(out_base + ".m4a")


def do_audio():
    out = {}
    for k, f in SFX_DIGITAL.items():
        src = os.path.join(P, "digital-audio", "Audio", f)
        out[k] = conv(src, os.path.join(A, "audio", "sfx", k))
    for k, f in SFX_IFACE.items():
        src = os.path.join(P, "interface-sounds", "Audio", f)
        out[k] = conv(src, os.path.join(A, "audio", "sfx", k))
    for k, f in JINGLES.items():
        src = os.path.join(P, "music-jingles", "Audio", f)
        out[k] = conv(src, os.path.join(A, "audio", "music", k))
    return out


if __name__ == "__main__":
    files = copy_files()
    # remove the bogus entry
    SFX_DIGITAL.pop("bossHit", None)
    audio = do_audio()
    total = sum(n for _, n in files)
    print(f"copied {len(files)} files ({total/1024:.0f} KiB)")
    print(f"audio: {len(audio)} clips, {sum(audio.values())/1024:.0f} KiB (m4a)")
    for k, v in sorted(audio.items()):
        print(f"  {k:14s} {v/1024:6.1f} KiB")
