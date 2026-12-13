<template>
  <div class="page-card">
    <div class="toolbar">
      <span class="title">非遗分类管理</span>
      <div style="flex: 1"></div>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增分类</el-button>
    </div>

    <el-table :data="list" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="分类名称" min-width="180" />
      <el-table-column prop="sort" label="排序权重" width="120" />
      <el-table-column label="操作" width="150">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="editRow ? '编辑分类' : '新增分类'" width="420px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" placeholder="如：传统技艺" maxlength="30" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="9999" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { addCategory, deleteCategory, getCategoryList, updateCategory } from '../api'

const loading = ref(false)
const saving = ref(false)
const list = ref([])
const dialogVisible = ref(false)
const editRow = ref(null)
const formRef = ref()

const form = reactive({ name: '', sort: 0 })
const rules = { name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }] }

async function loadList() {
  loading.value = true
  const res = await getCategoryList()
  loading.value = false
  if (res.code !== 200) {
    ElMessage.error(res.msg || '加载失败')
    return
  }
  list.value = res.data.list
}

function handleAdd() {
  editRow.value = null
  form.name = ''
  form.sort = 0
  dialogVisible.value = true
}

function handleEdit(row) {
  editRow.value = row
  form.name = row.name
  form.sort = row.sort
  dialogVisible.value = true
}

async function submit() {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const res = editRow.value
      ? await updateCategory(editRow.value.id, { ...form })
      : await addCategory({ ...form })
    saving.value = false

    if (res.code !== 200) {
      ElMessage.error(res.msg || '保存失败')
      return
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadList()
  })
}

async function handleDelete(row) {
  await ElMessageBox.confirm(
    `确定删除分类「${row.name}」吗？该分类下有非遗项目时会被拒绝删除。`,
    '删除确认',
    { type: 'warning' }
  )
  const res = await deleteCategory(row.id)
  if (res.code !== 200) {
    ElMessage.error(res.msg || '删除失败')
    return
  }
  ElMessage.success('删除成功')
  loadList()
}

onMounted(loadList)
</script>

<style scoped>
.title {
  font-weight: 600;
  color: #1f3b57;
}
</style>
