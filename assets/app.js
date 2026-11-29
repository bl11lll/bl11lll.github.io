/* ==========================================================================
   app.js — 终端引擎
   --------------------------------------------------------------------------
   读 window.SITE，渲染到终端。所有文案都在 content.js 里。
   ========================================================================== */

(function(){
  "use strict";

  var S = window.SITE;

  /* ── 当前目录（cd）──────────────────────────────────────────────────
     原始终端逻辑：提示符跟着当前目录走，路径都相对它解析。
     CWD 是相对站点根 ~/site 的路径：'' = 根，'gallery/life' = gallery/life。*/
  var CWD = '';

  /* 提示符：~/site % / ~/site/gallery %
     窄屏（≤639px，跟 CSS 的移动端断点一致）路径太长时截成 …/life %，
     免得提示符把输入框挤没了。 */
  var NARROW_MAX = 640;
  function isNarrow(){
    return (window.innerWidth || 9999) <= NARROW_MAX;
  }
  function currentPrompt(){
    var base = '~/site';
    if(CWD){
      base = base + '/' + CWD;
      if(isNarrow()){
        /* 只留最后一段：~/site/gallery/life → …/life */
        var segs = CWD.split('/');
        if(segs.length > 1){
          base = '…/' + segs[segs.length - 1];
        }else{
          base = '…/' + segs[0];
        }
      }
    }
    return base + ' %';
  }
  /* 把用户敲的路径解析成**相对站点根**的绝对路径（相对当前目录）。
     '/gallery' 从根算，'gallery' 从当前目录算，'..' 往上一层。 */
  function absPath(p){
    var s = String(p == null ? '' : p).trim();
    var base = '';
    if(s.charAt(0) === '/'){ base = ''; s = s.replace(/^\/+/, ''); }
    else { base = CWD; }
    if(s === ''){ return base; }
    var parts = (base ? base.split('/') : []);
    var segs = s.split('/');
    for(var i = 0; i < segs.length; i++){
      var seg = segs[i];
      if(seg === '' || seg === '.'){ continue; }
      if(seg === '..'){ parts.pop(); continue; }
      parts.push(seg);
    }
    return parts.join('/');
  }

  /* ── DOM ─────────────────────────────────────────────────────────── */
  var screenEl   = document.getElementById('screen');
  var contentEl  = document.getElementById('content');
  var formEl     = document.getElementById('form');
  var inputEl    = document.getElementById('cmd');
  var measureEl  = document.getElementById('measure');
  var cursorEl   = document.getElementById('cursor');
  var logEl      = document.getElementById('log');
  var titleEl    = document.getElementById('titlebar-title');
  var promptEl   = document.getElementById('prompt');
  var hintEl     = document.getElementById('hint');
  var logHeadEl  = document.getElementById('log-head');
  var logSubEl   = document.getElementById('log-sub');
  var keysHeadEl = document.getElementById('keys-head');
  var keysSubEl  = document.getElementById('keys-sub');
  var keysEl     = document.getElementById('keys-grid');
  var keysNoteEl = document.getElementById('keys-note');
  var terminalEl = document.getElementById('terminal');
  var cmdbarEl   = document.getElementById('cmdbar');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 标记解析：{{g|文字}} {{a|}} {{c|}} {{d|}} {{m|}} {{u|地址|文字}} ── */
  var MARK = /\{\{([gacdmetuy])\|([\s\S]*?)\}\}/g;
  var MARK_CLS = { g:'c-green', a:'c-amber', c:'c-cyan', d:'c-dim', t:'c-tiny', y:'c-tiny-c' };

  function parse(text){
    var segs = [];
    var last = 0, m;
    MARK.lastIndex = 0;
    while((m = MARK.exec(text)) !== null){
      if(m.index > last){ segs.push({t:text.slice(last, m.index), c:''}); }
      var kind = m[1], body = m[2];
      if(kind === 'u'){
        var p = body.split('|');
        segs.push({t: p.length > 1 ? p.slice(1).join('|') : p[0], c:'c-link', href:p[0]});
      } else if(kind === 'm'){
        segs.push({t: body, c:'c-mail', href:'mailto:' + body});
      } else {
        segs.push({t: body, c: MARK_CLS[kind] || ''});
      }
      last = m.index + m[0].length;
    }
    if(last < text.length){ segs.push({t:text.slice(last), c:''}); }
    return segs;
  }

  /* 「更新」日期 = **站点文件自己的最后修改时间 − 5 天**。
     用 `document.lastModified`（来自 HTTP 的 Last-Modified —— 服务器/文件的时间，
     **不是访客电脑的日期**），所以访客把系统时间改成 1988 也影响不到它。
     取不到就回退到写死的日期。 */
  var UPDATED_FALLBACK = '2026-11-23';
  function updatedDate(){
    var t = 0;
    try{ t = (document.lastModified ? Date.parse(document.lastModified) : 0); }catch(e){ t = 0; }
    if(!t || isNaN(t)){ return UPDATED_FALLBACK; }
    var d = new Date(t - 5 * 24 * 3600 * 1000);
    /* 用 UTC 取年月日：不受访客所在时区影响 */
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
    return y + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }
  /* 把 {{updated|}} 换成算出来的日期（数组和字符串都处理） */
  function fillDynamic(v){
    if(typeof v === 'string'){ return v.replace(/\{\{updated\|\}\}/g, updatedDate()); }
    if(Array.isArray(v)){ return v.map(fillDynamic); }
    return v;
  }

  function L(key){
    var parts = String(key).split('.');
    var v = S, i;
    for(i = 0; i < parts.length; i++){
      if(v === null || v === undefined){ return ''; }
      v = v[parts[i]];
    }
    if(v && typeof v === 'object'){ return fillDynamic(v[S.lang] || v.en || ''); }
    return fillDynamic(v || '');
  }
  function cmdText(name){
    var c = S.commands[name];
    if(!c) return [];
    return fillDynamic(c[S.lang] || c.en || []);
  }
  function cmdDesc(name){
    var c = S.commands[name];
    if(!c || !c.desc) return '';
    return c.desc[S.lang] || c.desc.en || '';
  }

  /* ── ASCII 素材库 ────────────────────────────────────────────────────
     素材住在 assets/ascii.js —— 由「素材库\build-assets.ps1」从
     素材库\素材\*.txt 自动生成。所以加新素材**不用改任何代码**。 */
  function libItems(){
    var lib = window.ASCII_LIB;
    return (lib && lib.items) ? lib.items : [];
  }
  /* 素材头写 hidden=1 的素材：**完全不出现在**画廊清单、目录树和 Tab 补全里，
     cat 也打不开（当作不存在）。hobbies 用的是 libFind()，不受影响。*/
  function libVisibleItems(){
    var items = libItems();
    var out = [];
    for(var i=0;i<items.length;i++){
      if(items[i].hidden){ continue; }
      out.push(items[i]);
    }
    return out;
  }
  function libFind(key){
    if(!key){ return null; }
    /* 文件名**一定要带扩展名** —— cat guitar.txt 可以，cat guitar 不行。
       所以这里按原样比对，只认带 .txt 的写法。 */
    var k = String(key).trim();
    if(k.slice(-4) !== '.txt'){ return null; }
    /* 只认英文路径。
       支持三种写法：
         cat tomb_raider                  —— 文件名 / id
         cat game/tomb_raider             —— 子目录 + 文件名
         cat gallery/game/tomb_raider.txt —— 完整路径 */
    var items = libItems();
    for(var i=0; i<items.length; i++){
      var it = items[i];
      if(String(it.path || '') === k){ return it; }                      /* gallery/life/guitar.txt */
      if(it.sub && (String(it.sub) + '/' + String(it.file)) === k){ return it; }   /* life/guitar.txt */
      if(String(it.file || '') === k){ return it; }                      /* guitar.txt */
      /* 中文书名不再当命令；
         中文书名只用于画廊清单的显示，不影响使用。 */
      /* if(it.title && it.title.zh && String(it.title.zh).toLowerCase() === k){ return it; } */
      if(it.aliases){
        for(var a=0; a<it.aliases.length; a++){
          if(String(it.aliases[a]).toLowerCase() === k){ return it; }
        }
      }
    }
    return null;
  }
  /* ASCII 素材库的**标题一律英文**，但**注解（讲解）跟着界面语言走**。
     —— 清单第一列是文件名（英文），图下那行讲解在中文界面显示中文。
     想把标题也改成随语言：把 libTitle() 换回 S.lang === 'zh' 判断即可
     （素材库的中文标题 / 中文注解都还在 assets/ascii.js 里，没删）。 */
  function libNote(it){
    if(!it){ return ''; }
    if(S.lang === 'zh'){ return (it.note && it.note.zh) || (it.title && it.title.zh) || ''; }
    return (it.note && it.note.en) || (it.title && it.title.en) || '';
  }
  function libTitle(it){
    if(!it){ return ''; }
    return (it.title && it.title.en) || it.id;
  }

  /* 画廊清单：按目录分组（gallery/game、gallery/movie…） */
  /* 目录顺序是固定的，不按字母序 */
  var SUB_ORDER = {
    'photos': ['film', 'shows', 'cat'],
    'gallery': ['game', 'movie', 'life']
  };
  function subRank(root, sub){
    var ord = SUB_ORDER[root] || [];
    var i = ord.indexOf(sub);
    return (i < 0) ? 100 + ord.length : i;
  }
  function libGroups(rootFilter){
    var items = libVisibleItems();
    var map = {}, order = [];
    items.forEach(function(it){
      if(rootFilter && (it.root || '') !== rootFilter){ return; }
      var gk = (it.root || '') + (it.sub ? '/' + it.sub : '');
      if(!map[gk]){ map[gk] = { key: gk, root: it.root || '', sub: it.sub || '', items: [] }; order.push(gk); }
      map[gk].items.push(it);
    });
    order.sort(function(a, b){
      var ga = map[a], gb = map[b];
      if(ga.root !== gb.root){
        var ra = (ga.root === 'photos') ? 0 : (ga.root === 'gallery') ? 1 : 2;
        var rb = (gb.root === 'photos') ? 0 : (gb.root === 'gallery') ? 1 : 2;
        if(ra !== rb){ return ra - rb; }
        return ga.root < gb.root ? -1 : 1;
      }
      var ka = subRank(ga.root, ga.sub), kb = subRank(gb.root, gb.sub);
      if(ka !== kb){ return ka - kb; }
      return a < b ? -1 : (a > b ? 1 : 0);
    });
    return order.map(function(k){ return map[k]; });
  }
  function galleryRows(rootFilter){
    var groups = libGroups(rootFilter);
    var rows = [];
    groups.forEach(function(g){
      if(g.sub){ rows.push('  {{c|' + g.sub + '/}}'); }
      /* 清单只列文件名，不带批注 */
      g.items.forEach(function(it){
        rows.push('    {{c|' + it.file + '}}');
      });
    });
    return rows;
  }
  function galleryList(){
    var src = L('gallery');
    var rows = galleryRows('gallery');
    var out = [];
    src.forEach(function(line){
      if(line === '{{lib|}}'){ out = out.concat(rows); }
      else { out.push(line); }
    });
    return out;
  }
  /* cat photos：子目录说明 + photos/ 下的素材清单 */
  function photosList(){
    var src = L('photos');
    var rows = galleryRows('photos');
    var out = [];
    src.forEach(function(line){
      if(line === '{{lib|photos}}'){ out = out.concat(rows); }
      else { out.push(line); }
    });
    return out;
  }
  function galleryArt(it){
    var out = ['  {{g|----- ' + (it.path || ('gallery/' + it.file)) + ' -----}}', ''];
    /* 宽素材（戴夫 / 星露谷 / 小丑牌）直接显示，不逐字打印 */
    out = out.concat(artBlock(it.lines, '    ', { cls: it.wide ? 'artwrap' : '', instant: !!it.wide }));
    out.push('');
    out.push('    ' + '{{d|' + libNote(it) + '}}');
    if(it.src){ out.push('    ' + '{{d|src: ' + it.src + '}}'); }
    out.push('');
    return out;
  }
  function asciiList(){
    /* `ascii` 指令已下线 —— 素材清单改由 `cat gallery` 呈现。
       这段保留只为将来万一要恢复，一行注释即可接回去。 */
    var items = libItems();
    var out = ['  {{g|----- ' + (S.lang === 'zh' ? 'ASCII 素材库' : 'ASCII LIBRARY') + ' -----}}', ''];
    items.forEach(function(it){
      var pad = '';
      for(var i=it.id.length; i<18; i++){ pad += ' '; }
      out.push('  {{c|' + it.id + '}}' + pad + '{{d|' + libTitle(it) + '}}' + '  ' + '{{a|' + it.w + '×' + it.h + '}}');
    });
    out.push('');
    out.push('  ' + (S.lang === 'zh'
      ? '{{d|共 ' + items.length + ' 张 · 用 cat <id> 打开}}'
      : '{{d|' + items.length + ' pieces - open one with cat <id>}}'));
    out.push('');
    return out;
  }
  /* tree 里的素材部分：按 root / sub 分层渲染
     photos/
       ├── film/
       │   ├── tree.txt
     gallery/
       ├── game/
       │   └── ...
  目录顺序固定 photos → gallery。 */
  function libTreeRows(){
    var items = libVisibleItems();
    var roots = {}, rootOrder = [];
    items.forEach(function(it){
      var r = it.root || '';
      if(!roots[r]){ roots[r] = { subs: {}, order: [], files: [] }; rootOrder.push(r); }
      var g = roots[r];
      if(it.sub){
        if(!g.subs[it.sub]){ g.subs[it.sub] = []; g.order.push(it.sub); }
        g.subs[it.sub].push(it);
      } else {
        g.files.push(it);
      }
    });
    /* photos 在前，gallery 在后，其余按字母 */
    rootOrder.sort(function(a, b){
      var order = { 'photos': 0, 'gallery': 1 };
      var oa = (a in order) ? order[a] : 2, ob = (b in order) ? order[b] : 2;
      if(oa !== ob){ return oa - ob; }
      return a < b ? -1 : (a > b ? 1 : 0);
    });
    var rows = [];
    rootOrder.forEach(function(r, ri){
      /* 素材树后面还跟着 notes.md（content.js 的 tree 区块），
         所以这里的根目录**都不是最后一项** —— 竖线要一直连到 notes.md。*/
      var lastRoot = false;
      var g = roots[r];
      /* 这一层往下用的前缀：最后一个用空格，其余用竖线 */
      var p1 = '  ' + (lastRoot ? '    ' : '│   ');
      rows.push('  ' + (lastRoot ? '└──' : '├──') + ' {{c|' + r + '/}}');
      var kids = [];
      g.order.sort(function(a, b){
        var ka = subRank(r, a), kb = subRank(r, b);
        if(ka !== kb){ return ka - kb; }
        return a < b ? -1 : (a > b ? 1 : 0);
      });
      g.order.forEach(function(sub){ kids.push({ sub: sub, items: g.subs[sub] }); });
      g.files.forEach(function(it){ kids.push({ file: it }); });
      kids.forEach(function(k, ki){
        var lastKid = (ki === kids.length - 1);
        var p2 = p1 + (lastKid ? '    ' : '│   ');
        if(k.sub){
          rows.push(p1 + (lastKid ? '└──' : '├──') + ' {{c|' + k.sub + '/}}');
          k.items.forEach(function(it, ii){
            var lastFile = (ii === k.items.length - 1);
            rows.push(p2 + (lastFile ? '└──' : '├──') + ' {{c|' + it.file + '}}');
          });
        } else {
          rows.push(p1 + (lastKid ? '└──' : '├──') + ' {{c|' + k.file.file + '}}');
        }
      });
    });
    return rows;
  }
  /* treeRowsIn(dir)：列出某个文件夹下面的子文件夹和文件 */
  function treeRowsIn(dir){
    dir = normDir(dir);
    /* 隐藏素材不出现在树里（和 ls / Tab 一致） */
    var items = libVisibleItems().filter(function(it){
      var p = String(it.path || '');
      return p.indexOf(dir + '/') === 0;
    });
    /* tree 的参数应该是**文件夹**；给了一个文件就直说，别装成「空文件夹」*/
    var isFile = false;
    var all = libItems();
    for(var fi = 0; fi < all.length; fi++){
      if(String(all[fi].path || '') === dir){ isFile = true; break; }
    }
    if(isFile){
      return ['  {{c|' + dir + '}}  ' + (S.lang === 'zh'
        ? '{{d|这是个文件，不是文件夹 —— 用}} {{c|cat ' + dir + '}} {{d|打开它}}'
        : '{{d|is a file, not a folder - open it with}} {{c|cat ' + dir + '}}')];
    }
    var out = ['  {{g|----- ' + dir + '/ -----}}', ''];
    if(!items.length){
      var exists = !!fsIsDir(dir);
      out.push('  ' + (S.lang === 'zh'
        ? (exists ? '{{d|(这是个空文件夹)}}' : '{{d|(没有这个文件夹)}}')
        : (exists ? '{{d|(this folder is empty)}}' : '{{d|(no such folder)}}')));
      out.push('');
      return out;
    }
    var bySub = {}, subOrder = [], rootFiles = [];
    items.forEach(function(it){
      var rest = String(it.path).slice(dir.length + 1);
      var parts = rest.split('/');
      if(parts.length === 1){ rootFiles.push(it.file); }
      else {
        var sub = parts[0];
        if(!bySub[sub]){ bySub[sub] = []; subOrder.push(sub); }
        bySub[sub].push(parts.slice(1).join('/'));
      }
    });
    var rk = String(dir).split('/')[0];
    subOrder.sort(function(a, b){
      var ka = subRank(rk, a), kb = subRank(rk, b);
      if(ka !== kb){ return ka - kb; }
      return a < b ? -1 : (a > b ? 1 : 0);
    });
    var rows = [];
    subOrder.forEach(function(sub, si){
      var lastSub = (si === subOrder.length - 1) && !rootFiles.length;
      var p2 = lastSub ? '      ' : '  │   ';
      rows.push((lastSub ? '  └── ' : '  ├── ') + '{{c|' + sub + '/}}');
      bySub[sub].forEach(function(f, i){
        var last = (i === bySub[sub].length - 1);
        rows.push(p2 + (last ? '└── ' : '├── ') + '{{c|' + f + '}}');
      });
    });
    rootFiles.forEach(function(f, i){
      var last = (i === rootFiles.length - 1);
      rows.push('  ' + (last ? '└── ' : '├── ') + '{{c|' + f + '}}');
    });
    out = out.concat(rows);
    out.push('');
    return out;
  }
  function treeLines(dir){
    /* tree 只看**当前路径** —— 打印**当前文件夹**下面那整棵目录树
       （不是从根目录开始）。
       `tree <dir>`（看某个指定文件夹）这个功能已下线，
       原文保留在下面，取消注释即可恢复。 */
    dir = (dir || '').trim();
    /* ↓↓↓ 已下线的旧功能：`tree <dir>` —— 注释掉，不删
    if(dir){
      var oldTarget = absPath(dir);
      if(fsFileAt(oldTarget)){
        return ['  {{c|' + oldTarget + '}}  ' + (S.lang === 'zh'
          ? '{{d|这是个文件，不是文件夹 —— 用}} {{c|cat ' + oldTarget + '}} {{d|打开它}}'
          : '{{d|is a file, not a folder - open it with}} {{c|cat ' + oldTarget + '}}')];
      }
      if(oldTarget){ return treeRowsIn(oldTarget); }
    }
    ↑↑↑ 已下线的旧功能 */
    var target = CWD;
    if(target){ return treeRowsIn(target); }
    var src = cmdText('tree');
    var rows = libTreeRows();
    var out = [];
    src.forEach(function(line){
      if(line === '{{lib|tree}}'){ out = out.concat(rows); }
      else { out.push(line); }
    });
    return out;
  }

  /* ── 打印引擎 ────────────────────────────────────────────────────── */
  var fast = false;
  /* 「进入界面」的记忆：开机动画**只在进入界面时播一次**，
     之后切换语言**一律不再重播**。
     刷新页面 = 一次新的进入 → 又会播。
     必须是内存变量 —— 用 localStorage 的话刷新就不播了，跟「每次进入只播一次」相反。 */
  var introPlayed = false;
  var booting = false;      /* 正在跑开机动画 */
  var bootSkip = false;     /* 用户在开机动画里按了键 → 本次跳过 */
  var pending = 0;
  var suppressLog = false;   /* 整屏重绘时不要把历史命令再记一遍日志 */

  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }

  function scrollBottom(){
    window.requestAnimationFrame(function(){ screenEl.scrollTop = screenEl.scrollHeight; });
  }

  function buildSeg(sp, text){
    var el;
    if(sp.href){
      el = document.createElement('a');
      el.href = sp.href;
      el.className = sp.c || 'c-link';
      if(sp.href.indexOf('mailto:') === 0){
        el.className = 'c-mail';
      }else{
        el.target = '_blank';
        el.rel = 'noopener';
      }
    }else{
      el = document.createElement('span');
      if(sp.c){ el.className = sp.c; }
    }
    el.textContent = text;
    return el;
  }

  function newLine(cls){
    var el = document.createElement('div');
    el.className = 'ln' + (cls ? ' ' + cls : '');
    contentEl.appendChild(el);
    scrollBottom();
    return el;
  }

  function typeLine(item, speed){
    if(item && item.artgroup){ return typeArtGroup(item.artgroup, speed); }
    var isArt = (typeof item === 'object' && item !== null && item.art);
    var rawText = isArt ? '' : String(item);
    /* {{e|}} = 条目行：描述列固定在第 23 列，浏览器自动折行也回到这一列 */
    var isEntry = rawText.indexOf('{{e|}}') >= 0;
    var el = newLine(isArt ? ('art' + (item.cls ? ' ' + item.cls : '')) : (isEntry ? 'entry' : ''));

    /* 等宽图形：逐字符打出来（跳过动画时整行给出） */
    if(isArt){
      var artText = String(item.art);
      if(reduceMotion || fast || speed === 0){
        el.textContent = artText;
        scrollBottom();
        return Promise.resolve();
      }
      var aSpan = document.createElement('span');
      el.appendChild(aSpan);
      var ak = 0;
      function aStep(){
        if(ak >= artText.length){ return Promise.resolve(); }
        var take = fast ? artText.length - ak : 1;
        aSpan.textContent += artText.slice(ak, ak + take);
        ak += take;
        scrollBottom();
        if(fast){ return aStep(); }
        return sleep(speed).then(aStep);
      }
      return aStep();
    }

    var segs = parse(String(item));
    if(reduceMotion || fast || speed === 0){
      segs.forEach(function(sp){ el.appendChild(buildSeg(sp, sp.t)); });
      scrollBottom();
      return Promise.resolve();
    }

    var spans = segs.map(function(sp){ return buildSeg(sp, ''); });
    spans.forEach(function(s){ el.appendChild(s); });

    var i = 0;
    function nextSeg(){
      if(i >= segs.length){ return Promise.resolve(); }
      var txt = segs[i].t, k = 0;
      function step(){
        if(k >= txt.length){ i++; return nextSeg(); }
        var take = fast ? txt.length - k : 1;
        spans[i].textContent += txt.slice(k, k + take);
        k += take;
        scrollBottom();
        if(fast){ i++; return nextSeg(); }
        return sleep(speed).then(step);
      }
      return step();
    }
    return nextSeg();
  }

  /* 整块 ASCII 素材：一个容器装下所有行，共用一个横向滚动条 */
  function typeArtGroup(g, speed){
    if(speed === undefined || speed === null){ speed = 3; }
    var box = document.createElement('div');
    box.className = 'artbox' + (g.cls ? ' ' + g.cls : '');
    contentEl.appendChild(box);
    scrollBottom();
    /* 打印速度按**这张图有多大**来定：
         · 总字符 <= 500（小图）→ 原速，每字 3ms
         · 总字符 >  500（大图）→ 一次多吐几个字，整张压到 ~600ms 以内
       宽图（w > 56）走 instant 瞬显分支，不受影响。 */
    var artLines = g.lines || [];
    var indentLen = (g.indent || '').length;
    var totalChars = 0;
    for(var q = 0; q < artLines.length; q++){ totalChars += indentLen + artLines[q].length; }
    var chunk = 1;
    if(totalChars > 500){
      var maxSteps = Math.max(1, Math.round(600 / speed));   /* 目标 ~600ms */
      chunk = Math.max(1, Math.ceil(totalChars / maxSteps));
    }
    var chain = Promise.resolve();
    artLines.forEach(function(t){
      chain = chain.then(function(){
        var el = document.createElement('div');
        el.className = 'ln art' + (g.accent ? ' art-accent' : '');
        box.appendChild(el);
        var artText = (g.indent || '') + t;
        if(g.instant || reduceMotion || fast){
          el.textContent = artText;
          scrollBottom();
          return Promise.resolve();
        }
        var span = document.createElement('span');
        el.appendChild(span);
        var k = 0;
        function step(){
          if(k >= artText.length){ return Promise.resolve(); }
          var take = fast ? artText.length - k : Math.min(chunk, artText.length - k);
          span.textContent += artText.slice(k, k + take);
          k += take;
          scrollBottom();
          if(fast){ return step(); }
          return sleep(speed).then(step);
        }
        return step();
      });
    });
    return chain;
  }

  function printLines(items, speed){
    if(speed === undefined || speed === null){ speed = 3; }
    var chain = Promise.resolve();
    (items || []).forEach(function(item){
      chain = chain.then(function(){
        return typeLine(item, speed).then(function(){
          if(reduceMotion || fast || speed === 0){ return null; }
          return sleep(speed * 4);
        });
      });
    });
    return chain;
  }

  function echoCommand(text){
    var el = newLine('');
    var p = document.createElement('span');
    p.className = 'c-prompt';
    p.textContent = currentPrompt() + ' ';
    el.appendChild(p);
    var t = document.createElement('span');
    t.textContent = text;
    el.appendChild(t);
    scrollBottom();
  }

  /* ── 命令表 ──────────────────────────────────────────────────────── */
  var EXTRA = ['clear','date','pwd'];

  function helpLines(){
    var order = ['about','hobbies','contact','whoami','now','tree'];
    var rows = [];
    rows.push(['help',    S.lang === 'zh' ? '显示这份命令清单' : 'show this command list']);
    order.forEach(function(n){ rows.push([n, cmdDesc(n)]); });
    rows.push(['ls',      S.lang === 'zh' ? '列出当前目录下的内容' : 'list the current folder']);
    rows.push(['cd <dir>', S.lang === 'zh' ? '进入文件夹（cd .. 回上一级）' : 'change folder (cd .. goes up)']);
    rows.push(['cat <file>', S.lang === 'zh' ? '读取文件内容' : 'read one']);
    rows.push(['clear',   S.lang === 'zh' ? '清屏' : 'clear the screen']);
    rows.push(['date',    S.lang === 'zh' ? '当前时间' : 'current time']);
    rows.push(['pwd',     S.lang === 'zh' ? '当前路径' : 'where am I']);

    var out = ['  {{g|----- ' + (S.lang === 'zh' ? '帮助' : 'HELP') + ' -----}}', ''];
    rows.forEach(function(r){
      var pad = '';
      var w = 16 - r[0].length;
      for(var i = 0; i < w; i++){ pad += ' '; }
      out.push('  {{c|' + r[0] + '}}' + pad + '{{d|' + r[1] + '}}');
    });
    out.push('');
    out.push('  ' + (S.lang === 'zh'
      ? '{{d|↑ / ↓ 翻阅历史命令    Tab 自动补全命令名    Ctrl+L 清屏    Esc 清空输入}}'
      : '{{d|↑ / ↓ browse history    Tab complete    Ctrl+L clear    Esc clear input}}'));
    out.push('');
    return out;
  }

  /* ls/cd/cat 现在走 fsBuild() 的真文件系统，这几个旧函数没人调用了。
     按「下线不删」的约定保留原文，需要时取消注释即可恢复。 */
  function lsLines(){ return L('files'); }

  /* ── 虚拟文件系统（原始终端逻辑）──────────────────────────────────
     根目录 ~/site 里有两个文件夹（gallery/、photos/）和两个文件
     （README.md、notes.md）。素材库里的文件按 assets/ascii.js 的
     path 归到对应目录。**隐藏素材**（hidden=1）不出现在列表里，
     但仍可以直接 cat 打开。 */
  var FS_CACHE = null;
  function fsBuild(){
    if(FS_CACHE){ return FS_CACHE; }
    var map = {};
    function ensure(p){
      if(!map[p]){ map[p] = { dirs: [], files: [] }; }
      return map[p];
    }
    ensure('');
    libItems().forEach(function(it){
      var path = String(it.path || '');
      if(!path){ return; }
      var parts = path.split('/');
      var file = parts.pop();
      var cur = '';
      for(var i = 0; i < parts.length; i++){
        var seg = parts[i];
        var node = ensure(cur);
        if(node.dirs.indexOf(seg) < 0){ node.dirs.push(seg); }
        cur = cur ? cur + '/' + seg : seg;
        ensure(cur);
      }
      var leaf = ensure(cur);
      var exists = false;
      for(var f = 0; f < leaf.files.length; f++){
        if(leaf.files[f].name === file){ exists = true; break; }
      }
      if(!exists){
        leaf.files.push({ name: file, item: it, hidden: !!it.hidden });
      }
    });
    var root = ensure('');
    ['README.md','notes.md'].forEach(function(f){
      var exists = false;
      for(var i = 0; i < root.files.length; i++){
        if(root.files[i].name === f){ exists = true; break; }
      }
      if(!exists){ root.files.push({ name: f, item: null, hidden: false }); }
    });
    FS_CACHE = map;
    return map;
  }
  /* 某个目录的**直接子项**；目录不存在返回 null */
  function fsChildren(dir){
    var node = fsBuild()[dir || ''];
    if(!node){ return null; }
    return node;
  }
  function fsIsDir(dir){ return !!fsChildren(dir); }
  /* 某个路径是不是一个文件（精确路径） */
  function fsFileAt(path){
    var p = String(path || '');
    var parts = p.split('/');
    var file = parts.pop();
    var dir = parts.join('/');
    var node = fsChildren(dir);
    if(!node){ return null; }
    for(var i = 0; i < node.files.length; i++){
      if(node.files[i].name === file){ return node.files[i]; }
    }
    return null;
  }
  /* ls 的输出：一行式短名，文件夹带 /，文件带后缀 */
  function lsRun(args){
    var arg = (args.join(' ')).trim();
    var target = arg ? absPath(arg) : CWD;
    var node = fsChildren(target);
    if(!node){
      var msg = fsFileAt(target)
        ? (S.lang === 'zh'
          ? '{{a|ls:}} {{g|%PATH%}}{{a|: 不是文件夹 (Not a directory)}}'
          : '{{a|ls:}} {{g|%PATH%}}{{a|: Not a directory}}')
        : (S.lang === 'zh'
          ? '{{a|ls:}} {{g|%PATH%}}{{a|: 没有那个文件或目录 (No such file or directory)}}'
          : '{{a|ls:}} {{g|%PATH%}}{{a|: No such file or directory}}');
      return ['  ' + msg.replace(/%PATH%/g, arg)];
    }
    var items = [];
    node.dirs.forEach(function(d){ items.push(d + '/'); });
    node.files.forEach(function(f){
      if(f.hidden){ return; }              /* 隐藏素材不出现在列表里 */
      items.push(f.name);
    });
    var out = packLines(items);
    /* photos/ 和 gallery/ 附一句说明（在外面和在里面说法不同） */
    if(target === 'photos' || target === 'gallery'){
      var key = (CWD === target) ? 'inside' : 'outside';
      var note = L('lsnote.' + target + '.' + key);
      if(note){ out = out.concat([note]); }
    }
    return out;
  }
  /* cd：切换当前目录；没有参数 = 回家（根目录） */
  function cdRun(args){
    var arg = (args.join(' ')).trim();
    var target;
    if(!arg || arg === '~'){ target = ''; }
    else { target = absPath(arg); }
    if(arg && arg !== '~' && arg !== '/'){
      if(fsFileAt(target)){
        return ['  ' + (S.lang === 'zh'
          ? '{{a|cd:}} {{g|%PATH%}}{{a|: 不是文件夹 (Not a directory)}}'
          : '{{a|cd:}} {{g|%PATH%}}{{a|: Not a directory}}').replace(/%PATH%/g, arg)];
      }
      if(!fsIsDir(target)){
        return ['  ' + (S.lang === 'zh'
          ? '{{a|cd:}} {{g|%PATH%}}{{a|: 没有那个文件夹 (No such file or directory)}}'
          : '{{a|cd:}} {{g|%PATH%}}{{a|: No such file or directory}}').replace(/%PATH%/g, arg)];
      }
    }
    CWD = target;
    syncPrompt();
    return [];                              /* 真正的 cd 什么都不打印 */
  }
  function syncPrompt(){
    if(promptEl){ promptEl.textContent = currentPrompt(); }
  }

  /* catmap 查找：文件名一律**不区分大小写**。
     catmap 的键跟 ls / 目录树里显示的大小写保持一致（比如 README.md），
     所以手敲 `cat readme.md`、`cat README.md`、`cat ReadMe.md` 都能开。

     cat 走 fsBuild() 的真文件系统，这个函数没人调用了 ——
     按「下线不删」的约定保留原文，需要时取消注释即可恢复。 */
  function catmapLookup(name){
    /* 文件查找**区分大小写**（README.md 就是 README.md），
       也不再允许少打扩展名（cat readme 不再等于 cat README.md）。 */
    var k = String(name).trim();
    if(S.catmap[k]){ return S.catmap[k]; }
    return '';
  }

  /* cat：只读文件（原始终端逻辑）。
     路径相对**当前目录**解析；找不到再退回「按文件名全库搜索」（老习惯）。
     cat 到文件夹 = 报错，不是列目录。 */
  function catRun(args){
    var name = (args.join(' ')).trim();
    if(!name){ return L('catusage'); }
    var target = absPath(name);
    /* 文件夹 → 报错 */
    if(fsIsDir(target)){
      var p = name;
      var head = (S.lang === 'zh'
        ? '{{a|cat:}} {{g|%PATH%}}{{a|: 是一个目录 (Is a directory)}}'
        : '{{a|cat:}} {{g|%PATH%}}{{a|: Is a directory}}').replace(/%PATH%/g, p);
      var tip = (S.lang === 'zh'
        ? '{{d|用}} {{c|ls %PATH%}} {{d|看里面有什么，或者}} {{c|cd %PATH%}} {{d|进去。}}'
        : '{{d|Try}} {{c|ls %PATH%}} {{d|to list it, or}} {{c|cd %PATH%}} {{d|to go in.}}').replace(/%PATH%/g, p);
      return ['  ' + head, '  ' + tip];
    }
    var f = fsFileAt(target);
    if(!f && name.indexOf('/') < 0){
      /* 光一个文件名 → 在素材库里找同名文件（老习惯：cat guitar.txt）。
         README.md / notes.md 不参与 —— 它们只在根目录（原始终端逻辑）。 */
      var all = fsBuild(), found = null;
      for(var key in all){
        if(!Object.prototype.hasOwnProperty.call(all, key)){ continue; }
        var node = all[key];
        for(var i = 0; i < node.files.length; i++){
          if(node.files[i].item && node.files[i].name === name){ found = node.files[i]; break; }
        }
        if(found){ break; }
      }
      f = found;
    }
    if(!f && name.indexOf('/') >= 0){
      /* 少写了一级的写法：cat game/tomb_raider.txt（真实路径是
         gallery/game/tomb_raider.txt）—— 老的简写习惯，保留。 */
      var items2 = libItems();
      for(var m = 0; m < items2.length; m++){
        var it2 = items2[m];
        if(it2.sub && (String(it2.sub) + '/' + String(it2.file)) === name){
          f = { name: it2.file, item: it2, hidden: !!it2.hidden };
          break;
        }
      }
    }
    /* 隐藏素材（hidden=1）**彻底 cat 不出来** —— 一律当作不存在
       （No such file or directory）。
       注意：hobbies 命令内部用 libFind() 直接取素材画图，不走这里 —— 猫还在。 */
    if(f && f.hidden){ f = null; }
    if(!f){
      var out = L('catmissing').map(function(s){ return s.replace('%FILE%', name); });
      return out;
    }
    /* README.md / notes.md 走 content.js 的文案块 */
    if(f.name === 'README.md'){ return L('readme'); }
    if(f.name === 'notes.md'){ return L('notes'); }
    if(f.item){ return galleryArt(f.item); }
    return L('catmissing').map(function(s){ return s.replace('%FILE%', name); });
  }

  function clearRun(){ contentEl.innerHTML = ''; return []; }

  function dateRun(){
    var d = new Date();
    function pad(n){ return (n < 10 ? '0' : '') + n; }
    var days = S.lang === 'zh'
      ? ['日','一','二','三','四','五','六']
      : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    var stamp = d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) +
                '  ' + days[d.getDay()] + '  ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    return ['  ' + stamp + '   GMT+0800', ''];
  }

  function pwdRun(args){
    /* 现在的 pwd 是**真的**：显示当前所在目录（原始终端逻辑）。
       旧的诗意两行（/home/bed/jiarong…）留在 content.js 的 pwd 块里，
       需要时把下面这行取消注释即可恢复。 */
    var arg = (args || []).join(' ').trim();
    /* 彩蛋：pwd jiarong —— 显示"地球"那条信息 */
    if(arg === 'jiarong'){ return L('pwd'); }
    if(arg){
      return ['  ' + (S.lang === 'zh'
        ? '{{a|pwd:}} {{g|%ARG%}} {{a|: 用法：pwd 或 pwd jiarong}}'
        : '{{a|pwd:}} {{g|%ARG%}} {{a|: usage: pwd or pwd jiarong}}').replace('%ARG%', arg)];
    }
    return ['  ' + (S.lang === 'zh'
      ? '{{c|~/site' + (CWD ? '/' + CWD : '') + '}}   {{d|当前目录}}'
      : '{{c|~/site' + (CWD ? '/' + CWD : '') + '}}   {{d|the current folder}}')];
  }

  function artBlock(lines, indent, opt){
    if(!lines || !lines.length){ return []; }
    opt = opt || {};
    return [{ artgroup: {
      lines: lines,
      indent: indent || '',
      cls: opt.cls || '',
      accent: !!opt.accent,     /* 只给开机头像上强调色 */
      instant: !!opt.instant    /* 大素材直接显示，不逐字打印 */
    } }];
  }

  /* ── 简历渲染（终端版，由 cvDoc 生成） ───────────────────────────── */
  function padTo(s, n){
    var out = s;
    while(out.length < n){ out += ' '; }
    return out;
  }

  /* 折行：英文按词，中文按字 */
  function tokenize(text){
    return text.match(/[A-Za-z0-9&.,:'’()\/+\-—·]+|\s+|\S/g) || [];
  }
  function wrapText(text, width){
    var toks = tokenize(text);
    var out = [], cur = '';
    for(var i = 0; i < toks.length; i++){
      var t = toks[i];
      if(/^\s+$/.test(t)){
        if(cur){ cur += ' '; }
        continue;
      }
      if(cur.length + t.length > width && cur.length){
        out.push(cur.replace(/\s+$/,''));
        cur = t;
      }else{
        cur += t;
      }
    }
    var last = cur.replace(/\s+$/,'');
    if(last.length){ out.push(last); }
    return out;
  }

  /* 着色 + 定宽补白：pad('a', '2025.07', 19) → {{a|2025.07}} + 12 空格 */
  function tint(c, txt, n){
    var s = '{{' + c + '|' + txt + '}}';
    var gap = (n || 0) - txt.length;
    if(gap > 0){ s += new Array(gap + 1).join(' '); }
    return s;
  }

  function renderCvDoc(fileLabel){
    var zh = (S.lang === 'zh');
    var D = S.cvDoc;
    function pick(o){ return o[zh ? 'zh' : 'en']; }
    var out = ['  {{g|----- ' + (fileLabel || (zh ? '简历' : 'CV')) + ' -----}}', ''];
    D.sections.forEach(function(sec){
      out.push('  {{a|' + pick(sec.title) + '}}');
      sec.items.forEach(function(it){
        var what = pick(it.what);
        var isTools = !!sec.tools;
        if(it.when){
          out.push('  ' + tint('a', it.when, 19) + (isTools ? tint('a', what) : '{{g|' + what + '}}'));
        }else{
          out.push('  ' + (isTools ? tint('a', what) : '{{g|' + what + '}}'));
        }
        if(it.role){
          out.push('  ' + padTo('', 19) + '{{c|' + pick(it.role) + '}}');
        }
        if(it.sub){
          pick(it.sub).split('\n').forEach(function(par){
            wrapText(par, 56).forEach(function(line, idx){
              out.push('  ' + padTo('', idx === 0 ? 19 : 21) + '{{d|' + line + '}}');
            });
          });
        }
        out.push('');
      });
    });
    out.push('  {{a|' + (zh ? '联系' : 'CONTACT') + '}}');
    out.push('  {{m|' + D.email[zh ? 'zh' : 'en'] + '}}');
    var ph = D.phone[zh ? 'zh' : 'en'];
    if(ph && ph !== '-'){ out.push('  ' + ph); }
    out.push('  ' + (zh ? '{{d|网页版：}}' : '{{d|Web:}}') + ' {{u|cv.html|' + (zh ? '打开可打印的 A4 页' : 'open the printable A4 page') + '}}');
    out.push('  ' + (zh ? '存成 PDF：在那一页按 Ctrl+P' : 'Save a PDF: press Ctrl+P on that page'));
    out.push('');
    return out;
  }

  var COMMANDS = {

    /* cd：切换目录（真·终端逻辑）；cd 不带参数 = 回根目录 */
    cd: function(args){ return cdRun(args); },
    help:    function(){ return helpLines(); },
    about:   function(){ return cmdText('about'); },
    // cv:      function(){ return renderCvDoc(); },   /* 简历相关暂时不展示 */
    /* work 命令已下线：需要时取消注释即可恢复 */
    // work:    function(){ return cmdText('work'); },
    hobbies: function(){
      var zh = (S.lang === 'zh');
      var out = cmdText('hobbies');
      out.push('  ' + (zh ? '{{d|↓ 两张随手画的}}' : '{{d|↓ two quick sketches}}'));
      out.push('');
      /* hobbies 要这两张图（游泳 + 猫）；
         cat.txt 虽然从画廊里隐藏了，hobbies 照样画。 */
      ['swimcat.txt', 'cat.txt'].forEach(function(k){
        var gi = libFind(k);
        if(!gi){ return; }
        out = out.concat(artBlock(gi.lines, '    ', { cls: gi.wide ? 'artwrap' : '', instant: !!gi.wide }));
        out.push('    ' + '{{d|' + libNote(gi) + '}}');
        out.push('');
      });
      /* 这里指向**公开**的猫素材 photos/cat/box.txt，ls photos 就能找到。
         （原来指向 gallery/cat.txt —— 那是个隐藏素材，引导文案指向一个
         「看不见的文件」不合适。） */
      out.push('  ' + (zh
        ? '{{d|不知道看啥？}} {{c|ls gallery}} {{d|看看画册的分类，或者}} {{c|cat photos/cat/box.txt}} {{d|直接看猫。}}'
        : '{{d|Not sure what to open?}} {{c|ls gallery}} {{d|for the folders, or}} {{c|cat photos/cat/box.txt}} {{d|for the cat.}}'));
      out.push('');
      return out;
    },
    contact: function(){ return cmdText('contact'); },
    whoami:  function(){ return cmdText('whoami'); },
    now:     function(){ return cmdText('now'); },
    ls:      function(args){ return lsRun(args); },
    cat:     function(a){ return catRun(a); },
    clear:   function(){ return clearRun(); },
    date:    function(){ return dateRun(); },
    pwd:     function(a){ return pwdRun(a); },
    tree:    function(args){ return treeLines(args && args[0]); }
  };
  var COMMAND_NAMES = Object.keys(COMMANDS);

  /* ── 输出日志：事件文案 ──────────────────────────────────────────────
     面板里循环播放的是"环境音"，这里定义的是"真的发生了的事"。        */
  var EVT = {
    'accent.green':   { en:'accent -> green',       zh:'强调色 -> 绿' },
    'accent.yellow': { en:'accent -> yellow',      zh:'强调色 -> 荧光黄' },
    'accent.magenta':{ en:'accent -> magenta',     zh:'强调色 -> 荧光玫红' },
    'accent.purple': { en:'accent -> purple',      zh:'强调色 -> 荧光紫' },
    'clear':        { en:'screen cleared',        zh:'屏幕已清空' },
    'collapse':     { en:'window collapsed',      zh:'窗口已收起' },
    'expand':       { en:'window restored',       zh:'窗口已展开' }
  };

  /* 每条命令执行后，日志里冒出来的那一行 */
  var CMDLOG = {
    about:   ['ok',  'about loaded',            '已加载 about'],
    // cv:      ['ok',  'served cv.txt',           '已输出 cv.txt'],   /* 简历相关暂时不展示 */
    // work:    ['ok',  'work history: 3 entries',  '工作经历：3 条'],
    hobbies: ['ok',  'hobbies: 9 items',        '爱好：9 项'],
    contact: ['ok',  'contact card served',     '已输出联系方式'],
    whoami:  ['ok',  'identity confirmed',      '身份已确认'],
    now:     ['ok',  'status refreshed',        '状态已更新'],
    help:    ['info','command list requested',  '已输出命令清单'],
    ls:      ['info','listed a folder',        '列出了一层目录'],
    cd:      ['info','changed folder',         '切换了目录'],
    cat:     ['ok',  'file read',               '已读取文件'],
    clear:   ['info','screen cleared',          '屏幕已清空'],
    date:    ['info','clock read',              '已读取时间'],
    pwd:     ['info','cwd resolved',            '已解析路径'],
    tree:    ['info','directory tree printed',  '已输出目录树']
  };

  function evtText(key){
    var e = EVT[key];
    if(!e) return '';
    return (S.lang === 'zh') ? e.zh : e.en;
  }
  function logEvent(level, msg){
    if(suppressLog) return;
    try{ pushLog(level, msg); }catch(e){}
  }
  function logCmd(name){
    var c = CMDLOG[name];
    if(!c){ return; }
    logEvent(c[0], (S.lang === 'zh') ? c[2] : c[1]);
  }

  /* ── 执行 ────────────────────────────────────────────────────────── */
  var chain = Promise.resolve();
  var cmdLog = [];

  /* ── 打印中禁止切换语言 ─────────────────────
     打字动画播到一半换语言，正在打的行和重绘的行会串在一起（内容错乱）。
     所以只要还有输出在排队（pending > 0），就把 EN / 中 两个按钮锁掉，
     打完再放开。 */
  function isPrinting(){ return pending > 0; }
  function syncLangBarState(){
    var busy = isPrinting();
    var btns = document.querySelectorAll('#langbar button');
    for(var i = 0; i < btns.length; i++){
      btns[i].disabled = busy;
      btns[i].setAttribute('aria-disabled', busy ? 'true' : 'false');
      btns[i].classList.toggle('is-busy', busy);
      btns[i].title = busy
        ? (S.lang === 'zh' ? '正在打印中，打完再切换' : 'printing — switch after it finishes')
        : '';
    }
  }

  function enqueue(fn){
    pending++;
    syncLangBarState();
    chain = chain.then(function(){ return fn(); }).catch(function(e){
      printLines(['  ' + (S.lang === 'zh' ? '内部错误：' : 'internal error: ') +
                  String(e && e.message ? e.message : e)], 2);
    }).then(function(){ pending--; syncLangBarState(); });
    return chain;
  }

  function execute(raw){
    var cmdline = String(raw).trim();
    echoCommand(cmdline);
    if(!cmdline){ return Promise.resolve(); }
    var parts = cmdline.split(/\s+/);
    var name = parts[0].toLowerCase();
    var args = parts.slice(1);
    var fn = COMMANDS[name];
    if(!fn){
      logEvent('warning', (S.lang === 'zh' ? '命令未找到：' : 'command not found: ') + parts[0]);
      return printLines(L('notfound').map(function(s){ return s.replace('%CMD%', parts[0]); }), 2);
    }
    var isCat = (name === 'cat');
    if(!isCat){ logCmd(name); }
    return Promise.resolve(fn(args)).then(function(out){
      /* cat 的日志按**结果**记：跑完再记，失败记 warning，成功才记 ok。
         （之前是执行前无条件记「ok 读取文件 X」，文件不存在也照样记 ok，误导。） */
      if(isCat){
        var body = (out || []).join('\n');
        var failed = /No such file or directory|Is a directory|command not found/.test(body);
        var what = (args.join(' ') || '?');
        logEvent(failed ? 'warning' : 'ok', failed
          ? ((S.lang === 'zh' ? '读取失败 ' : 'read failed ') + what)
          : ((S.lang === 'zh' ? '读取文件 ' : 'read file ') + what));
      }
      if(!out || !out.length){ return; }
      return printLines(out, 3);
    });
  }

  /* ── 历史 / 补全 ─────────────────────────────────────────────────── */
  var history = [];
  var histIndex = -1;

  function pushHistory(cmd){
    if(!cmd){ return; }
    if(history[history.length-1] !== cmd){ history.push(cmd); }
    histIndex = history.length;
  }

  /* Tab 补全池（第二个词起）：catmap 的全部键 + 素材库里的每一张
     —— id、文件名、`gallery/<文件>`、别名，让新素材不用改 catmap 也能补全。

     Tab 直接走 fsBuild() 的目录树，这个池子没人调用了 ——
     按「下线不删」的约定保留原文，需要时取消注释即可恢复。 */
  function catPool(){
    var pool = Object.keys(S.catmap).slice();
    function push(x){ if(x && pool.indexOf(x) < 0){ pool.push(x); } }
    libItems().forEach(function(it){
      /* 只收**带扩展名**的写法：cat file 不等于 cat file.txt */
      if(it.path){ push(it.path); }        /* gallery/game/tomb_raider.txt */
      if(it.file){ push(it.file); }        /* tomb_raider.txt */
    });
    return pool;
  }

  /* 每个命令的参数类型，决定按 Tab 补什么：
     'path' = 目录 + 文件都补（cat）
     'dir'  = 只补文件夹（tree、cd、ls）
     'arg'  = 接参数但不补路径（pwd jiarong）
     不在表里 = 不接受参数，按 Tab 只给一句提示 */
  /* tree 不再接受参数（只打当前路径），所以从表里去掉 ——
     按 Tab 会走「不接受参数」那一支。 */
  var ARG_KIND = { cat:'path', cd:'dir', ls:'dir', pwd:'arg' };
  function complete(){
    var v = inputEl.value;
    var parts = v.split(/\s+/);
    var isFirst = parts.length === 1;
    var typed = parts[parts.length-1];
    /* 补全**区分大小写**：cat R 只补 README.md，cat r 才是 recital.txt。
       命令名全是小写，命令补全仍不区分大小写。
       文件/目录**只补当前这一层**：cat ga → cat gallery/ */
    var matches = [];
    if(isFirst){
      matches = COMMAND_NAMES.filter(function(c){
        return c.toLowerCase().indexOf(typed.toLowerCase()) === 0;
      });
    } else {
      var cmdName = (parts[0] || '').toLowerCase();
      var kind = ARG_KIND[cmdName];
      if(kind === 'arg'){
        /* 接参数但不补路径（pwd jiarong）：按 Tab 不乱补，也不提示 */
        return;
      }
      if(kind !== 'path' && kind !== 'dir'){
        /* 这个命令**不接受参数**：按 Tab 不乱补，给一句提示就好 */
        enqueue(function(){
          return printLines(['  ' + (S.lang === 'zh'
            ? '{{d|' + cmdName + ' 不接受参数，直接回车就行。}}'
            : '{{d|' + cmdName + ' takes no arguments - just press Enter.}}')], 2);
        });
        return;
      }
      var slash = typed.lastIndexOf('/');
      var base = slash >= 0 ? typed.slice(0, slash + 1) : '';
      var name = slash >= 0 ? typed.slice(slash + 1) : typed;
      /* 目录按**当前目录**解析（原始终端逻辑）：cd gallery 之后，cat ga
         找的是 gallery/ 里的东西，不是根目录的。 */
      var dirAbs = absPath(base.replace(/\/$/, ''));
      var node = fsChildren(dirAbs);
      if(node){
        var cands = [];
        /* tree / cd / ls 的参数是**目录**，所以只补文件夹；
           cat 的参数是文件，目录和文件都补。*/
        var onlyDirs = (kind === 'dir');
        node.dirs.forEach(function(s){ cands.push(base + s + '/'); });
        if(!onlyDirs){
          node.files.forEach(function(f){
            if(f.hidden){ return; }        /* 隐藏素材不补全 */
            cands.push(base + f.name);
          });
        }
        matches = cands.filter(function(c){
          return c.slice(base.length).indexOf(name) === 0;
        });
      }
    }
    if(matches.length === 1){
      var head = parts.slice(0, parts.length-1).join(' ');
      inputEl.value = (head ? head + ' ' : '') + matches[0] + (isFirst ? ' ' : '');
      syncCursor();
    }else if(matches.length > 1){
      var prefix = matches[0];
      for(var i = 1; i < matches.length; i++){
        var a = matches[i-1], b = matches[i], k = 0;
        while(k < a.length && k < b.length && a[k] === b[k]){ k++; }
        prefix = prefix.slice(0, k);
      }
      var head2 = parts.slice(0, parts.length-1).join(' ');
      if(prefix.length > typed.length){
        inputEl.value = (head2 ? head2 + ' ' : '') + prefix;
      }
      syncCursor();
      enqueue(function(){
        echoCommand(inputEl.value);
        /* 候选也用**短名**显示（和命令输出一致）；真正补进输入框的仍是完整路径 */
        var shortNames = matches.map(function(c){
          return (isFirst ? c : c.slice(base.length));
        });
        return printLines(packLines(shortNames), 2);
      });
    }
  }

  /* ── 目录索引（Tab 逐级补全 + cat <目录>/ 用）──────────────────────
     目录结构是从 assets/ascii.js 的素材路径反推出来的：
       gallery/game/balatro.txt → gallery/ 下有 game/，gallery/game/ 下有 balatro.txt
     根目录另外放 README.md 和 notes.md。 */
  var dirIndexCache = null;
  function dirIndex(){
    if(dirIndexCache){ return dirIndexCache; }
    var map = {};
    function ensure(p){
      if(!map[p]){ map[p] = { dirs: [], files: [] }; }
      return map[p];
    }
    ensure('');
    libVisibleItems().forEach(function(it){
      var path = String(it.path || '');
      if(!path){ return; }
      var parts = path.split('/');
      var file = parts.pop();
      var cur = '';
      for(var i=0; i<parts.length; i++){
        var seg = parts[i];
        var node = ensure(cur);
        if(node.dirs.indexOf(seg) < 0){ node.dirs.push(seg); }
        cur = cur ? cur + '/' + seg : seg;
        ensure(cur);
      }
      var leaf = ensure(cur);
      if(leaf.files.indexOf(file) < 0){ leaf.files.push(file); }
    });
    var root = ensure('');
    ['README.md','notes.md'].forEach(function(f){
      if(root.files.indexOf(f) < 0){ root.files.push(f); }
    });
    dirIndexCache = map;
    return map;
  }
  /* 目录路径归一化：去掉 ./ 开头、前后多余的 / */
  function normDir(d){
    return String(d || '').trim().replace(/^\.\//, '').replace(/^\/+/, '').replace(/\/+$/, '');
  }
  /* 某个目录下的**直接子项**（子目录 + 文件）；目录不存在返回 null */
  function dirChildren(dir){
    dir = normDir(dir);
    var node = dirIndex()[dir];
    if(!node){ return null; }
    return { dirs: node.dirs.slice(), files: node.files.slice() };
  }
  /* cat <目录>/ ：只列这一层，不往下展开 */
  function dirListing(dir){
    var d = normDir(dir);
    var ch = dirChildren(d);
    if(!ch){
      return ['  ' + (S.lang === 'zh'
        ? '{{d|(空文件夹，或没有这个文件夹)}}'
        : '{{d|(empty folder, or no such folder)}}')];
    }
    var items = [];
    ch.dirs.forEach(function(s){ items.push(s + '/'); });
    ch.files.forEach(function(f){ items.push(f); });
    return packLines(items);
  }
  /* 一行式排版：像 ls 那样，四个空格分隔，放不下就换行 */
  function packLines(items, W){
    W = W || 60;
    var out = [], line = '';
    items.forEach(function(it){
      if(!line){ line = it; return; }
      if((line.length + 4 + it.length) > W){
        out.push('  ' + line);
        line = it;
      } else {
        line += '    ' + it;
      }
    });
    if(line){ out.push('  ' + line); }
    return out;
  }
  /* ── 光标 ────────────────────────────────────────────────────────── */
  function syncCursor(){
    /* 只量「光标前面的那一段」，量整串输入的话方向键移动时方块会一直停在末尾 */
    var v = inputEl.value;
    var pos = inputEl.selectionStart;
    if(pos == null || pos < 0){ pos = v.length; }
    if(pos > v.length){ pos = v.length; }
    measureEl.textContent = v.slice(0, pos);
    var w = measureEl.getBoundingClientRect().width;
    var x = w - (inputEl.scrollLeft || 0);
    cursorEl.style.left = Math.max(0, x) + 'px';
  }

  /* ── 事件 ────────────────────────────────────────────────────────── */
  var composing = false;

  /* 窗口宽度变了要重算提示符（窄屏截断 / 宽屏完整路径） */
  var resizeTimer = null;
  window.addEventListener('resize', function(){
    if(resizeTimer){ clearTimeout(resizeTimer); }
    resizeTimer = setTimeout(function(){
      resizeTimer = null;
      syncPrompt();
    }, 120);
  });

  formEl.addEventListener('submit', function(e){
    e.preventDefault();
    if(composing){ return; }
    var cmd = inputEl.value;
    pushHistory(cmd.trim());
    histIndex = history.length;
    cmdLog.push(cmd);
    inputEl.value = '';
    syncCursor();
    enqueue(function(){ fast = false; return execute(cmd); });
  });

  inputEl.addEventListener('input', function(){ syncCursor(); });

  /* 方向键 / 鼠标点选会移动插入点，但不会触发 input —— 必须单独重算光标。
     注意：**按住方向键不放时，浏览器只在最后弹一次 keyup**，中间是一串 keydown，
     所以光标必须靠下面这条 keydown + selectionchange 才能实时跟着走。 */
  inputEl.addEventListener('keyup', function(e){
    if(composing || e.isComposing){ return; }
    syncCursor();
  });
  inputEl.addEventListener('click', function(){ syncCursor(); });
  inputEl.addEventListener('select', function(){ syncCursor(); });

  /* 插入点被任何方式挪动（← → 按住不放、鼠标拖选、程序化设置）都同步光标 */
  document.addEventListener('selectionchange', function(){
    if(document.activeElement === inputEl){ syncCursor(); }
  });

  inputEl.addEventListener('compositionstart', function(){ composing = true; });
  inputEl.addEventListener('compositionend', function(){ composing = false; syncCursor(); });

  /* Tab 的**兜底拦截**（document 捕获阶段）：
     input 自己的 keydown 里已经处理了 Tab，但万一那里的 handler 因为
     任何原因没跑到，浏览器的默认行为会把焦点移到下面的快捷按钮上
     （按 Tab 焦点会跳到 about 按钮）。
     这里在捕获阶段先拦一道：只要 Tab 落在终端输入框上，就 preventDefault，
     焦点绝不离开输入框。 */
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Tab'){ return; }
    if(e.isComposing){ return; }               /* 输入法组字中不插手 */
    /* Tab 在这个站里**永远**是「补全」，不是焦点遍历。
        鼠标点过按钮后焦点会留在按钮上，
       这时按 Tab 会跳到**下一个按钮**（暗色界面里几乎看不出焦点在哪），
       紧接着回车就把那条命令执行了 —— 这就是「误选」。
       所以：
         · 焦点在输入框 → 拦下（补全）
         · 焦点在按钮上 → 拦下 + **把焦点拉回输入框**（绝不跳到下一个按钮）
         · 焦点在链接上 → 放行（页面里唯一的其它可聚焦元素，键盘用户要能走到） */
    var ae = document.activeElement;
    if(ae === inputEl){ e.preventDefault(); return; }
    if(ae && ae.tagName === 'BUTTON'){ e.preventDefault(); focusInput(); return; }
  }, true);

  /* 焦点回输入框：点完任何按钮都调一下，焦点就不会「掉」在按钮上 */
  function focusInput(){
    try{ inputEl.focus(); }catch(e){}
  }

  /* 键盘快捷键（替代 Tab 够不到的那些按钮）：
       Ctrl+Shift+1  英文        Ctrl+Shift+2  中文
       Ctrl+Shift+3  收起/展开   Ctrl+Shift+4  换强调色
     注意：Ctrl+1/2/3/4 会被 Chrome 当成「切换标签页」抢走，不能用。 */
  document.addEventListener('keydown', function(e){
    if(!(e.ctrlKey && e.shiftKey) || e.altKey || e.metaKey){ return; }
    /* 美式键盘上 Ctrl+Shift+1 按出来是 '!'，2 是 '@'，3 是 '#'，4 是 '$' */
    var k = e.key;
    if(k === '1' || k === '!'){ e.preventDefault(); setLang('en'); }
    else if(k === '2' || k === '@'){ e.preventDefault(); setLang('zh'); }
    else if(k === '3' || k === '#'){ e.preventDefault(); toggleCollapse(); focusInput(); }
    else if(k === '4' || k === '$'){ e.preventDefault(); cycleAccent(); focusInput(); }
  }, true);

  inputEl.addEventListener('keydown', function(e){
    if(composing || e.isComposing){ return; }

    /* 方向键按住不放：keydown 会连着来，但 keyup 只在最后弹一次。
       所以每次 keydown 都排一个 setTimeout(0) —— 等浏览器把插入点挪完再量光标位置。
       （← 和 → 一视同仁） */
    if(e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End'){
      window.setTimeout(function(){ syncCursor(); }, 0);
    }

    if(e.key === 'ArrowUp'){
      e.preventDefault();
      if(!history.length){ return; }
      histIndex = histIndex <= 0 ? 0 : histIndex - 1;
      inputEl.value = history[histIndex] || '';
      syncCursor(); return;
    }
    if(e.key === 'ArrowDown'){
      e.preventDefault();
      if(!history.length){ return; }
      if(histIndex < history.length - 1){
        histIndex++;
        inputEl.value = history[histIndex] || '';
      }else{
        histIndex = history.length;
        inputEl.value = '';
      }
      syncCursor(); return;
    }
    if(e.key === 'Tab'){ e.preventDefault(); complete(); return; }
    if(e.key === 'Escape'){
      e.preventDefault();
      inputEl.value = '';
      syncCursor(); return;
    }
    if(e.key === 'l' && (e.ctrlKey || e.metaKey)){
      e.preventDefault();
      enqueue(function(){ fast = false; contentEl.innerHTML = ''; return Promise.resolve(); });
      return;
    }
    if(e.key === 'c' && e.ctrlKey){
      e.preventDefault();
      echoCommand(inputEl.value + '^C');
      inputEl.value = '';
      syncCursor(); return;
    }
    if(pending > 0){ fast = true; }
  });

  screenEl.addEventListener('mousedown', function(e){
    if(window.getSelection && String(window.getSelection())){ return; }
    setTimeout(function(){ inputEl.focus(); }, 0);
  });

  /* 按任意键跳过开机动画（只在开机动画期间有效） */
  function skipIntro(){
    if(!booting || bootSkip){ return; }
    bootSkip = true;
    fast = true;
  }
  document.addEventListener('keydown', skipIntro, true);
  document.addEventListener('mousedown', skipIntro, true);

  /* ── 开机 ────────────────────────────────────────────────────────── */
  /* 开机动画分两段：
     ① 「图像部分」= 开机日志 + ASCII 头像
     ② 「打招呼 + 自我介绍」= boot 区块
     规则：**动画只在进入界面时播一次**；
     之后切换语言**一律不重播**（内容照旧显示，只是瞬显），视图位置保持不变。
     opt.animate 可以强制指定（true = 播动画，false = 直接显示）。 */
  function boot(opt){
    opt = opt || {};
    var animate = (opt.animate !== undefined) ? opt.animate : !introPlayed;
    if(animate){ introPlayed = true; }
    var part1 = animate;                 /* 图像部分 */
    var part2 = animate;                 /* 打招呼 + 自我介绍 */
    bootSkip = false;
    booting = true;

    function fastFor(animate){
      return (bootSkip || reduceMotion) ? true : !animate;
    }

    var chain = Promise.resolve();
    chain = chain.then(function(){
      fast = fastFor(part1);
      /* 开机日志 */
      return printLines(L('bootlog'), 10);
    }).then(function(){
      fast = fastFor(part1);
      /* 开机头像**不上色**：所有 ascii 画面一律用终端正文色。
         想恢复强调色，把下面 accent: true 的注释取消即可
         （.ln.art.art-accent 仍在 style.css）。 */
      var av = artBlock(S.ascii.avatar, '    ', { /* accent: true */ });
      return printLines(av, 7);
    }).then(function(){
      fast = fastFor(part2);
      return printLines(L('boot'), 2);
    }).then(function(){
      booting = false;
      fast = false;
    });
    return chain;
  }

  /* ── 输出日志 ────────────────────────────────────────────────────── */
  /* 16 条文案，中英一一对应，同一序号讲同一件事。
     级别：info / ok / warning / debug。每 7 秒滚一条，面板最多留 12 行。 */
  var LOG_POOL = {
    en: [
      ['info','cv.txt loaded'],
      ['ok','band setlist synced'],
      ['info','scrolling through graduate programs'],
      ['warning','Canon jumped onto the keyboard, latency +40ms'],
      ['debug','deworming Canon - call that a debug'],
      ['info','the practice room light is still on'],
      ['ok','tab completer online'],
      ['info','handcraft progress: the stone clay is drying'],
      ['info','no practice room today, the group seminar is at 19:30'],
      ['info','notes.md got a little longer'],
      ['ok','core logic refactored, edge cases pass'],
      ['info','Fomapan 200 developed, scanning...'],
      ['warning','out of tune since the new strings'],
      ['debug','tried to prove “life is almost everywhere a trap” — failed'],
      ['info','reloading the Blender render queue'],
      ['info','compiling the dinner for tonight']
    ],
    zh: [
      ['info','已加载 cv.txt'],
      ['ok','乐队歌单已同步'],
      ['info','正在翻研究生项目列表'],
      ['warning','佳能跳上了键盘，响应延迟 +40ms'],
      ['debug','给佳能驱虫，也算是debug吧'],
      ['info','琴房的灯还亮着'],
      ['ok','tab 补全器在线'],
      ['info','手作进度：石塑粘土晾干中'],
      ['info','今天没去琴房，seminar 的小组讨论在 19:30'],
      ['info','notes.md 又长了一点'],
      ['ok','底层逻辑重构完毕，边界情况测试通过'],
      ['info','Fomapan 200 冲洗完成，扫描中...'],
      ['warning','新弦换上后音不准'],
      ['debug','试图用数学证明“生活几乎处处有陷阱”，未果'],
      ['info','重新加载 Blender 渲染队列'],
      ['info','正在编译今天的晚饭']
    ]
  };
  var logIdx = 0;

  function logTime(){
    var d = new Date();
    function p(n){ return (n < 10 ? '0' : '') + n; }
    return '[' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + ']';
  }

  function pushLog(level, msg){
    var row = document.createElement('div');
    row.className = 'log__row';
    var ts = document.createElement('span');
    ts.className = 'log__ts';
    ts.textContent = logTime();
    var lv = document.createElement('span');
    lv.className = 'log__lvl lv-' + level;
    lv.textContent = level;
    var mm = document.createElement('span');
    mm.className = 'log__msg';
    mm.textContent = msg;
    row.appendChild(ts); row.appendChild(lv); row.appendChild(mm);
    logEl.appendChild(row);
    while(logEl.children.length > 12){ logEl.removeChild(logEl.firstChild); }
  }

  function renderLog(){
    logEl.innerHTML = '';
    var pool = LOG_POOL[S.lang] || LOG_POOL.en;
    ['info','ok','info','warning','debug','info'].forEach(function(lv, i){
      var item = pool[(logIdx + i) % pool.length];
      pushLog(item[0], item[1]);
    });
  }

  function startLog(){
    renderLog();
    logIdx = 6;
    setInterval(function(){
      var p = LOG_POOL[S.lang] || LOG_POOL.en;
      var item = p[logIdx % p.length];
      logIdx++;
      pushLog(item[0], item[1]);
    }, 7000);
  }

  /* ── 快捷键图 ────────────────────────────────────────────────────── */
  function renderKeys(){
    keysEl.innerHTML = '';
    L('keys').forEach(function(k){
      var d = document.createElement('div');
      d.className = 'key';
      var pre = document.createElement('pre');
      pre.textContent = k[0] + '\n' + k[1] + '\n' + k[2];
      /* 说明如果是好几个词，就一个词一行竖着排 */
      var sp = document.createElement('div');
      sp.className = 'key__desc';
      String(k[3]).split(/\s+/).forEach(function(word){
        if(!word){ return; }
        var ws = document.createElement('span');
        ws.textContent = word;
        sp.appendChild(ws);
      });
      d.appendChild(pre);
      d.appendChild(sp);
      keysEl.appendChild(d);
    });
    if(keysNoteEl){
      keysNoteEl.innerHTML = '';
      var noteList = L('keysNote') || [];
      for(var i = 0; i < noteList.length; i++){
        var wrap = document.createElement('span');
        wrap.className = 'keysnote__item';
        var tx = document.createElement('span');
        tx.textContent = noteList[i].text;
        if(noteList[i].dot){
          var dot = document.createElement('i');
          dot.className = 'dot-mini dot-mini--' + noteList[i].dot;
          dot.setAttribute('aria-hidden', 'true');
          wrap.appendChild(dot);
        }
        wrap.appendChild(tx);
        if(noteList[i].kbd){
          var kb = document.createElement('code');
          kb.className = 'keysnote__kbd';
          kb.textContent = noteList[i].kbd;
          wrap.appendChild(kb);
        }
        keysNoteEl.appendChild(wrap);
      }
    }
  }

  /* ── 语言切换 ────────────────────────────────────────────────────── */
  function applyChrome(){
    document.documentElement.lang = (S.lang === 'zh' ? 'zh-CN' : 'en');
    /* 浏览器标题就是 meta.title 本身（中英文都是 '~/jiarong % whoami'），
       不再拼 tagline。 */
    document.title = L('meta.title');
    var dm = document.querySelector('meta[name="description"]');
    if(dm){ dm.setAttribute('content', L('meta.description')); }
    titleEl.textContent = S.chrome.host;
    promptEl.textContent = currentPrompt();
    hintEl.innerHTML = S.chrome.hint[S.lang] || '';
    logHeadEl.textContent = (S.lang === 'zh' ? '输出日志 / output log' : '输出日志 / output log');
    logSubEl.textContent = (S.lang === 'zh' ? '这个网站是活的' : 'this site is alive');
    keysHeadEl.textContent = (S.lang === 'zh' ? '快捷键 / shortcuts' : '快捷键 / shortcuts');
    keysSubEl.textContent = (S.lang === 'zh' ? '键盘全程可用' : 'keyboard works throughout');
    var btns = document.querySelectorAll('#langbar button');
    for(var i = 0; i < btns.length; i++){
      var v = btns[i].getAttribute('data-lang');
      btns[i].setAttribute('aria-pressed', v === S.lang ? 'true' : 'false');
    }
    renderKeys();
    renderCmdbar();
    refreshMobileLabels();
    renderSuggest();
  }

  function rerenderAll(){
    /* 切换语言时**保持视图位置**：先记下离底部多远，渲染完再放回原处。
       （离底部的距离比绝对像素稳 —— 两个语言的开场段落行数不一样。） */
    var gap = Math.max(0, screenEl.scrollHeight - screenEl.clientHeight - screenEl.scrollTop);

    contentEl.innerHTML = '';
    suppressLog = true;
    /* 切换语言**永远不重播动画**：图像部分和打招呼都直接显示，
       内容照旧，视图位置保持。 */
    var c = boot({ animate: false });
    c = c.then(function(){ fast = true; });    /* 历史命令瞬显重放 */
    cmdLog.forEach(function(cmd){
      c = c.then(function(){ return execute(cmd); });
    });
    c.then(function(){
      fast = false; suppressLog = false;
      /* 无论这次播没播动画，结束后都把视图放回原来的位置（离底部 gap 像素） */
      var restore = function(){
        var max = Math.max(0, screenEl.scrollHeight - screenEl.clientHeight);
        screenEl.scrollTop = Math.max(0, max - gap);
      };
      restore();
      window.requestAnimationFrame(restore);
    });
  }

  function setLang(lang){
    if(lang === S.lang){ return; }
    /* 正在打印时不许切 —— 否则半行英文半行中文会串在一起 */
    if(isPrinting()){ syncLangBarState(); return; }
    S.lang = lang;
    /* 不再记住语言，也不再改地址栏 —— 「进入界面默认英文」，
       刷新回来又是英文。
       以前这两行是：try{ localStorage.setItem('jiarong-lang', lang); }catch(e){}  和  syncLangUrl(lang)；
       要恢复「记住上次语言」就取消注释。 */
    applyChrome();
    renderLog();
    rerenderAll();
    logEvent('ok', (lang === 'zh') ? '语言切换到中文' : 'locale switched to en');
  }

  /* 语言切换：标题栏按钮直接绑定 */
  function bindLangBar(){
    var btns = document.querySelectorAll('#langbar button');
    for(var i = 0; i < btns.length; i++){
      btns[i].addEventListener('click', function(){
        setLang(this.getAttribute('data-lang'));
        focusInput();          /* 点完立刻把焦点还给输入框，别留在按钮上 */
      });
    }
  }

  /* ── ?lang=zh / ?lang=en ────────────────────────────────────────── */
  function langFromUrl(){
    try{
      var m = /[?&]lang=(zh|en)(?:&|$)/.exec(window.location.search);
      return m ? m[1] : null;
    }catch(e){ return null; }
  }
  /* 读完就把地址栏里的 lang 参数去掉 —— 这样刷新回来又是**默认英文**。
     想让某个链接固定带语言？带 `?lang=zh` 打开一次即可，之后刷新会回到英文。 */
  function cleanLangUrl(){
    try{
      if(location.protocol !== 'http:' && location.protocol !== 'https:'){ return; }
      var u = new URL(window.location.href);
      if(!u.searchParams.has('lang')){ return; }
      u.searchParams.delete('lang');
      window.history.replaceState(null, '', u.toString());
    }catch(e){}
  }
  /* 以前切语言会把语言写进地址栏，现在不写了（进入界面一律默认英文）。
     要恢复「地址栏跟着语言变」，把下面这行的调用加回 setLang() 即可。 */
  function syncLangUrl(lang){
    try{
      if(location.protocol !== 'http:' && location.protocol !== 'https:'){ return; }
      var u = new URL(window.location.href);
      u.searchParams.set('lang', lang);
      window.history.replaceState(null, '', u.toString());
    }catch(e){}
  }

  /* ── 标题栏圆点：红=清屏 / 黄=收起 / 绿=换强调色 ─────────────────── */
  var ACCENTS = ['green','yellow','magenta','purple'];
  var accentIdx = 0;

  function applyAccent(){
    var cls = document.documentElement.classList;
    /* 清掉所有历史 accent-* 类（含旧版遗留的 amber / cyan） */
    for(var i = cls.length - 1; i >= 0; i--){
      if(cls[i].indexOf('accent-') === 0){ cls.remove(cls[i]); }
    }
    var name = ACCENTS[accentIdx];
    if(name !== 'green'){ cls.add('accent-' + name); }
  }
  function cycleAccent(){
    accentIdx = (accentIdx + 1) % ACCENTS.length;
    applyAccent();
    try{ localStorage.setItem('jiarong-accent', ACCENTS[accentIdx]); }catch(e){}
    logEvent('ok', evtText('accent.' + ACCENTS[accentIdx]));
  }
  function toggleCollapse(){
    var collapsed = terminalEl.classList.toggle('is-collapsed');
    logEvent('info', evtText(collapsed ? 'collapse' : 'expand'));
  }
  function clearScreen(){
    contentEl.innerHTML = '';
    scrollBottom();
  }
  function bindDots(){
    var dots = document.querySelectorAll('#terminal .dot');
    for(var i = 0; i < dots.length; i++){
      dots[i].addEventListener('click', function(){
        var k = this.getAttribute('data-dot');
        if(k === 'clear'){ clearScreen(); logEvent('info', evtText('clear')); }
        else if(k === 'collapse'){ toggleCollapse(); }
        else if(k === 'accent'){ cycleAccent(); }
        focusInput();          /* 点完立刻把焦点还给输入框 */
      });
    }
  }

  /* ── 手机端快捷命令条 ────────────────────────────────────────────── */
  var QUICK_CMDS = ['about','hobbies','contact','whoami','now','tree','ls','help','clear'];
  function renderCmdbar(){
    if(!cmdbarEl) return;
    cmdbarEl.innerHTML = '';
    QUICK_CMDS.forEach(function(name){
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-cmd', name);
      b.textContent = name;
      b.setAttribute('aria-label', (S.lang === 'zh' ? '执行命令 ' : 'run command ') + name);
      cmdbarEl.appendChild(b);
    });
  }
  function bindCmdbar(){
    if(!cmdbarEl) return;
    cmdbarEl.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('button[data-cmd]') : null;
      if(!b) return;
      var cmd = b.getAttribute('data-cmd');
      pushHistory(cmd);
      histIndex = history.length;
      cmdLog.push(cmd);
      enqueue(function(){ fast = false; return execute(cmd); });
      focusInput();          /* 点完立刻把焦点还给输入框 */
    });
  }


  /* ── 移动端：命令抽屉 / 补全候选 / 历史 ─────────────────────────────
     手机上没有物理 Tab 键，↑↓ 也按不出来，所以桌面的补全和历史在手机上等于没有。
     这里补三样（都只在窄屏 ≤639px 出现，桌面端完全不受影响）：
       B. 底部抽屉 —— 上半是命令清单，下半是当前目录的可点文件树
                      （点目录 = cd，点文件 = cat）
       C. 补全候选条 —— 输入时实时给候选，点一下填进去（等于手机上的 Tab）
       D. 历史命令 —— 最近 20 条，点一下填回输入框
     文案在 content.js 的 mobile 块里，跟其它文案一个入口。 */
  var sheetEl     = document.getElementById('sheet');
  var sheetScrim  = document.getElementById('sheet-scrim');
  var sheetBody   = document.getElementById('sheet-body');
  var sheetTitle  = document.getElementById('sheet-title');
  var sheetCloseB = document.getElementById('sheet-close');
  var suggestEl   = document.getElementById('suggest');
  var btnSheet    = document.getElementById('btn-sheet');
  var btnHist     = document.getElementById('btn-hist');
  var lblPanel    = document.getElementById('lbl-panel');
  var lblHist     = document.getElementById('lbl-hist');
  var MOBILE_MAX  = 639;                 /* 跟 CSS 的移动端断点一致 */
  function isMobile(){ return (window.innerWidth || 9999) <= MOBILE_MAX; }

  function M(key){
    var m = S.mobile || {};
    var o = m[key];
    return (o && (o[S.lang] || o.en)) || '';
  }
  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* 跑一条命令：跟命令条按钮的点击处理一模一样 */
  function runCommand(cmd){
    if(!cmd){ return; }
    pushHistory(cmd);
    histIndex = history.length;
    cmdLog.push(cmd);
    enqueue(function(){ fast = false; return execute(cmd); });
  }

  /* ── B. 抽屉 ──────────────────────────────────────────────────── */
  var sheetMode = 'main';
  function sheetHtmlMain(){
    var h = [];
    /* 上半：命令清单 */
    h.push('<div class="msheet__sec">');
    h.push('<div class="msheet__label">' + esc(M('cmds')) + '</div>');
    h.push('<div class="msheet__grid">');
    COMMAND_NAMES.forEach(function(n){
      var d = cmdDesc(n);
      if(!d){
        /* help / ls / cd / cat 这些没有 desc，补一句简短说明 */
        var hint = (S.mobile && S.mobile.cmdHint && S.mobile.cmdHint[n.toLowerCase()]);
        if(hint){ d = hint[S.lang] || hint.en || ''; }
      }
      var needArg = (ARG_KIND[n.toLowerCase()] !== undefined);
      h.push('<button type="button" class="msheet__cmd' + (needArg ? ' is-arg' : '') +
             '" data-cmd="' + esc(n) + '"' + (needArg ? ' title="' + esc(M('needsArg')) + '"' : '') + '>' +
             '<b>' + esc(n) + '</b>' + (d ? '<span>' + esc(d) + '</span>' : '') + '</button>');
    });
    h.push('</div></div>');
    /* 下半：当前目录的文件树 */
    h.push('<div class="msheet__sec">');
    h.push('<div class="msheet__label">' + esc(M('files')) +
           ' <code>~/site' + (CWD ? '/' + esc(CWD) : '') + '</code></div>');
    var node = fsChildren(CWD);
    var items = [];
    if(CWD){
      items.push('<button type="button" class="msheet__file" data-cd="..">../<span>' + esc(M('up')) + '</span></button>');
    }
    if(node){
      node.dirs.forEach(function(d){
        items.push('<button type="button" class="msheet__file" data-cd="' + esc(d) + '">' + esc(d) + '/</button>');
      });
      node.files.forEach(function(f){
        if(f.hidden){ return; }              /* 隐藏素材不出现在列表里 */
        items.push('<button type="button" class="msheet__file" data-cat="' + esc(f.name) + '">' + esc(f.name) + '</button>');
      });
    }
    if(!items.length){
      items.push('<div class="msheet__empty">' + esc(M('empty')) + '</div>');
    }
    h.push('<div class="msheet__files">' + items.join('') + '</div>');
    h.push('</div>');
    return h.join('');
  }
  function sheetHtmlHistory(){
    var h = ['<div class="msheet__sec">'];
    h.push('<div class="msheet__label">' + esc(M('hist')) + '</div>');
    if(!history.length){
      h.push('<div class="msheet__empty">' + esc(M('empty')) + '</div>');
    } else {
      h.push('<div class="msheet__files">');
      history.slice(-20).reverse().forEach(function(c){
        h.push('<button type="button" class="msheet__file" data-fill="' +
               encodeURIComponent(c) + '">' + esc(c) + '</button>');
      });
      h.push('</div>');
    }
    h.push('</div>');
    return h.join('');
  }
  function openSheet(mode){
    if(!sheetEl){ return; }
    sheetMode = mode || 'main';
    sheetTitle.textContent = (sheetMode === 'hist') ? M('histTitle') : M('title');
    sheetBody.innerHTML = (sheetMode === 'hist') ? sheetHtmlHistory() : sheetHtmlMain();
    sheetEl.hidden = false;
    if(sheetScrim){ sheetScrim.hidden = false; }
    /* 收起软键盘：不然键盘会把抽屉顶到屏幕外面去 */
    try{ inputEl.blur(); }catch(e){}
  }
  function closeSheet(focus){
    if(!sheetEl){ return; }
    sheetEl.hidden = true;
    if(sheetScrim){ sheetScrim.hidden = true; }
    if(focus !== false){ focusInput(); }
  }
  function refreshSheet(){
    if(sheetEl && !sheetEl.hidden){ openSheet(sheetMode); }
  }

  /* ── C. 补全候选条 ────────────────────────────────────────────────
     匹配规则跟桌面端的 complete() 完全一致（命令名不区分大小写、
     文件和目录区分大小写、只补当前这一层）。
     这里单独写一份是为了不去动 complete() 的行为 —— 两边要改一起改。 */
  function suggestMatches(){
    var v = inputEl.value;
    if(!v){ return null; }
    var parts = v.split(/\s+/);
    var isFirst = parts.length === 1;
    var typed = parts[parts.length - 1];
    if(!typed){ return null; }
    var matches = [];
    if(isFirst){
      matches = COMMAND_NAMES.filter(function(c){
        return c.toLowerCase().indexOf(typed.toLowerCase()) === 0;
      });
    } else {
      var cmdName = (parts[0] || '').toLowerCase();
      var kind = ARG_KIND[cmdName];
      if(kind !== 'path' && kind !== 'dir'){ return null; }
      var slash = typed.lastIndexOf('/');
      var base = slash >= 0 ? typed.slice(0, slash + 1) : '';
      var name = slash >= 0 ? typed.slice(slash + 1) : typed;
      var dirAbs = absPath(base.replace(/\/$/, ''));
      var node = fsChildren(dirAbs);
      if(node){
        var cands = [];
        node.dirs.forEach(function(s){ cands.push(base + s + '/'); });
        if(kind === 'path'){
          node.files.forEach(function(f){
            if(f.hidden){ return; }
            cands.push(base + f.name);
          });
        }
        matches = cands.filter(function(c){
          return c.slice(base.length).indexOf(name) === 0;
        });
      }
    }
    if(!matches.length){ return null; }
    return { matches: matches, isFirst: isFirst, base: base || '' };
  }
  function fillSuggestion(c){
    var parts = inputEl.value.split(/\s+/);
    var isFirst = parts.length === 1;
    var head = parts.slice(0, parts.length - 1).join(' ');
    inputEl.value = (head ? head + ' ' : '') + c + (isFirst ? ' ' : '');
    syncCursor();
    renderSuggest();
  }
  function hideSuggest(){
    if(!suggestEl){ return; }
    suggestEl.hidden = true;
    suggestEl.innerHTML = '';
  }
  function renderSuggest(){
    if(!suggestEl){ return; }
    if(!isMobile()){ hideSuggest(); return; }
    var r = suggestMatches();
    if(!r){ hideSuggest(); return; }
    var items = [];
    r.matches.slice(0, 8).forEach(function(c){
      var label = r.isFirst ? c : c.slice(r.base.length);
      items.push('<button type="button" class="suggest__item" data-fill="' +
                 encodeURIComponent(c) + '">' + esc(label) + '</button>');
    });
    if(!items.length){ hideSuggest(); return; }
    suggestEl.innerHTML = items.join('');
    suggestEl.hidden = false;
  }

  /* ── D + B 的事件绑定 ─────────────────────────────────────────── */
  function refreshMobileLabels(){
    if(lblPanel){ lblPanel.textContent = M('panel'); }
    if(lblHist){ lblHist.textContent = M('histBtn'); }
    if(sheetCloseB){ sheetCloseB.setAttribute('aria-label', M('close') + ' / close'); }
  }
  function bindMobile(){
    refreshMobileLabels();
    if(btnSheet){
      btnSheet.addEventListener('click', function(){ openSheet('main'); });
    }
    if(btnHist){
      btnHist.addEventListener('click', function(){ openSheet('hist'); });
    }
    if(sheetCloseB){
      sheetCloseB.addEventListener('click', function(){ closeSheet(); });
    }
    if(sheetScrim){
      sheetScrim.addEventListener('click', function(){ closeSheet(); });
    }
    if(sheetBody){
      sheetBody.addEventListener('click', function(e){
        var b = e.target && e.target.closest ? e.target.closest('button') : null;
        if(!b){ return; }
        var cd   = b.getAttribute('data-cd');
        var cat  = b.getAttribute('data-cat');
        var fill = b.getAttribute('data-fill');
        var cmd  = b.getAttribute('data-cmd');
        if(cd !== null && cd !== undefined){
          runCommand('cd ' + cd);
          /* cd 之后刷新文件树（等命令跑完再刷） */
          setTimeout(function(){ refreshSheet(); }, 400);
          return;
        }
        if(cat !== null && cat !== undefined){
          runCommand('cat ' + (CWD ? CWD + '/' : '') + cat);
          closeSheet(false);
          return;
        }
        if(fill !== null && fill !== undefined){
          inputEl.value = decodeURIComponent(fill);
          syncCursor();
          closeSheet(false);
          renderSuggest();
          return;
        }
        if(cmd !== null && cmd !== undefined){
          if(ARG_KIND[cmd.toLowerCase()]){
            /* 要带参数的命令：只填命令词，让用户接着选文件 */
            inputEl.value = cmd + ' ';
            syncCursor();
            closeSheet(false);
            renderSuggest();
          } else {
            runCommand(cmd);
            closeSheet(false);
          }
          return;
        }
      });
    }
    if(suggestEl){
      suggestEl.addEventListener('click', function(e){
        var b = e.target && e.target.closest ? e.target.closest('button[data-fill]') : null;
        if(!b){ return; }
        fillSuggestion(decodeURIComponent(b.getAttribute('data-fill')));
      });
    }
    /* 打字时实时更新候选 */
    inputEl.addEventListener('input', function(){ renderSuggest(); });
    /* 回到宽屏就把抽屉和候选条收掉 */
    window.addEventListener('resize', function(){
      if(!isMobile()){
        closeSheet(false);
        hideSuggest();
      }
    });
    /* Esc 关闭抽屉 */
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && sheetEl && !sheetEl.hidden){ closeSheet(); }
    });
  }

  /* ── 启动 ────────────────────────────────────────────────────────── */
  /* 语言：**默认英文**。
     地址栏上的 ?lang=zh 也能开中文，但**只在这次访问生效** —— 读完就从地址栏去掉，
     所以下次刷新又是默认英文。
     以前这里会用 localStorage 记住上次选的语言，那三行已注释掉，要恢复就取消注释。 */
  /* try{
    var saved = localStorage.getItem('jiarong-lang');
    if(saved === 'zh' || saved === 'en'){ S.lang = saved; }
  }catch(e){} */
  var urlLang = langFromUrl();
  if(urlLang === 'zh' || urlLang === 'en'){ S.lang = urlLang; }
  cleanLangUrl();

  try{
    var acc = localStorage.getItem('jiarong-accent');
    if(acc){
      var ai = ACCENTS.indexOf(acc);
      if(ai >= 0){ accentIdx = ai; }
    }
  }catch(e){}
  applyAccent();

  applyChrome();
  bindLangBar();
  bindDots();
  bindCmdbar();
  bindMobile();
  startLog();
  syncCursor();
  syncLangBarState();     /* 初始状态：没在打印，按钮可点 */
  enqueue(function(){ fast = false; return boot(); });
  setTimeout(function(){ inputEl.focus(); }, 120);
})();
