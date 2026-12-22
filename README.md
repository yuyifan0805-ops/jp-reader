# 日文朗读

粘贴日文即可朗读，支持逐句高亮跟读、中文→日文翻译、汉字注音（振り仮名）、生词本和收藏句子。

- 朗读：浏览器自带的语音（Edge 的 Nanami / Keita 声音最自然）
- 汉字注音、平假名、罗马音：[kuromoji](https://github.com/takuyaa/kuromoji.js) 离线词典，在浏览器里运行
- 翻译：`api/translate.js` 转发到 [MyMemory](https://mymemory.translated.net/) 免费接口
- 生词本和收藏句子：保存在当前浏览器（localStorage）

## 部署到 Vercel

在 Vercel 点 **Add New → Project**，导入这个 GitHub 仓库，Framework 选 **Other**，其余保持默认，点 Deploy。

可选：在 Project → Settings → Environment Variables 添加 `MYMEMORY_EMAIL`（填你的邮箱），翻译的免费额度会从每天约 5,000 字提高到约 50,000 字。改完后重新部署一次。
