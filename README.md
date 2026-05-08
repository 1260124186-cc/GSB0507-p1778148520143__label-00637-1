# 订单贷 Dome (Order Loan Demo)

本项目是一个用于演示的高保真前端原型，旨在模拟"订单贷"产品的核心业务流程。项目采用纯原生技术栈（HTML5 + CSS3 + ES6+）构建，遵循现代工程化标准，实现了响应式布局、组件化设计以及 Docker 容器化部署。

## 1 How to Run

### 前置条件
- Docker Desktop 或 Docker Engine 已安装（版本 >= 20.10）
- Git（可选，用于克隆项目）

### 启动步骤

#### 方式一：使用 Docker Compose（推荐）
```bash
# 构建并启动服务
docker-compose up -d --build
```


### 访问项目
启动成功后，打开浏览器访问：
- **本地访问**: [http://localhost:8080](http://localhost:8080)
- **停止服务**: `docker-compose down`

## 2 Services

本项目包含以下服务组件：

| Service Name | Container Name | Internal Port | Host Port | Description |
|--------------|----------------|---------------|-----------|-------------|
| Web Server | `order-loan-demo-web` | 80 | 8080 | Nginx 静态资源服务器，托管所有前端页面 |

### 服务特性
- **多架构支持**: Docker 镜像支持 AMD64 (x86_64) 和 ARM64 架构
- **健康检查**: 内置容器健康检查机制
- **资源缓存**: 静态资源自动缓存 30 天
- **Gzip 压缩**: 启用 Gzip 压缩以优化传输性能

## 3 测试账号

由于本项目为纯前端原型，暂不涉及后端登录逻辑。演示页面默认处于已登录状态或提供模拟登录入口。

### 模拟用户信息
- **用户名**: `admin` / `Admin`
- **密码**: `123456` (仅用于演示输入框交互，无实际验证)
- **用户角色**: 管理员

### 测试场景

#### 基础流程
1. **额度申请**
   - 进入 **额度申请** 页，填写申请金额（10,000～500,000）、借款期限、用途等
   - 点击「立即申请」，观察按钮 Loading 与 Toast 成功/失败提示
   - 成功后可到 **订单管理** 查看新订单，或回 **首页** 看最近动态
2. **订单查看**
   - 在 **订单管理** 或首页 **最近订单** 中点击「详情」，确认弹窗展示订单号、金额、期限、状态等
   - 可点击「下载」导出 CSV，或对「待审核」订单进行「审核」「查看原因」「还款记录」等操作
3. **导航与设置**
   - 点击左侧导航切换 **首页 / 额度申请 / 订单管理 / 系统设置**
   - 在 **系统设置** 修改企业名称、通知开关后保存，再申请额度时即可看到名称同步

#### 边界与异常场景
4. **表单校验**
   - 金额留空、小于 1 万或大于 50 万：应出现错误提示
   - 未选择期限、用途过短（<2 字）或过长（>500 字）：应提示校验失败
5. **额度超限**
   - 申请金额大于可用额度（如 150,000）时，应提示「申请金额超过可用额度」
6. **模拟失败**
   - 申请提交有约 10% 概率模拟失败，应出现「提交失败，请检查网络后重试」等 Toast
7. **持久化与刷新**
   - 申请成功、修改设置后刷新页面，订单列表、最近动态、企业名称等应从 `localStorage` 恢复

### reference_html 参考设计稿

- **用途**：存放参考设计稿（HTML 等静态文件），供开发时对照实现原型使用；**不参与线上演示**。
- **路径**：位于 `frontend-admin/reference_html/`，与 `docker-compose.yml` 中挂载路径一致。
- **使用方法**
  1. 将参考文件（HTML 等）放入 `frontend-admin/reference_html/` 文件夹
  2. 使用 Docker 启动后，访问 **http://localhost:8080/reference_html/** 可浏览目录或直接打开具体文件
  3. Nginx 已为该路径启用目录列表，便于查看所有参考文件；更多说明见 `frontend-admin/reference_html/README.md`

**docker-compose 配置示例**（已包含）：

```yaml
volumes:
  - ./frontend-admin/reference_html:/usr/share/nginx/html/reference_html:ro
```

### 日志与问题排查

- 项目内置轻量 **logger** 模块（`src/js/logger.js`），用于错误与调试日志。
- **调试模式**：在控制台执行 `window.__ORDER_LOAN_DEBUG__ = true` 后刷新，可输出 debug 级别日志。
- **查看日志**：打开开发者工具 Console，关键操作与异常会带 `[app]` 等 tag；`error` 级别会额外写入 `localStorage`（键：`orderLoanDemo_logs`）。
- **导出日志**：在浏览器 Console 执行 `import('/js/logger.js').then(m => console.log(JSON.stringify(m.loadPersisted(), null, 2)))` 可输出已持久化的日志，便于反馈问题。

## 4 题目内容

本项目主要是用来设计用于演示的原型页面，项目名称为订单贷dome，首先创建一个文件夹用于存放参考html文件，该文件不参与项目演示，稍后我会将参考文件放入你创建文件夹下，后续你需要参考此路径下的文件来设计原型

本项目旨在设计并实现一个演示用的原型页面，满足以下关键技术与设计要求：
### 技术栈要求
- **纯原生技术**: HTML5 + CSS3 + ES6+ JavaScript，无重型框架依赖
- **模块化设计**: 使用 ES Modules 实现代码组织
- **工程化标准**: 完整的 Docker 容器化支持（Multi-arch），规范的目录结构

### 视觉设计规范
- **视觉分层**: 严格的视觉分层（背景、阴影、边框）区分功能区，禁止页面元素平铺在纯白背景上
- **布局系统**: 统一的栅格/Flex 布局与间距系统（8px 栅格）
- **风格一致性**: 字体颜色、字号、圆角风格必须保持全站一致
- **颜色规范**: 避免使用高饱和度紫色作为主背景色（除非明确要求）

### 交互体验要求
- **状态反馈**: 按钮需有 Hover 效果和 Loading 状态
- **消息提示**: 操作成功/失败需有 Toast/Message 提示
- **链接完整性**: 所有链接必须可跳转，禁止空链接
- **图片可访问**: 所有图片资源必须可正确加载，禁止断链或空 src

### 工程化要求
- **目录清晰**: 禁止所有逻辑堆在单一文件中
- **构建产物**: 构建产物目录清晰、分层明确、无临时/臃肿文件
- **文档完整**: 提供完整的 README.md 文档

---

## 项目架构

### 目录结构
```
label-00637/
├── .gitignore             # Git 忽略文件
├── docker-compose.yml     # Docker Compose 配置
├── README.md              # 项目文档
└── frontend-admin/         # 前端项目根目录
    ├── Dockerfile         # Docker 镜像构建文件（Multi-stage）
    ├── nginx.conf         # Nginx 服务器配置
    ├── reference_html/    # 参考设计稿存放区（开发用）
    │   └── README.md      # 参考设计稿说明文档
    └── src/               # 源代码目录
        ├── css/           # 样式系统
        │   ├── variables.css  # CSS 变量定义（设计系统）
        │   ├── reset.css      # 样式重置
        │   ├── layout.css     # 布局工具类（Flex/Grid）
        │   ├── components.css # 组件样式（Button/Card/Modal/Select/Toast等）
        │   └── style.css      # 主样式入口
        ├── js/            # JavaScript 脚本
        │   ├── components/    # UI 组件模块
        │   │   ├── toast.js   # Toast 消息提示组件
        │   │   └── select.js  # 自定义下拉框组件（Element Plus风格）
        │   ├── utils.js       # 通用工具函数（格式化、Loading、边界校验等）
        │   ├── logger.js      # 日志模块（调试与问题排查）
        │   └── app.js         # 应用主入口（页面初始化、事件绑定）
        ├── assets/        # 静态资源目录
        │   ├── icons/         # 图标文件
        │   └── images/        # 图片文件
        ├── index.html     # 首页（概览/仪表盘）
        ├── apply.html     # 额度申请页面
        ├── orders.html    # 订单管理页面
        └── settings.html  # 系统设置页面
```

**目录说明**：
- **项目根目录**：包含 Docker Compose 配置、项目文档和 Git 配置
- **`frontend-admin/`**：前端项目根目录，包含所有源代码和构建配置
  - **`src/`**：源代码目录，包含 HTML、CSS、JavaScript 和静态资源
  - **`reference_html/`**：参考设计稿存放区，位于 `frontend-admin/` 目录下，与 `docker-compose.yml` 中的挂载路径一致

### 设计系统 (Design System)

本项目内置了一套轻量级的 CSS 变量系统，确保全站风格一致：

- **Colors**: 定义了主色调 (Primary)、功能色 (Success/Error/Warning) 及中性色板
- **Spacing**: 使用 8px 栅格系统 (4/8/16/24/32/48px)
- **Typography**: 统一的字号与行高规范
- **Shadows**: 三级阴影系统用于视觉分层
- **Radius**: 统一的圆角规范

### 核心功能

- **Toast 组件**: 原生 JS 实现的轻量级消息提示，支持自动销毁和手动关闭
- **Loading 状态**: 按钮点击后的交互反馈模拟，防止重复提交
- **日志系统**: `logger.js` 提供 debug/info/warn/error 分级日志，错误可持久化至 localStorage，便于问题定位
- **错误处理**: 表单校验、额度校验、本地存储与网络模拟异常均配有明确 Toast 提示与日志记录
- **响应式布局**: 基于 Flexbox 和 Grid 的自适应排版
- **视觉分层**: 通过背景色、卡片阴影、边框严格区分功能区

### 浏览器兼容性

- Chrome/Edge: 最新 2 个版本
- Firefox: 最新 2 个版本
- Safari: 最新 2 个版本

### 开发建议

如需本地开发（不使用 Docker），可直接使用浏览器打开 `src/index.html`，但需要注意：
- 必须通过 HTTP 服务器访问（不能使用 `file://` 协议），因为使用了 ES Modules
- 推荐使用 Python 简单服务器：`python3 -m http.server 8000`
