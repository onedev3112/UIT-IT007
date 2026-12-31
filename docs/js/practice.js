import { Store } from './store.js?v=7';
import { escapeHtml, renderInline, renderRichText, matchAccepted } from './math.js?v=7';

const TYPE_LABELS = {
  mcq: 'Trắc nghiệm',
  tf: 'Đúng / Sai',
  fill: 'Điền từ EN',
  essay: 'Tự luận'
};

const CHAPTER_LABELS = {
  ch4: 'Ch4 · Định thời CPU',
  ch5: 'Ch5 · Đồng bộ hóa',
  ch6: 'Ch6 · Deadlock',
  ch7: 'Ch7 · Quản lý bộ nhớ',
  ch8: 'Ch8 · Bộ nhớ ảo'
};

let pState = {
  mode: 'drill', // 'drill' | 'mock'
  // Drill filters
  chapter: 'all',
  type: 'all',
  source: 'all', // 'all' | 'real' | 'extra'
  onlyWrong: false,
  shuffle: false,
  // Active drill session
  drillActive: false,
  drillList: [],
  drillIdx: 0,
  drillAnswers: {}, // { [qId]: { submitted, userVal, autoResults, selfGrade, isCorrect, scratch } }
  // Active mock exam session
  mockIncludeCh4: true,
  mockActive: false,
  mockSubmitted: false,
  mockLabel: '',
  mockList: [],
  mockIdx: 0,
  mockAnswers: {}, // { [qId]: { userVal, autoVals, scratch, selfGrade } }
  mockTimeLeft: 3600,
  mockTotalTime: 3600,
  mockTimerId: null,
  mockShowNav: false,
  mockAttemptId: null
};

export function stopMockTimer() {
  if (pState.mockTimerId) {
    clearInterval(pState.mockTimerId);
    pState.mockTimerId = null;
  }
}

