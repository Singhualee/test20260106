# 共享功德箱 - 快速开始指南

## 🚀 快速启动

### 1. 环境准备
```bash
# 确保Node.js版本
node --version  # 需要18.0+

# 克隆项目
git clone [项目地址]
cd my-project

# 安装依赖
bun install
```

### 2. 启动开发
```bash
# 启动开发服务器
bun run dev

# 应用将在 http://localhost:3000 启动
```

### 3. 数据库初始化
```bash
# 推送数据库模式
bun run db:push

# 生成Prisma客户端
bun run db:generate
```

---

## 🏗️ 项目结构概览

```
src/
├── app/
│   ├── api/merit/route.ts     # 功德API
│   ├── api/merit/batch/route.ts # 批量API
│   ├── page.tsx              # 主页面
│   └── layout.tsx             # 根布局
├── components/ui/              # UI组件库
├── lib/db.ts                 # 数据库客户端
└── hooks/use-toast.ts          # Toast Hook
```

---

## 🎯 核心功能

### 功德积累
- 点击"积累功德"按钮增加1点
- 支持快速连击优化
- 乐观更新UI + 异步同步
- 点击音效反馈

### 里程碑系统
- 每20点功德触发庆祝
- 全屏动画 + 音效
- 10级个性化鼓励语
- 进度条显示

### 管理员功能
- 点击"管理员模式"进入管理
- 手动设置功德总数
- 输入验证 + 即时生效

### 音效系统
- 点击音效 (清脆铃声)
- 里程碑音效 (上升音调)
- 背景禅音 (页面加载)
- 右上角音效开关

---

## 🔧 开发命令

```bash
# 开发
bun run dev

# 代码检查
bun run lint

# 数据库操作
bun run db:push
bun run db:generate

# 构建
bun run build

# 生产启动
bun start
```

---

## 🐛 常见问题

### 音效不播放
**问题**: 浏览器音频策略限制
**解决**: 用户任意交互后即可正常

### 里程碑不触发
**原因**: 快速连击时状态管理错误
**解决**: 检查网络状态和数据库一致性

### 数据不同步
**原因**: 乐观更新与实际数据不一致
**解决**: 刷新页面重新获取数据

---

## 📱 技术栈

- **前端**: Next.js 15 + TypeScript + Tailwind CSS
- **UI**: shadcn/ui + Lucide Icons
- **数据库**: Prisma + SQLite
- **音频**: Web Audio API
- **状态**: React Hooks

---

## 🎨 设计系统

- **主色调**: 琥珀色系 (amber)
- **渐变**: orange-50 to amber-50
- **组件**: shadcn/ui 组件库
- **动画**: Tailwind + CSS transitions

---

## 📞 更多信息

- **完整文档**: 查看 PROJECT_DOCUMENTATION.md
- **需求规格**: 查看 REQUIREMENTS.md
- **API文档**: 查看代码注释
- **部署指南**: 查看项目README

---

*快速开始指南 v1.0.0*