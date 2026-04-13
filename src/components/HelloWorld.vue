<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ msg: string }>()

const count = ref(0)
</script>

<template>
  <h1>{{ msg }}</h1>

  <div class="card">
    <button type="button" @click="count++">计数: {{ count }}</button>
    <p>
      编辑
      <code>components/HelloWorld.vue</code> 来测试热更新 (HMR)
    </p>
  </div>

  <p>
    查看
    <a href="https://vuejs.org/guide/quick-start.html#local" target="_blank"
      >create-vue</a
    >，官方 Vue + Vite 启动模板
  </p>
  <p>
    了解更多关于 Vue 的 IDE 支持，请查看
    <a
      href="https://vuejs.org/guide/scaling-up/tooling.html#ide-support"
      target="_blank"
      >Vue 文档工具指南</a
    >。
  </p>
  <p class="read-the-docs">点击 Vite 和 Vue 标志了解更多</p>
</template>

<style lang="scss" scoped>
.read-the-docs {
  color: #888;
}
</style>
