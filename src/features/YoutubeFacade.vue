<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  videoId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    default: 'YouTube video player'
  },
  // Опционально: своя обложка с вашего сервера (грузится быстрее всего)
  customPoster: {
    type: String,
    default: ''
  }
})

const isLoaded = ref(false)
const isPreconnected = ref(false)

// Лёгкая обложка в формате WebP (весит в 2-3 раза меньше JPG)
const posterUrl = computed(() => {
  if (props.customPoster) return props.customPoster
  return `https://ytimg.com{props.videoId}/hqdefault.webp`
})

const embedUrl = computed(
  () => `https://www.youtube.com/embed/{props.videoId}`
)

// Прогреваем соединение при наведении курсора, до клика
function warmUpConnections() {
  if (isPreconnected.value || typeof document === 'undefined') return
  isPreconnected.value = true

  const domains = [
    'https://youtube-nocookie.com',
    'https://google.com',
    'https://doubleclick.net',
    'https://doubleclick.net'
  ]

  domains.forEach((href) => {
    const link = document.createElement('link')
    link.rel = 'preconnect'
    link.href = href
    document.head.appendChild(link)
  })
}
</script>

<template>
  <div
    class="yt-facade"
    @mouseenter="warmUpConnections"
    @touchstart.passive="warmUpConnections"
    @click="isLoaded = true"
  >
    <template v-if="!isLoaded">
      <img
        :src="posterUrl"
        :alt="title"
        loading="lazy"
        decoding="async"
        class="yt-facade__poster"
      />
      <button type="button" class="yt-facade__play" :aria-label="`Смотреть: ${title}`">
        <svg viewBox="0 0 68 48" width="68" height="48">
          <path
            d="M66.52,7.74c-0.78-2.93-2.49-5.41-5.42-6.19C55.79,.13,34,0,34,0S12.21,.13,6.9,1.55 C3.97,2.33,2.27,4.81,1.48,7.74C0.06,13.05,0,24,0,24s0.06,10.95,1.48,16.26c0.78,2.93,2.49,5.41,5.42,6.19 C12.21,47.87,34,48,34,48s21.79-0.13,27.1-1.55c2.93-0.78,4.64-3.26,5.42-6.19C67.94,34.95,68,24,68,24S67.94,13.05,66.52,7.74z"
            fill="#f00"
          />
          <path d="M 45,24 27,14 27,34" fill="#fff" />
        </svg>
      </button>
    </template>

    <iframe
    width="560" height="315"
      v-else
      :src="embedUrl"
      :title="title"
      frameborder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
      class="yt-facade__iframe"
    ></iframe>
  </div>
</template>

<style scoped>
.yt-facade {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background-color: #000;
  cursor: pointer;
  overflow: hidden;
  border-radius: 12px;
}

.yt-facade__poster,
.yt-facade__iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.yt-facade__play {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: transform 0.2s ease;
}

.yt-facade:hover .yt-facade__play {
  transform: translate(-50%, -50%) scale(1.1);
}
</style>
