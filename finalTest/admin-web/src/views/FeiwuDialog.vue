<template>
  <el-dialog
    :model-value="visible"
    :title="isEdit ? '编辑非遗项目' : '新增非遗项目'"
    width="760px"
    :close-on-click-modal="false"
    @update:model-value="close"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="项目名称" prop="name">
            <el-input v-model="form.name" placeholder="如：潍坊风筝制作技艺" maxlength="120" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属分类" prop="categoryId">
            <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%">
              <el-option
                v-for="c in categories"
                :key="c.id"
                :label="c.name"
                :value="c.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="所属地区">
            <el-input v-model="form.region" placeholder="如：山东潍坊" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="传承人">
            <el-input v-model="form.inheritor" placeholder="选填" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="排序权重">
        <el-input-number v-model="form.sort" :min="0" :max="9999" />
        <span class="tip">数字越大越靠前</span>
      </el-form-item>

      <el-form-item label="简短简介" prop="brief_intro">
        <el-input
          v-model="form.brief_intro"
          type="textarea"
          :rows="2"
          maxlength="300"
          show-word-limit
          placeholder="移动端列表页展示，建议 60 字以内"
        />
      </el-form-item>

      <el-form-item label="详细介绍">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="6"
          placeholder="移动端详情页展示的历史渊源、工艺特点等"
        />
      </el-form-item>

      <el-form-item label="项目图片">
        <el-upload
          v-model:file-list="fileList"
          list-type="picture-card"
          accept=".jpg,.jpeg,.png,.webp,.gif"
          :http-request="handleUpload"
          :on-success="handleUploadSuccess"
          :on-remove="() => {}"
        >
          <el-icon><Plus /></el-icon>
        </el-upload>
        <div class="tip">第一张图片作为移动端列表封面，单张不超过 5MB</div>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { addFeiwu, updateFeiwu, uploadImage } from '../api'

const props = defineProps({
  visible: Boolean,
  editData: Object,
  categories: Array
})
const emit = defineEmits(['update:visible', 'success'])

const formRef = ref()
const saving = ref(false)
const fileList = ref([])

const isEdit = ref(false)

const form = reactive({
  name: '',
  categoryId: null,
  region: '',
  inheritor: '',
  brief_intro: '',
  content: '',
  sort: 0
})

const rules = {
  name: [{ required: true, message: '请输入非遗项目名称', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

// 每次打开弹窗时用编辑数据回填或重置
watch(
  () => props.visible,
  (val) => {
    if (!val) return
    isEdit.value = !!props.editData
    const data = props.editData || {}
    form.name = data.name || ''
    form.categoryId = data.category_id ?? null
    form.region = data.region || ''
    form.inheritor = data.inheritor || ''
    form.brief_intro = data.brief_intro || ''
    form.content = data.content || ''
    form.sort = data.sort ?? 0
    fileList.value = (data.images || []).map((img) => ({
      name: img.image_url.split('/').pop(),
      url: img.image_url
    }))
    formRef.value && formRef.value.clearValidate()
  }
)

function close() {
  emit('update:visible', false)
}

async function handleUpload(options) {
  const res = await uploadImage(options.file)
  if (res.code !== 200) {
    ElMessage.error(res.msg || '上传失败')
    options.onError(new Error(res.msg))
    return
  }
  options.onSuccess({ url: res.data.url })
}

function handleUploadSuccess(response, file) {
  file.url = response.url
}

async function submit() {
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    saving.value = true

    const payload = {
      name: form.name,
      categoryId: form.categoryId,
      region: form.region,
      inheritor: form.inheritor,
      brief_intro: form.brief_intro,
      content: form.content,
      sort: form.sort,
      images: fileList.value
        .filter((f) => f.url)
        .map((f, index) => ({ image_url: f.url, sort: index + 1 }))
    }

    const res = isEdit.value
      ? await updateFeiwu(props.editData.id, payload)
      : await addFeiwu(payload)

    saving.value = false

    if (res.code !== 200) {
      ElMessage.error(res.msg || '保存失败')
      return
    }
    ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
    emit('success')
    close()
  })
}
</script>

<style scoped>
.tip {
  font-size: 12px;
  color: #909399;
  margin-left: 8px;
}
</style>
