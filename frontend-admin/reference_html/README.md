# 参考设计稿存放区

本文件夹用于存放**参考设计稿**（HTML 等静态文件），供开发时对照实现原型使用。

- **用途**：放置设计稿、参考页面，不参与线上演示。
- **访问方式**：Docker 运行后访问 `http://localhost:8080/reference_html/`，可浏览目录列表或直接打开具体文件（需确保 `docker-compose.yml` 已配置挂载）。
- **路径约定**：位于 `frontend-admin/reference_html/`，与 `docker-compose.yml` 中的挂载路径 `./frontend-admin/reference_html` 保持一致。

将参考文件放入此文件夹即可。
