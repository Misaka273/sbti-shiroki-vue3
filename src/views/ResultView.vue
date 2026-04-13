<script setup lang="ts">
import { ref, nextTick } from 'vue';
import html2canvas from 'html2canvas';
import type { ComputeResult } from '../data/types';
import { DIMENSION_META } from '../utils/calculator';
import { DIM_EXPLANATIONS, DIMENSION_MODEL_GROUPS } from '../data/dimensions';
import { TYPE_IMAGES } from '../data/personalities';
import ResultLongImage from '../components/ResultLongImage.vue';

const props = defineProps<{
  result: ComputeResult
  onRestart: () => void
  onHome: () => void
}>()

const activeTab = ref<'desc' | 'analysis' | 'rank' | 'dimensions'>('desc')
const isGenerating = ref(false)

const finalTypeImage = TYPE_IMAGES[props.result.finalType.code] || ''

// 生成长图
async function generateLongImage() {
  isGenerating.value = true
  
  try {
    // 等待 DOM 更新
    await nextTick()
    
    // 获取长图容器元素
    const element = document.querySelector('.long-image-wrapper') as HTMLElement
    if (!element) {
      console.error('长图容器未找到')
      return
    }
    
    // 临时显示容器用于截图
    element.style.position = 'fixed'
    element.style.left = '-9999px'
    element.style.top = '0'
    element.style.zIndex = '-1'
    element.style.display = 'block'
    
    // 使用 html2canvas 生成截图
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
    })
    
    // 隐藏容器
    element.style.display = 'none'
    
    // 下载图片
    const link = document.createElement('a')
    link.download = `SBTI测试结果_${props.result.finalType.code}_${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } catch (error) {
    console.error('生成长图失败:', error)
    alert('生成长图失败，请重试')
  } finally {
    isGenerating.value = false
  }
}
</script>

<template>
  <div class="result-container">
    <div class="result-card" :class="{ 'auto-height': activeTab === 'rank' || activeTab === 'dimensions' }">
      <!-- 头部信息 -->
      <div class="header">
        <div class="kicker">{{ result.modeKicker }}</div>
        <h1 class="title">{{ result.finalType.code }}（{{ result.finalType.cn }}）</h1>
        <div class="badge">{{ result.badge }}</div>
        <p class="subtitle">{{ result.sub }}</p>
      </div>

      <!-- 主体内容 -->
      <div class="body">
        <!-- 左侧：图片 -->
        <div class="left-panel">
          <div class="image-container">
            <img v-if="finalTypeImage" :src="finalTypeImage" :alt="result.finalType.code" />
            <div v-else class="no-image">暂无配图</div>
          </div>
          <p class="intro">{{ result.finalType.intro }}</p>
        </div>

        <!-- 右侧：标签页 -->
        <div class="right-panel">
          <div class="tabs">
            <button
              v-for="tab in [{id: 'desc', label: '解读'}, {id: 'analysis', label: '综合分析'}, {id: 'rank', label: '匹配排行'}, {id: 'dimensions', label: '十五维度'}]"
              :key="tab.id"
              class="tab-btn"
              :class="{ active: activeTab === tab.id }"
              @click="activeTab = tab.id as any"
            >
              {{ tab.label }}
            </button>
          </div>

          <div class="tab-content">
            <!-- 解读 -->
            <div v-if="activeTab === 'desc'" class="content-desc">
              <p>{{ result.finalType.desc }}</p>
            </div>

            <!-- 综合分析 -->
            <div v-if="activeTab === 'analysis'" class="content-analysis">
              <div class="section">
                <h3>十五维档位指纹</h3>
                <div class="fingerprint">
                  <p>指纹串：{{ Object.values(result.levels).join('').match(/.{3}/g)?.join('-') }}</p>
                  <p class="hint">字母含义：L=低、M=中、H=高。每一细维度由两题得分相加：≤3→L，=4→M，≥5→H。</p>
                </div>
              </div>

              <div class="section" v-if="result.secondaryType">
                <h3>隐藏分支下的「常规判决」参考</h3>
                <p>页面主结果为「{{ result.finalType.code }}」。若忽略酒精异常规则，算法本应最接近「{{ result.secondaryType.code }}（{{ result.secondaryType.cn }}）」：相似度 {{ result.secondaryType.similarity }}%，命中 {{ result.secondaryType.exact }}/15 维。</p>
              </div>
            </div>

            <!-- 匹配排行 -->
            <div v-if="activeTab === 'rank'" class="content-rank">
              <p class="rank-hint">25 种标准人格完整排序（全部与程序计算一致）。</p>
              <div class="rank-list">
                <div
                  v-for="(item, idx) in result.ranked.slice(0, 10)"
                  :key="item.code"
                  class="rank-item"
                  :class="{ top: idx === 0 }"
                >
                  <div class="rank-header">
                    <span class="rank-name">#{{ idx + 1 }} {{ item.code }}（{{ item.cn }}）</span>
                    <span class="rank-similarity">{{ item.similarity }}%</span>
                  </div>
                  <div class="rank-meta">
                    命中 {{ item.exact }}/15 维 · 总距离 {{ item.distance }} · 模板 {{ item.pattern }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 十五维度 -->
            <div v-if="activeTab === 'dimensions'" class="content-dimensions">
              <div
                v-for="[groupName, dims] in DIMENSION_MODEL_GROUPS"
                :key="groupName"
                class="dim-group"
              >
                <h4>{{ groupName }}</h4>
                <div
                  v-for="dim in dims"
                  :key="dim"
                  class="dim-item"
                >
                  <div class="dim-header">
                    <span class="dim-name">{{ DIMENSION_META[dim].name }}</span>
                    <span class="dim-level">{{ result.levels[dim] }} / {{ result.rawScores[dim] }}分</span>
                  </div>
                  <div class="dim-model">所属：{{ DIMENSION_META[dim].model }}</div>
                  <div class="dim-desc">{{ DIM_EXPLANATIONS[dim][result.levels[dim]] }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部 -->
      <div class="footer">
        <p class="fun-note">{{ result.funNote }}</p>
        <div class="actions">
          <button class="btn btn-secondary" @click="onHome">返回首页</button>
          <button class="btn btn-info" @click="generateLongImage" :disabled="isGenerating">
            {{ isGenerating ? '生成中...' : '保存长图' }}
          </button>
          <button class="btn btn-primary" @click="onRestart">再测一次</button>
        </div>
        <div class="copyright">
          <span>白木 <a href="https://gl.baimu.live/" target="_blank" rel="noopener">二创</a> </span>
          <span class="divider">🕊️</span>
          <span>思路来源 <a href="https://github.com/ChenAI-TGF/SBTI/tree/master" target="_blank" rel="noopener">查阅</a></span>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 隐藏的长图容器 -->
  <div class="long-image-wrapper" style="display: none;">
    <ResultLongImage :result="result" />
  </div>
</template>

<style lang="scss" scoped>
.result-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 20px 40px;
  z-index: 1;

  @media (max-width: 640px) {
    padding: 60px 12px 20px;
  }
}

.result-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  width: 1000px;
  height: 700px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);

  &.auto-height {
    height: auto;

    .body {
      overflow: visible;
      min-height: auto;
    }

    .tab-content {
      overflow-y: visible;
      min-height: auto;
    }
  }

  @media (max-width: 640px) {
    width: 100%;
    height: auto;
    min-height: 80vh;
    border-radius: 16px;
  }
}

.header {
  padding: 32px 32px 24px;
  border-bottom: 1px solid #dbe8dd;

  @media (max-width: 640px) {
    padding: 20px 16px 16px;
  }
}

.kicker {
  font-size: 13px;
  font-weight: bold;
  color: #4d6a53;
  margin-bottom: 8px;

  @media (max-width: 640px) {
    font-size: 12px;
  }
}

.title {
  font-size: 30px;
  font-weight: bold;
  color: #1e2a22;
  margin-bottom: 12px;

  @media (max-width: 640px) {
    font-size: 24px;
  }
}

.badge {
  display: inline-block;
  background: #edf6ef;
  color: #4d6a53;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 12px;

  @media (max-width: 640px) {
    font-size: 12px;
    padding: 6px 12px;
  }
}

.subtitle {
  font-size: 14px;
  color: #6a786f;
  line-height: 1.5;

  @media (max-width: 640px) {
    font-size: 13px;
  }
}

.body {
  flex: 1;
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
  padding: 24px 32px;
  overflow: hidden;
  min-height: 0;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    padding: 16px;
    gap: 16px;
  }
}

.left-panel {
  overflow-y: auto;
  padding-right: 8px;

  @media (max-width: 640px) {
    order: -1;
    padding-right: 0;
    display: flex;
    align-items: center;
    gap: 16px;

    .image-container {
      flex-shrink: 0;
      width: 100px;
      margin-bottom: 0;
    }

    .intro {
      text-align: left;
      flex: 1;
    }
  }

  .image-container {
    background: #f2f7f3;
    border-radius: 16px;
    overflow: hidden;
    margin-bottom: 16px;

    img {
      width: 100%;
      height: auto;
      display: block;
    }

    .no-image {
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6a786f;

      @media (max-width: 640px) {
        height: 100px;
      }
    }
  }

  .intro {
    font-size: 14px;
    color: #6a786f;
    text-align: center;
  }
}

.right-panel {
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
    border-bottom: 1px solid #dbe8dd;
    padding-bottom: 8px;
    flex-shrink: 0;

    @media (max-width: 640px) {
      gap: 4px;
      margin-bottom: 12px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
  }

  .tab-btn {
    padding: 8px 16px;
    border: none;
    background: transparent;
    color: #6a786f;
    font-size: 14px;
    cursor: pointer;
    border-radius: 8px;
    transition: all 0.2s;
    white-space: nowrap;

    &:hover {
      background: #f2f7f3;
    }

    &.active {
      background: #4d6a53;
      color: white;
    }

    @media (max-width: 640px) {
      padding: 6px 12px;
      font-size: 13px;
    }
  }

  .tab-content {
    flex: 1;
    overflow-y: auto;
    padding-right: 8px;
    min-height: 0;
  }
}

.content-desc {
  font-size: 15px;
  line-height: 1.8;
  color: #304034;
}

.content-analysis {
  .section {
    margin-bottom: 24px;

    h3 {
      font-size: 15px;
      font-weight: bold;
      color: #4d6a53;
      margin-bottom: 12px;
    }

    .fingerprint {
      background: #fbfdfb;
      padding: 16px;
      border-radius: 12px;
      border: 1px solid #dbe8dd;

      p {
        margin-bottom: 8px;
      }

      .hint {
        font-size: 13px;
        color: #6a786f;
      }
    }
  }
}

.content-rank {
  .rank-hint {
    font-size: 13px;
    color: #6a786f;
    margin-bottom: 16px;
  }

  .rank-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .rank-item {
    background: #fbfdfb;
    border: 1px solid #dbe8dd;
    border-radius: 12px;
    padding: 12px;

    &.top {
      background: #edf6ef;
      border-color: #6c8d71;
    }

    .rank-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 4px;
    }

    .rank-name {
      font-weight: bold;
      color: #1e2a22;
    }

    .rank-similarity {
      font-weight: bold;
      color: #4d6a53;
    }

    .rank-meta {
      font-size: 12px;
      color: #6a786f;
    }
  }
}

.content-dimensions {
  .dim-group {
    margin-bottom: 24px;

    h4 {
      font-size: 13px;
      font-weight: bold;
      color: #6c8d71;
      margin-bottom: 12px;
    }
  }

  .dim-item {
    background: white;
    border: 1px solid #dbe8dd;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 8px;

    .dim-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 4px;
    }

    .dim-name {
      font-weight: bold;
      color: #1e2a22;
    }

    .dim-level {
      font-weight: bold;
      color: #4d6a53;
    }

    .dim-model {
      font-size: 11px;
      color: #6a786f;
      margin-bottom: 8px;
    }

    .dim-desc {
      font-size: 13px;
      color: #6a786f;
      line-height: 1.5;
    }
  }
}

.footer {
  padding: 24px 32px 32px;
  border-top: 1px solid #dbe8dd;

  @media (max-width: 640px) {
    padding: 16px;
  }

  .fun-note {
    font-size: 13px;
    color: #6a786f;
    margin-bottom: 16px;
    line-height: 1.5;
  }

  .actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-bottom: 16px;

    @media (max-width: 640px) {
      flex-direction: column;
      gap: 8px;
    }
  }

  .copyright {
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
      color: #dbe8dd;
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
}

.btn {
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;

  @media (max-width: 640px) {
    padding: 10px 16px;
    font-size: 13px;
    width: 100%;
  }
}

.btn-primary {
  background: #4d6a53;
  color: white;

  &:hover {
    background: #3d5642;
  }
}

.btn-secondary {
  background: white;
  color: #4d6a53;
  border: 1px solid #dbe8dd;

  &:hover {
    background: #f2f7f3;
  }
}

.btn-info {
  background: #fff3e0;
  color: #ff3300;
  border: 1px solid #ffcc80;

  &:hover:not(:disabled) {
    background: #ffe0b2;
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
}
</style>
