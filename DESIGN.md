# LOGOS · 思域 DESIGN.md

本站的设计规范，从 `styles.css` 现状提取。以后改版、加页面、让 AI 动手，都按这份来，别凭感觉。

## 一、品牌定位

哲学史与思想演进图谱。气质：现代极简画廊（Modern Minimal Gallery），不是科技产品页，也不是古籍排版。克制、留白、靠字号和间距分层，不靠装饰。

## 二、颜色（只许用这些，不许现调）

| 用途 | 浅色 | 深色 |
|---|---|---|
| 背景 `--bg` | #ffffff | #0c0e12 |
| 次背景 `--bg-subtle` | #f6f7f9 | #13161c |
| 表面 `--surface` | #ffffff | #161a22 |
| 表面微 tint `--surface-tint` | #f1f4f9 | #1d2330 |
| 正文 `--text` | #0f172a | #f1f5f9 |
| 次要文字 `--text-secondary` | #475569 | #cbd5e1 |
| 弱化文字 `--text-muted` | #64748b | #94a3b8 |
| 主色 `--accent` | #2b4c7e | #748ffc |
| 主色亮 `--accent-bright` | #3b5bdb | #91a7ff |
| 主色淡 `--accent-soft` | rgba(43, 76, 126, 0.08) | rgba(116, 143, 252, 0.14) |
| 东方 `--east` | #0f766e | #2dd4bf |
| 批评家 `--critic` | #b45309 | #f59e0b |
| 边框 `--border` / 悬停 `--border-hover` | rgba(15, 23, 42, 0.08) / .16 | rgba(248, 250, 252, 0.08) / .18 |

规则：
- 颜色只用语义角色：东方思想家用 `--east`，批评/反方用 `--critic`，品牌与链接用 `--accent`。不许为了一个页面单独发明新色。
- 浅色深色两套都齐全，`[data-theme]` 切换。新增颜色必须同时给两套值。
- 渐变只有一处：hero 顶部 `radial-gradient` 的 `--surface-tint`，其余地方不许用渐变。

## 三、字体

- 正文/标题：`--font-sans` = Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif
- 标签/数据：`--font-mono` = ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace
- **现在全站没有衬线字体**。这是已知缺口，见第五节。

字阶（不许另起尺寸）：
| 层级 | 尺寸 | 行高 | 字距 |
|---|---|---|---|
| Hero 大标题 h1 | clamp(2rem, 4.2vw, 3.1rem)，700 | 1.16 | -0.03em |
| 章节标题 h2 | clamp(1.5rem, 2.8vw, 2rem)，700 | 1.25 | -0.025em |
| 卡片标题 h3 | 1.14rem，700 | 1.3 | — |
| 正文 | 1rem（默认），1.68 | — | — |
| 导语 .hero-lead | 0.98rem，1.78 | — | — |
| 小节 kicker | 0.74rem，700，大写 | — | +0.08em，主色 |
| 标签 .mono | 0.75rem | — | +0.02em |

阅读器正文字号三档：小 0.94rem / 中 1.06rem / 大 1.2rem。

## 四、间距与圆角

- 内容容器：`min(1160px, 92vw)`，居中。
- 章节上下：68px；hero 上下：44px / 38px；卡片组 gap 12px；按钮组 gap 10px。
- 圆角：`--r-sm 10px` / `--r-md 16px` / `--r-lg 22px` / `--r-pill 999px`。卡片用 md，胶囊按钮用 pill。
- 阴影：xs `0 1px 2px rgba(15, 23, 42, 0.04)` / sm `0 4px 16px rgba(15, 23, 42, 0.05)` / md `0 14px 36px rgba(15, 23, 42, 0.08)`（深色对应值见 CSS）。
- 顶栏：sticky，64px 高，背景 0.86 透明 + blur 18px，下边 1px 边框。

动效：
- 统一 0.18–0.2s ease；悬停卡片上浮 2px；视图切换 viewFade 0.2s（上移 4px + 淡入）；主题切换 0.2s。不许加旋转、弹跳、视差。

## 五、待定（Yi 拍板前不动）

1. **标题衬线化**：哲学站目前全是无衬线，看着像科技产品。方向是 h1/h2 改衬线（中文思源宋体 / 英文 serif），正文保持无衬线。等 Yi 看了效果再定。
2. **主色是否换成墨色+朱砂**：现在的主色是标准 AI 蓝 #2b4c7e。贴图线用的是墨色打底 + 朱砂点缀，网站要不要跟过去，也等 Yi 定。换的话整套 accent/east/critic 一起换，不许只换一处。

## 六、硬规矩

- 新组件先查这份规范，再写 CSS；颜色、字号、圆角、间距全部用变量，不许写死。
- 改规范先改这份文件，再改 CSS，两处对齐。
- 部署后在浅色和深色各看一遍首屏、图谱、阅读器三处。
