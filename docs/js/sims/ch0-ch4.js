import { mountStepperSim } from './engine.js?v=7';

// ======================== 1. PROCESS STATES & CONTEXT SWITCH (W03 sl.12-14, 27) ========================
export function mountProcessStatesSim(mountEl) {
  const buildSteps = (preset) => {
    if (preset === 'ctx') {
      return [
        { state: 'P0_RUN', pcb0: 'Running (PC=104)', pcb1: 'Ready (PC=520)', title: '1. P0 đang thực thi trên CPU', desc: 'Tiến trình <code>P0</code> đang chạy bình thường; <code>P1</code> đang chờ trong Ready Queue.', tag: 'User mode', tagType: 'ok' },
        { state: 'SAVE_P0', pcb0: 'Đang lưu → PCB0 (PC=105)', pcb1: 'Ready (PC=520)', title: '2. Ngắt / lời gọi hệ thống xảy ra', desc: 'CPU dừng <code>P0</code>, HĐH lưu bộ đếm chương trình (<code>PC</code>) và thanh ghi hiện tại của <code>P0</code> vào <strong>PCB0</strong>.', tag: 'OS Overhead', tagType: 'warn' },
        { state: 'LOAD_P1', pcb0: 'Ready (đã lưu PC=105)', pcb1: 'Đang nạp ← PCB1 (PC=520)', title: '3. Khôi phục ngữ cảnh P1 từ PCB1', desc: 'Bộ điều phối (<code>dispatcher</code>) đọc lại <code>PC=520</code>, thanh ghi và thông tin bộ nhớ của <code>P1</code> từ <strong>PCB1</strong> lên CPU.', tag: 'Context switch', tagType: 'warn' },
        { state: 'P1_RUN', pcb0: 'Ready (chờ lượt sau)', pcb1: 'Running (PC=520…)', title: '4. P1 tiếp tục thực thi đúng chỗ cũ', desc: '<code>P1</code> chạy tiếp mà không bị mất dữ liệu. Thời gian dừng P0 → chạy P1 gọi là <code>dispatch latency</code>.', tag: 'User mode', tagType: 'ok' }
      ];
    }
    return [
      { active: 'new', edge: '', title: '1. Khởi tạo tiến trình (New)', desc: 'Hệ điều hành cấp <code>PID</code> và tạo khối điều khiển <strong>PCB</strong> cho tiến trình mới.', tag: 'New' },
      { active: 'ready', edge: 'admit', title: '2. Chấp nhận vào hàng sẵn sàng (admit)', desc: 'Tiến trình được nạp vào bộ nhớ chính và xếp vào <strong>Ready Queue</strong> chờ cấp CPU.', tag: 'admit', tagType: 'ok' },
      { active: 'running', edge: 'dispatch', title: '3. Cấp quyền CPU (dispatch)', desc: '<code>short-term scheduler</code> chọn tiến trình, <code>dispatcher</code> chuyển từ <code>Ready → Running</code>.', tag: 'dispatch', tagType: 'ok' },
      { active: 'ready', edge: 'interrupt', title: '4. Hết lát thời gian / bị ngắt (interrupt)', desc: 'Trong sơ đồ <code>W03 sl.12</code>, bị ngắt lấy lại CPU đưa tiến trình đang chạy được về lại <strong>Ready</strong> (chưa hề chờ I/O!).', tag: 'interrupt', tagType: 'warn' },
      { active: 'running', edge: 'dispatch', title: '5. Được cấp CPU lại (dispatch)', desc: 'Đến lượt mới, tiến trình tiếp tục chạy từ lệnh ghi trong <code>PC</code> của PCB.', tag: 'dispatch', tagType: 'ok' },
      { active: 'waiting', edge: 'wait', title: '6. Yêu cầu I/O hoặc sự kiện (I/O wait)', desc: 'Ví dụ gọi đọc đĩa/<code>wait(S)</code>/lỗi trang → phải sang trạng thái <strong>Waiting (Blocked)</strong> để nhường CPU.', tag: 'I/O wait', tagType: 'warn' },
      { active: 'ready', edge: 'done', title: '7. Hoàn tất I/O (I/O completion)', desc: '<strong>Bẫy đề thi:</strong> I/O xong đưa tiến trình về <strong>Ready</strong> (KHÔNG nhảy thẳng sang Running!).', tag: 'Về Ready!', tagType: 'ok' },
      { active: 'terminated', edge: 'exit', title: '8. Chạy tiếp rồi kết thúc (exit)', desc: 'Khi được cấp CPU lại và chạy xong lệnh cuối, tiến trình gọi <code>exit</code> → <strong>Terminated</strong> và trả tài nguyên.', tag: 'exit', tagType: 'bad' }
    ];
  };

  mountStepperSim(mountEl, {
    title: 'Vòng đời 5 trạng thái tiến trình & Context Switch',
    badge: 'Ch0 · W03',
    slideRef: 'W03 sl.12–14, 27',
    whyStatic: 'Trên slide PowerPoint gốc có tới 17–21 hiệu ứng nhấn mạnh từng mũi tên chuyển trạng thái; khi sang PDF chỉ còn một hình tĩnh khó thấy thứ tự.',
    presets: [
      { id: 'states', label: '5 trạng thái (sl.12)' },
      { id: 'ctx', label: 'Context switch (sl.27)' }
    ],
    buildSteps,
    renderStep(stageEl, step, _i, _t, preset) {
      if (preset === 'ctx') {
        const p0Active = step.state === 'P0_RUN';
        const p1Active = step.state === 'P1_RUN';
        const saving = step.state === 'SAVE_P0';
        const loading = step.state === 'LOAD_P1';
        stageEl.innerHTML = `
          <div class="sim-grid-3">
            <div class="sim-box ${p0Active ? 'hi-ok' : saving ? 'hi-warn' : ''}">
              <div class="sim-box-label">Tiến trình P0 &amp; PCB0</div>
              <div class="sim-box-val">${step.pcb0}</div>
            </div>
            <div class="sim-box ${saving || loading ? 'hi-warn' : 'hi-pri'}">
              <div class="sim-box-label">CPU / HĐH</div>
              <div class="sim-box-val">${p0Active ? 'Đang chạy P0' : p1Active ? 'Đang chạy P1' : saving ? 'Save state → PCB0' : 'Reload state ← PCB1'}</div>
            </div>
            <div class="sim-box ${p1Active ? 'hi-ok' : loading ? 'hi-warn' : ''}">
              <div class="sim-box-label">Tiến trình P1 &amp; PCB1</div>
              <div class="sim-box-val">${step.pcb1}</div>
            </div>
          </div>
        `;
        return;
      }

      const hi = (id) => (step.active === id ? 'sim-node-active' : '');
      const eh = (id) => (step.edge === id ? 'sim-edge-active' : '');
      stageEl.innerHTML = `
        <svg viewBox="0 0 600 265" class="sim-svg" aria-label="Sơ đồ 5 trạng thái tiến trình">
          <defs>
            <marker id="stArr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="currentColor"/>
            </marker>
          </defs>
          <!-- Edges -->
          <g class="sim-edge ${eh('admit')}"><line x1="100" y1="68" x2="178" y2="68" marker-end="url(#stArr)"/><text x="139" y="58" text-anchor="middle">admit</text></g>
          <g class="sim-edge ${eh('dispatch')}"><line x1="274" y1="58" x2="352" y2="58" marker-end="url(#stArr)"/><text x="313" y="48" text-anchor="middle">dispatch</text></g>
          <g class="sim-edge ${eh('interrupt')}"><line x1="352" y1="80" x2="274" y2="80" marker-end="url(#stArr)"/><text x="313" y="96" text-anchor="middle">interrupt</text></g>
          <g class="sim-edge ${eh('exit')}"><line x1="448" y1="68" x2="500" y2="68" marker-end="url(#stArr)"/><text x="474" y="58" text-anchor="middle">exit</text></g>
          <g class="sim-edge ${eh('wait')}"><path d="M400,96 L400,198 L368,198" fill="none" marker-end="url(#stArr)"/><text x="454" y="155" text-anchor="middle">I/O / event wait</text></g>
          <g class="sim-edge ${eh('done')}"><path d="M240,198 L226,198 L226,98" fill="none" marker-end="url(#stArr)"/><text x="155" y="155" text-anchor="middle">I/O completion</text></g>
          <!-- Nodes -->
          <g class="sim-node ${hi('new')}"><rect x="18" y="42" width="82" height="52" rx="12"/><text x="59" y="73" text-anchor="middle">New</text></g>
          <g class="sim-node ${hi('ready')}"><rect x="178" y="42" width="96" height="52" rx="12"/><text x="226" y="73" text-anchor="middle">Ready</text></g>
          <g class="sim-node ${hi('running')}"><rect x="352" y="42" width="96" height="52" rx="12"/><text x="400" y="73" text-anchor="middle">Running</text></g>
          <g class="sim-node ${hi('terminated')}"><rect x="500" y="42" width="88" height="52" rx="12"/><text x="544" y="73" text-anchor="middle" style="font-size:12px;">Terminated</text></g>
          <g class="sim-node ${hi('waiting')}"><rect x="240" y="172" width="128" height="52" rx="12"/><text x="304" y="203" text-anchor="middle">Waiting</text></g>
        </svg>
      `;
    }
  });
}

