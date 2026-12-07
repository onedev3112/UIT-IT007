# Tổng Hợp Kiến Thức Thi Cuối Kỳ — Hệ Điều Hành (IT007 · UIT)

> [!NOTE]
> **Phạm vi & đối tượng đọc:** Dành cho người muốn ôn lại từ gốc (kể cả khi chưa nắm nền tảng) để hiểu bản chất, nhớ thuật ngữ tiếng Anh và giải chắc trắc nghiệm/tự luận cuối kỳ.
> - **Trọng tâm thi:** **Chương 5 → Chương 8** (`W06-1`, `W06-2`, `W08`, `W09`, `W10`), đối chiếu theo **6 đề cuối kỳ 2020–2025**.
> - **Bổ trợ nền tảng:** Tóm gọn các khái niệm **Chương 1–3** liên hệ trực tiếp sang Ch5–8 và khung **Chương 4 — Định thời CPU** (`W04`, `W05` đến hết slide 28) phòng trường hợp cuối kỳ hỏi một phần Ch4.
> - **Không thi:** Chương 9 (Linux/Windows) được loại khỏi tài liệu này theo xác nhận ngày 03/12/2026 (bản tra cứu riêng vẫn giữ ở `output/chuong-9/`).
> - **Quy ước dẫn nguồn:** `Mã nguồn + trang PDF / slide` tính từ 1. Phần kiến thức giáo trình ngoài slide (dùng cho vài câu đề cũ) được ghi rõ nhãn `[Bổ trợ giáo trình]`.

---

## Mục lục nhảy nhanh