export function setPracticeParams(params = {}, allQuestions = []) {
  if (params.mode) pState.mode = params.mode;
  if (params.chapter !== undefined) pState.chapter = params.chapter;
  if (params.type !== undefined) pState.type = params.type;
  if (params.onlyWrong !== undefined) pState.onlyWrong = !!params.onlyWrong;

  if (params.onlyWrong || params.autoStart) {
    pState.mode = 'drill';
    startDrillSession(allQuestions);
  }
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getFilteredDrillPool(allQuestions) {
  const wrongSet = new Set(Store.getWrongQuestionIds());
  return allQuestions.filter((q) => {
    if (pState.chapter !== 'all' && q.chapter !== pState.chapter) return false;
    if (pState.type !== 'all' && q.type !== pState.type) return false;
    if (pState.source === 'real' && !q.examCode) return false;
    if (pState.source === 'extra' && q.examCode) return false;
    if (pState.onlyWrong && !wrongSet.has(q.id)) return false;
    return true;
  });
}

function startDrillSession(allQuestions, customList = null) {
  const pool = customList || getFilteredDrillPool(allQuestions);
  pState.drillList = pState.shuffle && !customList ? shuffleArray(pool) : [...pool];
  pState.drillIdx = 0;
  pState.drillAnswers = {};
  pState.drillActive = true;
}

function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function evaluateQuestion(q, ansObj) {
  if (!ansObj) return { answered: false, isCorrect: false, autoResults: [] };

  if (q.type === 'mcq' || q.type === 'tf') {
    const val = ansObj.userVal || '';
    if (!val) return { answered: false, isCorrect: false, autoResults: [] };
    return { answered: true, isCorrect: val === q.answer, autoResults: [] };
  }

  if (q.type === 'fill') {
    const val = (ansObj.userVal || '').trim();
    if (!val) return { answered: false, isCorrect: false, autoResults: [] };
    const ok = matchAccepted(val, q.acceptedAnswers || []);
    return { answered: true, isCorrect: ok, autoResults: [] };
  }

  if (q.type === 'essay') {
    const fields = q.autoFields || [];
    const autoVals = ansObj.autoVals || [];
    const autoResults = fields.map((f, idx) => matchAccepted(autoVals[idx] || '', f.accepted || []));
    const hasAutoInput = autoVals.some((v) => String(v || '').trim().length > 0);
    const hasScratch = String(ansObj.scratch || '').trim().length > 0;
    const answered = hasAutoInput || hasScratch || ansObj.selfGrade !== undefined;

    if (ansObj.selfGrade === true || ansObj.selfGrade === false) {
      return { answered: true, isCorrect: ansObj.selfGrade, autoResults };
    }
    if (fields.length > 0) {
      return { answered, isCorrect: autoResults.length > 0 && autoResults.every(Boolean), autoResults };
    }
    return { answered, isCorrect: false, autoResults, needsSelfGrade: true };
  }

  return { answered: false, isCorrect: false, autoResults: [] };
}

function renderQuestionMeta(q) {
  const stat = Store.getQuestionStat(q.id);
  const statusBadge =
    stat?.status === 'correct'
      ? '<span class="badge badge-success">Đã đúng</span>'
      : stat?.status === 'wrong'
      ? '<span class="badge badge-danger">Từng sai</span>'
      : '';
  return `
    <div class="q-meta">
      <span class="badge badge-primary">${escapeHtml(CHAPTER_LABELS[q.chapter] || q.chapter)}</span>
      <span class="badge">${escapeHtml(TYPE_LABELS[q.type] || q.type)}</span>
      <span class="badge">${escapeHtml(q.origin || '')}</span>
      ${q.sourceRef ? `<span class="badge">📄 ${escapeHtml(q.sourceRef)}</span>` : ''}
      ${statusBadge}
    </div>
  `;
}

// ==================== DRILL MODE RENDER ====================
function renderDrillSetup(container, ctx) {
  const { allQuestions, showToast } = ctx;
  const wrongCount = Store.getWrongQuestionIds().length;
  const pool = getFilteredDrillPool(allQuestions);

  container.innerHTML = `
    <div class="card">
      <div class="row-between" style="margin-bottom:12px;">
        <h2 class="section-title mb-0">Luyện tập chấm ngay theo bộ lọc</h2>
        <span class="badge badge-primary">${pool.length} câu phù hợp</span>
      </div>

      <div class="filter-grid">
        <div>
          <label class="field-label" for="fChapter">Chương</label>
          <select id="fChapter" class="select-input">
            <option value="all" ${pState.chapter === 'all' ? 'selected' : ''}>Tất cả (Ch4–Ch8)</option>
            ${Object.entries(CHAPTER_LABELS)
              .map(([k, v]) => `<option value="${k}" ${pState.chapter === k ? 'selected' : ''}>${escapeHtml(v)}</option>`)
              .join('')}
          </select>
        </div>
        <div>
          <label class="field-label" for="fType">Dạng câu hỏi</label>
          <select id="fType" class="select-input">
            <option value="all" ${pState.type === 'all' ? 'selected' : ''}>Tất cả 4 dạng</option>
            ${Object.entries(TYPE_LABELS)
              .map(([k, v]) => `<option value="${k}" ${pState.type === k ? 'selected' : ''}>${escapeHtml(v)}</option>`)
              .join('')}
          </select>
        </div>
        <div>
          <label class="field-label" for="fSource">Nguồn câu hỏi</label>
          <select id="fSource" class="select-input">
            <option value="all" ${pState.source === 'all' ? 'selected' : ''}>Đề thật + Tự soạn</option>
            <option value="real" ${pState.source === 'real' ? 'selected' : ''}>Chỉ 6 đề cuối kỳ thật (2020–2025)</option>
            <option value="extra" ${pState.source === 'extra' ? 'selected' : ''}>Chỉ câu tự soạn bổ trợ</option>
          </select>
        </div>
      </div>

      <div class="row-wrap mt-12">
        <label class="pill ${pState.onlyWrong ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="fOnlyWrong" type="checkbox" ${pState.onlyWrong ? 'checked' : ''} style="accent-color:currentColor;">
          Chỉ câu từng sai (${wrongCount})
        </label>
        <label class="pill ${pState.shuffle ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="fShuffle" type="checkbox" ${pState.shuffle ? 'checked' : ''} style="accent-color:currentColor;">
          Trộn thứ tự ngẫu nhiên
        </label>
      </div>

      <div class="row-wrap mt-16">
        <button class="btn btn-primary" id="startDrillBtn" type="button" ${pool.length ? '' : 'disabled'}>
          ▶ Bắt đầu luyện (${pool.length} câu)
        </button>
        ${wrongCount ? `<button class="btn btn-warn" id="quickWrongBtn" type="button">🔁 Ôn nhanh ${wrongCount} câu sai</button>` : ''}
      </div>
    </div>
  `;

  container.querySelector('#fChapter')?.addEventListener('change', (e) => {
    pState.chapter = e.target.value;
    renderPractice(ctx.rootEl, ctx);
  });
  container.querySelector('#fType')?.addEventListener('change', (e) => {
    pState.type = e.target.value;
    renderPractice(ctx.rootEl, ctx);
  });
  container.querySelector('#fSource')?.addEventListener('change', (e) => {
    pState.source = e.target.value;
    renderPractice(ctx.rootEl, ctx);
  });
  container.querySelector('#fOnlyWrong')?.addEventListener('change', (e) => {
    pState.onlyWrong = e.target.checked;
    renderPractice(ctx.rootEl, ctx);
  });
  container.querySelector('#fShuffle')?.addEventListener('change', (e) => {
    pState.shuffle = e.target.checked;
    renderPractice(ctx.rootEl, ctx);
  });
  container.querySelector('#startDrillBtn')?.addEventListener('click', () => {
    if (!pool.length) {
      showToast('Không có câu hỏi nào khớp bộ lọc.');
      return;
    }
    startDrillSession(allQuestions);
    renderPractice(ctx.rootEl, ctx);
  });
  container.querySelector('#quickWrongBtn')?.addEventListener('click', () => {
    pState.chapter = 'all';
    pState.type = 'all';
    pState.source = 'all';
    pState.onlyWrong = true;
    startDrillSession(allQuestions);
    renderPractice(ctx.rootEl, ctx);
  });
}

function renderDrillActive(container, ctx) {
  const { showToast } = ctx;
  const list = pState.drillList;
  if (!list.length) {
    pState.drillActive = false;
    renderPractice(ctx.rootEl, ctx);
    return;
  }

  const q = list[pState.drillIdx];
  const ans = pState.drillAnswers[q.id] || { submitted: false, userVal: '', autoVals: [], scratch: '', selfGrade: undefined };
  const ev = ans.submitted ? evaluateQuestion(q, ans) : null;

  let okCount = 0;
  let badCount = 0;
  for (const item of list) {
    const a = pState.drillAnswers[item.id];
    if (a?.submitted) {
      if (a.isCorrect) okCount++;
      else badCount++;
    }
  }

  let interactionHtml = '';
  if (q.type === 'mcq') {
    interactionHtml = `
      <div class="options-list">
        ${(q.options || [])
          .map((opt) => {
            const letter = opt.trim().slice(0, 1).toUpperCase();
            let cls = '';
            if (ans.submitted) {
              if (letter === q.answer) cls = 'correct';
              else if (letter === ans.userVal && letter !== q.answer) cls = 'wrong';
            } else if (letter === ans.userVal) {
              cls = 'selected';
            }
            return `<button class="option-btn ${cls}" data-opt="${letter}" type="button" ${ans.submitted ? 'disabled' : ''}>${renderInline(opt)}</button>`;
          })
          .join('')}
      </div>
    `;
  } else if (q.type === 'tf') {
    interactionHtml = `
      <div class="tf-row">
        ${['Đúng', 'Sai']
          .map((val) => {
            let cls = '';
            if (ans.submitted) {
              if (val === q.answer) cls = 'correct';
              else if (val === ans.userVal && val !== q.answer) cls = 'wrong';
            } else if (val === ans.userVal) {
              cls = 'selected';
            }
            return `<button class="option-btn ${cls}" data-tf="${val}" type="button" style="text-align:center;font-weight:700;" ${ans.submitted ? 'disabled' : ''}>${val}</button>`;
          })
          .join('')}
      </div>
    `;
  } else if (q.type === 'fill') {
    interactionHtml = `
      <form id="fillForm" class="row-wrap" style="align-items:stretch;">
        <input id="fillInput" class="fill-input" type="text" style="flex:1;min-width:200px;" placeholder="Nhập thuật ngữ tiếng Anh (1–3 từ)…" value="${escapeHtml(ans.userVal || '')}" ${ans.submitted ? 'disabled' : ''} autocomplete="off">
        ${ans.submitted ? '' : '<button class="btn btn-primary" type="submit">Kiểm tra</button>'}
      </form>
    `;
  } else if (q.type === 'essay') {
    const fields = q.autoFields || [];
    const autoVals = ans.autoVals || [];
    interactionHtml = `
      ${
        fields.length
          ? `
        <div class="essay-auto-grid">
          ${fields
            .map((f, idx) => {
              const statusTag =
                ans.submitted && ev
                  ? ev.autoResults[idx]
                    ? '<span style="color:var(--success);font-weight:700;"> ✓ Khớp</span>'
                    : `<span style="color:var(--danger);font-weight:700;"> ✗ Chuẩn: ${escapeHtml(f.accepted[0])}</span>`
                  : '';
              return `
                <div>
                  <label class="field-label">${escapeHtml(f.label)}${statusTag}</label>
                  <input class="fill-input essay-auto-input" data-auto-idx="${idx}" type="text" placeholder="${escapeHtml(f.placeholder || '')}" value="${escapeHtml(autoVals[idx] || '')}" ${ans.submitted ? 'disabled' : ''}>
                </div>
              `;
            })
            .join('')}
        </div>
      `
          : ''
      }
      <label class="field-label">Khung nháp / trình bày tự luận (tùy chọn)</label>
      <textarea id="essayScratch" class="essay-textarea" placeholder="Ghi nháp các bước giải hoặc ý trình bày của bạn…" ${ans.submitted ? 'disabled' : ''}>${escapeHtml(ans.scratch || '')}</textarea>
      ${
        ans.submitted
          ? ''
          : `<div class="mt-12"><button class="btn btn-primary" id="checkEssayBtn" type="button">Kiểm tra &amp; Xem lời giải từng bước</button></div>`
      }
    `;
  }

  let feedbackHtml = '';
  if (ans.submitted) {
    if (q.type === 'essay') {
      const selfCls = ans.selfGrade === true ? 'ok' : ans.selfGrade === false ? 'bad' : '';
      feedbackHtml = `
        <div class="feedback-box ${selfCls}">
          <div class="feedback-head">📘 Lời giải chi tiết từng bước</div>
          <div>${renderRichText(q.solution || q.explanation || '')}</div>
          <div class="row-wrap mt-12" style="padding-top:10px;border-top:1px solid var(--border);">
            <span class="soft" style="font-weight:600;">Tự chấm phần trình bày của bạn:</span>
            <button class="btn btn-sm ${ans.selfGrade === true ? 'btn-success' : ''}" id="selfMarkOk" type="button">✓ Đã làm đúng / hiểu</button>
            <button class="btn btn-sm ${ans.selfGrade === false ? 'btn-danger' : ''}" id="selfMarkBad" type="button">✗ Sai / lưu sổ câu sai</button>
          </div>
        </div>
      `;
    } else {
      const isOk = ans.isCorrect;
      const rightLabel = q.type === 'fill' ? q.displayAnswer : q.answer;
      feedbackHtml = `
        <div class="feedback-box ${isOk ? 'ok' : 'bad'}">
          <div class="feedback-head">${isOk ? '✅ Chính xác!' : `❌ Chưa đúng — Đáp án chuẩn: ${escapeHtml(rightLabel)}`}</div>
          <div>${renderRichText(q.explanation || '')}</div>
        </div>
      `;
    }
  }

  const navDots = list
    .map((item, idx) => {
      const a = pState.drillAnswers[item.id];
      const cls = [
        idx === pState.drillIdx ? 'current' : '',
        a?.submitted ? (a.isCorrect ? 'res-ok' : 'res-bad') : ''
      ]
        .filter(Boolean)
        .join(' ');
      return `<button class="q-nav-dot ${cls}" data-jump="${idx}" type="button">${idx + 1}</button>`;
    })
    .join('');

  container.innerHTML = `
    <div class="card" style="padding:12px 16px;margin-bottom:12px;">
      <div class="row-between">
        <div class="row-wrap">
          <button class="btn btn-sm" id="exitDrillBtn" type="button">← Đổi bộ lọc</button>
          <span class="badge badge-primary">Câu ${pState.drillIdx + 1} / ${list.length}</span>
        </div>
        <div class="row-wrap">
          <span class="badge badge-success">Đúng: ${okCount}</span>
          <span class="badge badge-danger">Sai: ${badCount}</span>
        </div>
      </div>
    </div>

    <div class="question-card">
      ${renderQuestionMeta(q)}
      <div class="q-prompt">${renderRichText(q.prompt)}</div>
      ${interactionHtml}
      ${feedbackHtml}
      <div class="lesson-footer-nav">
        <button class="btn btn-sm" id="drillPrevBtn" type="button" ${pState.drillIdx > 0 ? '' : 'disabled'}>← Câu trước</button>
        ${ans.submitted ? `<button class="btn btn-sm" id="retryQBtn" type="button">↻ Làm lại câu này</button>` : ''}
        <button class="btn btn-sm btn-primary" id="drillNextBtn" type="button" ${pState.drillIdx < list.length - 1 ? '' : 'disabled'}>Câu tiếp →</button>
      </div>
    </div>

    <div class="card mt-12">
      <div class="soft" style="font-weight:700;">Chuyển nhanh câu hỏi:</div>
      <div class="q-nav-grid">${navDots}</div>
    </div>
  `;

  container.querySelector('#exitDrillBtn')?.addEventListener('click', () => {
    pState.drillActive = false;
    renderPractice(ctx.rootEl, ctx);
  });

  // MCQ submit
  container.querySelectorAll('[data-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-opt');
      const isCorrect = val === q.answer;
      pState.drillAnswers[q.id] = { submitted: true, userVal: val, isCorrect };
      Store.recordAnswer(q.id, isCorrect, val);
      renderPractice(ctx.rootEl, ctx);
    });
  });

  // TF submit
  container.querySelectorAll('[data-tf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-tf');
      const isCorrect = val === q.answer;
      pState.drillAnswers[q.id] = { submitted: true, userVal: val, isCorrect };
      Store.recordAnswer(q.id, isCorrect, val);
      renderPractice(ctx.rootEl, ctx);
    });
  });

  // Fill submit
  container.querySelector('#fillForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (container.querySelector('#fillInput')?.value || '').trim();
    if (!val) {
      showToast('Hãy nhập câu trả lời trước khi kiểm tra.');
      return;
    }
    const isCorrect = matchAccepted(val, q.acceptedAnswers || []);
    pState.drillAnswers[q.id] = { submitted: true, userVal: val, isCorrect };
    Store.recordAnswer(q.id, isCorrect, val);
    renderPractice(ctx.rootEl, ctx);
  });

  // Essay submit
  container.querySelector('#checkEssayBtn')?.addEventListener('click', () => {
    const autoVals = [];
    container.querySelectorAll('.essay-auto-input').forEach((inp) => {
      autoVals[Number(inp.getAttribute('data-auto-idx'))] = inp.value;
    });
    const scratch = container.querySelector('#essayScratch')?.value || '';
    const tempAns = { submitted: true, autoVals, scratch };
    const evalRes = evaluateQuestion(q, tempAns);
    const initialGrade = (q.autoFields || []).length > 0 ? evalRes.isCorrect : undefined;
    pState.drillAnswers[q.id] = {
      ...tempAns,
      selfGrade: initialGrade,
      isCorrect: initialGrade === true
    };
    if (initialGrade !== undefined) {
      Store.recordAnswer(q.id, initialGrade, autoVals.join(' | '));
    }
    renderPractice(ctx.rootEl, ctx);
  });

  container.querySelector('#selfMarkOk')?.addEventListener('click', () => {
    pState.drillAnswers[q.id].selfGrade = true;
    pState.drillAnswers[q.id].isCorrect = true;
    Store.recordAnswer(q.id, true, 'self-ok');
    showToast('Đã ghi nhận câu tự luận: Đúng ✓');
    renderPractice(ctx.rootEl, ctx);
  });

  container.querySelector('#selfMarkBad')?.addEventListener('click', () => {
    pState.drillAnswers[q.id].selfGrade = false;
    pState.drillAnswers[q.id].isCorrect = false;
    Store.recordAnswer(q.id, false, 'self-wrong');
    showToast('Đã lưu vào Sổ câu sai để ôn lại.');
    renderPractice(ctx.rootEl, ctx);
  });

  container.querySelector('#retryQBtn')?.addEventListener('click', () => {
    delete pState.drillAnswers[q.id];
    renderPractice(ctx.rootEl, ctx);
  });

  container.querySelector('#drillPrevBtn')?.addEventListener('click', () => {
    if (pState.drillIdx > 0) {
      pState.drillIdx--;
      renderPractice(ctx.rootEl, ctx);
    }
  });

  container.querySelector('#drillNextBtn')?.addEventListener('click', () => {
    if (pState.drillIdx < list.length - 1) {
      pState.drillIdx++;
      renderPractice(ctx.rootEl, ctx);
    }
  });

  container.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pState.drillIdx = Number(btn.getAttribute('data-jump'));
      renderPractice(ctx.rootEl, ctx);
    });
  });
}

