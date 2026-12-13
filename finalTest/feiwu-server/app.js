const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const multer = require('multer')

const { PORT } = require('./config')
const { DB_PATH } = require('./utils/db')
const rateLimit = require('./middleware/rateLimit')
const auth = require('./middleware/auth')

const adminRouter = require('./routes/admin')
const categoryRouter = require('./routes/category')
const feiwuRouter = require('./routes/feiwu')

const app = express()
const IMG_DIR = path.join(__dirname, 'public', 'img')

// 启动前确保数据文件和图片目录存在
if (!fs.existsSync(DB_PATH)) {
  console.error('缺少数据文件 db/db.json，请确认文件存在后重启服务')
  process.exit(1)
}
if (!fs.existsSync(IMG_DIR)) fs.mkdirSync(IMG_DIR, { recursive: true })

app.use(cors())
app.use(express.json({ limit: '2mb' }))
app.use('/public', express.static(path.join(__dirname, 'public')))
app.use(rateLimit)

// ---------- 图片上传 ----------
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.gif']

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, IMG_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`
    cb(null, name)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 单张图片最大 5MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    if (!ALLOWED_EXT.includes(ext)) {
      return cb(new Error('仅支持 jpg / jpeg / png / webp / gif 格式图片'))
    }
    cb(null, true)
  }
})

app.post('/api/upload', auth, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? '图片大小不能超过 5MB' : err.message
      return res.json({ code: 400, msg, data: null })
    }
    if (!req.file) return res.json({ code: 400, msg: '请选择要上传的图片', data: null })
    res.json({ code: 200, msg: 'success', data: { url: `/public/img/${req.file.filename}` } })
  })
})

// ---------- 业务路由 ----------
app.use('/api/admin', adminRouter)
app.use('/api/category', categoryRouter)
app.use('/api/feiwu', feiwuRouter)

// ---------- 404 与全局错误处理（不向前端泄露堆栈） ----------
app.use((req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null })
})

app.use((err, req, res, next) => {
  console.error('[server error]', err.message)
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null })
})

app.listen(PORT, () => {
  console.log(`非遗后端服务已启动: http://localhost:${PORT}`)
  console.log(`静态图片访问: http://localhost:${PORT}/public/img/xxx.jpg`)
})