- [Phần 0 · Nền tảng Ch1–Ch4 để hiểu Ch5–Ch8](#phần-0--nền-tảng-ch1ch4-để-hiểu-ch5ch8)
  - [0.1. Phần cứng, Ngắt và Chế độ hoạt động (Ch1)](#01-phần-cứng-ngắt-và-chế-độ-hoạt-động-ch1)
  - [0.2. Tiến trình, PCB, Trạng thái, IPC và Tiểu trình (Ch3)](#02-tiến-trình-pcb-trạng-thái-ipc-và-tiểu-trình-ch3)
  - [0.3. Trọng tâm Định thời CPU (Ch4 · W04 & W05 slide 1–28)](#03-trọng-tâm-định-thời-cpu-ch4--w04--w05-slide-128)
- [Chương 5 · Đồng bộ hóa tiến trình (W06-1, W06-2)](#chương-5--đồng-bộ-hóa-tiến-trình-w06-1-w06-2)
  - [5.1. Race condition, Vùng tranh chấp & 3 yêu cầu](#51-race-condition-vùng-tranh-chấp--3-yêu-cầu)
  - [5.2. Phân loại, Cấm ngắt, Peterson & Memory Barrier](#52-phân-loại-cấm-ngắt-peterson--memory-barrier)
  - [5.3. Mutex Locks & Semaphore](#53-mutex-locks--semaphore)
  - [5.4. Monitor, Condition Variable & Liveness](#54-monitor-condition-variable--liveness)
  - [5.5. Ba bài toán đồng bộ kinh điển](#55-ba-bài-toán-đồng-bộ-kinh-điển)
- [Chương 6 · Tắc nghẽn — Deadlock (W08)](#chương-6--tắc-nghẽn--deadlock-w08)
  - [6.1. Định nghĩa & 4 điều kiện cần](#61-định-nghĩa--4-điều-kiện-cần)
  - [6.2. Đồ thị cấp phát tài nguyên (RAG)](#62-đồ-thị-cấp-phát-tài-nguyên-rag)
  - [6.3. Bốn hướng xử lý, Ngăn & Tránh Deadlock (Banker)](#63-bốn-hướng-xử-lý-ngăn--tránh-deadlock-banker)
  - [6.4. Phát hiện & Phục hồi Deadlock](#64-phát-hiện--phục-hồi-deadlock)
- [Chương 7 · Quản lý bộ nhớ (W09)](#chương-7--quản-lý-bộ-nhớ-w09)
  - [7.1. Cơ sở, Kiểu địa chỉ & Chuyển đổi địa chỉ](#71-cơ-sở-kiểu-địa-chỉ--chuyển-đổi-địa-chỉ)
  - [7.2. Dynamic Linking vs Dynamic Loading](#72-dynamic-linking-vs-dynamic-loading)
  - [7.3. Phân mảnh, Phân vùng, 4 chiến lược Placement & Swapping](#73-phân-mảnh-phân-vùng-4-chiến-lược-placement--swapping)
  - [7.4. Phân trang (Paging), PTBR/PTLR, TLBs & EAT](#74-phân-trang-paging-ptbrptlr-tlbs--eat)
- [Chương 8 · Bộ nhớ ảo — Virtual Memory (W10)](#chương-8--bộ-nhớ-ảo--virtual-memory-w10)
  - [8.1. Tổng quan, Điều kiện cài đặt, Demand Paging & PFSR](#81-tổng-quan-điều-kiện-cài-đặt-demand-paging--pfsr)
  - [8.2. Các giải thuật thay trang (FIFO, Belady, OPT, LRU)](#82-các-giải-thuật-thay-trang-fifo-belady-opt-lru)
  - [8.3. Cấp phát Frames, Thrashing, Locality & Working-Set](#83-cấp-phát-frames-thrashing-locality--working-set)
- [Phụ lục thực chiến thi cuối kỳ](#phụ-lục-thực-chiến-thi-cuối-kỳ)
  - [A. Bảng từ khóa tiếng Anh điền khuyết (1–3 từ)](#a-bảng-từ-khóa-tiếng-anh-điền-khuyết-13-từ)
  - [B. Sổ tay giải nhanh 5 dạng bài tự luận & tính toán](#b-sổ-tay-giải-nhanh-5-dạng-bài-tự-luận--tính-toán)
  - [C. Tổng hợp bẫy đề thi & lỗi in slide gốc](#c-tổng-hợp-bẫy-đề-thi--lỗi-in-slide-gốc)

---

## Phần 0 · Nền tảng Ch1–Ch4 để hiểu Ch5–Ch8

> [!TIP]
> **Bức tranh lớn (30 giây):** Máy tính chỉ có vài lõi CPU và một lượng RAM hữu hạn, nhưng phải chạy cùng lúc hàng chục chương trình. Hệ điều hành (HĐH) chia CPU thành từng lát nhỏ (Ch4), ngăn các tiến trình đụng nhau khi dùng chung dữ liệu (Ch5), tránh cảnh tiến trình khóa chết lẫn nhau (Ch6), sắp xếp chương trình vào RAM gọn gàng (Ch7), và dùng thêm đĩa cứng giả lập RAM lớn hơn (Ch8).

### 0.1. Phần cứng, Ngắt và Chế độ hoạt động (Ch1)

- **Đa chương (`multiprogramming`)** vs **Đa nhiệm (`multitasking`)** (`C01 tr.48, 50`):
  - **Đa chương:** Nạp nhiều tiến trình vào RAM; khi một tiến trình chờ I/O thì CPU chuyển sang tiến trình khác → tăng hiệu suất CPU (`CPU utilization`). *(Đây cũng chính là mục tiêu quản lý bộ nhớ Ch7 và bộ nhớ ảo Ch8!)*
  - **Đa nhiệm:** Chuyển CPU qua lại rất thường xuyên theo lát thời gian để người dùng tương tác mượt.
- **Ngắt (`interrupt`)** và **Bẫy (`trap` / `exception`)** (`C01 tr.15, 17–19`):
  - **Interrupt:** Tín hiệu (thường từ phần cứng như đĩa đọc xong, hết đồng hồ `timer`) báo CPU tạm dừng việc đang làm → lưu trạng thái (PC, thanh ghi) → tra **vectơ ngắt (`interrupt vector`)** → chạy **trình phục vụ ngắt (`ISR`)** → quay lại chạy tiếp.
  - **Trap / Exception:** Ngắt do **phần mềm** phát sinh (lỗi chia 0, truy cập trang chưa có trong RAM gọi là `page-fault trap`, hoặc lời gọi hệ thống `system call`).
- **Hai chế độ hoạt động (`dual-mode`)** (`C01 tr.52–53`):
  - **Chế độ người dùng (`user mode`, `mode bit = 1`)**: Chạy mã ứng dụng, bị giới hạn quyền.
  - **Chế độ hạt nhân (`kernel mode`, `mode bit = 0`)**: Chạy mã nhân (`kernel`), được thực thi **lệnh đặc quyền (`privileged instruction`)** như cấm ngắt, đặt `timer`, đổi bảng phân trang.
  - Chương trình người dùng muốn nhờ HĐH cấp tài nguyên/ngủ/đọc đĩa phải gọi **lời gọi hệ thống (`system call`)** → phát `trap` chuyển sang `kernel mode`.
- **Tháp lưu trữ (`storage hierarchy`)** (`C01 tr.21–23`): Từ nhanh & đắt & nhỏ nhất xuống chậm & rẻ & lớn nhất:
  `Registers` → `Cache` → `Main memory (RAM, volatile)` → `Secondary storage (đĩa, nonvolatile)`.
  *(Liên hệ Ch7–Ch8: TLB là cache phần cứng rất nhanh; RAM là bộ nhớ chính; Swap space nằm trên bộ nhớ thứ cấp.)*

### 0.2. Tiến trình, PCB, Trạng thái, IPC và Tiểu trình (Ch3)

- **Tiến trình (`process`)** (`W03 sl.5–6, 8`): Là chương trình **đang thực thi** trong bộ nhớ. Bố cục vùng nhớ (liên hệ Ch7 `W09 tr.8`):
  `Text` (mã lệnh) → `Data` (biến toàn cục đã khởi tạo) → `BSS` (chưa khởi tạo) → `Heap` (cấp phát động, tăng lên) ← trống → `Stack` (biến cục bộ/hàm, giảm xuống).
- **Khối điều khiển tiến trình (`PCB` — Process Control Block)** (`W03 sl.16`): Hồ sơ của mỗi tiến trình do HĐH lưu, gồm: trạng thái, `PID`, bộ đếm chương trình (`PC` — lệnh kế tiếp), thanh ghi CPU, thông tin định thời, **thông tin quản lý bộ nhớ** (như `base/limit`, bảng phân trang), thống kê, danh sách file/I/O.
  *(Liên hệ Ch5: hàng đợi `S->list` của Semaphore thực chất là danh sách liên kết các **PCB** đang bị `block()`!)*
- **Năm trạng thái tiến trình (`W03 sl.11–12`)**:
  ```text
  New --(admit)--> Ready --(dispatch)--> Running
                     ^  <--(interrupt)---  |  \
                     |                     |   --(exit)--> Terminated
               (I/O/event done)     (I/O or event wait)
                     |                     v
                     +----------- Waiting (Blocked)
  ```
  - **Ready:** Đủ điều kiện chạy, đang đợi CPU trong `ready queue`.
  - **Waiting / Blocked:** Đang ngủ chờ I/O, chờ semaphore, hoặc chờ đĩa nạp trang (PFSR Ch8). Khi sự kiện xong → về **Ready** (chưa chắc chạy ngay!).
- **Chuyển ngữ cảnh (`context switch`)** (`W03 sl.27`): Lưu trạng thái (PC, thanh ghi) tiến trình cũ vào PCB cũ, nạp trạng thái từ PCB mới → tốn chi phí (**OS overhead**).
- **Giao tiếp liên tiến trình (`IPC`)** (`W03 sl.42–48`): Có 2 mô hình là **bộ nhớ chia sẻ (`shared memory`)** *(dẫn thẳng tới bài toán đồng bộ Ch5!)* và **truyền thông điệp (`message passing`)**.
- **Tiểu trình / Luồng (`thread`)** (`W03 sl.50–59`): Đơn vị cơ bản sử dụng CPU trong một tiến trình.
  - **Riêng mỗi thread:** `TID`, `PC`, `registers`, `stack`.
  - **Dùng chung giữa các thread cùng process:** `code`, `data`, tài nguyên (`files`). *(Chính vì dùng chung `data` nên đa tiểu trình rất dễ dính `race condition` ở Ch5!)*

### 0.3. Trọng tâm Định thời CPU (Ch4 · W04 & W05 slide 1–28)

> [!NOTE]
> Phần này tóm gọn **đủ dùng cho Ch4** theo giới hạn cơ sở đến hết **W05 slide 28** (không gồm Real-time từ slide 29 "ĐỌC THÊM").

#### Ba loại định thời & Dispatcher (`W04 sl.10–18`)
- **Định thời dài (`long-term` / `job scheduler`)**: Chọn công việc từ đĩa nạp vào hệ thống; điều khiển **mức độ đa chương (`degree of multiprogramming`)**.
- **Định thời vừa (`medium-term`)**: Thực hiện **`swap out` / `swap in`** tiến trình giữa RAM và đĩa *(liên hệ Swapping Ch7)*.
- **Định thời ngắn (`short-term` / `CPU scheduler`)**: Chọn tiến trình trong `ready queue` chạy CPU kế tiếp.
- **Bộ điều phối (`dispatcher`)**: Trao quyền CPU cho tiến trình đã chọn (`context switch` → về `user mode` → nhảy tới đúng `PC`). Thời gian tốn gọi là **độ trễ điều phối (`dispatch latency`)**.

#### Chế độ quyết định & 6 tiêu chuẩn (`W04 sl.20–26`)
- **Không trưng dụng (`non-preemptive`)**: Đã giữ CPU thì chạy tới khi tự kết thúc hoặc tự bị `blocked` (chờ I/O).
- **Trưng dụng (`preemptive`)**: HĐH có thể lấy lại CPU giữa chừng và đưa tiến trình về `ready`.
- **Công thức thời gian** (`r`: thời điểm đến, `t₀`: chạy lần đầu, `f`: kết thúc, `E`: tổng CPU burst):
  - **Thời gian đáp ứng (`response time`)**: $R = t_0 - r$ *(muốn giảm)*.
  - **Thời gian hoàn thành (`turnaround time`)**: $F = f - r$ *(muốn giảm)*.
  - **Thời gian đợi (`waiting time`)**: Tổng thời gian ở `ready queue`; khi không có chờ I/O thì $W = F - E = f - r - E$ *(muốn giảm)*.
  - **Hướng hệ thống:** tăng **hiệu suất CPU (`CPU utilization`)**, tăng **thông lượng (`throughput`)** (số tiến trình xong / đơn vị thời gian), đảm bảo **công bằng (`fairness`)**.

#### Bảng so sánh nhanh các giải thuật định thời CPU

| Giải thuật | Nguyên tắc & Điểm cần nhớ |
|---|---|
| **FCFS** (`W04 sl.29–33`) | Đến trước phục vụ trước (hàng đợi FIFO), **không trưng dụng**. |
| **SJF** (`W04 sl.35–39`) | Chọn **CPU burst kế tiếp ngắn nhất**, không trưng dụng. Dễ gây **`starvation`** cho tiến trình dài. |
| **SRTF** (`W04 sl.40–47`) | Biến thể **trưng dụng** của SJF: so **thời gian còn lại (`remaining time`)**. Dự đoán burst bằng trung bình hàm mũ: $\tau_{n+1} = \alpha t_n + (1-\alpha)\tau_n$. |
| **Priority** (`W04 sl.49–52`) | Chọn độ ưu tiên cao nhất (chiều số lớn/nhỏ theo quy ước đề; có cả trưng dụng & không trưng dụng). Chống `starvation` bằng **`aging`** (tăng dần ưu tiên theo thời gian chờ). |
| **Round Robin (RR)** (`W04 sl.54–63`) | **Trưng dụng** theo lát thời gian **`quantum` (`q`)**; hết `q` về cuối `ready queue`. `q` rất lớn → giống FCFS; `q` quá nhỏ → tăng `context switch` (OS overhead). |
| **HRRN** (`W05 sl.4`) | Chọn tỉ số đáp ứng **lớn nhất**: $RR = \dfrac{w + s}{s} = 1 + \dfrac{w}{s}$ (`w`: đã đợi, `s`: burst dự kiến). Chống starvation tương tự aging. |
| **Multilevel Queue** (`W05 sl.6–9`) | Nhiều hàng đợi **gán cố định** (VD `foreground` tương tác, `background` nền). Phải có chính sách cả *trong hàng* và *giữa các hàng* (`fixed-priority` hoặc chia `time slice`). |
| **MLFQ** (`W05 sl.11–13`) | **Trưng dụng**, cho phép tiến trình **chuyển hàng** dựa trên hành vi thực thi (`feedback`); dùng `aging` để nâng tiến trình chờ lâu. |

#### Định thời tiểu trình & Đa bộ xử lý (`W05 sl.17–28`)
- **Phạm vi tranh chấp (`contention scope`)**:
  - **`PCS` (Process-Contention Scope)**: Thư viện luồng định thời các `user thread` trong cùng 1 tiến trình.
  - **`SCS` (System-Contention Scope)**: Nhân định thời các `kernel thread` trên toàn hệ thống.
- **Đa bộ xử lý (`multiple-processor scheduling`)**:
  - **Bất đối xứng (`asymmetric multiprocessing`)**: 1 CPU chủ (`master server`) lo toàn bộ định thời & I/O → dễ bị **nghẽn cổ chai (`bottleneck`)**.
  - **Đối xứng (`symmetric multiprocessing` / `SMP`)**: Mỗi CPU tự định thời (dùng `ready queue` chung cần **`lock`**, hoặc hàng riêng mỗi CPU).
  - **Cân bằng tải (`load balancing`)**: **`push migration`** (tác vụ đẩy việc từ CPU quá tải đi) và **`pull migration`** (CPU rỗi kéo việc từ CPU bận về).
  - **Liên kết bộ xử lý (`processor affinity`)**: Giữ tác vụ ở CPU cũ để tận dụng cache. **`soft affinity`** (cố giữ, không đảm bảo) vs **`hard affinity`** (ràng buộc chạy trong một tập CPU cho phép). *(Lưu ý: `load balancing` có xu hướng ngược chiều với `processor affinity`.)*

---

## Chương 5 · Đồng bộ hóa tiến trình (W06-1, W06-2)

> [!TIP]
> **Bức tranh lớn (30 giây):** Tưởng tượng 2 người cùng rút tiền từ **cùng 1 tài khoản chung** tại đúng một giây. Nếu máy không khóa tài khoản lúc người 1 đang đọc–trừ–ghi số dư, người 2 đọc nhầm số dư cũ → tiền bị sai lệch (`race condition`). Toàn bộ Chương 5 học cách thiết kế "ổ khóa" từ thô sơ (cấm ngắt, Peterson) đến chuyên nghiệp (Mutex, Semaphore, Monitor) sao cho **an toàn**, **không kẹt chết**, và **không tốn CPU vô ích**.

### 5.1. Race condition, Vùng tranh chấp & 3 yêu cầu

#### Khái niệm cốt lõi (`W06-1 tr.4–19`)
- **Điều kiện đua / tranh chấp điều kiện (`race condition`)**: Nhiều tiến trình cùng truy cập đồng thời vào **dữ liệu chia sẻ**, khiến kết quả cuối cùng phụ thuộc vào thứ tự thực thi đan xen → gây **dữ liệu không nhất quán (`data inconsistency`)**.
  - *Ví dụ Producer–Consumer:* `count++` và `count--` khi biên dịch ra lệnh máy gồm 3 bước (`Load`, `Inc/Dec`, `Store`). Nếu hết quantum giữa chừng, `count = 5` sau 1 lần tăng và 1 lần giảm có thể ra `4` hoặc `6` thay vì `5`.
  - *Ví dụ cấp phát PID:* Hai tiến trình cùng gọi `fork()` đọc chung biến `next_available_pid` có thể cấp trùng PID.
- **Đồng bộ hóa tiến trình (`process synchronization`)**: Bảo đảm tại một thời điểm chỉ một tiến trình thao tác lên dữ liệu chia sẻ.
- **Vùng tranh chấp (`critical section` / `CS`)**: Đoạn mã truy cập/thay đổi dữ liệu chia sẻ. Cấu trúc chuẩn mỗi tiến trình:
  ```text
  while (1) {
      entry section      // Xin phép vào CS
      critical section   // Thao tác dữ liệu chia sẻ
      exit section       // Trả quyền vào CS
      remainder section  // Mã còn lại (RS)
  }
  ```

#### Ba yêu cầu BẮT BUỘC của lời giải CS (`W06-1 tr.21–25`)
1. **Loại trừ tương hỗ (`mutual exclusion`)**: Khi `P` đang ở trong CS thì không có tiến trình `Q` nào khác được ở trong CS của `Q`.
2. **Tiến triển (`progress`)**: Tiến trình tạm dừng **bên ngoài CS** không được ngăn cản tiến trình khác vào CS (tránh deadlock).
3. **Chờ đợi giới hạn (`bounded waiting`)**: Thời gian chờ vào CS của mỗi tiến trình phải có giới hạn hữu hạn — không bị **đói tài nguyên (`starvation`)**.

> [!WARNING]
> **Bẫy đề thi (3 yêu cầu CS):** Lời giải **KHÔNG** yêu cầu tiến trình từ bỏ CPU khi vào CS; **KHÔNG** yêu cầu tiến trình dừng ngoài CS phải nhả hết mọi tài nguyên; **KHÔNG** yêu cầu tiến trình phải liên tục kiểm tra điều kiện để vào CS (đó chỉ là kiểu `busy waiting` — `CK-2425-1` c.20); và **KHÔNG** yêu cầu khi 1 tiến trình không ở CS thì phải có tiến trình khác đang ở CS.

### 5.2. Phân loại, Cấm ngắt, Peterson & Memory Barrier

#### Hai cách phân loại giải pháp (`W06-1 tr.27–28`)
- **Theo hỗ trợ phần cứng:**
  - **Phần mềm (`software solutions`)**: Không cần phần cứng đặc biệt (Peterson, Bakery, Dekker).
  - **Phần cứng (`hardware-based solutions`)**: Cần chỉ thị **đơn nguyên (`atomic`)** (`Test & Set`, `Compare & Swap`).
- **Theo hỗ trợ hệ điều hành (rất hay ra thi!):**
  - **Chờ bận (`busy waiting`)**: **KHÔNG cần** HĐH hỗ trợ; tiến trình lặp `while(...)` liên tục kiểm tra điều kiện → **tốn CPU**. *(Cấm ngắt, Peterson, Bakery, spinlock.)*
  - **Ngủ & đánh thức (`sleep & wakeup`)**: **CẦN** HĐH hỗ trợ qua lời gọi hệ thống `block()` (ngủ) và `wakeup()` (đánh thức). *(Mutex không busy waiting, Semaphore, Monitor, Critical Region.)*

#### Giải pháp Cấm ngắt (`Disable Interrupts` · `W06-1 tr.29–30`)
- `entry`: tắt ngắt → `CS` → `exit`: bật lại ngắt. Thuộc nhóm `busy waiting` (dựa trên cơ chế ngắt phần cứng).
- **Nhược điểm chí mạng trên đa bộ xử lý (`multiprocessor`):** **KHÔNG đảm bảo loại trừ tương hỗ**, vì lệnh chỉ tắt ngắt trên **CPU hiện tại** — các CPU khác vẫn có thể vào CS cùng lúc!
- Ngoài ra: nếu CS chạy quá lâu sẽ treo đáp ứng hệ thống, và không an toàn nếu trao quyền tắt ngắt cho chương trình người dùng.

#### Ba giải pháp phần mềm cho 2 tiến trình (`W06-1 tr.31–46`)
*(Giả thiết lệnh `load`/`store` là đơn nguyên)*:
- **GP Phần mềm 1 (biến `int turn`)**: Luân phiên nghiêm ngặt `while (turn == j); ... turn = j;`.
  - ✅ Mutual exclusion | ❌ **Progress** & ❌ **Bounded waiting** (nếu `P1` ở ngoài CS rất lâu sẽ cản `P0`).
  - *(Lưu ý lỗi slide `W06-1 tr.33`: ghi nhầm chữ "vô hiệu hóa ngắt" bên cạnh mã `turn` — bản chất GP 1 không dùng cấm ngắt.)*
- **GP Phần mềm 2 (mảng `boolean flag[2]`)**: `flag[i] = true; while (flag[j]); ... flag[i] = false;`.
  - ✅ Mutual exclusion | ❌ **Progress** & ❌ **Bounded waiting** (cả hai cùng đặt `flag = true` trước `while` → kẹt deadlock!).
- **Giải pháp Peterson (`Peterson's solution`)**: Kết hợp cả `flag[2]` và `turn` — **"tôi muốn vào (`flag[i]=true`), nhưng nhường lượt cho bạn trước (`turn=j`)"**:
  ```c
  flag[i] = true;
  turn = j;
  while (flag[j] && turn == j); // Chờ nếu bạn muốn VÀ đến lượt bạn
  /* --- Critical Section --- */
  flag[i] = false;
  ```
  - ✅ **Đạt cả 3 yêu cầu** (Mutual exclusion, Progress, Bounded waiting — chờ tối đa 1 lượt).
  - `[Bổ trợ giáo trình — đề cũ CK-2021-1, CK-2223-2]`: **Giải thuật Bakery** cũng là **giải pháp phần mềm** nhóm `busy waiting` cho **$n$ tiến trình** (mỗi tiến trình lấy một số thứ tự trước khi vào CS).

#### Peterson trên kiến trúc hiện đại & Memory Barrier (`W06-1 tr.47–55`)
- **Tại sao Peterson có thể chạy SAI trên CPU hiện đại?**
  Do vi xử lý và/hoặc trình biên dịch tự động **sắp xếp lại lệnh (`instruction reordering`)** đối với các lệnh đọc/ghi độc lập để tối ưu tốc độ. Với đơn tiểu trình thì không sao, nhưng với **đa tiểu trình** việc đổi thứ tự gán `flag[i] = true` và `turn = j` có thể khiến cả hai tiến trình cùng vào CS!
- **Mô hình bộ nhớ (`memory model`)**: Quy định cách hiển thị thay đổi bộ nhớ giữa các bộ xử lý. Có **2 loại phổ biến**:
  - **Sắp xếp mạnh (`strongly ordered`)**: Thay đổi bộ nhớ trên 1 CPU được các CPU khác thấy **ngay lập tức**.
  - **Sắp xếp yếu (`weakly ordered`)**: Thay đổi bộ nhớ **có thể không** được CPU khác thấy ngay lập tức.
- **Lớp bảo vệ / rào chắn bộ nhớ (`memory barrier`)**: Chỉ thị bắt buộc mọi thay đổi bộ nhớ trước nó phải hoàn thành và truyền tải tới tất cả bộ xử lý khác trước khi các lệnh `load`/`store` phía sau được thực thi → dùng để đảm bảo Peterson đúng trên kiến trúc hiện đại.
  - *Phân biệt:* **Atomicity** = tính không bị cắt ngang của **1 thao tác đơn lẻ**; **Memory ordering** = thứ tự trước–sau giữa **nhiều thao tác bộ nhớ**.
  - *(Lưu ý mã giả `W06-1 tr.55`: slide đặt `memory_barrier()` bên trong vòng `while (!flag)`; về nguyên tắc đúng phía đọc phải đặt **sau khi thoát `while (!flag);`** và trước lệnh `print x;`.)*

#### Hỗ trợ phần cứng khác (`W06-1 tr.56` — `[Bổ trợ giáo trình]` cho đề cũ)
- **`test_and_set(&lock)`**: Thực hiện **đơn nguyên**: đọc giá trị cũ của `lock`, đặt `lock = true`, trả về giá trị cũ. Khi dùng đơn giản `while (test_and_set(&lock)); /* CS */ lock = false;` → ✅ **Mutual exclusion**, ❌ **KHÔNG đảm bảo Bounded waiting** (có thể gây **`starvation`**).
- **`compare_and_swap(val, expected, new_val)`**: Đơn nguyên kiểm tra nếu `val == expected` thì gán `val = new_val` và trả giá trị cũ; dùng xây dựng mutex và **biến đơn nguyên (`atomic variable`)**.

### 5.3. Mutex Locks & Semaphore

#### Khóa Mutex (`Mutex Locks` · `W06-1 tr.57–65`)
- Viết tắt của *Mutual exclusion lock*: dùng `acquire()` để khóa trước CS và `release()` để mở sau CS — cả hai thao tác đều phải **đơn nguyên (`atomic`)**.
- **Khóa xoay (`spinlock`)**: Cách cài mutex có **`busy waiting`** (`while (!available); available = false;`) → tốn CPU nếu chờ lâu.
- **Mutex không busy waiting**: Dùng `block()` (ngủ vào hàng đợi) và `wakeup(Q)` (đưa về `ready queue`) của HĐH. *(Lưu ý lỗi in `W06-1 tr.63`: thừa dấu `;` sau `if (!available);` — thực chất `block()` chỉ gọi khi `!available`.)*

#### Semaphore (`W06-2 tr.4–32`)
- Bản chất là một **biến số nguyên** (KHÔNG phải số thực!), chỉ thao tác qua 2 hàm **đơn nguyên**:
  - **`wait(S)` / `P(S)`**: Xin / sử dụng tài nguyên (giảm `S` đi 1).
  - **`signal(S)` / `V(S)`**: Trả / giải phóng tài nguyên (tăng `S` lên 1).
- **Hai loại:**
  - **Counting semaphore**: Số nguyên không giới hạn (quản lý nhiều thực thể tài nguyên).
  - **Binary semaphore**: Chỉ nhận giá trị `0` hoặc `1` → tác dụng **tương tự Mutex lock**.
- **Hiện thực KHÔNG busy waiting (`W06-2 tr.20–22`)**: Gồm biến nguyên `value` và danh sách liên kết `list` chứa **PCB** các tiến trình bị block:
  ```c
  wait(semaphore *S) {
      S->value--;
      if (S->value < 0) {     // CHÚ Ý: < 0 (âm), KHÔNG phải <= 0!
          add process to S->list;
          block();
      }
  }
  signal(semaphore *S) {
      S->value++;
      if (S->value <= 0) {    // <= 0 nghĩa là vẫn còn tiến trình đợi
          remove P from S->list;
          wakeup(P);
      }
  }
  ```

> [!WARNING]
> **Ba bẫy cực hay ra thi về Semaphore (`W06-2 tr.5, 19, 22, 28–29`):**
> 1. **Điều kiện block trong `wait(S)`:**
>    - Bản *busy waiting* (`tr.5`): kiểm tra trước → `while (S <= 0); S--;` (chờ khi `<= 0`).
>    - Bản *không busy waiting* (`tr.22`): trừ trước rồi kiểm tra → chỉ block khi **`S->value < 0` (âm)**! Nếu đề nói *"giảm đi 1, kế đó nếu không dương thì bị blocked"* là **SAI**; ngược lại, nếu nói xét **trước** khi giảm (*"phải chờ khi gọi `wait()` lên semaphore đang có giá trị không dương `<= 0`"* — `CK-2324-2` c.3) thì **ĐÚNG** vì sau khi trừ 1 giá trị sẽ âm.
> 2. **Ý nghĩa dấu của `S->value` (`tr.28`):**
>    - `S->value >= 0`: Số lần có thể gọi `wait(S)` mà **chưa bị block** (KHÔNG phải số tiến trình đang đợi!).
>    - `S->value < 0`: Trị tuyệt đối $\lvert S\text{->value} \rvert$ là **số tiến trình đang bị blocked** trong hàng đợi của `S` (VD `S = -4` → có 4 tiến trình đang đợi).
> 3. **Bản thân thân hàm `wait()` và `signal()` CÓ phải là vùng tranh chấp không?** → **CÓ!** (~10 lệnh rất ngắn; trên đơn CPU có thể cấm ngắt, đa CPU dùng Peterson/Dekker hoặc `TestAndSet`/`Swap`).

- **Ba ứng dụng chuẩn của Semaphore (`W06-2 tr.24–26`):**
  1. **Loại trừ tương hỗ:** Khởi tạo `S = 1`, đặt CS giữa `wait(S)` và `signal(S)`.
  2. **Ép thứ tự thực thi (`S1` xong rồi mới chạy `S2`):** Khởi tạo **`synch = 0`** → Tiến trình 1: `S1; signal(synch);` | Tiến trình 2: `wait(synch); S2;`. *(Xem công thức giải tự luận ở Phụ lục B!)*
  3. **Đảm bảo ràng buộc tài nguyên** (VD `sells <= products`): xác định tài nguyên → số semaphore → đặt `wait`/`signal` → khởi tạo theo trạng thái đầu (`sem = 0`).
- **Lỗi thứ tự gây Deadlock (`W06-2 tr.30–32`):** `P1` gọi `wait(S); wait(Q);` còn `P2` gọi `wait(Q); wait(S);` (với `S = Q = 1`) → đan xen gây **deadlock**.

### 5.4. Monitor, Condition Variable & Liveness

#### Monitor & Biến điều kiện (`W06-2 tr.33–39`)
- **Monitor:** Cấu trúc đồng bộ bậc cao dạng **kiểu dữ liệu trừu tượng (`abstract data type`)** đóng gói 3 phần: *biến nội bộ*, *các thủ tục (`procedures`)* và *mã khởi tạo*.
- **Tính loại trừ tương hỗ tự động:** Biến nội bộ **chỉ** được truy cập bởi các thủ tục bên trong monitor; tại một thời điểm **chỉ 1 tiến trình** được hoạt động bên trong monitor.
- **Biến điều kiện (`condition variable`, kiểu `condition`)**: Dùng để tiến trình chờ ngay "trong monitor".
  - **Bẫy lặp nhiều đề:** Biến điều kiện **KHÔNG thể truy cập từ bên ngoài monitor**!
  - `x.wait()`: Đưa tiến trình hiện tại vào trạng thái ngủ ở `condition queue x`.
  - `x.signal()`: Đánh thức đúng **1 tiến trình** đang đợi ở `condition queue x`. Nếu **không có ai đang đợi** thì `x.signal()` **không có tác dụng gì** *(khác hẳn `signal(S)` của Semaphore vốn luôn tăng `S` lên 1!)*.
- **Ba hàng đợi của Monitor (`W06-2 tr.39`):**
  - `entry queue`: Chờ được vào monitor.
  - `condition queue x`: Đang bị block sau khi gọi `x.wait()`.
  - `urgent queue`: Tiến trình vừa gọi `x.signal()` bị tạm block đưa vào đây để nhường monitor cho tiến trình vừa được đánh thức (giữ loại trừ tương hỗ).
- `[Bổ trợ giáo trình — đề cũ CK-2223-1, CK-2223-2]`: **Critical Region** là cấu trúc nhóm *Sleep & Wakeup* có cú pháp `region v when B do S;` — khi `S` đang chạy, **không có tiến trình nào khác được truy xuất biến chia sẻ `v`**.

#### Liveness (`W06-2 tr.41–43`)
- **`Liveness`** *(từng ra điền khuyết 1 từ tiếng Anh!)*: **Tập các đặc điểm mà hệ thống phải thỏa mãn để đảm bảo tiến trình thực sự chạy** (không vi phạm progress / bounded waiting).
- Ba thất bại về Liveness:
  - **Tắc nghẽn (`deadlock`)**: Hai hay nhiều tiến trình chờ vô hạn một sự kiện mà chỉ chính các tiến trình đang chờ đó mới tạo ra được.
  - **Đói tài nguyên (`starvation`)**: Tiến trình chờ vô hạn không bao giờ thoát khỏi hàng đợi (VD hàng đợi semaphore).
  - **Nghịch đảo ưu tiên (`priority inversion`)**: Tiến trình ưu tiên thấp giữ khóa khiến tiến trình ưu tiên cao phải chờ gián tiếp → khắc phục bằng **giao thức kế thừa ưu tiên (`priority inheritance protocol`)** *(tạm nâng ưu tiên của tiến trình giữ khóa lên bằng tiến trình ưu tiên cao đang chờ)*.

### 5.5. Ba bài toán đồng bộ kinh điển

#### 1. Bounded-Buffer — Bộ đệm hữu hạn (`W06-2 tr.44–53`)
- Mảng `buffer[n]` tối đa `n` phần tử. Ba yêu cầu: loại trừ tương hỗ trên buffer; Producer không thêm khi đầy; Consumer không xóa khi rỗng.
- **Ba semaphore chuẩn:** `empty = n` (chỗ trống), `full = 0` (phần tử có sẵn), `mutex = 1` (bảo vệ CS).
  - **Producer:** `wait(empty); wait(mutex); /* thêm */ signal(mutex); signal(full);`
  - **Consumer:** `wait(full); wait(mutex); /* lấy */ signal(mutex); signal(empty);`
- **Lỗi hay hỏi trắc nghiệm:**
  - Bỏ `mutex` (chỉ dùng `empty`, `full`) → mất loại trừ tương hỗ → **dữ liệu không nhất quán**.
  - Đảo `wait(mutex)` lên trước `wait(empty)`/`wait(full)` → có thể gây **deadlock**.

#### 2. Readers – Writers (`W06-2 tr.54–60`)
- Nhiều **Readers** (chỉ đọc) được đọc đồng thời; chỉ **1 Writer** (đọc & ghi) truy cập độc quyền tại 1 thời điểm.
- **Hai biến thể:**
  - *Biến thể 1 (Ưu tiên Readers):* Writer có thể bị **starvation**.
  - *Biến thể 2 (Ưu tiên Writers):* Reader có thể bị **starvation**.
- **Giải pháp biến thể 1:**
  - `semaphore rw_mutex = 1` *(đề cũ hay viết `wrt`)*: Bảo vệ CSDL (loại trừ Writer–Writer và Writer–nhóm Reader).
  - `semaphore mutex = 1`: **Chỉ bảo vệ biến `read_count`** (`read_count++`/`--`).
  - Reader đầu tiên (`read_count == 1`) gọi `wait(rw_mutex)`; Reader cuối cùng (`read_count == 0`) gọi `signal(rw_mutex)`.

> [!WARNING]
> **Hai nhận xét cực hay ra thi về Readers–Writers (`W06-2 tr.60`):**
> 1. Nếu 1 Writer đang trong CS và có $n$ Readers đang đợi thì: đúng **1 Reader** đợi ở hàng đợi **`rw_mutex`** (Reader đầu tiên đã lấy `mutex` rồi kẹt tại `wait(rw_mutex)`) và **$n - 1$ Readers** còn lại đợi ở hàng đợi **`mutex`**! *(Đề rất hay đảo ngược hai hàng đợi này.)*
> 2. Khi Writer gọi `signal(rw_mutex)`, hệ thống có thể phục hồi **một trong các Reader đang đợi hoặc Writer đang đợi** (tùy bộ định thời — `CK-2324-2` c.8).

#### 3. Dining-Philosopher — Các triết gia ăn tối (`W06-2 tr.61–70`)
- 5 triết gia, 5 chiếc đũa `chopstick[5] = {1,1,1,1,1}`. Nếu mọi người đều gọi `wait(chopstick[i])` rồi `wait(chopstick[(i+1)%5])` → **deadlock** khi cả 5 cùng cầm đũa trái.
- **Ba cách tránh deadlock bằng semaphore (`tr.67`):**
  1. Cho tối đa **4 triết gia** ngồi vào bàn (với 5 chiếc đũa).
  2. Chỉ cho cầm đũa khi **cả 2 chiếc đều sẵn sàng** (thực hiện trong CS).
  3. **Bất đối xứng (`asymmetric`)**: vị trí **lẻ** cầm trái rồi phải; vị trí **chẵn** cầm phải rồi trái.
- **Giải pháp Monitor (`tr.68–70`):** Mảng `state[5] ∈ {THINKING, HUNGRY, EATING}`, `condition self[5]`, hai thủ tục `pickup(i)`, `putdown(i)` và hàm kiểm tra `test(i)`.
- **Lưu ý sống còn:** Cả 3 cách cải tiến semaphore lẫn Monitor đều **tránh được deadlock**, nhưng **VẪN CÓ THỂ xảy ra `starvation`**!

---

## Chương 6 · Tắc nghẽn — Deadlock (W08)

> [!TIP]
> **Bức tranh lớn (30 giây):** Deadlock giống ngã tư có 4 chiếc xe đi tới từ 4 hướng, mỗi xe chiếm 1 góc đường và nhất quyết không lùi để chờ xe trước mặt đi qua → tất cả đứng im mãi mãi. Chương 6 dạy 4 việc: **nhận diện** (4 điều kiện + đồ thị RAG), **ngăn từ đầu** (Prevention), **né khéo** (Avoidance / Banker), và **để xảy ra rồi gỡ** (Detection & Recovery).

### 6.1. Định nghĩa & 4 điều kiện cần

- **Tắc nghẽn (`deadlock`)** (`W08 tr.7, 9`): Tiến trình đang đợi một sự kiện **sẽ không bao giờ xảy ra** (tập tiến trình bị block: mỗi tiến trình giữ tài nguyên và chờ tài nguyên do tiến trình khác trong tập đang giữ).
- **Trì hoãn vô hạn định (`indefinite blocking` / `starvation`)** (`W08 tr.9`): Tiến trình bị trì hoãn lâu lặp đi lặp lại **trong khi hệ thống vẫn phục vụ các tiến trình khác**. *(Khác deadlock!)*

#### Bốn điều kiện cần để xảy ra Deadlock (`W08 tr.11–12`)
Deadlock **chỉ có thể xảy ra** khi **CẢ 4** điều kiện cùng đồng thời thỏa mãn:
1. **Loại trừ tương hỗ (`mutual exclusion`)**: Ít nhất 1 tài nguyên ở chế độ **không chia sẻ (`nonsharable`)** (VD máy in; khác `read-only file` chia sẻ được).
2. **Giữ và chờ cấp thêm (`hold and wait`)**: Đang giữ ít nhất 1 tài nguyên và đợi thêm tài nguyên do tiến trình khác đang giữ.
3. **Không trưng dụng (`no preemption`)**: Tài nguyên không thể bị thu hồi cưỡng bức, chỉ được tiến trình đang giữ hoàn trả tự nguyện.
4. **Chu trình đợi (`circular wait`)**: Tồn tại vòng tròn $P_0$ đợi $P_1$, $P_1$ đợi $P_2$, …, $P_n$ đợi $P_0$.

> [!WARNING]
> **Bẫy đề thi:** "Mỗi tiến trình chỉ yêu cầu tài nguyên theo thứ tự tăng dần" là **biện pháp NGĂN** chu trình đợi, KHÔNG phải điều kiện cần gây deadlock!

### 6.2. Đồ thị cấp phát tài nguyên (RAG)

- **Chu kỳ dùng tài nguyên (`W08 tr.14`):** `Request` (yêu cầu) → `Use` (sử dụng) → `Release` (hoàn trả).
- **Đồ thị cấp phát tài nguyên (`Resource-Allocation Graph` / `RAG`)** (`W08 tr.16–23`):
  - Là **đồ thị có hướng** $G = (V, E)$.
  - Tập đỉnh $V$ gồm đúng **2 loại**: tập tiến trình $P$ (hình tròn) và tập loại tài nguyên $R$ (hình chữ nhật, chấm bên trong = số thực thể `instance`).
  - **Cạnh yêu cầu (`request edge`)**: $P_i \to R_j$ (tiến trình xin tài nguyên).
  - **Cạnh cấp phát (`assignment edge`)**: $R_j \to P_i$ (tài nguyên đang được cấp cho tiến trình). *(Đề rất hay đảo ngược chiều 2 cạnh này!)*

#### Quy tắc vàng: Chu trình RAG & Deadlock (`W08 tr.23`)

| Chu trình trong RAG | Số thực thể / loại | Kết luận |
|---|---|---|
| **Không** có chu trình | Bất kỳ (1 hay nhiều) | **Chắc chắn KHÔNG deadlock** |
| **Có** chu trình | Mỗi loại chỉ có **1 thực thể** | **Chắc chắn CÓ deadlock** |
| **Có** chu trình | Có loại **nhiều thực thể** | **CÓ THỂ** có deadlock *(cần xét xem có tiến trình nào ngoài chu trình nhả tài nguyên được không)* |

> [!WARNING]
> **Bẫy kinh điển:** Phát biểu *"Nếu RAG có chu trình thì chắc chắn có deadlock"* là **SAI**, vì thiếu điều kiện *"mỗi loại tài nguyên chỉ có 1 thực thể"*!
> - **Mẹo xét nhanh câu trắc nghiệm 3 hệ thống `(1), (2), (3)` (`CK-2223-1` c.5, `CK-2324-2` c.10):** Luôn tìm tiến trình **không yêu cầu thêm** hoặc chỉ xin tài nguyên còn thực thể rảnh để nó kết thúc và trả lại tài nguyên trước; chỉ kết luận **có deadlock** khi các tiến trình còn lại khóa chặt toàn bộ thực thể của các tài nguyên trong chu trình.

### 6.3. Bốn hướng xử lý, Ngăn & Tránh Deadlock (Banker)

#### Bốn phương pháp tổng quát (`W08 tr.26`)
1. **Ngăn deadlock (`prevention`)**: Phá bỏ **ít nhất 1** trong 4 điều kiện cần.
2. **Tránh deadlock (`avoidance`)**: Tiến trình khai báo trước nhu cầu **tối đa (`Max`)**; hệ thống kiểm tra trạng thái an toàn trước khi cấp.
3. **Phát hiện & phục hồi (`detection & recovery`)**: Cho xảy ra, định kỳ phát hiện rồi gỡ.
4. **Bỏ qua (`ignore`)**: Coi như không bao giờ xảy ra (nhược điểm: suy giảm hiệu năng, có thể phải khởi động lại).

#### Ngăn Deadlock (`Deadlock Prevention` · `W08 tr.27–31`)
- *Ngăn Mutual exclusion:* Không khả thi với tài nguyên không chia sẻ (máy in).
- *Ngăn Hold & wait:* (1) Xin toàn bộ tài nguyên trước khi chạy; hoặc (2) Chỉ được xin mới khi không đang giữ tài nguyên nào → **hiệu suất tài nguyên thấp, dễ starvation**.
- *Ngăn No preemption:* Thu hồi tài nguyên của tiến trình đang giữ nếu xin thêm không được → chỉ hợp với tài nguyên dễ lưu/khôi phục trạng thái (CPU, bộ nhớ).
- *Ngăn Circular wait (phổ biến nhất):* Gán thứ tự $F: R \to \mathbb{N}$; tiến trình chỉ được xin theo **thứ tự tăng dần** của $F$ (muốn xin $R_j$ phải trả mọi $R_i$ có $F(R_i) > F(R_j)$).

#### Tránh Deadlock (`Deadlock Avoidance` · `W08 tr.32–40`)
- **Ưu điểm so với Ngăn:** Hiệu suất sử dụng tài nguyên cao hơn (tối đa đến mức có thể).
- **Trạng thái cấp phát tài nguyên** xác định bởi **3 yếu tố**: `Available` (còn lại), `Allocation` (đã cấp), `Max` (yêu cầu **tối đa** — KHÔNG phải tối thiểu!).
- **Trạng thái an toàn (`safe state`)**: Tồn tại ít nhất một **chuỗi an toàn (`safe sequence`)** $\langle P_{i_1}, \dots, P_{i_n} \rangle$ để mọi tiến trình lần lượt chạy xong và trả tài nguyên.
- **Quan hệ `safe` / `unsafe` và `deadlock` (`tr.37`):**
  - `Safe` $\implies$ **KHÔNG** có deadlock.
  - `Unsafe` $\implies$ **CÓ THỂ** dẫn đến deadlock (**KHÔNG đồng nghĩa đã deadlock!** — bẫy Đúng/Sai kinh điển!).
  - Mục tiêu Avoidance: **không bao giờ để hệ thống rơi vào `unsafe`**.
- **Hai giải thuật tránh deadlock:**
  - *Mỗi loại 1 thực thể:* Dùng RAG có thêm **cạnh yêu cầu tiềm năng nét đứt** (`claim edge` $P_i \dashrightarrow R_j$, `W08 tr.39`); chỉ cấp nếu không sinh chu trình.
  - *Mỗi loại nhiều thực thể:* **Giải thuật Banker (`Banker's Algorithm`)**.

#### Giải thuật Banker (`W08 tr.41–49`)
Với $n$ tiến trình, $m$ loại tài nguyên:
$$\text{Need}[i, j] = \text{Max}[i, j] - \text{Allocation}[i, j]$$

- **1. Kiểm tra an toàn (`Safety Algorithm`):**
  1. Đặt `Work = Available`, tất cả `Finish[i] = false`.
  2. Tìm $P_i$ có `Finish[i] == false` **và** $\text{Need}_i \le \text{Work}$.
  3. Giả sử $P_i$ xong: $\text{Work} = \text{Work} + \text{Allocation}_i$, `Finish[i] = true`, lặp bước 2.
  4. Mọi `Finish[i] == true` $\implies$ **Safe** (thứ tự chọn là chuỗi an toàn).
- **2. Xét yêu cầu $\text{Request}_i$ của $P_i$ (`Resource-Request Algorithm`):**
  1. Kiểm tra $\text{Request}_i \le \text{Need}_i$ *(sai → báo lỗi vượt `Max`)*.
  2. Kiểm tra $\text{Request}_i \le \text{Available}$ *(sai → $P_i$ phải chờ)*.
  3. **Giả định cấp phát:**
     - $\text{Available} \leftarrow \text{Available} - \text{Request}_i$
     - $\text{Allocation}_i \leftarrow \text{Allocation}_i + \text{Request}_i$
     - $\text{Need}_i \leftarrow \text{Need}_i - \text{Request}_i$
  4. Chạy **Safety Algorithm** trên trạng thái mới:
     - **Safe** → cấp phát thật.
     - **Unsafe** → $P_i$ phải đợi và **khôi phục trạng thái cũ**!

### 6.4. Phát hiện & Phục hồi Deadlock

#### Phát hiện Deadlock (`Deadlock Detection` · `W08 tr.50–58`)
- **Trường hợp 1 thực thể / loại — Đồ thị chờ đợi (`wait-for graph`)**:
  - Tạo **từ RAG** bằng cách bỏ các đỉnh tài nguyên: đỉnh chỉ gồm **các tiến trình**; có cạnh $P_i \to P_j$ nếu $P_i$ đợi tài nguyên $P_j$ đang giữ.
  - Có chu trình $\iff$ **có deadlock**. Độ phức tạp: **$O(n^2)$** ($n$ = số tiến trình). *(Đề hay gài sai thành $O(n^3)$!)*
- **Trường hợp nhiều thực thể / loại (`W08 tr.54–58`)**:
  - Dùng `Available`, `Allocation`, và ma trận **`Request`** *(yêu cầu thực tế hiện tại, thay cho `Need` của Banker)*.
  - Khởi tạo `Work = Available`; đặt `Finish[i] = true` ngay nếu $\text{Allocation}_i = \mathbf{0}$, ngược lại `false`.
  - Lặp tìm $P_i$ có `Finish[i] == false` và $\text{Request}_i \le \text{Work}$ → cộng `Work += Allocation_i`, `Finish[i] = true`.
  - Kết thúc: các $P_i$ còn `Finish[i] == false` chính là các tiến trình **đang bị deadlocked**.
  - Độ phức tạp: **$O(m \cdot n^2)$**, trong đó **$m$ = số loại tài nguyên**, **$n$ = số tiến trình**. *(Đề `CK-2425-1` cố tình tráo $m$ và $n$!)*

#### Phục hồi Deadlock (`Deadlock Recovery` · `W08 tr.59–62`)
1. **Chấm dứt tiến trình (`process termination`)**: Hủy tất cả tiến trình bị deadlock (tốn kém), hoặc hủy **từng tiến trình một** rồi chạy lại giải thuật phát hiện đến khi hết deadlock.
   - *Tiêu chí chọn:* độ ưu tiên, thời gian đã chạy & còn lại, loại tài nguyên đã dùng, tài nguyên cần thêm, số tiến trình phải hủy, loại tiến trình (`interactive` / `batch`).
2. **Thu hồi tài nguyên (`resource preemption`)**: Lấy lại tài nguyên từ tiến trình này cấp cho tiến trình khác. Phải giải quyết **3 vấn đề**:
   - **Chọn nạn nhân (`victim selection`)**: Tối thiểu hóa chi phí.
   - **Quay lui (`rollback`)**: Đưa tiến trình bị lấy tài nguyên về trạng thái `safe` trước đó rồi chạy lại.
   - **Đói tài nguyên (`starvation`)**: Không để cùng một tiến trình luôn bị chọn làm nạn nhân mãi.

---

## Chương 7 · Quản lý bộ nhớ (W09)

> [!TIP]
> **Bức tranh lớn (30 giây):** Chương trình muốn chạy phải nằm trên RAM. Làm sao xếp nhiều chương trình vào RAM mà không ghi đè lên nhau, không để dư vụn bộ nhớ lãng phí, và chuyển địa chỉ mà lập trình viên viết sang đúng ô RAM thật? Chương 7 đi từ cách sơ khai (**chia phân vùng liên tục**) tới cách hiện đại nhất (**Phân trang — Paging**, cắt nhỏ chương trình thành các mảnh đều nhau rồi rải khắp RAM).

### 7.1. Cơ sở, Kiểu địa chỉ & Chuyển đổi địa chỉ

#### Khái niệm cơ sở (`W09 tr.5–10`)
- **Hàng đợi vào (`input queue`)**: Các tiến trình nằm trên đĩa chờ nạp vào RAM để chạy.
- **Mục tiêu quản lý bộ nhớ (`memory management`)**: Nạp càng nhiều tiến trình vào RAM càng tốt (**tăng mức độ đa chương**).
- **Năm yêu cầu (`tr.10`):** (1) Cấp phát bộ nhớ; (2) Tái định vị (`relocation`); (3) Bảo vệ; (4) Chia sẻ; (5) Kết gán địa chỉ luận lý vào địa chỉ thực.
- **Thanh ghi `base` và `limit` (`tr.7, 22`)**: Phần cứng định nghĩa vùng hợp lệ `[base, base + limit)` để bảo vệ, ngăn tiến trình đụng vùng nhớ của tiến trình khác.

#### Bốn kiểu địa chỉ, Linker & Loader (`W09 tr.11–16`)
- **Địa chỉ vật lý / thực (`physical address`) $\equiv$ Địa chỉ tuyệt đối (`absolute address`)**: Vị trí thật trong RAM.
- **Địa chỉ luận lý / ảo (`logical / virtual address`)**: Địa chỉ sinh ra bởi chương trình/CPU.
  - **Địa chỉ tương đối / khả tái định vị (`relative / relocatable address`)**: Một dạng địa chỉ luận lý tính lệch so với mốc đầu chương trình (VD: 12 byte từ đầu chương trình).
- **Bộ liên kết (`linker`)**: Gộp các `object module` thành tệp thực thi gọi là **`load module`**.
- **Bộ nạp (`loader`)**: Nạp `load module` vào RAM.

#### Ba thời điểm chuyển đổi địa chỉ (`Address Binding` · `W09 tr.17–22`)
Chuỗi ánh xạ: *Symbolic address* (mã nguồn) $\to$ *Relocatable address* (sau biên dịch) $\to$ *Physical address*.

| Thời điểm | Cơ chế & Hệ quả cần nhớ |
|---|---|
| **Biên dịch (`compile time`)** | Chỉ dùng khi **biết trước địa chỉ nạp** → sinh địa chỉ tuyệt đối (VD `.COM` MS-DOS). Đổi vị trí nạp $\implies$ **phải biên dịch lại**! |
| **Nạp (`load time`)** | Chưa biết trước vị trí → compiler sinh địa chỉ tái định vị; lúc nạp, `loader` cộng thêm **địa chỉ nền**. Đổi địa chỉ nền $\implies$ **phải nạp lại (`reload`)**! |
| **Thực thi (`execution time`)** | Tiến trình có thể di chuyển trong RAM lúc chạy → ánh xạ lúc thực thi; **cần phần cứng hỗ trợ** (`base`/`limit`, MMU). Dùng cho HĐH có `swapping`, `paging`. |

### 7.2. Dynamic Linking vs Dynamic Loading

*(Từng ra câu tự luận 1 điểm — `CK-2324-2` TL câu 3; `W09 tr.23–27`)*

| Tiêu chí | Liên kết động (`Dynamic linking`) | Nạp động (`Dynamic loading`) |
|---|---|---|
| **Bản chất** | Liên kết `external module` (`.DLL`, `.so`) qua **`stub`**; lần gọi đầu nạp module rồi tự thay bằng địa chỉ thật. | Chỉ khi một thủ tục **cần được gọi đến** mới nạp vào RAM (không gọi thì không tốn RAM). |
| **Thời điểm** | **Sau khi tạo xong `load module`** (khi routine ngoài được gọi lần đầu). | **Trong lúc thực thi (`run-time`)**, đúng lúc thủ tục được gọi. |
| **Hỗ trợ HĐH** | **CẦN HĐH hỗ trợ** (kiểm tra module đã có trong RAM chưa, quản lý chia sẻ). | **KHÔNG cần hỗ trợ đặc biệt từ HĐH** (lập trình viên tự thiết kế). |
| **Ưu điểm** | **Chia sẻ mã (`code sharing`)** giữa nhiều tiến trình; cập nhật thư viện không cần biên dịch lại. | Tiết kiệm RAM khi có nhiều mã ít dùng (như xử lý lỗi). |

### 7.3. Phân mảnh, Phân vùng, 4 chiến lược Placement & Swapping

*(Trong Chương 7 chưa có bộ nhớ ảo: tiến trình phải được nạp **toàn bộ** vào RAM mới chạy được.)*

#### Phân mảnh & Kết khối (`W09 tr.31–32`)
- **Phân mảnh ngoại (`external fragmentation`)**: Tổng RAM trống **đủ** cấp phát nhưng bị **rời rạc, không liên tục**.
  - **Cách khắc phục:** Dùng cơ chế **kết khối (`compaction`)** dồn các vùng trống lại thành một khối lớn liên tục (tốn chi phí, cần `execution-time binding`), hoặc dùng cấp phát không liên tục (`paging`).
- **Phân mảnh nội (`internal fragmentation`)**: Khối nhớ đã cấp **lớn hơn** dung lượng tiến trình cần → phần dư bên trong khối bỏ phí, không cấp cho tiến trình khác được.
  - Gặp ở `fixed partitioning` và `paging`. **KHÔNG xử lý được bằng `compaction`!**

#### Phân vùng cố định vs Phân vùng động (`W09 tr.30, 33–39`)
- **Phân chia cố định (`Fixed Partitioning`)**: Khi khởi động, chia sẵn RAM thành **số lượng partition cố định**, kích thước **có thể bằng nhau hoặc khác nhau**. Nếu tiến trình lớn hơn partition phải dùng **`overlay`**. Gây **phân mảnh nội**.
  - *Kích thước khác nhau:* Có 2 cách xếp hàng đợi — hàng đợi riêng từng partition (giảm phân mảnh nội nhưng có thể hàng này rỗng, hàng kia tắc) hoặc 1 hàng đợi chung (chọn partition trống nhỏ nhất phù hợp).
- **Phân chia động (`Dynamic Partitioning`)**: Số lượng partition **không cố định**, cấp **đúng** dung lượng cần → tránh phân mảnh nội, nhưng gây **phân mảnh ngoại**.

#### Bốn chiến lược Placement (`W09 tr.39`)
Mục tiêu: chọn khối nhớ trống đủ lớn để giảm chi phí `compaction`:
- **`First-fit`**: Chọn khối trống phù hợp **đầu tiên kể từ đầu bộ nhớ**.
- **`Next-fit`**: Chọn khối trống phù hợp **đầu tiên kể từ vị trí cấp phát cuối cùng** (vị trí con trỏ).
- **`Best-fit`**: Chọn khối trống phù hợp **nhỏ nhất** (dư ít nhất).
- **`Worst-fit`**: Chọn khối trống phù hợp **lớn nhất**.

> [!WARNING]
> **Bẫy con trỏ cực hay gặp ở đề UIT (`CK-2021-1`, `CK-2223-1`, `CK-2324-1`, `CK-2223-2`):** Đề cố tình cho dữ kiện nhiễu *"Biết con trỏ hiện đang ở vùng nhớ số $k$..."* rồi hỏi **First-fit**! Luôn nhớ: **First-fit quét từ ĐẦU bộ nhớ (vùng 1)**; chỉ **Next-fit** mới xuất phát từ con trỏ!

#### Cơ chế hoán vị (`Swapping` · `W09 tr.63–65`)
- Đưa tạm tiến trình từ RAM ra bộ nhớ phụ (`swap out`) rồi nạp lại (`swap in`) để chạy tiếp.
- Hai chính sách hay gặp:
  - **`Round-robin`**: `swap out` tiến trình hết quantum, `swap in` tiến trình kế tiếp.
  - **`Roll out, roll in`**: Dùng với định thời **độ ưu tiên (`priority-based`)** — `swap out` tiến trình ưu tiên thấp nhường chỗ cho tiến trình ưu tiên cao hơn.

### 7.4. Phân trang (Paging), PTBR/PTLR, TLBs & EAT

#### Khái niệm cơ bản (`W09 tr.41–47`)
- **Phân trang (`paging`)**: Cấp phát **không liên tục** → **KHÔNG có phân mảnh ngoại**, nhưng **CÓ phân mảnh nội** ở khung trang cuối cùng nếu kích thước tiến trình không chia hết cho kích thước trang (`W09 tr.61`).
- **Khung trang (`frame`)**: Các khối bằng nhau chia từ **bộ nhớ vật lý** (lũy thừa của 2).
- **Trang nhớ (`page`)**: Các khối bằng nhau chia từ **bộ nhớ luận lý**. Luôn có: **kích thước `page` = kích thước `frame`**.
- **Bảng phân trang (`page table`)**: Do HĐH tạo **riêng cho từng tiến trình** để ánh xạ số hiệu trang `p` $\to$ số hiệu khung `f`.

#### Toàn bộ công thức tính bit, kích thước & đổi địa chỉ (`W09 tr.44–46`)
Giả sử không gian địa chỉ ảo $= 2^m$ (dài $m$ bit), kích thước trang $= S = 2^n$, bộ nhớ vật lý có $2^k$ khung trang:

| Đại lượng cần tính | Công thức |
|---|---|
| Số bit độ lệch (`offset` $d$) | $n = \log_2(S)$ bit |
| Số bit số hiệu trang (`page` $p$) | $m - n$ bit |
| Số mục (`entries`) trong bảng trang | $2^{m-n} = \text{Không gian ảo} / S$, hoặc $= \dfrac{\text{Kích thước bảng trang}}{\text{Size 1 mục}}$ (`CK-2425-1` c.15) |
| Tổng số địa chỉ ảo | $(\text{số trang}) \times S$ *(khi đề cho sẵn số trang $N$: số bit $p = \log_2 N$)* |
| Số bit chỉ số khung (`frame` $f$) | $k = \log_2(\text{số khung vật lý})$ bit |
| Độ dài địa chỉ vật lý | $k + n$ bit |
| Kích thước bảng phân trang | $(\text{số mục}) \times (\text{size 1 mục})$ *(chú ý đổi bit $\leftrightarrow$ byte: 1B = 8 bit, 16 bit = 2B)* |
| Số bit tối thiểu 1 mục (thêm 1 bit valid/invalid) | $k + 1$ bit (`CK-2324-1` TL câu 2b) |

**Đổi địa chỉ thập phân** (kích thước trang $S$):
- **Xuôi (Luận lý $L \to$ Vật lý $P$):** $p = \lfloor L / S \rfloor$, $d = L \bmod S \implies$ tra bảng lấy $f \implies P = f \times S + d$.
- **Ngược (Vật lý $P \to$ Luận lý $L$):** $f = \lfloor P / S \rfloor$, $d = P \bmod S \implies$ tra ngược bảng lấy $p \implies L = p \times S + d$.
- **Dựng bảng trang từ cặp `(L, P)` (`CK-2223-2` TL c.2):** Tính $p = \lfloor L / S \rfloor$ và $f = \lfloor P / S \rfloor$ (kiểm $L \bmod S = P \bmod S$) rồi điền `trang p → khung f`.

> [!IMPORTANT]
> **Quy ước đề thi UIT (`CK-2223-1` c.3, `CK-2425-1` c.5):** Dù đề liệt kê *"các trang 1, 2, 3, 4 nạp vào khung 3, 2, 4, 1"*, vẫn **giữ nguyên số hiệu đề cho để nhân trực tiếp** theo chuẩn đánh số từ 0 (`addr = index × S + d`, **KHÔNG** trừ đi 1 — vì trang `0` ở `[0, S-1]`, trang `1` ở `[S, 2S-1]`…).
> *Ví dụ ($S = 2048$):* Địa chỉ vật lý $P = 6854 = 3 \times 2048 + 710 \implies f = 3, d = 710$. Tra thấy khung `3` chứa trang `1` $\implies L = 1 \times 2048 + 710 = 2758$.

#### Cài đặt bảng trang, TLBs & Công thức EAT (`W09 tr.48–54`)
- **`PTBR` (Page-Table Base Register)**: Trỏ tới **vị trí (địa chỉ nền)** bảng phân trang trong RAM.
- **`PTLR` (Page-Table Length Register)**: Lưu **kích thước** bảng phân trang (để kiểm tra bảo vệ). *(Cực hay bị đảo tên với PTBR!)*
- **Khi KHÔNG có TLB:** Mỗi lần đọc dữ liệu/lệnh tốn **2 lần truy cập RAM** (1 lần tra bảng trang + 1 lần đọc dữ liệu).
- **`TLBs` (Translation Look-Aside Buffers)**: Bộ nhớ đệm (`cache`) phần cứng siêu nhanh lưu các cặp `(p, f)` dùng gần đây để rút xuống còn 1 lần truy cập RAM khi hit.
- **Thời gian truy xuất hiệu dụng (`EAT` — Effective Access Time):**
  Gọi $\varepsilon$ = thời gian tìm trong TLB, $x$ = thời gian 1 lần truy cập RAM, $\alpha$ = tỉ lệ hit TLB ($0 \le \alpha \le 1$):
  $$\text{EAT} = \alpha(\varepsilon + x) + (1 - \alpha)(\varepsilon + 2x) = (2 - \alpha)x + \varepsilon$$
  - *Phân biệt:* **`TLB miss`** chỉ là không thấy `(p, f)` trong cache TLB → tra bảng trang trong RAM (thêm 1 lần truy cập RAM); còn **`Page fault`** (Ch8) là trang **chưa có trong RAM** → phải gây trap đọc từ đĩa!

#### Tổ chức bảng trang, Bảo vệ & Chia sẻ (`W09 tr.55–62`)
- **Phân trang đa cấp (`multi-level / 2-level paging`)**: Phân trang chính bảng trang (`outer-page table` → `page of page table`) để khỏi phải cấp một khối liên tục lớn cho bảng trang (VD 32-bit, trang 4 KB, mỗi mục **4 B** → $2^{20} \times 4\text{ B} = 4\text{ MB}$/tiến trình).
  - *Mẹo bài tập (`W09 tr.71`):* Tổng số trang ảo **chỉ phụ thuộc vào số bit của offset** ($= 2^{\text{tổng bit} - \text{bit offset}}$), không đổi dù chia tỉ lệ bit các cấp bảng trang ra sao.
- **Bảng trang nghịch đảo (`inverted page table`)**: Dùng **1 bảng trang DUY NHẤT chung cho tất cả tiến trình** (IBM system/38, RISC, RT). Địa chỉ logic có dạng `<IDP, p, d>`; tìm `(idp, p)` ở vị trí `i` $\to$ địa chỉ vật lý `<i, d>`.
- **Bảo vệ:** Dùng `protection bits` (`read-only`, `read-write`, `execute-only`) và **`valid / invalid bit`** (`valid` = trang thuộc tiến trình, `invalid` = không thuộc).
- **Chia sẻ trang (`shared pages`)**: Nhiều tiến trình cùng ánh xạ các trang **mã chỉ đọc (`reentrant code`)** tới cùng khung vật lý, nhưng mỗi tiến trình vẫn giữ khung **dữ liệu riêng**.

---

## Chương 8 · Bộ nhớ ảo — Virtual Memory (W10)

> [!TIP]
> **Bức tranh lớn (30 giây):** Game nặng 20 GB vẫn chạy ngon trên máy RAM 8 GB nhờ **Bộ nhớ ảo**: tại một thời điểm, chương trình chỉ cần nạp đúng vài mảnh (trang) đang thực sự chạy vào RAM, phần còn lại nằm trên đĩa (`swap space`). Khi đụng tới trang chưa có trên RAM (`page fault`), HĐH đọc từ đĩa lên; nếu RAM hết chỗ trống thì phải chọn 1 trang cũ đẩy ra (**FIFO, OPT, LRU**). Nếu cấp quá ít khung trang, máy chỉ lo đẩy trang ra vào liên tục mà không chạy được gì → đó là **Thrashing**!

### 8.1. Tổng quan, Điều kiện cài đặt, Demand Paging & PFSR

#### Tổng quan Bộ nhớ ảo (`W10 tr.5–11`)
- **Bộ nhớ ảo (`virtual memory`)**: Kỹ thuật **cho phép xử lý một tiến trình không được nạp toàn bộ vào bộ nhớ vật lý**.
- **Ba ưu điểm chính (`tr.8`):**
  1. **Nhiều tiến trình** cùng ở trong RAM hơn (tăng mức độ đa chương).
  2. Chạy được tiến trình có kích thước **lớn hơn bộ nhớ vật lý**.
  3. Giảm nhẹ gánh nặng cho lập trình viên.
- **Không gian tráo đổi (`swap space`)**: Vùng trên đĩa tráo đổi với RAM (`swap partition` ở Linux, tệp `pagefile.sys` ở Windows).
- **Hai kỹ thuật cài đặt (`tr.10`):** **Phân trang theo yêu cầu (`Demand Paging`)** và **Phân đoạn theo yêu cầu (`Demand Segmentation`)**. *(KHÔNG phải `simple paging`!)*
- **Hai điều kiện cần để cài đặt (`tr.10`):**
  1. **Phần cứng** quản lý bộ nhớ hỗ trợ `paging` và/hoặc `segmentation`.
  2. **Hệ điều hành** quản lý sự di chuyển trang/đoạn giữa bộ nhớ chính và bộ nhớ thứ cấp.
  *(Bẫy đề: KHÔNG yêu cầu biết trước kích thước tiến trình hay tiến trình nhỏ hơn RAM!)*

#### Demand Paging & Trình phục vụ lỗi trang (`PFSR` · `W10 tr.12–20`)
- **Phân trang theo yêu cầu (`demand paging`)**: Chỉ nạp **các trang (`pages`)** của tiến trình vào RAM khi được yêu cầu. *(Phân biệt với `dynamic loading` nạp **thủ tục** do lập trình viên viết!)*
- Khi truy cập trang chưa có trong RAM (`valid bit = invalid`), phần cứng phát **`page-fault trap`** gọi **`PFSR` (Page-Fault Service Routine)**.
- **Thứ tự chuẩn 3 bước của PFSR (`tr.13` — cực hay hỏi trắc nghiệm!):**
  1. Chuyển tiến trình sang trạng thái **`blocked`**.
  2. Phát yêu cầu đọc đĩa nạp trang cần dùng vào một frame trống; trong lúc đợi I/O, cấp CPU cho tiến trình khác.
  3. Khi I/O xong, đĩa gửi ngắt đến HĐH → PFSR cập nhật **`page table`** và chuyển tiến trình về trạng thái **`ready`**.
- **Sơ đồ 6 bước chi tiết (`tr.14`):** (1) Tham chiếu bảng trang thấy `invalid` $\to$ (2) `trap` tới HĐH $\to$ (3) Xác định trang nằm trên đĩa (`backing store`) $\to$ (4) Nạp trang vào `free frame` $\to$ (5) Cập nhật `page table` (`valid` + số frame) $\to$ (6) Khởi động lại lệnh bị gián đoạn (`restart instruction`).
- **Trang hy sinh (`victim page` · `tr.17`):** Khi bước 2 của PFSR **không còn frame trống**, chọn 1 `victim page` → ghi xuống đĩa → cập nhật `page table` & `frame table` → nạp trang mới vào frame đó → cập nhật lại 2 bảng.
- **Chuỗi tham chiếu bộ nhớ (`memory reference string` · `tr.19–20`)**: Dãy số hiệu trang mà tiến trình lần lượt truy cập (lấy phần nguyên khi chia địa chỉ cho `page size`).

### 8.2. Các giải thuật thay trang (FIFO, Belady, OPT, LRU)

**Mục tiêu (`W10 tr.22`):** Đạt **số lượng lỗi trang (`page fault`) nhỏ nhất**. *(Bẫy `CK-2324-1` c.10: xác định số khung trang cấp cho tiến trình là việc của **frame-allocation**, KHÔNG phải mục tiêu của giải thuật thay trang!)*
*(Cần biết 3 dữ kiện: số frame, trạng thái ban đầu thường trống, và chuỗi tham chiếu.)*

| Giải thuật | Nguyên tắc chọn `victim page` | Điểm cốt lõi & Hạn chế |
|---|---|---|
| **FIFO** (`tr.24–28`) | Trang **nạp vào RAM sớm nhất** (vào trước ra trước; chạm lại **không** làm mới tuổi!). | Dễ cài đặt, không cần phần cứng phức tạp; hiệu quả không cao và **bị Nghịch lý Belady**. |
| **OPT** (`tr.29–30`) | Trang **sẽ dùng trễ nhất trong tương lai** (hoặc không bao giờ dùng lại nữa). | Số lỗi trang **nhỏ nhất**, không bị Belady; **không cài thực tế được** (phải biết tương lai) → dùng làm chuẩn so sánh. |
| **LRU** (`tr.31–33`) | Trang **lâu nhất chưa được dùng** (mốc tham chiếu gần nhất **nhỏ nhất**; mỗi lần chạm lại phải làm mới mốc!). | Tốt hơn FIFO, không bị Belady; nhược điểm: **CẦN hỗ trợ phần cứng** và tốn chi phí tìm kiếm → **ít CPU hỗ trợ đủ cho LRU**. |

#### Nghịch lý Belady (`Belady's Anomaly` · `W10 tr.26–28`)
- **Định nghĩa:** Hiện tượng **số lỗi trang TĂNG lên mặc dù đã cấp NHIỀU khung trang hơn** *(bẫy đề hay sửa ngược thành "giảm")*.
- **Ví dụ chuẩn trong slide (`tr.27`):** Chuỗi `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5` với **FIFO**:
  - **3 frames** $\implies$ **9 lỗi trang**.
  - **4 frames** $\implies$ **10 lỗi trang**.

#### Mốc tự kiểm từ ví dụ chuẩn trong slide (`W10 tr.24–33`)
Với chuỗi `7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1` và **3 khung trống ban đầu**:
- **FIFO = 15** lỗi trang (`tr.25`) | **OPT = 9** lỗi trang (`tr.30`) | **LRU = 12** lỗi trang (`tr.32`).
- *(Cảnh báo `W10 tr.33`: hình so sánh ở trang 33 chỉ đánh chữ `F` tại các lượt **thay trang**, chưa tính 3 lượt nạp ban đầu vào khung trống; khi đi thi luôn tính cả lượt nạp vào khung trống là lỗi trang!)*

### 8.3. Cấp phát Frames, Thrashing, Locality & Working-Set

#### Cấp phát khung trang (`Frame Allocation` · `W10 tr.34–37`)
- **Đánh đổi cơ bản:** Cấp **ít frame** $\implies$ nhiều `page fault`; cấp **nhiều frame** $\implies$ giảm mức độ đa chương (`multiprogramming`).
- **Cấp phát tĩnh (`fixed-allocation`):** Số frame không đổi, định lúc nạp (`loading`), gồm 3 cách:
  1. *Bằng nhau (`equal`):* chia đều (VD 100 frame / 5 tiến trình = 20 frame).
  2. *Theo tỉ lệ (`proportional`):* dựa vào kích thước $s_i$, tổng $S = \sum s_i$, tổng frame $m$:
     $$a_i = \frac{s_i}{S} \times m$$
     *(VD `tr.37`: $m=64, s_1=10, s_2=127 \implies a_1 \approx 5, a_2 \approx 59$.)*
  3. *Theo độ ưu tiên (`priority`).*
- **Cấp phát động (`variable-allocation`):** Số frame thay đổi trong lúc chạy (HĐH tốn công theo dõi):
  - Tỉ lệ `page fault` **cao** $\implies$ **cấp thêm frame**. *(Bẫy đề hay đảo thành "giảm bớt"!)*
  - Tỉ lệ `page fault` **thấp** $\implies$ **giảm bớt frame**.

#### Thrashing & Mô hình Locality (`W10 tr.38–41`)
- **Trì trệ (`thrashing`)** *(từng ra điền khuyết 1 từ tiếng Anh!)*: Hiện tượng **các trang nhớ của tiến trình bị hoán chuyển vào/ra liên tục** do không đủ frame cần thiết → tỉ số `page faults/sec` rất cao, CPU rảnh vì chỉ đợi đĩa.
- **Cục bộ (`locality`)**: **Tập các trang nhớ được tham chiếu gần nhau** (một tiến trình gồm nhiều locality và dịch chuyển qua lại giữa chúng).
- **Điều kiện xuất hiện `thrashing` (`tr.41`):**
  $$\sum \text{size of locality} > \text{memory size}$$

#### Giải pháp tập làm việc (`Working-Set Model` · `W10 tr.42–47`)
- **Mục tiêu:** Dựa trên nguyên lý `locality` để **xác định tiến trình thực sự cần bao nhiêu khung trang** (xấp xỉ locality bằng tập làm việc).
- **Cửa sổ tập làm việc ($\Delta$):** Khoảng quan sát $\Delta$ lần tham chiếu gần nhất:
  - $\Delta$ **quá nhỏ** $\implies$ không bao phủ đủ locality.
  - $\Delta$ **quá lớn** $\implies$ bao phủ nhiều locality cùng lúc.
  - $\Delta = \infty \implies$ bao gồm toàn bộ các trang đã dùng.
- **Tập làm việc ($WS_i$):** Tập các trang phân biệt trong $\Delta$ tham chiếu gần nhất của tiến trình $P_i$; kích thước là **$WSS_i$** (số trang khác nhau trong $WS_i$).
- **Quy tắc chống Thrashing (`tr.46–47`):** Gọi tổng nhu cầu $D = \sum WSS_i$ và tổng frame hệ thống là $m$:
  - Nếu **$D > m$** *(CHÚ Ý dấu **lớn hơn**, đề hay bẫy thành nhỏ hơn!)* $\implies$ sẽ xảy ra **thrashing** $\implies$ HĐH **tạm dừng một tiến trình** (chuyển trang ra đĩa, thu hồi frame cấp cho tiến trình còn lại).
  - **Hiệu quả:** Loại trừ được `thrashing` mà **vẫn đảm bảo mức độ đa chương**.

---

## Phụ lục thực chiến thi cuối kỳ

### A. Bảng từ khóa tiếng Anh điền khuyết (1–3 từ)

*(Học đủ nguyên cụm nhiều từ; chỉ điền số từ đúng yêu cầu từng câu hỏi)*

| Chương | Dấu hiệu / Mô tả tiếng Việt | Thuật ngữ tiếng Anh chuẩn |
|---|---|---|
| **Ch4** | Lấy lại CPU giữa chừng đưa về ready | `preemption` / `preemptive` |
| **Ch4** | Bộ phận trao quyền CPU sau khi chọn | `dispatcher` |
| **Ch4** | Tăng ưu tiên dần để chống starvation | `aging` |
| **Ch4** | CPU chủ quá tải trong đa xử lý bất đối xứng | `bottleneck` |
| **Ch4** | Giữ tác vụ ở CPU cũ tận dụng cache | `processor affinity` |
| **Ch5** | Truy cập chung làm kết quả tùy thứ tự | `race condition` |
| **Ch5** | Đoạn mã thao tác dữ liệu chia sẻ | `critical section` |
| **Ch5** | Ba yêu cầu lời giải CS | `mutual exclusion`, `progress`, `bounded waiting` |
| **Ch5** | Vòng lặp chờ không cần HĐH hỗ trợ | `busy waiting` |
| **Ch5** | Cơ chế cần HĐH hỗ trợ `block`/`wakeup` | `sleep & wakeup` |
| **Ch5** | Chỉ thị ép hoàn tất thay đổi bộ nhớ (Peterson) | `memory barrier` |
| **Ch5** | Tập đặc điểm đảm bảo tiến trình thực sự chạy | `liveness` |
| **Ch5** | Tiến trình ưu tiên thấp giữ khóa của ưu tiên cao | `priority inversion` |
| **Ch6** | 4 điều kiện cần deadlock | `mutual exclusion`, `hold and wait`, `no preemption`, `circular wait` |
| **Ch6** | Đồ thị phát hiện deadlock cho 1 thực thể | `wait-for` / `wait-for graph` |
| **Ch6** | Ngăn vs Tránh deadlock | `deadlock prevention` vs `deadlock avoidance` |
| **Ch6** | Quay tiến trình bị thu hồi về trạng thái an toàn | `rollback` |
| **Ch7** | Dồn vùng trống rời rạc trị phân mảnh ngoại | `compaction` |
| **Ch7** | Liên kết `.DLL`/`.so` qua stub vs nạp khi gọi | `dynamic linking` vs `dynamic loading` |
| **Ch7** | Thanh ghi nền / kích thước bảng phân trang | `PTBR` / `PTLR` |
| **Ch7** | Cache phần cứng tăng tốc tra bảng trang | `TLB` / `TLBs` |
| **Ch8** | Chạy tiến trình không cần nạp toàn bộ vào RAM | `virtual memory` |
| **Ch8** | Nạp trang vào RAM chỉ khi được yêu cầu | `demand paging` |
| **Ch8** | Trang được chọn đẩy ra đĩa khi hết frame | `victim page` |
| **Ch8** | Nhiều frame hơn nhưng số lỗi trang lại tăng | `Belady's anomaly` |
| **Ch8** | Trang bị hoán chuyển vào/ra liên tục | `thrashing` |
| **Ch8** | Nhóm trang được tham chiếu gần nhau | `locality` |

---

### B. Sổ tay giải nhanh 5 dạng bài tự luận & tính toán

#### Dạng 1 · Dùng Semaphore ép thứ tự in giữa 2 tiểu trình (`Ch5`)
- **Quy tắc vàng:** Mỗi mũi tên *"đoạn A xong rồi mới chạy đoạn B"* dùng **1 semaphore khởi tạo bằng `0`**.
  - Cuối đoạn A đặt `signal(s);`
  - Ngay đầu đoạn B đặt `wait(s);`
- **Ví dụ mẫu (`CK-2324-2`):** Ép `T1` in `12` $\to$ `T2` in `34` $\to$ `T1` in `56` $\to$ `T2` in `78`.
  - Khởi tạo: `s1 = 0; s2 = 0; s3 = 0;`
  - `T1`: `print("12"); signal(s1); wait(s2); print("56"); signal(s3);`
  - `T2`: `wait(s1); print("34"); signal(s2); wait(s3); print("78");`

#### Dạng 2 · Chạy tay Giải thuật Banker (`Ch6`)
- **Bước 0:** Tính ma trận `Need = Max - Allocation`.
- **Ý (a) Kiểm tra an toàn:**
  1. Ghi `Work = Available`.
  2. Chọn từng $P_i$ chưa xong có $\text{Need}_i \le \text{Work}$ (so từng cột!).
  3. Cộng `Work = Work + Allocation_i`, ghi lại $P_i$ vào chuỗi.
  4. Xong hết mọi $P_i$ $\implies$ **An toàn (Safe)** + viết rõ chuỗi $\langle \dots \rangle$.
- **Ý (b) Xét $\text{Request}_i$:**
  1. Kiểm $\text{Request}_i \le \text{Need}_i$ (đúng?).
  2. Kiểm $\text{Request}_i \le \text{Available}$ (đúng?).
  3. Cập nhật **giả định**: `Available -= Req`, `Alloc[i] += Req`, `Need[i] -= Req`.
  4. Chạy lại bước kiểm tra an toàn ở trên: **Safe** $\implies$ cấp phát; **Unsafe** $\implies$ từ chối (cho chờ) & giữ nguyên trạng thái cũ!

#### Dạng 3 · Cấp phát bộ nhớ First-fit / Next-fit / Best-fit / Worst-fit (`Ch7`)
- **Checklist chống sai:**
  - `First-fit`: **Bỏ qua vị trí con trỏ**, luôn dò từ **vùng 1** tìm vùng trống đầu tiên $\ge$ kích thước tiến trình.
  - `Next-fit`: Bắt đầu dò từ **vị trí con trỏ hiện tại** (hết danh sách thì vòng lại vùng 1).
  - `Best-fit`: Duyệt hết, chọn vùng trống $\ge$ kích thước và **nhỏ nhất**.
  - `Worst-fit`: Duyệt hết, chọn vùng trống $\ge$ kích thước và **lớn nhất**.
  - *Chú ý đọc kỹ:* Phân vùng **cố định** (cả vùng bị chiếm, không tách phần dư cho tiến trình sau) vs **động** (trừ đi phần đã cấp, giữ phần dư làm vùng trống mới).

#### Dạng 4 · Paging (Đổi địa chỉ, Kích thước bảng trang & EAT) (`Ch7`)
- **Đổi nhanh lũy thừa 2:** $1\text{ KB} = 2^{10}$, $1\text{ MB} = 2^{20}$, $1\text{ GB} = 2^{30}$ (byte).
- **Ví dụ mẫu (đổi địa chỉ & EAT):**
  - *Đổi địa chỉ:* Trang $S = 4096\text{ B}$, trang `2` ở khung `5`. Địa chỉ luận lý $L = 9000$:
    - $p = \lfloor 9000 / 4096 \rfloor = 2$, $d = 9000 \bmod 4096 = 808$.
    - Địa chỉ vật lý $P = 5 \times 4096 + 808 = 21288$.
  - *EAT:* Cho $\varepsilon = 20\text{ ns}$, $x = 100\text{ ns}$, $\alpha = 80\% = 0.8$:
    - $\text{EAT} = 0.8(20 + 100) + 0.2(20 + 200) = 96 + 44 = 140\text{ ns}$.
    - *(Hoặc giải ngược tìm $\alpha$ hay $\varepsilon$ bằng $\text{EAT} = (2 - \alpha)x + \varepsilon$.)*

#### Dạng 5 · Mô phỏng thay trang FIFO / OPT / LRU (`Ch8`)
- **Cách vẽ bảng sạch, không sót lỗi:**
  1. Kẻ từng cột theo chuỗi tham chiếu; ghi dấu `*` dưới cột nào bị **page fault**.
  2. Khung ban đầu trống → mỗi lần nạp vào khung trống đều đánh `*`.
  3. Khi trang đã có trong khung (**hit**) → **không** đánh `*`, **không** thay trang:
     - **FIFO:** thứ tự vào giữ nguyên.
     - **LRU:** gạch/đánh dấu mốc mới nhất cho trang vừa chạm!
  4. **Đọc thật kỹ câu hỏi:** *"tại lần truy xuất trang $X$ đầu tiên"* (dừng đúng cột đó) và *"không tính lỗi trang khi nạp $X$"* (trừ đi 1 nếu cột $X$ có dấu `*`). Riêng **OPT**, nếu có $\ge 2$ trang trong khung đều không xuất hiện lại ở phần còn lại của chuỗi, ưu tiên đẩy trang vào sớm hơn (FIFO tie-break).
- **Ví dụ mini (3 frames, chuỗi `1, 2, 3, 1, 4`):**
  - Sau 4 bước (`1, 2, 3, 1`): khung có `{1, 2, 3}` (3 lỗi trang ở `1, 2, 3`; bước thứ 4 chạm `1` là **hit**).
  - Tới bước 5 truy cập `4`:
    - **FIFO** đẩy **`1`** (vào sớm nhất ở bước 1; bước 4 chạm lại không đổi tuổi!).
    - **LRU** đẩy **`2`** (vì `1` mới dùng ở bước 4, `3` dùng ở bước 3, `2` cũ nhất từ bước 2!).

---

### C. Tổng hợp bẫy đề thi & lỗi in slide gốc

#### Top bẫy Đúng/Sai & Trắc nghiệm lặp lại nhiều năm
1. **Peterson** là giải pháp **phần mềm** (KHÔNG phải phần cứng). Lý do chạy sai trên CPU hiện đại là **`instruction reordering`**, sửa bằng **`memory barrier`**.
2. **Cấm ngắt** KHÔNG đảm bảo loại trừ tương hỗ trên hệ thống **đa bộ xử lý**.
3. **Semaphore không busy waiting:** `wait(S)` giảm `S->value` rồi block khi **`< 0` (âm)** (KHÔNG phải `<= 0`). Khi `S > 0`, đó là số lần gọi `wait()` chưa bị block, KHÔNG phải số tiến trình đợi. Thân `wait()`/`signal()` **CÓ** là vùng tranh chấp.
4. **Biến điều kiện (`condition variable`)** KHÔNG truy cập được từ bên ngoài Monitor; `x.signal()` khi không có ai đợi thì **không có tác dụng**.
5. **Readers–Writers:** Khi 1 Writer đang ghi và $n$ Reader chờ → **1 Reader** ở `rw_mutex`, **$n - 1$ Readers** ở `mutex`.
6. **Dining-Philosopher:** 3 cách semaphore & Monitor chỉ tránh **deadlock**, **VẪN có thể `starvation`**.
7. **RAG có chu trình** chỉ chắc chắn deadlock khi **mỗi loại tài nguyên có 1 thực thể** (không phải "mỗi tiến trình có 1 thực thể" hay mọi trường hợp!).
8. **Hệ thống ở trạng thái `unsafe`** KHÔNG đồng nghĩa đã deadlock (chỉ là **có thể** xảy ra deadlock).
9. **Độ phức tạp phát hiện deadlock:** `wait-for graph` = **$O(n^2)$** (không phải $O(n^3)$); nhiều thực thể = **$O(m \cdot n^2)$** với **$m$ = số loại tài nguyên, $n$ = số tiến trình**.
10. **`Compaction`** chỉ giải quyết **phân mảnh ngoại**, KHÔNG giải quyết phân mảnh nội. **Paging** không có phân mảnh ngoại nhưng **CÓ phân mảnh nội** ở trang cuối.
11. **`First-fit`** luôn quét từ đầu bộ nhớ (bỏ qua vị trí con trỏ gây nhiễu). **`PTBR`** = vị trí, **`PTLR`** = kích thước.
12. **Nghịch lý Belady:** nhiều frame hơn nhưng số lỗi trang **TĂNG**. **`LRU`** (không phải FIFO) cần hỗ trợ phần cứng tìm kiếm.
13. **Working-Set:** HĐH tạm dừng tiến trình khi **$D > m$** (không phải $D < m$). Cấp phát động: `page fault` cao $\implies$ **cấp thêm** frame.

#### Lỗi in trong slide gốc đã đối chiếu (để không học nhầm)
- `W06-1 tr.33`: In nhầm chữ "vô hiệu hóa ngắt" cạnh mã GP Phần mềm 1 (`turn`).
- `W06-1 tr.55`: Đặt `memory_barrier()` bên trong vòng `while (!flag)` (đúng phải đặt sau vòng lặp, trước `print x`).
- `W06-1 tr.63`: Thừa dấu `;` sau `if (!available); block();`.
- `W08 tr.19`: Văn bản ghi `R4 (4)` nhưng hình chỉ vẽ 3 chấm.
- `W08 tr.47 & tr.49`: Trang 47 chữ ghi `Need 1 = (1,1,2)` khác bảng `(1,2,2)`; trang 49 bảng giữ nhầm `Allocation[P1] = (3,0,2)` từ ví dụ trước.
- `W08 tr.61–62`: In nhầm "Lấy tại tài nguyên" và nhãn chân trang 62 ghi nhầm "Chấm dứt tiến trình bị deadlock" trên slide thu hồi tài nguyên.
- `W09 tr.62`: Cột Process 3 in lặp `ed 2` hai lần thay vì `ed 3`.
- `W10 tr.33`: Hình so sánh chỉ đánh chữ `F` tại lượt *thay trang*, bỏ qua 3 lượt nạp đầu vào khung trống.

---

*Bản tổng hợp ôn tập cuối kỳ IT007 — đối chiếu từ bài ôn chi tiết tại `output/chuong-4/` đến `output/chuong-8/` và chỉ mục 6 đề cuối kỳ tại [Cuối Kỳ/Đề thi/theo-chuong/README.md](<../Cuối Kỳ/Đề thi/theo-chuong/README.md>).*