// ==================== MOCK EXAM MODE ====================
function buildRandomUITMock(allQuestions, includeCh4) {
  const allowed = allQuestions.filter((q) => includeCh4 || q.chapter !== 'ch4');
  const mcqs = shuffleArray(allowed.filter((q) => q.type === 'mcq')).slice(0, 20);
  const tfs = shuffleArray(allowed.filter((q) => q.type === 'tf')).slice(0, 4);
  const fills = shuffleArray(allowed.filter((q) => q.type === 'fill')).slice(0, 2);
  const essays = shuffleArray(allowed.filter((q) => q.type === 'essay')).slice(0, 2);
  return [...mcqs, ...tfs, ...fills, ...essays];
}

function startMockCountdown(ctx) {
  stopMockTimer();
  pState.mockTimerId = setInterval(() => {
    pState.mockTimeLeft -= 1;
    const pill = document.getElementById('mockTimerPill');
    if (pill) {
      pill.textContent = '⏱ ' + formatTimer(pState.mockTimeLeft);
      if (pState.mockTimeLeft <= 300) pill.classList.add('urgent');
    }
    if (pState.mockTimeLeft <= 0) {
      submitMockExam(ctx, true);
    }
  }, 1000);
}

function startMockExam(label, list, durationMinutes, ctx) {
  stopMockTimer();
  pState.mockActive = true;
  pState.mockSubmitted = false;
  pState.mockLabel = label;
  pState.mockList = list;
  pState.mockIdx = 0;
  pState.mockAnswers = {};
  pState.mockTotalTime = durationMinutes * 60;
  pState.mockTimeLeft = durationMinutes * 60;
  pState.mockShowNav = false;
  pState.mockAttemptId = null;

  startMockCountdown(ctx);
  renderPractice(ctx.rootEl, ctx);
}

