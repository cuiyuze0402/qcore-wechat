# 原界探索排版 · qcore-wechat

把科研稿、新闻稿排成原界探索微信公众号的统一版式。给 Codex 一份正文和原图，就能得到两个同名文件。先打开 **HTML** 离线审阅，确认后把 **MD** 导入 [mdnice](https://mdnice.com/)，再复制到公众号后台。

正文从品牌动图开始。**文章大标题在公众号后台单独填写**，正文里的小标题照常保留。

## 第一次安装

本仓库已公开，无需登录 GitHub 即可查看和下载。使用前请在电脑上安装 Codex 和 [Node.js](https://nodejs.org/)（建议使用当前 LTS 版）。渲染脚本已包含 KaTeX，无需运行 `npm install`。

### 方法一 · 让 Codex 安装

复制下面这段话给 Codex。也可以按方法二下载 ZIP 手动安装。

> 请使用 $skill-installer 从 https://github.com/cuiyuze0402/qcore-wechat 安装技能。SKILL.md 在仓库根目录，安装名为 qcore-wechat。请保留 agents、assets 和 scripts 目录，并检查 Node.js 是否可用。

### 方法二 · 下载 ZIP

1. 在本仓库首页选择 **Code → Download ZIP**，解压后把包含 `SKILL.md` 的文件夹改名为 `qcore-wechat`。
2. 将整个文件夹放到用户技能目录。macOS 和 Linux 使用 `~/.agents/skills/`，Windows 使用 `%USERPROFILE%\.agents\skills\`。没有目录时可新建。
3. 确认路径为 `…/.agents/skills/qcore-wechat/SKILL.md`。同一层还应有 `agents/`、`assets/`、`scripts/` 三个目录。不要多套一层 `qcore-wechat-main`。

任选一种方式安装即可。新开一个 Codex 对话，输入 `$qcore-wechat`。如果未显示，重启 Codex 并检查目录层级。详见 [Codex 技能说明](https://developers.openai.com/codex/skills/)。

## 在 Codex 里使用

把稿件和原图放在同一工作目录，或直接附在对话里。把示例中的文件名换成自己的即可。日常使用无需手写 JSON。

**只排版，保留原文**

> $qcore-wechat 请排版《科研进展.md》，配图在“原图”文件夹。不要改正文、数据和署名。输出“科研进展-v01.md”和“科研进展-v01.html”，保留源文件。

**先核查论文，暂不改稿**

> $qcore-wechat 对照所附论文和补充材料，逐项核查稿件中的实验数据和比较条件。把实测结果、理想基准和资源估算分开，列出问题、对应页码或图号和建议，暂不修改文件。

**改写并制作发布素材**

> $qcore-wechat 根据已确认的核查意见，把 v01 改写成适合科研公众号阅读的 v02。保留作者贡献、数据和适用条件。另建发布素材文件夹，提供标题、20 字以内的摘要，以及横版、方版和左右拼接的封面。

封面制作需要可用的图像生成工具。默认横版为 1880 × 800，方版为 800 × 800，拼接图为 2680 × 800。后台裁切时左侧取 2.35:1，右侧取 1:1。标题和摘要写入 `标题和摘要.txt`。

## 默认排版和发布检查

| 项目 | 默认处理 |
| --- | --- |
| 正文 | 14px，两端对齐，末行靠左，无首行缩进 |
| 小标题 | 16px，蓝色加粗 |
| 图注、来源、附注、文献和公司介绍 | 12px，两端对齐，末行靠左 |
| 间距 | 行高 1.75，字距 1.5px，左右各 10px，段后间距等于字号 |
| 品牌首尾 | 开头 GIF、蓝色“关于原界探索”、公司介绍、二维码及装饰动图。欢迎语、公众号、网站和邮箱分四行居中 |
| 图片 | PNG、JPEG、GIF 按原始字节内嵌，不依赖微信图片外链 |
| 公式与引文 | MD 使用 LaTeX，HTML 使用离线 MathML。正文和图注引用为上标，英文参考文献使用 References 和英文标点 |

发布前，先检查 HTML 的图片顺序、图注、署名、公式和参考文献。再到公众号后台用手机预览，确认动图能播放、二维码能识别、联系方式正确，并核对公司介绍中的时效性数据。

- **提示“此图片来自微信公众平台”**：检查原图是否已经是提示占位图。换用本地原始文件或可正常显示的离线 HTML 重新排版。
- **导入后样式有变化**：正文已带内联样式。如需给后续新增的普通 Markdown 段落套用同样的样式，可使用 [mdnice 自定义主题](assets/mdnice.css)。
- **需要更新品牌信息**：核实最新内容后修改 [页首](assets/header.html) 或 [页尾](assets/footer.html)。已生成的稿件需重新导出。

## 可选 · 在命令行生成一份样稿

在仓库根目录新建 UTF-8 文件 `body.json`，粘贴以下示例。示例只演示排版，不需要额外图片。

```json
[
  "这是一份排版测试稿。",
  {"h": "公式与引用"},
  {"p": "用 $\\lambda$ 表示累积的哈密顿量强度。相关方法见文献[@1]。"},
  {"math": "\\mathcal{O}(\\lambda^2)"},
  {"note": "附注｜以上公式用于检查显示效果。"},
  {"ref": "Zhang, X.-M., et al. Unbiased random circuit compiler for time-dependent Hamiltonian simulation. arXiv:2212.09445 (2022).", "url": "https://arxiv.org/abs/2212.09445"}
]
```

在同一目录运行以下命令。

```sh
node scripts/render.cjs body.json "output/样稿-v01"
```

生成 `output/样稿-v01.md` 和 `output/样稿-v01.html`。如果任一文件已存在，脚本会停止。将命令末尾的版本号改为 v02 即可保留旧稿。

每个数组元素对应一个内容块。插图可用 `{"image":"figures/01.png","alt":"实验结果"}`，路径相对于 JSON 文件。文献按首次引用顺序放置，`[@1]` 指向第一条 `ref`。脚本只处理结构化内容，不能直接把整篇 Markdown 或 HTML 当作 JSON 输入。稿件改写、论文核查和封面制作由 Codex 按需处理。

详细规则见 [SKILL.md](SKILL.md)。公式渲染使用随仓库提供的 [KaTeX](scripts/katex-LICENSE)。
