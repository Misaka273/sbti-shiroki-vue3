<script setup lang="ts">
import type { ComputeResult } from '../data/types';
import { DIMENSION_META } from '../utils/calculator';
import { DIM_EXPLANATIONS, DIMENSION_MODEL_GROUPS } from '../data/dimensions';
import { TYPE_IMAGES } from '../data/personalities';

const props = defineProps<{
  result: ComputeResult
}>()

const finalTypeImage = TYPE_IMAGES[props.result.finalType.code] || ''
</script>

<template>
  <div class="long-image-container">
    <!-- 头部信息 -->
    <div class="header-section">
      <div class="kicker">{{ result.modeKicker }}</div>
      <h1 class="title">{{ result.finalType.code }}（{{ result.finalType.cn }}）</h1>
      <div class="badge">{{ result.badge }}</div>
      <p class="subtitle">{{ result.sub }}</p>
    </div>

    <!-- 图片和简介 -->
    <div class="image-section">
      <div class="image-container">
        <img v-if="finalTypeImage" :src="finalTypeImage" :alt="result.finalType.code" />
        <div v-else class="no-image">暂无配图</div>
      </div>
      <p class="intro">{{ result.finalType.intro }}</p>
    </div>

    <!-- 解读 -->
    <div class="content-section">
      <h2 class="section-title">解读</h2>
      <p class="desc">{{ result.finalType.desc }}</p>
    </div>

    <!-- 综合分析 -->
    <div class="content-section">
      <h2 class="section-title">综合分析</h2>
      <div class="fingerprint">
        <h3>十五维档位指纹</h3>
        <p>指纹串：{{ Object.values(result.levels).join('').match(/.{3}/g)?.join('-') }}</p>
        <p class="hint">字母含义：L=低、M=中、H=高。每一细维度由两题得分相加：≤3→L，=4→M，≥5→H。</p>
      </div>
      <div v-if="result.secondaryType" class="secondary-type">
        <h3>隐藏分支下的「常规判决」参考</h3>
        <p>页面主结果为「{{ result.finalType.code }}」。若忽略酒精异常规则，算法本应最接近「{{ result.secondaryType.code }}（{{ result.secondaryType.cn }}）」：相似度 {{ result.secondaryType.similarity }}%，命中 {{ result.secondaryType.exact }}/15 维。</p>
      </div>
    </div>

    <!-- 匹配排行 -->
    <div class="content-section">
      <h2 class="section-title">匹配排行</h2>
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
    <div class="content-section">
      <h2 class="section-title">十五维度</h2>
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

    <!-- 底部 -->
    <div class="footer-section">
      <p class="fun-note">{{ result.funNote }}</p>
      <p class="watermark">SBTI 人格测试 · sbti.baimu.live</p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.long-image-container {
  width: 800px;
  background: white;
  padding: 40px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.header-section {
  text-align: center;
  padding-bottom: 32px;
  border-bottom: 2px solid #dbe8dd;
  margin-bottom: 32px;
}

.kicker {
  font-size: 14px;
  font-weight: bold;
  color: #4d6a53;
  margin-bottom: 12px;
}

.title {
  font-size: 36px;
  font-weight: bold;
  color: #1e2a22;
  margin-bottom: 16px;
}

.badge {
  display: inline-block;
  background: #edf6ef;
  color: #4d6a53;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 16px;
}

.subtitle {
  font-size: 16px;
  color: #6a786f;
  line-height: 1.6;
}

.image-section {
  text-align: center;
  margin-bottom: 32px;
  padding-bottom: 32px;
  border-bottom: 2px solid #dbe8dd;
}

.image-container {
  background: #f2f7f3;
  border-radius: 20px;
  overflow: hidden;
  margin-bottom: 20px;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;

  img {
    width: 100%;
    height: auto;
    display: block;
  }

  .no-image {
    height: 250px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #6a786f;
    font-size: 16px;
  }
}

.intro {
  font-size: 16px;
  color: #6a786f;
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
}

.content-section {
  margin-bottom: 32px;
  padding-bottom: 32px;
  border-bottom: 2px solid #dbe8dd;

  &:last-of-type {
    border-bottom: none;
  }
}

.section-title {
  font-size: 24px;
  font-weight: bold;
  color: #4d6a53;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #4d6a53;
}

.desc {
  font-size: 16px;
  line-height: 1.8;
  color: #304034;
}

.fingerprint {
  background: #fbfdfb;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #dbe8dd;
  margin-bottom: 20px;

  h3 {
    font-size: 16px;
    font-weight: bold;
    color: #4d6a53;
    margin-bottom: 12px;
  }

  p {
    margin-bottom: 8px;
    font-size: 15px;
  }

  .hint {
    font-size: 13px;
    color: #6a786f;
  }
}

.secondary-type {
  h3 {
    font-size: 16px;
    font-weight: bold;
    color: #4d6a53;
    margin-bottom: 12px;
  }

  p {
    font-size: 15px;
    line-height: 1.6;
    color: #304034;
  }
}

.rank-hint {
  font-size: 14px;
  color: #6a786f;
  margin-bottom: 16px;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rank-item {
  background: #fbfdfb;
  border: 1px solid #dbe8dd;
  border-radius: 12px;
  padding: 16px;

  &.top {
    background: #edf6ef;
    border-color: #6c8d71;
    border-width: 2px;
  }

  .rank-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .rank-name {
    font-weight: bold;
    color: #1e2a22;
    font-size: 16px;
  }

  .rank-similarity {
    font-weight: bold;
    color: #4d6a53;
    font-size: 16px;
  }

  .rank-meta {
    font-size: 13px;
    color: #6a786f;
  }
}

.dim-group {
  margin-bottom: 24px;

  h4 {
    font-size: 14px;
    font-weight: bold;
    color: #6c8d71;
    margin-bottom: 16px;
    padding: 8px 12px;
    background: #f2f7f3;
    border-radius: 8px;
  }
}

.dim-item {
  background: white;
  border: 1px solid #dbe8dd;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;

  .dim-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .dim-name {
    font-weight: bold;
    color: #1e2a22;
    font-size: 15px;
  }

  .dim-level {
    font-weight: bold;
    color: #4d6a53;
    font-size: 15px;
  }

  .dim-model {
    font-size: 12px;
    color: #6a786f;
    margin-bottom: 8px;
  }

  .dim-desc {
    font-size: 14px;
    color: #6a786f;
    line-height: 1.5;
  }
}

.footer-section {
  text-align: center;
  padding-top: 24px;
  border-top: 2px solid #dbe8dd;
}

.fun-note {
  font-size: 14px;
  color: #6a786f;
  line-height: 1.6;
  margin-bottom: 16px;
}

.watermark {
  font-size: 12px;
  color: #9ab39f;
}
</style>
