# Luma

A browser-based image processing tool for adjusting brightness, contrast, and applying thresholding — built with React, TypeScript, and Vite.

## How It Works

Luma runs entirely in the browser. There is no backend server or external API — all image processing happens client-side using the HTML5 Canvas and `ImageData` APIs.

### Processing Pipeline

1. **Load** — Drag and drop (or select) an image file. The image is drawn onto an off-screen canvas and its pixel data is captured as an `ImageData` buffer.
2. **Adjust** — Use the controls panel to change brightness, contrast, or thresholding mode. Every change triggers a re-processing pass over the source pixels.
3. **Process** — The core `processImage()` function in `src/lib/imageProcessing.ts` applies operations in this order:
   - **Brightness** — a uniform value is added to every RGB channel (mirrors `cv2.add` / `cv2.subtract`).
   - **Contrast** — each channel is multiplied by a scalar and clamped to 0–255 (mirrors `cv2.multiply` with `np.clip`).
   - **Thresholding** (optional) — the adjusted image is converted to grayscale, then one of two thresholding modes is applied:
     - *Global* — pixels above a single threshold become white, the rest black (mirrors `cv2.threshold`).
     - *Adaptive* — each pixel is compared against the mean of a local block, minus a constant C. Uses an integral image for O(1) block-sum queries (mirrors `cv2.adaptiveThreshold` with `ADAPTIVE_THRESH_MEAN_C`).
4. **Display** — The processed `ImageData` is drawn to the visible canvas in real-time using `requestAnimationFrame`.
5. **Download** — The canvas is exported as a PNG file.

### Project Structure

```
src/
├── components/
│   ├── Canvas.tsx            # Displays the processed image
│   ├── Controls.tsx          # Sidebar with sliders and mode selectors
│   ├── ImageDropzone.tsx     # Drag-and-drop file upload area
│   └── Slider.tsx            # Reusable range slider
├── lib/
│   ├── imageProcessing.ts    # Core pixel processing algorithms
│   └── useImageProcessor.ts  # React hook managing state and render loop
├── App.tsx                   # Root component (layout, routing between dropzone and canvas)
├── main.tsx                  # Entry point
└── index.css                 # Tailwind CSS imports
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 22 or later
- npm (ships with Node.js)

### Install Dependencies

```bash
npm install
```

### Run in Development Mode

```bash
npm run dev
```

The app starts at **http://localhost:5173** with hot module replacement (HMR) enabled.

### Build for Production

```bash
npm run build
```

Output is written to the `dist/` directory.

### Preview the Production Build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## Running with Docker

The included `Dockerfile` uses a multi-stage build: Node.js compiles the app, then the static output is served by Nginx.

### Using Docker Compose (recommended)

```bash
docker compose up --build
```

The app will be available at **http://localhost:8080**.

To run in the background:

```bash
docker compose up --build -d
```

Stop the container:

```bash
docker compose down
```

### Using Docker Directly

```bash
# Build the image
docker build -t luma .

# Run the container
docker run -p 8080:8080 luma
```

The app will be available at **http://localhost:8080**.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| UI framework | React 19 |
| Language | TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Production server | Nginx (Alpine) |
| Containerization | Docker |
