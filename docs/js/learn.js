import { Store } from './store.js?v=7';
import { escapeHtml, renderInline } from './math.js?v=7';
import { mountSlideViewer } from './pdfviewer.js?v=7';
import { getSimsForLesson, cleanupActiveSims } from './sims/index.js?v=7';

let learnState = {
  chapter: 'ch5',
  lessonId: 'ch5-0',
  search: '',
  viewTab: 'summary', // 'summary' | 'slides' | 'sim'
  simPickIdx: 0,
  slideStates: {} // { [lessonId]: { linkIdx, page, zoom } }
};

export function setLearnParams(params = {}, lessons = []) {
  if (params.chapter) learnState.chapter = params.chapter;
  if (params.lessonId) {
    const found = lessons.find((l) => l.id === params.lessonId);
    if (found) {
      learnState.lessonId = found.id;
      learnState.chapter = found.chapter;
      learnState.simPickIdx = 0;
    }
  } else if (params.chapter) {
    const first = lessons.find((l) => l.chapter === params.chapter);
    if (first) {
      learnState.lessonId = first.id;
      learnState.simPickIdx = 0;
    }
  }
  if (params.viewTab) learnState.viewTab = params.viewTab;
}

export function renderLearn(container, ctx) {
  const { lessonsData, allQuestions, navigate, showToast } = ctx;
  const chapters = lessonsData.chapters;
  const lessons = lessonsData.lessons;

  // Ensure valid active lesson
  let activeLesson = lessons.find((l) => l.id === learnState.lessonId);
  if (!activeLesson) {
    activeLesson = lessons.find((l) => l.id === Store.get().lastLessonId) || lessons.find((l) => l.chapter === 'ch5') || lessons[0];
    learnState.lessonId = activeLesson.id;
    learnState.chapter = activeLesson.chapter;
  }
  Store.setLastLesson(activeLesson.id);

  function buildListHtml() {
    const q = learnState.search.trim().toLowerCase();
    const visible = lessons.filter((l) => {
      const chMatch = learnState.chapter === 'all' || l.chapter === learnState.chapter;
      if (!chMatch) return false;
      if (!q) return true;
      const hay = `${l.code} ${l.title} ${l.slideRef} ${l.bigPicture} ${(l.keyPoints || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
    if (!visible.length) {
      return `
        <div class="empty-box">
          <p style="margin:0 0 8px;">Không tìm thấy bài giảng khớp từ khóa trong mục này.</p>
          ${learnState.chapter !== 'all' ? '<button class="btn btn-sm btn-soft" id="searchAllChBtn" type="button">Tìm trong tất cả 65 bài</button>' : ''}
        </div>
      `;
    }
    return visible
      .map((l) => {
        const isW = Store.isWatched(l.id);
        const isAct = l.id === activeLesson.id;
        return `
          <button class="lesson-item ${isAct ? 'active' : ''}" data-lesson-id="${l.id}" type="button">
            <span class="lesson-check ${isW ? 'watched' : ''}" aria-hidden="true">${isW ? '✓' : ''}</span>
            <span class="lesson-item-body">
              <span class="lesson-item-top">
                <span>Bài ${escapeHtml(l.code)}${getSimsForLesson(l.id).length ? ' · 🎮' : ''}</span>
                <span>${escapeHtml(l.duration)}</span>
              </span>
              <span class="lesson-item-title">${escapeHtml(l.title)}</span>
            </span>
          </button>
        `;
      })
      .join('');
  }

  function bindLessonListEvents() {
    container.querySelectorAll('[data-lesson-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        learnState.lessonId = btn.getAttribute('data-lesson-id');
        renderLearn(container, ctx);
        if (window.innerWidth < 860) {
          container.querySelector('#lessonDetail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
    container.querySelector('#searchAllChBtn')?.addEventListener('click', () => {
      learnState.chapter = 'all';
      renderLearn(container, ctx);
    });
  }

  const activeIdx = lessons.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = activeIdx > 0 ? lessons[activeIdx - 1] : null;
  const nextLesson = activeIdx < lessons.length - 1 ? lessons[activeIdx + 1] : null;
  const watched = Store.isWatched(activeLesson.id);
  const chObj = chapters.find((c) => c.id === activeLesson.chapter);
  const chQCount = allQuestions.filter((q) => q.chapter === activeLesson.chapter).length;

  const pillsHtml = [
    `<button class="pill ${learnState.chapter === 'all' ? 'active' : ''}" data-ch="all" type="button">Tất cả (${lessons.length})</button>`,
    ...chapters.map((c) => {
      const cnt = lessons.filter((l) => l.chapter === c.id).length;
      const doneCnt = lessons.filter((l) => l.chapter === c.id && Store.isWatched(l.id)).length;
      return `<button class="pill ${learnState.chapter === c.id ? 'active' : ''}" data-ch="${c.id}" type="button">${escapeHtml(c.shortTitle)} (${doneCnt}/${cnt})</button>`;
    })
  ].join('');

  const listHtml = buildListHtml();

  const videoHtml = activeLesson.youtubeId
    ? `
      <div class="video-wrap">
        <iframe
          src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeLesson.youtubeId)}?rel=0"
          title="${escapeHtml(activeLesson.title)}"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen>
        </iframe>
      </div>
    `
    : '';

  const keyPointsHtml = (activeLesson.keyPoints || [])
    .map((pt) => `<li>${renderInline(pt)}</li>`)
    .join('');

  const formulasHtml = activeLesson.formulas?.length
    ? `
      <div class="formula-box">
        <div class="callout-title">📐 Công thức &amp; Quy tắc tính</div>
        ${activeLesson.formulas.map((f) => `<div>${renderInline(f)}</div>`).join('')}
      </div>
    `
    : '';

  const trapsHtml = activeLesson.traps?.length
    ? `
      <div class="callout callout-warn">
        <div class="callout-title">⚠️ Bẫy đề thi &amp; Lưu ý slide gốc</div>
        <ul class="rich-list" style="margin-bottom:0;">
          ${activeLesson.traps.map((t) => `<li>${renderInline(t)}</li>`).join('')}
        </ul>
      </div>
    `
    : '';

  const activeSims = getSimsForLesson(activeLesson.id);
  if (learnState.viewTab === 'sim' && !activeSims.length) {
    learnState.viewTab = 'summary';
  }
  const safeSimIdx = activeSims.length ? Math.min(learnState.simPickIdx, activeSims.length - 1) : 0;

  const subTabsHtml = `
        <div class="lesson-subtabs" role="tablist" aria-label="Chế độ xem bài học">
          <button class="lesson-subtab ${learnState.viewTab === 'summary' ? 'active' : ''}" data-vtab="summary" role="tab" aria-selected="${learnState.viewTab === 'summary'}" type="button">📝 Tóm tắt</button>
          <button class="lesson-subtab ${learnState.viewTab === 'slides' ? 'active' : ''}" data-vtab="slides" role="tab" aria-selected="${learnState.viewTab === 'slides'}" type="button">📄 Slide PDF</button>
          ${activeSims.length ? `<button class="lesson-subtab ${learnState.viewTab === 'sim' ? 'active' : ''}" data-vtab="sim" role="tab" aria-selected="${learnState.viewTab === 'sim'}" type="button">🎮 Mô phỏng${activeSims.length > 1 ? ` (${activeSims.length})` : ''}</button>` : ''}
        </div>
  `;

  const simPanelHtml = activeSims.length > 1
    ? `
      <div class="pill-row" style="margin-bottom:10px;">
        ${activeSims.map((s, idx) => `<button class="pill ${idx === safeSimIdx ? 'active' : ''}" data-lsim="${idx}" type="button">🎮 ${escapeHtml(s.shortTitle || s.title)}</button>`).join('')}
      </div>
      <div id="lessonSimMount"></div>
    `
    : `<div id="lessonSimMount"></div>`;

  const tabBodyHtml =
    learnState.viewTab === 'slides'
      ? `<div id="slideViewerMount"></div>`
      : learnState.viewTab === 'sim'
        ? simPanelHtml
        : `
          <div class="callout callout-tip">
            <div class="callout-title">💡 Bức tranh lớn (hiểu nhanh)</div>
            <div>${renderInline(activeLesson.bigPicture)}</div>
          </div>

          <h2 class="section-title" style="margin-top:14px;">Kiến thức cốt lõi cần nhớ</h2>
          <ul class="rich-list">${keyPointsHtml}</ul>

          ${formulasHtml}
          ${trapsHtml}
        `;

  cleanupActiveSims();

  container.innerHTML = `
    <div class="pill-row">${pillsHtml}</div>

    <div class="learn-shell">
      <aside class="lesson-sidebar">
        <input id="lessonSearch" class="search-input" type="search" placeholder="Tìm bài, thuật ngữ (Banker, TLB…)" value="${escapeHtml(learnState.search)}">
        <div class="lesson-list" id="lessonList">${listHtml}</div>
      </aside>

      <article class="card" id="lessonDetail">
        <div class="lesson-header">
          <div>
            <div class="row-wrap">
              <span class="badge badge-primary">${escapeHtml(chObj?.code || '')} · Bài ${escapeHtml(activeLesson.code)}</span>
              <span class="badge">📄 ${escapeHtml(activeLesson.slideRef)}</span>
              <span class="badge">⏱ ${escapeHtml(activeLesson.duration)}</span>
            </div>
            <h1 class="lesson-title">${escapeHtml(activeLesson.title)}</h1>
          </div>
          <div class="row-wrap">
            <button class="btn btn-sm ${watched ? 'btn-success' : 'btn-primary'}" id="toggleWatchBtn" type="button">
              ${watched ? '✓ Đã xem bài này' : '○ Đánh dấu đã xem'}
            </button>
            ${activeLesson.youtubeId ? `<a class="btn btn-sm" href="https://www.youtube.com/watch?v=${encodeURIComponent(activeLesson.youtubeId)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">↗ Mở YouTube</a>` : ''}
          </div>
        </div>

        ${videoHtml}

        ${subTabsHtml}

        ${tabBodyHtml}

        <div class="lesson-footer-nav">
          <button class="btn btn-sm" id="prevLessonBtn" type="button" ${prevLesson ? '' : 'disabled'}>
            ← ${prevLesson ? `Bài ${escapeHtml(prevLesson.code)}` : 'Đầu lộ trình'}
          </button>
          ${chQCount ? `<button class="btn btn-sm btn-soft" id="practiceThisChBtn" type="button">📝 Luyện đề ${escapeHtml(chObj?.code || '')} (${chQCount} câu)</button>` : ''}
          <button class="btn btn-sm btn-primary" id="nextLessonBtn" type="button" ${nextLesson ? '' : 'disabled'}>
            ${nextLesson ? `Tiếp: Bài ${escapeHtml(nextLesson.code)} →` : 'Hết lộ trình'}
          </button>
        </div>
      </article>
    </div>
  `;

  container.querySelectorAll('[data-vtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = btn.getAttribute('data-vtab');
      if (nextTab === learnState.viewTab) return;
      learnState.viewTab = nextTab;
      renderLearn(container, ctx);
    });
  });

  if (learnState.viewTab === 'slides') {
    const mountEl = container.querySelector('#slideViewerMount');
    if (mountEl) {
      const firstLink = (activeLesson.slideLinks || [])[0];
      const vState = learnState.slideStates[activeLesson.id] || {
        linkIdx: 0,
        page: firstLink?.startPage || 1,
        zoom: 1
      };
      mountSlideViewer(mountEl, activeLesson, vState, (updated) => {
        learnState.slideStates[activeLesson.id] = updated;
      });
    }
  } else if (learnState.viewTab === 'sim' && activeSims.length) {
    container.querySelectorAll('[data-lsim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        learnState.simPickIdx = Number(btn.getAttribute('data-lsim')) || 0;
        renderLearn(container, ctx);
      });
    });
    const simMount = container.querySelector('#lessonSimMount');
    if (simMount) activeSims[safeSimIdx].mount(simMount);
  }

  container.querySelectorAll('[data-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      learnState.chapter = btn.getAttribute('data-ch');
      if (learnState.chapter !== 'all' && activeLesson.chapter !== learnState.chapter) {
        const first = lessons.find((l) => l.chapter === learnState.chapter);
        if (first) learnState.lessonId = first.id;
      }
      renderLearn(container, ctx);
    });
  });

  const searchInput = container.querySelector('#lessonSearch');
  const listEl = container.querySelector('#lessonList');
  searchInput?.addEventListener('input', (e) => {
    learnState.search = e.target.value;
    if (listEl) {
      listEl.innerHTML = buildListHtml();
      bindLessonListEvents();
    }
  });

  bindLessonListEvents();

  container.querySelector('#toggleWatchBtn')?.addEventListener('click', () => {
    const nowWatched = Store.toggleWatched(activeLesson.id);
    showToast(nowWatched ? `Đã đánh dấu xong bài ${activeLesson.code}` : `Đã bỏ đánh dấu bài ${activeLesson.code}`);
    renderLearn(container, ctx);
  });

  container.querySelector('#prevLessonBtn')?.addEventListener('click', () => {
    if (!prevLesson) return;
    learnState.lessonId = prevLesson.id;
    learnState.chapter = prevLesson.chapter;
    renderLearn(container, ctx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  container.querySelector('#nextLessonBtn')?.addEventListener('click', () => {
    if (!nextLesson) return;
    if (!Store.isWatched(activeLesson.id)) {
      Store.toggleWatched(activeLesson.id);
    }
    learnState.lessonId = nextLesson.id;
    learnState.chapter = nextLesson.chapter;
    renderLearn(container, ctx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  container.querySelector('#practiceThisChBtn')?.addEventListener('click', () => {
    navigate('practice', { mode: 'drill', chapter: activeLesson.chapter, autoStart: true });
  });
}
