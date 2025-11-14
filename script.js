document.addEventListener("DOMContentLoaded", () => {
  renderNavAuth();

  if (window.location.pathname.includes("notes.html")) {
    renderNotes();
  }
});

function renderNavAuth() {
  const c = document.getElementById("authButtonsContainer");
  if (!c) return;
  c.innerHTML = `<a class="btn btn-sm btn-primary" href="login.html">Sign in</a>`;
}

// Render Notes
function renderNotes() {
  const stored = JSON.parse(localStorage.getItem("demoNotes") || "[]");
  const list = document.getElementById("notesList");
  list.innerHTML = "";

  stored.forEach((n) => {
    const div = document.createElement("div");
    div.className = "col-sm-6 col-lg-4 note-item";
    div.dataset.course = n.course || "";
    div.dataset.sem = n.sem || "";

    div.innerHTML = `
      <div class="card h-100 shadow-sm note-card">
        <div class="pdf-preview" data-pdf="${n.file}">
          <div class="pdf-loader">Hover to preview</div>
        </div>
        <div class="card-body d-flex flex-column">
          <h5 class="card-title mb-1">${n.title}</h5>
          <p class="card-text small text-muted mb-3">Course: ${n.course} | Sem: ${n.sem}</p>
          <div class="mt-auto d-flex gap-2">
            <a class="btn btn-sm btn-outline-primary" href="${n.file}" download="${n.title}.pdf">Download PDF</a>
          </div>
        </div>
      </div>
    `;
    list.appendChild(div);
  });

  initPdfHoverPreviews();
}

// PDF.js Preview on Hover
async function renderPdfPreview(container, pdfUrl) {
  if (!pdfUrl) return;
  try {
    const pdf = await pdfjsLib.getDocument({ data: atob(pdfUrl.split(",")[1]) }).promise;
    const canvasContainer = document.createElement("div");
    canvasContainer.classList.add("pdf-pages");

    for (let i = 1; i <= Math.min(3, pdf.numPages); i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 0.5 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      await page.render({ canvasContext: context, viewport }).promise;
      canvasContainer.appendChild(canvas);
    }

    container.innerHTML = "";
    container.appendChild(canvasContainer);
  } catch (e) {
    container.innerHTML = "<div class='text-danger small'>Preview not available</div>";
  }
}

function initPdfHoverPreviews() {
  document.querySelectorAll(".pdf-preview").forEach((div) => {
    const pdfUrl = div.dataset.pdf;
    div.addEventListener("mouseenter", () => {
      if (!div.dataset.loaded) {
        renderPdfPreview(div, pdfUrl);
        div.dataset.loaded = "true";
      }
    });
  });
}