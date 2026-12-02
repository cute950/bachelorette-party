import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';
import { zones } from '@/config/zones.config';
import { quest } from '@/config/quest.config';
import type { Zone } from '@/shared/types';

const KEY = 'devichnik-quest-v1';
interface Persisted { solved: Record<string, number>; watched: Record<string, boolean> }

const read = (): Persisted => {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as Persisted; } catch { /* storage недоступен */ }
  return { solved: {}, watched: {} };
};
export const useQuestStore = defineStore('quest', () => {
  const init = read();
  const solved = ref<Record<string, number>>(init.solved);
  const watched = ref<Record<string, boolean>>(init.watched);

  const solvedCount = (z: Zone): number => solved.value[z.id] ?? 0;
  const isDone = (z: Zone): boolean => solvedCount(z) >= z.questions.length;
  const doneCount = computed(() => zones.filter(isDone).length);
  const allDone = computed(() => doneCount.value === zones.length);
  const progress = computed(() => Math.round((doneCount.value / zones.length) * 100));
  /** Буква секретного слова для зоны по индексу (null, пока зона не пройдена). */
  const letterAt = (i: number, text?: string): string | null => { const z = zones[i]; return z && isDone(z) ? ((text?.[i] || quest.finalWord[i]) ?? '?') : null; };

  const markWatched = (z: Zone): void => { watched.value[z.id] = true; };
  const markUnwatched = (z: Zone): void => { watched.value[z.id] = false; };
  const advance = (z: Zone): void => { solved.value[z.id] = solvedCount(z) + 1; };
  const reset = (): void => { solved.value = {}; watched.value = {}; };
  const preloadedVideos = ref<Record<string, string>>({});

  const setPreloadedVideo = (originalUrl: string, blobUrl: string) => {
    preloadedVideos.value[originalUrl] = blobUrl;
  }

  watch([solved, watched], () => {
    try { localStorage.setItem(KEY, JSON.stringify({ solved: solved.value, watched: watched.value })); } catch { /* ignore */ }
  }, { deep: true });

  return { watched, solvedCount, isDone, doneCount, allDone, progress, letterAt, markWatched, markUnwatched, advance, reset, preloadedVideos, setPreloadedVideo };
});
