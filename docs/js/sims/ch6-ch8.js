import { mountStepperSim, registerSimCleanup, cleanupActiveSims } from './engine.js?v=7';

// ======================== 9. RAG -> WAIT-FOR GRAPH & CLAIM EDGE (W08 tr.19-23, 39, 52-53) ========================
export function mountRagWaitForSim(mountEl) {
  const buildSteps = (preset) => {
    if (preset === 'multi') {
      return [
        { phase: 'cycle', title: '1. Có chu trình nhưng tài nguyên CÓ NHIỀU thực thể', desc: '<code>P1 → R1 → P3 → R2 → P1</code> tạo thành chu trình! Tuy nhiên <code>R1</code> và <code>R2</code> đều có <strong>2 thực thể</strong>; <code>P2</code> và <code>P4</code> đang giữ thực thể còn lại và <strong>không yêu cầu thêm</strong>.', tag: 'Có chu trình', tagType: 'warn' },
        { phase: 'release', title: '2. P2 và P4 chạy xong → nhả tài nguyên!', desc: '<code>P2</code> trả 1 thực thể <code>R1</code> (cho <code>P1</code>) và <code>P4</code> trả 1 thực thể <code>R2</code> (cho <code>P3</code>). Chu trình bị phá vỡ!', tag: 'KHÔNG deadlock ✓', tagType: 'ok' }
      ];
    }
    if (preset === 'claim') {
      return [
        { phase: 'dashed', title: '1. Cạnh yêu cầu tiềm năng nét đứt (claim edge)', desc: 'Trong tránh deadlock (1 thực thể), <code>P2 ⇢ R2</code> là <code>claim edge</code> nét đứt (khai báo trước có thể sẽ xin <code>R2</code>).', tag: 'Claim edge' },
        { phase: 'block', title: '2. Nếu cấp R2 cho P2 → sinh chu trình P1→R2→P2→R1→P1!', desc: 'Hệ thống kiểm tra thấy đổi thành <code>R2 → P2</code> sẽ tạo chu trình (trạng thái <strong>unsafe</strong>) nên <strong>từ chối, bắt P2 chờ</strong>!', tag: 'Chặn kịp thời ✓', tagType: 'ok' }
      ];
    }
    if (preset === 'collapse') {
      return [
        { phase: 'rag', title: '1. Đồ thị RAG ban đầu (1 thực thể / loại)', desc: 'Có cả 2 loại đỉnh: tiến trình (tròn) và tài nguyên (vuông). Chuỗi chờ: <code>P1 → R1 → P2</code> và <code>P2 → R2 → P1</code>.', tag: 'RAG' },
        { phase: 'wf', title: '2. Bỏ đỉnh tài nguyên → Wait-for Graph!', desc: 'Gộp cạnh <code>Pi → Rk → Pj</code> thành <strong><code>Pi → Pj</code></strong>. Đỉnh chỉ còn là <strong>tiến trình</strong>; có chu trình ⇔ deadlock! Độ phức tạp: <strong><code>O(n²)</code></strong>.', tag: 'Wait-for O(n²)', tagType: 'bad' }
      ];
    }
    return [
      { phase: 'rag', title: '1. RAG có chu trình với MỖI LOẠI 1 THỰC THỂ', desc: '<code>P1</code> giữ <code>R2</code> và xin <code>R1</code>; <code>P2</code> giữ <code>R1</code> và xin <code>R2</code>. Mỗi loại chỉ có 1 chấm → không ai thoát được!', tag: 'DEADLOCK!', tagType: 'bad' }
    ];
  };

  mountStepperSim(mountEl, {
    title: 'Đồ thị RAG → Thu gọn Wait-for Graph & Claim Edge',
    badge: 'Ch6 · W08',
    slideRef: 'W08 tr.20–23, 39, 52–53',
    whyStatic: 'Ảnh tĩnh trên W08 tr.21, 39, 53 không minh họa được cách chu trình nhiều thực thể tự gỡ, cách bỏ đỉnh tài nguyên để ra Wait-for Graph hay cách claim edge chặn trạng thái unsafe.',
    presets: [
      { id: 'collapse', label: 'RAG → Wait-for (tr.53)' },
      { id: 'multi', label: 'Nhiều thực thể (Không DL)' },
      { id: 'claim', label: 'Claim edge Avoidance' },
      { id: 'single', label: '1 thực thể (Deadlock)' }
    ],
    buildSteps,
    renderStep(stageEl, step, _i, _t, preset) {
      if (preset === 'collapse' && step.phase === 'wf') {
        stageEl.innerHTML = `
          <svg viewBox="0 0 460 155" class="sim-svg">
            <defs><marker id="ra" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="currentColor"/></marker></defs>
            <g class="sim-edge sim-edge-bad"><path d="M165,65 Q230,20 295,65" fill="none" marker-end="url(#ra)"/><path d="M295,90 Q230,135 165,90" fill="none" marker-end="url(#ra)"/></g>
            <g class="sim-node sim-node-bad"><circle cx="135" cy="78" r="28"/><text x="135" y="83" text-anchor="middle">P1</text></g>
            <g class="sim-node sim-node-bad"><circle cx="325" cy="78" r="28"/><text x="325" y="83" text-anchor="middle">P2</text></g>
          </svg>
          <div class="sim-note">Đỉnh <code>R1, R2</code> đã bị loại bỏ → chỉ còn các đỉnh <strong>tiến trình</strong> (<code>O(n²)</code> với <code>n</code> = số tiến trình).</div>
        `;
        return;
      }
      if (preset === 'multi') {
        stageEl.innerHTML = `
          <div class="sim-grid-2">
            <div class="sim-box ${step.phase === 'cycle' ? 'hi-warn' : 'hi-ok'}">
              <div class="sim-box-label">Chu trình P1 ↔ P3</div>
              <div class="sim-box-val">${step.phase === 'cycle' ? 'P1 chờ R1 · P3 chờ R2 (có chu trình!)' : 'Đã nhận thực thể từ P2, P4 → chạy xong!'}</div>
            </div>
            <div class="sim-box hi-ok">
              <div class="sim-box-label">Tiến trình thoát chu trình (P2, P4)</div>
              <div class="sim-box-val">${step.phase === 'cycle' ? 'Đang giữ 1 R1, 1 R2 (không xin thêm)' : 'Đã kết thúc & hoàn trả R1, R2 ✓'}</div>
            </div>
          </div>
          <div class="sim-note">Bẫy đề thi: <strong>Có chu trình + nhiều thực thể ≠ chắc chắn deadlock!</strong></div>
        `;
        return;
      }
      if (preset === 'claim') {
        stageEl.innerHTML = `
          <svg viewBox="0 0 460 185" class="sim-svg">
            <defs><marker id="ca" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="currentColor"/></marker></defs>
            <g class="sim-edge sim-edge-active"><line x1="205" y1="50" x2="145" y2="115" marker-end="url(#ca)"/><line x1="145" y1="140" x2="205" y2="140" marker-end="url(#ca)"/></g>
            <g class="sim-edge ${step.phase === 'block' ? 'sim-edge-bad' : 'sim-edge-dashed'}"><line x1="255" y1="140" x2="315" y2="140" marker-end="url(#ca)"/></g>
            <g class="sim-edge sim-edge-active"><line x1="315" y1="115" x2="255" y2="50" marker-end="url(#ca)"/></g>
            <g class="sim-node"><rect x="205" y="18" width="50" height="40" rx="6"/><circle cx="230" cy="38" r="5" fill="currentColor"/><text x="230" y="12" text-anchor="middle" style="font-size:11px;">R1</text></g>
            <g class="sim-node ${step.phase === 'block' ? 'sim-node-bad' : ''}"><rect x="205" y="122" width="50" height="40" rx="6"/><circle cx="230" cy="142" r="5" fill="currentColor"/><text x="230" y="176" text-anchor="middle" style="font-size:11px;">R2</text></g>
            <g class="sim-node"><circle cx="120" cy="135" r="24"/><text x="120" y="140" text-anchor="middle">P1</text></g>
            <g class="sim-node ${step.phase === 'block' ? 'sim-node-warn' : ''}"><circle cx="340" cy="135" r="24"/><text x="340" y="140" text-anchor="middle">P2</text></g>
          </svg>
        `;
        return;
      }
      stageEl.innerHTML = `
        <svg viewBox="0 0 460 185" class="sim-svg">
          <defs><marker id="sa" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="currentColor"/></marker></defs>
          <g class="sim-edge sim-edge-bad">
            <line x1="145" y1="80" x2="205" y2="42" marker-end="url(#sa)"/>
            <line x1="255" y1="42" x2="315" y2="80" marker-end="url(#sa)"/>
            <line x1="315" y1="108" x2="255" y2="146" marker-end="url(#sa)"/>
            <line x1="205" y1="146" x2="145" y2="108" marker-end="url(#sa)"/>
          </g>
          <g class="sim-node sim-node-bad"><circle cx="120" cy="94" r="26"/><text x="120" y="99" text-anchor="middle">P1</text></g>
          <g class="sim-node sim-node-bad"><circle cx="340" cy="94" r="26"/><text x="340" y="99" text-anchor="middle">P2</text></g>
          <g class="sim-node"><rect x="205" y="18" width="50" height="40" rx="6"/><circle cx="230" cy="38" r="5" fill="currentColor"/><text x="230" y="12" text-anchor="middle" style="font-size:11px;">R1 (1)</text></g>
          <g class="sim-node"><rect x="205" y="130" width="50" height="40" rx="6"/><circle cx="230" cy="150" r="5" fill="currentColor"/><text x="230" y="182" text-anchor="middle" style="font-size:11px;">R2 (1)</text></g>
        </svg>
      `;
    }
  });
}

