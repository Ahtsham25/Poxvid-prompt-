import os
import sys
from PIL import Image


def main():
    if len(sys.argv) < 3:
        print("Usage: generate-android-icons.py <icon_src> <res_dir>")
        sys.exit(1)

    src = sys.argv[1]
    res_dir = sys.argv[2]

    if not os.path.exists(src):
        print(f"Icon source not found: {src}")
        sys.exit(0)

    img = Image.open(src).convert("RGBA")
    resample = getattr(Image, "Resampling", Image).LANCZOS

    sizes = [
        ("mipmap-mdpi", 48),
        ("mipmap-hdpi", 72),
        ("mipmap-xhdpi", 96),
        ("mipmap-xxhdpi", 144),
        ("mipmap-xxxhdpi", 192),
    ]

    for folder, sz in sizes:
        out_dir = os.path.join(res_dir, folder)
        os.makedirs(out_dir, exist_ok=True)
        resized = img.resize((sz, sz), resample)
        resized.save(os.path.join(out_dir, "ic_launcher.png"), "PNG")
        resized.save(os.path.join(out_dir, "ic_launcher_round.png"), "PNG")
        fg = img.resize((int(sz * 1.5), int(sz * 1.5)), resample)
        fg.save(os.path.join(out_dir, "ic_launcher_foreground.png"), "PNG")

    # Splash screen (1080x1920 obsidian background with centered luxury icon)
    bg = Image.new("RGBA", (1080, 1920), (10, 11, 15, 255))
    logo = img.resize((360, 360), resample)
    bg.paste(logo, ((1080 - 360) // 2, (1920 - 360) // 2), logo)
    drawable_dir = os.path.join(res_dir, "drawable")
    os.makedirs(drawable_dir, exist_ok=True)
    bg.save(os.path.join(drawable_dir, "splash.png"), "PNG")

    print("Generated Pixvid Android launcher icons and splash screen cleanly.")


if __name__ == "__main__":
    main()
