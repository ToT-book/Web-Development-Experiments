<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'
// Element Plus 图标
import {
  Shop, Document, Monitor, DataAnalysis, Search, Refresh, Plus,
  Money, OfficeBuilding, Tools, ArrowRight, Upload, Download,
} from '@element-plus/icons-vue'
// 轮播图专用图片
import zs from '../imag/zs.png'     // 店铺招租
import msj from '../imag/msj.png'   // 美食街
import nmdc from '../imag/nmdc.png' // 年末大促
// 登录/注册视图
import LoginView from './components/LoginView.vue'
// 后端未启动时的 Mock 接管
import { withMock } from './mock.js'

/* ==================== 0. 登录状态与鉴权 ==================== */
const TOKEN_KEY = 'mall_token'
const token = ref(localStorage.getItem(TOKEN_KEY) || '')
const currentUser = ref(null)
const isLoggedIn = computed(() => !!token.value)

// 清除登录态
const clearLogin = () => {
  token.value = ''
  currentUser.value = null
  localStorage.removeItem(TOKEN_KEY)
}

/* ==================== 0.1 Axios 实例与统一响应拦截 ==================== */
const api = axios.create({ baseURL: '/', timeout: 10000 })

// 先安装 Mock（必须在其他拦截器之前，保证 Mock 响应能回到下面的解包拦截器）
withMock(api)

// 请求拦截器：统一携带 token
api.interceptors.request.use((config) => {
  if (token.value) {
    config.headers.Authorization = `Bearer ${token.value}`
  }
  return config
})

// 统一解包后端 Result{code,message,data}：code=200 时返回 data，否则提示错误
api.interceptors.response.use(
  (resp) => {
    const body = resp.data
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 200) return body.data
      ElMessage.error(body.message || '请求失败')
      return Promise.reject(new Error(body.message || '请求失败'))
    }
    return body
  },
  (err) => {
    if (err.response?.status === 401) {
      clearLogin()
      ElMessage.error('登录已失效，请重新登录')
    } else {
      ElMessage.error(err.response?.data?.message || err.message || '网络错误')
    }
    return Promise.reject(err)
  },
)

/* ==================== 1. 导航菜单 ==================== */
const activeMenu = ref('dashboard')

const handleMenuSelect = (index) => {
  activeMenu.value = index
}

/* ==================== 2. 轮播图数据 ==================== */
const banners = [
  { tag: '招商 · LEASING', title: '黄金铺位 · 火热招租', sub: '抢占核心位置，共赢商业未来', img: zs, accent: '#ffb700' },
  { tag: '焕新 · RENOVATION', title: '美食街 · 精装修进行中', sub: '全新美食街区，即将焕新亮相', img: msj, accent: '#ff7a45' },
  { tag: '盛典 · SALE', title: '年末大促 · 全场狂欢', sub: '年终盛典，惠享不停', img: nmdc, accent: '#ff4d6d' },
]

/* ==================== 3. 枚举选项 ==================== */
const floorOptions = ['1F', '2F', '3F', 'B1']
const statusOptions = ['营业中', '空置', '装修中', '已退租']
const contractStatusOptions = ['履行中', '即将到期', '已到期', '已终止']

/* ==================== 4. 店铺数据（后端分页查询） ==================== */
const tableData = ref([]) // 当前页店铺列表
const total = ref(0)      // 店铺总数
const loading = ref(false)

