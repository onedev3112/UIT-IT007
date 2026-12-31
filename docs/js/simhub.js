import { escapeHtml } from './math.js?v=7';
import { SIM_REGISTRY, cleanupActiveSims } from './sims/index.js?v=7';

let hubState = {
  chapter: 'all',
  activeId: 'page-replace-ws'
};

export function setSimHubParams(params = {}) {
  if (params.chapter) hubState.chapter = params.chapter;
  if (params.simId) {
    const found = SIM_REGISTRY.find((s) => s.id === params.simId);
    if (found) {
      hubState.activeId = found.id;
      hubState.chapter = found.chapter;
    }
  }
}

export function renderSimHub(container, ctx) {
  const { navigate } = ctx;
  const chapters = [
    { id: 'all', label: `Tất cả (${SIM_REGISTRY.length})` },
    { id: 'ch0', label: 'Ch0 · Nền' },
    { id: 'ch4', label: 'Ch4 · CPU' },
    { id: 'ch5', label: 'Ch5 · Đồng bộ' },
    { id: 'ch6', label: 'Ch6 · Deadlock' },
    { id: 'ch7', label: 'Ch7 · Bộ nhớ' },
    { id: 'ch8', label: 'Ch8 · Bộ nhớ ảo' }
  ];

  const visible = SIM_REGISTRY.filter((s) => hubState.chapter === 'all' || s.chapter === hubState.chapter);
  let active = visible.find((s) => s.id === hubState.activeId) || visible[0] || SIM_REGISTRY[0];
  hubState.activeId = active.id;

  const pillsHtml = chapters
    .map(
      (c) =>
        `<button class="pill ${hubState.chapter === c.id ? 'active' : ''}" data-sim-ch="${c.id}" type="button">${escapeHtml(c.label)}</button>`
    )
    .join('');

  const listHtml = visible
    .map((s) => {
      const isAct = s.id === active.id;
      return `
        <button class="lesson-item ${isAct ? 'active' : ''}" data-sim-pick="${s.id}" type="button">
          <span class="lesson-check watched" aria-hidden="true" style="background:var(--primary-soft);border-color:var(--primary-border);color:var(--primary);">▶</span>
          <span class="lesson-item-body">
            <span class="lesson-item-top">
              <span>${escapeHtml(s.chapter.toUpperCase())}</span>
              <span>${escapeHtml(s.slideRef)}</span>
            </span>
            <span class="lesson-item-title">${escapeHtml(s.title)}</span>
          </span>
        </button>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="card" style="margin-bottom:14px;">
      <div class="row-between">
        <div>
          <h1 class="section-title" style="margin:0 0 4px;">Phòng Mô Phỏng Trực Quan (${SIM_REGISTRY.length} mô hình)</h1>
          <p class="soft" style="margin:0;">Khôi phục toàn bộ quy trình &amp; hiệu ứng chạy từng bước bị "đóng băng" khi chuyển slide PowerPoint/bài giảng sang PDF tĩnh.</p>
        </div>
      </div>
    </div>

    <div class="pill-row">${pillsHtml}</div>

    <div class="learn-shell">
      <aside class="lesson-sidebar">
        <div class="soft" style="font-weight:700;margin-bottom:6px;">Chọn mô hình tương tác:</div>
        <div class="lesson-list">${listHtml}</div>
      </aside>
      <div id="simHubStageWrap" style="min-width:0;max-width:100%;">
        <div id="simHubMount"></div>
        <div class="card mt-12" style="padding:12px 16px;">
          <div class="row-between">
            <span class="soft">Học kèm video &amp; slide PDF gốc của mô hình này:</span>
            <button class="btn btn-sm btn-soft" id="simOpenLessonBtn" type="button">🎬 Mở bài giảng liên quan</button>
          </div>
        </div>
      </div>
    </div>
  `;

  cleanupActiveSims();
  active.mount(container.querySelector('#simHubMount'));

  container.querySelectorAll('[data-sim-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hubState.chapter = btn.getAttribute('data-sim-ch');
      renderSimHub(container, ctx);
    });
  });

  container.querySelectorAll('[data-sim-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hubState.activeId = btn.getAttribute('data-sim-pick');
      renderSimHub(container, ctx);
      if (window.innerWidth < 860) {
        container.querySelector('#simHubStageWrap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  container.querySelector('#simOpenLessonBtn')?.addEventListener('click', () => {
    const firstLesson = active.lessonIds[0];
    navigate('learn', { chapter: active.chapter, lessonId: firstLesson, viewTab: 'sim' });
  });
}
