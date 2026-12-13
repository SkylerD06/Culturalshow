const express = require('express')
const jwt = require('jsonwebtoken')
const router = express.Router()
const { readDB } = require('../utils/db')
const { JWT_SECRET, TOKEN_EXPIRES } = require('../config')

// 管理员登录
router.post('/login', (req, res) => {
  const { username, password } = req.body || {}
  if (!username || !password) {
    return res.json({ code: 400, msg: '账号和密码不能为空', data: null })
  }

  const db = readDB()
  const admin = db.admin_user.find(
    (item) => item.username === username && item.password === password && item.status === 1
  )

  if (!admin) {
    return res.json({ code: 400, msg: '账号或密码错误', data: null })
  }

  const token = jwt.sign(
    { id: admin.id, username: admin.username },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRES }
  )

  res.json({
    code: 200,
    msg: 'success',
    data: {
      token,
      adminInfo: {
        id: admin.id,
        username: admin.username,
        nickname: admin.nickname
      }
    }
  })
})

// 退出登录（前端清 token 即可，后端保持契约对称）
router.post('/logout', (req, res) => {
  res.json({ code: 200, msg: 'success', data: {} })
})

module.exports = router
