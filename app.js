const USER = 'hellociao1';
const GH_PAGES = 'https://' + USER + '.github.io';
const CONTACT_EMAIL = 'cute_snake@outlook.com';

const CUSTOM_URL = {
  "ascii-video-converter": "https://scn68s6qt2b0.doubao.link/app/app_17j9xhg8z5c"
};

const SNAPSHOT = [
  {name:"ascii-video-converter", description:"把任意视频实时转换成 ASCII 字符动画，纯前端、本机处理、不上传。", language:"HTML", stargazers_count:0, forks_count:0, pushed_at:"2026-11-18T12:50:59Z", deployed:true, html_url:"https://github.com/hellociao1/ascii-video-converter"},
  {name:"-videos-play", description:"一个可以将视频转换成 ascll 视频的转换器", language:"HTML", stargazers_count:1, forks_count:1, pushed_at:"2026-11-19T04:37:59Z", deployed:false, html_url:"https://github.com/hellociao1/-videos-play"},
  {name:"-", description:"我要认真了！，！", language:"HTML", stargazers_count:1, forks_count:1, pushed_at:"2026-11-15T15:15:45Z", deployed:false, html_url:"https://github.com/hellociao1/-"},
  {name:"sr-rocket-sim", description:"纯前端高仿真多星球火箭模拟器 (SimpleRockets 风格)", language:"HTML", stargazers_count:1, forks_count:1, pushed_at:"2026-10-14T05:48:39Z", deployed:true, html_url:"https://github.com/hellociao1/sr-rocket-sim"},
  {name:"----aeyp", description:"Deployed via GitHub Pages tool", language:"HTML", stargazers_count:1, forks_count:1, pushed_at:"2026-10-05T12:12:57Z", deployed:true, html_url:"https://github.com/hellociao1/----aeyp"},
  {name:"ascll-video", description:"Static site deployed with GitHub Pages Super Deploy", language:null, stargazers_count:0, forks_count:0, pushed_at:"2026-11-19T05:16:11Z", deployed:false, html_url:"https://github.com/hellociao1/ascll-video"},
  {name:"mini-browser-ai", description:"纯手写单文件浏览器AI，支持编程、网页学习、语音对话、自动总结", language:"HTML", stargazers_count:0, forks_count:0, pushed_at:"2026-10-04T11:52:34Z", deployed:false, html_url:"https://github.com/hellociao1/mini-browser-ai"}
];

let worksCache = [];
const grid = document.getElementById('works-grid');
const state = document.getElementById('works-state');
const modal = document.getElementById('preview-modal');
const iframe = document.getElementById('preview-iframe');
const urlEl = document.getElementById('preview-url');

function setLoading(){
  grid.innerHTML = '';
  state.innerHTML = '<div class="spin"></div>正在从 GitHub 拉取作品…';
}
function setError(msg){
  state.innerHTML = '<div>⚠️ ' + msg + '</div>';
}
function clearState(){ state.innerHTML = ''; }

async function api(path){
  const res = await fetch('https://api.github.com' + path, {headers:{'Accept':'application/vnd.github+json'}});
  if(res.status === 403 || res.status === 429){ throw new Error('GitHub API 访问限额已用完，请稍后再刷新。'); }
  if(!res.ok){ throw new Error('加载失败（HTTP ' + res.status + '）。'); }
  return res.json();
}

async function listHtmlFiles(repo){
  try{
    const branch = repo.default_branch || 'main';
    const r = await api('/repos/' + USER + '/' + encodeURIComponent(repo.name) + '/contents?ref=' + encodeURIComponent(branch));
    if(!Array.isArray(r)) return [];
    return r.filter(f => f.type === 'file' && /\.html?$/i.test(f.name));
  }catch(e){ return []; }
}

