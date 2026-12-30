import { Store } from './store.js';
import { escapeHtml } from './math.js';

export function renderDashboard(container, ctx) {
  const { lessonsData, allQuestions, navigate, showToast } = ctx;
  const state = Store.get();
  const chapters = lessonsData.chapters;
  const lessons = lessonsData.lessons;

  const watchedCount = lessons.filter((l) => Store.isWatched(l.id)).length;
  const videoPct = lessons.length ? Math.round((watchedCount / lessons.length) * 100) : 0;

  const qCounts = Store.getOverallQuestionCounts();
  const wrongIds = Store.getWrongQuestionIds();
  const accuracy = qCounts.answered ? Math.round((qCounts.correct / qCounts.answered) * 100) : 0;

  const lastLesson = lessons.find((l) => l.id === state.lastLessonId) || lessons.find((l) => l.chapter === 'ch5') || lessons[0];

  const chapterCardsHtml = chapters
    .map((ch) => {
      const chLessons = lessons.filter((l) => l.chapter === ch.id);
      const chWatched = chLessons.filter((l) => Store.isWatched(l.id)).length;
      const pct = chLessons.length ? Math.round((chWatched / chLessons.length) * 100) : 0;

      const chQs = allQuestions.filter((q) => q.chapter === ch.id);
      const chCorrect = chQs.filter((q) => Store.getQuestionStat(q.id)?.status === 'correct').length;
      const chWrong = chQs.filter((q) => Store.getQuestionStat(q.id)?.status === 'wrong').length;

      const badgeClass =
        ch.badge === 'Trọng tâm CK' ? 'badge-primary' : ch.badge === 'Bổ trợ CK' ? 'badge-warn' : 'badge';

      return `
        <div class="ch-card">
          <div class="ch-card-head">
            <div>
              <span class="badge ${badgeClass}">${escapeHtml(ch.badge)}</span>
              <h3 class="ch-card-title" style="margin-top:6px;">${escapeHtml(ch.code)} · ${escapeHtml(ch.title)}</h3>
            </div>
            <span class="badge">${escapeHtml(ch.source)}</span>
          </div>
          <p class="soft" style="margin:0;">${escapeHtml(ch.description)}</p>
          <div>
            <div class="row-between soft" style="margin-bottom:4px;">
              <span>Video đã xem: <strong>${chWatched}/${chLessons.length}</strong> (${pct}%)</span>
              ${chQs.length ? `<span>Câu hỏi: <strong style="color:var(--success)">${chCorrect}✓</strong> · <strong style="color:var(--danger)">${chWrong}✗</strong> / ${chQs.length}</span>` : '<span>Lý thuyết nền</span>'}
            </div>
            <div class="progress-track">
              <div class="progress-fill ${pct === 100 ? 'done' : ''}" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="ch-card-actions">
            <button class="btn btn-sm btn-soft" data-open-chapter="${ch.id}" type="button">🎬 Học chương này</button>
            ${chQs.length ? `<button class="btn btn-sm" data-practice-chapter="${ch.id}" type="button">📝 Luyện ${chQs.length} câu</button>` : ''}
          </div>
        </div>
      `;
    })
    .join('');

  const historyHtml = state.examHistory.length
    ? state.examHistory
        .slice(0, 8)
        .map((h) => {
          const dt = new Date(h.date);
          const dateStr = isNaN(dt.getTime())
            ? ''
            : `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')} ${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
          const pct = h.total ? Math.round((h.correct / h.total) * 100) : 0;
          return `
            <div class="history-row">
              <div>
                <strong>${escapeHtml(h.label)}</strong>
                <div class="soft">${dateStr} · ${h.mode === 'mock' ? 'Thi thử' : 'Luyện tập'}</div>
              </div>
              <span class="badge ${pct >= 70 ? 'badge-success' : pct >= 50 ? 'badge-warn' : 'badge-danger'}">
                ${h.correct}/${h.total} (${pct}%)
              </span>
            </div>
          `;
        })
        .join('')
    : '<div class="empty-box">Chưa có lượt thi thử nào. Hãy thử 1 đề chuẩn UIT để biết mức điểm hiện tại!</div>';

  container.innerHTML = `
    <section class="hero-banner">
      <h1>Ôn Thi Cuối Kỳ Hệ Điều Hành (IT007 · UIT)</h1>
      <p>Trọn bộ ${lessons.length} bài giảng đồng bộ slide Ch5–Ch8 &amp; Ch4 + ${allQuestions.length} câu hỏi chuẩn đề thi thật (đã loại Chương 9).</p>
      <div class="hero-actions">
        <button class="hero-btn" id="dashContinueBtn" type="button">▶ Học tiếp: ${escapeHtml(lastLesson.code)}</button>
        <button class="hero-btn hero-btn-ghost" id="dashMockBtn" type="button">⏱ Thi thử chuẩn UIT (60p)</button>
        ${wrongIds.length ? `<button class="hero-btn hero-btn-ghost" id="dashWrongBtn" type="button">🔁 Ôn ${wrongIds.length} câu từng sai</button>` : ''}
      </div>
    </section>

    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Bài giảng đã xem</div>
        <div class="kpi-value">${watchedCount}/${lessons.length}</div>
        <div class="kpi-sub">${videoPct}% lộ trình video</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Câu đã làm</div>
        <div class="kpi-value">${qCounts.answered}/${allQuestions.length}</div>
        <div class="kpi-sub">Độ chính xác hiện tại: ${accuracy}%</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Câu đang đúng</div>
        <div class="kpi-value" style="color:var(--success)">${qCounts.correct}</div>
        <div class="kpi-sub">Đã trả lời đúng lần gần nhất</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Sổ câu sai</div>
        <div class="kpi-value" style="color:${wrongIds.length ? 'var(--danger)' : 'var(--success)'}">${wrongIds.length}</div>
        <div class="kpi-sub">${wrongIds.length ? 'Cần làm lại cho chắc' : 'Sạch câu sai!'}</div>
      </div>
    </section>

    <section>
      <h2 class="section-title">Lộ trình theo chương</h2>
      <div class="chapter-progress-grid">${chapterCardsHtml}</div>
    </section>

    <section class="dash-two-col">
      <div class="card">
        <div class="row-between" style="margin-bottom:10px;">
          <h2 class="section-title mb-0">Lịch sử thi thử gần đây</h2>
          <button class="btn btn-sm btn-soft" id="dashGoExamBtn" type="button">Vào phòng thi</button>
        </div>
        <div class="history-list">${historyHtml}</div>
      </div>

      <div class="card">
        <h2 class="section-title">Đồng bộ Laptop ↔ Điện thoại</h2>
        <p class="soft" style="margin-top:0;">Tiến độ xem video, số câu đúng/sai và lịch sử điểm được lưu trực tiếp trên trình duyệt máy này. Dùng nút bên dưới để sao lưu hoặc chuyển sang thiết bị khác.</p>
        <div class="row-wrap mt-12">
          <button class="btn btn-sm btn-primary" id="exportBtn" type="button">⬇ Xuất tiến độ (.json)</button>
          <label class="btn btn-sm" for="importFileInput" style="margin:0;">⬆ Nhập tiến độ (.json)</label>
          <input id="importFileInput" type="file" accept="application/json,.json" hidden>
        </div>
        <div class="mt-16" style="padding-top:12px;border-top:1px solid var(--border);">
          <button class="btn btn-sm" id="resetBtn" type="button" style="color:var(--danger);border-color:var(--danger-border);">🗑 Đặt lại toàn bộ tiến độ</button>
        </div>
      </div>
    </section>
  `;

  container.querySelector('#dashContinueBtn')?.addEventListener('click', () => {
    navigate('learn', { chapter: lastLesson.chapter, lessonId: lastLesson.id });
  });

  container.querySelector('#dashMockBtn')?.addEventListener('click', () => {
    navigate('practice', { mode: 'mock' });
  });

  container.querySelector('#dashGoExamBtn')?.addEventListener('click', () => {
    navigate('practice', { mode: 'mock' });
  });

  container.querySelector('#dashWrongBtn')?.addEventListener('click', () => {
    navigate('practice', { mode: 'drill', onlyWrong: true });
  });

  container.querySelectorAll('[data-open-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = btn.getAttribute('data-open-chapter');
      const firstUnwatched = lessons.find((l) => l.chapter === ch && !Store.isWatched(l.id)) || lessons.find((l) => l.chapter === ch);
      navigate('learn', { chapter: ch, lessonId: firstUnwatched?.id });
    });
  });

  container.querySelectorAll('[data-practice-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = btn.getAttribute('data-practice-chapter');
      navigate('practice', { mode: 'drill', chapter: ch, autoStart: true });
    });
  });

  container.querySelector('#exportBtn')?.addEventListener('click', () => {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `it007-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp sao lưu tiến độ JSON!');
  });

  container.querySelector('#importFileInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      Store.importJSON(text);
      showToast('Đã khôi phục tiến độ thành công!');
      renderDashboard(container, ctx);
    } catch (err) {
      showToast('Lỗi nhập tệp: ' + err.message);
    } finally {
      e.target.value = '';
    }
  });

  container.querySelector('#resetBtn')?.addEventListener('click', () => {
    if (!window.confirm('Xóa toàn bộ tiến độ xem video và lịch sử làm bài trên máy này?')) return;
    Store.resetAll();
    showToast('Đã đặt lại tiến độ về 0.');
    renderDashboard(container, ctx);
  });
}
