# 共享功德箱项目文档

## 📋 项目概述

### 项目名称
共享功德箱 (Merit Box)

### 项目描述
一个基于 Next.js 15 构建的现代化功德积累应用，支持用户点击积累功德，管理员管理功德数据，以及里程碑庆祝系统。

### 技术栈
- **前端框架**: Next.js 15 with App Router
- **语言**: TypeScript 5
- **样式**: Tailwind CSS 4
- **UI组件**: shadcn/ui (New York style)
- **图标**: Lucide React
- **数据库**: Prisma ORM + SQLite
- **音频**: Web Audio API
- **状态管理**: React Hooks (useState, useEffect)

---

## 🏗️ 项目结构

```
/home/z/my-project/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── merit/
│   │   │   │   └── route.ts          # 功德API接口
│   │   │   └── batch/
│   │   │       └── route.ts      # 批量功德API接口
│   │   ├── layout.tsx              # 根布局组件
│   │   ├── page.tsx               # 主页面组件
│   │   └── globals.css            # 全局样式
│   ├── components/
│   │   └── ui/                   # shadcn/ui组件库
│   ├── lib/
│   │   ├── db.ts                  # Prisma数据库客户端
│   │   └── utils.ts               # 工具函数
│   └── hooks/
│       ├── use-mobile.ts            # 移动端Hook
│       └── use-toast.ts            # Toast通知Hook
├── prisma/
│   └── schema.prisma               # 数据库模式定义
├── public/
│   ├── logo.svg                   # 应用图标
│   └── robots.txt                # SEO配置
├── db/
│   └── custom.db                  # SQLite数据库文件
├── package.json                   # 项目依赖配置
├── next.config.ts                # Next.js配置
├── tailwind.config.ts             # Tailwind CSS配置
├── eslint.config.mjs              # ESLint配置
├── components.json                # shadcn/ui配置
└── README.md                    # 项目说明
```

---

## 🎯 核心功能

### 1. 功德积累功能
- **点击积累**: 用户点击"积累功德"按钮增加1点功德
- **乐观更新**: 点击立即更新UI，异步同步到数据库
- **快速连击**: 支持快速连续点击，批量处理提高性能
- **音效反馈**: 每次点击播放清脆的音效
- **视觉反馈**: 按钮动画和加载状态

### 2. 里程碑系统
- **触发条件**: 每达到20、40、60、80...功德时触发
- **庆祝动画**: 全屏弹窗显示里程碑达成
- **音效庆祝**: 播放上升音调的庆祝音效
- **鼓励文案**: 10级不同的佛教文化鼓励语
- **进度显示**: 实时显示距离下个里程碑的进度

### 3. 管理员功能
- **模式切换**: 点击"管理员模式"进入管理界面
- **手动设置**: 可设置任意功德总数
- **数据验证**: 输入验证，确保数据有效性
- **即时生效**: 修改后立即更新显示

### 4. 音效系统
- **点击音效**: 800Hz→400Hz的清脆音
- **里程碑音效**: C-E-G-高C四音符上升音调
- **背景禅音**: A4音符的轻柔禅音（页面加载时）
- **音效控制**: 右上角音效开关，支持静音
- **浏览器兼容**: 支持现代浏览器的Web Audio API

### 5. 响应式设计
- **移动优先**: 移动端优先设计
- **大屏适配**: 桌面端优化显示
- **触控友好**: 按钮尺寸适合触控操作
- **自适应布局**: 根据屏幕尺寸调整布局

---

## 🗄️ 数据库设计

### MeritBox 表结构
```sql
CREATE TABLE MeritBox (
  id TEXT PRIMARY KEY DEFAULT 'default',
  totalMerit INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 数据特点
- **单条记录**: 使用固定ID 'default'，确保只有一条功德记录
- **原子操作**: 使用数据库原子更新操作
- **时间戳**: 自动记录创建和更新时间
- **数据一致性**: 通过约束确保数据完整性

---

## 🔌 API接口设计

### GET /api/merit
**功能**: 获取当前功德总数
```typescript
// 响应格式
{
  "totalMerit": number
}
```

### POST /api/merit
**功能**: 增加1点功德
```typescript
// 请求格式
// 无需请求体

// 响应格式
{
  "totalMerit": number,
  "message": "功德增加成功"
}
```

### PUT /api/merit
**功能**: 管理员更新功德总数
```typescript
// 请求格式
{
  "totalMerit": number
}

// 响应格式
{
  "totalMerit": number,
  "message": "功德数更新成功"
}
```

### POST /api/merit/batch
**功能**: 批量增加功德（快速连击优化）
```typescript
// 请求格式
{
  "count": number
}

// 响应格式
{
  "totalMerit": number,
  "addedCount": number,
  "message": "功德增加 X 点"
}
```

---

## 🎨 UI/UX 设计规范

### 色彩系统
- **主色调**: 琥珀色系 (amber)
- **渐变背景**: from-orange-50 to-amber-50
- **强调色**: 红色到琥珀色渐变按钮
- **文字色**: text-amber-900 (深琥珀色)

### 组件规范
- **卡片**: 使用 shadcn/ui Card 组件
- **按钮**: 大小为 lg，自定义渐变样式
- **图标**: Lucide React 图标库
- **字体**: 等宽字体显示数字

### 动画效果
- **按钮点击**: active:scale-95 缩放效果
- **里程碑弹窗**: animate-bounce 弹跳动画
- **加载状态**: animate-pulse 脉冲动画
- **数字变化**: transition-all duration-300

### 响应式断点
- **移动**: sm: 640px+
- **平板**: md: 768px+
- **桌面**: lg: 1024px+
- **大屏**: xl: 1280px+

---

## 🔊 音效设计

### 音效参数
```typescript
// 点击音效
- 频率: 800Hz → 400Hz (指数衰减)
- 音量: 0.3 → 0.01 (指数衰减)
- 持续: 0.1秒

