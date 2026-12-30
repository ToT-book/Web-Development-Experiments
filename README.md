# Web 开发技术 · 实验源码

《Web 开发技术》课程六个实验的完整源码，不含实验报告。

## 目录与实验对应

| 目录 | 实验名称 | 技术栈 |
|------|---------|--------|
| `experiment_01` | AI 前端开发实践 —— 风尚服装商城 | HTML5 + CSS3 + JavaScript（原生，无框架） |
| `experiment_02` | HTML + CSS + JavaScript 实践 —— 仿智能学院网站 | HTML5 + CSS3 + JavaScript（原生，无框架） |
| `experiment_03` | Vue 3 前端开发 —— 商场店铺管理系统 | Vue 3 + Element Plus + Vite + Axios |
| `experiment_04` | Spring Boot 实践 | Spring Boot 3.5 + Spring Data JPA + MySQL 8 |
| `experiment_05` | MyBatis 实践 | Spring Boot 3.5 + MyBatis 3.0 + MySQL 8 |
| `experiment_06` | 综合实践 | Spring Boot 3.5 + MyBatis + 原生前端 + Axios |

## 各实验说明

### experiment_01 —— 风尚服装商城（纯前端）

原生 HTML/CSS/JS 实现的服装商城单页应用。

- 商品分类导航、名称搜索（防抖）、尺码/颜色/价格区间筛选、5 种排序
- 表格视图与卡片视图切换
- 商品详情弹窗（选尺码、颜色后加购）、购物车面板、收藏面板
- 购物车与库存双向联动（加购扣减、删除退回、售罄禁用）
- 限时秒杀（折扣价 + 实时倒计时 + 库存进度条）
- 品牌故事、用户评价、帮助中心 FAQ 折叠
- 淘宝式右侧悬浮栏（下载桌面端、购物车、官方客服、意见反馈、回到顶部）
- 深色模式（CSS 变量）、移动端响应式适配、无障碍（ARIA）
- 登录/注册弹窗，默认游客可浏览与加购，结算时要求登录
- localStorage 持久化（购物车、收藏、库存、主题、用户）

**运行**：直接用浏览器打开 `index.html`，或 `python -m http.server 8001` 后访问 `http://localhost:8001`。

### experiment_02 —— 仿智能学院网站（纯前端）

原生 HTML/CSS/JS 实现的学院主页。

- 二级水平下拉导航菜单（8 个主导航项，共 35 个子项）
- 大轮播图（3 张，自动播放 + 圆点指示器 + 悬停暂停）与迷你轮播图
- 快速导航下拉框（锚点跳转 + 打开登录弹窗）
- 登录弹窗（学号/密码/验证码 + 完整表单校验）
- 返回顶部按钮、新闻表格、底部图片导航、页脚三栏

**运行**：直接用浏览器打开 `index.html`，或 `python -m http.server 8002` 后访问 `http://localhost:8002`。

### experiment_03 —— 商场店铺管理系统（Vue 3 前端）

Vue 3 + Element Plus 单页应用，四个视图：工作台、店铺管理、合同管理、数据统计。

- 登录/注册（JWT 令牌 + localStorage）
- 工作台：轮播图、4 个统计卡片、快捷操作、系统公告时间线
- 店铺管理：搜索筛选、表格、分页、新增/编辑弹窗、删除确认
- 合同管理、数据统计（楼层分布、经营状态占比）
- 前端 Mock 兜底：后端未启动时自动使用内置演示数据

**运行**：
```bash
npm install
npm run dev      # 访问 http://localhost:5173
```
接口代理到 `http://localhost:8080`（实验四/五的后端）。

### experiment_04 —— Spring Boot + JPA

后端数据存储层使用 Spring Data JPA。

- 分层架构：Controller → Service → Repository → Entity
- JPA 对象关系映射 + Specification 动态分页查询
- 统一响应 `Result` + 全局异常处理 + 参数校验
- 文件上传下载（UUID 重命名 + 路径穿越防护）
- AOP 日志切面、统计聚合接口
- 登录鉴权（JWT + 拦截器）、密码 BCrypt 加密

**运行**：`mvn clean package -DskipTests` 后 `java -jar target/mall-shop-backend-1.0.0.jar`，或双击 `start-all.bat`。

### experiment_05 —— Spring Boot + MyBatis

在实验四基础上将持久层换为 MyBatis。

- **接口方式开发**：`ShopMapper` 接口 + `ShopMapper.xml`（SQL 与 Java 分离）
- **注解方式开发**：`ContractMapper` 的 `@Select/@Insert/@Update/@Delete`
- **动态 SQL**：`<where>` / `<if>` / `<set>` / `<foreach>`
- `schema.sql` + `data.sql` + `createDatabaseIfNotExist` 启动自动建库建表
- 其余横切能力与实验四一致（AOP、统一响应、文件上传、登录鉴权）

**运行**：`mvn clean package -DskipTests` 后启动，或双击 `start-all.bat`（端口 8080）。

### experiment_06 —— 综合实践

后端同实验五，前端用**原生 HTML/CSS/JS 完全重写**（不使用 Vue/Element Plus），放在 Spring Boot 的 `static` 目录由后端直接提供。

- 原生实现表格、分页、模态框、日期选择、文件上传、轮播图
- Axios 负责前后端数据交换（请求拦截带令牌、响应 401 自动登出）
- 拓展：批量删除（`<foreach>`）、CSV 导出（UTF-8 BOM）

**运行**：`mvn clean package -DskipTests` 后启动，访问 `http://localhost:8086`（端口 8086，数据库 `mall_exp06`）。

默认测试账号：`admin` / `123456`

## 说明

- 各实验目录互相独立，可单独运行
- 实验四、五共用实验三的前端（`experiment_03`），端口 8080；实验六自带前端，端口 8086
- 依赖目录（`node_modules`、`target`）与构建产物已排除，需按上面命令自行安装/构建

## 安全提示

`application.yml` 中的数据库账号密码（`root` / `123456`）是**本地开发环境配置**，仅用于本机 MySQL 调试。
部署到任何真实环境前请改为环境变量或修改为实际凭据，不要沿用示例密码。