const fetchShops = async () => {
  loading.value = true
  try {
    const data = await api.get('/api/shops', {
      params: {
        page: currentPage.value,
        size: pageSize.value,
        name: searchForm.name || undefined,
        code: searchForm.code || undefined,
        status: searchForm.status || undefined,
      },
    })
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/* ==================== 5. 数据看板（统计卡片） ==================== */
const statMeta = [
  { label: '营业中店铺', icon: Shop, gradient: 'linear-gradient(135deg, #409EFF, #79bbff)' },
  { label: '空置铺位', icon: OfficeBuilding, gradient: 'linear-gradient(135deg, #909399, #b1b3b8)' },
  { label: '装修中店铺', icon: Tools, gradient: 'linear-gradient(135deg, #f7b733, #f5a623)' },
  { label: '月租金总收入（元）', icon: Money, gradient: 'linear-gradient(135deg, #67C23A, #a0e06a)' },
]
const overview = ref([])

const stats = computed(() =>
  overview.value.map((item) => {
    const meta = statMeta.find((m) => m.label === item.label) || statMeta[0]
    return { label: item.label, value: item.value, icon: meta.icon, gradient: meta.gradient }
  }),
)

/* ==================== 6. 数据统计页数据 ==================== */
const floorStats = ref([])
const statusStats = ref([])
const floorColors = { '1F': '#409EFF', '2F': '#67C23A', '3F': '#E6A23C', B1: '#909399' }
const statusColors = { 营业中: '#67C23A', 空置: '#909399', 装修中: '#E6A23C', 已退租: '#F56C6C' }

const fetchStats = async () => {
  const data = await api.get('/api/stats')
  overview.value = data.overview
  floorStats.value = data.floorDistribution
  statusStats.value = data.statusDistribution
}

/* ==================== 7. 搜索/筛选表单 ==================== */
const searchForm = reactive({
  name: '',   // 店铺名称
  code: '',   // 铺位号
  status: '', // 经营状态
})

const handleSearch = () => {
  currentPage.value = 1
  fetchShops()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.status = ''
  currentPage.value = 1
  fetchShops()
}

/* ==================== 8. 分页 ==================== */
const currentPage = ref(1)
const pageSize = ref(5)

const handlePageChange = (page) => {
  currentPage.value = page
  fetchShops()
}

/* ==================== 9. 新增/编辑店铺 ==================== */
const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref(null)
const formRef = ref()

const createEmptyForm = () => ({
  name: '',
  code: '',
  floor: '1F',
  area: 0,
  rent: 0,
  status: '营业中',
  manager: '',
  phone: '',
  img: '',
})

const shopForm = reactive(createEmptyForm())

const rules = {
  name: [{ required: true, message: '请输入店铺名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入铺位号', trigger: 'blur' }],
  status: [{ required: true, message: '请选择经营状态', trigger: 'change' }],
  manager: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' },
  ],
}

const resetForm = () => {
  Object.assign(shopForm, createEmptyForm())
  formRef.value?.clearValidate?.()
}

const openAdd = () => {
  isEdit.value = false
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

const openEdit = (row) => {
  isEdit.value = true
  editingId.value = row.id
  Object.assign(shopForm, createEmptyForm(), row)
  dialogVisible.value = true
}

const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return
    try {
      if (isEdit.value) {
        await api.put(`/api/shops/${editingId.value}`, shopForm)
        ElMessage.success('店铺信息已更新')
      } else {
        await api.post('/api/shops', shopForm)
        ElMessage.success('新增店铺成功')
      }
      dialogVisible.value = false
      fetchShops()
      fetchStats()
    } catch (e) {
      // 错误已由拦截器统一提示
    }
  })
}

// 店铺 Logo 上传（自定义上传，规避 el-upload 默认 action 的返回值处理）
const handleLogoUpload = async (options) => {
  const fd = new FormData()
  fd.append('file', options.file)
  try {
    const data = await api.post('/api/file/upload', fd)
    shopForm.img = data.url
    ElMessage.success('Logo 上传成功')
    options.onSuccess(data)
  } catch (e) {
    options.onError(e)
  }
}

const handleDialogClosed = () => {
  resetForm()
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除店铺「${row.name}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await api.delete(`/api/shops/${row.id}`)
      ElMessage.success('删除成功')
      if (tableData.value.length === 1 && currentPage.value > 1) {
        currentPage.value -= 1
      }
      fetchShops()
      fetchStats()
    })
    .catch(() => {})
}

/* ==================== 10. 合同管理 ==================== */
const contractData = ref([])
const contractLoading = ref(false)

const fetchContracts = async () => {
  contractLoading.value = true
  try {
    contractData.value = await api.get('/api/contracts')
  } finally {
    contractLoading.value = false
  }
}

