<script setup lang="ts">
import { zones } from '@/config/zones.config';
import { useQuestStore } from '../store';
import { quest } from '@/config/quest.config';
import { computed } from 'vue';

const store = useQuestStore();
const props = defineProps<{ showResult: boolean }>();

const _finalWord = computed(() => {
  return props.showResult ? zones : quest.finalWordCorrect
})

</script>

<template>
  <div class="letters" aria-label="Собранные буквы">
    <span v-for="(z, i) in zones" :key="z.id" :class="{ on: store.letterAt(i) }">{{ store.letterAt(i, showResult ? quest.finalWordCorrect : undefined) ?? '?' }}</span>
  </div>
</template>