function submitMockExam(ctx, autoTimeUp = false) {
  stopMockTimer();
  pState.mockSubmitted = true;

  let correct = 0;
  const wrongIds = [];
  for (const q of pState.mockList) {
    const ev = evaluateQuestion(q, pState.mockAnswers[q.id]);
    if (ev.isCorrect) {
      correct += 1;
      Store.recordAnswer(q.id, true, 'mock-ok');
    } else {
      wrongIds.push(q.id);
      Store.recordAnswer(q.id, false, 'mock-wrong');
    }
  }

  pState.mockAttemptId = Store.addExamAttempt({
    label: pState.mockLabel,
    mode: 'mock',
    correct,
    total: pState.mockList.length,
    durationSec: pState.mockTotalTime - Math.max(0, pState.mockTimeLeft),
    wrongIds
  });

  if (autoTimeUp) {
    ctx.showToast('Hết giờ! Hệ thống đã tự động nộp bài.');
  } else {
    ctx.showToast(`Đã nộp bài: ${correct}/${pState.mockList.length} câu đúng.`);
  }
  renderPractice(ctx.rootEl, ctx);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderMockLobby(container, ctx) {
  const { allQuestions, examsMeta } = ctx;

  const realExamCards = examsMeta
    .map((ex) => {
      const qs = allQuestions.filter((q) => q.examCode === ex.code);
      const mcqN = qs.filter((q) => q.type === 'mcq').length;
      const tfN = qs.filter((q) => q.type === 'tf').length;
      const fillN = qs.filter((q) => q.type === 'fill').length;
      const essayN = qs.filter((q) => q.type === 'essay').length;
      const parts = [
        mcqN ? `${mcqN} TN` : '',
        tfN ? `${tfN} Đ/S` : '',
        fillN ? `${fillN} Điền từ` : '',
        essayN ? `${essayN} Tự luận` : ''
      ]
        .filter(Boolean)
        .join(' · ');

      return `
        <div class="preset-card">
          <div>
            <div class="row-between" style="margin-bottom:6px;">
              <span class="badge badge-primary">${escapeHtml(ex.code)}</span>
              <span class="badge">⏱ ${ex.durationMin} phút</span>
            </div>
            <h3>${escapeHtml(ex.title)}</h3>
            <p class="soft" style="margin:4px 0 0;">${parts}${ex.excludedCh9 ? ` · <em>Đã lọc bỏ ${ex.excludedCh9} câu Ch9</em>` : ''}${ex.excludedAmbiguous ? ` · <em>Bỏ ${ex.excludedAmbiguous} câu lỗi đề gốc</em>` : ''}</p>
          </div>
          <div>
            <button class="btn btn-sm btn-soft" data-start-real="${ex.code}" type="button">Bắt đầu làm đề này (${qs.length} câu)</button>
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="card">
      <div class="row-between">
        <div>
          <span class="badge badge-primary">Khuyên dùng</span>
          <h2 class="section-title" style="margin-top:6px;">Đề thi thử trộn ngẫu nhiên chuẩn form UIT (60 phút)</h2>
          <p class="soft" style="margin:0;">Trộn ngẫu nhiên 20 câu Trắc nghiệm + 4 ý Đúng/Sai + 2 câu Điền từ tiếng Anh + 2 câu Tự luận từ toàn bộ ngân hàng (đã bỏ Chương 9).</p>
        </div>
      </div>
      <div class="row-wrap mt-12">
        <label class="pill ${pState.mockIncludeCh4 ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="mockCh4Toggle" type="checkbox" ${pState.mockIncludeCh4 ? 'checked' : ''} style="accent-color:currentColor;">
          Bao gồm câu hỏi Chương 4 (Định thời CPU)
        </label>
        <button class="btn btn-primary" id="startRandomMockBtn" type="button">⏱ Bắt đầu Thi thử 60 phút</button>
      </div>
    </div>

    <div class="mt-16">
      <h2 class="section-title">Hoặc làm trực tiếp 6 đề cuối kỳ thật UIT (2020–2025)</h2>
      <div class="exam-preset-grid">${realExamCards}</div>
    </div>
  `;

  container.querySelector('#mockCh4Toggle')?.addEventListener('change', (e) => {
    pState.mockIncludeCh4 = e.target.checked;
    renderPractice(ctx.rootEl, ctx);
  });

  container.querySelector('#startRandomMockBtn')?.addEventListener('click', () => {
    const list = buildRandomUITMock(allQuestions, pState.mockIncludeCh4);
    const label = pState.mockIncludeCh4 ? 'Đề thi thử chuẩn UIT (Ch4–Ch8)' : 'Đề thi thử chuẩn UIT (Ch5–Ch8)';
    startMockExam(label, list, 60, ctx);
  });

  container.querySelectorAll('[data-start-real]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-start-real');
      const ex = examsMeta.find((x) => x.code === code);
      const list = allQuestions.filter((q) => q.examCode === code);
      startMockExam(`Đề thật ${code}`, list, ex?.durationMin || 75, ctx);
    });
  });
}