function pickEntry(htmlFiles, repo){
  if(!htmlFiles || !htmlFiles.length) return null;
  const branch = repo.default_branch || 'main';
  const idx = htmlFiles.find(f => f.name.toLowerCase() === 'index.html');
  const f = idx || htmlFiles[0];
  const dir = f.path.includes('/') ? f.path.slice(0, f.path.lastIndexOf('/') + 1) : '';
  return {
    path: f.path,
    download_url: f.download_url,
    baseUrl: 'https://raw.githubusercontent.com/' + USER + '/' + encodeURIComponent(repo.name) + '/' + encodeURIComponent(branch) + '/' + dir
  };
}

async function probeDeployed(repo){
  if(CUSTOM_URL[repo.name]) return true;
  try{
    const r = await fetch(
      'https://api.github.com/repos/' + USER + '/' + encodeURIComponent(repo.name) + '/pages',
      {headers:{'Accept':'application/vnd.github+json'}}
    );
    if(r.status === 200) return true;
    if(r.status === 404) return false;
  }catch(e){}
  const files = await listHtmlFiles(repo);
  return files.some(f => f.name.toLowerCase() === 'index.html');
}

function relTime(iso){
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if(s < 60) return '刚刚';
  const m = Math.floor(s/60); if(m < 60) return m + ' 分钟前';
  const h = Math.floor(m/60); if(h < 24) return h + ' 小时前';
  const d = Math.floor(h/24); if(d < 30) return d + ' 天前';
  const mo = Math.floor(d/30); if(mo < 12) return mo + ' 个月前';
  return Math.floor(mo/12) + ' 年前';
}

