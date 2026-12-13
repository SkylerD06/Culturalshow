<template>
  <div class="page-card">
    <div class="toolbar">
      <el-input
        v-model="query.name"
        placeholder="按名称搜索"
        clearable
        style="width: 220px"
        @keyup.enter="handleSearch"
        @clear="handleSearch"
      />
      <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 160px" @change="handleSearch">
        <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
      <div style="flex: 1"></div>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增非遗</el-button>
    </div>

    <el-table :data="list" v-loading="loading" border stripe>
      <el-table-column label="封面" width="100">
        <template #default="{ row }">
          <el-image
            v-if="row.images.length"
            :src="row.images[0].image_url"
            :preview-src-list="row.images.map((i) => i.image_url)"
            fit="cover"
            style="width: 60px; height: 60px; border-radius: 6px"
            preview-teleported
          />
          <span v-else class="empty">暂无</span>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="项目名称" min-width="160" show-overflow-tooltip />
      <el-table-column prop="categoryName" label="分类" width="110" />
      <el-table-column prop="region" label="地区" width="120" />
      <el-table-column prop="inheritor" label="传承人" width="110" />
      <el-table-column prop="brief_intro" label="简介" min-width="200" show-overflow-tooltip />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-if="!loading && !list.length" description="暂无非遗数据，请点击右上角新增" />

    <el-pagination
      v-model:current-page="query.page"
      v-model:page-size="query.pageSize"
      :total="total"
      :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next"
      style="margin-top: 16px; justify-content: flex-end"
      @size-change="loadList"
      @current-change="loadList"
    />

    <FeiwuDialog
      v-model:visible="dialogVisible"
      :edit-data="currentRow"
      :categories="categories"
      @success="loadList"
    />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { deleteFeiwu, getCategoryList, getFeiwuList } from '../api'
import FeiwuDialog from './FeiwuDialog.vue'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const categories = ref([])

const query = reactive({ page: 1, pageSize: 10, name: '', categoryId: null })

const dialogVisible = ref(false)
const currentRow = ref(null)

async function loadCategories() {
  const res = await getCategoryList()
  if (res.code === 200) categories.value = res.data.list
}

async function loadList() {
  loading.value = true
  const res = await getFeiwuList({
    page: query.page,
    pageSize: query.pageSize,
    name: query.name,
    categoryId: query.categoryId
  })
  loading.value = false

  if (res.code !== 200) {
    ElMessage.error(res.msg || '加载失败')
    return
  }
  list.value = res.data.list
  total.value = res.data.total
}

function handleSearch() {
  query.page = 1
  loadList()
}

function handleReset() {
  query.name = ''
  query.categoryId = null
  query.page = 1
  loadList()
}

function handleAdd() {
  currentRow.value = null
  dialogVisible.value = true
}

function handleEdit(row) {
  currentRow.value = row
  dialogVisible.value = true
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除「${row.name}」吗？删除后不可恢复。`, '删除确认', {
    type: 'warning'
  })
  const res = await deleteFeiwu(row.id)
  if (res.code !== 200) {
    ElMessage.error(res.msg || '删除失败')
    return
  }
  ElMessage.success('删除成功')
  // 删除当前页最后一条时回退一页
  if (list.value.length === 1 && query.page > 1) query.page -= 1
  loadList()
}

onMounted(async () => {
  await loadCategories()
  await loadList()
})
</script>

<style scoped>
.empty {
  font-size: 12px;
  color: #c0c4cc;
}
</style>
