// Lazy PDF.js Slide Viewer for IT007 Study App
// Works crisply on Desktop Chrome/Edge/Safari AND Mobile iOS Safari / Android Chrome (no iframe PDF bugs).

const PDFJS_VERSION = '3.11.174';
const PDFJS_CDN = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.min.js`;
const PDFJS_WORKER_CDN = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.js`;

let pdfjsLoadPromise = null;
const docCache = new Map(); // fileUrl -> Promise<PDFDocumentProxy>
let currentRenderTask = null;
let renderGeneration = 0;

function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfjsLoadPromise) return pdfjsLoadPromise;
  pdfjsLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = PDFJS_CDN;
    script.crossOrigin = 'anonymous';
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
        resolve(window.pdfjsLib);
      } else {
        reject(new Error('Không khởi tạo được PDF.js.'));
      }
    };
    script.onerror = () => {
      pdfjsLoadPromise = null;
      reject(new Error('Không tải được thư viện PDF.js từ CDN. Hãy kiểm tra mạng hoặc bấm "Mở PDF gốc".'));
    };
    document.head.appendChild(script);
  });
  return pdfjsLoadPromise;
}

function getPdfDocument(fileUrl) {
  if (!docCache.has(fileUrl)) {
    const promise = loadPdfJs()
      .then((pdfjsLib) => pdfjsLib.getDocument({ url: fileUrl, cMapPacked: true }).promise)
      .catch((err) => {
        docCache.delete(fileUrl);
        throw err;
      });
    docCache.set(fileUrl, promise);
  }
  return docCache.get(fileUrl);
}

/**
 * Mounts an interactive PDF slide viewer inside `mountEl`.
 * State object `vState` holds { linkIdx, page, zoom } and is persisted by caller.
 */
