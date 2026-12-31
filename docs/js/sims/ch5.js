import { mountStepperSim } from './engine.js?v=7';

// ======================== 4. RACE CONDITION INTERLEAVING (W06-1 tr.7-13) ========================
export function mountRaceConditionSim(mountEl) {
  const buildSteps = (preset) => {
    if (preset === 'q3') {
      return [
        { p: '—', instr: 'Khởi tạo', r1: '?', r2: '?', count: 5, active: -1, title: 'Trạng thái ban đầu', desc: '<code>count = 5</code>. Quantum = <code>3</code> nên Producer sẽ chạy trọn cả 3 lệnh máy của <code>count++</code>.', tag: 'count = 5' },
        { p: 'Producer', instr: 'reg1 = count', r1: '5', r2: '?', count: 5, active: 0, title: 'Lệnh 1/3 của Producer', desc: 'Đọc <code>count = 5</code> vào thanh ghi <code>reg1</code>.', tag: 'Load' },
        { p: 'Producer', instr: 'reg1 = reg1 + 1', r1: '6', r2: '?', count: 5, active: 1, title: 'Lệnh 2/3 của Producer', desc: 'Tăng <code>reg1</code> lên <code>6</code> (chưa ghi ra RAM).', tag: 'Inc' },
        { p: 'Producer', instr: 'count = reg1', r1: '6', r2: '?', count: 6, active: 2, title: 'Lệnh 3/3 của Producer — Hết quantum', desc: 'Ghi <code>count = 6</code> ra RAM. Chuyển sang Consumer!', tag: 'Store → 6', tagType: 'ok' },
        { p: 'Consumer', instr: 'reg2 = count', r1: '6', r2: '6', count: 6, active: 3, title: 'Lệnh 1/3 của Consumer', desc: 'Consumer đọc được giá trị <strong>mới nhất</strong> <code>count = 6</code>.', tag: 'Load' },
        { p: 'Consumer', instr: 'reg2 = reg2 - 1', r1: '6', r2: '5', count: 6, active: 4, title: 'Lệnh 2/3 của Consumer', desc: 'Giảm <code>reg2</code> xuống <code>5</code>.', tag: 'Dec' },
        { p: 'Consumer', instr: 'count = reg2', r1: '6', r2: '5', count: 5, active: 5, title: 'Kết thúc đúng: count = 5!', desc: 'Không bị cắt ngang giữa <code>count++</code> nên kết quả vẫn nhất quán (<strong>5</strong>).', tag: 'Nhất quán ✓', tagType: 'ok' }
      ];
    }
    return [
      { p: '—', instr: 'Khởi tạo', r1: '?', r2: '?', count: 5, active: -1, title: 'Trạng thái ban đầu', desc: '<code>count = 5</code>. Quantum = <code>2</code> → CPU sẽ cắt ngang <strong>giữa</strong> <code>count++</code> và <code>count--</code>!', tag: 'count = 5' },
      { p: 'Producer', instr: 'reg1 = count', r1: '5', r2: '?', count: 5, active: 0, title: 'P: reg1 = count', desc: 'Producer đọc <code>count = 5</code> vào <code>reg1</code>.', tag: 'Load' },
      { p: 'Producer', instr: 'reg1 = reg1 + 1', r1: '6', r2: '?', count: 5, active: 1, title: 'P: reg1 = reg1 + 1 (HẾT QUANTUM!)', desc: '⚠️ Bị ngắt trước khi kịp ghi <code>6</code> ra RAM! <code>count</code> vẫn đang là <code>5</code>.', tag: 'Preempted!', tagType: 'warn' },
      { p: 'Consumer', instr: 'reg2 = count', r1: '6', r2: '5', count: 5, active: 3, title: 'C: reg2 = count (ĐỌC NHẦM SỐ CŨ!)', desc: 'Consumer đọc phải <code>count = 5</code> cũ thay vì <code>6</code>!', tag: 'Stale read', tagType: 'bad' },
      { p: 'Consumer', instr: 'reg2 = reg2 - 1', r1: '6', r2: '4', count: 5, active: 4, title: 'C: reg2 = reg2 - 1 (HẾT QUANTUM!)', desc: 'Consumer tính được <code>reg2 = 4</code> rồi nhường CPU lại cho Producer.', tag: 'Dec' },
      { p: 'Producer', instr: 'count = reg1', r1: '6', r2: '4', count: 6, active: 2, title: 'P: count = reg1 (ghi 6)', desc: 'Producer ghi <code>6</code> ra RAM (sẽ bị Consumer ghi đè ngay sau đây!).', tag: 'Store → 6', tagType: 'warn' },
      { p: 'Consumer', instr: 'count = reg2', r1: '6', r2: '4', count: 4, active: 5, title: 'RACE CONDITION! Kết quả sai: count = 4!', desc: 'Consumer ghi đè <code>4</code> lên <code>6</code>. Tăng 1 và giảm 1 từ <code>5</code> nhưng lại ra <strong>4</strong> → <strong>data inconsistency</strong>!', tag: 'SAI (4 ≠ 5)!', tagType: 'bad' }
    ];
  };

  mountStepperSim(mountEl, {
    title: 'Đan xen lệnh máy gây Race Condition (count++ / count--)',
    badge: 'Ch5 · W06-1',
    slideRef: 'W06-1 tr.7–11',
    whyStatic: 'Bảng tĩnh trên slide tr.11 không cho thấy khoảnh khắc chuyển ngữ cảnh cắt ngang 1 dòng lệnh C khiến giá trị cũ bị ghi đè.',
    presets: [
      { id: 'q2', label: 'Quantum = 2 (Lỗi Race!)' },
      { id: 'q3', label: 'Quantum = 3 (Đúng)' }
    ],
    buildSteps,
    renderStep(stageEl, step, _i, _t, preset) {
      const pLines = ['reg1 = count', 'reg1 = reg1 + 1', 'count = reg1'];
      const cLines = ['reg2 = count', 'reg2 = reg2 - 1', 'count = reg2'];
      const lineCls = (k) => (step.active === k ? 'sim-code-active' : '');
      const badFinal = preset === 'q2' && step.active === 5;
      stageEl.innerHTML = `
        <div class="sim-grid-2">
          <div class="sim-box">
            <div class="sim-box-label">Producer (<code>count++</code>)</div>
            ${pLines.map((l, k) => `<div class="sim-code-line ${lineCls(k)}">${l}</div>`).join('')}
            <div class="soft" style="margin-top:6px;">reg1 = <strong>${step.r1}</strong></div>
          </div>
          <div class="sim-box">
            <div class="sim-box-label">Consumer (<code>count--</code>)</div>
            ${cLines.map((l, k) => `<div class="sim-code-line ${lineCls(k + 3)}">${l}</div>`).join('')}
            <div class="soft" style="margin-top:6px;">reg2 = <strong>${step.r2}</strong></div>
          </div>
        </div>
        <div class="sim-summary-strip ${badFinal ? 'strip-bad' : ''}">
          Bộ nhớ dùng chung: <strong><code>count = ${step.count}</code></strong> (kỳ vọng sau cả hai: <strong>5</strong>)
        </div>
      `;
    }
  });
}

