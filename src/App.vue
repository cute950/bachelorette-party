<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router';
import { useQuestStore } from '@/entities/quest/store';
import { VIDEO_URLS } from '@/config/videos.config';

const store = useQuestStore();
const router = useRouter();
const isPlaying = ref(true)
function reset(): void {
  if (!confirm('Сбросить весь прогресс?')) return;
  store.reset();
  void router.push('/');
}
const audioRef = ref(null)
const dialogRef = ref(null)
const isForceStop = ref(false)
const toggleMusic = async () => {
  if (!audioRef.value) return
  if (isPlaying.value) {
    audioRef.value.pause()
    isPlaying.value = false
    isForceStop.value = true
  } else {
    try {
      await audioRef.value.play()
      isPlaying.value = true
      isForceStop.value = false
    } catch (error) {
      console.error('Браузер заблокировал воспроизведение:', error)
    }
  }
}
// Последовательная фоновая предзагрузка всех видео в кеш браузера
const preloadVideosQueue = async (concurrency = 2) => {
  const queue = [...Object.values(VIDEO_URLS)];

  const worker = async () => {
    while (queue.length > 0) {
      const url = queue.shift();
      if (!url || store.preloadedVideos[url]) continue;

      try {
        const response = await fetch(url, { mode: 'cors' });
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        store.setPreloadedVideo(url, blobUrl);
      } catch (e) {
        console.warn('Не удалось предзагрузить видео:', url, e);
      }
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
};

const startExperience = async () => {
  if (dialogRef.value) {
    dialogRef.value.close()
  }
  if (audioRef.value) {
    try {
      await audioRef.value.play()
      isPlaying.value = true
    } catch (err) {
      console.error('Ошибка запуска аудио:', err)
    }
  }
}

onMounted(() => {
  // Запускаем фоновую загрузку видео сразу после нажатия «Далее»
  void preloadVideosQueue(2);

  if (dialogRef.value) {
    dialogRef.value.showModal()
  }
  if (audioRef.value) {
    audioRef.value.volume = 0.3
  }
})
// Останавливаем музыку, если компонент удаляется со страницы
onUnmounted(() => {
  if (audioRef.value) {
    audioRef.value.pause()
  }
})

const pauseMusic = () => {
  if (isForceStop.value) return
  if (audioRef.value && isPlaying.value) {
    audioRef.value.pause();
    isPlaying.value = false;
  }
};

const resumeMusic = async () => {
  if (isForceStop.value) return
  if (audioRef.value && !isPlaying.value) {
    try {
      await audioRef.value.play();
      isPlaying.value = true;
    } catch (e) {
      console.error('Не удалось возобновить музыку:', e);
    }
  }
};
</script>

<template>
  <!-- Скрытый аудиоплеер -->
  <audio ref="audioRef" src="/public/audio/audio_1.mp3" loop preload="auto"></audio>
  <button class="button-music" :class='{"is-active": isPlaying}' @click="toggleMusic">
    <img src="/public/images/Flute_Block.webp"/>
  </button>
 <!-- Приветственное диалоговое окно -->
  <dialog ref="dialogRef" class="welcome-dialog" @cancel.prevent>
    <div class="dialog-content">
      <h2>Добро пожаловать в Долину девичника!</h2>
      <p>Похоже, сегодня у нас фестиваль с максимальным уровнем удачи. В программе: сбор урожая комплиментов, распаковка самых тёплых воспоминаний и бесконечный запас улыбок (уровень счастья гарантированно взлетит до небес!). Если ты готова, то смело жми на кнопку и погнали навстречу самым тёплым эмоциям</p>
      <button @click="startExperience" class="start-btn">Далее</button>
    </div>
  </dialog>
  <main class="page"><RouterView v-slot="{ Component }" @video-play="pauseMusic" /></main>
  <div class="tools"><button title="Сбросить прогресс" aria-label="Сбросить прогресс" @click="reset">↺</button></div>
</template>
