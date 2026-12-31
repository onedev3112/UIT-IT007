// Reusable step-by-step simulation controller (clean timer teardown, mobile-friendly)

let activePlayTimer = null;
let activeCleanupFns = [];

export function cleanupActiveSims() {
  if (activePlayTimer) {
    clearInterval(activePlayTimer);
    activePlayTimer = null;
  }
  while (activeCleanupFns.length) {
    const fn = activeCleanupFns.pop();
    try { fn(); } catch {}
  }
}

export function registerSimCleanup(fn) {
  activeCleanupFns.push(fn);
}

/**
 * Mounts a standardized step-by-step interactive player.
 * config = {
 *   title, badge, slideRef, whyStatic,
 *   presets: [{ id, label }], // optional mode/preset pills
 *   defaultPreset,
 *   buildSteps(presetId) => [{ title, desc, tag? }],
 *   renderStep(stageEl, stepObj, stepIdx, total, presetId)
 *   speedMs? (default 1400)
 * }
 */
export function mountStepperSim(mountEl, config) {
  cleanupActiveSims();

  let presetId = config.defaultPreset ?? config.presets?.[0]?.id ?? 'default';
  let steps = config.buildSteps(presetId);
  let idx = 0;
  let playing = false;

  const stopPlay = () => {
    playing = false;
    if (activePlayTimer) {
      clearInterval(activePlayTimer);
      activePlayTimer = null;
    }
    const pBtn = mountEl.querySelector('[data-sim-play]');
    if (pBtn) pBtn.textContent = '▶ Tự chạy';
  };

  registerSimCleanup(stopPlay);

  const presetsHtml =
    config.presets && config.presets.length > 1
      ? `<div class="sim-presets">${config.presets
          .map(
            (p) =>
              `<button class="pill sim-preset-btn ${p.id === presetId ? 'active' : ''}" data-sim-preset="${p.id}" type="button">${p.label}</button>`
          )
          .join('')}</div>`
      : '';

  mountEl.innerHTML = `
    <div class="sim-card">
      <div class="sim-header">
        <div>
          <div class="row-wrap">
            ${config.badge ? `<span class="badge badge-primary">${config.badge}</span>` : ''}
            ${config.slideRef ? `<span class="badge">📄 ${config.slideRef}</span>` : ''}
          </div>
          <h3 class="sim-title">${config.title}</h3>
        </div>
      </div>

      ${config.whyStatic ? `<p class="sim-why"><strong>Tại sao cần mô phỏng?</strong> ${config.whyStatic}</p>` : ''}
      ${presetsHtml}

      <div class="sim-controls">
        <button class="btn btn-sm" data-sim-prev type="button">← Bước trước</button>
        <button class="btn btn-sm btn-primary" data-sim-play type="button">▶ Tự chạy</button>
        <button class="btn btn-sm" data-sim-next type="button">Bước sau →</button>
        <button class="btn btn-sm" data-sim-reset type="button">↻ Đặt lại</button>
        <span class="badge sim-step-counter" data-sim-counter>1 / ${steps.length}</span>
      </div>

      <div class="sim-progress-track">
        <div class="sim-progress-fill" data-sim-progress style="width:0%"></div>
      </div>

      <div class="sim-stage" data-sim-stage></div>

      <div class="sim-caption" data-sim-caption></div>
    </div>
  `;

  const stageEl = mountEl.querySelector('[data-sim-stage]');
  const captionEl = mountEl.querySelector('[data-sim-caption]');
  const counterEl = mountEl.querySelector('[data-sim-counter]');
  const progressEl = mountEl.querySelector('[data-sim-progress]');
  const prevBtn = mountEl.querySelector('[data-sim-prev]');
  const nextBtn = mountEl.querySelector('[data-sim-next]');
  const playBtn = mountEl.querySelector('[data-sim-play]');
  const resetBtn = mountEl.querySelector('[data-sim-reset]');

  function draw() {
    if (!mountEl.isConnected) {
      stopPlay();
      return;
    }
    const step = steps[idx];
    const total = steps.length;
    counterEl.textContent = `Bước ${idx + 1} / ${total}`;
    progressEl.style.width = `${total > 1 ? Math.round((idx / (total - 1)) * 100) : 100}%`;
    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx >= total - 1;

    const tagCls =
      step.tagType === 'ok'
        ? 'badge-success'
        : step.tagType === 'bad'
        ? 'badge-danger'
        : step.tagType === 'warn'
        ? 'badge-warn'
        : 'badge-primary';

    captionEl.innerHTML = `
      <div class="row-wrap" style="margin-bottom:4px;">
        <strong>${step.title}</strong>
        ${step.tag ? `<span class="badge ${tagCls}">${step.tag}</span>` : ''}
      </div>
      <div>${step.desc}</div>
    `;
    config.renderStep(stageEl, step, idx, total, presetId);
  }

  prevBtn.addEventListener('click', () => {
    stopPlay();
    if (idx > 0) {
      idx -= 1;
      draw();
    }
  });

  nextBtn.addEventListener('click', () => {
    stopPlay();
    if (idx < steps.length - 1) {
      idx += 1;
      draw();
    }
  });

  resetBtn.addEventListener('click', () => {
    stopPlay();
    idx = 0;
    draw();
  });

  playBtn.addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    if (idx >= steps.length - 1) idx = 0;
    playing = true;
    playBtn.textContent = '⏸ Tạm dừng';
    draw();
    activePlayTimer = setInterval(() => {
      if (!mountEl.isConnected) {
        stopPlay();
        return;
      }
      if (idx < steps.length - 1) {
        idx += 1;
        draw();
      } else {
        stopPlay();
      }
    }, config.speedMs || 1500);
  });

  mountEl.querySelectorAll('[data-sim-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopPlay();
      presetId = btn.getAttribute('data-sim-preset');
      mountEl.querySelectorAll('[data-sim-preset]').forEach((b) =>
        b.classList.toggle('active', b.getAttribute('data-sim-preset') === presetId)
      );
      steps = config.buildSteps(presetId);
      idx = 0;
      draw();
    });
  });

  draw();
}
