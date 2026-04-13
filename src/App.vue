<script setup lang="ts">
import { StarBackground, MusicVisualizerVue } from '@shiroki'
import { useQuiz } from './composables/useQuiz'
import HomeView from './views/HomeView.vue'
import QuizView from './views/QuizView.vue'
import ResultView from './views/ResultView.vue'

const quiz = useQuiz()
</script>

<template>
  <!-- 背景效果（全局） -->
  <div class="background-layer">
    <StarBackground />
    <MusicVisualizerVue />
  </div>
  
  <!-- 页面内容 -->
  <main class="main-content">
    <HomeView
      v-if="quiz.state.value === 'intro'"
      :on-start="quiz.startQuiz"
    />
    
    <QuizView
      v-else-if="quiz.state.value === 'quiz'"
      :question="quiz.currentQuestion.value"
      :current-index="quiz.currentIndex.value"
      :total="quiz.progress.value.total"
      :answered="quiz.progress.value.answered"
      :current-answer="quiz.currentAnswer.value"
      :on-answer="quiz.setAnswer"
      :on-next="quiz.nextQuestion"
      :on-prev="quiz.prevQuestion"
      :on-home="quiz.goHome"
    />
    
    <ResultView
      v-else-if="quiz.state.value === 'result' && quiz.result.value"
      :result="quiz.result.value"
      :on-restart="quiz.restartQuiz"
      :on-home="quiz.goHome"
    />
  </main>
</template>

<style lang="scss">
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #f2f7f3;
  min-height: 100vh;
}

.background-layer {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  pointer-events: none;
}

.main-content {
  position: relative;
  z-index: 1;
  min-height: 100vh;
}
</style>
