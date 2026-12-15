# XueTongBot

学习通题库管理工具集，包含浏览器扩展、用户脚本、题库服务，以及 iPhone 和 Apple Watch 客户端。

| 目录 | 用途 |
| --- | --- |
| [chaoxing-bank-extension](chaoxing-bank-extension/) | Chrome 和 Edge 扩展，连接个人云题库 |
| [cloud-question-bank](cloud-question-bank/) | Django 题库服务、管理后台、配图和留言 |
| [server](server/) | 本地 Node.js、SQLite 和可选的向量检索服务 |
| [VitalWatch](VitalWatch/) | iOS 与 watchOS 客户端，支持导入和同步 |
| [学习通助手.user.js](学习通助手.user.js) 与 [学习通脚本](学习通脚本/) | 用户脚本和本地服务的 Compose 配置 |

## 配置

仓库只提供源码、图标和测试样例。首次使用需自行准备题库及授权信息。请只处理有权访问的数据。

- **云题库**　按 [服务说明](cloud-question-bank/README.md) 配置。部署前将 `bank.example.com` 替换为自己的 HTTPS 域名，同时更新浏览器扩展的清单、后台服务和选项页。请勿向示例域名发送令牌。测试和旧版地址迁移使用文档专用地址。
- **本地服务**　在 `server` 目录执行 `npm ci` 和 `npm start`。也可在仓库根目录执行 `docker compose -p xuetongbot -f 学习通脚本/docker-compose.yml up --build`。本地接口不含访问控制，只适合受信任的本地环境。向量检索通过环境变量 `MINIMAX_API_KEY` 启用，会将索引文本和查询发送给外部服务。
- **维护脚本**　在 `server` 下运行。按 ID 更新时提供 `answers.local.json`，数组元素为 `{"id":1,"ans":"示例"}`。按题目匹配时提供 `answer-key.json`，元素包含 `type`、`title` 和 `ans`。可选的 `code-answers.local.json` 元素包含 `title_fragment` 和 `ans`。这些脚本会写入本地题库。
- **用户脚本**　使用外部加密接口时需在脚本管理器的本地存储中配置 `cxProtocolKey` 和 `cxProtocolIV`。仓库不提供这些值。
- **Apple 客户端**　在 `VitalWatch` 目录执行 `xcodegen generate`，按需设置开发团队和应用标识。参考 [客户端说明](VitalWatch/README.md)。

## 本地检查

```sh
(cd chaoxing-bank-extension && node --test tests/*.test.mjs)
(cd cloud-question-bank && export BANK_DEBUG=1 && .venv/bin/python manage.py collectstatic --noinput && .venv/bin/python manage.py test)
(cd VitalWatch && bash Tests/run-cloud-checks.sh)
```

云题库测试需先安装对应的 Python 依赖，Swift 检查需 macOS 和 Xcode。涉及真实服务、专用题库和设备的检查需另行配置。第三方组件保留各自的许可文件和来源说明。
