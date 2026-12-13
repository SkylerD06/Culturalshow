// 全局配置，集中管理，避免模块循环引用
module.exports = {
  PORT: 3000,
  JWT_SECRET: 'feiwu-demo-secret',
  TOKEN_EXPIRES: '2h',
  // 分页上限，防止 pageSize 过大导致性能问题
  MAX_PAGE_SIZE: 100,
  // 单IP限流：窗口期内最多请求次数
  RATE_LIMIT_WINDOW: 60 * 1000,
  RATE_LIMIT_MAX: 120
}
