# Naeem Ahmed — Data & Business Analyst Portfolio

Static, serverless portfolio website for **Naeem Ahmed** built with pure **HTML5, CSS3, and vanilla JavaScript** (no frameworks, no build tools, no backend, no API keys). It opens directly from `index.html` locally and deploys cleanly to **GitHub Pages**.

## Project Structure

```text
Portfolio/
├── index.html          # Semantic HTML5 markup & SEO / Open Graph metadata
├── styles.css          # Dual-theme CSS3 (Dark "Data Universe" & Light), 3D effects, responsive layout
├── script.js           # Classic deferred JS (no ES modules): Three.js hero, filters, lightbox, tilt, theme
├── Images/             # Exact case-sensitive folder name used by GitHub Pages
│   ├── Naeem.png
│   ├── Hospital Dashboard.png
│   ├── IPL Analytics.jpg
│   ├── Financial Analysis Dashboard.png
│   ├── Excel Project1.jpg
│   ├── Sales Performance Dashboard.jpg
│   ├── HR Analytics Dashboard.jpg
│   └── E_Commerce Dashboard.jpg
└── README.md
```

> **Important (GitHub Pages case sensitivity):** The asset folder in this repository is named `Images/` (capital `I`). All image paths in `index.html` reference `Images/...` with exact casing and URL-encoded spaces (`%20`) so they resolve reliably on both Windows `file://` URLs and Linux-based GitHub Pages hosts.

## Features

- **Dark & Light Themes**: Deep navy `#0B1026` "data universe" default with violet (`#7C3AED`), cyan (`#06B6D4`), pink (`#EC4899`), and amber (`#F59E0B`) gradients, plus a matching high-contrast light theme persisted in `localStorage`.
- **Interactive 3D Hero Scene**: Optional pinned CDN Three.js (`0.147.0`) scene with rotating wireframe data globe, particle constellation network, and floating 3D bar chart responding to mouse parallax. Automatically pauses off-screen or when the browser tab is hidden, reduces particle count on mobile, honours `prefers-reduced-motion`, and falls back cleanly to a pure CSS 3D visual if WebGL or the CDN is blocked.
- **Smooth Animations**: Animated gradient name, typing effect for focus areas, 3D orbit rings around the profile photo, perspective grid floor, drifting ambient blobs, desktop cursor glow, magnetic buttons, 3D tilt project cards with glare, scroll progress bar, self-drawing vertical experience timeline, and KPI count-up using only verified figures.
- **Recruiter-Friendly Interactions**:
  - Expand / Collapse on all 12 completed project cards (`<details>`/`<summary>`) with smooth height animation, plus **Expand all** and **Collapse all** controls.
  - Project filters (`All`, `Power BI`, `Excel`, `SQL`, `Python`) and live search box.
  - Screenshot lightbox with Zoom in/out/reset, click-to-zoom, Previous/Next navigation, keyboard shortcuts (`Esc`, `←`, `→`, `+`, `-`, `0`), and focus restoration.
  - Sticky glass navigation with active-section highlighting, mobile drawer menu, back-to-top button, and Copy email button (with `file://` fallback).
- **Resilient Fallbacks**: Optional CDN libraries (`Sora` & `Inter` Google Fonts, `three@0.147.0`, `gsap@3.12.5`) are strictly progressive enhancements. Every section and all project content remain visible and readable even if JavaScript or external CDNs are blocked.

## Run Locally

Double-click `index.html` to open it in any modern browser — no local server or build step is required.

Optionally, to test HTTP headers locally with Python:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

1. Create a new public repository on GitHub (for example, `naeem-portfolio` or `<your-username>.github.io`).
2. Upload/push `index.html`, `styles.css`, `script.js`, `README.md`, and the entire `Images/` folder (preserve exact filenames and the capital `I` in `Images/`).
   - *Tip:* Do not upload `Naeem_Ahmed_Resume.pdf` unless you intentionally want it publicly downloadable.
3. In the repository on GitHub, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then click **Save**.
6. Wait 1–2 minutes for GitHub Pages to publish the site. Your live URL will appear at the top of the **Pages** settings screen.
7. *(Optional)* Update the `<meta property="og:image">` tag in `index.html` to your full absolute GitHub Pages URL (e.g., `https://<username>.github.io/<repo>/Images/Financial%20Analysis%20Dashboard.png`) for richer LinkedIn link previews.

## Missing Links, Images & Notes to Review

These items are intentionally omitted or flagged so no unverified information is displayed:

- **GitHub profile link**: No GitHub button is shown until a public GitHub profile URL is supplied.
- **Live project / repository links**: Completed projects do not include external repo/dashboard links yet.
- **Hospital Performance Analysis**: Dataset source and headline figures are intentionally omitted until Naeem confirms them.
- **Profile photo size (`Images/Naeem.png`)**: Currently **11.1 MB**. Converting/compressing a copy to WebP or JPEG (~150–300 KB) is strongly recommended for faster page loads on mobile and GitHub Pages.
- **IPL Analytics screenshot vs. highlight numbers**: `Images/IPL Analytics.jpg` displays `1106` total matches played, while the project highlights state `1,169` matches. Verify which snapshot is current and update either the screenshot or text to match.
- **Indian Crime Analysis 2024 screenshot (`Images/Excel Project1.jpg`)**: The file exists under `Excel Project1.jpg` (rather than `Excel_Project`) and visually displays offender race/age charts rather than Indian states and union territories. Consider replacing it with the matching Indian Crime Analysis 2024 Excel screenshot if you have one.
- **Completed projects without screenshots** (styled with inline code preview headers):
  - *IPL Data Analysis* (`SQL`)
  - *Employee Management System* (`Python`)
  - *Retail Sales & Customer Analysis* (`Excel`, `SQL`)
  - *Health Insurance Claims Analysis* (`SQL`, `Power BI`)
  - *Business Sales Forecasting* (`Python`)
- **Schooling details (optional)**: Class 10th and 12th from Vidyagyan School are listed under Education without years, board, or scores until supplied.
