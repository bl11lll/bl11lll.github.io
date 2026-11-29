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

  /* 行内 markdown：介绍部分照抄原文，`code` 和 **加粗** 的记号要留住 ───── */
  function inline(text){
    var s = esc(text);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    return s;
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
    /* balatro 那页按批注删掉了 */
    /* { id:'balatro',   label:{ en:'Balatro',   zh:'小丑牌' } }, */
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
        '~/jiarong' +
      '</span> · ' + pageNo + ' / ' + total + '</div>' +
      '</div>';
  }


  /* ── 页：项目介绍（英文原文照抄 + 中文原生重写） ───────────────────── */
  function buildIntro(){
    var I = (S.dossier || {}).intro || {};
    var html = '<section class="page">';
    html += '<div class="pbody">';

    html += '<div class="intro__kicker">' + esc(t(I.kicker)) + '</div>';
    html += '<div class="intro__url"><code>' + esc(I.url) + '</code></div>';

    (pick(I.lead) || []).forEach(function(p){
      html += '<p class="intro__p">' + inline(p) + '</p>';
    });

    /* 网址 + 二维码引导（插在介绍与「How it was built」之间） */
    html += '<div class="guide">';
    html += '<div class="guide__txt"><b>' +
      (LANG === 'zh' ? '现在就进去' : 'Go straight in') + '</b><br />' + inline(t(I.guide)) + '</div>';
    html += '<img class="guide__qr" src="assets/img/qr-site.svg" alt="" />';
    html += '</div>';

    html += '</div>';
    html += '</section>';

    /* 第二页：怎么搭起来的 */
    html += '<section class="page">';
    html += '<div class="pbody">';
    html += '<h3 class="intro__h">' + esc(t(I.builtTitle)) + '</h3>';
    html += '<p class="intro__p">' + inline(t(I.builtLead)) + '</p>';

    html += '<ul class="intro__list">';
    (I.builtBullets || []).forEach(function(b){
      html += '<li><b>' + esc(t(b.t)) + '</b><span>' + inline(t(b.d)) + '</span></li>';
    });
    html += '</ul>';

    html += '<p class="intro__p intro__outro">' + inline(t(I.outro)) + '</p>';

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

  function buildGalRows(){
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
  function buildGal(){
    var it = find('star_wars');
    var html = '<section class="page page--art">';
    html += '<div class="pbody"><ul class="gal">';
    if(it){
      html += artBlock(it, t(it.title) || 'Star Wars', t(it.note), {});
    }
    html += '</ul></div>';
    html += '</section>';
    return html;
  }

  /* ── 页：画廊索引 ──────────────────────────────────────────────────── */
  function buildIdx(){
    var items = allItems();
    var html = '<section class="page">';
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

    /* ── 页：怎么玩 ─────────────────────────────────────────────────────────
     这一页只留命令清单和快捷键图；里面的终端截图按批注去掉了
     （界面展示那节有整屏截图，不需要重复）。 */
  function buildPlay(){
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
      // keys 里每项是 [顶, 中, 底, 说明]
      html += '<li class="play__key">' +
        '<pre class="play__keybox">' + esc(k[0]) + '\n' + esc(k[1]) + '\n' + esc(k[2]) + '</pre>' +
        '<span class="play__keydesc">' + esc(k[3]) + '</span>' +
        '</li>';
    });
    html += '</ul>';
    html += '</div>';
    html += '</section>';
    return html;
  }

  /* ── 旧版备份（已停用） ────────────────────────────────────────────────
     下面这份是带终端截图的旧版 buildPlay，现在用的版本在上面（没有截图）。
     留着是为了以后想把截图放回去时有个参照。 */
  /* function buildPlay(){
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
      // keys 里每项是 [顶, 中, 底, 说明]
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
  } */

  /* ── 页：联系方式 ───────────────────────────────────────────────────── */
  function buildContact(){
    var html = '<section class="page">';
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

  /* ── 页：界面展示 ───────────────────────────────────────────────────── */
  /* 两张整页截图 + 一页趣味图片（用的就是站内那两张小画） */
  var SHOW_SHOTS = [
    {
      img:   'assets/img/shot-home.png',
      label: { en: 'THE FIRST SCREEN', zh: '第一屏' },
      cap: {
        en: 'The homepage as you arrive it. The intro types itself out, and "Hi, I\'m Jiarong" lands in green.',
        zh: '刚进网站时的样子。开场白会自己一个字一个字敲出来，"Hi, I\'m Jiarong" 是绿色的。'
      }
    },
    {
      img:   'assets/img/shot-panel.png',
      label: { en: 'LOG & SHORTCUTS', zh: '日志与快捷键' },
      cap: {
        en: 'Under the window: a live output log on top, and the keyboard shortcuts that work everywhere on the page.',
        zh: '窗口下面：上面是实时输出日志，下面是全站都能用的快捷键。'
      }
    }
  ];

  function buildShowcase(){
    var html = '';

    SHOW_SHOTS.forEach(function(s){
      html += '<section class="page">';
      html += '<div class="pbody">';
      html += '<div class="shot__label">' + esc(t(s.label)) + '</div>';
      html += '<div class="shot"><img class="shot__img" src="' + s.img + '" alt="" /></div>';
      html += '<p class="shot__cap">' + esc(t(s.cap)) + '</p>';
      html += '</div></section>';
    });

    /* 趣味图片页按批注删掉了（画在附录里都有）
    /*     var picks = [find('guitar'), find('game_boy')];
    html += '<section class="page">';
    html += '<div class="pbody">';
    html += '<div class="shot__label">' + (LANG === 'zh' ? '一些画' : 'SOME DRAWINGS') + '</div>';
    html += '<ul class="gal">';
    picks.forEach(function(it){
      if(it){ html += artBlock(it, t(it.title) || it.id, t(it.note), { narrow:true }); }
    });
    html += '</ul>';
    html += '<p class="shot__cap">' +
      (LANG === 'zh'
        ? '这两张在站内都能单独打开：cat gallery/&lt;文件名&gt;。画都在 gallery/ 下面。'
        : 'Each one opens on the site: cat gallery/&lt;file&gt;. All the drawings live under gallery/.') +
      '</p>';
    html += '</div></section>'; */
    return html;
  }

  /* ── 组装 ───────────────────────────────────────────────────────────── */
  /* 双层结构：
     正文三章（写给申请委员会）+ 附录四节（留给会玩的人）。
     目录页的页码是算出来的，不是写死的 —— 章节增删会自动重排。 */

  /* 章节表：kind 决定它进正文还是附录；num 是目录里显示的编号 */
  var CHAPTERS = [
    { kind:'body', key:'intro',   num:'§1',  build:buildIntro },
    { kind:'body', key:'play',    num:'§2',  build:buildPlay },
    { kind:'body', key:'show',    num:'§3',  build:buildShowcase },
    { kind:'app',  key:'gal',     num:'A.1', build:buildGal },
    { kind:'app',  key:'idx',     num:'A.2', build:buildIdx },
    { kind:'app',  key:'contact', num:'A.3', build:buildContact }
  ];

  /* 画廊这一章有两组内容：一张大图独占页 + 若干张小图排版 */
  var CHAPTER_EXTRA = {
    gal: [ buildGalRows ]
  };

  function chapterMeta(kind, key){
    var D = S.dossier || {};
    var group = kind === 'body' ? (D.body || {}) : (D.app || {});
    return group[key] || { title:{ en:key, zh:key }, lead:{ en:'', zh:'' } };
  }

  /* 一章可能占多页（画廊 3 页）。返回该章的页数与每页内容 */
  function chapterSections(ch){
    var raw = ch.build();
    var parts = raw.split(/(?=<section class="page)/).filter(function(s){ return s.trim() !== ''; });
    var out = parts.map(function(p){
      return p.replace(/^<section class="page[^"]*">/, '').replace(/<\/section>$/, '');
    });
    /* 这一章额外的几组内容（比如画廊的大图页 + 小图页） */
    var extra = CHAPTER_EXTRA[ch.key] || [];
    extra.forEach(function(fn){
      var raw2 = fn();
      raw2.split(/(?=<section class="page)/).filter(function(s){ return s.trim() !== ''; }).forEach(function(p){
        out.push(p.replace(/^<section class="page[^"]*">/, '').replace(/<\/section>$/, ''));
      });
    });
    return out;
  }

  function build(){
    var root = document.getElementById('pages');
    var D = S.dossier || {};

    /* 先算每章占几页，目录页码要用 */
    var plan = CHAPTERS.map(function(ch){
      return { ch:ch, pages:chapterSections(ch) };
    });

    var frontPages = 2;   /* 封面 + 摘要与目录 */
    var page = frontPages + 1;
    plan.forEach(function(p){
      p.start = page;
      p.end = page + p.pages.length - 1;
      page = p.end + 1;
    });
    var total = page - 1;

    var html = '';

    /* 封面 */
    html += '<section class="page page--cover">' + coverInner() + foot(1, total) + '</section>';

    /* 摘要 + 目录 */
    html += '<section class="page page--toc">' + tocInner(plan, total) + foot(2, total) + '</section>';

    /* 正文与附录 */
    var n = frontPages + 1;
    plan.forEach(function(p){
      var meta = chapterMeta(p.ch.kind, p.ch.key);
      var title = t(meta.title);
      var lead = t(meta.lead);
      p.pages.forEach(function(inner, i){
        var head = '';
        /* 章节第一页给大标题，后面的页只给页眉 */
        if(i === 0){
          head = '<h2 class="ptitle"><span>' + esc(title) + '</span>' +
            (lead ? '<small>' + esc(lead) + '</small>' : '') + '</h2>';
        }
        var running = '<div class="phead">' + esc(title) + '</div>';
        var cls = 'page';
        if(/page--art/.test(inner)){ cls += ' page--art'; }
        html += '<section class="' + cls + '">' + running + head + inner + foot(n, total) + '</section>';
        n++;
      });
    });

    root.innerHTML = html;
  }

  /* ── 封面（报告体例） ───────────────────────────────────────────────── */
  function coverInner(){
    var D = S.dossier || {};
    var avatar = S.ascii.avatar || [];
    var html = '';
    html += '<div class="rcov">';
    html += '<div class="rcov__top">' + esc(t(D.date)) + '</div>';
    html += '<div class="rcov__mid">';
    html += '<div class="rcov__left">';
    html += '<h1 class="rcov__title">' + esc(t(D.title)) + '</h1>';
    html += '<p class="rcov__sub">' + esc(t(D.sub)) + '</p>';
    html += '</div>';
    html += '<div class="rcov__art"><pre>' + esc(avatar.join('\n')) + '</pre></div>';
    html += '</div>';
    html += '<div class="rcov__by">';
    html += '<div class="rcov__name">Jiarong Liu <span>' + (LANG === 'zh' ? '刘佳蓉' : '') + '</span></div>';
    html += '<div class="rcov__meta">' + esc(t(S.meta.tagline)) + '</div>';
    html += '<div class="rcov__meta">' + esc(S.chrome.host) + '</div>';
    html += '</div>';
    html += '<div class="rcov__note">' +
      (LANG === 'zh'
        ? '这份材料里的东西都是真的。它由我的个人网站打印而成 —— 一个可以真的敲命令的终端。<br />项目介绍、ASCII 画和界面截图都来自那里。'
        : 'Everything in this document is real. It was printed from my personal website — a terminal you can actually type into.<br />The project notes, the ASCII drawings, and the interface shots all come from there.') +
      '</div>';
    html += '</div>';
    return html;
  }

  /* ── 摘要 + 目录 ────────────────────────────────────────────────────── */
  function tocInner(plan, total){
    var D = S.dossier || {};
    var html = '';
    html += '<h2 class="ptitle"><span>' + esc(t(D.tocLabel)) + '</span></h2>';

    /* 摘要 */
    html += '<div class="abs">';
    html += '<div class="abs__label">' + esc(t(D.abstractLabel)) + '</div>';
    html += '<p class="abs__text">' + esc(t(D.abstract)) + '</p>';
    /* 关键词行按批注去掉了（要的话把下面那行取消注释即可） */
    /* html += '<div class="abs__kw"><b>' + esc(t(D.keywordsLabel)) + '</b> ' + esc(t(D.keywords)) + '</div>'; */
    html += '</div>';

    /* 目录 */
    html += '<ul class="toc">';
    var lastKind = '';
    plan.forEach(function(p){
      var meta = chapterMeta(p.ch.kind, p.ch.key);
      if(p.ch.kind !== lastKind){
        var label = p.ch.kind === 'body' ? t(D.bodyLabel) : t(D.appLabel);
        html += '<li class="toc__group">' + esc(label) + '</li>';
        lastKind = p.ch.kind;
      }
      var num = p.ch.num;
      html += '<li class="toc__row"><span class="toc__num">' + esc(num) + '</span>' +
        '<span class="toc__name">' + esc(t(meta.title)) + '</span>' +
        '<span class="toc__dots"></span>' +
        '<span class="toc__page">' + (p.pages.length > 1 ? (p.start + '–' + p.end) : p.start) + '</span></li>';
    });
    html += '</ul>';
    return html;
  }

  function boot(){
    build();
    var title = document.getElementById('doctitle');
    if(title){ title.textContent = '~/jiarong % whoami'; }
    document.title = '~/jiarong % whoami';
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
