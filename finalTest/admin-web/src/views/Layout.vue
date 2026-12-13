<template>
  <el-container class="layout">
    <el-aside width="210px" class="aside">
      <div class="logo">非遗数字化展示</div>
      <el-menu :default-active="activeMenu" router class="menu">
        <el-menu-item index="/feiwu">
          <el-icon><Document /></el-icon>
          <span>非遗信息管理</span>
        </el-menu-item>
        <el-menu-item index="/category">
          <el-icon><Menu /></el-icon>
          <span>分类管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <span class="welcome">欢迎，{{ admin.nickname || admin.username }}</span>
        <el-button link type="primary" @click="handleLogout">退出登录</el-button>
      </el-header>

      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Menu } from '@element-plus/icons-vue'
import { logout, TOKEN } from '../api'

const route = useRoute()
const router = useRouter()
const admin = JSON.parse(localStorage.getItem('feiwu_admin') || '{}')
const activeMenu = computed(() => route.path)

async function handleLogout() {
  await ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' })
  await logout()
  TOKEN.clear()
  localStorage.removeItem('feiwu_admin')
  ElMessage.success('已退出登录')
  router.push('/login')
}
</script>

<style scoped>
.layout {
  height: 100vh;
}

.aside {
  background: #1f3b57;
}

.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  color: #fff;
  font-size: 15px;
  letter-spacing: 2px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.menu {
  border-right: none;
  background: transparent;
}

.menu .el-menu-item {
  color: #d7e2ea;
}

.menu .el-menu-item.is-active {
  color: #fff;
  background: #2c5f77;
}

.header {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #ebeef5;
}

.welcome {
  color: #606266;
  font-size: 14px;
}
</style>