// ======================== 5. PETERSON, REORDERING & MEMORY BARRIER (W06-1 tr.31-55) ========================
export function mountPetersonSim(mountEl) {
  const buildSteps = (preset) => {
    if (preset === 'gp1') {
      return [
        { p0: 'Ready', p1: 'CS', vars: 'turn = 1', title: 'GP1 (chỉ dùng biến turn): P1 đang ở CS', desc: 'Luân phiên nghiêm ngặt: <code>P0</code> chỉ vào được khi <code>turn == 0</code>.', tag: 'turn = 1' },
        { p0: 'Chờ turn==0', p1: 'RS (ở ngoài CS rất lâu)', vars: 'turn = 1 → 0 → 1', title: 'P0 muốn vào liên tục nhưng P1 bận ở RS', desc: 'Giả sử <code>P1</code> trả lượt rồi nhanh chóng quay lại RS lâu không vào CS nữa: lần tiếp theo <code>P0</code> bị kẹt mãi chờ <code>turn == 0</code>!', tag: 'Vi phạm Progress!', tagType: 'bad' }
      ];
    }
    if (preset === 'gp2') {
      return [
        { p0: 'flag[0]=true', p1: 'flag[1]=true', vars: 'flag = [true, true]', title: 'GP2 (chỉ dùng flag[]): cả hai cùng giơ cờ!', desc: '<code>P0</code> đặt <code>flag[0]=true</code> rồi bị ngắt; <code>P1</code> cũng đặt <code>flag[1]=true</code>.', tag: 'Both true', tagType: 'warn' },
        { p0: 'while(flag[1]); ← KẸT!', p1: 'while(flag[0]); ← KẸT!', vars: 'flag = [true, true]', title: 'Deadlock! Cả hai cùng đứng chờ nhau', desc: 'Không ai chịu hạ cờ để vào CS → <strong>vi phạm Progress & Bounded waiting</strong>.', tag: 'DEADLOCK!', tagType: 'bad' }
      ];
    }
    if (preset === 'peterson') {
      return [
        { p0: 'flag[0]=true', p1: 'Idle', vars: 'flag=[T, F], turn=?', title: '1. P0 muốn vào CS', desc: '<code>P0</code> giơ cờ báo muốn vào vùng tranh chấp.', tag: 'Peterson' },
        { p0: 'turn=1', p1: 'flag[1]=true; turn=0', vars: 'flag=[T, T], turn=0', title: '2. Cả hai cùng nhường lượt nhau', desc: '<code>P0</code> đặt <code>turn=1</code> trước, sau đó <code>P1</code> ghi đè <code>turn=0</code>. Ai ghi <strong>sau cùng</strong> sẽ nhường!', tag: 'turn = 0', tagType: 'ok' },
        { p0: 'Vào CS ✓ (turn==0)', p1: 'while(flag[0] && turn==0) chờ', vars: 'flag=[T, T], turn=0', title: '3. Chỉ đúng P0 được vào CS', desc: '<code>P0</code> thấy <code>turn != 1</code> nên thoát vòng lặp vào CS ngay; <code>P1</code> chờ đúng 1 lượt.', tag: 'Đạt cả 3 yêu cầu ✓', tagType: 'ok' }
      ];
    }
    if (preset === 'reorder') {
      return [
        { p0: 'ĐẢO: flag = true trước!', p1: 'while (!flag);', vars: 'RAM: x=0, flag=true', title: 'CPU/Compiler đảo 2 lệnh độc lập của Thread 1!', desc: 'Code viết <code>x=100; flag=true;</code> nhưng bị đảo thành <strong><code>flag=true; x=100;</code></strong>!', tag: 'Reordered!', tagType: 'warn' },
        { p0: '(chưa kịp ghi x=100)', p1: 'print(x) → IN RA 0!!', vars: 'RAM: x=0, flag=true', title: 'Thread 2 đọc thấy flag=true nhưng x VẪN = 0!', desc: 'Đây là lý do <strong>Peterson chạy sai trên CPU hiện đại</strong> — do <code>instruction reordering</code>.', tag: 'SAI (in 0)!', tagType: 'bad' }
      ];
    }
    return [
      { p0: 'x = 100;', p1: 'while (!flag);', vars: 'Store buffer: x=100', title: '1. Thread 1 ghi x = 100', desc: 'Trước khi đặt <code>flag = true</code>, Thread 1 chèn <code>memory_barrier()</code>.', tag: 'Barrier' },
      { p0: 'memory_barrier()', p1: 'while (!flag);', vars: 'Flush → RAM: x=100 ✓', title: '2. Memory Barrier ép đẩy x=100 ra RAM', desc: 'Mọi thay đổi bộ nhớ phía trước PHẢI hiển thị tới mọi CPU khác trước khi lệnh <code>flag=true</code> chạy.', tag: 'Synced', tagType: 'ok' },
      { p0: 'flag = true;', p1: 'thoát while → memory_barrier() → print(x)', vars: 'RAM: x=100, flag=true', title: '3. Thread 2 đọc chắc chắn ra 100!', desc: 'Lưu ý sửa lỗi slide <code>W06-1 tr.55</code>: phía đọc đặt <code>memory_barrier()</code> <strong>sau</strong> vòng <code>while (!flag);</code> và trước <code>print x</code>.', tag: 'ĐÚNG (in 100)!', tagType: 'ok' }
    ];
  };

  mountStepperSim(mountEl, {
    title: 'So sánh GP1 / GP2 / Peterson / Reordering / Memory Barrier',
    badge: 'Ch5 · W06-1',
    slideRef: 'W06-1 tr.31–55',
    whyStatic: 'PDF không diễn tả được cú đảo lệnh âm thầm trên kiến trúc hiện đại hay khoảnh khắc cả hai cùng đặt flag=true.',
    presets: [
      { id: 'gp1', label: 'GP1 (turn)' },
      { id: 'gp2', label: 'GP2 (flag)' },
      { id: 'peterson', label: 'Peterson ✓' },
      { id: 'reorder', label: 'Reordering lỗi' },
      { id: 'barrier', label: 'Memory Barrier ✓' }
    ],
    defaultPreset: 'peterson',
    buildSteps,
    renderStep(stageEl, step) {
      stageEl.innerHTML = `
        <div class="sim-grid-2">
          <div class="sim-box">
            <div class="sim-box-label">Tiến trình / Luồng 0 (P0 / T1)</div>
            <div class="sim-box-val">${step.p0}</div>
          </div>
          <div class="sim-box">
            <div class="sim-box-label">Tiến trình / Luồng 1 (P1 / T2)</div>
            <div class="sim-box-val">${step.p1}</div>
          </div>
        </div>
        <div class="sim-summary-strip">Biến chia sẻ / Bộ nhớ: <code>${step.vars}</code></div>
      `;
    }
  });
}

