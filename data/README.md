# Data Directory

This folder stores sample inputs for the DNIGram visualizer.

- `sequences/` holds DNA sequence files. Save them as plain text (`.txt`) or JSON arrays if you need structured metadata. The app expects `sequences/default.txt` to exist so it can preload a dataset on launch.
- `color-profiles/` holds color palette definitions. Use JSON (`.json`) or JavaScript (`.js`) array literals of CSS-compatible color strings.

Populate these folders with any reference inputs you want to keep under version control.