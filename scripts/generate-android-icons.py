import os
import sys
from PIL import Image


def make_splash(logo_img, width, height, resample):
    bg = Image.new("RGBA", (width, height), (10, 11, 15, 255))
    icon_size = max(120, int(min(width, height) * 0.34))
    logo = logo_img.resize((icon_size, icon_size), resample)
    bg.paste(logo, ((width - icon_size) // 2, (height - icon_size) // 2), logo)
    return bg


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

    # Default & orientation-specific splash screens (#0A0B0F obsidian + centered icon)
    drawable_dir = os.path.join(res_dir, "drawable")
    os.makedirs(drawable_dir, exist_ok=True)
    make_splash(img, 1080, 1920, resample).save(os.path.join(drawable_dir, "splash.png"), "PNG")

    splash_targets = [
        ("drawable-port-mdpi", 320, 480),
        ("drawable-port-hdpi", 480, 800),
        ("drawable-port-xhdpi", 720, 1280),
        ("drawable-port-xxhdpi", 960, 1600),
        ("drawable-port-xxxhdpi", 1280, 1920),
        ("drawable-land-mdpi", 480, 320),
        ("drawable-land-hdpi", 800, 480),
        ("drawable-land-xhdpi", 1280, 720),
        ("drawable-land-xxhdpi", 1600, 960),
        ("drawable-land-xxxhdpi", 1920, 1280),
    ]

    for folder, w, h in splash_targets:
        out_dir = os.path.join(res_dir, folder)
        os.makedirs(out_dir, exist_ok=True)
        make_splash(img, w, h, resample).save(os.path.join(out_dir, "splash.png"), "PNG")

    print("Generated Pixvid Android launcher icons and splash screens cleanly.")


if __name__ == "__main__":
    main()
