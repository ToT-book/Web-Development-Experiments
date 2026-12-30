/* ==================== 前端 Mock：后端未启动时自动接管请求 ====================
 *
 * 实验三前端默认调用后端 REST 接口。若后端未启动（8080 无服务），
 * 本模块会自动接管请求并返回内置演示数据，使前端可以脱离后端独立演示。
 *
 * 工作方式：
 *   1. 首次请求失败（网络错误 / 代理 500）→ 判定后端不可用，切换到 Mock
 *   2. 之后所有请求直接由 mockAdapter 响应，不再访问后端
 *   3. 后端恢复（刷新页面）后自动切回真实接口
 *
 * 注意：Mock 数据保存在内存中，刷新页面后重置为初始数据。
 */

/* ---------- 内置数据（与后端种子数据保持一致） ---------- */
let shops = [
  { id: 1, name: '星巴克咖啡', code: '1F-012', floor: '1F', area: 120, rent: 35000, status: '营业中', manager: '王芳', phone: '13800001111', img: '' },
  { id: 2, name: '优衣库', code: '1F-015', floor: '1F', area: 450, rent: 88000, status: '营业中', manager: '李强', phone: '13800002222', img: '' },
  { id: 3, name: '海底捞火锅', code: '2F-108', floor: '2F', area: 600, rent: 120000, status: '营业中', manager: '张伟', phone: '13800003333', img: '' },
  { id: 4, name: '周大福珠宝', code: '2F-110', floor: '2F', area: 80, rent: 26000, status: '装修中', manager: '刘敏', phone: '13800004444', img: '' },
  { id: 5, name: '无印良品', code: '3F-021', floor: '3F', area: 320, rent: 62000, status: '营业中', manager: '陈静', phone: '13800005555', img: '' },
  { id: 6, name: '小米之家', code: '3F-030', floor: '3F', area: 150, rent: 30000, status: '装修中', manager: '赵磊', phone: '13800006666', img: '' },
  { id: 7, name: '盒马鲜生', code: 'B1-001', floor: 'B1', area: 800, rent: 95000, status: '营业中', manager: '孙涛', phone: '13800007777', img: '' },
  { id: 8, name: '指尖美甲', code: 'B1-005', floor: 'B1', area: 60, rent: 12000, status: '空置', manager: '周雪', phone: '13800008888', img: '' },
  { id: 9, name: '万达影城', code: '3F-045', floor: '3F', area: 1200, rent: 150000, status: '已退租', manager: '吴昊', phone: '13800009999', img: '' },
]

let contracts = [
  { id: 1, contractNo: 'HT-2026-001', shopName: '星巴克咖啡', startDate: '2026-01-01', endDate: '2028-12-31', monthlyRent: 35000, status: '履行中', file: '' },
  { id: 2, contractNo: 'HT-2025-088', shopName: '优衣库', startDate: '2025-06-01', endDate: '2027-05-31', monthlyRent: 88000, status: '履行中', file: '' },
  { id: 3, contractNo: 'HT-2026-015', shopName: '海底捞火锅', startDate: '2026-03-01', endDate: '2029-02-28', monthlyRent: 120000, status: '履行中', file: '' },
  { id: 4, contractNo: 'HT-2024-056', shopName: '周大福珠宝', startDate: '2024-09-01', endDate: '2026-08-31', monthlyRent: 26000, status: '即将到期', file: '' },
  { id: 5, contractNo: 'HT-2023-120', shopName: '万达影城', startDate: '2023-03-01', endDate: '2026-02-28', monthlyRent: 150000, status: '已到期', file: '' },
  { id: 6, contractNo: 'HT-2022-033', shopName: '指尖美甲', startDate: '2022-05-01', endDate: '2025-04-30', monthlyRent: 12000, status: '已终止', file: '' },
]

let users = [
  { id: 1, username: 'admin', password: '123456', nickname: '系统管理员', role: 'ADMIN' },
]