function escapeHtml(str){
  return String(str == null ? '' : str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function pageUrl(repo){
  return CUSTOM_URL[repo.name] || (GH_PAGES + '/' + encodeURIComponent(repo.name) + '/');
}

function cardHtml(repo){
  const deployed = repo.deployed;
  const desc = escapeHtml(repo.description || '这个仓库还没有填写简介。');
  const lang = escapeHtml(repo.language || '—');
  const page = pageUrl(repo);
  const badge = deployed
    ? '<span class="tag-live">已部署</span>'
    : '<span class="tag-off">未部署</span>';
  const addr = deployed
    ? '<a class="addr-url" href="' + page + '" target="_blank" rel="noopener" data-preview="' + page + '">' + escapeHtml(page) + '</a>'
    : '<span class="addr-url addr-off">' + escapeHtml(page) + '</span>';
  let primary;
  if(deployed){
    primary = '<a class="btn-sm btn-live" href="' + page + '" target="_blank" rel="noopener" data-preview="' + page + '">在线预览</a>';
  }else if(repo.entry){
    primary = '<button class="btn-sm btn-run" type="button" data-run="' + escapeHtml(repo.name) + '">在线运行</button>';
  }else{
    primary = '<span class="btn-sm btn-src" style="cursor:default;color:#6b7280">无 HTML 文件</span>';
  }
  return '<article class="card">'
    + '<div class="thumb"><span class="mono">' + escapeHtml(repo.name.charAt(0).toUpperCase()) + '</span></div>'
    + '<div><h3>' + escapeHtml(repo.name) + ' ' + badge + '</h3>'
    + '<p class="desc">' + desc + '</p></div>'
    + '<div class="address-row"><span class="addr-label">访问地址</span>' + addr + '</div>'
    + '<div class="meta">'
    + '<span>语言 <b>' + lang + '</b></span>'
    + '<span>★ <b>' + repo.stargazers_count + '</b></span>'
    + '<span>⑂ <b>' + repo.forks_count + '</b></span>'
    + '<span>更新于 <b>' + relTime(repo.pushed_at) + '</b></span>'
    + '</div>'
    + '<div class="card-actions">' + primary
    + '<button class="btn-sm btn-copy" type="button" data-copy="' + page + '">复制地址</button>'
    + '<a class="btn-sm btn-src" href="' + repo.html_url + '" target="_blank" rel="noopener">查看源码</a>'
    + '</div></article>';
}

function render(list){
  clearState();
  worksCache = list;
  if(!list.length){
    state.innerHTML = '<div>暂时没有检测到 HTML 作品。发布一个公开仓库并放入 .html 文件后，这里会自动出现。</div>';
    return;
  }
  grid.innerHTML = list.map(cardHtml).join('');
}

async function loadWorks(){
  setLoading();
  try{
    const repos = await api('/users/' + USER + '/repos?per_page=100&sort=updated');
    const candidates = repos.filter(r => !r.fork && !r.archived && r.private !== true);
    const works = [];
    for(const repo of candidates){
      const htmlFiles = await listHtmlFiles(repo);
      if(htmlFiles.length || repo.language === 'HTML'){
        const deployed = await probeDeployed(repo);
        const entry = deployed ? null : pickEntry(htmlFiles, repo);
        works.push(Object.assign({}, repo, {deployed, entry}));
      }
    }
    works.sort((a,b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    render(works);
  }catch(e){
    if(SNAPSHOT.length){
      render(SNAPSHOT);
      state.innerHTML = '<div>⚠️ ' + (e.message || '网络异常') + '，当前展示最近一次快照。</div>';
    }else{
      setError(e.message || '网络异常，请稍后重试。');
    }
  }
}

async function openRun(name){
  const repo = worksCache.find(r => r.name === name);
  if(!repo) return;
  urlEl.textContent = '正在加载源码…';
  modal.classList.add('open');
  iframe.srcdoc = '';
  try{
    let entry = repo.entry;
    if(!entry){
      const files = await listHtmlFiles(repo);
      entry = pickEntry(files, repo);
    }
    if(!entry) throw new Error('未找到可运行的 HTML 文件');
    const res = await fetch(entry.download_url);
    if(!res.ok) throw new Error('源码加载失败（HTTP ' + res.status + '）');
    let html = await res.text();
    if(entry.baseUrl && !/<base\s/i.test(html)){
      html = '<base href="' + entry.baseUrl + '">' + html;
    }
    urlEl.textContent = entry.download_url;
    iframe.srcdoc = html;
  }catch(e){
    urlEl.textContent = '运行失败：' + e.message;
    iframe.srcdoc = '<body style="font-family:sans-serif;padding:24px;color:#221a2b">' + escapeHtml(e.message) + '</body>';
  }
}

grid.addEventListener('click', function(ev){
  const cp = ev.target.closest('[data-copy]');
  if(cp){
    ev.preventDefault();
    const url = cp.getAttribute('data-copy');
    const done = function(){ cp.textContent = '已复制'; setTimeout(function(){ cp.textContent = '复制地址'; }, 1500); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done).catch(done);
    }else{
      done();
    }
    return;
  }
  const run = ev.target.closest('[data-run]');
  if(run){
    ev.preventDefault();
    openRun(run.getAttribute('data-run'));
    return;
  }
  const a = ev.target.closest('[data-preview]');
  if(!a) return;
  ev.preventDefault();
  const url = a.getAttribute('data-preview');
  urlEl.textContent = url;
  iframe.src = url;
  modal.classList.add('open');
});

function closeModal(){
  modal.classList.remove('open');
  iframe.src = 'about:blank';
  iframe.srcdoc = '';
}
document.getElementById('preview-close').addEventListener('click', closeModal);
modal.addEventListener('click', function(ev){ if(ev.target === modal) closeModal(); });
document.addEventListener('keydown', function(ev){ if(ev.key === 'Escape') closeModal(); });
document.getElementById('refresh-btn').addEventListener('click', loadWorks);

const feedbackForm = document.getElementById('feedback-form');
feedbackForm.addEventListener('submit', function(ev){
  ev.preventDefault();
  const email = document.getElementById('fb-email').value.trim();
  const message = document.getElementById('fb-message').value.trim();
  if(!message){
    alert('请先写下想说的意见。');
    return;
  }
  const subject = encodeURIComponent('来自更吹落主页的意见反馈');
  const body = encodeURIComponent('联系邮箱：' + (email || '未填写') + '\n\n' + message);
  window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + subject + '&body=' + body;
});

loadWorks();
