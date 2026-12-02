<script setup lang="ts">
  import { computed, ref } from 'vue';
import { gsap } from 'gsap';
import type { Question } from '@/shared/types';
import { quest } from '@/config/quest.config';
import { normalize } from '@/shared/lib/normalize';
import { useQuestStore } from '@/entities/quest/store';

const store = useQuestStore();
const props = defineProps<{ question: Question; index: number; total: number; zone: any }>();
const emit = defineEmits<{ solved: [] }>();

const root = ref<HTMLElement | null>(null);
const input = ref('');
const tries = ref(0);
const status = ref<'idle' | 'bad' | 'ok' | 'skip'>('idle');
const currentSlide = ref(0); // Индекс текущего фото в слайдере

const showHint = computed(() => tries.value >= quest.hintAfter && !!props.question.hint);
const canSkip = computed(() => tries.value >= quest.skipAfter);

// Приводим question.image к массиву (поддержит и массив, и одиночную строку)
const images = computed<string[]>(() => {
  if (!props.question.image) return [];
  return Array.isArray(props.question.image) ? props.question.image : [props.question.image];
});

// Проверяем, нужно ли показывать блок с картинками
const showRewardImage = computed(() => ['ok', 'skip'].includes(status.value) && images.value.length > 0);

// Функции переключения слайдов по кругу
const prevSlide = () => {
  currentSlide.value = (currentSlide.value - 1 + images.value.length) % images.value.length;
};

const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % images.value.length;
};

const isCorrect = (value: string | number): boolean => {
  if (Array.isArray(props.question.correct)) {
    return props.question.correct.includes(value);
  }
  return props.question.type === 'choice'
    ? value === props.question.correct
    : props.question.answers.some((a) => normalize(a) === normalize(String(value)));
};

function submit(value: string | number): void {
  if (status.value === 'ok') return;

  if (isCorrect(value)) {
    status.value = 'ok';
    currentSlide.value = 0;
    if (images.value.length === 0) {
      setTimeout(() => emit('solved'), 700);
    }
    return;
  }

  tries.value++;
  status.value = 'bad';
  gsap.fromTo(
    root.value,
    { x: -7 },
    { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.3)', clearProps: 'transform' }
  )
}

const handleSkip = () => {
  status.value = 'skip';
  currentSlide.value = 0;
  if (images.value.length === 0) emit('solved');
};
</script>

<template>
  <div ref="root" class="box">
    <h2>Вопрос {{ index + 1 }} из {{ total }}</h2>
    <p>{{ question.q }}</p>

    <template v-if="!showRewardImage">
      <div v-if="question.type === 'choice'" class="opts">
        <button
          v-for="(o, i) in question.options"
          :key="i"
          class="opt"
          :disabled="status === 'ok'"
          @click="submit(i)"
        >
          {{ o }}
        </button>
      </div>
      <form v-else class="row" @submit.prevent="submit(input)">
        <input
          v-model="input"
          type="text"
          autocomplete="off"
          placeholder="Твой ответ"
          aria-label="Ответ"
          :disabled="status === 'ok'"
        >
        <button class="btn" type="submit" :disabled="status === 'ok'">Ответить</button>
      </form>
    </template>

    <p class="fb" :class="status" role="status" aria-live="polite">
      {{ status === 'ok' ? 'Верно! ✨' : status === 'bad' ? 'Не-а, попробуй ещё 🙈' : '' }}
    </p>

    <!-- Блок с фотографиями (слайдер) -->
    <Teleport to="body">
      <div v-if="showRewardImage" class="box reward-box">
        <div class="slider">
          <button
            v-if="images.length > 1"
            type="button"
            class="btn slider__arrow slider__arrow--prev"
            aria-label="Предыдущее фото"
            @click="prevSlide"
          >
            ←
          </button>

          <img :src="images[currentSlide]" alt="Воспоминание" class="reward-img" />

          <button
            v-if="images.length > 1"
            type="button"
            class="btn slider__arrow slider__arrow--next"
            aria-label="Следующее фото"
            @click="nextSlide"
          >
            →
          </button>
        </div>

        <!-- Счётчик слайдов (показывается только если фото больше одного) -->
        <div v-if="images.length > 1" class="slider__counter">
          {{ currentSlide + 1 }} / {{ images.length }}
        </div>

        <div class="row">
          <button class="btn" @click="emit('solved')">Дальше →</button>
        </div>
      </div>
    </Teleport>

    <template v-if="!['ok', 'skip'].includes(status)">
      <p v-if="showHint" class="hint">💡 {{ question.hint }}</p>
      <div v-if="canSkip" class="row">
        <button class="btn btn--ghost btn--skip" @click="handleSkip">Пропустить вопрос</button>
      </div>
      <button class="btn" @click="store.markUnwatched(zone)">← К видео</button>
    </template>
  </div>
</template>
<style scoped lang="scss">
.reward-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(92vw, 940px);
  z-index: 1000;
  background: var(--bg);
  box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.9);
}

.slider {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.reward-img {
  max-width: 100%;
  max-height: 55vh;
  border-radius: 12px;
  object-fit: cover;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.slider__arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  padding: 0.45rem 0.75rem;
  min-width: auto;
  line-height: 1;
  z-index: 2;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;

  &--prev {
    left: 8px;
  }

  &--next {
    right: 8px;
  }
}

.slider__counter {
  font-size: 0.85rem;
  opacity: 0.75;
}
</style>
