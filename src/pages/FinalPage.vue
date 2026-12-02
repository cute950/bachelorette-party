<template>
  <h1>🏆 Квест пройден! 🏆</h1>
  <div class="box center">
    <LettersRow :showResult="isVisible"/>
    <p v-html="finalText"></p>
    <h2 class="mt" v-if="!isVisible">
      <span>Секретное слово:</span>
      <input
        v-model="secretWord"
        type="text"
        autocomplete="off"
        placeholder="_______"
        aria-label="Секретное слово"
        @input="handleInput"
      >
    </h2>
    <div v-if="isVisible" class="row"><button class="btn btn--ghost" @click="again">Пройти заново</button></div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { quest } from '@/config/quest.config';
import { useQuestStore } from '@/entities/quest/store';
import LettersRow from '@/entities/quest/ui/LettersRow.vue';
import { ref, computed, watch } from 'vue';
import { normalize } from '@/shared/lib/normalize';
import { confetti } from '@/shared/lib/confetti';

const store = useQuestStore();
const router = useRouter();
const secretWord = ref();
const isVisible = ref(false);

const finalText = computed(() => {
  return isVisible.value ? quest.finalText : quest.finalPreText
})

const handleInput = () => {
  if (normalize(secretWord.value) === normalize(quest.finalWordCorrect)) {
    isVisible.value = true
  }
}

watch(() => isVisible.value, () => {
  confetti();
})
function again(): void { store.reset(); void router.push('/'); }
</script>


<style scoped>

</style>
