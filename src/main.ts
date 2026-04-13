import { createApp } from 'vue'
import './style.scss'
import App from './App.vue'
import { SHIROKI_ID } from '@shiroki/index'
import { useGuangbiaoTX } from '@shiroki'

createApp(App).mount('#app')
useGuangbiaoTX()
console.log('alias', SHIROKI_ID)
