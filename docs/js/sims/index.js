import { mountProcessStatesSim, mountCpuGanttSim, mountMlfqSmpSim } from './ch0-ch4.js?v=7';
import {
  mountRaceConditionSim,
  mountPetersonSim,
  mountSemaphoreQueueSim,
  mountMonitorQueuesSim,
  mountClassicSyncSim
} from './ch5.js?v=7';
import {
  mountRagWaitForSim,
  mountBankerSim,
  mountMemoryFitSim,
  mountPagingTlbSim,
  mountPfsrSim,
  mountPageReplaceSim
} from './ch6-ch8.js?v=7';

export { cleanupActiveSims } from './engine.js?v=7';

export const SIM_REGISTRY = [
  { id: 'process-states', chapter: 'ch0', title: '5 trạng thái tiến trình & Context Switch', slideRef: 'W03 sl.12–14, 27', lessonIds: ['ch0-2'], mount: mountProcessStatesSim },
  { id: 'cpu-gantt', chapter: 'ch4', title: 'Giản đồ Gantt FCFS / SJF / SRTF / Priority / RR', slideRef: 'W04 sl.30, 37, 41, 52, 55', lessonIds: ['ch4-4-2-1', 'ch4-4-2-2', 'ch4-4-3-1', 'ch4-4-3-2', 'ch4-4-4', 'ch4-4-5-1', 'ch4-4-5-2'], mount: mountCpuGanttSim },
  { id: 'mlfq-smp', chapter: 'ch4', title: 'MLFQ (Q0→Q1→Q2 + Aging) & Push/Pull SMP', slideRef: 'W05 sl.11–12, 25–28', lessonIds: ['ch4-4-8', 'ch4-4-9'], mount: mountMlfqSmpSim },
  { id: 'race-condition', chapter: 'ch5', title: 'Đan xen lệnh máy gây Race Condition', slideRef: 'W06-1 tr.7–11', lessonIds: ['ch5-1-1', 'ch5-1-2', 'ch5-1-3'], mount: mountRaceConditionSim },
  { id: 'peterson-barrier', chapter: 'ch5', title: 'GP1 / GP2 / Peterson / Reordering / Memory Barrier', slideRef: 'W06-1 tr.31–55', lessonIds: ['ch5-4-1', 'ch5-4-2', 'ch5-4-3', 'ch5-5-1'], mount: mountPetersonSim },
  { id: 'semaphore-queue', chapter: 'ch5', title: 'Hàng đợi PCB của Semaphore & Deadlock', slideRef: 'W06-2 tr.15, 22, 28, 31–32', lessonIds: ['ch5-7-1', 'ch5-7-2', 'ch5-7-3', 'ch5-7-4'], mount: mountSemaphoreQueueSim },
  { id: 'monitor-queues', chapter: 'ch5', title: 'Ba hàng đợi bên trong Monitor', slideRef: 'W06-2 tr.34–40', lessonIds: ['ch5-8'], mount: mountMonitorQueuesSim },
  { id: 'classic-sync', chapter: 'ch5', title: '3 bài toán kinh điển (RW / BB / Triết gia)', slideRef: 'W06-2 tr.45–70', lessonIds: ['ch5-9-1', 'ch5-9-2', 'ch5-10-1', 'ch5-10-2', 'ch5-11', 'ch5-12'], mount: mountClassicSyncSim },
  { id: 'rag-waitfor', chapter: 'ch6', title: 'Đồ thị RAG → Wait-for Graph & Claim Edge', slideRef: 'W08 tr.20–23, 39, 52–53', lessonIds: ['ch6-2', 'ch6-4'], mount: mountRagWaitForSim },
  { id: 'banker-lab', chapter: 'ch6', title: 'Giải thuật Banker (Safety / Request / Rollback) & Detection', slideRef: 'W08 tr.42–49, 54–58', lessonIds: ['ch6-5', 'ch6-6', 'ch6-7'], mount: mountBankerSim },
  { id: 'memory-fit', chapter: 'ch7', title: 'First-fit vs Next-fit, Compaction & Dynamic Linking', slideRef: 'W09 tr.24–25, 31–39', lessonIds: ['ch7-3', 'ch7-4'], mount: mountMemoryFitSim },
  { id: 'paging-tlb', chapter: 'ch7', title: 'Đường đi Paging, TLB Hit/Miss & EAT', slideRef: 'W09 tr.44–58', lessonIds: ['ch7-5-1', 'ch7-5-2'], mount: mountPagingTlbSim },
  { id: 'pfsr-6steps', chapter: 'ch8', title: 'Quy trình 6 bước xử lý lỗi trang (PFSR)', slideRef: 'W10 tr.13–14, 17', lessonIds: ['ch8-1', 'ch8-2'], mount: mountPfsrSim },
  { id: 'page-replace-ws', chapter: 'ch8', title: 'Thay trang FIFO / OPT / LRU, Belady & Working-Set', slideRef: 'W10 tr.24–33, 43–46', lessonIds: ['ch8-3', 'ch8-5'], mount: mountPageReplaceSim }
];

export function getSimsForLesson(lessonId) {
  return SIM_REGISTRY.filter((s) => s.lessonIds.includes(lessonId));
}
