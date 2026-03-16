import type { SimEvent, EventType } from '../types';

export class EventQueue {
  private heap: SimEvent[] = [];

  /** Schedule a new event, returns the event (so caller can cancel it) */
  schedule(time: number, type: EventType, payload: Record<string, unknown>): SimEvent {
    const event: SimEvent = { time, type, payload, cancelled: false };
    this.heap.push(event);
    this.bubbleUp(this.heap.length - 1);
    return event;
  }

  /** Cancel a previously scheduled event */
  cancel(event: SimEvent): void {
    event.cancelled = true;
  }

  /**
   * Process all events with time <= upToTime.
   * Returns the list of non-cancelled events that fired.
   */
  processUpTo(upToTime: number, handler: (event: SimEvent) => void): void {
    while (this.heap.length > 0 && this.heap[0].time <= upToTime) {
      const event = this.pop()!;
      if (!event.cancelled) {
        handler(event);
      }
    }
  }

  get size(): number {
    return this.heap.length;
  }

  /** Clear all events (used on simulation reset) */
  clear(): void {
    this.heap = [];
  }

  /** Purge all cancelled events (call occasionally to prevent memory leak) */
  purge(): void {
    this.heap = this.heap.filter(e => !e.cancelled);
    // Rebuild heap
    for (let i = Math.floor(this.heap.length / 2) - 1; i >= 0; i--) {
      this.siftDown(i);
    }
  }

  private pop(): SimEvent | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].time <= this.heap[i].time) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  private siftDown(i: number): void {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.heap[left].time < this.heap[smallest].time) smallest = left;
      if (right < n && this.heap[right].time < this.heap[smallest].time) smallest = right;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}
