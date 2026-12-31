# C Exam Studio

[打开在线版](https://bravo2088jlh.github.io/C-Exam-Studio/)

轻量的 C 语言客观题练习工具。React + TypeScript、esbuild、Prism 和 Lucide。无服务器端业务、登录、在线字体或远程评分。打开即有三套模拟卷，共 126 个题位、118 道独立题，全部含答案和解析。无需导入。

## 开始练习

1. 点击「原卷练习」任选一套开始。每套 42 道客观题，保留 8 道填空、18 道判断、16 道单选。原卷页面下方可查阅完整 PDF。旧版用户的示例题记录仍保留，可到「题库管理」重新显示示例题。
2. 随机与专项模式支持多选题型、知识点、来源、历史状态和选项洗牌。模拟考试默认 8 道填空、18 道判断、16 道单选，共 66 分，45 分钟。时长设为 0 可关闭计时。题量不足时按页面显示的实际数量开始。
3. 「原卷练习」保留原序与题号，争议题默认从满分中排除。交卷后可改判填空与争议题。正确率只统计有作答且计分的题，未答不加分。错题连续三次答对后标记掌握。练习期间可按 F 收藏、M 标记、左右键翻题、A–D 或 1–4 选项、Enter 确认单题。
4. 在「题库管理」导出完整备份，包含题库、错题、笔记、历史与当前进度。恢复会覆盖当前浏览器中的数据。浏览器清缓存、切换域名、移动本地文件或不同设备间的记录不会自动同步，请先备份。一次保留一个未完成会话，建议在一个标签页中练习。

## 开发与部署

安装 Node.js 24 和 npm，在仓库根目录运行以下命令。

```sh
npm ci
npm run check
npm run build
npm test
npm start
```

访问 http://127.0.0.1:4173/ 。修改代码后重新 build。构建脚本把样式、界面、题库与依赖打进一个 HTML，其他文件用于 HTTPS 离线缓存。线上使用 question-bank.json，demo.json 仅用于测试和格式示例。GitHub 仓库 Settings → Pages → Source 选择 GitHub Actions，推送 main 自动检查并发布 dist。网站使用相对路径和单页状态，无需服务器路由重写。

## 离线

- 第一次在线访问成功并完成 Service Worker 缓存后，可从同一地址断网重载。浏览器可能清理缓存。
- 完全离线可直接双击构建好的 index.html。Windows 用户也可双击 start.bat，优先打开 offline，其次 dist。首次开发构建需要安装依赖，运行成品不需要 Node。
- 运行 npm run offline 构建离线版，优先使用本机 private/question-bank.json，缺省时使用正式题库。可单独拷贝 offline/index.html 刷题，查看原 PDF 需同时拷贝 papers 子目录。若浏览器限制 file 协议存储，可运行 node serve.js private 并访问 http://127.0.0.1:4174/ 。本机服务器只允许读取构建目录内列明的静态文件。
- 公开仓库请勿加入 private、offline、其他 PDF 或个人备份。三套原卷和正式题库已授权公开，其他私人资料只在个人设备导入。

## 题库格式

复制 demo.json 中同类型的对象作为起点。顶层 version 为 1，name 为题库名，questions 为数组。每题必须有稳定的 id、type、question、code、tags、options、answer、explanation 和 sources。无代码用空字符串。来源 paper、number、score 对应试卷名、题型内序号和分值。同题可列多个来源，来源内可附原始 question、code、originalExplanation、reference。题号在同卷同题型内唯一。

- f 填空的 answer 是二维数组，外层按空排列，内层列举等价写法。mode 可取 trim、exact、number、tokens，分别处理首尾空白、严格输出、十进制数、简单 C 表达式记号。ignoreCase 默认关闭。复杂语义用白名单，系统不执行输入。
- j 判断用 JSON 布尔值。s 单选的 options 是 ID 到文本的对象，answer 是正确 ID，why 按错误 ID 给出原因。依赖选项次序时设 fixed 为 true。
- 修改 explanation 或 why 后重新导入同一 ID 可更新解析。改变语义、选项或答案时使用新 ID，避免历史成绩被重新解释。issue 非空时显示争议说明。导入仅接受版本 1，其他版本会被拒绝，不会自动覆盖旧记录。


## 原卷 PDF 与参考答案

- [C 语言程序设计模拟一 · 参考答案与解析](papers/C语言程序设计模拟一_参考答案与解析.pdf)
- [C 语言程序设计模拟二 · 参考答案与解析](papers/C语言程序设计模拟二_参考答案与解析.pdf)
- [C 语言程序设计模拟三 · 参考答案与解析](papers/C语言程序设计模拟三_参考答案与解析.pdf)