// ======================== 6. SEMAPHORE QUEUE & SIGN SEMANTICS (W06-2 tr.15-32) ========================
export function mountSemaphoreQueueSim(mountEl) {
  const buildSteps = (preset) => {
    if (preset === 'deadlock') {
      return [
        { s: 1, q: 1, qs: [], qq: [], note: 'S = 1, Q = 1 (khởi tạo)', title: '1. Hai semaphore S và Q cùng rảnh', desc: '<code>P0</code> gọi <code>wait(S); wait(Q);</code> còn <code>P1</code> gọi ngược lại <code>wait(Q); wait(S);</code>.', tag: 'S=1, Q=1' },
        { s: 0, q: 0, qs: [], qq: [], note: 'P0 giữ S · P1 giữ Q', title: '2. Mỗi bên giữ 1 semaphore rồi bị ngắt', desc: '<code>P0</code> thành công <code>wait(S) → S=0</code>; <code>P1</code> thành công <code>wait(Q) → Q=0</code>.', tag: 'Đan xen!', tagType: 'warn' },
        { s: -1, q: -1, qs: ['P1'], qq: ['P0'], note: 'P0 chờ Q · P1 chờ S', title: '3. DEADLOCK! Cả hai bị blocked vĩnh viễn', desc: '<code>P0</code> gọi <code>wait(Q) → Q=-1</code> ngủ ở <code>Q->list</code>; <code>P1</code> gọi <code>wait(S) → S=-1</code> ngủ ở <code>S->list</code>.', tag: 'DEADLOCK!', tagType: 'bad' }
      ];
    }
    return [
      { val: 1, q: [], run: 'Rảnh', title: '1. Khởi tạo S = 1 (Binary semaphore)', desc: '<code>S->value = 1</code> ≥ 0 nghĩa là có thể gọi <code>wait(S)</code> thêm <strong>1 lần</strong> mà không bị block.', tag: 'S = 1', tagType: 'ok' },
      { val: 0, q: [], run: 'P1 đang trong CS', title: '2. P1 gọi wait(S) → S-- = 0 (KHÔNG block!)', desc: '<strong>Bẫy đề thi:</strong> sau khi giảm còn <code>0</code> (không âm), <code>P1</code> vẫn đi thẳng vào CS!', tag: 'S = 0 (vào CS)', tagType: 'ok' },
      { val: -1, q: ['P2'], run: 'P1 đang trong CS', title: '3. P2 gọi wait(S) → S-- = -1 (< 0 → BLOCKED!)', desc: 'Giá trị <strong>âm</strong> → thêm PCB của <code>P2</code> vào <code>S->list</code> và gọi <code>block()</code>.', tag: '1 đợi (|-1|)', tagType: 'warn' },
      { val: -2, q: ['P2', 'P3'], run: 'P1 đang trong CS', title: '4. P3 gọi wait(S) → S-- = -2 (< 0 → BLOCKED!)', desc: '<code>|S->value| = 2</code> nghĩa là đang có đúng <strong>2 tiến trình</strong> đợi trong <code>S->list</code>.', tag: '2 đợi (|-2|)', tagType: 'warn' },
      { val: -1, q: ['P3'], run: 'P2 được đánh thức → Ready', title: '5. P1 gọi signal(S) → S++ = -1 (<= 0 → WAKEUP!)', desc: 'Sau khi tăng vẫn <code><= 0</code> → lấy <code>P2</code> khỏi <code>S->list</code> và gọi <code>wakeup(P2)</code>!', tag: 'Wakeup P2', tagType: 'ok' },
      { val: 0, q: [], run: 'P3 được đánh thức → Ready', title: '6. P2 gọi signal(S) → S++ = 0 (<= 0 → WAKEUP!)', desc: 'Đánh thức nốt <code>P3</code>. Hàng đợi <code>S->list</code> bây giờ đã trống.', tag: 'Wakeup P3', tagType: 'ok' },
      { val: 1, q: [], run: 'Rảnh', title: '7. P3 gọi signal(S) → S++ = 1 (> 0)', desc: 'Trở lại trạng thái ban đầu: <code>S = 1</code>, không còn ai chờ.', tag: 'S = 1', tagType: 'ok' }
    ];
  };

  mountStepperSim(mountEl, {
    title: 'Hàng đợi PCB của Semaphore (wait / signal & Deadlock)',
    badge: 'Ch5 · W06-2',
    slideRef: 'W06-2 tr.15, 22, 28, 31–32',
    whyStatic: 'PDF tr.15 dồn cả chuỗi biến đổi 1→0→-1→-2→-1→0→1 vào một ảnh tĩnh khiến người mới rất dễ nhầm điều kiện < 0 với <= 0.',
    presets: [
      { id: 'queue', label: 'Hàng đợi S->list (1→-2→1)' },
      { id: 'deadlock', label: 'Deadlock đảo thứ tự wait()' }
    ],
    buildSteps,
    renderStep(stageEl, step, _i, _t, preset) {
      if (preset === 'deadlock') {
        stageEl.innerHTML = `
          <div class="sim-grid-2">
            <div class="sim-box ${step.s < 0 ? 'hi-bad' : ''}"><div class="sim-box-label">Semaphore S = <strong>${step.s}</strong></div><div class="sim-chip-row">${step.qs.map((x) => `<span class="badge badge-danger">${x} bị block</span>`).join('') || '<span class="soft">Hàng đợi trống</span>'}</div></div>
            <div class="sim-box ${step.q < 0 ? 'hi-bad' : ''}"><div class="sim-box-label">Semaphore Q = <strong>${step.q}</strong></div><div class="sim-chip-row">${step.qq.map((x) => `<span class="badge badge-danger">${x} bị block</span>`).join('') || '<span class="soft">Hàng đợi trống</span>'}</div></div>
          </div>
          <div class="sim-summary-strip ${step.s < 0 ? 'strip-bad' : ''}">${step.note}</div>
        `;
        return;
      }
      stageEl.innerHTML = `
        <div class="sim-grid-3">
          <div class="sim-box ${step.val < 0 ? 'hi-warn' : 'hi-ok'}">
            <div class="sim-box-label">S->value</div>
            <div class="sim-big-num">${step.val}</div>
            <div class="soft">${step.val >= 0 ? `Còn gọi wait() được ${step.val} lần` : `Đang block ${Math.abs(step.val)} PCB`}</div>
          </div>
          <div class="sim-box">
            <div class="sim-box-label">Trong CS / Vừa đánh thức</div>
            <div class="sim-box-val">${step.run}</div>
          </div>
          <div class="sim-box">
            <div class="sim-box-label">Hàng đợi S->list (PCB)</div>
            <div class="sim-chip-row">${step.q.map((x) => `<span class="badge badge-warn">${x}</span>`).join('') || '<span class="soft">Trống</span>'}</div>
          </div>
        </div>
      `;
    }
  });
}

