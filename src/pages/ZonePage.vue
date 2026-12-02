<script setup lang="ts">
import { computed, watchEffect, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { zones } from '@/config/zones.config';
import { quest } from '@/config/quest.config';
import { useQuestStore } from '@/entities/quest/store';
import QuestionCard from '@/features/answer-question/QuestionCard.vue';
import { VIDEO_URLS } from '@/config/videos.config';

const route = useRoute();
const router = useRouter();
const store = useQuestStore();

const zone = computed(() => zones.find((z) => z.id === String(route.params.id)));
const index = computed(() => zones.findIndex((z) => z.id === zone.value?.id));
const solved = computed(() => (zone.value ? store.solvedCount(zone.value) : 0));
const seen = computed(() => !!zone.value && !!store.watched[zone.value.id]);
const done = computed(() => !!zone.value && store.isDone(zone.value));
const isInnerVisible = ref(true)
const videoRef = ref<HTMLVideoElement | null>(null); // Ссылка на элемент видео

const emit = defineEmits<{
  (e: 'video-play'): void;
  (e: 'video-pause'): void;
}>();

const handlerClick = () => {
  isInnerVisible.value = false
  emit('video-play');
  videoRef.value?.play();
}

const handlerVideoEnd = () => {
  emit('video-pause')
  isInnerVisible.value = true
}

// const onEnded = () => {
//   store.markWatched(zone);
// }

watchEffect(() => { if (!zone.value) void router.replace('/'); });

function onSolved(): void {
  if (!zone.value) return;
  store.advance(zone.value);
  if (store.allDone) { void router.push('/final'); }
}

const videoSrc = computed(() => {
  if (!zone.value?.videoUrl) return '';
  const originalUrl = VIDEO_URLS[zone.value.videoUrl] ?? '';
  return store.preloadedVideos[originalUrl] || originalUrl;
});
import YoutubeFacade from '../features/YoutubeFacade.vue'

</script>

<template>
  <template v-if="zone">
    <div class="top">
      <RouterLink to="/" class="btn btn--ghost">← Карта</RouterLink>
      <div class="dots">
        <i v-for="(_, i) in zone.questions" :key="i" :class="{ on: i < solved, cur: i === solved && seen }" />
      </div>
    </div>
    <h1>{{ zone.emoji }} {{ zone.title }}</h1>
    <p class="sub">{{ zone.intro }}</p>

    <div v-if="!seen" class="box">
      <div class="video">
        <div v-if="zone.videoUrl">
          <div class="video__inner" v-if="isInnerVisible">
            <div class="big">{{ zone.emoji }}</div>
            <p>Видео от: {{ zone.friend }}</p>
            <button class="btn" @click="handlerClick">▶ Смотреть</button>
          </div>

          <iframe width="560" height="315" :src='zone.videoUrl' title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
          <!-- <video
            ref="videoRef"
            playsinline
            controls
            width="100%"
            preload="auto"
            @play="emit('video-play')"
            @pause="emit('video-pause')"
            @ended="handlerVideoEnd"
          >
            <source :src="videoSrc" type="video/mp4">
            Ваш браузер не поддерживает воспроизведение видео.
          </video> -->
        </div>
        <div v-else><div class="big">🎬</div><p>Видео ещё не добавлено<br><small>(поле <code>videoUrl</code> в zones.config.ts)</small></p></div>
      </div>
      <div class="row">
        <button class="btn" @click="store.markWatched(zone)">К вопросам →</button>
      </div>
    </div>

    <div v-else-if="done" class="box center">
      <div class="big">🎉</div>
      <h2>Зона пройдена!</h2>
      <p>Твоя буква: <b class="letter">{{ quest.finalWord[index] ?? '?' }}</b></p>
      <div class="row"><RouterLink to="/" class="btn">На карту</RouterLink></div>
    </div>

    <QuestionCard v-else :key="solved" :question="zone.questions[solved]!" :index="solved" :total="zone.questions.length" :zone="zone" @solved="onSolved" />
  </template>
</template>
