# 🖼️ Background Remover App

A clean, modern, and fast web-based background remover tool built on serverless architecture. Users can drag and drop or browse to upload an image, remove the background with cutting-edge AI (**Bria AI RMBG 3.0**), preview the cut-out on a transparency stage, and download the high-resolution transparent PNG.

---

## 🚀 Live Demo

👉 **[Live Demo on GitHub Pages](https://itxhayd.github.io/Background_Remover/)**

---

## 📸 Preview

<img width="1366" height="972" alt="Background Remover Preview" src="https://github.com/user-attachments/assets/c567b302-0b21-4f0c-8131-e71b09eb64f1" />

---

## ✨ Features

- 🖱️ **Drag & Drop Upload:** Seamless drag-and-drop zone with visual feedback or standard file picker.
- 👀 **Instant Source Preview:** Real-time client-side preview with filename and size metadata.
- 🏁 **Transparency Stage:** Subtle checkerboard canvas to immediately visualize cut-out transparency and alpha edges.
- 🧠 **Next-Gen AI Removal:** Powered by Bria AI's state-of-the-art **RMBG 3.0** model for crisp hair, fur, and fine-edge cutouts.
- ⏳ **Interactive Processing State:** Inline button spinner, loading cues, and disabled states to prevent double submission.
- ⬇️ **Smart Download:** One-click download with automated clean naming (e.g. `photo-no-bg.png`).
- 🛡️ **Graceful Error Handling:** In-app alert banners for network failures, unsupported file types, and API errors.
- 📱 **Fully Responsive:** Side-by-side workflow on desktop, vertically stacked on mobile.

---

## 🧱 Tech Stack

### Frontend
- **HTML5 & Semantic Markup**
- **Tailwind CSS v4** (utility-first styling with modern build)
- **Vanilla JavaScript** (lightweight, zero framework dependencies)

### Backend
- **Cloudflare Workers** (edge serverless proxy with CORS support)
- **Bria AI API** (RMBG 3.0 background removal endpoint)

---

## ⚙️ How It Works

```
User uploads / drops image
         ↓
Instant local image preview shown
         ↓
Sent as FormData to Cloudflare Worker (/bg-remover)
         ↓
Worker encodes image & calls Bria AI RMBG 3.0 API
         ↓
Processed transparent PNG returned to frontend
         ↓
Preview displayed on transparency stage + download ready
```

---

## 📁 Project Structure

```
.
├── index.html          # Main HTML structure with dual-panel layout
├── app.js              # Client logic (drag-drop, preview, API calls, state)
├── style.css           # Tailwind CSS v4 source styles & custom animations
├── output.css          # Compiled and minified production stylesheet
├── workercode.js       # Cloudflare Worker code (Bria AI RMBG 3.0 proxy)
├── package.json        # Node dependencies (Tailwind CSS v4 CLI)
└── README.md           # Project documentation
```

---

## 🔌 API Endpoint

### `POST /bg-remover`

Proxied via Cloudflare Workers to protect API credentials and enforce CORS.

#### Request
- **Headers:** `Content-Type: multipart/form-data`
- **Body:** `file` → Image file (PNG, JPG, WEBP)

#### Response
- **Headers:** `Content-Type: image/png`
- **Body:** Binary PNG blob of the image with background removed.

---

## 🛠️ Local Development & Deployment

### 1. Frontend Setup
Clone the repository and install the development dependencies:

```bash
git clone https://github.com/ItxHayd/Background_Remover.git
cd Background_Remover
npm install
```

To watch and build Tailwind CSS styles during development:

```bash
npx tailwindcss -i style.css -o output.css --watch
```

To build for production:

```bash
npx tailwindcss -i style.css -o output.css --minify
```

### 2. Cloudflare Worker Deployment
1. Create a new Cloudflare Worker in your [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Copy the contents of `workercode.js` into the Worker editor.
3. Add your Bria AI API key as a secret:
   - Navigate to **Settings** → **Variables and Secrets**.
   - Add a secret named `BRIA_API_KEY` with your API token from [Bria Platform](https://platform.bria.ai/organization-management/api-keys).
   - Alternatively via Wrangler:
     ```bash
     npx wrangler secret put BRIA_API_KEY
     ```
4. Deploy the Worker and ensure `API_URL` in `app.js` matches your worker URL:
   ```javascript
   const API_URL = "https://your-worker-subdomain.workers.dev/bg-remover";
   ```

---

## 🧠 Key Takeaways

- Building resilient serverless proxies using **Cloudflare Workers** to guard private API secrets.
- Handling binary image streaming, ArrayBuffers, and Base64 conversion at the edge.
- Integrating **Bria AI RMBG 3.0** with synchronous processing.
- Implementing drag-and-drop file interactions and accessible loading states in pure JavaScript.

---

## 🚀 Future Roadmap (Contributions Welcome)

- [ ] Before/After interactive comparison slider
- [ ] Multiple image batch processing
- [ ] Client-side recent image history (stored in IndexedDB/sessionStorage)
- [ ] Custom background replacement (solid colors, gradients, custom backdrops)

---

## 👨‍💻 Author

**Hayd**
- GitHub: [@ItxHayd](https://github.com/ItxHayd)
- Project: [Background Remover](https://github.com/ItxHayd/Background_Remover)