// ======================== 7. MONITOR 3 QUEUES (W06-2 tr.34-40) ========================
export function mountMonitorQueuesSim(mountEl) {
  const buildSteps = () => [
    { active: 'P1', entry: ['P2'], cond: [], urgent: [], title: '1. P1 ở trong Monitor, P2 đợi ngoài entry queue', desc: 'Monitor đảm bảo loại trừ tương hỗ tự động: tại 1 thời điểm chỉ có <strong>1 tiến trình</strong> hoạt động bên trong.', tag: 'Entry queue' },
    { active: '—', entry: ['P2'], cond: ['P1'], urgent: [], title: '2. P1 gọi x.wait() → sang condition queue x', desc: '<code>P1</code> bị block trên biến điều kiện <code>x</code> và nhường quyền vào Monitor.', tag: 'x.wait()', tagType: 'warn' },
    { active: 'P2', entry: [], cond: ['P1'], urgent: [], title: '3. P2 từ entry queue vào Monitor', desc: 'Vì Monitor đã trống, <code>P2</code> tiến vào gọi thủ tục và làm thỏa điều kiện.', tag: 'Vào Monitor', tagType: 'ok' },
    { active: 'P1', entry: [], cond: [], urgent: ['P2'], title: '4. P2 gọi x.signal() → P2 nhường vào urgent queue!', desc: '<code>P1</code> được đánh thức chạy tiếp trong Monitor; <code>P2</code> tạm dừng trong <strong>urgent queue</strong> để giữ loại trừ tương hỗ.', tag: 'Urgent queue', tagType: 'warn' },
    { active: 'P2', entry: [], cond: [], urgent: [], title: '5. P1 xong → P2 từ urgent queue chạy nốt', desc: '<strong>Khác Semaphore:</strong> nếu gọi <code>x.signal()</code> khi <code>condition queue x</code> đang rỗng thì lệnh đó <strong>không có tác dụng gì</strong>!', tag: 'Mất nếu rỗng', tagType: 'ok' }
  ];

  mountStepperSim(mountEl, {
    title: 'Ba hàng đợi bên trong Monitor (Entry / Condition / Urgent)',
    badge: 'Ch5 · W06-2',
    slideRef: 'W06-2 tr.34–40',
    whyStatic: 'Hình trên PDF tr.39 vẽ tĩnh cả 3 hàng đợi cùng lúc nên khó theo dõi lúc nào tiến trình rơi vào urgent queue.',
    buildSteps,
    renderStep(stageEl, step) {
      stageEl.innerHTML = `
        <div class="sim-grid-2">
          <div class="sim-box hi-pri">
            <div class="sim-box-label">Entry Queue (chờ vào)</div>
            <div class="sim-chip-row">${step.entry.map((x) => `<span class="badge badge-primary">${x}</span>`).join('') || '<span class="soft">Trống</span>'}</div>
          </div>
          <div class="sim-box hi-ok">
            <div class="sim-box-label">Đang chạy trong Monitor (tối đa 1)</div>
            <div class="sim-big-num" style="font-size:1.3rem;">${step.active}</div>
          </div>
          <div class="sim-box hi-warn">
            <div class="sim-box-label">Condition Queue x (x.wait())</div>
            <div class="sim-chip-row">${step.cond.map((x) => `<span class="badge badge-warn">${x}</span>`).join('') || '<span class="soft">Trống</span>'}</div>
          </div>
          <div class="sim-box">
            <div class="sim-box-label">Urgent Queue (sau x.signal())</div>
            <div class="sim-chip-row">${step.urgent.map((x) => `<span class="badge badge-danger">${x}</span>`).join('') || '<span class="soft">Trống</span>'}</div>
          </div>
        </div>
      `;
    }
  });
}

