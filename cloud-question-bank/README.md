# 独立云端题库

供过了喵（Exameow）后续使用的私有题库服务。当前 App 没有改动，也没有建立自动连接。

使用 Django 管理后台和 SQLite 持久化，提供带版本号的 HTTP API。普通练习题库长期保存，独立于原系统最多保留 7 天的在线考试数据。

## 当前能力

- 管理员登录后管理题库、题目、科目、章节、难度、答案、解析和配图引用。
- 严格兼容 `packages/shared/src/types.ts` 的五种题型、`QuestionBank`、`Question`、`QuestionMedia`；图片使用原始字节的 SHA256 标识。
- 保留原题目 ID、选项顺序、未公布答案和答案来源状态；不生成或补全缺失答案。
- 按用户隔离题库和配图；接口令牌仅存 SHA256 摘要，可区分只读和读写，也可在后台撤销。
- 原子批量导入，默认合并而不删除；重复导入不增加题数。替换需要显式确认，可附修改时间防止覆盖并发修改。
- 完整 JSON / ZIP 导出，ZIP 含 `bank.json` 和 `media/<sha256>.png|jpg`。后台选中一个题库后可直接执行下载操作。
- 仅限私有管理和数据接口，不包含 App 登录接入、客户端同步、刷题进度同步或新的公开刷题页面。

## 本地运行

```sh
uv venv .venv --python 3.14
uv pip sync requirements.txt
export BANK_DEBUG=1
.venv/bin/python manage.py migrate
.venv/bin/python manage.py collectstatic --noinput
.venv/bin/python manage.py bootstrap_admin --user admin --password-file .local/admin-password
.venv/bin/python manage.py runserver 127.0.0.1:3457
```

访问 `http://127.0.0.1:3457/admin/`。首次随机密码只写入 `.local/admin-password`，不写进代码或日志。测试使用隔离数据库：

```sh
BANK_DEBUG=1 .venv/bin/python manage.py test bank
```

## 导入本地数据

从项目根目录生成可移植的导入包。请自行提供索引 JSON 和题目引用的图片。

```sh
python3 cloud-question-bank/scripts/prepare_seed.py --index /path/to/index.json --assets /path/to/images --output cloud-question-bank/.local/seed
```

进入服务目录，导入本地题库。

```sh
BANK_DEBUG=1 .venv/bin/python manage.py import_bank .local/seed/bank.json \
  --user admin --media-dir .local/seed/media
```

## HTTP API v1

除 `/healthz` 外均需 Django 登录会话或 `Authorization: Bearer <token>`。浏览器会话写入保留 CSRF 校验；未开放跨域访问，未接入当前 App。令牌不能放在 URL 中。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/healthz` | 数据库可达性及服务状态 |
| GET | `/api/v1/banks` | 当前用户题库列表，`id` 是服务端 UUID |
| GET | `/api/v1/banks/<uuid>` | 题库详情、章节和题型统计 |
| GET | `/api/v1/banks/<uuid>/questions` | `page`、`size`、`q`、`chapter`、`subject`、`type`、`difficulty` 筛选 |
| GET | `/api/v1/banks/<uuid>/export?format=json` | 原系统 `QuestionBank` 格式，`id` 保留原题库 ID |
| GET | `/api/v1/banks/<uuid>/export?format=zip` | JSON 和原始配图完整包 |
| POST | `/api/v1/media` | `multipart/form-data` 的 `file` 字段；返回原系统 `QuestionImage` |
| GET | `/api/v1/media/<sha256>` | 当前用户的私有图片字节 |
| POST | `/api/v1/banks/import` | 带题库对象的原子批量导入 |

创建后续集成使用的只读令牌（目前不提供给 App）：

```sh
.venv/bin/python manage.py create_api_token --user admin --output .local/read-token
```

写入需显式附加 `--write`。令牌原文只写入权限为 0600 的新文件；已存在文件不会被覆盖。

导入请求：

```json
{
  "mode": "merge",
  "bank": {
    "id": "stable-original-bank-id",
    "name": "课程题库",
    "source": "xlsx-import",
    "questions": [
      {
        "id": "stable-original-question-id",
        "type": "single_choice",
        "stem": "示例题目",
        "options": ["选项 A", "选项 B"],
        "answer": "A",
        "analysis": "",
        "chapter": "第一章"
      }
    ]
  }
}
```

配图须先上传，再在题目的 `media` 中引用返回的 SHA256。`mode=replace` 必须同时设置 `confirmReplace=true`。可附 `expectedUpdatedAt`，必须与题库详情中的时间完全一致，否则返回 409。默认合并会更新请求包含的题目，保留未包含的题目；多编辑者应始终附带修改时间条件。

限制：单次 JSON 32 MiB、每库 10000 题、分页最多 200 题、每张图片 10 MiB / 2000 万像素、每题最多 20 个配图引用；完整 ZIP 配图上限 128 MiB。大文件导出通过临时文件处理，避免整包常驻内存。

## VPS 部署

生产环境必须使用随机 `BANK_SECRET_KEY`、指定 `BANK_ALLOWED_HOSTS`，且由可信反向代理提供 HTTPS。后台会话和 CSRF Cookie 默认仅走 HTTPS。服务仅监听 `127.0.0.1:3457`，数据库及私有图片位于 `/var/lib/cloud-question-bank`，没有公开的媒体目录。

提供两种运行配置，可根据 VPS 现有环境选择一种：

- `deploy/cloud-question-bank.service`：专用低权限用户 `questionbank`，systemd 自启动，384 MiB 内存上限。
- `Dockerfile` / `compose.yml`：专用非 root 用户，具名数据卷，端口只映射到本机；首次启动前需执行 `manage.py migrate` 和管理员初始化。

`deploy/nginx-location.conf` 是专用 HTTPS 虚拟主机的代理片段。正式接入前需要读取 VPS 现有 OpenResty / 1Panel 的证书和网络配置，再确定域名与代理位置，不能直接覆盖现有站点配置。

生产检查：`.venv/bin/python manage.py check --deploy`。仅为当前主机启用 HSTS，未声明子域名策略或提交预加载列表，因此 Django 的相关建议告警属于有意保留的部署选项。部署设置参考 [Django 官方部署清单](https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/)。

验收须分别记录：自动化测试、本地 HTTP 运行、VPS 服务进程、外部 HTTPS 登录及数据回读。只有最后两项在服务器实测后才能宣称部署完成。
