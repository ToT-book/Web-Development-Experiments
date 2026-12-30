<script setup>
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import { withMock } from '../mock.js'

const emit = defineEmits(['login-success'])

// 登录/注册接口无需携带 token，使用独立实例
const api = axios.create({ baseURL: '/', timeout: 10000 })

// 后端未启动时由 Mock 接管
withMock(api)

// 统一解包后端 Result{code,message,data}
const unwrap = (resp) => {
  const body = resp.data
  if (body && typeof body === 'object' && 'code' in body) {
    if (body.code === 200) return body.data
    throw new Error(body.message || '请求失败')
  }
  return body
}

const mode = ref('login') // login | register
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  nickname: '',
})

const switchMode = (m) => {
  mode.value = m
  form.password = ''
  form.confirmPassword = ''
}

const validate = () => {
  if (!form.username.trim()) {
    ElMessage.warning('请输入用户名')
    return false
  }
  if (!form.password) {
    ElMessage.warning('请输入密码')
    return false
  }
  if (mode.value === 'register') {
    if (form.password.length < 6) {
      ElMessage.warning('密码长度不能少于 6 位')
      return false
    }
    if (form.password !== form.confirmPassword) {
      ElMessage.warning('两次输入的密码不一致')
      return false
    }
  }
  return true
}

const handleSubmit = async () => {
  if (!validate()) return
  loading.value = true
  try {
    if (mode.value === 'login') {
      const data = await api
        .post('/api/auth/login', { username: form.username.trim(), password: form.password })
        .then(unwrap)
      ElMessage.success('登录成功')
      emit('login-success', data)
    } else {
      await api
        .post('/api/auth/register', {
          username: form.username.trim(),
          password: form.password,
          nickname: form.nickname.trim(),
        })
        .then(unwrap)
      ElMessage.success('注册成功，请登录')
      switchMode('login')
    }
  } catch (e) {
    ElMessage.error(e.message || '操作失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-title">商场店铺管理系统</div>

      <div class="login-tabs">
        <span :class="{ active: mode === 'login' }" @click="switchMode('login')">登录</span>
        <span :class="{ active: mode === 'register' }" @click="switchMode('register')">注册</span>
      </div>

      <el-form label-position="top" @submit.prevent>
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" clearable />
        </el-form-item>

        <el-form-item v-if="mode === 'register'" label="昵称">
          <el-input v-model="form.nickname" placeholder="请输入昵称（选填）" clearable />
        </el-form-item>

        <el-form-item label="密码">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="请输入密码"
            @keyup.enter="handleSubmit"
          />
        </el-form-item>

        <el-form-item v-if="mode === 'register'" label="确认密码">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            show-password
            placeholder="请再次输入密码"
            @keyup.enter="handleSubmit"
          />
        </el-form-item>

        <el-button type="primary" class="login-btn" :loading="loading" @click="handleSubmit">
          {{ mode === 'login' ? '登 录' : '注 册' }}
        </el-button>
      </el-form>

      <div class="login-tip">默认账号：admin / 123456</div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1f2d3d 0%, #409eff 100%);
}

.login-card {
  width: 400px;
  padding: 36px 40px 28px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25);
}

.login-title {
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  color: #303133;
  letter-spacing: 1px;
  margin-bottom: 24px;
}

.login-tabs {
  display: flex;
  justify-content: center;
  gap: 32px;
  margin-bottom: 24px;
  border-bottom: 1px solid #ebeef5;
}

.login-tabs span {
  padding: 8px 4px 10px;
  font-size: 15px;
  color: #909399;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 0.2s;
}

.login-tabs span.active {
  color: #409eff;
  font-weight: 600;
  border-bottom-color: #409eff;
}

.login-btn {
  width: 100%;
  height: 40px;
  font-size: 15px;
  margin-top: 6px;
}

.login-tip {
  margin-top: 16px;
  text-align: center;
  font-size: 12px;
  color: #909399;
}
</style>
