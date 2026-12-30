# 《Web开发技术》课程实验源码

本仓库包含《Web开发技术》六个实验的完整、可运行工程源码（附录对应源码即本仓库各工程代码）。

## 目录与实验对应

| 目录 | 实验名称 | 主题与技术栈 | 默认端口 |
|------|---------|--------------|---------|
| `experiment_01` | 实验一 AI工具前端开发实践 | 风尚服装商城：HTML5 + CSS3 + 原生 JavaScript | 8001（或直接打开 HTML） |
| `experiment_02` | 实验二 Html+CSS+Javascript实践 | 仿智能学院网站：HTML5 + CSS3 + 原生 JavaScript（无 UI 库） | 8002（或直接打开 HTML） |
| `experiment_03` | 实验三 Web UI框架实践 | 商场店铺管理系统：Vue 3 + Element Plus + Vite + Axios | 5173 |
| `experiment_04` | 实验四 Spring Boot实践 | Spring Boot 3.5 + Spring Data JPA + MySQL 8 + JWT | 8080 |
| `experiment_05` | 实验五 MyBatis实践 | Spring Boot 3.5 + MyBatis 3.0.4 + MySQL 8 + JWT | 8080 |
| `experiment_06` | 实验六 综合实践 | Spring Boot 3.5 + MyBatis + 原生 HTML/CSS/JS + Axios（后端托管前端） | 8086 |

## 运行环境要求

- JDK 17 及以上（`pom.xml` 编译目标为 Java 17）
- Maven 3.6+（也可用 IDEA 内置 Maven）
- MySQL 8（本地 3306 端口，仅实验四、五、六需要）
- Node.js 18+（仅实验三需要）

## 快速运行指南

### 实验一、实验二（纯前端，零依赖）
直接用浏览器打开各目录下的 `index.html` 即可运行；也可在目录内执行 `python -m http.server 8001`（实验二用 8002）后浏览器访问。

### 实验三（Vue 3 前端，可独立运行）
进入 `experiment_03` 目录：
```bash
npm install
npm run dev
```
浏览器访问 `http://localhost:5173`。
- **独立演示**：不启动后端时，前端会自动切换到内置 Mock 数据（`src/mock.js`），所有页面与增删改查均可演示（数据在内存中，刷新页面重置）。
- **前后端联调**：先启动实验四或实验五的后端（占用 8080 端口），再启动 `npm run dev`，前端通过 Vite 代理请求真实接口；后端不可达时会自动回退到 Mock。

### 实验四（Spring Boot + JPA）
1. **修改数据库密码**：打开 `src/main/resources/application.yml`，把 `spring.datasource.password` 的 `"your_mysql_password"` 改成你本机 MySQL 的 root 密码（数据库名 `mall_shop` 会自动创建）。
2. 打包并启动：
```bash
mvn clean package -DskipTests
java -jar target/mall-shop-backend-1.0.0.jar
```
也可先执行 `mvn clean package -DskipTests` 生成 jar 后，双击 `start-all.bat`（会自动启动 8080 后端并调用相邻目录的实验三前端）。

### 实验五（Spring Boot + MyBatis）
与实验四相同：
1. 修改 `src/main/resources/application.yml` 中的数据库密码（数据库名 `mall_mybatis` 会自动创建，表结构与种子数据由 `schema.sql`、`data.sql` 自动初始化）。
2. 执行 `mvn clean package -DskipTests` 后运行 `java -jar target/mall-shop-mybatis-backend-1.0.0.jar`，或双击 `start-all.bat`。
3. 前端同样使用实验三（Vite 5173 代理到 8080）。

> 注意：实验四与实验五都使用 8080 端口，不能同时启动。

### 实验六（综合实践，自带前端）
1. 修改 `src/main/resources/application.yml` 中的数据库密码（数据库名 `mall_exp06`）。
2. 打包并启动：
```bash
mvn clean package -DskipTests
java -jar target/mall-comprehensive-backend-1.0.0.jar
```
3. 浏览器直接访问 `http://localhost:8086`（前端页面在 `src/main/resources/static/` 下，由 Spring Boot 直接提供，无需单独启动 npm）。

## 默认账号与配置说明

- 实验三 ~ 实验六默认管理员账号：`admin`，密码：`123456`（`admin` / `123456`）。
  - 实验三在未连后端时由 `src/mock.js` 校验该账号；连接后端时由后端校验。
  - 后端默认账号仅在用户表为空时由 `DataInitializer` 自动写入（BCrypt 加密存储）。如果你本地已用旧密码初始化过同名数据库，请使用原密码登录或清空该库重新初始化。
- `application.yml` 中的数据库密码已脱敏为占位符 `"your_mysql_password"`，下载后需改为自己的 MySQL 密码再重新打包运行。
- `uploads/` 为运行时自动生成的文件上传目录，仓库已忽略其中的上传文件。
- 依赖目录（`node_modules`、`.npm-cache`）与构建产物（`target`、`dist`）不纳入版本控制。