// ======================== 8. THREE CLASSIC SYNC PROBLEMS (W06-2 tr.45-70) ========================
export function mountClassicSyncSim(mountEl) {
  const buildSteps = (preset) => {
    if (preset === 'rw') {
      return [
        { room: ['W1'], rwQ: [], muQ: [], rc: 0, title: '1. Writer W1 đang ghi trong CSDL', desc: '<code>W1</code> giữ độc quyền <code>rw_mutex</code> (<code>= 0</code>). <code>mutex = 1</code>, <code>read_count = 0</code>.', tag: 'W1 inside', tagType: 'warn' },
        { room: ['W1'], rwQ: ['R1'], muQ: [], rc: 1, title: '2. Reader R1 tới → kẹt ở rw_mutex!', desc: '<code>R1</code> lấy được <code>mutex</code>, tăng <code>read_count = 1</code> rồi gọi <code>wait(rw_mutex)</code> → <strong>bị chặn tại <code>rw_mutex</code></strong> (khi vẫn đang giữ <code>mutex</code>!).', tag: 'R1 ở rw_mutex', tagType: 'bad' },
        { room: ['W1'], rwQ: ['R1'], muQ: ['R2', 'R3'], rc: 1, title: '3. R2, R3 tới sau → kẹt hết ở mutex!', desc: '<strong>CỰC HAY RA THI (tr.60):</strong> Có <code>n=3</code> Readers chờ thì đúng <strong>1 Reader (R1)</strong> ở <code>rw_mutex</code> và <strong>n−1 = 2 Readers (R2, R3)</strong> ở <code>mutex</code>!', tag: '1 ở rw · n−1 ở mutex', tagType: 'warn' },
        { room: ['R1', 'R2', 'R3'], rwQ: [], muQ: [], rc: 3, title: '4. W1 rời đi → cả 3 Reader đọc đồng thời!', desc: '<code>W1</code> gọi <code>signal(rw_mutex)</code> → <code>R1</code> nhả <code>mutex</code>, đánh thức lần lượt <code>R2, R3</code> cùng vào đọc. (Lưu ý: nếu còn Writer chờ, OS có thể đánh thức Reader hoặc Writer.)', tag: 'Đọc đồng thời ✓', tagType: 'ok' }
      ];
    }
    if (preset === 'dp') {
      return [
        { ph: ['T', 'T', 'T', 'T', 'T'], title: '1. Bàn tròn 5 triết gia (5 chiếc đũa)', desc: 'Mỗi triết gia cần đủ 2 chiếc đũa (trái và phải) để ăn. Trong cách cài cơ bản, ai cũng cầm đũa trái trước.', tag: 'Thinking' },
        { ph: ['L', 'L', 'L', 'L', 'L'], title: '2. Cả 5 cùng cầm đũa trái → DEADLOCK!', desc: 'Không còn đũa phải cho bất kỳ ai → cả 5 đứng chờ mãi mãi! (<code>CK-2223-1 c.6</code>, <code>CK-2425-1 c.12</code>)', tag: 'DEADLOCK!', tagType: 'bad' },
        { ph: ['E', 'T', 'E', 'T', 'T'], title: '3. Bất đối xứng (lẻ trái→phải, chẵn phải→trái)', desc: 'Phá chu trình đợi → <strong>tránh được deadlock</strong> (cũng như tối đa 4 người / cầm 2 đũa trong CS / Monitor). <strong>Vẫn có thể xảy ra starvation!</strong>', tag: 'Tránh deadlock ✓', tagType: 'ok' }
      ];
    }
    return [
      { buf: ['A', 'B', 'C', 'D'], empty: 0, full: 4, mutex: 1, status: 'Đầy 4/4', title: '1. Bộ đệm đầy (empty = 0, full = 4, mutex = 1)', desc: 'Minh họa <strong>lỗi kinh điển</strong> khi đảo <code>wait(mutex)</code> lên TRƯỚC <code>wait(empty)</code> (<code>W06-2 tr.52–53</code>).', tag: 'Đầy 4/4', tagType: 'warn' },
      { buf: ['A', 'B', 'C', 'D'], empty: -1, full: 4, mutex: 0, status: 'Producer giữ mutex & kẹt ở wait(empty)!', title: '2. Producer giữ mutex rồi ngủ ở wait(empty)', desc: 'Producer gọi <code>wait(mutex) → mutex=0</code>, sau đó gọi <code>wait(empty) → empty=-1</code> nên <strong>bị block khi đang ôm mutex!</strong>', tag: 'Đảo thứ tự wait()', tagType: 'bad' },
      { buf: ['A', 'B', 'C', 'D'], empty: -1, full: 3, mutex: -1, status: 'Consumer kẹt ở wait(mutex)! DEADLOCK!', title: '3. Consumer tới → kẹt ở wait(mutex) → DEADLOCK!', desc: 'Consumer không thể vào lấy phần tử để <code>signal(empty)</code> vì Producer đang giữ <code>mutex</code>! <strong>Bài học:</strong> luôn đặt <code>wait(empty/full)</code> <strong>trước</strong> <code>wait(mutex)</code>.', tag: 'DEADLOCK!', tagType: 'bad' }
    ];
  };

  mountStepperSim(mountEl, {
    title: 'Ba bài toán đồng bộ kinh điển (BB / Readers–Writers / Triết gia)',
    badge: 'Ch5 · W06-2',
    slideRef: 'W06-2 tr.45–70',
    whyStatic: 'PDF chỉ trình bày mã giả tĩnh; mô phỏng cho thấy trực tiếp cách queue bị tách đôi ở Readers–Writers và deadlock khi đảo wait(mutex).',
    presets: [
      { id: 'rw', label: 'Readers–Writers (tr.60)' },
      { id: 'bb', label: 'Bounded-Buffer lỗi' },
      { id: 'dp', label: 'Dining-Philosopher' }
    ],
    buildSteps,
    renderStep(stageEl, step, _i, _t, preset) {
      if (preset === 'rw') {
        stageEl.innerHTML = `
          <div class="sim-grid-3">
            <div class="sim-box hi-ok">
              <div class="sim-box-label">CSDL (read_count = ${step.rc})</div>
              <div class="sim-chip-row">${step.room.map((x) => `<span class="badge ${x.startsWith('W') ? 'badge-danger' : 'badge-success'}">${x}</span>`).join('')}</div>
            </div>
            <div class="sim-box ${step.rwQ.length ? 'hi-bad' : ''}">
              <div class="sim-box-label">Hàng đợi rw_mutex</div>
              <div class="sim-chip-row">${step.rwQ.map((x) => `<span class="badge badge-danger">${x}</span>`).join('') || '<span class="soft">Trống</span>'}</div>
            </div>
            <div class="sim-box ${step.muQ.length ? 'hi-warn' : ''}">
              <div class="sim-box-label">Hàng đợi mutex</div>
              <div class="sim-chip-row">${step.muQ.map((x) => `<span class="badge badge-warn">${x}</span>`).join('') || '<span class="soft">Trống</span>'}</div>
            </div>
          </div>
        `;
        return;
      }
      if (preset === 'dp') {
        const labels = { T: 'Nghĩ', L: 'Giữ đũa trái!', E: 'Đang ăn ✓' };
        const cls = { T: '', L: 'hi-bad', E: 'hi-ok' };
        stageEl.innerHTML = `
          <div class="sim-ph-grid">
            ${step.ph.map((st, i) => `<div class="sim-box ${cls[st]}"><div class="sim-box-label">Triết gia P${i}</div><div class="sim-box-val">${labels[st]}</div></div>`).join('')}
          </div>
        `;
        return;
      }
      stageEl.innerHTML = `
        <div class="sim-chip-row" style="margin-bottom:10px;">
          ${step.buf.map((x) => `<div class="sim-slot hi-pri">${x}</div>`).join('')}
        </div>
        <div class="sim-grid-3">
          <div class="sim-box ${step.empty < 0 ? 'hi-bad' : ''}"><div class="sim-box-label">empty</div><div class="sim-big-num">${step.empty}</div></div>
          <div class="sim-box"><div class="sim-box-label">full</div><div class="sim-big-num">${step.full}</div></div>
          <div class="sim-box ${step.mutex < 0 ? 'hi-bad' : ''}"><div class="sim-box-label">mutex</div><div class="sim-big-num">${step.mutex}</div></div>
        </div>
        <div class="sim-summary-strip ${step.mutex < 0 ? 'strip-bad' : ''}">${step.status}</div>
      `;
    }
  });
}
