# 智慧教学平台 · 前端风格指南（AI 可读）

> 适用范围：学生端 / 教师端 / admin 端  \
> 视觉基调：天蓝色主色 + 玻璃拟态 + 柔和渐变背景  \
> 本指南以现有 `main.css` 为唯一真相，禁止引入未出现的色彩规范。

**当前落实状态（2026-03-21）：**
- 教师端已长期使用本套样式系统
- 学生端 `student-end/src/styles/main.css` 已直接复用教师端 `teacher-end/src/styles/main.css`
- student-end 当前页面与组件开发必须继续沿用同一套 CSS 变量、基础类与交互语义

---

## 1. 设计语言概要
- **主色调**：天蓝色系  
- **视觉风格**：玻璃拟态（半透明背景 + 模糊 + 细边框 + 轻阴影）  
- **背景**：柔和渐变背景，避免高对比  
- **圆角与柔和阴影**：强调轻盈、干净、可读

---

## 2. CSS 变量（以 main.css 为准）
```css
:root {
  /* 主色调 */
  --primary: #5D9CEC;
  --primary-light: #8DC3F2;
  --primary-dark: #4A89DC;

  /* 玻璃拟态 */
  --glass-bg: rgba(255, 255, 255, 0.65);
  --glass-border: rgba(255, 255, 255, 0.4);
  --glass-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);

  /* 柔和渐变背景 */
  --gradient-bg: linear-gradient(135deg,
    #E8F4FD 0%,
    #F5F9FF 25%,
    #EEF6FF 50%,
    #E5F1FB 75%,
    #D4E9F7 100%);

  /* 圆角 */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;

  /* 文字颜色 */
  --text-primary: #2C3E50;
  --text-secondary: #596D7E;
  --text-muted: #95A5A6;

  /* 背景色 */
  --bg-white: #FFFFFF;
  --bg-gray: #F7F9FC;

  /* 间距 */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
}
```

---

## 3. 玻璃拟态组件规范
**玻璃卡片（glass-card）**  
- 背景：`var(--glass-bg)`  
- 模糊：`backdrop-filter: blur(12px)`  
- 边框：`1px solid var(--glass-border)`  
- 阴影：`var(--glass-shadow)`  
- 圆角：`var(--radius-lg)`

---

## 4. 常用组件样式规范

### 4.1 按钮
- `btn-primary`：主色背景 + 白色文字  
- `btn-secondary`：玻璃背景 + 主文字色

```html
<button class="btn btn-primary">主要操作</button>
<button class="btn btn-secondary">次要操作</button>
```

### 4.2 输入框
- 使用 `.input`  
- focus 时边框为主色，带轻微阴影

```html
<input class="input" placeholder="请输入..." />
```

### 4.3 表格
- `table` 基础表格样式  
- 行 hover 使用浅色高亮

```html
<table class="table">
  <thead>...</thead>
  <tbody>...</tbody>
</table>
```

### 4.4 状态徽章
- `badge-success / warning / info / danger`  
- 颜色与状态匹配，不使用未定义颜色

```html
<span class="badge badge-success">已完成</span>
```

---

## 5. 布局与响应式
**容器：**  
- `.page-container`：最大宽度 1400px，居中，padding `--space-lg`

**网格：**  
- `.grid`, `.grid-2`, `.grid-3`, `.grid-4`  
- 响应式断点：
  - ≤1200px：4列变3列
  - ≤900px：3/4列变2列
  - ≤600px：统一1列

---

## 6. Flex 工具类
- `.flex`, `.flex-center`, `.flex-between`, `.flex-wrap`  
- 常用间距 `.gap-sm`, `.gap-md`, `.gap-lg`

---

## 7. 动效与过渡
- 统一使用 0.3s ease  
- `fade-in` 动画用于模块进入

```css
.fade-in { animation: fadeIn 0.3s ease-out; }
```

---

## 8. 推荐用法示例

### 示例 1：玻璃卡片 + 标题
```html
<div class="glass-card page-container fade-in">
  <h2 class="section-title">模块标题</h2>
  <p class="text-secondary">内容说明…</p>
</div>
```

### 示例 2：筛选器 + 操作按钮
```html
<div class="flex-between gap-md">
  <input class="input" placeholder="关键词" />
  <button class="btn btn-primary">查询</button>
</div>
```

### 示例 3：列表卡片
```html
<div class="grid grid-3">
  <div class="glass-card">
    <h3 class="page-title">卡片标题</h3>
    <span class="badge badge-info">进行中</span>
  </div>
</div>
```

---

## 9. 进度更新规范（强制）
每次工作结束必须追加进度记录，格式如下：

```md
## Progress Log
- YYYY-MM-DD：完成项 / 风险 / 下一步
```

## Progress Log
- 2026-03-21：学生端已落地统一样式体系复用（直接引用教师端 `main.css`），并完成首页/成绩报告/报告详情/错题本/学习任务第一版页面；风险：试题解析与深层联动尚未实现；下一步：继续在同一风格体系下补试题解析页与更多详情流
- 2026-04-19：学生端已在同一套样式体系下扩展到试题解析、再练训练、任务执行、个人中心，并完成错题 / 再练 / 解析链路修复；风险：真实接口联调与自动化回归测试仍未接入；下一步：在不破坏现有视觉体系的前提下切换真实 HTTP 并为关键链路补测试
