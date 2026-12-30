// Persistent localStorage state + JSON Export/Import for IT007 Study App

const STORAGE_KEY = 'it007_study_progress_v1';

const DEFAULT_STATE = {
  version: 1,
  theme: 'auto', // 'light' | 'dark' | 'auto'
  updatedAt: 0,
  watchedLessons: {}, // { [lessonId]: timestamp }
  lastLessonId: 'ch5-0',
  questionStats: {}, // { [questionId]: { status: 'correct'|'wrong', attempts, correctCount, wrongCount, lastAnswer, lastAt } }
  examHistory: [] // [{ id, label, date, mode, score, maxScore, correct, total, durationSec, wrongIds }]
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export const Store = {
  _state: null,
  _listeners: new Set(),

  init() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this._state = {
          ...clone(DEFAULT_STATE),
          ...parsed,
          watchedLessons: parsed.watchedLessons && typeof parsed.watchedLessons === 'object' ? parsed.watchedLessons : {},
          questionStats: parsed.questionStats && typeof parsed.questionStats === 'object' ? parsed.questionStats : {},
          examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : []
        };
      } else {
        this._state = clone(DEFAULT_STATE);
      }
    } catch {
      this._state = clone(DEFAULT_STATE);
    }
    return this._state;
  },

  get() {
    if (!this._state) this.init();
    return this._state;
  },

  _save(notify = true, touchUpdatedAt = true) {
    if (touchUpdatedAt) {
      this._state.updatedAt = Date.now();
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._state));
    } catch (err) {
      console.warn('Could not save progress to localStorage:', err);
    }
    if (notify) {
      this._listeners.forEach((fn) => fn(this._state));
    }
  },

  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  },

  setTheme(theme) {
    this.get().theme = theme;
    // Theme stays device-local, don't trigger cloud sync for theme toggle
    this._save(false, false);
  },

  setLastLesson(lessonId) {
    this.get().lastLessonId = lessonId;
    this._save();
  },

  toggleWatched(lessonId) {
    const s = this.get();
    if (s.watchedLessons[lessonId]) {
      delete s.watchedLessons[lessonId];
    } else {
      s.watchedLessons[lessonId] = Date.now();
    }
    this._save();
    return !!s.watchedLessons[lessonId];
  },

  isWatched(lessonId) {
    return !!this.get().watchedLessons[lessonId];
  },

  recordAnswer(questionId, isCorrect, lastAnswer = '') {
    const s = this.get();
    const cur = s.questionStats[questionId] || {
      status: 'unseen',
      attempts: 0,
      correctCount: 0,
      wrongCount: 0,
      lastAnswer: '',
      lastAt: 0
    };
    cur.attempts += 1;
    if (isCorrect) {
      cur.correctCount += 1;
      cur.status = 'correct';
    } else {
      cur.wrongCount += 1;
      cur.status = 'wrong';
    }
    cur.lastAnswer = lastAnswer;
    cur.lastAt = Date.now();
    s.questionStats[questionId] = cur;
    this._save();
  },

  getQuestionStat(questionId) {
    return this.get().questionStats[questionId] || null;
  },

  getWrongQuestionIds() {
    const stats = this.get().questionStats;
    return Object.keys(stats).filter((id) => stats[id]?.status === 'wrong');
  },

  getOverallQuestionCounts() {
    const stats = this.get().questionStats;
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    for (const id of Object.keys(stats)) {
      const st = stats[id];
      if (!st || !st.attempts) continue;
      answered += 1;
      if (st.status === 'correct') correct += 1;
      else if (st.status === 'wrong') wrong += 1;
    }
    return { answered, correct, wrong };
  },

  addExamAttempt(attempt) {
    const s = this.get();
    const id = 'exam-' + Date.now();
    s.examHistory.unshift({
      ...attempt,
      id,
      date: new Date().toISOString()
    });
    if (s.examHistory.length > 30) s.examHistory.length = 30;
    this._save();
    return id;
  },

  updateExamAttempt(examId, patch) {
    const s = this.get();
    const item = s.examHistory.find((h) => h.id === examId);
    if (!item) return;
    Object.assign(item, patch);
    this._save();
  },

  exportJSON() {
    return JSON.stringify({
      ...this.get(),
      exportedAt: new Date().toISOString()
    }, null, 2);
  },

  importJSON(rawText) {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Tệp JSON không hợp lệ.');
    }
    if (!('watchedLessons' in parsed) && !('questionStats' in parsed) && !('examHistory' in parsed)) {
      throw new Error('Tệp không phải bản sao lưu tiến độ IT007.');
    }
    this._state = {
      ...clone(DEFAULT_STATE),
      theme: parsed.theme || this.get().theme,
      lastLessonId: parsed.lastLessonId || DEFAULT_STATE.lastLessonId,
      watchedLessons: parsed.watchedLessons && typeof parsed.watchedLessons === 'object' ? parsed.watchedLessons : {},
      questionStats: parsed.questionStats && typeof parsed.questionStats === 'object' ? parsed.questionStats : {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : []
    };
    this._save();
    return this._state;
  },

  mergeRemote(remote) {
    if (!remote || typeof remote !== 'object') return false;
    const s = this.get();
    let changed = false;

    // 1. Merge watchedLessons (union, keep latest timestamp)
    const rw = remote.watchedLessons && typeof remote.watchedLessons === 'object' ? remote.watchedLessons : {};
    for (const [id, ts] of Object.entries(rw)) {
      if (!s.watchedLessons[id] || (Number(ts) || 0) > (Number(s.watchedLessons[id]) || 0)) {
        s.watchedLessons[id] = Number(ts) || Date.now();
        changed = true;
      }
    }

    // 2. Merge questionStats (keep newest status/lastAnswer, max counters)
    const rq = remote.questionStats && typeof remote.questionStats === 'object' ? remote.questionStats : {};
    for (const [id, rStat] of Object.entries(rq)) {
      if (!rStat || typeof rStat !== 'object') continue;
      const lStat = s.questionStats[id];
      if (!lStat) {
        s.questionStats[id] = clone(rStat);
        changed = true;
        continue;
      }
      const rTime = Number(rStat.lastAt) || 0;
      const lTime = Number(lStat.lastAt) || 0;
      const merged = {
        ...(rTime > lTime ? rStat : lStat),
        attempts: Math.max(Number(lStat.attempts) || 0, Number(rStat.attempts) || 0),
        correctCount: Math.max(Number(lStat.correctCount) || 0, Number(rStat.correctCount) || 0),
        wrongCount: Math.max(Number(lStat.wrongCount) || 0, Number(rStat.wrongCount) || 0)
      };
      if (JSON.stringify(merged) !== JSON.stringify(lStat)) {
        s.questionStats[id] = merged;
        changed = true;
      }
    }

    // 3. Merge examHistory (dedupe by id, sort newest first, cap at 30)
    const rh = Array.isArray(remote.examHistory) ? remote.examHistory : [];
    const byId = new Map();
    for (const item of [...s.examHistory, ...rh]) {
      if (item && item.id) byId.set(item.id, item);
    }
    const mergedHist = [...byId.values()]
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .slice(0, 30);
    if (mergedHist.length !== s.examHistory.length) {
      s.examHistory = mergedHist;
      changed = true;
    }

    // 4. lastLessonId from newer state
    const rUpdated = Number(remote.updatedAt) || 0;
    const lUpdated = Number(s.updatedAt) || 0;
    if (rUpdated > lUpdated && remote.lastLessonId && remote.lastLessonId !== s.lastLessonId) {
      s.lastLessonId = remote.lastLessonId;
      s.updatedAt = rUpdated;
      changed = true;
    }

    if (changed) {
      this._save(true, false);
    }
    return changed;
  },

  resetAll() {
    const currentTheme = this.get().theme;
    this._state = clone(DEFAULT_STATE);
    this._state.theme = currentTheme;
    this._save();
  }
};
