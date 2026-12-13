# 非遗文化数字化展示（精简版）

课程作业用的最小可运行项目：**潍坊风筝制作技艺 + 苏绣** 两项国家级非遗的图文展示。

- PC 管理端：Vue3 + Element Plus + Vite（管理员登录、非遗与分类的增删改查）
- 移动端：uni-app（仅浏览列表与详情，无任何提交入口）
- 后端：Express + JSON 文件存储（用 `fs` 读写 `db.json` 代替 MySQL）

> 明确不做：时间轴、数字人、音频、评论、收藏。只保留 P0 核心功能。

---

## 一、目录结构

```
finalTest/
├── feiwu-server/          Express 后端（端口 3000）
│   ├── app.js             入口：中间件、上传、路由挂载
│   ├── config.js          端口、JWT 密钥、分页上限、限流参数
│   ├── db/db.json         全部业务数据（管理员 / 分类 / 非遗 / 图片）
│   ├── utils/db.js        readDB / writeDB / getNextId
│   ├── middleware/        auth.js（JWT 鉴权）、rateLimit.js（限流）
│   ├── routes/            admin.js、category.js、feiwu.js
│   └── public/img/        上传图片与预置配图
├── admin-web/             PC 管理端（端口 5173）
│   └── src/
│       ├── api/index.js   axios 封装 + 接口方法
│       ├── router/        路由 + 登录守卫
│       └── views/         Login、Layout、FeiwuList、FeiwuDialog、CategoryList
└── mobile-app/            uni-app 移动端（端口 8080，npm 运行 H5）
    ├── index.html         H5 入口
    ├── package.json       uni-app CLI 依赖
    ├── vite.config.js     uni 插件配置
    └── src/
        ├── pages.json     页面与导航栏配置
        ├── manifest.json  应用配置（vueVersion = 3）
        ├── pages/index/   非遗列表（分类筛选 + 下拉加载）
        └── pages/detail/  非遗详情（图片轮播 + 正文）
```

---

## 二、启动步骤

### 1. 启动后端（必须先启动）

```bash
cd feiwu-server
npm install
npm start
```

看到 `非遗后端服务已启动: http://localhost:3000` 即成功。

### 2. 启动 PC 管理端

```bash
cd admin-web
npm install
npm run dev
```

浏览器打开 `http://localhost:5173`，账号 `admin` / 密码 `123456`。

### 3. 启动移动端

```bash
cd mobile-app
npm install
npm run dev:h5
```

浏览器打开 `http://localhost:8080`，建议用手机模式（F12 → 切换设备工具栏）查看效果，最接近真机。

> 打包发行：`npm run build:h5`，产物在 `dist/build/h5`。
>
> 真机预览：手机与电脑连同一个 WiFi，浏览器访问
> `http://电脑局域网IP:8080`；同时把 `src/utils/request.js` 里的
> `BASE_URL` 改成 `http://电脑局域网IP:3000`，否则手机取不到接口数据。
>
> 用 HBuilderX 也可以打开这个目录运行，但需注意：**必须打开 `mobile-app` 这一层**，
> 不能打开它的父目录 `finalTest`，否则 HBuilderX 不认 uni-app 项目，运行会失败。

---

## 三、接口清单

统一响应：`{ code, msg, data }`；错误码 200 成功、400 参数错误、401 未登录、404 不存在、429 请求过频、500 服务异常。

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/admin/login` | 登录，返回 token | 否 |
| POST | `/api/admin/logout` | 退出登录 | 是 |
| GET | `/api/category/mobile` | 移动端分类列表 | 否 |
| GET | `/api/feiwu/mobile` | 移动端非遗列表（分页、分类筛选） | 否 |
| GET | `/api/feiwu/mobile/:id` | 移动端非遗详情（含图片） | 否 |
| GET | `/api/category` | 管理端分类列表 | 是 |
| POST | `/api/category` | 新增分类 | 是 |
| PUT | `/api/category/:id` | 编辑分类 | 是 |
| DELETE | `/api/category/:id` | 删除分类（有非遗时拒绝） | 是 |
| GET | `/api/feiwu/admin` | 管理端非遗列表（分页、搜索） | 是 |
| POST | `/api/feiwu` | 新增非遗（含图片数组） | 是 |
| PUT | `/api/feiwu/:id` | 编辑非遗 | 是 |
| DELETE | `/api/feiwu/:id` | 删除非遗（连带删图片） | 是 |
| POST | `/api/upload` | 上传图片（form-data 字段名 file） | 是 |

鉴权方式：请求头 `Authorization: Bearer <token>`，token 有效期 2 小时。

新增/编辑非遗的请求体示例：

```json
{
  "name": "潍坊风筝制作技艺",
  "categoryId": 1,
  "region": "山东潍坊",
  "inheritor": "张效东",
  "brief_intro": "一句话简介，移动端列表展示",
  "content": "详细介绍，移动端详情展示",
  "sort": 1,
  "images": [{ "image_url": "/public/img/weifang_kite.jpg", "sort": 1 }]
}
```

---

## 四、关键实现说明（答辩可讲）

1. **存储层**：`utils/db.js` 用 Node 内置 `fs` 读写 `db.json`，业务对象结构与关系型表设计一一对应（admin_user / feiwu_category / feiwu_item / feiwu_image），后续换成 MySQL 只需替换这一层，路由与前端不用改。
2. **权限隔离**：管理接口统一挂 `auth` 中间件校验 JWT；移动端 `/mobile` 前缀下全部是只读 GET，无任何写接口。
3. **安全处理**：密码不返回前端；`pageSize` 限制最大 100；上传限制扩展名与 5MB；全局限流 60 秒 120 次；404 与 500 统一包装，不泄露堆栈。
4. **数据一致性**：删除非遗时同步删除其图片记录；分类下仍有非遗时禁止删除分类；图片编辑采用整体替换。

> 作业简化点（报告需如实写明）：密码明文存储、无事务、单进程文件锁缺失，仅适合单人本地演示。

---

## 五、常见问题

| 现象 | 原因与处理 |
| --- | --- |
| 管理端提示网络异常 | 后端没启动，先在 `feiwu-server` 执行 `npm start` |
| 登录后刷新回到登录页 | token 过期（2 小时），重新登录 |
| 移动端图片不显示 | `request.js` 的 `BASE_URL` 与实际后端地址不一致 |
| 上传图片报格式错误 | 仅支持 jpg / jpeg / png / webp / gif，且不超过 5MB |
| 端口被占用 | 改 `feiwu-server/config.js` 的 `PORT`，同时改 `admin-web/vite.config.js` 的代理地址 |
