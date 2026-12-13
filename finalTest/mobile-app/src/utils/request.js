/**
 * 统一请求封装
 * H5 运行在浏览器：直接访问 http://localhost:3000（后端已开启 CORS）
 * 真机/模拟器调试：把 BASE_URL 改成电脑局域网 IP，如 http://192.168.1.100:3000
 */
const BASE_URL = 'http://localhost:3000'

export function request(options) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: { 'Content-Type': 'application/json' },
      timeout: 15000,
      success: (res) => {
        const body = res.data
        if (body && body.code === 200) {
          resolve(body.data)
        } else {
          reject(new Error((body && body.msg) || '接口返回异常'))
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络请求失败，请确认后端已启动'))
      }
    })
  })
}

/** 图片完整地址：后端返回 /public/img/xxx.jpg */
export function resolveImg(url) {
  if (!url) return ''
  return url.startsWith('http') ? url : BASE_URL + url
}

export { BASE_URL }