function saveCurrentMockInputs(container, q) {
  if (!q) return;
  if (!pState.mockAnswers[q.id]) pState.mockAnswers[q.id] = { userVal: '', autoVals: [], scratch: '' };
  if (q.type === 'fill') {
    const inp = container.querySelector('#mockFillInput');
    if (inp) pState.mockAnswers[q.id].userVal = inp.value;
  } else if (q.type === 'essay') {
    const autoVals = [...(pState.mockAnswers[q.id].autoVals || [])];
    container.querySelectorAll('.mock-essay-auto').forEach((inp) => {
      autoVals[Number(inp.getAttribute('data-auto-idx'))] = inp.value;
    });
    pState.mockAnswers[q.id].autoVals = autoVals;
    const sc = container.querySelector('#mockEssayScratch');
    if (sc) pState.mockAnswers[q.id].scratch = sc.value;
  }
}

function renderMockActive(container, ctx) {
  const list = pState.mockList;
  const q = list[pState.mockIdx];
  const ans = pState.mockAnswers[q.id] || { userVal: '', autoVals: [], scratch: '' };

  let answeredCount = 0;
  for (const item of list) {
    if (evaluateQuestion(item, pState.mockAnswers[item.id]).answered) answeredCount++;
  }

  let bodyHtml = '';
  if (q.type === 'mcq') {
    bodyHtml = `
      <div class="options-list">
        ${(q.options || [])
          .map((opt) => {
            const letter = opt.trim().slice(0, 1).toUpperCase();
            return `<button class="option-btn ${ans.userVal === letter ? 'selected' : ''}" data-mopt="${letter}" type="button">${renderInline(opt)}</button>`;
          })
          .join('')}
      </div>
    `;
  } else if (q.type === 'tf') {
    bodyHtml = `
      <div class="tf-row">
        ${['Đúng', 'Sai']
          .map(
            (v) =>
              `<button class="option-btn ${ans.userVal === v ? 'selected' : ''}" data-mtf="${v}" type="button" style="text-align:center;font-weight:700;">${v}</button>`
          )
          .join('')}
      </div>
    `;
  } else if (q.type === 'fill') {
    bodyHtml = `
      <input id="mockFillInput" class="fill-input" type="text" placeholder="Nhập thuật ngữ tiếng Anh (1–3 từ)…" value="${escapeHtml(ans.userVal || '')}" autocomplete="off">
    `;
  } else if (q.type === 'essay') {
    const fields = q.autoFields || [];
    const autoVals = ans.autoVals || [];
    bodyHtml = `
      ${
        fields.length
          ? `
        <div class="essay-auto-grid">
          ${fields
            .map(
              (f, idx) => `
              <div>
                <label class="field-label">${escapeHtml(f.label)}</label>
                <input class="fill-input mock-essay-auto" data-auto-idx="${idx}" type="text" placeholder="${escapeHtml(f.placeholder || '')}" value="${escapeHtml(autoVals[idx] || '')}">
              </div>
            `
            )
            .join('')}
        </div>
      `
          : ''
      }
      <label class="field-label">Phần nháp / trình bày tự luận</label>
      <textarea id="mockEssayScratch" class="essay-textarea" placeholder="Ghi nháp các bước làm bài của bạn…">${escapeHtml(ans.scratch || '')}</textarea>
    `;
  }

  const navDots = list
    .map((item, idx) => {
      const done = evaluateQuestion(item, pState.mockAnswers[item.id]).answered;
      const cls = [idx === pState.mockIdx ? 'current' : '', done ? 'answered' : ''].filter(Boolean).join(' ');
      return `<button class="q-nav-dot ${cls}" data-mjump="${idx}" type="button">${idx + 1}</button>`;
    })
    .join('');

  container.innerHTML = `
    <div class="exam-sticky-bar">
      <div class="row-wrap">
        <span id="mockTimerPill" class="timer-pill ${pState.mockTimeLeft <= 300 ? 'urgent' : ''}">⏱ ${formatTimer(pState.mockTimeLeft)}</span>
        <span class="badge">${escapeHtml(pState.mockLabel)}</span>
        <span class="badge badge-primary">Đã làm ${answeredCount}/${list.length}</span>
      </div>
      <div class="row-wrap">
        <button class="btn btn-sm" id="toggleMockNavBtn" type="button">${pState.mockShowNav ? 'Ẩn bảng câu' : 'Bảng câu'}</button>
        <button class="btn btn-sm btn-primary" id="submitMockBtn" type="button">Nộp bài</button>
        <button class="btn btn-sm" id="abortMockBtn" type="button" style="color:var(--danger);">Thoát</button>
      </div>
    </div>

    ${pState.mockShowNav ? `<div class="card" style="margin-bottom:12px;"><div class="q-nav-grid">${navDots}</div></div>` : ''}

    <div class="question-card">
      <div class="row-between" style="margin-bottom:8px;">
        <strong>Câu ${pState.mockIdx + 1} / ${list.length}</strong>
      </div>
      ${renderQuestionMeta(q)}
      <div class="q-prompt">${renderRichText(q.prompt)}</div>
      ${bodyHtml}
      <div class="lesson-footer-nav">
        <button class="btn btn-sm" id="mockPrevBtn" type="button" ${pState.mockIdx > 0 ? '' : 'disabled'}>← Câu trước</button>
        <button class="btn btn-sm btn-primary" id="mockNextBtn" type="button" ${pState.mockIdx < list.length - 1 ? '' : 'disabled'}>Câu tiếp →</button>
      </div>
    </div>

    ${!pState.mockShowNav ? `<div class="card mt-12"><div class="soft" style="font-weight:700;">Danh sách câu hỏi:</div><div class="q-nav-grid">${navDots}</div></div>` : ''}
  `;

  container.querySelectorAll('[data-mopt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pState.mockAnswers[q.id] = { ...(pState.mockAnswers[q.id] || {}), userVal: btn.getAttribute('data-mopt') };
      renderPractice(ctx.rootEl, ctx);
    });
  });

  container.querySelectorAll('[data-mtf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pState.mockAnswers[q.id] = { ...(pState.mockAnswers[q.id] || {}), userVal: btn.getAttribute('data-mtf') };
      renderPractice(ctx.rootEl, ctx);
    });
  });

  container.querySelector('#mockFillInput')?.addEventListener('input', () => saveCurrentMockInputs(container, q));
  container.querySelectorAll('.mock-essay-auto').forEach((inp) =>
    inp.addEventListener('input', () => saveCurrentMockInputs(container, q))
  );
  container.querySelector('#mockEssayScratch')?.addEventListener('input', () => saveCurrentMockInputs(container, q));

  container.querySelector('#toggleMockNavBtn')?.addEventListener('click', () => {
    saveCurrentMockInputs(container, q);
    pState.mockShowNav = !pState.mockShowNav;
    renderPractice(ctx.rootEl, ctx);
  });

  container.querySelector('#mockPrevBtn')?.addEventListener('click', () => {
    saveCurrentMockInputs(container, q);
    if (pState.mockIdx > 0) {
      pState.mockIdx--;
      renderPractice(ctx.rootEl, ctx);
    }
  });

  container.querySelector('#mockNextBtn')?.addEventListener('click', () => {
    saveCurrentMockInputs(container, q);
    if (pState.mockIdx < list.length - 1) {
      pState.mockIdx++;
      renderPractice(ctx.rootEl, ctx);
    }
  });

  container.querySelectorAll('[data-mjump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      saveCurrentMockInputs(container, q);
      pState.mockIdx = Number(btn.getAttribute('data-mjump'));
      renderPractice(ctx.rootEl, ctx);
    });
  });

  container.querySelector('#submitMockBtn')?.addEventListener('click', () => {
    saveCurrentMockInputs(container, q);
    const unanswered = list.length - list.filter((it) => evaluateQuestion(it, pState.mockAnswers[it.id]).answered).length;
    const msg = unanswered > 0 ? `Còn ${unanswered} câu chưa trả lời. Bạn chắc chắn muốn nộp bài?` : 'Nộp bài và xem kết quả ngay?';
    if (!window.confirm(msg)) return;
    submitMockExam(ctx, false);
  });

  container.querySelector('#abortMockBtn')?.addEventListener('click', () => {
    if (!window.confirm('Thoát lượt thi thử hiện tại? Các câu chưa nộp sẽ không được tính điểm.')) return;
    stopMockTimer();
    pState.mockActive = false;
    renderPractice(ctx.rootEl, ctx);
  });
}

