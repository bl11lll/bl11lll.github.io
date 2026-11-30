/* ==========================================================================
   content.js —— 全站唯一内容入口
   --------------------------------------------------------------------------
   改字只改这个文件。标记语法：
     {{g|文字}} 荧光绿 · {{a|}} 琥珀 · {{c|}} 青 · {{d|}} 暗灰
     {{m|文字}} 邮箱（自动变链接） · {{u|地址|文字}} 链接
   一行一个字符串，空字符串 = 空行；{ art: [...] } 的行 = 等宽图形。
   ========================================================================== */

window.SITE = {

  /* ── 语言 ─────────────────────────────────────────────────────────── */
  lang: 'en',

  /* ── 浏览器标签页 / 分享描述 ───────────────────────────────────────── */
  meta: {
    /* 标题中英同值。tagline 仍用在 index.html 的 og:description */
    title:      { en: '~/jiarong % whoami', zh: '~/jiarong % whoami' },
    tagline:    { en: "MCS student. Band keyboardist. Cat's personal assistant.",
                  zh: '数学与计算机系在读 · 乐队键盘手 · 铲屎官' },
    description:{ en: "Mathematics & Computer Science, band keyboardist, and a cat's personal assistant. This site is a terminal you can type into.",
                  zh: '数学与计算机系在读，乐队键盘手，一只猫的铲屎官。这是个可以输入命令的终端。' }
  },

  /* ── 终端外壳 ─────────────────────────────────────────────────────── */
  chrome: {
    host:   'jiarong@earth — ~ — zsh',
    prompt: '~/site %',
    hint: {
      /* 动画前先给一条 help 提示 */
      en: 'Type <b>help</b> for all commands · Type <b>cat README.md</b> for the manual · <b>ls</b> or <b>tree</b> to look around · press any key to skip the intro',
      zh: '输入 <b>help</b> 查看所有可用指令 · 输入 <b>cat README.md</b> 看使用说明 · 想看有什么？输入 <b>ls</b> 或 <b>tree</b> 探探路 · 动画按任意键可跳过'
    }
  },

  /* ── 开机图形（沿用 C6 原版） ─────────────────────────────────── */
  ascii: {
    avatar: [
      '      .-""""""-.',
      '     / o    o  \\',
      '    |    ^     |',
      '    |  ______  |',
      '     \\  ______ /',
      "      '-......-'",
      '     /         \\',
      '    |           |',
      '     \\_________/'
    ]
    /* 画廊素材由 素材库\build-assets.ps1 生成到 assets/ascii.js */
  },

  /* ── 打印版报告（dossier.html）的结构与文案 ─────────────────────────
     双层：正文写给申请委员会，附录留给会玩的人。
     章节标题 + 一句导语，目录页按这个自动生成。 */
  dossier: {
    title:   { en: '~/jiarong % whoami', zh: '~/jiarong % whoami' },
    sub:     { en: 'The project itself, and the interface as it really looks',
               zh: '这个项目本身，和界面实景' },
    date:    { en: 'Printed from bl11lll.github.io', zh: '打印自 bl11lll.github.io' },

    abstractLabel: { en: 'ABSTRACT', zh: '摘要' },
    abstract: {
      en: 'This document was printed from my personal website, which is a terminal you can type into. ' +
          'The body opens with the project itself — what it is, where to open it, how it was built — ' +
          'and then shows the interface exactly as it looks when you arrive. ' +
          'The appendix collects the ASCII drawings I made, an index of every asset on the site, and how to ' +
          'reach me — the live version is one scan away.',
      zh: '这份材料从我的个人网站打印出来，那个网站是一个可以输入命令的终端。' +
          '正文先讲这个项目本身——它是什么、去哪儿打开、怎么搭起来的——' +
          '然后是界面的实景展示。附录收着我画的 ASCII 画、站内全部素材的索引，还有联系方式——' +
          '扫一下二维码就能进去。'
    },
    keywordsLabel: { en: 'Keywords', zh: '关键词' },
    keywords: {
      en: 'Mathematics · Computer Science · ASCII art · Terminal interface · Interactive web',
      zh: '数学 · 计算机 · ASCII 画 · 终端界面 · 交互网页'
    },

    tocLabel: { en: 'CONTENTS', zh: '目录' },
    bodyLabel: { en: 'BODY', zh: '正文' },
    appLabel:  { en: 'APPENDIX', zh: '附录' },
    pageLabel: { en: 'page', zh: '页' },
    /* 第一部分：项目介绍 —— 英文为作者原文照抄（含 `code` 与 **加粗** 记号），中文为原生重写 */
    intro: {
      kicker: { en: '~/jiarong % whoami', zh: '~/jiarong % whoami' },
      url:    'http://bl11lll.github.io',
      lead: {
        en: [
          'This is my personal homepage — a zsh-style web terminal where you can actually type in commands. It brings together a part of my Mathematics & Computer Science background, project logs (`notes.md`), and my life outside of work into an explorable virtual file system.',
          'This was a project driven by personal interest, so the content is still a work in progress. However, I hope you can get to know a part of me through it. More materials and experiences will be updated continuously.'
        ],
        zh: [
          '这是我的个人主页 —— 一个 zsh 风格的网页终端，你可以真的在里面敲命令。它把我的数学与计算机专业背景的一部分、项目记录（`notes.md`），和工作之外的生活，装进了一个可以到处翻的虚拟文件系统。',
          '这个项目完全是出于兴趣做的，所以内容还在慢慢补。希望你能通过它认识到我的一部分；更多的材料和经历会持续更新。'
        ]
      },
      guide: {
        en: 'You can go straight to http://bl11lll.github.io to enter the site. On mobile you can also scan the QR code below to open it.',
        zh: '可以直接访问 http://bl11lll.github.io 进入；移动端除了输入网址，还可以扫描二维码查看。'
      },
      builtTitle: { en: 'How it was built', zh: '它是怎么搭起来的' },
      builtLead: {
        en: 'The project started as an idea and turned into a small system. I designed the architecture and the way it answers the keyboard; AI tools (DeepSeek and Minimax) helped me put the first version of the layout and the CSS together faster.',
        zh: '这个项目一开始只是个想法，后来长成了一套小系统。架构和键盘怎么响应是我设计的，布局和 CSS 的第一版则是借助 AI 工具（DeepSeek 和 Minimax）快一点搭出来的。'
      },
      builtBullets: [
        {
          t: { en: 'Architecture Design', zh: '架构设计' },
          d: {
            en: 'The virtual file system was mapped out first, by AI. It arranged the directories so that `photos/` and `gallery/` sit where a visitor would expect to find them. The shape was its idea; understanding why it works is still on my list.',
            zh: '虚拟文件系统是 AI 先铺的。它把目录排好，让 `photos/`、`gallery/` 落在访客一进来就能猜到的地方。这个结构是它的主意，而它为什么这样排，我还在慧理。'
          }
        },
        {
          t: { en: 'Core Logic', zh: '核心逻辑' },
          d: {
            en: 'The Tab key is mine. Path traversal, the trailing slash that tells a folder from a file, and the case sensitivity all come from an algorithm I wrote by hand — a real terminal gets these details right, and a fake one usually does not.',
          zh: 'Tab 键是我自己的。路径遍历、给文件夹补上结尾的 `/`（用来区分文件和目录）、以及严格区分大小写，都是手写的算法——真终端就是在这些细节上不会错。'
          }
        },
        {
          t: { en: 'Debugging & Fixes', zh: '调试与修复' },
          d: {
            en: 'Most of the late nights went into the edges: making the layout hold up on a phone, smoothing out how the DOM updates while you type, and chasing down the odd bug that only shows up once everything else works.',
          zh: '大半个夜里都花在这些边角上：让版面在手机上站得住、把打字时的 DOM 更新磨顺，还有那些只有在别处都跑通之后才冒出来的 bug。'
          }
        }
      ],
      outro: {
        en: 'This experience gave me a deep understanding of how to treat AI as an engineering tool: it builds the framework and skeleton, while the core logic and debugging are controlled by me personally.',
        zh: '这段经历让我真正理解了怎么把 AI 当成工程工具来用：它负责搭框架和骨架，核心逻辑和调试我自己牢牢掌握。'
      }
    },

    /* 正文三部分 */
    body: {
      intro: {
        title: { en: 'Project Introduction', zh: '项目介绍' },
        lead:  { en: 'What this site is, where to open it, and how it was built.',
                 zh: '这个网站是什么、去哪儿打开、以及它是怎么搭起来的。' }
      },
      play: {
        title: { en: 'How to Play', zh: '使用指南' },
        lead:  { en: 'The site is a real terminal. These commands actually work.',
                 zh: '网站是一个真的终端。下面这些命令都能敲。' }
      },
      show: {
        title: { en: 'Interface Showcase', zh: '界面展示' },
        lead:  { en: 'What it looks like when you arrive — and the panels under the window.',
                 zh: '刚打开时的样子——以及窗口下面的那些面板。' }
      }
    },

    /* 附录三节 */
    app: {
      gal: {
        title: { en: 'ASCII Gallery', zh: 'ASCII 画廊' },
        lead:  { en: 'Drawings made out of characters. Every one of them can be opened on the site.',
                 zh: '用字符画出来的东西。每一张在站内都能单独打开。' }
      },
      idx: {
        title: { en: 'Asset Index', zh: '素材索引' },
        lead:  { en: 'Everything on the site, with the path that opens it.',
                 zh: '站内全部素材，以及打开它们的路径。' }
      },
      contact: {
        title: { en: 'Contact', zh: '联系我' },
        lead:  { en: 'Where to find me — and how to keep playing.',
                 zh: '怎么找到我——以及怎么接着玩。' }
      }
    }
  },

  /* ── 画廊：清单由 assets/ascii.js 自动生成 ───────────────────────── */
  gallery: {
    en: [
      '  {{g|----- gallery/ -----}}',
      '',
      '{{lib|}}',
      '',
      '  {{d|Use}} {{c|cat gallery/<file>}} {{d|to open one - the path includes the folder.}}',
      ''
    ],
    zh: [
      '  {{g|----- gallery/ -----}}',
      '',
      '{{lib|}}',
      '',
      '  {{d|输入}} {{c|cat gallery/<file>}} {{d|打开其中一张 —— 路径要带上文件夹名。}}',
      ''
    ]
  },

  /* ── ls 目录时的附注 ────────────────────────────────────────────
       outside = 在外面 ls 这个目录 · inside = 已经在里面 ls */
  lsnote: {
    photos: {
      outside: {
        en: '  {{d|street shots, film rolls, and one mirror selfie - type}} {{c|cd photos}} {{d|to go in.}}',
        zh: '  {{d|扫街、胶卷，还有一次对着玻璃的自拍 —— 输入}} {{c|cd photos}} {{d|进去看。}}'
      },
      inside: {
        en: '  {{d|street shots, film rolls, and one mirror selfie - type}} {{c|cd film}} {{d|to go deeper.}}',
        zh: '  {{d|扫街、胶卷，还有一次对着玻璃的自拍 —— 输入}} {{c|cd film}} {{d|再往下一层。}}'
      }
    },
    gallery: {
      outside: {
        en: '  {{d|ASCII sketches, grouped by kind - type}} {{c|cd gallery}} {{d|to go in.}}',
        zh: '  {{d|ASCII 素描，按类型分好了 —— 输入}} {{c|cd gallery}} {{d|进去看。}}'
      },
      inside: {
        en: '  {{d|Type}} {{c|cd life}} {{d|to go deeper.}}',
        zh: '  {{d|输入}} {{c|cd life}} {{d|去往下一层吧}}'
      }
    }
  },

  /* ── 开机日志 ─────────────────────────────────────────────────────── */
  bootlog: {
    /* 时间戳 / 内容 / 状态：拆成结构化数据，由 app.js 排成对齐的列。
       点号是「引导线」：数量由 app.js 按最长的一行算出来，
       填满文字和 ok 之间的空当，所以几行的 ok 正好排成一列。
       （原来这里写死了每行的点数，改成每行不一样就没法对齐了） */
    en: [
      { t: '[ 0.000 ]', what: 'booting ~/site' },
      { t: '[ 0.113 ]', what: 'kettle on' },
      { t: '[ 0.247 ]', what: 'loading {{c|profile.json}}', ok: 'ok' },
      { t: '[ 0.389 ]', what: 'loading {{c|README.md}}', ok: 'ok' },
      { t: '[ 0.650 ]', what: 'loading {{c|photos/ gallery/ notes.md}}', ok: 'ok' },
      { t: '[ 0.902 ]', what: 'hi.' }
    ],
    zh: [
      { t: '[ 0.000 ]', what: 'booting ~/site' },
      { t: '[ 0.113 ]', what: 'kettle on' },
      { t: '[ 0.247 ]', what: 'loading {{c|profile.json}}', ok: 'ok' },
      { t: '[ 0.389 ]', what: 'loading {{c|README.md}}', ok: 'ok' },
      { t: '[ 0.650 ]', what: 'loading {{c|photos/ gallery/ notes.md}}', ok: 'ok' },
      { t: '[ 0.902 ]', what: 'hi.' }
    ]
  },

  /* ── 开机白话 ─────────────────────────────────────────────────────── */
  boot: {
    en: [
      '',
      '{{p|}}  Hi. I\'m {{g|Jiarong}}. Welcome to my terminal.',
      '',
      '{{p|}}  I\'m a Mathematics & Computer Science student, and a keyboardist in a band.',
      '{{p|}}  I enjoy music and the process of making things—with my hands, a pen, a camera, and in code.',
      '',
      '{{p|}}  GTIIT & Technion, 2023 - 2027. Looking forward to my next step in graduate studies.',
      '',
      '',
      '{{profile}}',
      '{{p|}}  {{d|Type}} {{c|cat README.md}} {{d|for the manual.}}'
    ],
    zh: [
      '',
      '{{p|}}  (｡･∀･)ﾉﾞ嗨，我是{{g|佳蓉}}。欢迎来到我的终端。',
      '',
      '{{p|}}  主修数学与计算机科学，同时是一名乐队键盘手。',
      '{{p|}}  音乐、手工、摄影与代码——喜欢一切关于创造的事物。',
      '',
      '{{p|}}  GTIIT & Technion, 2023 - 2027。准备读研中。',
      '',
      '',
      '{{profile}}',
      '{{p|}}  {{d|输入}} {{c|cat README.md}} {{d|看使用说明。}}'
    ]
  },

  /* ── 命令 ─────────────────────────────────────────────────────────── */
  /* ── 读我：使用说明 + 内容简介 ─────────────────────────────────── */
  readme: {
    /* 只写常用几件事：命令清单、cd、探索指南、快捷键 */
    en: [
      '  {{g|----- README.md -----}}',
      '',
      '  {{d|A zsh-style terminal you can type into.}}',
      '  {{d|Everything below is a command — try them.}}',
      '',
      '  {{a|COMMON COMMANDS}}',
      '{{p|}}    {{c|help}}                 view all commands',
      '{{p|}}    {{c|about}}                about me',
      '{{p|}}    {{c|hobbies}}              daily hobbies',
      '{{p|}}    {{c|exp}}                  experiences',
      '{{p|}}    {{c|contact}}              how to reach me',
      '{{p|}}    {{c|whoami}}               one-line self intro',
      '{{p|}}    {{c|now}}                  what I am up to',
      '{{p|}}    {{c|ls}}                   list the current folder',
      '{{p|}}    {{c|tree}}                 the whole tree of the current path',
      '{{p|}}    {{c|cat <file>}}           read a file',
      '',
      '  {{a|HOW TO USE cd}}',
      '{{p|}}    {{c|cd /path/to/dir}}      change folder',
      /* ↓ 已下线的原文：cd ../.. / cd ~ / cd /gallery，取消注释可恢复
         '    {{c|cd ../..}}            two levels up',
         '    {{c|cd /gallery}}         from the root, no matter where you are',
         '    {{c|cd ~}}                back to ~/site', */
      '{{p|}}    {{c|cd ..}}                go back one level',
      '{{p|}}    {{c|cd}}                   back to ~/site',
      '',
      '  {{a|HOW TO EXPLORE}}',
      '{{p|}}    type {{c|ls}} or {{c|tree}} and see what is here',
      '{{p|}}    type half a name and press {{c|Tab}} - it completes a folder or a file',
      '{{p|}}    when you see a file you like, open it with {{c|cat <file>}}',
      '{{p|}}    {{c|cd}} changes the folder you are in ({{c|cd ..}} goes back up)',
      '',
      '  {{a|KEYS}}',
      '{{p|}}    {{c|Tab}}       complete a command name',
      '{{p|}}    {{c|↑ / ↓}}     browse command history',
      '{{p|}}    {{c|Ctrl+L}}    clear the screen',
      '{{p|}}    {{c|Esc}}       clear the current input',
      '',
      '  {{a|PRINTABLE DOSSIER}}',
      '{{p|}}    this whole site can be printed as an A4 PDF - {{u|dossier.html|dossier.html}}',
      '{{p|}}    it opens with the project itself, then a guide to the commands, the interface as it really looks, and the ASCII drawings',
      '{{p|}}    open it, press {{c|Ctrl+P}}, choose "Save as PDF"',
      '',
      '  {{a|TAB COMPLETION IN 30 SECONDS}}',
      '{{p|}}    type {{c|cat ga}} then press {{c|Tab}} → {{c|cat gallery/}} (the trailing slash means: folder)',
      '{{p|}}    press it again and you are one level deeper: {{c|cat gallery/game/}}',
      /* ↓ 已下线的原文：Tab 补全的其余说明，取消注释可恢复
         '    when several candidates match, they are all listed - press {{c|Esc}} to cancel',
         '    {{c|cat}} completes files and folders; {{c|tree}}, {{c|cd}} and {{c|ls}} complete folders only',
         '    the other commands ({{c|about}}, {{c|hobbies}}...) take no arguments - {{c|Tab}} just says so',
         '    matching is {{a|case-sensitive}}: {{c|cat R}} completes only {{c|README.md}}, {{c|cat r}} gives {{c|recital.txt}}',
         '    keep the {{a|extension}}: {{c|cat guitar.txt}} works, {{c|cat guitar}} does not', */
      '{{p|}}    after {{c|cd gallery}}, completion follows where you are: {{c|cat ba}} → {{c|cat balatro.txt}}',
      '',
      '  {{a|MOBILE}}',
      /* ↓ 已下线的原文：TREE 怎么用，取消注释可恢复
         '  {{a|HOW TO USE TREE}}',
         '    {{c|tree}}                 the whole directory tree',
         '    {{c|tree gallery}}         just the gallery/ level',
         '    {{c|tree gallery/life}}    just the gallery/life/ level',
         '    a leading {{c|./}} is fine ({{c|tree ./gallery}} works too)',
         '    {{c|tree}} takes a **folder** only - and {{c|Tab}} completes folders only',
         '    to open a file use {{c|cat gallery/game/balatro.txt}}',
         '    {{c|tree}} is read-only: it looks, it never changes the current directory', */
      '{{p|}}    You never have to type on a phone: the two buttons at the bottom open',
      '{{p|}}    the command list with the file tree, and your command history;',
      '{{p|}}    completion candidates pop up as you type.',
      '',
      '  {{d|Want my resume? Just email me!}}',
      '  {{d|Type}} {{c|contact}} {{d|to see how to reach me}}',
      ''
    ],
    zh: [
      '  {{g|----- README.md -----}}',
      '',
      '  {{d|一个可以敲命令的 zsh 终端。下面这些都是命令，敲敲看。}}',
      '',
      '  {{a|常用指令}}',
      '{{p|}}    {{c|help}}                 查看所有命令',
      '{{p|}}    {{c|about}}                关于我',
      '{{p|}}    {{c|hobbies}}              日常爱好',
      '{{p|}}    {{c|exp}}                  实习和活动经历',
      '{{p|}}    {{c|contact}}              怎么找到我',
      '{{p|}}    {{c|whoami}}               一句话自我介绍',
      '{{p|}}    {{c|now}}                  最近在干嘛',
      '{{p|}}    {{c|ls}}                   看当前目录有什么',
      '{{p|}}    {{c|tree}}                 打印当前路径的整棵目录树',
      '{{p|}}    {{c|cat <文件>}}           读取文件',
      '',
      '  {{a|cd 怎么用}}',
      '{{p|}}    {{c|cd /path/to/dir}}      进入指定目录',
      /* ↓ 已下线的原文：cd ../.. / cd ~ / cd /gallery，取消注释可恢复
         '    {{c|cd ../..}}            往上两层',
         '    {{c|cd /gallery}}         不管在哪，都从根目录算',
         '    {{c|cd ~}}                回到 ~/site', */
      '{{p|}}    {{c|cd ..}}                往上一层',
      '{{p|}}    {{c|cd}}                   回到 ~/site',
      '',
      '  {{a|探索指南}}',
      '{{p|}}    敲 {{c|ls}} 或 {{c|tree}}，看看这里都有什么',
      '{{p|}}    输入一半时按 {{c|Tab}}，系统会自动补齐文件夹或文件名',
      '{{p|}}    看到喜欢的文件，输入 {{c|cat <文件>}} 打开它',
      '{{p|}}    {{c|cd}} 切换你所在的目录（{{c|cd ..}} 往上一层）',
      '',
      '  {{a|快捷键}}',
      '{{p|}}    {{c|Tab}}       自动补全命令名',
      '{{p|}}    {{c|↑ / ↓}}     翻阅历史命令',
      '{{p|}}    {{c|Ctrl+L}}    清屏',
      '{{p|}}    {{c|Esc}}       清空当前输入',
      '',
      '  {{a|可打印版}}',
      '{{p|}}    整个网站可以打印成 A4 的 PDF —— {{u|dossier.html|dossier.html}}',
      '{{p|}}    里面有项目介绍、命令指南、界面实景，还有那些 ASCII 画',
      '{{p|}}    打开它，按 {{c|Ctrl+P}}，选「另存为 PDF」',
      '',
      '  {{a|TAB 补全怎么用}}',
      '{{p|}}    敲 {{c|cat ga}} 按 {{c|Tab}} → {{c|cat gallery/}}（末尾斜杠 = 这是个文件夹）',
      '{{p|}}    再按一次就进到这一层：{{c|cat gallery/game/}}',
      /* ↓ 已下线的原文：Tab 补全的其余说明，取消注释可恢复
         '    候选不止一个时会把候选都列出来，按 {{c|Esc}} 取消',
         '    {{c|cat}} 补文件和文件夹；{{c|tree}}、{{c|cd}}、{{c|ls}} 只补文件夹',
         '    其他命令（{{c|about}}、{{c|hobbies}}…）不接受参数，按 {{c|Tab}} 只会提示一句',
         '    补全{{a|区分大小写}}：{{c|cat R}} 只补 {{c|README.md}}，{{c|cat r}} 才是 {{c|recital.txt}}',
         '    文件名{{a|一定要带扩展名}}：{{c|cat guitar.txt}} 可以，{{c|cat guitar}} 不行', */
      '{{p|}}    {{c|cd gallery}} 之后，补全跟着当前目录走：{{c|cat ba}} → {{c|cat balatro.txt}}',
      '',
      '  {{a|移动端适配}}',
      /* ↓ 已下线的原文：TREE 怎么用，取消注释可恢复
         '  {{a|TREE 怎么用}}',
         '    {{c|tree}}                 整棵目录树',
         '    {{c|tree gallery}}         只看 gallery/ 这一层',
         '    {{c|tree gallery/life}}    只看 gallery/life/ 这一层',
         '    路径写不写 {{c|./}} 都行（{{c|tree ./gallery}} 一样能用）',
         '    {{c|tree}} 的参数只能是**文件夹**；按 {{c|Tab}} 时也只补文件夹',
         '    要看文件用 {{c|cat gallery/game/balatro.txt}}',
         '    {{c|tree}} 是只读的：它只看，不会改变当前目录', */
      '{{p|}}    手机上可以全程不打字：底部两个按钮，「面板」打开命令清单和文件树，',
      '{{p|}}    「历史」翻你敲过的命令；打字时还会弹出补全候选。',
      '',
      '  {{d|想看简历？发邮件给我吧！}}',
      '  {{d|输入}} {{c|contact}} {{d|看联系方式}}',
      ''
    ]
  },


  /* ── 开机自我介绍里的「标签 — 内容」两列 ────────────────────────────
     以前用固定空格对齐，窄屏一折行就乱了。现在拆成结构化数据，
     由 app.js 渲染成两列网格，任何宽度都对得齐。 */
  profile: {
    en: [
      { k: 'Programming',     v: '{{a|C}} · {{a|C++}} · {{a|Java}} · {{a|Python}}' },
      { k: '',                v: '{{a|MIPS}} · {{a|Game Boy Assembly (RGBDS)}}' },
      { k: 'Software & Tools', v: '{{a|Adobe Premiere Pro}} · {{a|Blender (basic modeling)}}' },
      { k: '',                v: '{{a|DaVinci Resolve (video editing)}}' },
      { k: 'Mail',            v: '{{m|liu_jiarong2027@163.com}}' }
    ],
    zh: [
      { k: '编程', v: '{{a|C}} · {{a|C++}} · {{a|Java}} · {{a|Python}}' },
      { k: '',      v: '{{a|MIPS}} · {{a|Game Boy 汇编（RGBDS）}}' },
      { k: '软件', v: '{{a|Adobe Premiere Pro}} · {{a|Blender（基础建模）}}' },
      { k: '',      v: '{{a|DaVinci Resolve（视频剪辑）}}' },
      { k: '邮箱', v: '{{m|liu_jiarong2027@163.com}}' }
    ]
  },
  commands: {

    about: {
      desc: { en: 'about me', zh: '关于我' },
      en: [
        '  {{g|----- ABOUT -----}}',
        '',
        '  {{g|Jiarong Liu}}  {{d|(刘佳蓉)}}',
        '  {{a|Mathematics with Computer Science}} {{d|(MCS)}}',
        '  {{a|GTIIT}} & {{a|Technion}} {{d|Joint Dual Degree, 2023 - 2027}}',
        '  Studying in {{c|Shantou}}, originally from {{c|Changzhou}}.',
        '',
        '  A bit of a goofball who\'s always up to some random, restless tinkering.',
        '  I constantly oscillate between rigorous mathematical proofs and the',
        '  "if it runs, it\'s good enough" school of coding. A special thanks to my',
        '  cat, {{g|Canon}}, for keeping me company through all those late nights',
        '  spent pulling my hair out.',
        '',
      '  {{d|More:}} {{c|hobbies}} · {{c|contact}}',
      ],
      zh: [
        '  {{g|----- 关于 -----}}',
        '',
        '  {{g|刘佳蓉}}  {{d|(Jiarong Liu)}}',
        '  {{a|数学与计算机科学}} {{d|(MCS)}}',
        '  {{a|GTIIT}} & {{a|Technion}} {{d|联合双学位，2023 - 2027}}',
        '  在{{c|汕头}}上学，是个{{c|常州}}人。',
        '',
        '  不太着调、总爱瞎折腾的贪玩鬼。',
        '  在严谨的数学证明和“能跑就行”的代码之间反复横跳。',
        '  感谢我家小猫{{g|佳能}}，在每一个头秃的深夜给予的陪伴。',
        '',
      '  {{d|继续看：}} {{c|hobbies}} · {{c|contact}}',
      ]
    },

//     cv: {
//       desc: { en: 'one page, printable', zh: '一页版，可打印' },
//       generated: 'cvDoc'
//     },

    exp: {
      desc: { en: 'experiences', zh: '实习和活动经历' },
      en: [
        '  {{g|----- EXPERIENCES -----}}',
        '',
        '  {{a|[01]}} {{g|Data Analysis Intern}} — {{c|Jiangsu Fengzhong Intelligent Equipment}}',
        '       {{d|2025.07 - 2025.08}}',
        '',
        '  {{a|[02]}} {{g|Mathematics Instructor}} — {{c|Longre (Changzhou) Foreign Language Training Center}}',
        '       {{d|2024.07 - 2024.09}}',
        '',
        '  {{a|[03]}} {{g|Band Member (Keyboard & Guitar)}} — {{c|GTIIT}}',
        '       {{d|2024.05 - 2026.07}}',
        '',
        '  {{d|Details on any of these:}} {{c|contact}}'
      ],
      zh: [
        '  {{g|----- 实习和活动经历 -----}}',
        '',
        '  {{a|[01]}} {{g|数据分析实习生}} —— {{c|江苏峰众智能设备}}',
        '       {{d|2025.07 - 2025.08}}',
        '',
        '  {{a|[02]}} {{g|数学培训讲师}} —— {{c|朗阁（常州）外语培训中心}}',
        '       {{d|2024.07 - 2024.09}}',
        '',
        '  {{a|[03]}} {{g|乐队成员（键盘 & 吉他）}} —— {{c|GTIIT}}',
        '       {{d|2024.05 - 2026.07}}',
        '',
        '  {{d|了解更多：}}{{c|contact}}'
      ]
    },

    hobbies: {
      desc: { en: 'daily hobbies', zh: '日常爱好' },
      en: [
        '  {{g|----- HOBBIES -----}}',
        '  {{d|> Some "unofficial" logs about me:}}',
        '',
        '{{e|}}  {{a|[01]}} Piano/Keyboard  Arranging pop & musicals. Currently obsessed with {{g|Fujii Kaze}}, {{g|Sheena Ringo}}, and {{g|Animenz}}.',
        '{{e|}}  {{a|[02]}} Guitar          Just enough for singing along and personal entertainment.',
        '{{e|}}  {{a|[03]}} Drawing         Started from an elective class. Now doodling whatever pops up in my journal.',
        '{{e|}}  {{a|[04]}} Crafts          Fabric, origami, and design. Open to exploring more mediums in the future.',
        '{{e|}}  {{a|[05]}} Visuals         Street photography with my long-time Sony {{g|α6400}}, and shooting film on an Olympus {{g|μ2}}. Really want to get into film developing.',
        '{{e|}}  {{a|[06]}} Sports          Into swimming (and actually swimming, not just splashing around). Thinking about picking up tennis next.',
        '{{e|}}  {{a|[07]}} Gaming          Light farming & roguelike player. Resident of {{g|Stardew Valley}}, occasional diver in {{g|Dave the Diver}}, and previously doing wild math in {{g|Balatro}}.',
        '{{e|}}  {{a|[08]}} Cinema          Enjoy documentaries, casual watches, and mind-bending films. Favorites this year: {{g|Paprika}} and {{g|Swing Girls}}.',
        '{{e|}}  {{a|[09]}} Canon           Yes, I have a cat. Her name is Canon.',
        ''
      ],
      zh: [
        '  {{g|----- 爱好 -----}}',
        '  {{d|> 关于我的一些非正式记录：}}',
        '',
        '{{e|}}  {{a|[01]}} 键盘与钢琴        改编流行乐与音乐剧，热爱“整活”。最近沉迷{{g|藤井风}}、{{g|椎名林檎}}和 {{g|Animenz}}。',
        '{{e|}}  {{a|[02]}} 吉他             弹唱水平，主打一个自娱自乐。',
        '{{e|}}  {{a|[03]}} 画画             从选修课入坑，喜欢在手帐里随写随画。',
        '{{e|}}  {{a|[04]}} 手工             布艺、折纸与设计，未来准备尝试更多新形式。',
        '{{e|}}  {{a|[05]}} 摄影与剪辑        扫街主力是陪了很久的 Sony {{g|α6400}}，用 Olympus {{g|μ2}} 拍胶片。想入坑胶片冲扫。',
        '{{e|}}  {{a|[06]}} 运动             喜欢游泳，真的不只是喜欢泡水，目前在考虑要不要学个网球。',
        '{{e|}}  {{a|[07]}} 游戏             轻度种田与肉鸽。常驻{{g|星露谷}}，偶尔在{{g|《潜水员戴夫》}}下海抓鱼，之前也在{{g|《小丑牌》}}里疯狂算牌。',
        '{{e|}}  {{a|[08]}} 影视             偏爱纪实、休闲和奇思妙想的电影。今年最喜欢{{g|《红辣椒》}}和{{g|《摇摆少女》}}。',
        '{{e|}}  {{a|[09]}} 佳能             是的，我养了只猫，名字就叫佳能。',
        ''
      ]
    },

    contact: {
      desc: { en: 'how to reach me', zh: '怎么找到我' },
      en: [
        '  {{g|----- CONTACT -----}}',
        '',
        '  {{d|Mail}}     {{m|liu_jiarong2027@163.com}}   {{d|(this one gets answered)}}',
        '  {{d|Where}}    {{c|Shantou}}, {{c|Guangdong}} / {{c|Changzhou}}, {{c|Jiangsu}}',
        '  {{d|Bilibili}} UID: 95889873  {{d|(occasionally upload some clips)}}',
        '  {{d|CV}}       {{d|[ Mini version here ]. Email me for the formal PDF.}}',
        '',
        '  {{d|Want to find me? Try}} {{c|pwd jiarong}}',
      ],
      zh: [
        '  {{g|----- 联系我 -----}}',
        '',
        '  {{d|邮箱}}   {{m|liu_jiarong2027@163.com}}   {{d|（这个会回）}}',
        '  {{d|坐标}}   广东{{c|汕头}} / 江苏{{c|常州}}',
        '  {{d|B站}}   UID：95889873            {{d|（偶尔发点东西）}}',
        '  {{d|简历}}   {{d|这里是 Mini 版履历；需要正式版 PDF 请私信邮箱。}}',
        '',
        '  {{d|想找到我？试试}} {{c|pwd jiarong}}',
      ]
    },

    whoami: {
      desc: { en: 'one-liner', zh: '一句话简介' },
      en: [
        '  {{g|----- WHO AM I -----}}',
        '  I\'m {{g|Jiarong}}. Majoring in Math & CS, minoring in instrument hauling, handcrafting, and cat maintenance. ',
        '  Exploring the unknown, continuously messing around.'
      ],
      zh: [
        '  {{g|----- 我是谁 -----}}',
        '  我是{{g|佳蓉}}。主修数学与计算机，辅修乐器搬运、手工制作与猫咪养护。',
        '  探索未知，持续折腾。'
      ]
    },

    now: {
      desc: { en: 'what I am up to', zh: '最近在干嘛' },
      en: [
        '  {{g|----- NOW -----}}',
        '',
        '  {{d|Applying}}     Grad programs in Math / Applied Math / CS, battling SOPs',
        '  {{d|Learning}}     Real Function, Theory of Computation...',
        '  {{d|Filling pits}} coding for fun, doodle design, 3D printing',
        '  {{d|Playing}}      "Satisfied", "No Way", "Better Man"',
        '  {{d|Updated}}      {{updated|}}'
      ],
      zh: [
        '  {{g|----- 现在 -----}}',
        '',
        '  {{d|在申请}}   数学 / 应用数学 / 计算机的研究生，肝文书中',
        '  {{d|在学}}     实变函数、计算理论......',
        '  {{d|在填坑}}   有趣的小程序、涂鸦设计、3D打印',
        '  {{d|在弹}}     《Satisfied》、《No Way》、《Better Man》',
        '  {{d|更新}}     {{updated|}}'
      ]
    },

    tree: {
      desc: { en: 'the whole tree of the current path', zh: '打印当前路径的整棵目录树' },
      en: [
        '  {{g|----- TREE -----}}',
        '',
        '  {{c|.}}',
//        '  ├── {{c|stage/}}',
        '  ├── {{c|README.md}}',
//        '  ├── {{c|made/}}',
        '{{lib|tree}}',
        '  └── {{c|notes.md}}'
      ],
      zh: [
        '  {{g|----- 目录树 -----}}',
        '',
        '  {{c|.}}',
//        '  ├── {{c|stage/}}',
        '  ├── {{c|README.md}}',
//        '  ├── {{c|made/}}',
        '{{lib|tree}}',
        '  └── {{c|notes.md}}'
      ]
    }
  },

  /* ── 简历：唯一来源（终端 cv 命令 + A4 打印页都由它生成） ──────────── */
//   cvDoc: {
//     name:    { en: 'Jiarong Liu', zh: '刘佳蓉' },
//     sub:     { en: 'Mathematics with Computer Science', zh: '数学与计算机科学' },
//     org:     { en: 'GTIIT & Technion — Sino-Israeli Joint Dual Degree', zh: 'GTIIT & Technion —— 中以联合双学位' },
//     years:   { en: '2023 - 2027', zh: '2023 - 2027' },
//     email:   { en: 'liu_jiarong2027@163.com', zh: 'liu_jiarong2027@163.com' },
//     phone:   { en: '-', zh: '-' },
//     /* 简历页照片：填上图片路径（例如 assets/img/portrait.jpg）就显示照片；
//        留空则显示首字母占位。以后换真照片，只改这一行。 */
//     cvPhoto: { en: '', zh: '' },
//     sections: [
//       {
//         title: { en: 'EDUCATION', zh: '教育' },
//         items: [
//           {
//             when: '2023 - 2027',
//             what: { en: 'GTIIT & Technion — Sino-Israeli Joint Dual Degree',
//                     zh: 'GTIIT & Technion —— 中以联合双学位' },
//             sub:  { en: 'BSc Mathematics and Applied Mathematics\nBSc Mathematics with Computer Science',
//                     zh: '理学学士 · 数学与应用数学\n理学学士 · 数学与计算机科学' }
//           }
//         ]
//       },
//       {
//         title: { en: 'EXPERIENCE', zh: '经历' },
//         items: [
//           {
//             when: '2025.07 - 2025.08',
//             what: { en: 'Jiangsu Fengzhong Intelligent Equipment Co., Ltd.',
//                     zh: '江苏峰众智能设备有限公司' },
//             role: { en: 'Data Analysis Intern', zh: '数据分析实习生' },
//             sub:  { en: 'Cleaned and verified business data, kept every dataset consistent, and produced the statistical reports behind daily operations.',
//                     zh: '清洗校验业务数据，保证每份数据集口径一致，再出支撑日常运营的统计报表。' }
//           },
//           {
//             when: '2024.07 - 2024.09',
//             what: { en: 'Longre (Changzhou) Foreign Language Training Center',
//                     zh: '朗阁（常州）外语培训中心' },
//             role: { en: 'Mathematics Training Instructor', zh: '数学培训讲师' },
//             sub:  { en: 'Taught mathematics to secondary students — lesson plans, exercises, homework, and feedback on what to fix next.',
//                     zh: '给中学生讲数学——备课、拆题、批作业，再把"该补哪一块"一条条讲回去。' }
//           }
//         ]
//       },
//       {
//         title: { en: 'ON STAGE', zh: '台上' },
//         items: [
//           {
//             when: '2024.05 - 2026.07',
//             what: { en: 'Band Member (Keyboard & Guitar) — GTIIT',
//                     zh: '乐队成员（键盘 & 吉他）—— GTIIT' },
//             sub:  { en: 'Four campus performances: keyboard on three of them, guitar on one. Audiences from 30 to 600 people. I also moved the instruments and worked the stage logistics.',
//                     zh: '四场校园演出：三场键盘，一场吉他。观众从 30 人到 600 人。乐器运输和舞台协调也是我做的。' }
//           }
//         ]
//       },
//       {
//         title: { en: 'PROGRAMMING', zh: '编程' },
//         tools: true,
//         items: [
//           { what: { en: 'C · C++ · Java · Python', zh: 'C · C++ · Java · Python' } },
//           { what: { en: 'MIPS · Game Boy Assembly (RGBDS)', zh: 'MIPS · Game Boy 汇编（RGBDS）' } }
//         ]
//       },
//       {
//         title: { en: 'SOFTWARE & TOOLS', zh: '软件' },
//         tools: true,
//         items: [
//           { what: { en: 'Adobe Premiere Pro', zh: 'Adobe Premiere Pro' } },
//           { what: { en: 'Blender (basic modeling)', zh: 'Blender（基础建模）' } },
//           { what: { en: 'DaVinci Resolve (video editing)', zh: 'DaVinci Resolve（视频剪辑）' } }
//         ]
//       }
//     ]
//   },

  /* ── 文件系统（ls / cat） ─────────────────────────────────────────── */
  files: {
    en: [
      '  total 4',
      '  -rw-r--r--   README.md         4.6K',
//       '  drwxr-xr-x   stage/',
//       '  drwxr-xr-x   made/',
      '  drwxr-xr-x   photos/',
      '  drwxr-xr-x   gallery/',
      '  -rw-r--r--   notes.md          1.6K',
      '',
      '  {{d|Use cat <file> to open one. For my resume, just email me.}}',
      ''
    ],
    zh: [
      '  total 4',
      '  -rw-r--r--   README.md         4.6K',
//       '  drwxr-xr-x   stage/',
//       '  drwxr-xr-x   made/',
      '  drwxr-xr-x   photos/',
      '  drwxr-xr-x   gallery/',
      '  -rw-r--r--   notes.md          1.6K',
      '',
      '  {{d|用 cat <file> 打开。想看简历的话，发邮件给我。}}',
      ''
    ]
  },

  catmap: {
    /* 中文输入别名已停用。下面带 /* 的行取消注释即可恢复 */
    'README.md':     'readme',
    /* '使用说明.md':    'readme', */
    /* '读我.md':        'readme', */
    /* 'resume.md':     'cv',   简历相关暂时不展示 */
    /* '简历.md':   'cv',   简历相关暂时不展示 */
    /* 'cv':        'cv',   简历相关暂时不展示 */
    /* exp 只是命令，没有对应的文件。旧的 stage.md / stage / 台上 别名保留在注释里，
       想让 cat stage.md 也能打开时取消注释即可 */
    /* 'stage.md':  'exp', */
    /* 'stage':     'exp', */
    /* '台上':       'exp', */
    /* 'made' 入口暂时不展示，取消这两行注释即可恢复 */
    /* 'made/':     'hobbies', */
    'photos':    'photos',
    'photos/':   'photos',
    'gallery':            'gallery',
    'gallery/':           'gallery',
    /* '画廊':                'gallery', */
    /* '画廊/':               'gallery', */
    /* 'gallery/guitar.txt': 'gallery:guitar',   ← 素材库有子目录了，这些旧路径键停用 */
    /* 'gallery/swim.txt':   'gallery:swim', */
    /* 'gallery/cat.txt':    'gallery:cat', */
    /* '画廊/吉他.txt':       'gallery:guitar', */
    /* '画廊/游泳.txt':       'gallery:swim', */
    /* '画廊/猫.txt':         'gallery:cat', */
    /* 裸文件名也能直接打开 */
    'guitar.txt':  'gallery:guitar.txt',
    'swim.txt':    'gallery:swim.txt',
    'cat.txt':     'gallery:cat.txt',
    /* '吉他.txt':     'gallery:guitar', */
    /* '游泳.txt':     'gallery:swim', */
    /* '猫.txt':       'gallery:cat', */
    'notes.md':  'notes'
    /* '手帐.md':    'notes' */
  },

  photos: {
    en: [
      '  {{g|----- photos/ -----}}',
      '',
      '  {{c|film/}}       {{d|street shots, film rolls, and one mirror selfie}}',
      '  {{c|shows/}}      {{d|backstage, a recital, the band, and a concert}}',
      '  {{c|cat/}}        {{d|the cat - in a box, with a guest, stretching in the afternoon}}',
      '',
      '{{lib|photos}}',
      '',
      '  {{d|All ASCII for now - the photos themselves are still being sorted.}} {{c|hobbies}}',
      ''
    ],
    zh: [
      '  {{g|----- photos/ -----}}',
      '',
      '  {{c|film/}}       {{d|扫街、胶卷，还有一次对着玻璃的自拍}}',
      '  {{c|shows/}}      {{d|候场、独奏会、乐队，还有音乐会}}',
      '  {{c|cat/}}        {{d|猫：钻纸箱、来做客、午后伸懒腰}}',
      '',
      '{{lib|photos}}',
      '',
      '  {{d|目前都是 ASCII 版本，真正的照片还在整理：}}{{c|hobbies}}',
      ''
    ]
  },

  notes: {
    en: [      '  {{g|----- notes.md -----}}',
      '',
      '  {{a|2026.11.23}}  {{d|the CV reached its seventh draft — finally done}}',
      '  {{a|2026.11.16}}  {{d|the practice room light stayed on late, and that is when ideas come}}',
      '  {{a|2026.11.09}}  {{d|Canon fell asleep on the laptop again and sent my friends a bunch of nonsense messages}}',
      '  {{a|2026.11.02}}  {{d|the polymer clay dried overnight and finally hardened into shape}}',
      '  {{a|2026.10.26}}  {{d|up the mountain! so many temple cats, so lucky, and the weather was just right}}',
      '  {{a|2026.10.24}}  {{d|new strings on the guitar — the feel is so much better, will buy again}}',
      '  {{a|2026.10.15}}  {{d|preparing my application materials lately — so anxious, but slowly, slowly}}',
      '  {{a|2026.10.05}}  {{d|went to a Latin jazz trio gig — the drummer\'s solo was exquisite}}',
      '  {{a|2026.09.27}}  {{d|the show went perfectly — the room felt better than I expected}}',
      ''
    ],
    zh: [      '  {{g|----- notes.md -----}}',
      '',
      '  {{a|2026.11.23}}  {{d|文书改到第七版，终于完工啦}}',
      '  {{a|2026.11.16}}  {{d|琴房的灯亮到很晚，是赋予灵感的时刻}}',
      '  {{a|2026.11.09}}  {{d|佳能又在电脑上睡觉，给朋友们发了一堆莫名其妙的消息}}',
      '  {{a|2026.11.02}}  {{d|石塑粘土晾了一夜，终于风干成型了}}',
      '  {{a|2026.10.26}}  {{d|上山！看到好多寺庙原生小猫，好灵，天气也正好}}',
      '  {{a|2026.10.24}}  {{d|给吉他换了套弦，手感真好，会回购}}',
      '  {{a|2026.10.15}}  {{d|最近一直在准备申请材料，好焦虑，慢慢来吧}}',
      '  {{a|2026.10.05}}  {{d|去看了拉丁爵士三重奏，鼓手的 solo 太精妙了}}',
      '  {{a|2026.09.27}}  {{d|演出圆满完成，现场氛围出乎意料的好}}',
      ''
    ]
  },

  /* 快捷键面板下方一行：标题栏圆点的说明 */
  keysNote: {
    en: [
      { dot: 'r', text: 'clear screen', kbd: 'Ctrl+L' },
      { dot: 'y', text: 'collapse the window', kbd: 'Ctrl+Shift+3' },
      { dot: 'g', text: 'change accent', kbd: 'Ctrl+Shift+4' },
      { kbd: 'Ctrl+Shift+1', text: 'English' },
      { kbd: 'Ctrl+Shift+2', text: 'Chinese' }
    ],
    zh: [
      { dot: 'r', text: '清屏', kbd: 'Ctrl+L' },
      { dot: 'y', text: '收起窗口', kbd: 'Ctrl+Shift+3' },
      { dot: 'g', text: '换强调色', kbd: 'Ctrl+Shift+4' },
      { kbd: 'Ctrl+Shift+1', text: '英文' },
      { kbd: 'Ctrl+Shift+2', text: '中文' }
    ]
  },

  notfound: {
    en: [
      '  {{a|zsh: command not found:}} {{g|%CMD%}}',
      '  {{d|Try}} {{c|help}}{{d|, or press}} {{c|Tab}} {{d|to complete.}}'
    ],
    zh: [
      '  {{a|zsh: command not found:}} {{g|%CMD%}}',
      '  {{d|敲}} {{c|help}} {{d|看看能用的命令，或者按}} {{c|Tab}} {{d|键自动补全。}}'
    ]
  },

  catusage: {
    en: [ '  {{a|usage: cat <file>}}   {{d|example: cat README.md}}' ],
    zh: [ '  {{a|用法：cat <file>}}   {{d|例如：cat README.md}}' ]
  },

  catmissing: {
    en: [
      '  {{a|cat:}} {{g|%FILE%}} {{a|: No such file or directory}}',
      '  {{d|Use}} {{c|ls}} {{d|to see what is here, or}} {{c|Tab}} {{d|to complete a name.}}'
    ],
    zh: [
      '  {{a|cat:}} {{g|%FILE%}} {{a|: No such file or directory}}',
      '  {{d|用}} {{c|ls}} {{d|看看这里有什么，或者按}} {{c|Tab}} {{d|键自动补全文件名。}}'
    ]
  },

  pwd: {
    /* 两行的描述列必须起始于同一列：
       `/home/bed/jiarong` = 17 字符 + 3 空格 = 20
       `/dream/jiarong`   = 14 字符 + 6 空格 = 20  ← 用 7 空格会右移 8.4px */
    en: [
      '  {{c|/home/bed/jiarong}}   {{d|on earth/china}}',
      '  {{c|/dream/jiarong}}      {{d|sometimes, in dream}}'
    ],
    zh: [
      '  {{c|/home/bed/jiarong}}   {{d|在 earth/china}}',
      '  {{c|/dream/jiarong}}      {{d|有时候在 dream 里}}'
    ]
  },

  /* ── 快捷键图 ─────────────────────────────────────────────────────── */
  keys: {
    en: [
      ['+------+', '|  ^   |', '+------+', 'previous command'],
      ['+------+', '|  v   |', '+------+', 'next command'],
      ['+------+', '|  Tab |', '+------+', 'complete command'],
      ['+------+', '| Enter|', '+------+', 'run command'],
      ['+------+', '|Ctrl+L|', '+------+', 'clear screen'],
      ['+------+', '|  Esc |', '+------+', 'clear input']
    ],
    zh: [
      ['+------+', '|  ^   |', '+------+', '上一条命令'],
      ['+------+', '|  v   |', '+------+', '下一条命令'],
      ['+------+', '|  Tab |', '+------+', '自动补全命令名'],
      ['+------+', '| Enter|', '+------+', '执行命令'],
      ['+------+', '|Ctrl+L|', '+------+', '清屏'],
      ['+------+', '|  Esc |', '+------+', '清空输入']
    ]
  },

  /* ── 移动端：命令抽屉 / 补全候选 / 历史 ───────────────────────────── */
  mobile: {
    cmds:      { en: 'commands',        zh: '命令' },
    files:     { en: 'files here',      zh: '这里的文件' },
    hist:      { en: 'history',         zh: '历史命令' },
    title:     { en: 'command panel',   zh: '命令面板' },
    histTitle: { en: 'command history', zh: '历史命令' },
    up:        { en: 'up one level',    zh: '往上一层' },
    empty:     { en: 'nothing here yet', zh: '这里还是空的' },
    close:     { en: 'close',           zh: '关闭' },
    panel:     { en: 'panel',           zh: '面板' },
    histBtn:   { en: 'history',         zh: '历史' },
    needsArg:  { en: 'needs a path',    zh: '要带路径' },
    /* 抽屉里那几条没有 desc 的命令，单独给一句说明 */
    cmdHint: {
      cd:    { en: 'change folder', zh: '切换目录' },
      help:  { en: 'all commands',  zh: '所有命令' },
      ls:    { en: 'list folder',   zh: '列出目录' },
      cat:   { en: 'read a file',   zh: '读取文件' },
      clear: { en: 'clear screen',  zh: '清屏' },
      date:  { en: 'current time',  zh: '当前时间' },
      pwd:   { en: 'current path',  zh: '当前路径' }
    }
  }
};
