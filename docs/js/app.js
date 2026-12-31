import { Store } from './store.js?v=7';
import { Sync } from './sync.js?v=7';
import { renderDashboard } from './dashboard.js?v=7';
import { renderLearn, setLearnParams } from './learn.js?v=7';
import { renderSimHub, setSimHubParams } from './simhub.js?v=7';
import { renderPractice, setPracticeParams, stopMockTimer } from './practice.js?v=7';
import { cleanupActiveSims } from './sims/index.js?v=7';

let currentTab = 'dashboard';
let appCtx = null;
let toastTimer = null;

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function applyTheme(theme) {
  let effective = theme;
  if (theme === 'auto') {
    effective = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', effective);
  const icon = document.getElementById('themeIcon');
  if (icon) icon.textContent = effective === 'dark' ? '☀️' : '🌙';
}

function updateNavActive(tab) {
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
  });
}

function navigate(tab, params = {}) {
  if (tab !== 'learn' && tab !== 'sims') {
    cleanupActiveSims();
  }
  currentTab = tab;
  updateNavActive(tab);

  const root = document.getElementById('app');
  if (!root || !appCtx) return;

  if (tab === 'learn') {
    cleanupActiveSims();
    setLearnParams(params, appCtx.lessonsData.lessons);
    renderLearn(root, appCtx);
  } else if (tab === 'sims') {
    setSimHubParams(params);
    renderSimHub(root, appCtx);
  } else if (tab === 'practice') {
    setPracticeParams(params, appCtx.allQuestions);
    renderPractice(root, appCtx);
  } else {
    renderDashboard(root, appCtx);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

async function boot() {
  Store.init();
  applyTheme(Store.get().theme);

  document.getElementById('themeToggle')?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    Store.setTheme(next);
    applyTheme(next);
  });

  document.getElementById('brandBtn')?.addEventListener('click', () => navigate('dashboard'));

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      if (target !== 'practice') stopMockTimer();
      navigate(target);
    });
  });

  try {
    const [lessonsRes, realRes, extraRes] = await Promise.all([
      fetch('./data/lessons.json'),
      fetch('./data/exams-real.json'),
      fetch('./data/questions-extra.json')
    ]);

    if (!lessonsRes.ok || !realRes.ok || !extraRes.ok) {
      throw new Error('Không thể tải dữ liệu JSON bài học/đề thi.');
    }

    const lessonsData = await lessonsRes.json();
    const realData = await realRes.json();
    const extraData = await extraRes.json();

    const allQuestions = [...(realData.questions || []), ...(extraData.questions || [])];

    appCtx = {
      lessonsData,
      examsMeta: realData.exams || [],
      allQuestions,
      navigate,
      showToast
    };

    // Wait briefly for deferred KaTeX if still loading
    if (!window.katex) {
      await new Promise((r) => setTimeout(r, 120));
    }

    // Wire GitHub Gist Auto-Sync (pull on boot, debounced push on progress changes)
    Store.subscribe(() => {
      Sync.scheduleAutoPush();
    });
    if (Sync.isConfigured() && Sync.getConfig().autoSync) {
      Sync.syncNow(false)
        .then((res) => {
          if (res.changedLocal && currentTab === 'dashboard') {
            renderDashboard(document.getElementById('app'), appCtx);
          }
          if (res.changedLocal) showToast('Đã tự đồng bộ tiến độ mới từ GitHub Gist!');
        })
        .catch(() => {});
    }

    navigate('dashboard');
  } catch (err) {
    const root = document.getElementById('app');
    if (root) {
      root.innerHTML = `
        <div class="card">
          <h2 class="section-title" style="color:var(--danger);">Không thể khởi động ứng dụng</h2>
          <p>${err.message}</p>
          <p class="soft">Nếu bạn mở trực tiếp tệp <code>index.html</code> bằng giao thức <code>file://</code>, hãy chạy qua GitHub Pages hoặc một máy chủ tĩnh cục bộ (VD: <code>python -m http.server</code> trong thư mục <code>docs/</code>).</p>
        </div>
      `;
    }
  }

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  }
}

window.addEventListener('DOMContentLoaded', boot);
