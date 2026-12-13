const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('../config')

/** 管理端接口鉴权：校验 Authorization: Bearer <token> */
function authMiddleware(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''

  if (!token) {
    return res.status(401).json({ code: 401, msg: '未登录或缺少 token', data: null })
  }

  try {
    req.admin = jwt.verify(token, JWT_SECRET)
    next()
  } catch (e) {
    return res.status(401).json({ code: 401, msg: 'token 无效或已过期', data: null })
  }
}

module.exports = authMiddleware
