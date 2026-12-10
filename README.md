# Supplementary Material

Supplementary videos and field photographs for the paper:

**Neural Network-Based Predefined-Time Sliding Mode Control for Underactuated AUV Trajectory Tracking: Theory and Experiments**

## Contents

| Item | Description | File |
|---|---|---|
| Video 1 | Supplementary experimental video: Experiment 1 (straight-line trajectory tracking for the IC condition), Experiment 2 (staircase trajectory tracking with the proposed NNAPTSMC-PTDO and its comparative tracking results), and the display of experimental equipment | `assets/video1.mp4` |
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

* The video was re-encoded from the original 1920 × 1440 (4:3) footage to H.264
  1440 × 1080 without audio, so it can be streamed in a browser.
* Total size of the served assets is about 5 MB.
