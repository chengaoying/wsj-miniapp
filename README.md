# wsj-miniapp

最小可运行原型：后端 Node.js 抓取代理 + 微信小程序前端，用于演示从公开 RSS 获取财经新闻并展示文章详情。

重要：WSJ 内容受版权保护。上线前请取得 WSJ 的商业授权或使用官方付费 API。示例仅用于开发/演示。

Quick start (backend):

1. cd backend
2. npm install
3. npm start

默认后端监听 http://localhost:3000

Quick start (miniapp):

1. 在微信开发者工具中导入 miniapp 目录
2. 在 miniapp/utils/request.js 将 BASE 改为后端地址（如 http://localhost:3000）

License: MIT