// ======================== 10. BANKER SAFETY, REQUEST & ROLLBACK (W08 tr.42-49) ========================
export function mountBankerSim(mountEl) {
  const baseRows = [
    { p: 'P0', a: [1, 0, 1], m: [3, 2, 2], n: [2, 2, 1] },
    { p: 'P1', a: [2, 1, 0], m: [3, 2, 1], n: [1, 1, 1] },
    { p: 'P2', a: [1, 1, 2], m: [4, 3, 3], n: [3, 2, 1] },
    { p: 'P3', a: [0, 1, 1], m: [2, 2, 2], n: [2, 1, 1] }
  ];

  const buildSteps = (preset) => {
    if (preset === 'req_bad') {
      return [
        { work: [2, 1, 1], done: [], active: 'P0', req: [2, 1, 1], rows: baseRows, title: '1. P0 yêu cầu thêm Request = (2, 1, 1)', desc: 'Kiểm 2 điều kiện đầu: <code>Req <= Need[P0](2,2,1)</code> ✓ và <code>Req <= Available(2,1,1)</code> ✓.', tag: 'Kiểm 2 đk ✓', tagType: 'ok' },
        {
          work: [0, 0, 0], done: [], active: null, req: [2, 1, 1],
          rows: [
            { p: 'P0', a: [3, 1, 2], m: [3, 2, 2], n: [0, 1, 0] },
            baseRows[1], baseRows[2], baseRows[3]
          ],
          title: '2. Giả định cấp phát → Work = (0, 0, 0)!', desc: 'Chạy Safety Algorithm với <code>Work = (0,0,0)</code>: KHÔNG có tiến trình nào thỏa <code>Need <= (0,0,0)</code>!', tag: 'UNSAFE!', tagType: 'bad'
        },
        { work: [2, 1, 1], done: [], active: 'P0', rollback: true, rows: baseRows, title: '3. ROLLBACK! Phục hồi trạng thái cũ', desc: 'Vì trạng thái giả định là <strong>unsafe</strong>, hệ thống <strong>từ chối cấp phát</strong>, bắt <code>P0</code> đợi và trả <code>Available, Alloc, Need</code> về ban đầu!', tag: 'Rollback ✓', tagType: 'warn' }
      ];
    }
    if (preset === 'detect') {
      const drows = [
        { p: 'P0', a: [0, 1, 0], n: [0, 0, 0] },
        { p: 'P1', a: [2, 0, 0], n: [2, 0, 2] },
        { p: 'P2', a: [3, 0, 3], n: [0, 0, 1] }
      ];
      return [
        { detect: true, work: [0, 0, 0], done: [], active: 'P0', rows: drows, title: '1. Phát hiện deadlock (dùng ma trận Request!)', desc: '<code>P0</code> có <code>Request = (0,0,0) <= Work(0,0,0)</code> → chạy xong, cộng trả <code>Alloc[P0]</code>.', tag: 'O(m·n²)' },
        { detect: true, work: [0, 1, 0], done: ['P0'], active: null, rows: drows, title: '2. Kẹt! P1 và P2 đều không thỏa Request <= Work', desc: '<code>Work=(0,1,0)</code> không đủ cho <code>P1(2,0,2)</code> lẫn <code>P2(0,0,1)</code> → <strong>Finish[P1]=Finish[P2]=false ⇒ DEADLOCK!</strong>', tag: 'P1, P2 Deadlocked!', tagType: 'bad' }
      ];
    }
    return [
      { work: [2, 1, 1], done: [], active: null, rows: baseRows, title: '0. Khởi tạo: Need = Max − Allocation, Work = (2,1,1)', desc: 'Đánh dấu <code>Finish[i] = false</code> cho cả 4 tiến trình. Bắt đầu tìm <code>Need[i] <= Work</code>.', tag: 'Work=(2,1,1)' },
      { work: [2, 1, 1], done: [], active: 'P1', rows: baseRows, title: '1. Chọn P1 vì (1,1,1) <= (2,1,1)', desc: '<code>P1</code> hoàn tất và trả lại <code>Alloc[P1]=(2,1,0)</code>.', tag: 'P1 ✓', tagType: 'ok' },
      { work: [4, 2, 1], done: ['P1'], active: 'P3', rows: baseRows, title: '2. Work mới (4,2,1) → Chọn P3 vì (2,1,1) <= (4,2,1)', desc: '<code>P3</code> hoàn tất và trả lại <code>Alloc[P3]=(0,1,1)</code>.', tag: 'P3 ✓', tagType: 'ok' },
      { work: [4, 3, 2], done: ['P1', 'P3'], active: 'P0', rows: baseRows, title: '3. Work mới (4,3,2) → Chọn P0 vì (2,2,1) <= (4,3,2)', desc: '<code>P0</code> hoàn tất và trả lại <code>Alloc[P0]=(1,0,1)</code>.', tag: 'P0 ✓', tagType: 'ok' },
      { work: [5, 3, 3], done: ['P1', 'P3', 'P0'], active: 'P2', rows: baseRows, title: '4. Work mới (5,3,3) → Chọn P2 vì (3,2,1) <= (5,3,3)', desc: '<code>P2</code> hoàn tất và trả lại <code>Alloc[P2]=(1,1,2)</code> → Work cuối <code>(6,4,5)</code>!', tag: 'P2 ✓', tagType: 'ok' },
      { work: [6, 4, 5], done: ['P1', 'P3', 'P0', 'P2'], active: null, rows: baseRows, title: 'Kết luận: Hệ thống AN TOÀN (SAFE)!', desc: 'Tất cả <code>Finish[i] == true</code> → chuỗi an toàn: <strong><code>&lt;P1, P3, P0, P2&gt;</code></strong>.', tag: 'SAFE ✓', tagType: 'ok' }
    ];
  };

  mountStepperSim(mountEl, {
    title: 'Giải thuật Banker (Safety / Request + Rollback) & Detection',
    badge: 'Ch6 · W08',
    slideRef: 'W08 tr.42–49, 54–58',
    whyStatic: 'Bảng trước/sau trên PDF rất dễ khiến sinh viên nhầm chỗ so từng cột Need ≤ Work, quên Rollback khi Unsafe hoặc lẫn Need với Request.',
    presets: [
      { id: 'safe', label: 'Safety (Safe ✓)' },
      { id: 'req_bad', label: 'Request P0 (Unsafe → Rollback)' },
      { id: 'detect', label: 'Detection (Request matrix)' }
    ],
    buildSteps,
    renderStep(stageEl, step) {
      const hdr = step.detect ? 'Request' : 'Need';
      const rowsHtml = step.rows
        .map((r) => {
          const isDone = step.done.includes(r.p);
          const isAct = step.active === r.p;
          const cls = isDone ? 'row-ok' : isAct ? 'row-active' : '';
          return `<tr class="${cls}"><td><strong>${r.p}</strong></td><td>(${r.a.join(', ')})</td>${step.detect ? '' : `<td>(${r.m.join(', ')})</td>`}<td>(${r.n.join(', ')})</td><td>${isDone ? '✅ true' : 'false'}</td></tr>`;
        })
        .join('');
      stageEl.innerHTML = `
        <div class="sim-summary-strip" style="margin-bottom:10px;">
          <strong>Work = (${step.work.join(', ')})</strong> · Chuỗi: ${step.done.length ? `<code>&lt;${step.done.join(', ')}&gt;</code>` : '<em>chưa có</em>'}
        </div>
        <div class="table-wrap">
          <table class="md-table">
            <thead><tr><th>P</th><th>Allocation</th>${step.detect ? '' : '<th>Max</th>'}<th>${hdr}</th><th>Finish</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
    }
  });
}

// ======================== 11. MEMORY PLACEMENT, COMPACTION & DYNAMIC LINKING (W09 tr.24-25, 31-39) ========================
export function mountMemoryFitSim(mountEl) {
  const buildSteps = (preset) => {
    if (preset === 'dll') {
      return [
        { phase: 1, title: '1. Lần gọi đầu tới hàm trong thư viện .DLL / .so', desc: 'Trong <code>load module</code> chỉ có một đoạn mã nhỏ gọi là <strong><code>stub</code></strong> trỏ tới thư viện ngoài.', tag: 'Stub' },
        { phase: 2, title: '2. Stub nhờ HĐH kiểm tra & nạp external module', desc: '<strong>HĐH hỗ trợ:</strong> kiểm tra module đã có trong RAM chưa; chưa có thì nạp lên và <strong>tự thay stub bằng địa chỉ thật</strong>.', tag: 'Cần HĐH', tagType: 'warn' },
        { phase: 3, title: '3. Các lần gọi sau & chia sẻ mã (code sharing)', desc: 'Mọi lần gọi sau nhảy thẳng tới địa chỉ thật; nhiều tiến trình cùng dùng chung 1 bản module trong RAM!', tag: 'Code sharing ✓', tagType: 'ok' }
      ];
    }
    if (preset === 'compact') {
      return [
        { blocks: [{ l: 'OS', s: 100, t: 'os' }, { l: 'P1', s: 150, t: 'used' }, { l: 'Trống', s: 100, t: 'free' }, { l: 'P2', s: 120, t: 'used' }, { l: 'Trống', s: 130, t: 'free' }], title: '1. Phân mảnh ngoại: tổng trống 230KB nhưng rời rạc!', desc: 'Tiến trình mới <code>P3 = 200KB</code> không nạp được dù tổng RAM trống <code>100 + 130 = 230KB</code>!', tag: 'External frag', tagType: 'bad' },
        { blocks: [{ l: 'OS', s: 100, t: 'os' }, { l: 'P1', s: 150, t: 'used' }, { l: 'P2', s: 120, t: 'used' }, { l: 'Trống liền 230KB', s: 230, t: 'free-ok' }], title: '2. Chạy Compaction dồn vùng trống!', desc: 'Dồn <code>P2</code> sát <code>P1</code> (cần <code>execution-time binding</code>) → thu được khối trống liên tục <strong>230KB</strong> đủ cho <code>P3</code>!', tag: 'Compaction ✓', tagType: 'ok' }
      ];
    }
    const base = [
      { id: 1, s: 405, used: false }, { id: 2, s: 260, used: false },
      { id: 3, s: 350, used: true, label: 'Đang dùng' }, { id: 4, s: 240, used: false },
      { id: 5, s: 365, used: false }, { id: 6, s: 340, used: false }
    ];
    if (preset === 'next') {
      return [
        { blocks: base, ptr: 3, scan: 3, pick: null, title: '1. Con trỏ đang ở vùng 3 (đã cấp)', desc: '<strong>Next-fit</strong> bắt đầu dò từ ngay <strong>vị trí con trỏ (vùng 3)</strong>.', tag: 'Ptr = 3' },
        { blocks: base, ptr: 3, scan: 4, pick: 4, title: '2. Vùng 4 (240KB) >= P (230KB) → Chọn vùng 4!', desc: 'Khác hẳn <code>First-fit</code>! Nhờ bắt đầu từ con trỏ 3, <code>Next-fit</code> cấp vùng <strong>4</strong>.', tag: 'Next-fit → #4', tagType: 'ok' }
      ];
    }
    return [
      { blocks: base, ptr: 3, scan: 1, pick: 1, title: '1. BẪY CON TRỎ ĐỀ CK-2324-1: First-fit BỎ QUA con trỏ 3!', desc: 'Dù đề cho con trỏ ở vùng 3, <strong>First-fit</strong> luôn quay về dò từ <strong>vùng 1</strong> → cấp <code>P (230KB)</code> vào <strong>vùng 1 (405KB)</strong>!', tag: 'First-fit → #1', tagType: 'ok' },
      {
        blocks: base.map((b) => (b.id === 1 ? { ...b, used: true, label: 'P (230KB)' } : b)),
        ptr: 3, scan: 5, pick: 5,
        title: '2. Cấp tiếp Q (335KB) → quét lại từ vùng 1!', desc: 'Vùng 1 (đã cấp), 2 (260<335), 3 (đã cấp), 4 (240<335) → chọn vùng trống phù hợp đầu tiên là <strong>vùng 5 (365KB)</strong>!', tag: 'First-fit → #5', tagType: 'ok'
      }
    ];
  };

  mountStepperSim(mountEl, {
    title: 'Bẫy con trỏ First-fit vs Next-fit, Compaction & Dynamic Linking',
    badge: 'Ch7 · W09',
    slideRef: 'W09 tr.24–25, 31–39',
    whyStatic: 'PDF chỉ ghi 1 dòng định nghĩa nên rất nhiều bạn sập bẫy con trỏ khi làm bài First-fit trên đề thi UIT!',
    presets: [
      { id: 'first', label: 'First-fit (Bẫy CK!)' },
      { id: 'next', label: 'Next-fit' },
      { id: 'compact', label: 'Compaction' },
      { id: 'dll', label: 'Dynamic Linking stub' }
    ],
    buildSteps,
    renderStep(stageEl, step, _i, _t, preset) {
      if (preset === 'dll') {
        stageEl.innerHTML = `
          <div class="sim-grid-3">
            <div class="sim-box hi-pri"><div class="sim-box-label">Load Module (P1)</div><div class="sim-box-val">${step.phase === 1 ? 'Gọi stub()' : 'Địa chỉ hàm thật ✓'}</div></div>
            <div class="sim-box ${step.phase === 2 ? 'hi-warn' : ''}"><div class="sim-box-label">Hệ điều hành</div><div class="sim-box-val">${step.phase === 2 ? 'Kiểm tra & nạp .DLL/.so' : step.phase === 3 ? 'Cho phép chia sẻ mã' : 'Đang chờ'}</div></div>
            <div class="sim-box ${step.phase >= 2 ? 'hi-ok' : ''}"><div class="sim-box-label">RAM (.DLL / .so)</div><div class="sim-box-val">${step.phase === 1 ? 'Chưa nạp' : 'Đã nạp (1 bản dùng chung!)'}</div></div>
          </div>
        `;
        return;
      }
      if (preset === 'compact') {
        const total = step.blocks.reduce((s, b) => s + b.s, 0);
        stageEl.innerHTML = `
          <div class="gantt-track" style="height:54px;">
            ${step.blocks.map((b) => `<div class="gantt-seg mem-${b.t}" style="width:${(b.s / total) * 100}%;"><span>${b.l}</span><small>${b.s}K</small></div>`).join('')}
          </div>
        `;
        return;
      }
      stageEl.innerHTML = `
        <div class="sim-ph-grid">
          ${step.blocks
            .map((b) => {
              const cls = step.pick === b.id ? 'hi-ok' : b.used ? 'hi-warn' : '';
              return `<div class="sim-box ${cls}"><div class="sim-box-label">Vùng #${b.id}${step.ptr === b.id ? ' · 👈 Con trỏ' : ''}</div><div class="sim-box-val">${b.s} KB</div><div class="soft">${b.used ? (b.label || 'Đã cấp') : 'Trống'}</div></div>`;
            })
            .join('')}
        </div>
      `;
    }
  });
}

// ======================== 12. PAGING ADDRESS TRANSLATION, TLB & EAT (W09 tr.44-58) ========================
export function mountPagingTlbSim(mountEl) {
  let alpha = 0.8;
  let hitMode = true;
  let viewMode = 'tlb'; // 'tlb' | 'inverted'

  function draw() {
    const eps = 20;
    const x = 100;
    const eat = ((2 - alpha) * x + eps).toFixed(1);
    const invHtml = `
      <div class="sim-grid-2">
        <div class="sim-box hi-pri">
          <div class="sim-box-label">Địa chỉ logic (Bảng trang nghịch đảo)</div>
          <div class="sim-box-val"><code>&lt;PID = P2, p = 3, d = 120&gt;</code></div>
          <div class="soft">Chỉ duy trì <strong>1 bảng chung</strong> cho mọi tiến trình!</div>
        </div>
        <div class="sim-box hi-ok">
          <div class="sim-box-label">Tra chỉ số slot <code>i</code> → Địa chỉ vật lý</div>
          <div class="sim-box-val">Tìm thấy <code>(P2, 3)</code> tại dòng <code>i = 7</code> ⇒ <code>&lt;7, 120&gt;</code></div>
        </div>
      </div>
      <div class="table-wrap" style="margin-top:10px;">
        <table class="md-table">
          <thead><tr><th>Khung (i)</th><th>PID</th><th>Page (p)</th></tr></thead>
          <tbody>
            <tr><td>0</td><td>P1</td><td>0</td></tr>
            <tr><td>3</td><td>P1</td><td>2</td></tr>
            <tr class="row-ok"><td><strong>7</strong></td><td><strong>P2</strong></td><td><strong>3</strong></td></tr>
          </tbody>
        </table>
      </div>
    `;

    const tlbHtml = `
      <div class="row-wrap" style="margin-bottom:10px;">
        <button class="pill ${hitMode ? 'active' : ''}" data-tlb-mode="hit" type="button">⚡ TLB Hit (1 lần RAM)</button>
        <button class="pill ${!hitMode ? 'active' : ''}" data-tlb-mode="miss" type="button">🐢 TLB Miss (2 lần RAM)</button>
      </div>
      <div class="sim-pipeline">
        <div class="sim-box hi-pri"><div class="sim-box-label">1. Địa chỉ luận lý</div><div class="sim-box-val"><code>p = 2 | d = 808</code></div></div>
        <div class="sim-arrow">→</div>
        <div class="sim-box ${hitMode ? 'hi-ok' : 'hi-warn'}"><div class="sim-box-label">2. Cache TLB (${eps}ns)</div><div class="sim-box-val">${hitMode ? 'HIT! (2 → f=5)' : 'MISS! Tra RAM'}</div></div>
        ${hitMode ? '' : `<div class="sim-arrow">→</div><div class="sim-box hi-warn"><div class="sim-box-label">3. Bảng trang RAM (${x}ns)</div><div class="sim-box-val">f = 5 (lần RAM #1)</div></div>`}
        <div class="sim-arrow">→</div>
        <div class="sim-box hi-ok"><div class="sim-box-label">${hitMode ? '3' : '4'}. Dữ liệu RAM (${x}ns)</div><div class="sim-box-val"><code>5×4096+808 = 21288</code></div></div>
      </div>
      <div class="sim-summary-strip" style="margin-top:10px;">
        <div class="row-between">
          <label for="tlbAlphaSlider">Hit ratio <strong>α = <span id="tlbAlphaVal">${Math.round(alpha * 100)}%</span></strong> (ε=20ns, RAM x=100ns)</label>
          <strong id="tlbEatVal">EAT = ${eat} ns</strong>
        </div>
        <input id="tlbAlphaSlider" type="range" min="0" max="1" step="0.05" value="${alpha}" style="width:100%;margin-top:6px;">
        <div class="soft"><code>EAT = (2 − α) × x + ε</code> · Tổng lượt này: <strong>${hitMode ? eps + x : eps + 2 * x} ns</strong></div>
      </div>
    `;

    mountEl.innerHTML = `
      <div class="sim-card">
        <div class="row-wrap"><span class="badge badge-primary">Ch7 · W09</span><span class="badge">📄 W09 tr.44–58</span></div>
        <h3 class="sim-title">Đường đi địa chỉ Paging, TLB Hit/Miss &amp; Bảng trang nghịch đảo</h3>
        <p class="sim-why"><strong>Tại sao cần mô phỏng?</strong> Slide chỉ vẽ một ảnh tĩnh nên rất dễ nhầm <strong>TLB Miss (tra RAM 2 lần)</strong> với <strong>Page Fault (đọc đĩa Ch8)</strong>.</p>
        <div class="sim-presets">
          <button class="pill ${viewMode === 'tlb' ? 'active' : ''}" data-pv="tlb" type="button">TLB Hit / Miss &amp; EAT</button>
          <button class="pill ${viewMode === 'inverted' ? 'active' : ''}" data-pv="inverted" type="button">Bảng trang nghịch đảo</button>
        </div>
        ${viewMode === 'tlb' ? tlbHtml : invHtml}
      </div>
    `;

    mountEl.querySelectorAll('[data-pv]').forEach((b) =>
      b.addEventListener('click', () => { viewMode = b.getAttribute('data-pv'); draw(); })
    );
    mountEl.querySelectorAll('[data-tlb-mode]').forEach((b) =>
      b.addEventListener('click', () => { hitMode = b.getAttribute('data-tlb-mode') === 'hit'; draw(); })
    );
    mountEl.querySelector('#tlbAlphaSlider')?.addEventListener('input', (e) => {
      alpha = parseFloat(e.target.value);
      const eps = 20;
      const x = 100;
      const eat = ((2 - alpha) * x + eps).toFixed(1);
      const alphaEl = mountEl.querySelector('#tlbAlphaVal');
      const eatEl = mountEl.querySelector('#tlbEatVal');
      if (alphaEl) alphaEl.textContent = `${Math.round(alpha * 100)}%`;
      if (eatEl) eatEl.textContent = `EAT = ${eat} ns`;
    });
  }

  cleanupActiveSims();
  draw();
}

// ======================== 13. PFSR 6-STEP PAGE FAULT HANDLING (W10 tr.13-17) ========================
export function mountPfsrSim(mountEl) {
  const buildSteps = (preset) => {
    const base = [
      { active: 'pt', pstate: 'Running', title: '1. Reference — Tham chiếu bảng trang thấy bit i (invalid)', desc: 'CPU truy cập trang chưa được nạp vào RAM.', tag: 'Step 1' },
      { active: 'os', pstate: 'Blocked', title: '2. Trap → HĐH (PFSR bước 1: chuyển sang Blocked)', desc: 'Phần cứng phát <code>page-fault trap</code>; HĐH chuyển tiến trình sang <strong><code>blocked</code></strong>.', tag: 'Blocked!', tagType: 'warn' },
      { active: 'disk', pstate: 'Blocked', title: '3. Tìm trang đang nằm trên đĩa (backing store)', desc: 'HĐH xác định vị trí trang bị thiếu trong vùng <code>swap space</code> / đĩa cứng.', tag: 'Step 3' }
    ];
    if (preset === 'victim') {
      base.push({ active: 'ram', pstate: 'Blocked', title: '4. HẾT frame trống → chọn Victim Page ghi xuống đĩa!', desc: 'Gọi giải thuật thay trang (FIFO/OPT/LRU) chọn 1 <code>victim page</code> → ghi đĩa & cập nhật <code>page table + frame table</code> → rồi mới nạp trang mới.', tag: 'Victim swap-out!', tagType: 'bad' });
    } else {
      base.push({ active: 'ram', pstate: 'Blocked', title: '4. Bring in missing page vào free frame', desc: 'Trong lúc đợi đĩa I/O, CPU được cấp cho tiến trình khác.', tag: 'Disk I/O', tagType: 'warn' });
    }
    base.push(
      { active: 'pt', pstate: 'Ready', title: '5. Reset page table & chuyển về READY', desc: 'Đĩa gửi ngắt hoàn tất → PFSR cập nhật bảng trang (đổi bit sang <code>valid</code>, ghi số khung <code>f</code>) và đưa tiến trình về <strong><code>ready</code></strong>!', tag: 'Về Ready!', tagType: 'ok' },
      { active: 'cpu', pstate: 'Running', title: '6. Restart instruction', desc: 'Khi được cấp CPU lại, lệnh bị gián đoạn được chạy lại — lần này trang đã có trong RAM!', tag: 'Hoàn tất ✓', tagType: 'ok' }
    );
    return base;
  };

  mountStepperSim(mountEl, {
    title: 'Quy trình 6 bước xử lý lỗi trang (PFSR)',
    badge: 'Ch8 · W10',
    slideRef: 'W10 tr.13–14, 17',
    whyStatic: 'Hình W10 tr.14 chỉ là một sơ đồ tĩnh nhiều mũi tên chéo; mô phỏng làm nổi bật thứ tự 3 bước OS (Blocked → Đọc đĩa → Ready) rất hay ra trắc nghiệm!',
    presets: [
      { id: 'free', label: 'Còn free frame (tr.14)' },
      { id: 'victim', label: 'Hết frame → Victim page (tr.17)' }
    ],
    buildSteps,
    renderStep(stageEl, step) {
      const box = (id, label, sub) => `<div class="sim-box ${step.active === id ? 'hi-ok' : ''}"><div class="sim-box-label">${label}</div><div class="sim-box-val">${sub}</div></div>`;
      stageEl.innerHTML = `
        <div class="sim-summary-strip" style="margin-bottom:10px;">Trạng thái tiến trình: <span class="badge ${step.pstate === 'Running' ? 'badge-success' : step.pstate === 'Blocked' ? 'badge-danger' : 'badge-primary'}">${step.pstate}</span></div>
        <div class="sim-grid-2">
          ${box('cpu', 'CPU', 'Thực thi / restart instruction')}
          ${box('pt', 'Page Table', 'Check bit i / reset valid')}
          ${box('os', 'OS (PFSR)', 'Trap → Blocked → Ready')}
          ${box('disk', 'Backing Store (Đĩa)', 'Nạp trang thiếu / ghi victim')}
        </div>
        <div class="sim-box ${step.active === 'ram' ? 'hi-warn' : ''}" style="margin-top:8px;">
          <div class="sim-box-label">Physical Memory (RAM Frames)</div>
          <div class="sim-box-val">Chứa free frame hoặc chọn <code>victim page</code></div>
        </div>
      `;
    }
  });
}

// ======================== 14. PAGE REPLACEMENT (FIFO / BELADY / OPT / LRU) + WORKING-SET ========================
function traceReplace(algo, nFrames, seq) {
  const frames = [];
  const lastUsed = {};
  const loadedAt = {};
  let faults = 0;
  const steps = [];
  for (let i = 0; i < seq.length; i++) {
    const x = seq[i];
    let hit = frames.includes(x);
    let victim = null;
    if (!hit) {
      faults++;
      if (frames.length < nFrames) {
        frames.push(x);
        loadedAt[x] = i;
      } else {
        if (algo === 'fifo') {
          victim = frames.shift();
          frames.push(x);
        } else if (algo === 'lru') {
          victim = frames.reduce((a, b) => (lastUsed[a] < lastUsed[b] ? a : b));
          frames[frames.indexOf(victim)] = x;
        } else {
          const future = seq.slice(i + 1);
          const nextUse = (f) => { const k = future.indexOf(f); return k === -1 ? 1e9 : k; };
          victim = frames.reduce((a, b) => {
            const da = nextUse(a), db = nextUse(b);
            if (da !== db) return da > db ? a : b;
            return loadedAt[a] < loadedAt[b] ? a : b;
          });
          frames[frames.indexOf(victim)] = x;
        }
        loadedAt[x] = i;
      }
    }
    lastUsed[x] = i;
    steps.push({
      i, x, hit, victim, faults,
      frames: [...frames],
      seq,
      nFrames,
      title: `Lượt ${i + 1}: truy xuất trang ${x} → ${hit ? 'HIT ✓' : victim !== null ? `LỖI TRANG! Thay ${victim}` : 'LỖI TRANG (nạp frame trống)'}`,
      desc: hit
        ? `Trang <code>${x}</code> đã có trong RAM (${algo === 'lru' ? 'cập nhật lại mốc chạm mới nhất!' : 'không đổi tuổi nạp vào!'}).`
        : victim !== null
        ? `Đẩy <code>victim page = ${victim}</code> ra đĩa để nạp <code>${x}</code> (tổng lỗi trang hiện tại: <strong>${faults}</strong>).`
        : `Nạp <code>${x}</code> vào khung trống (tính là 1 lỗi trang — tổng: <strong>${faults}</strong>).`,
      tag: hit ? 'HIT' : `Fault #${faults}`,
      tagType: hit ? 'ok' : 'bad'
    });
  }
  return steps;
}

