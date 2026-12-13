<template>
  <div class="login-page">
    <el-card class="login-card" shadow="always">
      <div class="title">
        <h2>非遗文化数字化展示</h2>
        <p>管理端 · PC 后台</p>
      </div>

      <el-form :model="form" :rules="rules" ref="formRef" label-width="0">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="请输入账号" size="large" clearable>
            <template #prefix><el-icon><User /></el-icon></template>
          </el-input>
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            show-password
            @keyup.enter="handleLogin"
          >
            <template #prefix><el-icon><Lock /></el-icon></template>
          </el-input>
        </el-form-item>

        <el-button type="primary" size="large" class="submit" :loading="loading" @click="handleLogin">
          登 录
        </el-button>
      </el-form>

      <el-alert
        title="演示账号：admin / 123456"
        type="info"
        :closable="false"
        show-icon
        style="margin-top: 18px"
      />
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { login, TOKEN } from '../api'

const router = useRouter()
const formRef = ref()
const loading = ref(false)

const form = reactive({ username: 'admin', password: '123456' })
const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    const res = await login({ ...form })
    loading.value = false

    if (res.code !== 200) {
      ElMessage.error(res.msg || '登录失败')
      return
    }

    TOKEN.set(res.data.token)
    localStorage.setItem('feiwu_admin', JSON.stringify(res.data.adminInfo))
    ElMessage.success('登录成功')
    router.push('/feiwu')
  })
}
</script>

<style scoped>
.login-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1f3b57 0%, #2c5f77 55%, #4a7c74 100%);
}

.login-card {
  width: 380px;
  border-radius: 12px;
}

.title {
  text-align: center;
  margin-bottom: 24px;
}

.title h2 {
  margin: 0;
  color: #1f3b57;
  letter-spacing: 1px;
}

.title p {
  margin: 6px 0 0;
  color: #909399;
  font-size: 13px;
}

.submit {
  width: 100%;
}
</style>
