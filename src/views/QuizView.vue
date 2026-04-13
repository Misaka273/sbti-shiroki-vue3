<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import type { Question } from '../data/types';

const props = defineProps<{
  question: Question | null
  currentIndex: number
  total: number
  answered: number
  currentAnswer: number | undefined
  onAnswer: (value: number | undefined) => void
  onNext: () => void
  onPrev: () => void
  onHome: () => void
}>()

const progressPercent = computed(() => {
  return props.total > 0 ? (props.answered / props.total) * 100 : 0
})

const optionCodes = ['A', 'B', 'C', 'D', 'E']

const metaText = computed(() => {
  if (!props.question) return ''
  if ('special' in props.question) return '补充题'
  return '维度已隐藏'
})

// 键盘事件处理
function handleKeydown(event: KeyboardEvent) {
  const key = event.key.toLowerCase()
  
  // A-E 选择/切换选择对应选项
  if (key >= 'a' && key <= 'e') {
    const index = key.charCodeAt(0) - 'a'.charCodeAt(0)
    const options = props.question?.options
    if (options && index < options.length) {
      const selectedValue = options[index].value
      // 如果当前已选中该选项，则取消选择；否则选择该选项
      if (props.currentAnswer === selectedValue) {
        props.onAnswer(undefined)
      } else {
        props.onAnswer(selectedValue)
      }
    }
  }
  
  // Enter 下一题
  if (key === 'enter' && props.currentAnswer !== undefined) {
    props.onNext()
  }
  
  // 左箭头 上一题
  if (key === 'arrowleft') {
    props.onPrev()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="quiz-container">
    <div class="quiz-card">
      <!-- 进度条 -->
      <div class="progress-section">
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" :style="{ width: `${Math.max(progressPercent, 2)}%` }"></div>
        </div>
        <div class="progress-text">
          {{ currentIndex + 1 }} / {{ total }} · 已答 {{ answered }}/{{ total }}
        </div>
      </div>

      <!-- 题目内容 -->
      <div class="question-section" v-if="question">
        <div class="meta">{{ metaText }}</div>
        <h2 class="question-text">{{ question.text }}</h2>

        <!-- 选项 -->
        <div class="options">
          <label
            v-for="(opt, idx) in question.options"
            :key="opt.value"
            class="option-row"
            :class="{ selected: currentAnswer === opt.value }"
          >
            <input
              type="radio"
              :name="question.id"
              :value="opt.value"
              :checked="currentAnswer === opt.value"
              @change="onAnswer(opt.value)"
            />
            <span class="option-code">{{ optionCodes[idx] || String.fromCharCode(65 + idx) }}.</span>
            <span class="option-label">{{ opt.label }}</span>
          </label>
        </div>
      </div>

      <!-- 导航按钮 -->
      <div class="nav-section">
        <div class="nav-left">
          <button class="btn btn-secondary" @click="onPrev" :disabled="currentIndex <= 0">
            上一题
          </button>
          <button class="btn btn-ghost" @click="onHome">
            返回首页
          </button>
        </div>
        
        <div class="nav-hint">
          快捷键：A-E 选择/取消 · Enter 下一题 · ← 上一题
        </div>
        
        <button
          class="btn btn-primary"
          @click="onNext"
          :disabled="currentAnswer === undefined"
        >
          {{ currentIndex >= total - 1 ? '查看结果' : '下一题' }}
        </button>
      </div>
      <div class="copyright">
        <span>白木 <a href="https://gl.baimu.live/" target="_blank" rel="noopener">二创</a> </span>
        <span class="divider">🕊️</span>
        <span>思路来源 <a href="https://github.com/ChenAI-TGF/SBTI/tree/master" target="_blank" rel="noopener">查阅</a></span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.quiz-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1;
  box-sizing: border-box;

  @media (max-width: 640px) {
    padding: 12px;
  }
}

.quiz-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 32px;
  width: 800px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);

  @media (max-width: 640px) {
    width: 100%;
    padding: 20px 16px;
    border-radius: 16px;
  }
}

.progress-section {
  margin-bottom: 24px;
}

.progress-bar-bg {
  height: 10px;
  background: #edf3ee;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-bar-fill {
  height: 100%;
  background: #6c8d71;
  border-radius: 8px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 13px;
  color: #6a786f;
}

.question-section {
  flex: 1;
  margin-bottom: 24px;
  padding-right: 8px;
}

.meta {
  font-size: 12px;
  color: #6a786f;
  margin-bottom: 12px;
}

.question-text {
  font-size: 18px;
  color: #1e2a22;
  line-height: 1.6;
  margin-bottom: 24px;
  font-weight: 500;

  @media (max-width: 640px) {
    font-size: 16px;
    margin-bottom: 16px;
  }
}

.options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-row {
  display: flex;
  align-items: center;
  padding: 16px;
  background: #fbfdfb;
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;

  &:hover {
    background: #f2f7f3;
  }

  &.selected {
    border-color: #4d6a53;
    background: #edf6ef;
  }

  input {
    display: none;
  }

  @media (max-width: 640px) {
    padding: 12px;
  }
}

.option-code {
  font-weight: bold;
  color: #4d6a53;
  margin-right: 12px;
  min-width: 24px;
}

.option-label {
  color: #1e2a22;
  font-size: 15px;

  @media (max-width: 640px) {
    font-size: 14px;
  }
}

.nav-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 24px;
  border-top: 1px solid #dbe8dd;

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 12px;
    padding-top: 16px;
  }
}

.nav-left {
  display: flex;
  gap: 12px;

  @media (max-width: 640px) {
    width: 100%;
    justify-content: space-between;
  }
}

.nav-hint {
  font-size: 12px;
  color: #6a786f;

  @media (max-width: 640px) {
    font-size: 11px;
    order: -1;
  }
}

.btn {
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: 640px) {
    padding: 10px 16px;
    font-size: 13px;
  }
}

.btn-primary {
  background: #4d6a53;
  color: white;

  &:hover:not(:disabled) {
    background: #3d5642;
  }
}

.btn-secondary {
  background: #e6f7f7;
  color: #2a6b6b;
  border: 1px solid #b8e0e0;

  &:hover:not(:disabled) {
    background: #c9eded;
  }
}

.btn-ghost {
  background: #ffeaea;
  color: #c45c5c;

  &:hover {
    background: #ffd4d4;
  }
}

.copyright {
  margin-top: 16px;
  font-size: 12px;
  color: #9ab39f;
  text-align: center;
  line-height: 1.6;

  a {
    color: #6c8d71;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  .divider {
    margin: 0 8px;
  }

  @media (max-width: 640px) {
    font-size: 11px;

    .divider {
      display: block;
      margin: 4px 0;
      visibility: hidden;
    }

    span {
      display: block;
    }
  }
}
</style>
