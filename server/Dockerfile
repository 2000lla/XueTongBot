FROM node:20-alpine

# 构建 better-sqlite3 需要的系统依赖
RUN apk add --no-cache python3 make g++ python3-dev

WORKDIR /app

# 先复制 package 文件，安装依赖
COPY package*.json ./
RUN npm ci --production

# 再复制源码
COPY . .

# 数据持久化目录（LanceDB 向量库 + SQLite 数据库）
RUN mkdir -p /app/data
VOLUME ["/app/data"]

EXPOSE 3456

CMD ["node", "server.js"]
