const express = require('express')
const router = express.Router()
const { readDB, writeDB, getNextId } = require('../utils/db')
const auth = require('../middleware/auth')

// ---------- 移动端公开接口（无需鉴权，只读） ----------

// 移动端分类列表
router.get('/mobile', (req, res) => {
  const db = readDB()
  const list = db.feiwu_category
    .slice()
    .sort((a, b) => b.sort - a.sort)
    .map((item) => ({ id: item.id, name: item.name }))
  res.json({ code: 200, msg: 'success', data: list })
})

// ---------- 管理端接口（需要 token） ----------

// 分类列表
router.get('/', auth, (req, res) => {
  const db = readDB()
  const list = db.feiwu_category.slice().sort((a, b) => b.sort - a.sort)
  res.json({ code: 200, msg: 'success', data: { list, total: list.length } })
})

// 新增分类
router.post('/', auth, (req, res) => {
  const { name, sort } = req.body || {}
  if (!name || !String(name).trim()) {
    return res.json({ code: 400, msg: '分类名称不能为空', data: null })
  }

  if (readDB().feiwu_category.some((c) => c.name === String(name).trim())) {
    return res.json({ code: 400, msg: '分类名称已存在', data: null })
  }

  const item = {
    id: getNextId('feiwu_category'),
    name: String(name).trim(),
    sort: Number(sort) || 0
  }

  // getNextId 已写盘，重新读取拿到最新 maxId，再追加数据
  const db = readDB()
  db.feiwu_category.push(item)
  writeDB(db)

  res.json({ code: 200, msg: 'success', data: item })
})

// 编辑分类
router.put('/:id', auth, (req, res) => {
  const id = Number(req.params.id)
  const { name, sort } = req.body || {}

  const db = readDB()
  const target = db.feiwu_category.find((c) => c.id === id)
  if (!target) return res.json({ code: 404, msg: '分类不存在', data: null })

  if (name && String(name).trim()) target.name = String(name).trim()
  if (sort !== undefined) target.sort = Number(sort) || 0

  writeDB(db)
  res.json({ code: 200, msg: 'success', data: target })
})

// 删除分类（分类下仍有非遗则拒绝，避免产生孤立数据）
router.delete('/:id', auth, (req, res) => {
  const id = Number(req.params.id)
  const db = readDB()

  const used = db.feiwu_item.some((f) => f.category_id === id)
  if (used) {
    return res.json({ code: 400, msg: '该分类下已有非遗项目，请先删除相关项目', data: null })
  }

  const index = db.feiwu_category.findIndex((c) => c.id === id)
  if (index === -1) return res.json({ code: 404, msg: '分类不存在', data: null })

  db.feiwu_category.splice(index, 1)
  writeDB(db)
  res.json({ code: 200, msg: 'success', data: {} })
})

module.exports = router
