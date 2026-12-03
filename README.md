# Supplementary Material

Supplementary videos and field photographs for the paper:

**Neural Network-Based Predefined-Time Sliding Mode Control for Underactuated AUV Trajectory Tracking: Theory and Experiments**

## Contents

| Item | Description | File |
|---|---|---|
| Video 1 | Straight-line tracking of IC 1 case in the section 5.1 of the paper (t < 107 s) | `assets/video1.mp4` |
| Video 2 | Comparative tracking in the section 5.2 of the paper (t < 112 s) | `assets/video2.mp4` |
| Video 3 | Zoomed-in view of the TS_150 AUV during the lake trials | `assets/video3.mp4` |
| Image 1 | Shore-based equipment | `assets/image1.jpg` |
| Image 2 | Control room equipment | `assets/image2.jpg` |

## Online version

The page is served with GitHub Pages from the repository root:

```
https://tsinghua-xuxi.github.io/auv-supplement/
```

## Local preview

```bash
python3 -m http.server 8000
# or, with HTTP Range support (recommended for seeking in the videos):
node server.js
```

Then open <http://localhost:8000>.

`server.js` is a minimal static file server that answers HTTP Range requests with
`206 Partial Content`. It is only needed for local preview — GitHub Pages serves
partial content natively. The Node.js/Python server is **not** used by GitHub Pages.

## Notes

* Videos were re-encoded from the original 4K / 50–60 fps drone footage to H.264
  1080p (Video 1: 1440 × 810) without audio, so they can be streamed in a browser.
* Total repository size is about 27 MB.