let nextShopId = 10
let nextContractId = 7
let nextUserId = 2

const FLOORS = ['1F', '2F', '3F', 'B1']
const STATUSES = ['营业中', '空置', '装修中', '已退租']

/* ---------- 工具函数 ---------- */
const ok = (data) => ({ code: 200, message: '操作成功', data })
const fail = (message, code = 400) => ({ code, message, data: null })

function calcPercent(count, total) {
  return total === 0 ? 0 : Math.round((count / total) * 1000) / 10
}

/** 店铺分页 + 条件查询 */
function pageShops(params = {}) {
  let list = shops.slice()
  if (params.name) {
    list = list.filter((s) => s.name.includes(params.name))
  }
  if (params.code) {
    list = list.filter((s) => s.code.includes(params.code))
  }
  if (params.status) {
    list = list.filter((s) => s.status === params.status)
  }
  const total = list.length
  const page = Number(params.page) || 1
  const size = Number(params.size) || 5
  const start = (page - 1) * size
  return { list: list.slice(start, start + size), total, page, size }
}

/** 统计聚合 */
function calcStats() {
  const total = shops.length
  const overview = [
    { label: '营业中店铺', value: shops.filter((s) => s.status === '营业中').length },
    { label: '空置铺位', value: shops.filter((s) => s.status === '空置').length },
    { label: '装修中店铺', value: shops.filter((s) => s.status === '装修中').length },
    { label: '月租金总收入（元）', value: shops.reduce((sum, s) => sum + (Number(s.rent) || 0), 0) },
  ]
  const floorDistribution = FLOORS.map((f) => {
    const count = shops.filter((s) => s.floor === f).length
    return { name: f, count, percent: calcPercent(count, total) }
  })
  const statusDistribution = STATUSES.map((st) => {
    const count = shops.filter((s) => s.status === st).length
    return { name: st, count, percent: calcPercent(count, total) }
  })
  return { overview, floorDistribution, statusDistribution }
}

/** 读取上传文件为 DataURL，便于前端直接预览 */
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function toUserVO(u) {
  return { id: u.id, username: u.username, nickname: u.nickname || u.username, role: u.role || 'USER' }
}

