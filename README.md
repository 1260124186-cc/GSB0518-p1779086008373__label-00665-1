# 2026 CNY Lottery (2026年春节抽奖系统)

## 1 How to Run

### 本地开发 (Local Development)

```bash
# 进入前端目录
cd frontend-admin

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```
访问 http://localhost:3000

### Docker 运行 (Production)

```bash
# 在根目录构建并启动容器
docker compose up -d --build
```
访问 http://localhost:8082

**停止服务**:
```bash
docker compose down
```

## 2 Services

本项目只包含一个纯前端服务，部署在 Nginx 容器中。

- **Web Service**: Nginx serving Static Files (React build)
- **Port**: 8082 (Mapped to container 80)

## 3 测试账号

本项目为纯前端项目，无后端登录系统。直接点击右下角"开始抽奖"按钮即可体验完整流程。

- **模拟数据**: 系统内置了约50名员工数据用于演示（来自花名册第2列）
- **无需登录**: 打开页面即可使用

## 4 题目内容
开发一个2026年春节抽奖页面#数据## 花名册中 第2列#需求##html格式展示##用指定的背景图片作为毕竟##左上角要有公司LOGO###规则## 页面右下角提供“”开始/结束" 互斥操作，点击“开始”进入抽奖环节，点击“结束”，数据清零，下一次重新开始。##进入抽奖环节，点击“回车”键，员工姓名滚动，再次点击，确认中间人员。## 抽奖顺序：依此抽三等奖（3名），二等奖（2名），一等奖（1名），合计6名，每次抽中的员工要高亮，醒目且有爆炸效果。##中奖员工，不能参与其它奖项。##三等奖员工抽完之后，显示所有员工中奖信息。#效果页面效果要喜庆、绚丽

本工程实现了一个完整的2026年春节年会抽奖页面。

### 主要功能

1. **完整流程控制**
   - 支持"开始/结束"互斥操作
   - 点击"开始"进入抽奖环节
   - 点击"结束"清空所有数据并重置游戏状态
   - 全部抽完后，只有点击"结束"按钮才能清空数据

2. **键盘交互**
   - 抽奖环节通过 Enter 键控制滚动与停止
   - 按 Enter 开始滚动，再次按 Enter 停止并确认中奖者
   - 防抖机制：防止快速按 Enter 导致重复抽取
   - 全部抽完后，Enter 键不再响应任何操作

3. **视觉效果**
   - 喜庆的红金配色，符合2026年春节主题
   - 中奖时的爆炸/彩带特效 (Canvas Confetti)
   - 高亮显示中奖名单，最新中奖者会有脉冲动画
   - 抽奖机滚动时的动画效果
   - 视觉分层：通过背景色、卡片阴影、边框区分功能区

4. **抽奖逻辑**
   - 严格按照顺序：三等奖 (3名) -> 二等奖 (2名) -> 一等奖 (1名)
   - 严格去重：中奖员工不参与后续奖项
   - 实时更新：中奖名单实时显示在左侧
   - 中奖名单按奖项等级排序：一等奖（最上）-> 二等奖 -> 三等奖（最下）
   - 抽奖结束后展示完整名单

5. **工程标准**
   - 基于 React 18 + Vite 5 + Tailwind CSS 3
   - Docker 化部署，支持多平台构建 (ARM/X86)
   - 组件化开发，逻辑与视图分离
   - 项目目录清晰，禁止所有逻辑堆在单一文件中
   - 包含完整的 Dockerfile 和 docker-compose.yml
   - 提供 .gitignore 文件

### 技术栈

- **前端框架**: React 18.2
- **构建工具**: Vite 5.0
- **样式方案**: Tailwind CSS 3.4
- **动画效果**: Canvas Confetti
- **图标库**: Lucide React
- **部署**: Docker + Nginx

### 项目结构

```
.
├── frontend-admin/          # 前端项目目录
│   ├── src/
│   │   ├── components/      # 组件目录
│   │   │   ├── Background.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── LotteryMachine.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── WinnerList.jsx
│   │   ├── data/
│   │   │   └── employees.js  # 员工数据
│   │   ├── App.jsx          # 主应用组件
│   │   ├── main.jsx         # 入口文件
│   │   └── index.css        # 全局样式
│   ├── Dockerfile           # Docker 构建文件
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml       # Docker Compose 配置
├── .gitignore              # Git 忽略文件
└── README.md               # 项目说明文档
```

### 使用说明

1. **开始抽奖**: 点击右下角"开始抽奖"按钮
2. **控制滚动**: 按 Enter 键开始滚动，再次按 Enter 停止并确认中奖者
3. **查看名单**: 左侧实时显示中奖名单，按奖项等级排序
4. **结束抽奖**: 全部抽完后，点击"结束/重置"按钮清空数据并重新开始

### 注意事项

- 确保 Docker Desktop 已启动（使用 Docker 运行时）
- 本地开发需要 Node.js 18+ 环境
- 抽奖过程中有防抖保护，避免快速操作导致的问题