export function mountSlideViewer(mountEl, lesson, vState, onStateChange) {
  const links = lesson.slideLinks || [];
  if (!links.length) {
    mountEl.innerHTML = `<div class="empty-box">Bài này chưa có tệp slide PDF đi kèm.</div>`;
    return;
  }

  const safeIdx = Math.min(Math.max(0, vState.linkIdx || 0), links.length - 1);
  const activeLink = links[safeIdx];
  const fileUrl = activeLink.file;
  const startPage = Math.max(1, Number(activeLink.startPage) || 1);
  const endPage = Number(activeLink.endPage) || startPage;

  let currentPage = Math.max(1, Number(vState.page) || startPage);
  let zoom = Number(vState.zoom) || 1; // 1 = fit container width
  let totalPages = 0;

  const isW05 = /W05\.pdf$/i.test(fileUrl);

  const fileSwitchHtml =
    links.length > 1
      ? `<div class="pdf-file-pills">
          ${links
            .map(
              (lk, i) =>
                `<button class="pill ${i === safeIdx ? 'active' : ''}" data-pdf-idx="${i}" type="button">📄 ${lk.label}</button>`
            )
            .join('')}
        </div>`
      : '';

  mountEl.innerHTML = `
    <div class="pdf-viewer-card">
      ${fileSwitchHtml}
      <div class="pdf-toolbar">
        <div class="pdf-nav-group">
          <button class="btn btn-sm" id="pdfPrevBtn" type="button" aria-label="Trang trước">←</button>
          <span class="pdf-page-indicator">
            <input id="pdfPageInput" class="pdf-page-input" type="number" min="1" value="${currentPage}" aria-label="Số trang slide">
            <span>/ <strong id="pdfTotalSpan">…</strong></span>
          </span>
          <button class="btn btn-sm" id="pdfNextBtn" type="button" aria-label="Trang sau">→</button>
          <button class="btn btn-sm btn-soft" id="pdfJumpLessonBtn" type="button" title="Quay về slide đầu của bài này">
            ↩ Tr.${startPage}
          </button>
        </div>

        <div class="pdf-tool-group">
          <button class="btn btn-sm" id="pdfZoomOutBtn" type="button" title="Thu nhỏ">−</button>
          <span class="pdf-zoom-label" id="pdfZoomLabel">${Math.round(zoom * 100)}%</span>
          <button class="btn btn-sm" id="pdfZoomInBtn" type="button" title="Phóng to">+</button>
          <a class="btn btn-sm" href="${fileUrl}#page=${currentPage}" id="pdfOpenExtLink" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">↗ Mở gốc</a>
          <a class="btn btn-sm" href="${fileUrl}" download style="text-decoration:none;">⬇ Tải</a>
        </div>
      </div>

      <div class="pdf-meta-bar soft">
        <span>Đang xem: <strong>${activeLink.label}</strong> (khoảng bài này: tr.${startPage}${endPage > startPage ? `–${endPage}` : ''})</span>
        ${isW05 ? `<span class="badge badge-warn">Phạm vi cơ sở: đến tr.28</span>` : ''}
      </div>

      <div class="pdf-stage" id="pdfStage">
        <div class="pdf-loading" id="pdfLoading">
          <div class="spinner" aria-hidden="true"></div>
          <div>Đang tải slide PDF…</div>
        </div>
        <div class="pdf-error" id="pdfError" hidden></div>
        <canvas id="pdfCanvas" class="pdf-canvas" hidden></canvas>
      </div>
    </div>
  `;

  const prevBtn = mountEl.querySelector('#pdfPrevBtn');
  const nextBtn = mountEl.querySelector('#pdfNextBtn');
  const pageInput = mountEl.querySelector('#pdfPageInput');
  const totalSpan = mountEl.querySelector('#pdfTotalSpan');
  const jumpBtn = mountEl.querySelector('#pdfJumpLessonBtn');
  const zoomOutBtn = mountEl.querySelector('#pdfZoomOutBtn');
  const zoomInBtn = mountEl.querySelector('#pdfZoomInBtn');
  const zoomLabel = mountEl.querySelector('#pdfZoomLabel');
  const openExtLink = mountEl.querySelector('#pdfOpenExtLink');
  const stageEl = mountEl.querySelector('#pdfStage');
  const loadingEl = mountEl.querySelector('#pdfLoading');
  const errorEl = mountEl.querySelector('#pdfError');
  const canvasEl = mountEl.querySelector('#pdfCanvas');

  const myGen = ++renderGeneration;

  function syncState() {
    if (onStateChange) onStateChange({ linkIdx: safeIdx, page: currentPage, zoom });
    if (openExtLink) openExtLink.href = `${fileUrl}#page=${currentPage}`;
    if (pageInput) pageInput.value = String(currentPage);
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = totalPages > 0 && currentPage >= totalPages;
    if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
  }

  async function renderCurrentPage(pdfDoc) {
    if (myGen !== renderGeneration) return;
    if (!mountEl.isConnected) return;

    currentPage = Math.max(1, Math.min(currentPage, pdfDoc.numPages));
    totalPages = pdfDoc.numPages;
    if (totalSpan) totalSpan.textContent = String(totalPages);
    if (pageInput) pageInput.max = String(totalPages);
    syncState();

    // Cancel any previous render task
    if (currentRenderTask) {
      try { currentRenderTask.cancel(); } catch {}
      currentRenderTask = null;
    }

    try {
      const page = await pdfDoc.getPage(currentPage);
      if (myGen !== renderGeneration || !mountEl.isConnected) return;

      const unscaled = page.getViewport({ scale: 1 });
      const stageWidth = Math.max(240, (stageEl?.clientWidth || 720) - 30);
      const fitScale = stageWidth / unscaled.width;
      const cssScale = fitScale * zoom;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: cssScale * dpr });

      canvasEl.width = Math.floor(viewport.width);
      canvasEl.height = Math.floor(viewport.height);
      canvasEl.style.width = `${Math.floor(unscaled.width * cssScale)}px`;
      canvasEl.style.height = `${Math.floor(unscaled.height * cssScale)}px`;

      const ctx = canvasEl.getContext('2d');
      const task = page.render({ canvasContext: ctx, viewport });
      currentRenderTask = task;
      await task.promise;
      if (myGen !== renderGeneration || !mountEl.isConnected) return;

      loadingEl.hidden = true;
      errorEl.hidden = true;
      canvasEl.hidden = false;
      currentRenderTask = null;
    } catch (err) {
      if (err && err.name === 'RenderingCancelledException') return;
      if (myGen !== renderGeneration || !mountEl.isConnected) return;
      loadingEl.hidden = true;
      canvasEl.hidden = true;
      errorEl.hidden = false;
      errorEl.innerHTML = `<p style="margin:0 0 8px;">Không hiển thị được trang ${currentPage}: ${err.message || err}</p>
        <a class="btn btn-sm btn-primary" href="${fileUrl}#page=${currentPage}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">↗ Mở trực tiếp file PDF</a>`;
    }
  }

  let loadedDoc = null;
  let lastStageW = stageEl?.clientWidth || 0;
  let resizeTimer = null;

  const onWindowResize = () => {
    if (!mountEl.isConnected || myGen !== renderGeneration) {
      window.removeEventListener('resize', onWindowResize);
      return;
    }
    const w = stageEl?.clientWidth || 0;
    if (Math.abs(w - lastStageW) < 12) return;
    lastStageW = w;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (loadedDoc && mountEl.isConnected && myGen === renderGeneration) {
        renderCurrentPage(loadedDoc);
      }
    }, 150);
  };
  window.addEventListener('resize', onWindowResize);

  getPdfDocument(fileUrl)
    .then((doc) => {
      if (myGen !== renderGeneration || !mountEl.isConnected) return;
      loadedDoc = doc;
      lastStageW = stageEl?.clientWidth || 0;
      return renderCurrentPage(doc);
    })
    .catch((err) => {
      if (myGen !== renderGeneration || !mountEl.isConnected) return;
      loadingEl.hidden = true;
      canvasEl.hidden = true;
      errorEl.hidden = false;
      errorEl.innerHTML = `<p style="margin:0 0 10px;">${err.message || 'Lỗi tải slide PDF.'}</p>
        <a class="btn btn-sm btn-primary" href="${fileUrl}#page=${currentPage}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">↗ Mở trực tiếp file PDF</a>`;
    });

  // Event bindings
  prevBtn?.addEventListener('click', () => {
    if (!loadedDoc || currentPage <= 1) return;
    currentPage -= 1;
    renderCurrentPage(loadedDoc);
  });

  nextBtn?.addEventListener('click', () => {
    if (!loadedDoc || currentPage >= totalPages) return;
    currentPage += 1;
    renderCurrentPage(loadedDoc);
  });

  pageInput?.addEventListener('change', () => {
    if (!loadedDoc) return;
    const val = parseInt(pageInput.value, 10);
    if (!Number.isNaN(val)) {
      currentPage = Math.max(1, Math.min(val, totalPages));
      renderCurrentPage(loadedDoc);
    }
  });

  jumpBtn?.addEventListener('click', () => {
    if (!loadedDoc) return;
    currentPage = Math.max(1, Math.min(startPage, totalPages));
    renderCurrentPage(loadedDoc);
  });

  zoomOutBtn?.addEventListener('click', () => {
    if (!loadedDoc) return;
    zoom = Math.max(0.6, +(zoom - 0.2).toFixed(2));
    renderCurrentPage(loadedDoc);
  });

  zoomInBtn?.addEventListener('click', () => {
    if (!loadedDoc) return;
    zoom = Math.min(2.4, +(zoom + 0.2).toFixed(2));
    renderCurrentPage(loadedDoc);
  });

  mountEl.querySelectorAll('[data-pdf-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextIdx = Number(btn.getAttribute('data-pdf-idx'));
      const nextLink = links[nextIdx];
      const nextState = { linkIdx: nextIdx, page: nextLink.startPage || 1, zoom };
      if (onStateChange) onStateChange(nextState);
      mountSlideViewer(mountEl, lesson, nextState, onStateChange);
    });
  });
}
