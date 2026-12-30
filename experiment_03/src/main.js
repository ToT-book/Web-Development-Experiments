import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'

// 创建应用并全局注册 Element Plus 组件库
const app = createApp(App)
app.use(ElementPlus)
app.mount('#app')