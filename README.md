# API查查

https://apichacha.github.io/ · 在充值之前，按实际模型和用量查价，按渠道核对检测记录。搜索框下默认模型列表。站点档案按数据量分层：目录可检索，渠道有记录的站点单独生成详情页；少数有明确查询需求的品牌列出目录资料，不推测报价。

## 构建和发布

Node 22，无需安装包。设置环境变量 `EXPORT_DATA_API_KEY` 后，运行 `node scripts/sync.mjs`，从禾维 AI 接口读取同一批站点目录、模型榜单和渠道明细，在构建环境临时生成 `snapshot.json`，不提交或发布。`assets/lookup.json` 只含公开搜索所需的名称、路由、别名和计数等字段。只保留展示字段，报价单位、覆盖范围或渠道数量校验失败即停止。离线时可依次传入这三个本地 JSON 文件的绝对路径，或直接用现有快照构建，无需密钥。

推送前在仓库 Settings → Secrets and variables → Actions 添加 `EXPORT_DATA_API_KEY`（只填密钥，不含 `Bearer ` 前缀）。仅同步步骤读取密钥，缺少密钥或同步失败时停止发布。

```sh
node scripts/build.mjs
node scripts/verify.mjs
node --test scripts/*.test.mjs
python3 -I -m http.server 8080 --bind 127.0.0.1 --directory dist
```

发布使用干净的工作目录。工作流在 main 推送、手动触发和每天北京时间 09:37、13:37、17:37、21:37 先刷新快照再构建 `dist`。`node scripts/check-freshness.mjs` 对照线上快照日期和检测窗口，回退即停止，窗口超过 36 小时在 Actions 中告警。通过全站检查后才部署，并核对线上首页、站点地图和搜索索引摘要。GitHub Pages 的 Source 必须设为 GitHub Actions，避免分支静态副本覆盖新数据；工作流不回写仓库。仅预览和发布校验过的 `dist/`，禁止将整个工作目录复制进发布目录。Bing 验证标签在 `scripts/layout.mjs`，检查在 `scripts/verify.mjs`。站点地图：https://apichacha.github.io/sitemap.xml 。

## 搜索与导流

首页承接中转站查询、AI/API 中转站，站点目录承接推荐和排行，检测页承接中转站检测与测评。模型系列、编程工具、具体型号、品牌资料各有独立 URL。静态 HTML 提供正文与链接，交互筛选不产生可索引的参数页。新模型在 `scripts/data.mjs` 登记已确认的禾维模型榜或模型详情路径；未确认前用厂商排行回退。外链带 `utm_source=apichacha&utm_medium=referral`，`utm_campaign` 区分 search、model_list、model_offer、site_offer、site_top 等入口。链接数量不等于点击量，请在禾维的流量统计中核对。
