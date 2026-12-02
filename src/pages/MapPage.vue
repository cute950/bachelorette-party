<script setup lang="ts">
import { zones } from '@/config/zones.config';
import { quest } from '@/config/quest.config';
import { useQuestStore } from '@/entities/quest/store';
import LettersRow from '@/entities/quest/ui/LettersRow.vue';

const store = useQuestStore();
</script>

<template>
  <h1>🌾 Долина девичника 🌾</h1>
  <p class="sub">{{ quest.bride }}, тебя ждут {{ zones.length }} зон. В каждой — видео от подруги и 5 вопросов. За каждую зону — буква секретного слова.</p>
  <div class="box">
    <LettersRow />
    <div class="bar"><i :style="{ width: store.progress + '%' }" /></div>
  </div>
  <div class="grid">
    <RouterLink v-for="z in zones" :key="z.id" :to="`/zone/${z.id}`" class="card" :class="{ done: store.isDone(z) }">
      <div class="em">{{ z.emoji }}</div>
      <h3>{{ z.title }}</h3>
      <p>от: {{ z.friend }}</p>
      <span class="tag">{{ store.isDone(z) ? 'ПРОЙДЕНО' : `${store.solvedCount(z)} / ${z.questions.length}` }}</span>
    </RouterLink>
  </div>
</template>