// ======================== 2. CPU SCHEDULING GANTT SIMULATOR (W04 sl.30, 37, 41, 52, 55) ========================
const CPU_PROCS = [
  { id: 'P1', r: 0, e: 8, pr: 3, color: '#2563eb' },
  { id: 'P2', r: 1, e: 4, pr: 1, color: '#059669' },
  { id: 'P3', r: 2, e: 9, pr: 4, color: '#d97706' },
  { id: 'P4', r: 3, e: 5, pr: 2, color: '#7c3aed' }
];

function computeGantt(algo) {
  const procs = CPU_PROCS.map((p) => ({ ...p, rem: p.e, start: null, finish: null }));
  const segs = [];
  let t = 0;
  const maxT = procs.reduce((s, p) => s + p.e, 0);

  if (algo === 'fcfs' || algo === 'sjf' || algo === 'prio') {
    while (procs.some((p) => p.rem > 0)) {
      const avail = procs.filter((p) => p.r <= t && p.rem > 0);
      if (!avail.length) { t++; continue; }
      let pick;
      if (algo === 'fcfs') pick = avail.sort((a, b) => a.r - b.r)[0];
      else if (algo === 'sjf') pick = avail.sort((a, b) => a.e - b.e || a.r - b.r)[0];
      else pick = avail.sort((a, b) => a.pr - b.pr || a.r - b.r)[0];
      if (pick.start === null) pick.start = t;
      segs.push({ id: pick.id, color: pick.color, start: t, end: t + pick.rem, note: algo === 'prio' ? `prio=${pick.pr} (nhỏ ưu tiên cao)` : `burst=${pick.e}` });
      t += pick.rem;
      pick.rem = 0;
      pick.finish = t;
    }
  } else if (algo === 'srtf') {
    let cur = null;
    while (t < maxT) {
      const avail = procs.filter((p) => p.r <= t && p.rem > 0);
      avail.sort((a, b) => a.rem - b.rem || a.r - b.r);
      const pick = avail[0];
      if (pick.start === null) pick.start = t;
      if (!cur || cur.id !== pick.id) {
        cur = { id: pick.id, color: pick.color, start: t, end: t + 1, note: `còn ${pick.rem}` };
        segs.push(cur);
      } else {
        cur.end = t + 1;
      }
      pick.rem -= 1;
      t += 1;
      if (pick.rem === 0) pick.finish = t;
    }
  } else if (algo === 'rr') {
    const q = 4;
    const queue = [];
    const added = new Set();
    const pushArrived = (time) => {
      procs.filter((p) => p.r <= time && !added.has(p.id)).sort((a, b) => a.r - b.r).forEach((p) => {
        queue.push(p);
        added.add(p.id);
      });
    };
    pushArrived(0);
    while (queue.length) {
      const pick = queue.shift();
      if (pick.start === null) pick.start = t;
      const run = Math.min(q, pick.rem);
      segs.push({ id: pick.id, color: pick.color, start: t, end: t + run, note: `chạy ${run}ms (q=${q})` });
      t += run;
      pick.rem -= run;
      pushArrived(t);
      if (pick.rem > 0) queue.push(pick);
      else pick.finish = t;
    }
  }

  return { segs, procs, totalT: t };
}

