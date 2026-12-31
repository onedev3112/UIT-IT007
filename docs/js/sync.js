// GitHub Gist Auto-Sync for IT007 Study App
// Token and Gist ID are stored ONLY in this browser's localStorage (never exported or committed).

import { Store } from './store.js?v=7';

const SYNC_CONFIG_KEY = 'it007_gist_sync_config_v1';
const GIST_FILENAME = 'it007-progress.json';

let status = {
  state: 'idle', // 'idle' | 'syncing' | 'ok' | 'error'
  lastSyncAt: null,
  message: ''
};
let pushTimer = null;
let statusListeners = new Set();
let isApplyingRemote = false;

function notifyStatus() {
  statusListeners.forEach((fn) => fn(status));
}

function setStatus(state, message = '', lastSyncAt = status.lastSyncAt) {
  status = { state, message, lastSyncAt };
  notifyStatus();
}

function getHeaders(token) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
}

export const Sync = {
  onStatusChange(fn) {
    statusListeners.add(fn);
    return () => statusListeners.delete(fn);
  },

  getStatus() {
    return status;
  },

  getConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CONFIG_KEY);
      if (!raw) return { token: '', gistId: '', autoSync: true };
      const p = JSON.parse(raw);
      return {
        token: String(p.token || '').trim(),
        gistId: String(p.gistId || '').trim(),
        autoSync: p.autoSync !== false
      };
    } catch {
      return { token: '', gistId: '', autoSync: true };
    }
  },

  saveConfig({ token, gistId, autoSync = true }) {
    const clean = {
      token: String(token || '').trim(),
      gistId: String(gistId || '').trim(),
      autoSync: !!autoSync
    };
    localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(clean));
    return clean;
  },

  clearConfig() {
    clearTimeout(pushTimer);
    localStorage.removeItem(SYNC_CONFIG_KEY);
    setStatus('idle', 'Đã ngắt kết nối GitHub Gist.', null);
  },

  isConfigured() {
    const cfg = this.getConfig();
    return Boolean(cfg.token && cfg.gistId);
  },

  async createGist(token) {
    const cleanToken = String(token || '').trim();
    if (!cleanToken) throw new Error('Hãy nhập GitHub Token trước.');
    setStatus('syncing', 'Đang tạo Secret Gist mới…');
    try {
      const res = await fetch('https://api.github.com/gists', {
        method: 'POST',
        headers: getHeaders(cleanToken),
        body: JSON.stringify({
          description: 'IT007 Study Progress Auto-Sync (private)',
          public: false,
          files: {
            [GIST_FILENAME]: {
              content: Store.exportJSON()
            }
          }
        })
      });
      if (!res.ok) {
        const errText = res.status === 401 ? 'Token không hợp lệ hoặc đã hết hạn.' : `Lỗi GitHub API (${res.status}). Hãy kiểm tra quyền Gists: Read and write.`;
        throw new Error(errText);
      }
      const data = await res.json();
      const gistId = data.id;
      this.saveConfig({ token: cleanToken, gistId, autoSync: true });
      setStatus('ok', 'Đã tạo Secret Gist & đồng bộ lần đầu!', Date.now());
      return gistId;
    } catch (err) {
      setStatus('error', err.message || 'Không thể tạo Gist.');
      throw err;
    }
  },

  async fetchRemote(cfg) {
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(cfg.gistId)}`, {
      method: 'GET',
      headers: getHeaders(cfg.token),
      cache: 'no-store'
    });
    if (!res.ok) {
      if (res.status === 401) throw new Error('Token sai hoặc hết hạn (401).');
      if (res.status === 404) throw new Error('Không tìm thấy Gist ID (404). Kiểm tra lại ID hoặc quyền Token.');
      throw new Error(`Lỗi tải Gist (${res.status}).`);
    }
    const data = await res.json();
    const file = data.files?.[GIST_FILENAME] || Object.values(data.files || {})[0];
    if (!file) return null;
    let rawContent = file.content || '';
    if (file.truncated && file.raw_url) {
      const r2 = await fetch(file.raw_url, { headers: { Authorization: `Bearer ${cfg.token}` } });
      rawContent = await r2.text();
    }
    if (!rawContent.trim()) return null;
    return JSON.parse(rawContent);
  },

  async push(cfg = this.getConfig()) {
    if (!cfg.token || !cfg.gistId) throw new Error('Chưa cấu hình Token và Gist ID.');
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(cfg.gistId)}`, {
      method: 'PATCH',
      headers: getHeaders(cfg.token),
      body: JSON.stringify({
        files: {
          [GIST_FILENAME]: {
            content: Store.exportJSON()
          }
        }
      })
    });
    if (!res.ok) {
      if (res.status === 401) throw new Error('Token sai hoặc hết hạn (401).');
      if (res.status === 403) throw new Error('Token chưa có quyền ghi Gists (403).');
      throw new Error(`Lỗi đẩy dữ liệu lên Gist (${res.status}).`);
    }
    setStatus('ok', 'Đã đồng bộ lên GitHub Gist.', Date.now());
  },

  async syncNow(pushAfterMerge = true) {
    const cfg = this.getConfig();
    if (!cfg.token || !cfg.gistId) {
      throw new Error('Chưa nhập đủ GitHub Token và Gist ID.');
    }
    setStatus('syncing', 'Đang đồng bộ với GitHub Gist…');
    try {
      const remote = await this.fetchRemote(cfg);
      let changedLocal = false;
      if (remote && typeof remote === 'object') {
        isApplyingRemote = true;
        try {
          changedLocal = Store.mergeRemote(remote);
        } finally {
          isApplyingRemote = false;
        }
      }
      if (pushAfterMerge) {
        await this.push(cfg);
      } else {
        setStatus('ok', changedLocal ? 'Đã tải tiến độ mới từ đám mây.' : 'Tiến độ đã khớp với đám mây.', Date.now());
      }
      return { changedLocal };
    } catch (err) {
      setStatus('error', err.message || 'Lỗi đồng bộ Gist.');
      throw err;
    }
  },

  scheduleAutoPush() {
    if (isApplyingRemote) return;
    const cfg = this.getConfig();
    if (!cfg.token || !cfg.gistId || !cfg.autoSync) return;
    clearTimeout(pushTimer);
    setStatus('syncing', 'Đang chờ lưu lên Gist…');
    pushTimer = setTimeout(() => {
      this.syncNow(true).catch(() => {});
    }, 1500);
  }
};