// 里程碑音效
- 音符: [523, 659, 784, 1047] Hz (C, E, G, 高C)
- 间隔: 0.15秒
- 音量: 0.4 → 0.01 (指数衰减)
- 持续: 0.3秒

// 背景禅音
- 频率: 440Hz (A4音符)
- 波形: sine (正弦波)
- 音量: 0.05 (很轻)
- 持续: 0.5秒
```

### 音频上下文管理
- **初始化**: 用户首次交互时创建 AudioContext
- **挂起处理**: 自动检测并恢复 suspended 状态
- **错误处理**: 完善的异常捕获和降级
- **兼容性**: 支持 AudioContext 和 webkitAudioContext

---

## ⚡ 性能优化

### 前端优化
- **乐观更新**: 点击立即更新UI，提升响应速度
- **批量处理**: 快速连击时合并API请求
- **防抖机制**: 30ms延迟收集连续点击
- **状态管理**: 合理的React状态管理

### 后端优化
- **数据库原子操作**: 使用 Prisma 的 increment 操作
- **upsert操作**: 一次查询完成创建或更新
- **固定ID**: 避免复杂的查询逻辑
- **索引优化**: 主键索引确保查询性能

### 网络优化
- **API响应时间**: 单次请求 < 30ms
- **批量请求**: 支持多个点击合并处理
- **错误处理**: 完善的网络错误处理
- **数据一致性**: 乐观更新 + 回滚机制

---

## 🛡️ 错误处理

### 前端错误处理
- **网络错误**: 自动回滚本地状态
- **API错误**: 显示用户友好的错误信息
- **音频错误**: 静默处理，不影响功能
- **输入验证**: 实时验证用户输入

### 后端错误处理
- **参数验证**: 严格的输入参数检查
- **数据库错误**: 完善的异常捕获
- **HTTP状态**: 标准的HTTP状态码
- **错误日志**: 详细的错误日志记录

---

## 🔧 开发环境

### 开发命令
```bash
# 安装依赖
bun install

# 启动开发服务器
bun run dev

# 代码检查
bun run lint

# 数据库操作
bun run db:push    # 推送模式到数据库
bun run db:generate # 生成Prisma客户端
```

### 环境变量
```env
DATABASE_URL="file:./db/custom.db"
```

### 端口配置
- **开发服务器**: http://localhost:3000
- **API路由**: /api/*
- **数据库**: SQLite 本地文件

---

## 📱 部署说明

### 构建要求
- **Node.js**: 18.0+
- **内存**: 最低 512MB
- **存储**: 至少 100MB 可用空间
- **浏览器**: 支持现代浏览器 (Chrome 66+, Firefox 60+, Safari 12+)

### 部署步骤
```bash
# 1. 安装依赖
bun install

# 2. 构建项目
bun run build

# 3. 启动生产服务器
bun start
```

---

## 🔄 维护指南

### 日常维护
- **依赖更新**: 定期更新依赖包
- **安全检查**: 定期进行安全扫描
- **性能监控**: 监控API响应时间
- **错误日志**: 定期检查错误日志

### 功能扩展
- **新里程碑**: 可调整里程碑触发条件
- **音效扩展**: 可添加更多音效类型
- **主题系统**: 可扩展多主题支持
- **国际化**: 可添加多语言支持

### 数据备份
- **数据库备份**: 定期备份SQLite文件
- **配置备份**: 备份重要配置文件
- **日志归档**: 定期归档应用日志
- **版本管理**: 使用Git进行版本控制

---

## 🐛 故障排除

### 常见问题

#### 音效不播放
**原因**: 浏览器音频策略限制
**解决**: 用户任意交互后即可正常

#### 里程碑不触发
**原因**: 快速连击时状态管理错误
**解决**: 检查网络状态和数据库一致性

#### 数据不同步
**原因**: 乐观更新与实际数据不一致
**解决**: 刷新页面重新获取数据

#### 样式显示异常
**原因**: Tailwind CSS配置问题
**解决**: 检查tailwind.config.ts配置

### 调试方法
1. **浏览器控制台**: 检查JavaScript错误
2. **网络面板**: 检查API请求状态
3. **本地存储**: 检查localStorage数据
4. **开发者工具**: 使用React DevTools调试状态

---

## 📞 联系信息

### 技术支持
- **项目仓库**: [Git仓库地址]
- **问题反馈**: [Issue跟踪地址]
- **技术文档**: [文档地址]
- **更新日志**: 查看 CHANGELOG.md

### 开发团队
- **前端开发**: React + TypeScript + Tailwind CSS
- **后端开发**: Next.js + Prisma + SQLite
- **UI设计**: shadcn/ui + Lucide Icons
- **音频设计**: Web Audio API

---

## 📄 版本历史

### v1.0.0 (当前版本)
- ✅ 基础功德积累功能
- ✅ 里程碑庆祝系统
- ✅ 管理员功能
- ✅ 音效系统
- ✅ 响应式设计
- ✅ 性能优化

### 未来规划
- 🔄 用户系统支持
- 🔄 功德历史记录
- 🔄 多人功德箱
- 🔄 数据导出功能
- 🔄 移动端App

---

*最后更新: 2024年1月*
*文档版本: 1.0.0*