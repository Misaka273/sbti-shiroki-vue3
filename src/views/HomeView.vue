<script setup lang="ts">
import { StarBackground, MusicVisualizerVue } from '@shiroki'

defineProps<{
  onStart: () => void
}>()
</script>

<template>
  <StarBackground />
  <MusicVisualizerVue />
  
  <div class="home-container">
    <div class="card">
      <div class="badge">娱乐向人格测试 · 结果别太当真</div>
      
      <h1 class="title">
        MBTI已经过时ㅤSBTI来了
      </h1>
      
      
      <button class="start-btn" @click="onStart">
        开始测试
      </button>
      
      <p class="hint">题目顺序将随机打乱，不影响最终结果。</p>
      <div class="copyright">
        <span>白木 <a href="https://gl.baimu.live/" target="_blank" rel="noopener">二创</a> </span>
        <span class="divider">🕊️</span>
        <span>思路来源 <a href="https://github.com/ChenAI-TGF/SBTI/tree/master" target="_blank" rel="noopener">查阅</a></span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.home-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1;
  box-sizing: border-box;
}

.card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 48px;
  text-align: center;
  max-width: 480px;
  width: 90%;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);

  @media (max-width: 640px) {
    padding: 32px 24px;
    width: 95%;
  }
}

.badge {
  display: inline-block;
  background: #edf6ef;
  color: #4d6a53;
  padding: 8px 16px;
  border-radius: 14px;
  font-size: 13px;
  margin-bottom: 24px;

  @media (max-width: 640px) {
    font-size: 12px;
    padding: 6px 12px;
  }
}

.title {
  font-size: 36px;
  font-weight: bold;
  color: #1e2a22;
  margin-bottom: 32px;
  line-height: 1.4;

  @media (max-width: 640px) {
    font-size: 28px;
    margin-bottom: 24px;
  }
}

.start-btn {
  background: #4d6a53;
  color: white;
  border: none;
  padding: 16px 48px;
  font-size: 16px;
  font-weight: bold;
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #3d5642;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(77, 106, 83, 0.3);
  }
  
  &:active {
    transform: translateY(0);
  }

  @media (max-width: 640px) {
    padding: 14px 36px;
    font-size: 15px;
    width: 100%;
  }
}

.hint {
  margin-top: 24px;
  font-size: 13px;
  color: #6a786f;

  @media (max-width: 640px) {
    font-size: 12px;
  }
}

.copyright {
  margin-top: 20px;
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