export function mountCpuGanttSim(mountEl) {
  const names = { fcfs: 'FCFS', sjf: 'SJF (không trưng dụng)', srtf: 'SRTF (SJF trưng dụng)', prio: 'Priority (số nhỏ cao hơn)', rr: 'Round Robin (q = 4)' };

  const buildSteps = (algo) => {
    const { segs, procs, totalT } = computeGantt(algo);
    const steps = segs.map((sg, i) => ({
      segs: segs.slice(0, i + 1),
      procs,
      totalT,
      done: i === segs.length - 1,
      title: `[${sg.start} → ${sg.end}] Chạy ${sg.id} (${sg.note})`,
      desc: i === segs.length - 1
        ? `Hoàn tất toàn bộ 4 tiến trình tại <code>t = ${totalT}</code>. Xem bảng tính <code>R, F, W</code> trung bình bên trên!`
        : `Lát Gantt #${i + 1}: <strong>${sg.id}</strong> chiếm CPU từ <code>t=${sg.start}</code> đến <code>t=${sg.end}</code>.`,
      tag: names[algo],
      tagType: i === segs.length - 1 ? 'ok' : ''
    }));
    return steps;
  };

  mountStepperSim(mountEl, {
    title: 'Giản đồ Gantt từng bước — 5 giải thuật định thời CPU',
    badge: 'Ch4 · W04',
    slideRef: 'W04 sl.30, 37, 41, 52, 55',
    whyStatic: 'Các slide FCFS/SJF/SRTF/Priority/RR trong W04 có tới 18–36 animation để vẽ từng lát Gantt; chuyển sang PDF làm mất hẳn thứ tự tranh CPU và điểm trưng dụng.',
    presets: [
      { id: 'fcfs', label: 'FCFS' },
      { id: 'sjf', label: 'SJF' },
      { id: 'srtf', label: 'SRTF' },
      { id: 'prio', label: 'Priority' },
      { id: 'rr', label: 'RR (q=4)' }
    ],
    defaultPreset: 'srtf',
    buildSteps,
    renderStep(stageEl, step) {
      const barHtml = step.segs
        .map((sg) => {
          const w = ((sg.end - sg.start) / step.totalT) * 100;
          return `<div class="gantt-seg" style="width:${w}%;background:${sg.color};"><span>${sg.id}</span><small>${sg.start}–${sg.end}</small></div>`;
        })
        .join('');

      const avgW = (step.procs.reduce((s, p) => s + (p.finish - p.r - p.e), 0) / step.procs.length).toFixed(2);
      const avgF = (step.procs.reduce((s, p) => s + (p.finish - p.r), 0) / step.procs.length).toFixed(2);
      const avgR = (step.procs.reduce((s, p) => s + (p.start - p.r), 0) / step.procs.length).toFixed(2);

      const rows = step.procs
        .map((p) => {
          const R = p.start - p.r;
          const F = p.finish - p.r;
          const W = F - p.e;
          return `<tr><td><strong style="color:${p.color}">${p.id}</strong></td><td>${p.r}</td><td>${p.e}</td><td>${p.pr}</td><td>${step.done ? R : '—'}</td><td>${step.done ? F : '—'}</td><td>${step.done ? W : '—'}</td></tr>`;
        })
        .join('');

      stageEl.innerHTML = `
        <div class="gantt-track">${barHtml}</div>
        <div class="table-wrap">
          <table class="md-table">
            <thead><tr><th>Tiến trình</th><th>Đến (r)</th><th>Burst (E)</th><th>Prio</th><th>R</th><th>F</th><th>W</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        ${step.done ? `<div class="sim-summary-strip"><strong>Trung bình:</strong> R = <code>${avgR}</code> · F = <code>${avgF}</code> · <strong>W = <code>${avgW}</code></strong></div>` : ''}
      `;
    }
  });
}

