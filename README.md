# Mosaic Refiner Pro 📸

High-performance, premium macOS desktop application for applying beautiful mosaic and frosted glass effects to images. Built with Electron, Next.js, and Tailwind CSS.

![App Icon](./build/icon.png)

## Features

- **Frosted Glass (すりガラス)**: Premium glassmorphism effect with natural blending.
- **Classic Mosaic (モザイク)**: High-quality pixelation with adjustable strength.
- **Solid White (白塗り)**: Clean masking for sensitive regions.
- **GPU Accelerated Rendering**: Smooth, high-frame-rate canvas interaction.
- **Pattern Alignment**: Intelligent blending for seamless effect boundaries.
- **Internationalization (i18n)**: Full support for Japanese and English.
- **Native macOS Experience**: Supports directory selection, file system operations, and native window aesthetics.

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- macOS (Universal/Apple Silicon supported)

### Setup

1.  Clone the repository:
    ```bash
    git clone git@github.com:manatago/mosaic_pro.git
    cd mosaic_pro
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Development

Run the development server:
```bash
npm run dev
```

### Building for Production

To create a production-ready macOS `.app` and `.dmg`:
```bash
npm run dist
```
The output will be in the `dist/` directory.

## Design Philosophy

Mosaic Refiner Pro follows a "Latte" design system, prioritizing soft aesthetics, subtle micro-animations, and a premium user experience. It uses a custom `app://` protocol for high-stability asset loading within the Electron environment.

## License

MIT
