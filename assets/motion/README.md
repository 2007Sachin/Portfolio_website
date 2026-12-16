# Portfolio hero motion

An original abstract light installation. A folded signal lattice drifts and flexes against near-black pine; pinpoints travel along the foreground grid. The left side is intentionally quiet for an HTML headline. No stock assets, external models, typography, audio, or font files were used.

- **portfolio-hero.mp4:** 1280 × 720, 24 fps, 8 seconds, H.264/yuv420p, silent, fast-start.
- **portfolio-hero.webp:** Still from decoded video frame 120 (5 s), not an independent render.
- **render.py:** Source renderer. Python, NumPy, Pillow and FFmpeg required.
- **verify.py:** Full decode, file layout, poster and sampled decoded-frame checks. The unencoded virtual frame 192 equals source frame 0 bit for bit; frame 192 is not repeated in the export.

Rebuild with `python render.py --crf 25` and check with `python verify.py`. As a decorative background, use muted inline playback, hide it from assistive technology, and show the poster without autoplay for reduced-motion users.