// ======================== 3. MLFQ & SMP LOAD BALANCING (W05 sl.11-12, 25-28) ========================
export function mountMlfqSmpSim(mountEl) {
  const buildSteps = (preset) => {
    if (preset === 'smp') {
      return [
        { c0: ['T1', 'T2', 'T3', 'T4'], c1: ['T5'], mode: 'imbalanced', title: '1. Tải mất cân bằng giữa CPU0 và CPU1', desc: '<code>CPU0</code> đang quá tải 4 tác vụ, trong khi <code>CPU1</code> chỉ có 1 tác vụ.', tag: 'Imbalanced', tagType: 'warn' },
        { c0: ['T1', 'T2', 'T3'], c1: ['T5', 'T4'], mode: 'push', title: '2. Push Migration (Đẩy việc)', desc: 'Một tác vụ định kỳ kiểm tra tải rồi <strong>đẩy</strong> <code>T4</code> từ CPU0 quá tải sang CPU1 rảnh hơn.', tag: 'Push', tagType: 'ok' },
        { c0: ['T1', 'T2'], c1: ['T5', 'T4', 'T3'], mode: 'pull', title: '3. Pull Migration (Kéo việc)', desc: 'Khi CPU rỗi, chính nó chủ động <strong>kéo</strong> <code>T3</code> từ hàng đợi bận của CPU0 về.', tag: 'Pull', tagType: 'ok' },
        { c0: ['T1', 'T2'], c1: ['T5', 'T4', 'T3'], mode: 'affinity', title: '4. Đánh đổi với Processor Affinity', desc: 'Chuyển CPU giúp cân bằng tải nhưng mất cache cũ. <code>Soft affinity</code> cố giữ; <code>Hard affinity</code> khóa vào tập CPU cho phép.', tag: 'Trade-off', tagType: 'warn' }
      ];
    }
    return [
      { q0: ['P_new'], q1: [], q2: [], cpu: '', title: '1. Tiến trình mới vào hàng ưu tiên cao nhất (Q0)', desc: 'Mọi tiến trình mới vào <code>Q0</code> (RR <code>q=8ms</code>). Tiến trình tương tác ngắn xong ngay ở đây.', tag: 'Q0 (q=8ms)' },
      { q0: [], q1: [], q2: [], cpu: 'P_new đang chạy Q0 (hết 8ms chưa xong!)', title: '2. Chạy hết quantum Q0 mà chưa hoàn tất', desc: '<code>P_new</code> có dấu hiệu nặng CPU (<code>CPU-bound</code>) → bị giáng xuống hàng <code>Q1</code>.', tag: 'Demote ↓', tagType: 'warn' },
      { q0: [], q1: ['P_new'], q2: [], cpu: 'P_new chạy Q1 (hết 16ms vẫn chưa xong!)', title: '3. Xuống Q1 (RR q=16ms) rồi Q2 (FCFS)', desc: 'Nếu vẫn chưa xong sau 16ms ở <code>Q1</code>, tiến trình tiếp tục chuyển xuống <code>Q2</code> (FCFS).', tag: 'Q1 → Q2', tagType: 'warn' },
      { q0: [], q1: ['P_new ↑'], q2: [], cpu: 'Chờ quá lâu ở Q2 → Aging nâng lên Q1!', title: '4. Aging chống đói tài nguyên ở hàng thấp', desc: 'Để <code>P_new</code> không bị bỏ đói mãi ở <code>Q2</code>, cơ chế <strong>aging</strong> nâng nó quay ngược lên hàng cao hơn.', tag: 'Aging ↑', tagType: 'ok' }
    ];
  };

  mountStepperSim(mountEl, {
    title: 'Hàng đợi đa mức phản hồi (MLFQ) & Push/Pull SMP',
    badge: 'Ch4 · W05',
    slideRef: 'W05 sl.11–12, 25–28',
    whyStatic: 'PDF chỉ vẽ 3 hộp tĩnh Q0/Q1/Q2 hoặc 2 hình CPU; mô phỏng giúp thấy rõ luồng chuyển hàng (feedback/aging) và đẩy–kéo tải.',
    presets: [
      { id: 'mlfq', label: 'MLFQ (Q0→Q1→Q2)' },
      { id: 'smp', label: 'Push / Pull Migration' }
    ],
    buildSteps,
    renderStep(stageEl, step, _i, _t, preset) {
      if (preset === 'smp') {
        stageEl.innerHTML = `
          <div class="sim-grid-2">
            <div class="sim-box ${step.mode === 'imbalanced' ? 'hi-bad' : ''}">
              <div class="sim-box-label">CPU 0 (Cache nóng)</div>
              <div class="sim-chip-row">${step.c0.map((x) => `<span class="badge badge-primary">${x}</span>`).join('')}</div>
            </div>
            <div class="sim-box ${step.mode === 'push' || step.mode === 'pull' ? 'hi-ok' : ''}">
              <div class="sim-box-label">CPU 1</div>
              <div class="sim-chip-row">${step.c1.map((x) => `<span class="badge badge-success">${x}</span>`).join('')}</div>
            </div>
          </div>
          <div class="sim-note">Ghi chú: <strong>Push</strong> = đẩy từ CPU bận; <strong>Pull</strong> = CPU rỗi kéo về.</div>
        `;
        return;
      }
      stageEl.innerHTML = `
        <div class="sim-stack">
          <div class="sim-box ${step.q0.length ? 'hi-ok' : ''}"><div class="sim-box-label">Q0 · RR quantum = 8 ms (ưu tiên cao nhất)</div><div class="sim-chip-row">${step.q0.map((x) => `<span class="badge badge-success">${x}</span>`).join('') || '<span class="soft">Trống</span>'}</div></div>
          <div class="sim-box ${step.q1.length ? 'hi-warn' : ''}"><div class="sim-box-label">Q1 · RR quantum = 16 ms</div><div class="sim-chip-row">${step.q1.map((x) => `<span class="badge badge-warn">${x}</span>`).join('') || '<span class="soft">Trống</span>'}</div></div>
          <div class="sim-box ${step.q2.length ? 'hi-pri' : ''}"><div class="sim-box-label">Q2 · FCFS (ưu tiên thấp nhất)</div><div class="sim-chip-row">${step.q2.map((x) => `<span class="badge badge-primary">${x}</span>`).join('') || '<span class="soft">Trống</span>'}</div></div>
          ${step.cpu ? `<div class="sim-note"><strong>Trạng thái:</strong> ${step.cpu}</div>` : ''}
        </div>
      `;
    }
  });
}
