const API_URL = "https://bg-remove.hayd.workers.dev/bg-remover";

const imgInput = document.querySelector("#imgInput");
const dropzone = document.querySelector("#dropzone");
const preview = document.querySelector("#preview");
const logo = document.querySelector("#logo");
const fileMeta = document.querySelector("#fileMeta");

const removeBtn = document.querySelector("#removeBtn");
const btnLabel = document.querySelector("#btnLabel");

const resultImg = document.querySelector("#resultImg");
const resultEmpty = document.querySelector("#resultEmpty");
const resultMeta = document.querySelector("#resultMeta");

const errorAlert = document.querySelector("#errorAlert");
const errorText = document.querySelector("#errorText");

const downloadLink = document.querySelector("#downloadLink");

let previewUrl = null;
let resultUrl = null;
let dragDepth = 0;

/* ── Helpers ────────────────────────────────────────────────────── */

function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function showError(message) {
    errorText.textContent = message;
    errorAlert.classList.remove("hidden");
    errorAlert.classList.add("flex");
}

function hideError() {
    errorAlert.classList.add("hidden");
    errorAlert.classList.remove("flex");
}

function setBusy(busy) {
    removeBtn.classList.toggle("processing", busy);
    removeBtn.disabled = busy;
    btnLabel.textContent = busy ? "Processing…" : "Remove Background";
    if (busy) resultMeta.textContent = "Removing background…";
}

function setDownload(enabled, href, filename) {
    if (enabled) {
        downloadLink.href = href;
        downloadLink.setAttribute("download", filename);
        downloadLink.classList.remove("is-disabled");
        downloadLink.removeAttribute("aria-disabled");
    } else {
        downloadLink.removeAttribute("href");
        downloadLink.setAttribute("download", "");
        downloadLink.classList.add("is-disabled");
        downloadLink.setAttribute("aria-disabled", "true");
    }
}

function resetResult() {
    if (resultUrl) {
        URL.revokeObjectURL(resultUrl);
        resultUrl = null;
    }
    resultImg.classList.add("hidden");
    resultImg.classList.remove("result-in");
    resultEmpty.classList.remove("hidden");
    resultMeta.textContent = "Waiting for a result";
    setDownload(false);
    hideError();
}

/* ── File selection ─────────────────────────────────────────────── */

function setFile(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showError("That file isn't an image. Choose a PNG or JPG instead.");
        return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    preview.src = previewUrl;
    preview.classList.remove("hidden");

    logo.classList.add("hidden");
    fileMeta.textContent = `${file.name} · ${formatBytes(file.size)}`;

    resetResult();
}

imgInput.addEventListener("change", () => setFile(imgInput.files[0]));

/* ── Drag & drop ────────────────────────────────────────────────── */

["dragenter", "dragover"].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        if (evt === "dragenter") dragDepth++;
        dropzone.classList.add("drag-active");
    })
);

dropzone.addEventListener("dragleave", (e) => {
    e.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) dropzone.classList.remove("drag-active");
});

dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dragDepth = 0;
    dropzone.classList.remove("drag-active");
    imgInput.files = e.dataTransfer.files;
    setFile(e.dataTransfer.files[0]);
});

// Never let the browser open files dropped outside the dropzone
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => e.preventDefault());

/* ── Processing ─────────────────────────────────────────────────── */

removeBtn.addEventListener("click", async () => {
    const file = imgInput.files[0];
    if (!file) {
        imgInput.click();
        return;
    }

    setBusy(true);
    hideError();

    try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(API_URL, {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            let errorMsg = "Couldn't process the image. Please try again.";
            try {
                const data = await response.json();
                if (data && data.error) {
                    errorMsg = typeof data.error === "string" ? data.error : JSON.stringify(data.error);
                }
            } catch {
                try {
                    const text = await response.text();
                    if (text) errorMsg = text;
                } catch {}
            }
            showError(errorMsg);
            if (!resultUrl) resultMeta.textContent = "Waiting for a result";
            setBusy(false);
            return;
        }

        const blob = await response.blob();
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        resultUrl = URL.createObjectURL(blob);

        resultImg.src = resultUrl;
        resultImg.classList.remove("hidden");
        resultEmpty.classList.add("hidden");

        // restart the settle-in motion on each fresh result
        resultImg.classList.remove("result-in");
        void resultImg.offsetWidth;
        resultImg.classList.add("result-in");

        const name = file.name.replace(/\.[^.]+$/, "") || "image";
        const downloadName = `${name}-no-bg.png`;
        resultMeta.textContent = downloadName;
        setDownload(true, resultUrl, downloadName);
    } catch {
        showError("Couldn't reach the server. Check your connection and try again.");
        if (!resultUrl) resultMeta.textContent = "Waiting for a result";
    }

    setBusy(false);
});