function renderMockResults(container, ctx) {
  const list = pState.mockList;
  let correct = 0;
  const wrongList = [];
  const byCh = {};

  list.forEach((q) => {
    const ev = evaluateQuestion(q, pState.mockAnswers[q.id]);
    if (!byCh[q.chapter]) byCh[q.chapter] = { ok: 0, total: 0 };
    byCh[q.chapter].total += 1;
    if (ev.isCorrect) {
      correct += 1;
      byCh[q.chapter].ok += 1;
    } else {
      wrongList.push(q);
    }
  });

  const pct = list.length ? Math.round((correct / list.length) * 100) : 0;
  const spent = formatTimer(pState.mockTotalTime - Math.max(0, pState.mockTimeLeft));

  const chBreakdown = Object.entries(byCh)
    .map(([ch, s]) => `<span class="badge ${s.ok === s.total ? 'badge-success' : 'badge-warn'}">${escapeHtml(CHAPTER_LABELS[ch] || ch)}: ${s.ok}/${s.total}</span>`)
    .join('');

  const reviewCards = list
    .map((q, idx) => {
      const ans = pState.mockAnswers[q.id] || {};
      const ev = evaluateQuestion(q, ans);
      const isOk = ev.isCorrect;

      let userDisplay = '';
      if (q.type === 'mcq' || q.type === 'tf' || q.type === 'fill') {
        userDisplay = ans.userVal ? escapeHtml(ans.userVal) : '<em>Chưa trả lời</em>';
      } else {
        const autoStr = (ans.autoVals || []).filter(Boolean).join(' | ');
        userDisplay = autoStr ? escapeHtml(autoStr) : ans.scratch ? '<em>(Có bài nháp tự luận)</em>' : '<em>Chưa trả lời</em>';
      }

      const rightDisplay =
        q.type === 'fill' ? escapeHtml(q.displayAnswer) : q.type === 'essay' ? 'Xem lời giải từng bước bên dưới' : escapeHtml(q.answer);

      return `
        <div class="question-card" style="margin-top:12px;">
          <div class="row-between" style="margin-bottom:8px;">
            <strong>Câu ${idx + 1}</strong>
            <span class="badge ${isOk ? 'badge-success' : 'badge-danger'}">${isOk ? '✓ Đúng' : '✗ Sai / Chưa chấm'}</span>
          </div>
          ${renderQuestionMeta(q)}
          <div class="q-prompt">${renderRichText(q.prompt)}</div>
          ${
            q.type === 'mcq'
              ? `<div class="options-list" style="margin-bottom:10px;">
                  ${(q.options || [])
                    .map((opt) => {
                      const letter = opt.trim().slice(0, 1).toUpperCase();
                      const cls = letter === q.answer ? 'correct' : letter === ans.userVal ? 'wrong' : '';
                      return `<div class="option-btn ${cls}" style="cursor:default;">${renderInline(opt)}</div>`;
                    })
                    .join('')}
                </div>`
              : ''
          }
          <div class="feedback-box ${isOk ? 'ok' : 'bad'}">
            <div class="feedback-head">Bạn chọn: ${userDisplay} · Chuẩn: ${rightDisplay}</div>
            <div>${renderRichText(q.solution || q.explanation || '')}</div>
            ${
              q.type === 'essay'
                ? `<div class="row-wrap mt-12" style="padding-top:8px;border-top:1px solid var(--border);">
                    <span class="soft">Cập nhật tự chấm tự luận:</span>
                    <button class="btn btn-sm ${ans.selfGrade === true ? 'btn-success' : ''}" data-r-self="${q.id}" data-val="1" type="button">✓ Tính Đúng</button>
                    <button class="btn btn-sm ${ans.selfGrade === false ? 'btn-danger' : ''}" data-r-self="${q.id}" data-val="0" type="button">✗ Tính Sai</button>
                  </div>`
                : ''
            }
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="card">
      <div class="row-between">
        <div>
          <span class="badge badge-primary">Kết quả · ${escapeHtml(pState.mockLabel)}</span>
          <h2 class="section-title" style="margin-top:6px;font-size:1.35rem;">
            ${correct} / ${list.length} câu đúng (${pct}%)
          </h2>
          <p class="soft" style="margin:0;">Thời gian làm bài: ${spent}. Các câu sai đã tự động lưu vào Sổ câu sai.</p>
        </div>
        <div class="row-wrap">
          ${wrongList.length ? `<button class="btn btn-warn" id="drillWrongFromMockBtn" type="button">🔁 Ôn lại ${wrongList.length} câu sai</button>` : ''}
          <button class="btn btn-primary" id="backMockLobbyBtn" type="button">Chọn đề khác</button>
        </div>
      </div>
      <div class="row-wrap mt-12">${chBreakdown}</div>
    </div>

    <h3 class="section-title mt-16">Xem lại chi tiết từng câu &amp; giải thích</h3>
    ${reviewCards}
  `;

  container.querySelector('#backMockLobbyBtn')?.addEventListener('click', () => {
    pState.mockActive = false;
    pState.mockSubmitted = false;
    renderPractice(ctx.rootEl, ctx);
  });

  container.querySelector('#drillWrongFromMockBtn')?.addEventListener('click', () => {
    pState.mockActive = false;
    pState.mockSubmitted = false;
    pState.mode = 'drill';
    startDrillSession(ctx.allQuestions, wrongList);
    renderPractice(ctx.rootEl, ctx);
  });

  container.querySelectorAll('[data-r-self]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.getAttribute('data-r-self');
      const ok = btn.getAttribute('data-val') === '1';
      if (!pState.mockAnswers[qid]) pState.mockAnswers[qid] = {};
      pState.mockAnswers[qid].selfGrade = ok;
      Store.recordAnswer(qid, ok, ok ? 'mock-self-ok' : 'mock-self-wrong');
      if (pState.mockAttemptId) {
        let newCorrect = 0;
        const newWrongIds = [];
        for (const item of pState.mockList) {
          if (evaluateQuestion(item, pState.mockAnswers[item.id]).isCorrect) newCorrect++;
          else newWrongIds.push(item.id);
        }
        Store.updateExamAttempt(pState.mockAttemptId, { correct: newCorrect, wrongIds: newWrongIds });
      }
      renderPractice(ctx.rootEl, ctx);
    });
  });
}

