# 蔡易航 · 个人主页

南京大学计算机学院 2024 级计算机金融实验班本科生蔡易航的个人主页。  
在线访问：<https://njuyhcai-ops.github.io/>

## 关于这个主页

这是一个零依赖的纯静态网站，内容围绕学习、科研、项目与校园生活展开：

- **关于我**：南京大学、研究方向与正在探索的领域
- **Selected Work**：脑机接口、EEG 大模型、多智能体与跨系统交互项目
- **Honors & Awards**：竞赛、奖学金与科研训练
- **Beyond the Lab**：实习、创业、学生工作、体育与志愿服务
- **Get in Touch**：邮箱与 GitHub

页面支持桌面端与移动端响应式布局、深色 / 浅色主题切换，并适配减少动态效果的系统偏好。

## 本地预览

在项目根目录启动任意静态文件服务器即可，例如：

```powershell
python -m http.server 8000
```

然后打开 <http://localhost:8000/>。直接双击 `index.html` 也可以阅读页面内容。

## 技术说明

- 纯 HTML、CSS 与原生 JavaScript，无运行时依赖
- 图片已压缩为 WebP，中文字体按页面用字做了子集化
- 语义化结构与无障碍标注，支持键盘浏览、主题切换和邮箱地址复制
- 通过 GitHub Pages 从 `main` 分支根目录发布

## 目录结构

```text
.
├── index.html
├── robots.txt
├── sitemap.xml
├── favicon.svg
└── assets
    ├── css/styles.css
    ├── img/
    ├── fonts/
    └── js/main.js
```

主页内容与个人照片归本人所有。