const contractDialogVisible = ref(false)
const isEditContract = ref(false)
const editingContractId = ref(null)
const contractFormRef = ref()

const createEmptyContract = () => ({
  contractNo: '',
  shopName: '',
  startDate: '',
  endDate: '',
  monthlyRent: 0,
  status: '履行中',
  file: '',
})

const contractForm = reactive(createEmptyContract())

const contractRules = {
  contractNo: [{ required: true, message: '请输入合同编号', trigger: 'blur' }],
  shopName: [{ required: true, message: '请输入店铺名称', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择到期日期', trigger: 'change' }],
  status: [{ required: true, message: '请选择合同状态', trigger: 'change' }],
}

const resetContractForm = () => {
  Object.assign(contractForm, createEmptyContract())
  contractFormRef.value?.clearValidate?.()
}

const openAddContract = () => {
  isEditContract.value = false
  editingContractId.value = null
  resetContractForm()
  contractDialogVisible.value = true
}

const openEditContract = (row) => {
  isEditContract.value = true
  editingContractId.value = row.id
  Object.assign(contractForm, createEmptyContract(), row)
  contractDialogVisible.value = true
}

const submitContract = () => {
  contractFormRef.value.validate(async (valid) => {
    if (!valid) return
    try {
      if (isEditContract.value) {
        await api.put(`/api/contracts/${editingContractId.value}`, contractForm)
        ElMessage.success('合同已更新')
      } else {
        await api.post('/api/contracts', contractForm)
        ElMessage.success('新增合同成功')
      }
      contractDialogVisible.value = false
      fetchContracts()
    } catch (e) {
      // 错误已由拦截器统一提示
    }
  })
}

const handleContractDialogClosed = () => resetContractForm()

const handleDeleteContract = (row) => {
  ElMessageBox.confirm(`确定要删除合同「${row.contractNo}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await api.delete(`/api/contracts/${row.id}`)
      ElMessage.success('删除成功')
      fetchContracts()
    })
    .catch(() => {})
}

// 合同附件上传
const handleFileUpload = async (options) => {
  const fd = new FormData()
  fd.append('file', options.file)
  try {
    const data = await api.post('/api/file/upload', fd)
    contractForm.file = data.url
    ElMessage.success('附件上传成功')
    options.onSuccess(data)
  } catch (e) {
    options.onError(e)
  }
}

// 合同附件下载：file 存的是 /uploads/xxx，取文件名后调用下载接口
const handleFileDownload = (row) => {
  if (!row.file) {
    ElMessage.warning('该合同暂无附件')
    return
  }
  const filename = row.file.split('/').pop()
  window.open(`/api/file/download/${filename}`, '_blank')
}

/* ==================== 11. 表格样式辅助 ==================== */
const statusTagType = (status) => {
  const map = {
    营业中: 'success', // 绿色
    空置: 'info',      // 灰色
    装修中: 'warning', // 橙色
    已退租: 'danger',  // 红色
  }
  return map[status] || 'info'
}

const contractStatusTagType = (status) => {
  const map = { 履行中: 'success', 即将到期: 'warning', 已到期: 'danger', 已终止: 'info' }
  return map[status] || 'info'
}

const headerCellStyle = () => ({
  background: '#f5f7fa',
  color: '#606266',
  fontWeight: 600,
})

/* ==================== 12. 页面头部与工作台辅助 ==================== */
const menuTitles = { dashboard: '工作台', shop: '店铺管理', contract: '合同管理', stats: '数据统计' }
const pageTitle = computed(() => menuTitles[activeMenu.value] || '工作台')

const today = new Date().toLocaleDateString('zh-CN', {
  year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
})

// 工作台快捷操作
const quickActions = [
  { label: '新增店铺', icon: Plus, gradient: 'linear-gradient(135deg, #409EFF, #79bbff)', action: openAdd },
  { label: '合同管理', icon: Document, gradient: 'linear-gradient(135deg, #67C23A, #a0e06a)', action: () => (activeMenu.value = 'contract') },
  { label: '数据统计', icon: DataAnalysis, gradient: 'linear-gradient(135deg, #f7b733, #f5a623)', action: () => (activeMenu.value = 'stats') },
  { label: '店铺巡检', icon: Tools, gradient: 'linear-gradient(135deg, #909399, #b1b3b8)', action: () => ElMessage.info('店铺巡检为演示功能') },
]

// 系统公告
const notices = [
  { time: '2026-11-12', title: '商场美食街精装修进行中', content: '预计 12 月底全新亮相，敬请期待。' },
  { time: '2026-11-10', title: '年末大促活动报名开始', content: '请各商户于 11 月 20 日前完成报名。' },
  { time: '2026-11-05', title: '消防巡检通知', content: '本月消防巡检将于 11 月 25 日进行。' },
]

/* ==================== 13. 登录与初始化加载 ==================== */
const initData = () => {
  fetchShops()
  fetchContracts()
  fetchStats()
}

// 登录成功：保存 token 并加载业务数据
const handleLoginSuccess = (data) => {
  token.value = data.token
  currentUser.value = data.user
  localStorage.setItem(TOKEN_KEY, data.token)
  initData()
}

// 退出登录
const handleLogout = () => {
  clearLogin()
  ElMessage.success('已退出登录')
}

onMounted(async () => {
  if (!isLoggedIn.value) return
  try {
    currentUser.value = await api.get('/api/auth/me')
    initData()
  } catch {
    clearLogin()
  }
})
</script>

<template>
  <!-- 未登录：显示登录/注册视图 -->
  <LoginView v-if="!isLoggedIn" @login-success="handleLoginSuccess" />

  <!-- 已登录：显示系统主界面 -->
  <div v-else class="layout">
    <!-- ==================== 左侧导航菜单 ==================== -->
    <el-aside width="220px" class="aside">
      <div class="logo">商场店铺管理系统</div>
      <el-menu
        :default-active="activeMenu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        @select="handleMenuSelect"
      >
        <el-menu-item index="dashboard">
          <el-icon><Monitor /></el-icon>
          <span>工作台</span>
        </el-menu-item>
        <el-menu-item index="shop">
          <el-icon><Shop /></el-icon>
          <span>店铺管理</span>
        </el-menu-item>
        <el-menu-item index="contract">
          <el-icon><Document /></el-icon>
          <span>合同管理</span>
        </el-menu-item>
        <el-menu-item index="stats">
          <el-icon><DataAnalysis /></el-icon>
          <span>数据统计</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- ==================== 右侧主内容区 ==================== -->
    <el-main class="main">
      <!-- 顶部标题栏 -->
      <div class="page-header">
        <div>
          <h2 class="page-title">{{ pageTitle }}</h2>
          <span class="page-sub">商场店铺管理系统 · 前后端联调演示</span>
        </div>
        <div class="page-header-right">
          <span class="page-date">{{ today }}</span>
          <span class="page-user">{{ currentUser?.nickname || currentUser?.username }}</span>
          <el-button size="small" @click="handleLogout">退出登录</el-button>
        </div>
      </div>

      <!-- 工作台：轮播图 + 统计卡片 + 快捷操作 + 公告 -->
      <template v-if="activeMenu === 'dashboard'">
        <el-card shadow="always" class="block">
          <el-carousel
            height="260px"
            type="card"
            :interval="4000"
            arrow="always"
            indicator-position="outside"
          >
            <el-carousel-item v-for="(banner, i) in banners" :key="i">
              <div class="banner-item" :style="{ backgroundImage: `url(${banner.img})` }">
                <div class="banner-mask"></div>
                <div class="banner-text">
                  <span class="banner-tag" :style="{ backgroundColor: banner.accent }">{{ banner.tag }}</span>
                  <h3>{{ banner.title }}</h3>
                  <p>{{ banner.sub }}</p>
                  <span class="banner-more">了解更多 <el-icon><ArrowRight /></el-icon></span>
                </div>
              </div>
            </el-carousel-item>
          </el-carousel>
        </el-card>

        <el-row :gutter="16" class="stat-row">
          <el-col v-for="(stat, i) in stats" :key="i" :span="6" :xs="12" :sm="12">
            <el-card shadow="always" class="stat-card">
              <div class="stat-inner">
                <div class="stat-icon" :style="{ backgroundImage: stat.gradient }">
                  <el-icon :size="22"><component :is="stat.icon" /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stat.value.toLocaleString() }}</div>
                  <div class="stat-label">{{ stat.label }}</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="10" :xs="24">
            <el-card shadow="always" class="block">
              <div class="section-title">快捷操作</div>
              <div class="quick-actions">
                <div v-for="a in quickActions" :key="a.label" class="quick-action" @click="a.action()">
                  <div class="quick-action-icon" :style="{ backgroundImage: a.gradient }">
                    <el-icon :size="20"><component :is="a.icon" /></el-icon>
                  </div>
                  <span>{{ a.label }}</span>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="14" :xs="24">
            <el-card shadow="always" class="block">
              <div class="section-title">系统公告</div>
              <el-timeline>
                <el-timeline-item
                  v-for="n in notices"
                  :key="n.title"
                  :timestamp="n.time"
                  placement="top"
                >
                  <div class="notice-title">{{ n.title }}</div>
                  <div class="notice-content">{{ n.content }}</div>
                </el-timeline-item>
              </el-timeline>
            </el-card>
          </el-col>
        </el-row>
      </template>

      <!-- 店铺管理：搜索表单 + 表格 + 分页 -->
      <template v-else-if="activeMenu === 'shop'">
        <el-card shadow="always" class="block">
          <el-form :inline="true" :model="searchForm" class="search-form">
            <el-form-item label="店铺名称">
              <el-input v-model="searchForm.name" placeholder="请输入店铺名称" clearable />
            </el-form-item>
            <el-form-item label="铺位号">
              <el-input v-model="searchForm.code" placeholder="请输入铺位号" clearable />
            </el-form-item>
            <el-form-item label="经营状态">
              <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 140px">
                <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
              <el-button :icon="Refresh" @click="handleReset">重置</el-button>
              <el-button type="success" :icon="Plus" @click="openAdd">新增店铺</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card shadow="always" class="block">
          <el-table v-loading="loading" :data="tableData" border stripe :header-cell-style="headerCellStyle" style="width: 100%">
            <el-table-column label="店铺名称" min-width="170">
              <template #default="{ row }">
                <div class="shop-cell">
                  <img v-if="row.img" :src="row.img" class="shop-logo" alt="" />
                  <span v-else class="shop-logo shop-logo--empty">{{ row.name.charAt(0) }}</span>
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="code" label="铺位号" width="100" />
            <el-table-column prop="floor" label="楼层" width="80" />
            <el-table-column prop="area" label="面积（㎡）" width="100" align="right" />
            <el-table-column label="月租金（元）" width="130" align="right">
              <template #default="{ row }">{{ row.rent.toLocaleString() }}</template>
            </el-table-column>
            <el-table-column label="经营状态" width="100">
              <template #default="{ row }">
                <el-tag :type="statusTagType(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="manager" label="负责人" width="100" />
            <el-table-column prop="phone" label="联系电话" width="130" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="openEdit(row)">编辑</el-button>
                <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-wrap">
            <el-pagination
              v-model:current-page="currentPage"
              :page-size="pageSize"
              :total="total"
              layout="total, prev, pager, next"
              @current-change="handlePageChange"
            />
          </div>
        </el-card>
      </template>

      <!-- 合同管理：合同表格 -->
      <template v-else-if="activeMenu === 'contract'">
        <el-card shadow="always" class="block">
          <div class="toolbar">
            <span class="section-title">合同列表</span>
            <el-button type="primary" :icon="Plus" size="small" @click="openAddContract">新增合同</el-button>
          </div>
          <el-table v-loading="contractLoading" :data="contractData" border stripe :header-cell-style="headerCellStyle" style="width: 100%">
            <el-table-column prop="contractNo" label="合同编号" width="140" />
            <el-table-column prop="shopName" label="店铺名称" min-width="140" />
            <el-table-column prop="startDate" label="开始日期" width="120" />
            <el-table-column prop="endDate" label="到期日期" width="120" />
            <el-table-column label="月租金（元）" width="130" align="right">
              <template #default="{ row }">{{ row.monthlyRent.toLocaleString() }}</template>
            </el-table-column>
            <el-table-column label="状态" width="110">
              <template #default="{ row }">
                <el-tag :type="contractStatusTagType(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="210" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="openEditContract(row)">编辑</el-button>
                <el-button type="danger" size="small" @click="handleDeleteContract(row)">删除</el-button>
                <el-button size="small" :icon="Download" @click="handleFileDownload(row)">附件</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </template>

      <!-- 数据统计：楼层分布 + 状态占比 -->
      <template v-else>
        <el-card shadow="always" class="block">
          <div class="section-title">楼层分布</div>
          <div v-for="f in floorStats" :key="f.name" class="chart-row">
            <span class="chart-label">{{ f.name }}</span>
            <el-progress :percentage="f.percent" :color="floorColors[f.name]" :stroke-width="16" class="chart-bar" />
            <span class="chart-count">{{ f.count }} 间</span>
          </div>
        </el-card>

        <el-card shadow="always" class="block">
          <div class="section-title">经营状态占比</div>
          <div v-for="s in statusStats" :key="s.name" class="chart-row">
            <span class="chart-label">{{ s.name }}</span>
            <el-progress :percentage="s.percent" :color="statusColors[s.name]" :stroke-width="16" class="chart-bar" />
            <span class="chart-count">{{ s.count }} 间</span>
          </div>
        </el-card>
      </template>
    </el-main>

    <!-- ==================== 新增/编辑店铺弹窗表单 ==================== -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑店铺' : '新增店铺'"
      width="640px"
      @closed="handleDialogClosed"
    >
      <el-form ref="formRef" :model="shopForm" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="店铺名称" prop="name">
              <el-input v-model="shopForm.name" placeholder="请输入店铺名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="铺位号" prop="code">
              <el-input v-model="shopForm.code" placeholder="3F-021" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="楼层" prop="floor">
              <el-select v-model="shopForm.floor" style="width: 100%">
                <el-option v-for="f in floorOptions" :key="f" :label="f" :value="f" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="面积（㎡）" prop="area">
              <el-input-number v-model="shopForm.area" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="月租金（元）" prop="rent">
              <el-input-number v-model="shopForm.rent" :min="0" :step="100" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="经营状态" prop="status">
              <el-select v-model="shopForm.status" style="width: 100%">
                <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="manager">
              <el-input v-model="shopForm.manager" placeholder="请输入负责人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="shopForm.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="店铺 Logo">
              <div class="logo-upload">
                <img v-if="shopForm.img" :src="shopForm.img" class="logo-preview" alt="" />
                <el-upload :show-file-list="false" :http-request="handleLogoUpload" accept="image/*">
                  <el-button :icon="Upload" size="small">{{ shopForm.img ? '更换 Logo' : '上传 Logo' }}</el-button>
                </el-upload>
                <el-button v-if="shopForm.img" link type="danger" @click="shopForm.img = ''">移除</el-button>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- ==================== 新增/编辑合同弹窗表单 ==================== -->
    <el-dialog
      v-model="contractDialogVisible"
      :title="isEditContract ? '编辑合同' : '新增合同'"
      width="640px"
      @closed="handleContractDialogClosed"
    >
      <el-form ref="contractFormRef" :model="contractForm" :rules="contractRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="合同编号" prop="contractNo">
              <el-input v-model="contractForm.contractNo" placeholder="HT-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="店铺名称" prop="shopName">
              <el-input v-model="contractForm.shopName" placeholder="请输入店铺名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker
                v-model="contractForm.startDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择开始日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到期日期" prop="endDate">
              <el-date-picker
                v-model="contractForm.endDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择到期日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="月租金（元）" prop="monthlyRent">
              <el-input-number v-model="contractForm.monthlyRent" :min="0" :step="100" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合同状态" prop="status">
              <el-select v-model="contractForm.status" style="width: 100%">
                <el-option v-for="s in contractStatusOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="合同附件">
              <div class="logo-upload">
                <el-upload :show-file-list="false" :http-request="handleFileUpload">
                  <el-button :icon="Upload" size="small">{{ contractForm.file ? '重新上传' : '上传附件' }}</el-button>
                </el-upload>
                <el-button
                  v-if="contractForm.file"
                  size="small"
                  :icon="Download"
                  @click="handleFileDownload(contractForm)"
                >下载</el-button>
                <el-button v-if="contractForm.file" link type="danger" @click="contractForm.file = ''">移除</el-button>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="contractDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitContract">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style>
/* 全局基础样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body,
#app {
  height: 100%;
}

body {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif;
  background-color: #f0f2f5;
}
</style>

<style scoped>
/* 整体布局 */
.layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 左侧侧边栏 */
.aside {
  background-color: #304156;
  color: #bfcbd9;
  flex-shrink: 0;
  overflow-y: auto;
}

.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #fff;
  background: linear-gradient(135deg, #1f2d3d, #409eff);
}

.aside .el-menu {
  border-right: none;
}

/* 右侧主内容区 */
.main {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #f0f2f5;
}

/* 顶部标题栏 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
}

.page-sub {
  font-size: 13px;
  color: #909399;
}

.page-header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-date {
  font-size: 13px;
  color: #606266;
}

.page-avatar {
  background-color: #409eff;
}

.page-user {
  font-size: 14px;
  color: #606266;
  font-weight: 600;
}

/* 卡片通用样式 */
.block {
  margin-bottom: 20px;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  position: relative;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  padding-left: 12px;
}

.section-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 16px;
  border-radius: 2px;
  background: linear-gradient(180deg, #409eff, #79bbff);
}

/* 数据看板 */
.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.stat-inner {
  display: flex;
  align-items: center;
  gap: 14px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.25);
}

.stat-value {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

/* 轮播图 */
.banner-item {
  height: 100%;
  background-size: cover;
  background-position: center;
  border-radius: 6px;
  position: relative;
  overflow: hidden;
}

.banner-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(20, 24, 30, 0.72) 0%,
    rgba(20, 24, 30, 0.35) 55%,
    rgba(20, 24, 30, 0.1) 100%
  );
  border-radius: 6px;
}

.banner-text {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 0 48px;
  color: #fff;
  text-align: left;
}

.banner-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #fff;
  margin-bottom: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.banner-text h3 {
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 2px;
  margin-bottom: 12px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.45);
}

.banner-text p {
  font-size: 15px;
  opacity: 0.95;
  letter-spacing: 1px;
}

.banner-more {
  margin-top: 20px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 20px;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 20px;
  font-size: 13px;
  color: #fff;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(4px);
  transition: all 0.2s;
}

.banner-more:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* 快捷操作 */
.quick-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.quick-action {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: #303133;
  font-size: 14px;
}

.quick-action:hover {
  border-color: #409eff;
  box-shadow: 0 2px 12px rgba(64, 158, 255, 0.15);
}

.quick-action-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
  box-shadow: 0 3px 10px rgba(64, 158, 255, 0.2);
}

/* 系统公告 */
.notice-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.notice-content {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

/* 搜索表单 */
.search-form {
  margin-bottom: 0;
}

/* 工具栏 */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.toolbar .section-title {
  margin-bottom: 0;
}

/* 表格：店铺 Logo + 名称 */
.shop-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.shop-logo {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.shop-logo--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #c0c4cc;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}

/* 分页区域 */
.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* 数据统计图表行 */
.chart-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.chart-row:last-child {
  margin-bottom: 0;
}

.chart-label {
  width: 44px;
  font-size: 14px;
  color: #606266;
  flex-shrink: 0;
}

.chart-bar {
  flex: 1;
}

.chart-count {
  width: 60px;
  text-align: right;
  font-size: 14px;
  color: #606266;
  flex-shrink: 0;
}

/* 上传预览 */
.logo-upload {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-preview {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid #ebeef5;
}
</style>
