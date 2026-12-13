const { RATE_LIMIT_WINDOW, RATE_LIMIT_MAX } = require('../config')

/**
 * 极简内存版限流中间件：同一 IP 在窗口期内请求次数超过上限则返回 429。
 * 作业演示足够，生产环境请用 redis + 分布式限流。
 */
const hits = new Map()

module.exports = function rateLimit(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress || 'unknown'
  const now = Date.now()
  const record = hits.get(ip)

  if (!record || now - record.start > RATE_LIMIT_WINDOW) {
    hits.set(ip, { start: now, count: 1 })
    return next()
  }

  record.count += 1
  if (record.count > RATE_LIMIT_MAX) {
    return res.status(429).json({ code: 429, msg: '请求过于频繁，请稍后再试', data: null })
  }
  next()
}

// 定期清理过期记录，避免内存无限增长
setInterval(() => {
  const now = Date.now()
  for (const [ip, record] of hits) {
    if (now - record.start > RATE_LIMIT_WINDOW) hits.delete(ip)
  }
}, RATE_LIMIT_WINDOW).unref()
