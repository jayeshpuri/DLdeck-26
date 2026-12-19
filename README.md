# Introduction to Deep Learning — Interactive Scroll-Telling Website

An immersive, beginner-friendly **vertical scroll-telling interactive web presentation** designed for first-year engineering students by **COPS (Club of Programmers)**.

Instead of rigid box slides, the entire 28-chapter storyline flows smoothly like a modern interactive tech website — featuring a sticky glassmorphic navbar, top scroll progress bar, section jump links, floating chapter rail dots, scroll-triggered reveal animations, live interactive sandboxes, KaTeX math, Chart.js graphs, and cohesive dark-navy/cyan/violet visuals.

---

## Project Structure

```text
deep-learning-presentation/
├── index.html                        # 28-chapter scroll-telling interactive website
├── css/
│   ├── style.css                     # Fluid responsive theme, sticky nav, bands & cards
│   └── animations.css                # Scroll reveals & educational SVG/CSS animations
├── js/
│   └── main.js                       # Scroll progress, IntersectionObserver & live demos
├── assets/
│   ├── images/                       # 3 AI-generated illustrations + 8 custom vector SVGs
│   └── diagrams/
│       └── dl-architecture-flow.svg  # Reusable vector training-pipeline diagram
└── README.md                         # Setup & usage guide
```

---

## Interactive Playgrounds Included

- **Ambient Neural Network Canvas** across the hero and Q&A bands
- **Animated AI → ML → DL Nested Circles** triggered on scroll
- **Artificial Neuron Sandbox** with live `ReLU / Sigmoid / Tanh` switching
- **Weights & Biases House Price Estimator** with live sliders & contribution bars
- **Activation Functions Explorer** (responsive Chart.js)
- **Layer-by-Layer Signal Animator**
- **Circular Training Cycle Stepper**
- **Forward Propagation Numerical Stepper**
- **Interactive Loss & MSE Simulator**
- **Live Gradient Descent Ball on Loss Curve** with learning-rate presets
- **Backpropagation Direction Visualizer** separating Forward Pass, Backprop & Optimizer
- **Epochs, Batches & Iterations Animator**
- **Overfitting vs Good Fit vs Underfitting Curves** (responsive Chart.js)
- **CNN 6×6 Pixel Grid & Scanning Kernel Animation**
- **Clickable Transformer Self-Attention Visualizer**

---

## How to Run Locally

> An internet connection is required on first load to fetch KaTeX, Chart.js, and Google Fonts from CDN.

### Option 1 — Python (Recommended)

```bash
cd deep-learning-presentation
python -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

### Option 2 — VS Code Live Server

Open this folder in VS Code, right-click `index.html`, and select **Open with Live Server**.

### Option 3 — Direct Open

Double-click `index.html` to open it straight in any modern browser.

---

## Customizing Presenter Name

Open `index.html` and replace `Your Name` in the Hero and Q&A sections before presenting.
