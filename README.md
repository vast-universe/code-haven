# code-haven

用 Next.js 和 MDX 编写的技术笔记。构建时生成 HTML、代码高亮和搜索索引，Cloudflare Workers Static Assets 直接托管 `out/`。

## 本地开发

本地沿用当前的 Node.js 和 pnpm。使用 nvm 时，可运行 `nvm use default` 切换到本机默认版本。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 [本地文档](http://localhost:3000/docs)。新增文章时，将文件放在 `content/docs/<技术>/<文档>.mdx`，并在 `lib/docs.ts` 登记对应的路径和标题。

`pnpm dev` 和 `pnpm run build` 会自动生成搜索索引和文档更新时间。编辑文章时，可以另开终端运行 `pnpm docs:watch` 持续更新索引。

## 内容维护

- `lib/docs.ts` 维护方向、主题和分组。`level` 表示难度，`kind` 区分源码和面试题集。调整归属时保留 `sourceTech` 可沿用已有文章路径。
- 面试题的 `id` 和 `related` 写在 MDX 中，示例见 [异步和事件循环](content/docs/javascript/interview-async.mdx)。
- `pnpm test` 检查目录、关联文章、题目锚点、全文搜索排序和日期回退。`pnpm lint` 检查代码。
- 修改 MDX 后在完整仓库执行 `pnpm docs:dates`，将生成的 `content/last-updated.json` 随正文提交。完整历史下优先用 Git 提交时间，未提交的本地改动用修改时间。浅克隆或缺少 Git 时，只使用内容指纹匹配的记录，无法确认的日期会隐藏。

## 预览静态站点

```sh
pnpm run build
pnpm start
```

Wrangler 从 `wrangler.jsonc` 读取输出目录。打开 [Worker 本地预览](http://127.0.0.1:8788/docs)，检查文章直达、刷新和搜索。修改内容后重新构建即可更新预览。

## 部署到 Cloudflare Workers

在 [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) 打开 `code-haven`，进入 **Settings → Build**，连接 GitHub 仓库或检查现有构建设置。

| Workers Builds 设置 | 值 |
| --- | --- |
| 生产分支 | `main` |
| 根目录 | 仓库根目录 |
| 构建命令 | `pnpm run build` |
| 部署命令 | `pnpm exec wrangler deploy` |
| 非生产分支部署命令 | `pnpm exec wrangler versions upload` |
| 构建环境变量 | 建议设置 `NODE_VERSION=26.15.0` 和 `PNPM_VERSION=12.29.0` |

将 `wrangler.jsonc`、`pnpm-workspace.yaml` 和 `pnpm-lock.yaml` 连同项目改动一起提交。Worker 名称应与 `wrangler.jsonc` 里的 `name` 一致。开启自动部署后，推送到 `main` 会触发生产构建。启用非生产分支构建后，其他分支可以上传预览版本。

`pnpm run build` 会先运行 `prebuild` 生成搜索索引和文档元数据。Next.js 将站点导出到 `out/`，Wrangler 通过 `assets.directory` 发布这些文件。站点无需 OpenNext 或自定义 Worker 脚本。

本地验证部署配置时运行以下命令。加上 `--dry-run` 只检查打包结果，不上传文件。

```sh
pnpm run build
pnpm exec wrangler deploy --dry-run
pnpm exec wrangler versions upload --dry-run
```

[Cloudflare Workers 静态资源指南](https://developers.cloudflare.com/workers/static-assets/) · [Workers Builds 配置](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
