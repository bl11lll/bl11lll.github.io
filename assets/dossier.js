/* ==========================================================================
   dossier.js —— 打印档案册的数据装配
   --------------------------------------------------------------------------
   文案全部来自 assets/content.js（EN/ZH 成对），ASCII 画来自 assets/ascii.js。
   这里只负责：挑内容、算排版比例、生成 DOM。不新增任何正文字句。
   ========================================================================== */

(function(){
  "use strict";

  var S = window.SITE;
  var LIB = window.ASCII_LIB || { items: [] };

  var MARK = /\{\{([gacdmetuy])\|([\s\S]*?)\}\}/g;
  var CLS  = { g:'g', a:'a', c:'c', d:'d', m:'m', u:'u', t:'d', y:'c', e:'' };

  var SITE_URL = 'https://bl11lll.github.io/';

  /* ── 语言 ───────────────────────────────────────────────────────────── */
  function langFromUrl(){
    var m = /[?&]lang=(zh|en)/i.exec(location.search);
    if(m){ return m[1].toLowerCase(); }
    return 'en';
  }
  var LANG = langFromUrl();
  function t(obj){
    if(obj == null){ return ''; }
    if(typeof obj === 'string'){ return obj; }
    return obj[LANG] || obj.en || '';
  }
  function pick(block){
    if(!block){ return []; }
    return block[LANG] || block.en || [];
  }

  /* ── 标记渲染：{{g|文字}} → <span class="g">文字</span> ─────────────── */
  function esc(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function mark(text){
    var out = '', last = 0, m;
    text = String(text).replace(/\{\{updated\|\}\}/g, UPDATED);
    MARK.lastIndex = 0;
    while((m = MARK.exec(text)) !== null){
      if(m.index > last){ out += esc(text.slice(last, m.index)); }
      var kind = m[1], body = m[2];
      if(kind === 'u'){
        var p = body.split('|');
        var href = p[0];
        var label = p.length > 1 ? p.slice(1).join('|') : p[0];
        out += '<a class="u" href="' + esc(href) + '">' + esc(label) + '</a>';
      } else if(kind === 'm'){
        out += '<a class="m" href="mailto:' + esc(body) + '">' + esc(body) + '</a>';
      } else {
        out += '<span class="' + (CLS[kind] || '') + '">' + esc(body) + '</span>';
      }
      last = m.index + m[0].length;
    }
    if(last < text.length){ out += esc(text.slice(last)); }
    return out;
  }

  /* 把 content.js 里的一组行渲染成 <ul class="blk"> ───────────────────── */
  /* 终端语境的分隔行和「More:」在纸上多余，去掉 */
  function skipLine(line){
    var s = String(line).trim();
    if(/^\{\{[gadcm]\|-----.*-----\}\}$/.test(s)){ return true; }
    if(/^\{\{d\|More:\}\}$/.test(s)){ return true; }
    if(/^\{\{d\|More:/.test(s)){ return true; }
    return false;
  }
  function block(lines, opt){
    opt = opt || {};
    var html = '<ul class="blk">';
    (lines || []).forEach(function(line){
      if(skipLine(line)){ return; }
      if(String(line).trim() === ''){
        html += '<li class="blank"></li>';
        return;
      }
      var cls = '';
      if(line.indexOf('{{e|}}') >= 0){ cls = 'entry'; }
      html += '<li' + (cls ? ' class="' + cls + '"' : '') + '>' + mark(line) + '</li>';
    });
    html += '</ul>';
    return html;
  }

  /* {{updated|}} = 算出来的日期（与 app.js 同一套算法） ───────────────── */
  var UPDATED_FALLBACK = '2026-11-23';
  function updatedDate(){
    var t = 0;
    try{ t = (document.lastModified ? Date.parse(document.lastModified) : 0); }catch(e){ t = 0; }
    if(!t || isNaN(t)){ return UPDATED_FALLBACK; }
    var d = new Date(t - 5 * 24 * 3600 * 1000);
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
    return y + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }
  var UPDATED = updatedDate();

  /* ── ASCII 素材挑选 ─────────────────────────────────────────────────── */
  function find(id){
    var items = LIB.items || [];
    for(var i = 0; i < items.length; i++){
      if(items[i].id === id){ return items[i]; }
    }
    return null;
  }
  /* 画廊里要用的几件：一张大的 + 一组小的 */
  var PICKS = [
    { id:'star_wars', label:{ en:'Star Wars', zh:'星球大战' } },
    { id:'balatro',   label:{ en:'Balatro',   zh:'小丑牌' } },
    { id:'guitar',    label:{ en:'Guitar',    zh:'吉他' } },
    { id:'game_boy',  label:{ en:'Game Boy',  zh:'游戏小子' } }
  ];

  /* 索引页：全部可见素材 */
  function allItems(){
    return (LIB.items || []).filter(function(it){ return !it.hidden; });
  }

  /* ── 页脚 ───────────────────────────────────────────────────────────── */
  function foot(pageNo, total){
    var qr = 'assets/img/qr-site.svg';
    return '<div class="pfoot">' +
      '<img class="pfoot__qr" src="' + qr + '" alt="" />' +
      '<div>' +
        '<div class="pfoot__url">' + SITE_URL + '</div>' +
        '<div>' + (LANG === 'zh' ? '扫码打开可交互的线上终端' : 'Scan to open the live, playable terminal') + '</div>' +
      '</div>' +
      '<div class="pfoot__no"><span class="pfoot__tag">' +
        (LANG === 'zh' ? '附加材料' : 'Supplementary Material') +
      '</span> · ' + pageNo + ' / ' + total + '</div>' +
      '</div>';
  }

  /* ── 页：封面 ───────────────────────────────────────────────────────── */
  function pageCover(){
    var m = S.meta;
    var avatar = S.ascii.avatar || [];

    var host = S.chrome.host;
    var tag = t(m.tagline);

    var html = '<section class="page cover">';
    html += '<div class="cover__win">';
    html += '<div class="cover__bar"><span class="cover__dots"><i></i><i></i><i></i></span><span>' + esc(host) + '</span></div>';
    html += '<h1 class="cover__name">Jiarong Liu</h1>';
    html += '<p class="cover__zh">' + (LANG === 'zh' ? '刘佳蓉' : '刘佳蓉') + '</p>';
    html += '<div class="cover__rule"></div>';
    html += '<p class="cover__tag">' + esc(tag) + '</p>';
    html += '<div class="cover__arts"><pre>' + esc(avatar.join('\n')) + '</pre></div>';
    html += '<div class="cover__hint">' +
      '<b>' + (LANG === 'zh' ? '这份材料里的东西都是真的。' : 'Everything in this document is real.') + '</b><br />' +
      (LANG === 'zh'
        ? '整份文档由我的个人网站打印而成 —— 一个可以真的敲命令的终端。<br />ASCII 画、照片和日志都来自那里。'
        : 'This document was printed from my personal website — a terminal you can actually type into.<br />The ASCII drawings, the photos, and the log all come from there.') +
      '</div>';
    html += '</div>';
    html += '</section>';
    return html;
  }

  /* ── 页：关于 ───────────────────────────────────────────────────────── */
  function pageAbout(){
    var C = S.commands || {};
    var html = '<section class="page">';
    html += '<h2 class="ptitle"><span>' + (LANG === 'zh' ? '我是谁' : 'Who I am') + '</span>' +
      '<small>' + (LANG === 'zh' ? '自我介绍 · 一句话版 + 完整版' : 'One-liner, then the longer version') + '</small></h2>';
    html += '<div class="pbody">';
    html += block(pick(C.whoami), {});
    html += '<p class="pnote"><b>' + (LANG === 'zh' ? '一句话：' : 'In one line: ') + '</b>' +
      esc(LANG === 'zh'
        ? '在严谨的数学证明和"能跑就行"的代码之间来回横跳的一只猫。'
        : 'Someone who ping-pongs between rigorous proofs and "if it runs, it\'s good enough" code — with a cat keeping watch.') +
      '</p>';
    html += '<h3 class="psub">' + (LANG === 'zh' ? '详细一点' : 'A little more') + '</h3>';
    html += block(pick(C.about), {});
    html += '</div>';
    html += '</section>';
    return html;
  }

  /* ── 页：现在在干嘛 + 爱好 ─────────────────────────────────────────── */
  function pageNow(){
    var C = S.commands || {};
    var html = '<section class="page">';
    html += '<h2 class="ptitle"><span>' + (LANG === 'zh' ? '现在' : 'Now') + '</span>' +
      '<small>' + (LANG === 'zh' ? '最近在干嘛' : 'What I am up to') + '</small></h2>';
    html += '<div class="pbody">';
    html += block(pick(C.now), {});
    html += '<p class="pnote"><b>' + (LANG === 'zh' ? '爱好清单：' : 'Daily hobbies: ') + '</b>' +
      (LANG === 'zh' ? '键盘与钢琴、吉他、画画、手工、摄影、游泳、游戏、影视，外加养猫。' :
                      'Keyboard and piano, guitar, drawing, crafts, photography, swimming, games, cinema — plus one cat.') +
      '</p>';
    html += '</div>';
    html += '</section>';
    return html;
  }

  /* ── 页：生活页（爱好全文） ───────────────────────────────────────── */
  function pageHobbies(){
    var C = S.commands || {};
    var html = '<section class="page">';
    html += '<h2 class="ptitle"><span>' + (LANG === 'zh' ? '日常' : 'Daily') + '</span>' +
      '<small>' + (LANG === 'zh' ? '一些非正式的记录' : 'Some unofficial logs about me') + '</small></h2>';
    html += '<div class="pbody">';
    html += block(pick(C.hobbies), {});
    html += '</div>';
    html += '</section>';
    return html;
  }

  /* ── 页：ASCII 画廊 ────────────────────────────────────────────────── */
  /* 字号不靠公式猜：用 canvas 量真实字符串宽度，反推刚好铺满的字号。
     等宽字体换算比例在不同字体/平台下会差，实测才准。 */
  var MEASURE_PX = 200;   /* 量的时候用多大字号 */
  var PT_PER_PX = 0.75;   /* 1px = 0.75pt */

  function artBlock(it, title, note, opt){
    opt = opt || {};
    var html = '<li class="gal__item' + (opt.narrow ? ' gal__item--narrow' : '') + '" data-w="' + it.w + '" data-h="' + it.h + '">';
    html += '<div class="gal__hd"><span class="gal__name">' + esc(title) + '</span>' +
      '<span class="gal__size">' + it.w + '×' + it.h + '</span></div>';
    if(note){ html += '<div class="gal__note">' + esc(note) + '</div>'; }
    html += '<pre class="art">' + esc((it.lines || []).join('\n')) + '</pre>';
    html += '</li>';
    return html;
  }

  /* 量一行最宽的文本在给定字号下有多宽（px） */
  var _canvas = null;
  function measureWidth(text, px, family){
    if(!_canvas){ _canvas = document.createElement('canvas'); }
    var ctx = _canvas.getContext('2d');
    ctx.font = px + 'px ' + family;
    return ctx.measureText(text).width;
  }

  /* 排版一趟：给每张画算字号 */
  function layoutArts(){
    var family = '"JBMono", "Microsoft YaHei", monospace';
    var items = document.querySelectorAll('.gal__item');
    Array.prototype.forEach.call(items, function(item){
      var pre = item.querySelector('pre.art');
      if(!pre){ return; }
      var lines = (pre.textContent || '').split('\n');
      var widest = '';
      lines.forEach(function(l){ if(l.length > widest.length){ widest = l; } });
      if(!widest){ return; }

      /* 宽度：pre 实际可用宽（去掉 item 的 padding） */
      var cs = getComputedStyle(item);
      var availW = item.clientWidth
        - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
      if(availW <= 0){ return; }

      /* 高度：pbody 剩余高度减去 item 里其它内容 */
      var body = item.closest('.pbody');
      var availH = body ? body.clientHeight : 0;
      if(availH > 0){
        var chrome = item.clientHeight - pre.getBoundingClientRect().height;
        availH = availH - chrome;
      }

      /* 先按宽度算：量一次实际宽度，再线性缩放 */
      var wAt = measureWidth(widest, MEASURE_PX, family);
      var fsPx = MEASURE_PX * (availW / wAt);
      /* 再按高度收：行高 1.16 */
      if(availH > 0 && lines.length){
        var byH = availH / (lines.length * 1.16);
        if(byH < fsPx){ fsPx = byH; }
      }
      if(fsPx <= 0){ return; }
      pre.style.fontSize = (fsPx * PT_PER_PX).toFixed(2) + 'pt';
    });
  }

  /* 画廊页：按「行」装箱。
     一行可以放：1 张宽画，或 2 张窄画。每行单独一页。 */
  var NARROW_MAX_W = 50;

  function pageGallery(){
    var big = find('star_wars');
    var items = [];
    PICKS.forEach(function(p){
      var it = find(p.id);
      if(it && it !== big){ items.push({ it:it, p:p }); }
    });

    /* 先把宽画、窄画分开 */
    var wide = [], narrow = [];
    items.forEach(function(e){
      if(e.it.w >= NARROW_MAX_W){ wide.push(e); } else { narrow.push(e); }
    });

    /* 一行放两张窄画 */
    var rows = [];
    for(var i = 0; i < narrow.length; i += 2){
      rows.push({ pair:true, items:[narrow[i], narrow[i+1]].filter(Boolean) });
    }
    wide.forEach(function(e){ rows.push({ pair:false, items:[e] }); });

    var html = '';
    rows.forEach(function(row){
      html += '<section class="page">';
      html += '<h2 class="ptitle"><span>' + (LANG === 'zh' ? 'ASCII 画廊' : 'ASCII Gallery') + '</span>' +
        '<small>' + (LANG === 'zh'
          ? '我用字符画下来的东西 —— 全部可以 cat 出来看'
          : 'Things I drew with characters — every one of them can be catted open on the site') + '</small></h2>';
      html += '<div class="pbody"><ul class="gal">';
      row.items.forEach(function(e){
        html += artBlock(e.it, t(e.it.title) || e.p.label[LANG] || e.p.label.en, t(e.it.note),
          { narrow: row.pair });
      });
      html += '</ul></div>';
      html += '</section>';
    });
    return html;
  }

  /* 大图独占一页：铺满，视觉冲击最强 */
  function pageGalleryBig(){
    var it = find('star_wars');
    var html = '<section class="page page--art">';
    html += '<h2 class="ptitle"><span>' + (LANG === 'zh' ? 'ASCII 画廊' : 'ASCII Gallery') + '</span>' +
      '<small>' + (LANG === 'zh' ? '一张大的，慢慢看' : 'One big one — take your time') + '</small></h2>';
    html += '<div class="pbody"><ul class="gal">';
    if(it){
      html += artBlock(it, t(it.title) || 'Star Wars', t(it.note), {});
    }
    html += '</ul></div>';
    html += '</section>';
    return html;
  }

  /* ── 页：画廊索引 ──────────────────────────────────────────────────── */
  function pageIndex(){
    var items = allItems();
    var html = '<section class="page">';
    html += '<h2 class="ptitle"><span>' + (LANG === 'zh' ? '全部素材' : 'Full Index') + '</span>' +
      '<small>' + (LANG === 'zh'
        ? '共 ' + items.length + ' 张 · 在线可以逐张打开'
        : items.length + ' pieces in total — open them one by one online') + '</small></h2>';
    html += '<div class="pbody"><ul class="gidx">';
    items.forEach(function(it){
      var title = t(it.title) || it.id;
      var path = it.path || it.file;
      html += '<li><span class="s">' + esc(title) + '</span> <span class="p">' + esc(path) + '</span></li>';
    });
    html += '</ul>';
    html += '<p class="pnote"><b>' + (LANG === 'zh' ? '怎么打开：' : 'How to open them: ') + '</b>' +
      (LANG === 'zh' ? '在终端里输入 cat gallery/&lt;文件名&gt;，或者 cd gallery 一层层逛。'
                      : 'Type cat gallery/&lt;file&gt; in the terminal, or cd gallery and wander.') +
      '</p>';
    html += '</div>';
    html += '</section>';
    return html;
  }

  /* ── 页：怎么玩 ─────────────────────────────────────────────────────── */
  function pagePlay(){
    var cmds = [
      { c:'help',              d:'view all commands' },
      { c:'about',             d:'about me' },
      { c:'hobbies',           d:'daily hobbies' },
      { c:'whoami',            d:'one-line self intro' },
      { c:'now',               d:'what I am up to' },
      { c:'ls',                d:'list the current folder' },
      { c:'tree',              d:'the whole directory tree' },
      { c:'cat notes.md',      d:'my recent log' },
      { c:'cat README.md',     d:'the manual' },
      { c:'pwd jiarong',       d:'where I am' },
      { c:'clear',             d:'clear the screen' }
    ];
    var keys = S.keys || {};
    var kl = keys[LANG] || keys.en || [];

    var html = '<section class="page">';
    html += '<h2 class="ptitle"><span>' + (LANG === 'zh' ? '怎么玩' : 'How to play') + '</span>' +
      '<small>' + (LANG === 'zh' ? '这是一个真的终端 —— 这些命令都能敲' : 'It is a real terminal — these all work') + '</small></h2>';
    html += '<div class="pbody">';
    html += '<ul class="play__cmds">';
    html += '<li><span class="c">~/site %</span></li>';
    cmds.forEach(function(c){
      html += '<li>  <span class="c">' + esc(c.c) + '</span>' +
        new Array(Math.max(2, 22 - c.c.length)).join(' ') + '<span class="d">' + esc(c.d) + '</span></li>';
    });
    html += '</ul>';
    html += '<ul class="play__keys">';
    kl.forEach(function(k){
      /* keys 里每项是 [顶, 中, 底, 说明] */
      html += '<li class="play__key">' +
        '<pre class="play__keybox">' + esc(k[0]) + '\n' + esc(k[1]) + '\n' + esc(k[2]) + '</pre>' +
        '<span class="play__keydesc">' + esc(k[3]) + '</span>' +
        '</li>';
    });
    html += '</ul>';
    html += '<div class="play__shot"><img src="assets/img/terminal-shot.png" alt="" /></div>';
    html += '<p class="play__cap">' +
      (LANG === 'zh' ? '我的网站首页 —— 一个可以输入命令的终端窗口。' : 'The homepage — a terminal window you can type into.') +
      '</p>';
    html += '</div>';
    html += '</section>';
    return html;
  }

  /* ── 页：联系方式 ───────────────────────────────────────────────────── */
  function pageContact(){
    var html = '<section class="page">';
    html += '<h2 class="ptitle"><span>' + (LANG === 'zh' ? '联系我' : 'Contact') + '</span>' +
      '<small>' + (LANG === 'zh' ? '想聊什么都行' : 'Open to anything') + '</small></h2>';
    html += '<div class="pbody">';
    html += '<ul class="contact__rows">';
    html += '<li><span class="k">' + (LANG === 'zh' ? '邮箱' : 'Mail') + '</span>' +
      '<span class="v"><a class="m" href="mailto:liu_jiarong2027@163.com">liu_jiarong2027@163.com</a></span></li>';
    html += '<li><span class="k">' + (LANG === 'zh' ? '坐标' : 'Where') + '</span>' +
      '<span class="v">' + (LANG === 'zh' ? '广东汕头 / 江苏常州' : 'Shantou, Guangdong / Changzhou, Jiangsu') + '</span></li>';
    html += '<li><span class="k">' + (LANG === 'zh' ? '网站' : 'Web') + '</span>' +
      '<span class="v"><a class="u" href="' + SITE_URL + '">' + SITE_URL + '</a></span></li>';
    html += '<li><span class="k">' + (LANG === 'zh' ? 'B 站' : 'Bilibili') + '</span>' +
      '<span class="v">UID: 95889873</span></li>';
    html += '</ul>';
    html += '<div class="contact__qr">' +
      '<img src="assets/img/qr-site.svg" alt="" />' +
      '<div><b>' + (LANG === 'zh' ? '扫一下，敲两下。' : 'Scan it. Type a few commands.') + '</b><br />' +
      (LANG === 'zh'
        ? '这个二维码指向我那个可以交互的终端网站。<br />里面所有的东西，这份 PDF 里都有。'
        : 'The code points at my interactive terminal site.<br />Everything in this PDF is in there, and more.') +
      '<br /><em>' + SITE_URL + '</em></div>' +
      '</div>';
    html += '</div>';
    html += '</section>';
    return html;
  }

  /* ── 组装 ───────────────────────────────────────────────────────────── */
  function build(){
    var root = document.getElementById('pages');
    var builders = [pageCover, pageAbout, pageNow, pageHobbies, pageGalleryBig, pageGallery, pageIndex, pagePlay, pageContact];
    /* 先算出总页数：画廊那页可能拆成多页 */
    var sections = [];
    builders.forEach(function(fn){
      var sec = fn();
      /* 一个 builder 可能吐出多页（<section>…</section> 重复） */
      var parts = sec.split(/(?=<section class="page)/).filter(function(s){ return s.trim() !== ''; });
      parts.forEach(function(p){ sections.push(p); });
    });
    var total = sections.length;
    var html = '';
    sections.forEach(function(sec, i){
      var inner = sec.replace(/^<section class="page[^"]*">/, '').replace(/<\/section>$/, '');
      html += '<section class="page">' + inner + foot(i + 1, total) + '</section>';
    });
    root.innerHTML = html;
  }

  function boot(){
    build();
    var title = document.getElementById('doctitle');
    if(title){ title.textContent = 'Jiarong Liu — ' + (LANG === 'zh' ? '附加材料' : 'Supplementary Material'); }
    /* 等字体加载完再排 ASCII 画，否则量到的宽度不准 */
    var go = function(){ layoutArts(); };
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(go).catch(go);
    } else {
      window.setTimeout(go, 60);
    }
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