// ==================== MAIN ENTRY ====================
export function renderPractice(container, ctx) {
  ctx.rootEl = container;

  if (pState.mode === 'mock' && pState.mockActive && !pState.mockSubmitted && !pState.mockTimerId && pState.mockTimeLeft > 0) {
    startMockCountdown(ctx);
  }

  const hideTabs = pState.mockActive && !pState.mockSubmitted;
  container.innerHTML = `
    ${
      hideTabs
        ? ''
        : `
      <div class="mode-tabs">
        <button class="mode-tab ${pState.mode === 'drill' ? 'active' : ''}" data-pmode="drill" type="button">🎯 Luyện tập</button>
        <button class="mode-tab ${pState.mode === 'mock' ? 'active' : ''}" data-pmode="mock" type="button">⏱ Thi thử UIT</button>
      </div>
    `
    }
    <div id="practiceBody"></div>
  `;

  container.querySelectorAll('[data-pmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pState.mode = btn.getAttribute('data-pmode');
      renderPractice(container, ctx);
    });
  });

  const body = container.querySelector('#practiceBody');
  if (pState.mode === 'drill') {
    if (pState.drillActive) renderDrillActive(body, ctx);
    else renderDrillSetup(body, ctx);
  } else {
    if (pState.mockActive) {
      if (pState.mockSubmitted) renderMockResults(body, ctx);
      else renderMockActive(body, ctx);
    } else {
      renderMockLobby(body, ctx);
    }
  }
}
