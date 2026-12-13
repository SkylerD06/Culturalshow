const express = require('express')
const router = express.Router()
const { readDB, writeDB } = require('../utils/db')
const auth = require('../middleware/auth')
const { MAX_PAGE_SIZE } = require('../config')

// 统一分页参数处理，并限制 pageSize 上限
function getPageParams(query) {
  const page = Math.max(Number(query.page) || 1, 1)
  let pageSize = Number(query.pageSize) || 10
  pageSize = Math.min(Math.max(pageSize, 1), MAX_PAGE_SIZE)
  return { page, pageSize }
}

// 取某条非遗的第一张图，作为列表封面
function getFirstImage(db, feiwuId) {
  const img = db.feiwu_image
    .filter((i) => i.feiwu_id === feiwuId)
    .sort((a, b) => a.sort - b.sort)[0]
  return img ? img.image_url : ''
}

// 组装图片列表
function getImageList(db, feiwuId) {
  return db.feiwu_image
    .filter((i) => i.feiwu_id === feiwuId)
    .sort((a, b) => a.sort - b.sort)
    .map((i) => ({ id: i.id, image_url: i.image_url, sort: i.sort }))
}

// 校验新增/编辑的入参
function validateBody(body) {
  const name = String(body.name || '').trim()
  if (!name) return { error: '非遗名称不能为空' }
  if (name.length > 120) return { error: '非遗名称不能超过 120 个字符' }
  const brief = String(body.brief_intro || '')
  if (brief.length > 300) return { error: '简介不能超过 300 个字符' }
  const images = body.images
  if (images !== undefined && !Array.isArray(images)) return { error: 'images 必须是数组' }
  return { error: null }
}

// ---------- 移动端公开接口（只读） ----------

// 移动端非遗列表：分页 + 可选分类筛选
router.get('/mobile', (req, res) => {
  const db = readDB()
  const { page, pageSize } = getPageParams(req.query)
  const categoryId = req.query.categoryId ? Number(req.query.categoryId) : null

  let list = db.feiwu_item.slice()
  if (categoryId) list = list.filter((f) => f.category_id === categoryId)
  list.sort((a, b) => b.sort - a.sort)

  const total = list.length
  const pageList = list.slice((page - 1) * pageSize, page * pageSize)

  res.json({
    code: 200,
    msg: 'success',
    data: {
      list: pageList.map((f) => ({
        id: f.id,
        name: f.name,
        region: f.region,
        brief_intro: f.brief_intro,
        firstImageUrl: getFirstImage(db, f.id)
      })),
      total,
      page,
      pageSize
    }
  })
})

// 移动端非遗详情
router.get('/mobile/:id', (req, res) => {
  const db = readDB()
  const id = Number(req.params.id)
  const item = db.feiwu_item.find((f) => f.id === id)
  if (!item) return res.status(404).json({ code: 404, msg: '非遗项目不存在', data: null })

  const category = db.feiwu_category.find((c) => c.id === item.category_id)

  res.json({
    code: 200,
    msg: 'success',
    data: {
      ...item,
      categoryName: category ? category.name : '',
      images: getImageList(db, item.id)
    }
  })
})

// ---------- 管理端接口（需要 token） ----------

// 管理端非遗列表：分页 + 分类筛选 + 名称模糊搜索
router.get('/admin', auth, (req, res) => {
  const db = readDB()
  const { page, pageSize } = getPageParams(req.query)
  const categoryId = req.query.categoryId ? Number(req.query.categoryId) : null
  const keyword = String(req.query.name || '').trim()

  let list = db.feiwu_item.slice()
  if (categoryId) list = list.filter((f) => f.category_id === categoryId)
  if (keyword) list = list.filter((f) => f.name.includes(keyword))
  list.sort((a, b) => b.sort - a.sort)

  const total = list.length
  const pageList = list.slice((page - 1) * pageSize, page * pageSize)

  res.json({
    code: 200,
    msg: 'success',
    data: {
      list: pageList.map((f) => {
        const category = db.feiwu_category.find((c) => c.id === f.category_id)
        return {
          ...f,
          categoryName: category ? category.name : '',
          images: getImageList(db, f.id)
        }
      }),
      total,
      page,
      pageSize
    }
  })
})

// 新增非遗项目（含图片）
router.post('/', auth, (req, res) => {
  const { error } = validateBody(req.body || {})
  if (error) return res.json({ code: 400, msg: error, data: null })

  const body = req.body
  const db = readDB()

  const newId = db.maxId.feiwu_item + 1
  db.maxId.feiwu_item = newId

  const item = {
    id: newId,
    category_id: body.categoryId ? Number(body.categoryId) : null,
    name: String(body.name).trim(),
    region: String(body.region || '').trim(),
    inheritor: String(body.inheritor || '').trim(),
    brief_intro: String(body.brief_intro || '').trim(),
    content: String(body.content || ''),
    sort: Number(body.sort) || 0
  }
  db.feiwu_item.push(item)

  const images = Array.isArray(body.images) ? body.images : []
  images.forEach((img, index) => {
    if (!img || !img.image_url) return
    db.maxId.feiwu_image += 1
    db.feiwu_image.push({
      id: db.maxId.feiwu_image,
      feiwu_id: newId,
      image_url: String(img.image_url),
      sort: Number(img.sort) || index + 1
    })
  })

  writeDB(db)

  res.json({
    code: 200,
    msg: 'success',
    data: { ...item, images: getImageList(db, newId) }
  })
})

// 编辑非遗项目
router.put('/:id', auth, (req, res) => {
  const id = Number(req.params.id)
  const { error } = validateBody(req.body || {})
  if (error) return res.json({ code: 400, msg: error, data: null })

  const db = readDB()
  const item = db.feiwu_item.find((f) => f.id === id)
  if (!item) return res.json({ code: 404, msg: '非遗项目不存在', data: null })

  const body = req.body
  item.name = String(body.name).trim()
  item.category_id = body.categoryId ? Number(body.categoryId) : null
  item.region = String(body.region || '').trim()
  item.inheritor = String(body.inheritor || '').trim()
  item.brief_intro = String(body.brief_intro || '').trim()
  item.content = String(body.content || '')
  item.sort = Number(body.sort) || 0

  // 图片整体替换：先清旧图，再按新列表写入
  if (Array.isArray(body.images)) {
    db.feiwu_image = db.feiwu_image.filter((i) => i.feiwu_id !== id)
    body.images.forEach((img, index) => {
      if (!img || !img.image_url) return
      db.maxId.feiwu_image += 1
      db.feiwu_image.push({
        id: db.maxId.feiwu_image,
        feiwu_id: id,
        image_url: String(img.image_url),
        sort: Number(img.sort) || index + 1
      })
    })
  }

  writeDB(db)

  res.json({
    code: 200,
    msg: 'success',
    data: { ...item, images: getImageList(db, id) }
  })
})

// 删除非遗项目（同时删除它的图片记录）
router.delete('/:id', auth, (req, res) => {
  const id = Number(req.params.id)
  const db = readDB()
  const index = db.feiwu_item.findIndex((f) => f.id === id)
  if (index === -1) return res.json({ code: 404, msg: '非遗项目不存在', data: null })

  db.feiwu_item.splice(index, 1)
  db.feiwu_image = db.feiwu_image.filter((i) => i.feiwu_id !== id)
  writeDB(db)

  res.json({ code: 200, msg: 'success', data: {} })
})

module.exports = router
