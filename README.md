# dngrams

Visual Data Representation of DNA turns raw nucleotide sequences into vivid heatmap-style images and probability plots. The app groups bases into codon pairs, maps their frequencies onto a 64x64 grid, and colors each cell using a customizable palette so patterns and hotspots pop immediately. It also surfaces descriptive statistics and a probability distribution chart to make it easy to spot anomalies or compare samples.

## Features

- Paste a DNA sequence and render a codon-pair heatmap instantly.
- Customize the color profile with any CSS-compatible palette or the built-in gradient editor.
- Shape palette weighting with an interactive curve editor, presets, and draggable control points.
- Export the generated heatmap and distribution as downloadable images.
- Review quick stats: counts, mean, and deviation metrics computed client-side.


## Getting Started

1. Clone the repository.
2. Open `index.html` in any modern browser.
3. Paste or edit the DNA sequence and color profile.
4. Click **Generate** to update the visualization.

## Project Structure

```
.
├── data
│   ├── color-profiles
│   └── sequences
├── index.html
├── README.md
├── scripts
│   └── main.js
└── styles
    └── main.css
```

## Development Notes

- All logic runs in the browser; no build tooling is required.
- The app loads its default DNA sequence from `data/sequences/default.txt`; replace this file to change the startup dataset.
- Invalid bases are ignored during processing; only A, C, G, T contribute to the visualization.

Feel free to extend the UI, add tests, or integrate a bundler if you plan to grow the project further.