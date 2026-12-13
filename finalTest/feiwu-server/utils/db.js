const fs = require('fs')
const path = require('path')

const DB_PATH = path.join(__dirname, '..', 'db', 'db.json')

/** 读取整个 JSON 数据文件 */
function readDB() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8')
  return JSON.parse(raw)
}

/** 将内存中的对象整体写回文件（作业演示用，原子性不做要求） */
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8')
}

/** 取某个表的自增 ID，并同步更新 maxId */
function getNextId(table) {
  const db = readDB()
  const next = (db.maxId[table] || 0) + 1
  db.maxId[table] = next
  writeDB(db)
  return next
}

module.exports = { readDB, writeDB, getNextId, DB_PATH }