/* ---------- Mock 适配器 ---------- */
export async function mockAdapter(config) {
  const url = (config.url || '').replace(/\/$/, '')
  const method = (config.method || 'get').toLowerCase()
  const params = config.params || {}

  let body = null
  if (config.data) {
    if (typeof config.data === 'string') {
      try {
        body = JSON.parse(config.data)
      } catch {
        body = null
      }
    } else if (!(config.data instanceof FormData)) {
      body = config.data
    }
  }

  let payload = null

  /* ---- 认证 ---- */
  if (url === '/api/auth/login') {
    const u = users.find((x) => x.username === (body && body.username))
    if (!u || u.password !== (body && body.password)) {
      payload = fail('用户名或密码错误')
    } else {
      payload = ok({
        token: 'mock-token-' + Date.now(),
        user: toUserVO(u),
      })
    }
  } else if (url === '/api/auth/register') {
    if (!body || !body.username || !body.password) {
      payload = fail('用户名和密码不能为空')
    } else if (users.some((x) => x.username === body.username)) {
      payload = fail('用户名已存在')
    } else {
      const u = {
        id: nextUserId++,
        username: body.username,
        password: body.password,
        nickname: body.nickname || body.username,
        role: 'USER',
      }
      users.push(u)
      payload = ok(toUserVO(u))
    }
  } else if (url === '/api/auth/me') {
    payload = ok(toUserVO(users[0]))
  } else if (url === '/api/auth/logout') {
    payload = ok(null)

    /* ---- 店铺 ---- */
  } else if (url === '/api/shops') {
    if (method === 'get') {
      payload = ok(pageShops(params))
    } else if (method === 'post') {
      if (shops.some((s) => s.code === body.code)) {
        payload = fail('铺位号已存在：' + body.code)
      } else {
        const shop = { ...body, id: nextShopId++ }
        shops.push(shop)
        payload = ok(shop)
      }
    }
  } else if (url === '/api/shops/batch-delete') {
    const ids = Array.isArray(body) ? body : []
    shops = shops.filter((s) => !ids.includes(s.id))
    payload = ok(null)
  } else if (/^\/api\/shops\/\d+$/.test(url)) {
    const id = Number(url.split('/').pop())
    const idx = shops.findIndex((s) => s.id === id)
    if (idx < 0) {
      payload = fail('店铺不存在，id=' + id, 404)
    } else if (method === 'get') {
      payload = ok(shops[idx])
    } else if (method === 'put') {
      shops[idx] = { ...shops[idx], ...body, id }
      payload = ok(shops[idx])
    } else if (method === 'delete') {
      shops.splice(idx, 1)
      payload = ok(null)
    }

    /* ---- 合同 ---- */
  } else if (url === '/api/contracts') {
    if (method === 'get') {
      payload = ok(contracts.slice())
    } else if (method === 'post') {
      if (contracts.some((c) => c.contractNo === body.contractNo)) {
        payload = fail('合同编号已存在：' + body.contractNo)
      } else {
        const contract = { ...body, id: nextContractId++ }
        contracts.push(contract)
        payload = ok(contract)
      }
    }
  } else if (/^\/api\/contracts\/\d+$/.test(url)) {
    const id = Number(url.split('/').pop())
    const idx = contracts.findIndex((c) => c.id === id)
    if (idx < 0) {
      payload = fail('合同不存在，id=' + id, 404)
    } else if (method === 'put') {
      contracts[idx] = { ...contracts[idx], ...body, id }
      payload = ok(contracts[idx])
    } else if (method === 'delete') {
      contracts.splice(idx, 1)
      payload = ok(null)
    }

    /* ---- 统计 ---- */
  } else if (url === '/api/stats') {
    payload = ok(calcStats())

    /* ---- 文件上传 ---- */
  } else if (url === '/api/file/upload') {
    const file = config.data instanceof FormData ? config.data.get('file') : null
    if (!file) {
      payload = fail('上传文件不能为空')
    } else {
      const dataUrl = await readFileAsDataURL(file)
      payload = ok({ url: dataUrl, filename: file.name })
    }

    /* ---- 导出（演示模式下直接返回提示） ---- */
  } else if (url.startsWith('/api/export/')) {
    payload = fail('演示模式下不支持导出，请启动后端后重试')

    /* ---- 附件下载 ---- */
  } else if (url.startsWith('/api/file/download/')) {
    payload = fail('演示模式下不支持附件下载，请启动后端后重试')
  } else {
    payload = fail('演示模式：接口 ' + url + ' 未实现')
  }

  return {
    data: payload,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
    request: {},
  }
}

/* ---------- 判断后端是否不可用 ---------- */
function isBackendDown(err) {
  if (!err.response) {
    return true // 网络错误
  }
  return err.response.status >= 500 // Vite 代理连不上目标时返回 500
}

/* ---------- 安装到 axios 实例 ---------- */
let backendAvailable = null // null=未探测 true=可用 false=不可用

export function withMock(instance) {
  // 后端不可用时，请求直接交给 mockAdapter，不再访问后端
  instance.interceptors.request.use((config) => {
    if (backendAvailable === false) {
      config.adapter = mockAdapter
    }
    return config
  })

  instance.interceptors.response.use(
    (resp) => {
      backendAvailable = true
      return resp
    },
    async (err) => {
      if (isBackendDown(err) && err.config) {
        backendAvailable = false
        return mockAdapter(err.config)
      }
      return Promise.reject(err)
    },
  )
}

/** 当前是否处于演示（Mock）模式 */
export function isMockMode() {
  return backendAvailable === false
}