export function mountPageReplaceSim(mountEl) {
  const SLIDE_SEQ = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
  const BELADY_SEQ = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  const WS_SEQ = [2, 6, 1, 5, 7, 7, 7, 7, 5, 1, 6, 2, 3, 4, 1, 2, 3, 4, 4, 4];

  const buildSteps = (preset) => {
    if (preset === 'belady') {
      const f3 = traceReplace('fifo', 3, BELADY_SEQ);
      const f4 = traceReplace('fifo', 4, BELADY_SEQ);
      return BELADY_SEQ.map((x, i) => ({
        belady: true, i, x, s3: f3[i], s4: f4[i],
        title: `Belady lượt ${i + 1} (trang ${x}): 3 frames=${f3[i].faults} lỗi vs 4 frames=${f4[i].faults} lỗi`,
        desc: i === BELADY_SEQ.length - 1
          ? `<strong>NGHỊCH LÝ BELADY!</strong> Cấp 4 khung trang lại bị <strong>10 lỗi trang</strong> — NHIỀU hơn 3 khung trang (<strong>9 lỗi trang</strong>)!`
          : `So sánh trực tiếp FIFO với 3 khung và 4 khung trên cùng chuỗi <code>W10 tr.27</code>.`,
        tag: f4[i].faults > f3[i].faults ? '4f > 3f!' : 'Đang chạy',
        tagType: f4[i].faults > f3[i].faults ? 'bad' : ''
      }));
    }
    if (preset === 'ws') {
      const delta = 5;
      const m = 4;
      return WS_SEQ.map((_x, i) => {
        const start = Math.max(0, i - delta + 1);
        const win = WS_SEQ.slice(start, i + 1);
        const ws = [...new Set(win)];
        const D = ws.length;
        return {
          wsMode: true, i, start, delta, ws, D, m,
          title: `Cửa sổ trượt Δ = ${delta} tại t = ${i + 1} → WSS = ${D}`,
          desc: D > m
            ? `⚠️ <strong>D (${D}) &gt; m (${m}) ⇒ THRASHING!</strong> HĐH phải tạm dừng bớt tiến trình để thu hồi frame!`
            : `An toàn (<code>D = ${D} ≤ m = ${m}</code>): đủ khung trang chứa locality hiện tại.`,
          tag: D > m ? 'THRASHING!' : 'Đủ frame ✓',
          tagType: D > m ? 'bad' : 'ok'
        };
      });
    }
    return traceReplace(preset, 3, SLIDE_SEQ);
  };

  mountStepperSim(mountEl, {
    title: 'Thay trang FIFO / OPT / LRU, Belady & Cửa sổ Working-Set',
    badge: 'Ch8 · W10',
    slideRef: 'W10 tr.24–33, 43–46',
    whyStatic: 'PDF in dồn 20 cột tĩnh làm khó thấy thời điểm chạm lại (LRU) hay nhìn tương lai (OPT), và bỏ mất hiệu ứng trượt cửa sổ Δ của Working-Set.',
    presets: [
      { id: 'fifo', label: 'FIFO (15 lỗi)' },
      { id: 'lru', label: 'LRU (12 lỗi)' },
      { id: 'opt', label: 'OPT (9 lỗi)' },
      { id: 'belady', label: 'Belady (3 vs 4)' },
      { id: 'ws', label: 'Working-Set Δ' }
    ],
    defaultPreset: 'lru',
    speedMs: 1100,
    buildSteps,
    renderStep(stageEl, step) {
      if (step.wsMode) {
        const strip = WS_SEQ.map((v, k) => {
          const inWin = k >= step.start && k <= step.i;
          return `<span class="sim-seq-cell ${inWin ? 'in-win' : ''} ${k === step.i ? 'cur' : ''}">${v}</span>`;
        }).join('');
        stageEl.innerHTML = `
          <div class="sim-seq-row">${strip}</div>
          <div class="sim-summary-strip ${step.D > step.m ? 'strip-bad' : ''}" style="margin-top:10px;">
            <code>WS = {${step.ws.join(', ')}}</code> · <strong>WSS = ${step.D}</strong> / <code>m = ${step.m}</code> khung trang
          </div>
        `;
        return;
      }
      if (step.belady) {
        const renderRow = (lbl, st, bad) => `
          <div class="sim-box ${bad ? 'hi-bad' : ''}">
            <div class="sim-box-label">${lbl} · Lỗi: <strong>${st.faults}</strong></div>
            <div class="sim-chip-row">${st.frames.map((v) => `<div class="sim-slot hi-pri">${v}</div>`).join('')}</div>
          </div>`;
        stageEl.innerHTML = `
          <div class="sim-grid-2">
            ${renderRow('3 frames', step.s3, false)}
            ${renderRow('4 frames', step.s4, step.s4.faults > step.s3.faults)}
          </div>
          <div class="sim-seq-row" style="margin-top:10px;">
            ${BELADY_SEQ.map((v, k) => `<span class="sim-seq-cell ${k === step.i ? 'cur' : ''}">${v}</span>`).join('')}
          </div>
        `;
        return;
      }
      const strip = step.seq.map((v, k) => `<span class="sim-seq-cell ${k < step.i ? 'past' : ''} ${k === step.i ? 'cur' : ''}">${v}</span>`).join('');
      const slots = Array.from({ length: step.nFrames }, (_, k) => {
        const v = step.frames[k];
        return `<div class="sim-slot ${v === step.x ? (step.hit ? 'hi-ok' : 'hi-warn') : ''}">${v !== undefined ? v : '—'}</div>`;
      }).join('');
      stageEl.innerHTML = `
        <div class="sim-seq-row">${strip}</div>
        <div class="sim-chip-row" style="margin-top:12px;align-items:center;">
          <span class="soft" style="font-weight:700;">Khung RAM:</span> ${slots}
          ${step.victim !== null ? `<span class="badge badge-danger">Đẩy ra: ${step.victim}</span>` : ''}
        </div>
        <div class="sim-summary-strip" style="margin-top:10px;">Tổng lỗi trang hiện tại: <strong>${step.faults}</strong></div>
      `;
    }
  });
}
