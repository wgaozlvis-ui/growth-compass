'use strict';
(() => {
  const STORE = 'growth-compass-v1';
  const ENTRY = 'growth-compass-entry-v1';
  const THEME = 'growth-compass-theme-v1';
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const dateNumber = s => Date.parse(s + 'T00:00:00Z');
  const addDays = (s,n) => new Date(dateNumber(s)+n*86400000).toISOString().slice(0,10);
  const shortDate = s => s.slice(5).replace('-', '.');
  const money = n => n === '' || n === null || n === undefined ? '待填写' : '¥' + Number(n).toLocaleString('zh-CN', {maximumFractionDigits:0});
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
  const emptyInterview = title => ({title,headline:'',context:'',role:'',action:'',result:'',learning:''});
  const reviewTemplate = () => ({wins:'',obstacle:'',lesson:'',next:'',energy:'',updated:''});

  const PRODUCT_STAGES = ['本地自用 (127.0.0.1)','脱敏通用化','公开 MVP 上线','首单验证 (¥1+)','持续复利'];
  const PRODUCT_TYPES = ['纯前端本地 Web 工具（零服务器）','方法论工程包 + 录屏实操指南','业务流自动化脚本 / Agent 技能包','浏览器插件 / 轻咨询交付'];
  const CONTENT_FORMATS = ['85%屏幕实录 + 15%真声旁白','交互工具在线体验帖','一线踩坑与实测对比图文','其他形式'];
  const BUILTIN_MILESTONES = [
    {id:'m_hike',icon:'🏔️',title:'双周山海轻户外徒步常态化',hint:'零门槛高性价比，强化心肺耐力与真实场域活力'},
    {id:'m_first_mvp',icon:'🚀',title:'打破 127.0.0.1 封印：上线首个公开 MVP',hint:'让陌生人无需配环境，点开链接即可体验你的工具'},
    {id:'m_first_yuan',icon:'💰',title:'赚到人生第一笔非工资数字产品收入 (¥1+)',hint:'跑通不依赖雇主工时的独立商业价值闭环'},
    {id:'m_trip',icon:'🚄',title:'借跨城节点完成一次顺路错峰轻旅行',hint:'用必花路费顺路停留 2 天，低成本收获高浓度记忆股息'},
    {id:'m_studio_room',icon:'🏠',title:'转正后解锁独立采光创客单间',hint:'赎回每晚 20:00—23:00 畅快录屏创作权与 7.5h 深度睡眠'},
    {id:'m_ski',icon:'🏂',title:'安全垫达标勋章：室内雪场练换刃 & 冬季真雪场',hint:'有余粮垫底的里程碑奖赏，零财务负罪感'},
    {id:'m_moto_license',icon:'🪪',title:'考取摩托车增驾照 + 旅行以租代买体验',hint:'先拿证试遍车型排量，不背分期车贷锁死现金流'},
    {id:'m_moto_own',icon:'🏍️',title:'安全垫破 5 万后：≤20% 纯闲钱全款收保值机车',hint:'配齐顶级全盔护具与百万意外险，踏实享受风与自由'}
  ];

  function defaults() {
    return {
      profile:{
        name:'',
        start:'2026-11-09',
        goal:'白昼在企业现场高质量交付并采集真痛点；夜晚把解法脱敏封装为独立 AI 微型产品与屏幕实录资产。',
        balance:'',
        expense:'',
        city:'',
        hours:6,
        funRate:12,
        extraIncome:''
      },
      checks:{},
      interviews:[emptyInterview('一次高杠杆流程改造'),emptyInterview('一次复杂困难破局'),emptyInterview('一次有效业务交付')],
      ai:{title:'高频业务流程自动化与证据核查改造',problem:'',role:'',actions:'',result:'',boundary:'',link:''},
      evidence:[],
      products:[],
      contents:[],
      opportunities:[],
      milestones:{},
      reviews:{}
    };
  }

  let state = defaults(), page='overview', studio='products', selectedWeek=1, initialized=false, entryKey='', confirmResolve;
  let storageOK=true;

  // Theme initialization
  function applyTheme(mode) {
    const isDark = mode === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const btn = $('#theme-toggle');
    if (btn) btn.textContent = isDark ? '亮色' : '暗夜';
  }
  try {
    const savedTheme = localStorage.getItem(THEME);
    if (savedTheme) applyTheme(savedTheme);
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) applyTheme('dark');
  } catch {}

  const phaseData = [
    {a:1,b:2,title:'锁死底线，盘活存量',desc:'核清书面录用与过渡安全垫；盘点手头 127.0.0.1 自用工具，选定第 1 个可对外封装的痛点。',deliver:'过渡现金缓冲 + 首个 MVP 原型选定'},
    {a:3,b:6,title:'打破单机，跑通 MVP',desc:'白天用离线脚本把常规脏活压缩到 2 小时内；夜晚脱敏封装 1 个零后端工具/工程包并录屏发出。',deliver:'1 个公开可用 MVP + 4 条屏幕实录'},
    {a:7,b:10,title:'首单验证，放大杠杆',desc:'不追求虚荣播放量，测试陌生人付费意愿（¥19—¥99）或同行高人连接；在企业内部切入高价值跨模块瓶颈。',deliver:'首笔非工资数字收入 / 高含金量代表作'},
    {a:11,b:12,title:'赎回空间，开启复利',desc:'核对安全垫、独立创客空间与睡眠状态；淘汰无复利杂事，确立下一季杠铃配置。',deliver:'12 周资产盘点 + 下一程飞轮计划'}
  ];

  const weekTitles=[
    '锁死底线，选定首个破圈工具',
    '建立实测基线，剥离私有数据',
    '跑通离线提效，释放夜间整块时间',
    '完成首个公开 MVP 最小封装',
    '补齐反幻觉边界与防呆说明',
    '发布首条 85% 屏幕实录演示',
    '开启最小商业闭环测试（首单验证）',
    '按真实用户/面试官反馈迭代产品',
    '用可视化看板主导一次跨层级沟通',
    '评估空间主权、现金流与外部机会',
    '砍掉防御性囤积，审计真实资产',
    '完成双轨复盘，奖励一次山海体验'
  ];

  const weeklyAI=[
    '盘点手头已有的本地脚本或工作台，选出 1 个最痛、最易脱敏给别人用的场景，记录原耗时基线。',
    '画出白昼工作与个人产权的严格边界：企业数据 100% 留内网，通用逻辑抽离成独立模块。',
    '打磨内网离线脚本（Python/PowerQuery等），把日常重复台账压缩，赢回傍晚整块创客时间。',
    '砍掉多余功能，把你的工具封装成“陌生人点开浏览器或解压就能用”的零服务器 MVP。',
    '测试异常输入与失效边界，坚持“只给可核对的原文证据，不让 AI 瞎编打分”。',
    '写清楚 1 页极简产品说明或定价页（解决什么痛点、3 分钟怎么上手、数据为何安全）。',
    '把 MVP 推向 10—20 个真实目标人群（应届生 / 一线 HR / 业务主管），观察谁愿意买单或深聊。',
    '记录一次真实翻车或用户卡壳的地方，完成修复并更新版本号。',
    '在团队内部用离线效率工具帮业务解决一个跨模块卡点，换取非正式话语权与免无效加班空间。',
    '复核工具省下的累计时间与外部转化数据，删掉自嗨功能，只保留高频刚需核心。',
    '将验证有效的模块沉淀进个人可复用组件库，清理繁琐的手动 .zip 打包囤积习惯。',
    '盘点本周期沉淀的“代码资产 + 实测证据 + 现金增量”，确定下一季主攻产品。'
  ];

  const weeklyInterview=[
    '挑一个最近解决的真实业务痛点，录 60 秒语音讲清“核心矛盾—我的系统解法—实测证据”。',
    '整理 3 个带可视化看板/Demo 的实战案例，练习用屏幕吸引视线、前 15 秒先给结论。',
    '刻意练习“被追问先强制闭嘴默数 2 秒、吸气再答”，把语速降下来。',
    '模拟合规与边界追问：如何证明这套 AI 流程没有泄露敏感数据、且人工核验兜住了底？',
    '用人类学“田野观察”视角，找一位跨部门业务骨干聊 15 分钟，摸清他们最头疼的流程摩擦。',
    '打开正音室做 10 分钟松下巴与挂胸腔热身，不盯逐字稿，对着自己工具屏幕自然讲一遍。',
    '把个人 GitHub 主页或在线交互作品集发给 1—2 位行业前辈/目标合作方，换取高维反馈。',
    '复盘一次跨层级汇报或客户沟通录音，检查是否先匹配了对方频道（务实/情感/社交）。',
    '带着一页清晰漏斗图或原型上台做一次 10 分钟小型分享，体验“屏幕焦点法”的松弛感。',
    '演练高阶谈判：基于“包吃住净结余 / 创客时间自由度 / 业务含金量”三维评估机会，不卑不亢。',
    '核对对外履历与公开作品中的所有数字，确保 100% 经得起追问与现场演示，消除心虚摩擦。',
    '沉淀本季最有说服力的 3 个署名代表作，更新你的对外数字名片。'
  ];

  function tasks(w) { return [
    {id:'ai',track:'双轨核心',night:true,title:'产品与自动化 · 从 127.0.0.1 走向公开资产',desc:weeklyAI[w-1],time:90},
    {id:'content',track:'屏幕叙事',night:true,title:'创客分发 · 85% 屏幕实录 + 15% 真声旁白',desc:w===1?'扔掉泛泛说教稿，录一段 45 秒你亲手做的工具真实运转屏幕视频。':'围绕本周打磨的工具或实测踩坑，发一条屏幕实录/交互演示；忙时存好录屏素材。',time:45},
    {id:'interview',track:'驻场破局',night:false,title:'掌控表达 · 屏幕焦点法 + 黄金 2 秒停顿',desc:weeklyInterview[w-1],time:40},
    {id:'job',track:'商业嗅觉',night:false,title:'机会与市场 · 核条款、探需求、接弱连接',desc:w<=2?'核死合同/三方关键衔接条款；在社区观察 3 个目标用户常抱怨的真痛点。':'跟进 1—2 个高价值职业机会、同行弱连接或种子付费用户反馈，留好实测记录。',time:30},
    {id:'thesis',track:'底线交付',night:false,title:'学业与合规交付 · 85 分帕累托稳步推进',desc:'用 2 个整块专注时段推进论文/当前硬性交付节点（顺手检验能否抽离为通用工程模板）。',time:60},
    {id:'review',track:'身心负熵',night:false,title:'减法复盘 · 砍掉防御囤积，留足睡眠与山野',desc:'核对 7.5h 睡眠、力量训练/徒步与资金水位；写下一个真实发布成果与下周唯一主攻点。',time:15}
  ]; }

  function currentWeek(){ return Math.max(1,Math.min(12,Math.floor((dateNumber(today())-dateNumber(state.profile.start))/604800000)+1)); }
  function weekRange(w){ const a=addDays(state.profile.start,(w-1)*7); return shortDate(a)+' — '+shortDate(addDays(a,6)); }
  const checked = w => tasks(w).filter(t => state.checks[w]?.[t.id]).length;
  const completed = () => Array.from({length:12},(_,i)=>checked(i+1)).reduce((a,b)=>a+b,0);
  const phaseFor = w => phaseData.find(p=>w>=p.a&&p<=p.b || (w>=p.a&&w<=p.b)) || phaseData[0];
  const phaseCount = p => Array.from({length:p.b-p.a+1},(_,i)=>checked(p.a+i)).reduce((a,b)=>a+b,0);

  function totalSideRevenue() {
    const prodRev = state.products.reduce((s, p) => s + (Number(p.revenue) || 0), 0);
    const extra = Number(state.profile.extraIncome) || 0;
    return prodRev + extra;
  }

  function toast(message){ $('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('visible'),3500); }
  function persist(){
    try {localStorage.setItem(STORE,JSON.stringify({format:'growth-compass',version:1,state}));storageOK=true;$('#save-status').textContent='已保存 · 当前浏览器';$('#save-status').classList.remove('error');}
    catch(e){storageOK=false;$('#save-status').textContent='未保存，请立即导出';$('#save-status').classList.add('error');toast('浏览器未能保存。请导出备份，避免丢失本次记录。');}
  }
  function heading(kicker,title,subtitle,picker=false){return `<div class="page-heading"><div><p class="eyebrow">${kicker}</p><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>${picker?weekPicker():''}</div>`;}
  function weekPicker(){return `<div class="week-picker"><button class="icon-button" type="button" data-action="prev-week" aria-label="上一周" ${selectedWeek===1?'disabled':''}>‹</button><label><span class="visually-hidden">选择计划周</span><select id="week-select">${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${selectedWeek===i+1?'selected':''}>第 ${i+1} 周</option>`).join('')}</select></label><button class="icon-button" type="button" data-action="next-week" aria-label="下一周" ${selectedWeek===12?'disabled':''}>›</button></div>`;}
  function metric(label,value,hint,unit=''){return `<div class="metric"><div class="label">${label}</div><div class="value">${value}${unit?`<small>${unit}</small>`:''}</div><div class="hint">${hint}</div></div>`;}
  function progress(value,total,label){const pct=total>0?Math.min(100,Math.max(0,100*value/total)):0;return `<div class="progress-label"><span>${label}</span><span>${value} / ${total}</span></div><div class="progress" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${value}"><span style="width:${pct}%"></span></div>`;}
  function taskList(){return `<div class="task-list">${tasks(selectedWeek).map(t=>`<label class="task ${state.checks[selectedWeek]?.[t.id]?'done':''}"><input type="checkbox" data-task="${t.id}" ${state.checks[selectedWeek]?.[t.id]?'checked':''}><span class="task-copy"><span class="task-title"><span class="track-pill ${t.night?'night':''}">${t.track}</span>${t.title}</span><span class="task-desc">${t.desc}</span></span><span class="task-time">${t.time} 分钟</span></label>`).join('')}</div>`;}

  function overview(){
    const w=selectedWeek,p=phaseData.find(x=>w>=x.a&&w<=x.b)||phaseData[0];
    const published=state.contents.filter(c=>c.status==='已发布').length;
    const shippedProducts=state.products.filter(x=>x.stage!=='本地自用 (127.0.0.1)').length;
    const sideRev=totalSideRevenue();
    const balance=state.profile.balance===''?'待填写':money(state.profile.balance);
    return heading('FIELD LAB × ONE-PERSON AI STUDIO',`${state.profile.name?esc(state.profile.name)+'，':''}白天驻场采真矿，夜晚铸自己的船。`,'跳出“用指数级工具换线性死工资”的旧循环：雇主提供正现金流与工业级痛点现场，你把脱敏后的通用解法锻造成可流通的数字资产。',true)+
      (!initialized?`<div class="welcome"><strong>欢迎进入升级版《生长指南 · 双轨工作台》。</strong> 可先设置个人基线，或一键载入种子产品管线开始实验。已有专属入口或备份时，请通过完整书签打开或导入备份。<br><button class="button small" type="button" data-action="settings">设置个人基线</button> <button class="button small" type="button" data-action="seed-products">载入 3 个高赔率产品框架</button> <button class="button small" type="button" data-action="import">导入备份</button></div>`:'')+
      `<section class="hero"><div><div class="eyebrow">WEEK ${String(w).padStart(2,'0')} · ${weekRange(w)} · ${p.title}</div><h2>${weekTitles[w-1]}</h2><p>${esc(state.profile.goal)}</p><div class="hero-tags"><span>驻场特种兵 × 独立创客</span><span>打破 127.0.0.1 单机封印</span><span>夜间创客约 ${esc(state.profile.hours)}h / 周</span></div></div><div class="hero-side"><span class="big-number">${Math.round(completed()/72*100)}<small>%</small></span><small>12 周双轨飞轮进度</small></div></section>`+
      `<div class="metrics">${metric('现金安全垫',balance,sideRev>0?`累计非工资数字收入 ${money(sideRev)}`:'守住底线，保留随时说不的底气')}${metric('本周双轨行动',checked(w)+'<small>/ 6</small>',weekRange(w))}${metric('独立产品管线',shippedProducts+`<small>/ ${state.products.length}</small>`,'已走出本地单机 / 管线总数')}${metric('屏幕叙事发布',published,`实测提效证据 ${state.evidence.length} 条`,'条')}</div>`+
      `<div class="two-col"><section class="panel"><div class="panel-head"><div><h2>本周双轨飞轮清单</h2><p>合计约 4 小时 40 分钟；砍掉繁琐打包归档，把精力花在“对外发布”上。</p></div><span class="badge">第 ${w} 周</span></div>${progress(checked(w),6,'本周完成度')}${taskList()}<div class="button-row"><button class="button primary" type="button" data-go-studio="products">去推产品管线 ↗</button><button class="button" type="button" data-nav="review">记录减法复盘</button><button class="button ghost" type="button" data-nav="roadmap">12 周全景</button></div></section><div><section class="panel"><div class="panel-head"><h2>双轨操作系统 · 三条铁律</h2><span class="badge warm">拒绝做马车夫</span></div><div class="focus-line"><span class="step-number">昼</span><div><p>白昼内网轨：把雇主当“带薪驻场实验室”</p><small>严守数据合规不外传；用本地离线脚本把 8 小时台账压缩到 1.5 小时高质量交付，换取导师信任、一线痛点洞察与准点下班权。</small></div></div><div class="focus-line"><span class="step-number">夜</span><div><p>夜间资产轨：把自用工具走完“最后一公里”</p><small>雇主只买了交付结果，没买断你的通用方法论。把自用工作台脱敏做成零服务器 Web 工具或工程包，推向市场收第一笔 ¥49。</small></div></div><div class="focus-line"><span class="step-number">身</span><div><p>身心与空间轨：睡眠、独立空间与山海负熵</p><small>绝不为省小钱牺牲 7.5h 深睡与夜间录屏创作自由；留出 10%—15% 快乐基金去徒步、滑雪、吹风。</small></div></div><div class="quick-links"><a class="button small" href="./council/">🏛️ 召集 10名家×20学科智囊</a><a class="button small" href="./voice/">🎙️ 10分钟口播热身</a><a class="button small" href="./compass/">🧭 战略罗盘</a></div></section><section class="panel"><p class="eyebrow">ONE FOCUS NEXT</p><h3>本周唯一主攻的破局点</h3><p class="subtitle">${esc(state.reviews[w]?.next||'先在复盘里定下 1 个最小对外发布动作（一次只签一份欲望合同）。')}</p><div class="button-row"><button class="text-button" type="button" data-nav="review">更新主攻重点 →</button></div></section></div></div>`;
  }

  function roadmap(){return heading('A 12-WEEK FLYWHEEL','从单机自嗨，走向真实市场复利。',`${esc(state.profile.start)} 至 ${addDays(state.profile.start,83)} · 用 12 周跑通“驻场高质量交付 → 抽离通用工具 → 屏幕实录分发 → 首单变现验证”。`)+
    `<div class="phase-grid">${phaseData.map((p,i)=>`<section class="phase ${currentWeek()>=p.a&&currentWeek()<=p.b?'current':''}"><span class="phase-index">0${i+1}</span><div class="range">第 ${p.a}—${p.b} 周</div><h3>${p.title}</h3><p>${p.desc}</p>${progress(phaseCount(p),(p.b-p.a+1)*6,'飞轮进度')}<small>里程碑交付：${p.deliver}</small></section>`).join('')}</div><section class="panel"><div class="panel-head"><div><h2>每周飞轮节拍</h2><p>点击任意一周切换行动视图；忙时优先保住底线交付、睡眠与 1 个最小产品推进。</p></div><button class="button small" type="button" data-action="current-week">回到当前周</button></div><div class="week-grid">${weekTitles.map((t,i)=>`<button class="week-card ${i+1===selectedWeek?'selected':''}" type="button" data-week="${i+1}"><span class="eyebrow">WEEK ${String(i+1).padStart(2,'0')} · ${weekRange(i+1)}</span><strong>${t}</strong><p>${weeklyAI[i]}</p>${progress(checked(i+1),6,'已完成')}</button>`).join('')}</div></section><div class="note-card"><strong>警惕“防御性归档陷阱”</strong><p>每天花两小时打包 .zip 备份过去不会让你更安全；每周拿出一件哪怕只有 60 分、但外部真实用户能点开使用的最小产品（MVP），才会带来真正的超线性回报。</p></div>`;}

  function field(label,path,value,placeholder='',type='textarea',full=false){return `<label class="field ${full?'full':''}"><span>${label}</span>${type==='textarea'?`<textarea data-bind="${path}" placeholder="${esc(placeholder)}" maxlength="10000">${esc(value)}</textarea>`:`<input data-bind="${path}" type="${type}" ${type==='number'?'min="0" max="100000000" step="any"':''} value="${esc(value)}" placeholder="${esc(placeholder)}" maxlength="300">`}</label>`;}
  function formField(label,name,placeholder='',type='text',required=false){return `<label class="field"><span>${label}</span><input name="${name}" type="${type}" placeholder="${esc(placeholder)}" ${required?'required':''} ${type==='number'?'min="0" max="100000000" step="any"':''} maxlength="300"></label>`;}

  function studioView(){
    return heading('MICRO-PRODUCT & EVIDENCE STUDIO','把自用工作台，锻造成署名资产。','不再满足于 localhost 单机运转：左边孵化可售卖的微型工具，中间沉淀内网提效实证，右边用屏幕实录建立创客影响力。')+
      `<div class="tabs" role="tablist" aria-label="创客工作台模块">${[
        ['products','独立产品孵化器'],
        ['ai','内网提效与实测证据'],
        ['content','屏幕叙事 (Build in Public)'],
        ['interview','高阶沟通与述职提案']
      ].map(([id,label])=>`<button class="tab ${studio===id?'active':''}" type="button" role="tab" aria-selected="${studio===id}" id="tab-${id}" aria-controls="studio-panel" data-studio="${id}">${label}</button>`).join('')}</div><div id="studio-panel" role="tabpanel" aria-labelledby="tab-${studio}">${studio==='products'?productsView():studio==='ai'?aiView():studio==='content'?contentView():interviewView()}</div>`;
  }

  function productsView(){
    const stageCounts = PRODUCT_STAGES.map(st => ({st, count: state.products.filter(p => p.stage === st).length}));
    const totalRev = state.products.reduce((s, p) => s + (Number(p.revenue) || 0), 0);
    const totalOrders = state.products.reduce((s, p) => s + (Number(p.orders) || 0), 0);
    return `<div class="pipeline-bar">${stageCounts.map(x=>`<div class="pipe-step"><strong>${x.count}</strong><span>${esc(x.st)}</span></div>`).join('')}</div>`+
      `<div class="two-col"><section class="panel"><div class="panel-head"><div><h2>微型产品管线（从 127.0.0.1 到商业闭环）</h2><p>把你为自己造的工作台走完“脱敏封装 → 零后端交付 → 陌生人首单验证”最后一公里。</p></div><span class="badge">累计 ¥${totalRev.toLocaleString('zh-CN')} · ${totalOrders} 单</span></div>`+
      `<form id="product-form"><div class="form-grid">${formField('产品 / 工具名称','name','例如：防幻觉毕业论文工程包 / 本地简历证据助手','text',true)}<label class="field"><span>零运维交付形态</span><select name="delivery">${PRODUCT_TYPES.map(t=>`<option>${t}</option>`).join('')}</select></label>${formField('目标人群与高频真痛点','pain','谁在什么场景下痛得愿意掏 ¥49—¥199？','text',true)}<label class="field"><span>当前阶段</span><select name="stage">${PRODUCT_STAGES.map(s=>`<option>${s}</option>`).join('')}</select></label>${formField('定价策略','price','例如：免费引流版 + ¥69 完整工程包','text')}${formField('线上体验 / 售卖链接','link','GitHub Pages / 小报童 / 飞书模板链接','text')}${formField('已验证单数 / 种子用户数','orders','0','number')}${formField('已实现收入（元）','revenue','0','number')}<label class="field full"><span>下一步最小封装动作 &amp; 合规自检</span><textarea name="note" maxlength="4000" placeholder="还差哪一步就能发给第一个陌生人用？（确认 100% 不含任何雇主私有数据）"></textarea></label></div><div class="button-row"><button class="button primary" type="submit">加入产品管线</button>${!state.products.length?`<button class="button" type="button" data-action="seed-products">一键载入 3 个现成金矿产品框架</button>`:''}</div></form>`+
      `<div class="section-gap">${state.products.length?state.products.slice().reverse().map(p=>`<div class="record"><div style="flex:1;min-width:0"><div class="meta"><span class="badge ${p.stage.includes('首单')||p.stage.includes('复利')?'warm':''}">${esc(p.stage)}</span><span>${esc(p.delivery)}</span>${p.price?`<span>· ${esc(p.price)}</span>`:''}</div><h3>${esc(p.name)}</h3><p><strong>痛点：</strong>${esc(p.pain)}</p>${p.note?`<p>${esc(p.note)}</p>`:''}${p.link?`<p><a href="${esc(p.link)}" target="_blank" rel="noopener" style="color:var(--accent-text)">打开产品入口 ↗</a></p>`:''}<div class="form-grid section-gap" style="max-width:420px"><label class="field"><span>验证单数/用户</span><input type="number" min="0" max="100000000" step="1" data-prod-num="orders" data-id="${esc(p.id)}" value="${p.orders??0}"></label><label class="field"><span>累计收入（元）</span><input type="number" min="0" max="100000000" step="any" data-prod-num="revenue" data-id="${esc(p.id)}" value="${p.revenue??0}"></label></div></div><div class="record-actions"><select aria-label="${esc(p.name)}阶段" data-product-stage="${esc(p.id)}">${PRODUCT_STAGES.map(s=>`<option ${s===p.stage?'selected':''}>${s}</option>`).join('')}</select><button class="text-button" type="button" data-delete="products" data-id="${esc(p.id)}">删除</button></div></div>`).join(''):'<div class="empty">管线尚空。你硬盘里的自用工作台就是现成金矿，点击上方「一键载入 3 个现成金矿产品框架」立刻启动。</div>'}</div></section>`+
      `<div><section class="panel"><h2>一人 AI 产品实验室 · 4 条军规</h2><div class="focus-line"><span class="step-number">01</span><div><p>产权洁癖：数据留内网，架构归自己</p><small>绝不触碰任何雇主真实简历、文档或业务数字；只把下班后用模拟数据独立重写的通用引擎拿出来商业化。</small></div></div><div class="focus-line"><span class="step-number">02</span><div><p>零后端优先：浏览器本地运行就是最大卖点</p><small>像 PDF.js 本地解析简历、localStorage + 加密种子：既帮客户消除了“隐私上传第三方”的恐惧，又让你零服务器成本躺赢。</small></div></div><div class="focus-line"><span class="step-number">03</span><div><p>反幻觉克制：卖“确定性证据”而非“AI 算命”</p><small>用户讨厌 AI 瞎编 87 分匹配度或假文献；只提取原文证据、做硬条件校验与防呆排版，才是别人愿意掏钱的真壁垒。</small></div></div><div class="focus-line"><span class="step-number">04</span><div><p>收第一笔 ¥49，胜过 1,000 个口头夸奖</p><small>不要在本地打磨三个月完美界面。一周发可交互链接，用真实付款检验真伪需求。</small></div></div></section></div></div>`;
  }

  function aiView(){
    const totalBefore=state.evidence.reduce((s,e)=>s+e.before,0),totalAfter=state.evidence.reduce((s,e)=>s+e.after,0),delta=totalBefore-totalAfter;
    const ratio=totalAfter>0?(totalBefore/totalAfter).toFixed(1)+'x':'—';
    return `<div class="two-col"><section class="panel"><div class="panel-head"><h2>白昼驻场实验 · 内网降维交付档案</h2><span class="badge">离线合规优先</span></div><div class="form-grid">${field('改造课题名称','ai.title',state.ai.title,'例如：跨表候选人去重 / 制造业招聘漏斗离线自动化','text',true)}${field('现场原流程与摩擦','ai.problem',state.ai.problem,'原来人工怎么做？耗时和出错点在哪？')}${field('我的架构与合规边界','ai.role',state.ai.role,'如何用本地 Python / Excel 脚本解决，且确保敏感数据零外传？')}${field('编排逻辑与人工复核点','ai.actions',state.ai.actions,'规则过滤、异常回退与人工终审分别怎么设计？')}${field('实测业务结果','ai.result',state.ai.result,'引用右侧可比样本耗时差与错漏拦截记录。')}${field('可抽离为独立产品的通用内核','ai.boundary',state.ai.boundary,'剥离公司背景后，哪个模块可以放进左侧「独立产品孵化器」？','textarea',true)}${field('脱敏演示 / 代码库链接','ai.link',state.ai.link,'仅填写使用模拟数据的公开演示链接','text',true)}</div></section><section class="panel"><div class="panel-head"><div><h2>Before / After 实测证据账本</h2><p>不编造宏观估算口径；每一条微观实测都是述职与产品化的铁证。</p></div></div><div class="metrics" style="grid-template-columns:repeat(3,minmax(0,1fr))">${metric('可比实测',state.evidence.length,'真实样本','次')}${metric('净省时间',state.evidence.length?Math.round(delta):'—','原耗时 - 新耗时','分钟')}${metric('提速倍率',state.evidence.length?ratio:'—','含人工复核耗时')}</div><form id="evidence-form"><div class="form-grid">${formField('日期','date','','date',true)}${formField('可比样本范围','task','例如：同一批 30 份技术岗简历证据核查', 'text',true)}${formField('原人工耗时（分钟）','before','如实记录','number',true)}${formField('新流程耗时（分钟）','after','含人工复核时间','number',true)}<label class="field full"><span>质量校验、拦截错漏与可复用启发</span><textarea name="quality" required maxlength="3000" placeholder="核对了什么？发现了几处问题？哪一步可抽象成通用工具？"></textarea></label></div><div class="button-row"><button class="button primary" type="submit">记入实测证据</button></div></form><div class="section-gap">${state.evidence.length?state.evidence.slice().reverse().map(e=>`<div class="record"><div><div class="meta">${esc(e.date)} · ${e.before} → ${e.after} 分钟（省 ${Math.round(e.before-e.after)} 分钟）</div><h3>${esc(e.task)}</h3><p>${esc(e.quality)}</p></div><button class="text-button" type="button" data-delete="evidence" data-id="${esc(e.id)}">删除</button></div>`).join(''):'<div class="empty">暂无实测。先测一组真实基线，用微观铁证代替空泛汇报。</div>'}</div></section></div>`;
  }

  function contentView(){
    return `<div class="two-col"><section class="panel"><div class="panel-head"><div><h2>屏幕叙事（Screen-First Build in Public）</h2><p>告别正襟危坐盯提词器念说教稿：85% 镜头给运转中的工具屏幕 + 15% 带温度的真声旁白。</p></div></div><form id="content-form"><div class="form-grid">${formField('实战选题（具体痛点 + 结果）','title','例如：我写了个纯本地简历证据核查器，3分钟标出面试追问点','text',true)}${formField('主发平台','platform','小红书 / 抖音 / GitHub / 即刻')}<label class="field"><span>呈现形态</span><select name="format">${CONTENT_FORMATS.map(f=>`<option>${f}</option>`).join('')}</select></label><label class="field"><span>状态</span><select name="status"><option>选题</option><option>草稿</option><option>已发布</option></select></label>${formField('计划 / 发布日期','date','','date')}<label class="field full"><span>屏幕演示动线（前 3 秒痛点画面 → 工具运转实录 → 结尾引流钩子）</span><textarea name="note" maxlength="5000" placeholder="不需要写逐字播音稿！只列 3 个你要在屏幕上鼠标点击演示的动作 + 引导去哪体验你的 MVP。"></textarea></label></div><div class="button-row"><button class="button primary" type="submit">加入创作队列</button><a class="button" href="./voice/">🎙️ 开拍前 2 分钟松下巴挂胸腔热身</a></div></form><div class="section-gap">${state.contents.length?state.contents.slice().reverse().map(c=>`<div class="record"><div style="flex:1;min-width:0"><div class="meta"><span class="badge">${esc(c.format||'实践记录')}</span><span>${esc(c.platform||'平台待定')} · ${esc(c.date||'日期待定')}</span></div><h3>${esc(c.title)}</h3><p>${esc(c.note)}</p><label class="field section-gap"><span>真实用户提问 / 引流转化 / 链接</span><input data-array="contents" data-id="${esc(c.id)}" data-key="feedback" value="${esc(c.feedback)}" placeholder="有几个人求工具链接或付费？带来了什么同行弱连接？"></label></div><div class="record-actions"><select aria-label="${esc(c.title)}的发布状态" data-content-status="${esc(c.id)}">${['选题','草稿','已发布'].map(s=>`<option ${s===c.status?'selected':''}>${s}</option>`).join('')}</select><button class="text-button" type="button" data-delete="contents" data-id="${esc(c.id)}">删除</button></div></div>`).join(''):'<div class="empty">还没有屏幕叙事记录。直接录一段 40 秒你电脑上现成工作台的运转画面就是最好的第一条！</div>'}</div></section>`+
      `<section class="panel"><h2>为什么“屏幕叙事”直接治好你的表达卡点？</h2><div class="focus-line"><span class="step-number">1</span><div><p>彻底消灭“提词器破句”与高压心率</p><small>眼睛看着自己亲手写的工具界面操作鼠标，就像给隔壁桌学弟演示软件一样，不需要背稿，句子天然按逻辑停顿。</small></div></div><div class="focus-line"><span class="step-number">2</span><div><p>真实口音 = 一线创客防伪钢印</p><small>观众早就划走了字正腔圆念 AI 鸡汤的营销号；一点真实的西南青年男中音配上高审美深林绿工具画面，信任感拉满。</small></div></div><div class="focus-line"><span class="step-number">3</span><div><p>每一条内容都是产品的免费销售员</p><small>不追泛娱乐百万播放；哪怕只有 2,000 个精准同行/应届生看到，转化 20 个种子用户或引来 2 位高人加微信就是大胜。</small></div></div><div class="note-card"><strong>公开分发红线</strong><p>录屏一律使用专门构造的模拟候选人/模拟文献数据，严禁在画面角落漏出任何雇主内部飞书群名、真名或真实报表。</p></div></section></div>`;
  }

  function interviewView(){
    const storedIndex=Number(sessionStorageSafe('interview-index')||0),i=[0,1,2].includes(storedIndex)?storedIndex:0,item=state.interviews[i];
    return `<div class="two-col"><section class="panel"><div class="panel-head"><h2>高阶沟通 · 转正述职 / 跨部门提案 / 商业洽谈</h2><span class="badge">每个案例练成 90 秒</span></div><label class="field"><span>正在打磨的代表作</span><select id="interview-select">${state.interviews.map((it,n)=>`<option value="${n}" ${n===i?'selected':''}>${n+1}. ${it.title}</option>`).join('')}</select></label><hr class="divider"><div class="form-grid">${field('前 15 秒核心结论（先砸结果）',`interviews.${i}.headline`,item.headline,'一句话：我用什么系统方法解决了什么级别的问题，实测带来什么改变？','text',true)}${field('业务约束与真痛点',`interviews.${i}.context`,item.context,'当时最卡脖子的瓶颈是什么？（砍掉冗长铺垫）')}${field('人类判断 vs 工具编排边界',`interviews.${i}.role`,item.role,'哪部分洞察和规则由我定义？哪部分交给脚本自动跑？')}${field('关键取舍与动作',`interviews.${i}.action`,item.action,'为什么选这个方案而不是常规堆人力？合规与异常怎么兜底？')}${field('可核对的微观铁证',`interviews.${i}.result`,item.result,'实测耗时变化、错漏拦截数、业务方具体反馈（无实测不补造）。')}${field('可迁移的系统复利',`interviews.${i}.learning`,item.learning,'这套机制还能复用到公司哪个更大场景？','textarea',true)}</div></section><div><section class="panel"><div class="panel-head"><h2>INTJ 高压场合掌控三招</h2></div><div class="mini-list"><div class="mini-item"><span>01</span><p>屏幕焦点转移法。<small>向高管述职或面试时，永远带一页结构清晰的流程图或在线交互链接，把众人视线从你的脸引向屏幕数据。</small></p></div><div class="mini-item"><span>02</span><p>黄金 2 秒停顿锚点。<small>被强者追问时，强制闭嘴默数 2 秒、深吸一口气再开口。慢即是稳，停顿在上位者眼里是沉稳而非卡壳。</small></p></div><div class="mini-item"><span>03</span><p>先匹配频道，再推共识。<small>3 秒识别对方要方案（务实）、要共情（情感）还是要尊重（社交）；不在能力圈的数据坦然说“核实后回复”，绝不硬编。</small></p></div></div><div class="quote">“核心瓶颈在……因为它拖慢了……所以我搭了……实测把耗时从 X 降到 Y，且人工复核确保了零差错。”</div></section></div></div>`;
  }

  function financeView(){
    const b=state.profile.balance,e=state.profile.expense,valid=e!==''&&Number(e)>0,target=valid?Number(e)*3:null,months=valid&&b!==''?(Number(b)/Number(e)).toFixed(1):'—';
    const sideRev=totalSideRevenue();
    const funRate=Number(state.profile.funRate)||12;
    const funBudget=valid?Math.round(Number(e)*(funRate/100)*1.5):null;
    const doneMs=BUILTIN_MILESTONES.filter(m=>state.milestones[m.id]).length;
    return heading('CAPITAL, SPACE & SOVEREIGNTY','守住安全垫，早日赎回夜晚与热爱。','用 85% 的理性筑牢零破产现金底座，用 15% 的战略预算赎回独立创客空间、深度睡眠与 21 岁的山海记忆股息。')+
      `<div class="metrics">${metric('当前现金安全垫',money(b),target?`3 个月安全线 ${money(target)}`:'不含未到账薪资')}${metric('可支撑自由月数',months,valid?'现金结余 ÷ 每月刚性开支':'填写月开支后自动测算','个月')}${metric('非工资数字总收入',money(sideRev),`来自 ${state.products.length} 个产品管线 + 外部副业`)}${metric('自由与热爱里程碑',`${doneMs}<small>/ ${BUILTIN_MILESTONES.length}</small>`,'赚到钱与活出生命力同步推进')}</div>`+
      `<div class="two-col"><section class="panel"><div class="panel-head"><h2>杠铃资金底座 &amp; 独立造血追踪</h2><span class="badge">实时自动保存</span></div><div class="form-grid">${field('当前可支配现金结余（元）','profile.balance',b,'离职过渡期建议留足 ≥ 8000','number')}${field('每月刚性必要开支（元）','profile.expense',e,'扣除包吃住后的真实月杂支/房租','number')}${field('产品管线外的其他副业/奖学金收入（元）','profile.extraIncome',state.profile.extraIncome,'咨询、稿费、比赛奖金等累计','number')}${field('快乐与体验基金比例（5%—25%）','profile.funRate',funRate,'建议 10%—15%','number')}</div><div class="section-gap" id="reserve-progress">${valid&&b!==''?progress(Math.min(Number(b),target),target,'3 个月生存安全垫覆盖度（元）'):'<p class="muted small-text">填写上方现金结余与每月必要开支后，自动显示安全垫水位。</p>'}</div><div class="note-card"><strong>反常识高 ROI 投资：何时该花 ¥1,000 租独立单间？</strong><p>在 3k 实习过渡期住免费多人宿舍极省钱；但一旦转正拿满正薪且安全垫 ≥ 1.5 万，若多人宿舍封印了你每晚 20:00—23:00 录屏口播、做产品的自由或干扰 7.5h 深度睡眠，请果断在通勤 15 分钟圈内租一间采光安静的独立创客单间——买回每晚 3 小时黄金创造权，只要每月多卖出十几份数字工具就完全回本！</p></div></section>`+
      `<section class="panel"><div class="panel-head"><div><h2>空间与热爱阶梯解锁器</h2><p>按现金流水位科学解锁《最优解人生》记忆股息，严禁分期车贷超前消费${funBudget?`（当前参考月度快乐预算约 ¥${funBudget}）`:''}。</p></div></div><div class="milestone-grid">${BUILTIN_MILESTONES.map(m=>{const ck=!!state.milestones[m.id];return `<label class="milestone-card ${ck?'done':''}"><input type="checkbox" data-milestone="${m.id}" ${ck?'checked':''}><div><strong style="font-size:12.5px;display:block">${m.icon} ${esc(m.title)}</strong><small class="muted" style="font-size:11px;line-height:1.5;display:block;margin-top:3px">${esc(m.hint)}</small></div></label>`;}).join('')}</div></section></div>`+
      `<section class="panel section-gap"><div class="panel-head"><div><h2>驻场实验室（Offer）与外部商业合作评估表</h2><p>换工作前必核死：盖章三方/Offer、满3个月与拿毕业证涨薪衔接、是否免试用期、具体作息与扣除迁移成本后的最低现金水位。</p></div></div><form id="opportunity-form"><div class="form-grid">${formField('企业 / 客户名称','company','目标公司或外部微咨询客户','text',true)}${formField('角色 / 合作性质','role','例如：上市硬科技 HR（驻场） / 自动化顾问单','text',true)}<label class="field"><span>当前阶段</span><select name="stage">${stages().map(s=>`<option>${s}</option>`).join('')}</select></label>${formField('预计月到手 / 项目收入（元）','income','扣除五险一金后净额','number')}${formField('预计每月吃住杂支总成本（元）','cost','包吃住可填 1000-1500','number')}${formField('一次性迁移 / 往返答辩成本（元）','move','路费、安置或押金','number')}<label class="field full"><span>条款排雷核对 / 工业痛点富矿评估 / 夜间创客友好度</span><textarea name="note" maxlength="5000" placeholder="1. 毕业证与转正涨薪时间差是否书面锁死？ 2. 是否标准白班双休留出夜间创客窗口？ 3. 能采集到哪类高价值产业痛点？"></textarea></label></div><div class="button-row"><button class="button primary" type="submit">保存机会评估</button></div></form><div class="section-gap">${state.opportunities.length?state.opportunities.slice().reverse().map(o=>`<div class="record"><div><div class="meta"><span class="badge">${esc(o.stage)}</span><span>${esc(o.role)} · ${esc(o.date)}</span></div><h3>${esc(o.company)}</h3><p>${o.income!==''&&o.cost!==''?'预计月净攒 '+money(o.income-o.cost)+'（年净攒约 '+money((o.income-o.cost)*12)+'）':'净结余待核实'}${o.move!==''?' · 一次性迁移成本 '+money(o.move):''}</p><p>${esc(o.note)}</p></div><div class="record-actions"><select aria-label="${esc(o.company)}阶段" data-opportunity-stage="${esc(o.id)}">${stages().map(s=>`<option ${s===o.stage?'selected':''}>${s}</option>`).join('')}</select><button class="text-button" type="button" data-delete="opportunities" data-id="${esc(o.id)}">删除</button></div></div>`).join(''):'<div class="empty">暂无记录。可将已拿到的 Offer 或潜在合作填入，算清真实净储蓄率与条款盲区。</div>'}</div></section>`;
  }

  function stages(){return ['条款核实中','已签书面Offer','驻场实习期','已转正复利','外部合作洽谈','已交付收款','未通过','主动放弃'];}

  function reviewView(){
    const w=selectedWeek,r=state.reviews[w]||reviewTemplate();
    return heading('VIA NEGATIVA & WEEKLY CALIBRATION','每周 15 分钟：做减法，向前翻篇。','遵循张一鸣四步闭环（Realize → Correct → Learn → Forgive）：看清事实、修正系统、沉淀教训、立刻原谅自己零内耗。',true)+
      `<div class="two-col"><section class="panel"><div class="panel-head"><div><h2>第 ${w} 周双轨校准</h2><p>${weekRange(w)} · 本周飞轮 ${checked(w)} / 6</p></div><span class="badge">输入即自动保存</span></div><div class="form-grid">${field('本周一个可验证的产出（驻场交付或对外作品）',`reviews.${w}.wins`,r.wins,'发出了哪个链接、省下了多少真实分钟、或核清了哪条关键条款？','textarea',true)}${field('底层瓶颈投影（不要停在表象自责）',`reviews.${w}.obstacle`,r.obstacle,'表象卡壳背后，是物理环境受限、并发欲望太多，还是陷入了防御性完美主义？','textarea',true)}${field('一条系统级修正或 Stop Doing（下周砍掉什么）',`reviews.${w}.lesson`,r.lesson,'哪件不产生复利的杂活/手工打包动作可以从下周直接砍掉？','textarea',true)}${field('下周唯一主攻的单点突破（只签一份欲望合同）',`reviews.${w}.next`,r.next,'写成 2 小时内能启动的具体发布动作。','textarea',true)}${field('硬件服务器稳态（7.5h 睡眠 · 力量训练 · 徒步心肺）',`reviews.${w}.energy`,r.energy,'睡眠是否充足？体重与饮食蛋白跟上了吗？去户外吹风了吗？','textarea',true)}</div><div class="button-row"><button class="button primary" type="button" data-action="finish-review">完成本周校准并打钩</button></div></section>`+
      `<div><section class="panel"><h2>防旧思维回潮 · 三问自检</h2><div class="focus-line"><span class="step-number">?</span><div><p>我这周是在“向外发布资产”，还是在“向内囤积压缩包”？</p><small>如果整理归档花的时间超过了写产品和录屏，立刻踩刹车。</small></div></div><div class="focus-line"><span class="step-number">?</span><div><p>我有没有把“指数级效率”白白贱卖成“更多打杂工时”？</p><small>省下来的时间要用来洞察业务痛点和保护夜间创客精力，而不是接盘无意义的低价值杂活。</small></div></div><div class="focus-line"><span class="step-number">?</span><div><p>我的身体服务器和快乐账户是正现金流吗？</p><small>健康归零则一切复利归零。睡饱、练背、去山野呼吸本身就是正事。</small></div></div></section><section class="panel"><h2>历史校准轨迹</h2><div class="review-history">${Object.keys(state.reviews).sort((a,b)=>b-a).filter(k=>Object.values(state.reviews[k]).some(Boolean)).map(k=>`<details ${Number(k)===w?'open':''}><summary>第 ${k} 周 · ${weekRange(Number(k))}</summary><p><strong>真实产出：</strong>${esc(state.reviews[k].wins||'尚未填写')}</p><p><strong>下周单点：</strong>${esc(state.reviews[k].next||'尚未填写')}</p><button class="text-button section-gap" type="button" data-review-week="${k}">切换到该周详细记录 →</button></details>`).join('')||'<div class="empty">第一条校准记录，从这一周开始。</div>'}</div><div class="button-row"><button class="text-button" type="button" data-action="export">导出一份 JSON 阶段备份 ↗</button></div></section></div></div>`;
  }

  function render(){
    document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===page));
    $('#main').innerHTML=({overview,roadmap,studio:studioView,finance:financeView,review:reviewView})[page]();
    document.querySelectorAll('form input[type=date]').forEach(i=>{if(!i.value)i.value=today();});
    $('.avatar').textContent=state.profile.name?Array.from(state.profile.name)[0]:'我';
  }
  function navigate(next){if(!['overview','roadmap','studio','finance','review'].includes(next))return;page=next;render();window.scrollTo({top:0,behavior:'instant'});}
  function sessionStorageSafe(k,v){try {if(v!==undefined)sessionStorage.setItem(k,v);return sessionStorage.getItem(k);}catch{return null;}}

  function changeBound(el){
    const parts=el.dataset.bind.split('.');let target=state;
    if(parts[0]==='reviews'&&!state.reviews[parts[1]])state.reviews[parts[1]]=reviewTemplate();
    for(let i=0;i<parts.length-1;i++)target=target[parts[i]];
    target[parts.at(-1)]=el.type==='number'?(el.value===''?'':Math.min(100000000,Math.max(0,Number(el.value)||0))):el.value;
    if(parts[0]==='reviews')state.reviews[parts[1]].updated=today();
    initialized=true;persist();
  }

  function confirmAction(message){$('#confirm-message').textContent=message;$('#confirm-dialog').showModal();return new Promise(resolve=>{confirmResolve=resolve;});}
  function closeConfirm(value){$('#confirm-dialog').close();if(confirmResolve){confirmResolve(value);confirmResolve=null;}}
  $('#confirm-ok').addEventListener('click',()=>closeConfirm(true));$('#confirm-cancel').addEventListener('click',()=>closeConfirm(false));
  $('#confirm-dialog').addEventListener('cancel',e=>{e.preventDefault();closeConfirm(false);});

  function showSettings(){
    const p=state.profile;
    $('#settings-fields').innerHTML=`${formField('称呼','name','你希望怎么称呼自己')}${formField('当前/目标城市','city','例如：成都 → 广州科学城')}${formField('本轮 12 周飞轮起点','start','','date',true)}${formField('每周夜间/周末创客预算（小时）','hours','建议 5—8 小时','number',true)}<label class="field full"><span>当前双轨主线宣言</span><textarea name="goal" required maxlength="3000"></textarea></label>`;
    for(const k of ['name','city','start','hours','goal'])$('#settings-form').elements[k].value=p[k]??'';
    $('#settings-dialog').showModal();
  }

  function seedThreeProducts(){
    if(state.products.length){toast('产品管线中已有项目，无需重复载入。');return;}
    state.products = [
      {
        id:uid(),date:today(),
        name:'本科生零幻觉 AI 毕业论文工程包',
        delivery:PRODUCT_TYPES[1],
        pain:'春季大四学生被 AI 瞎编假文献、查重高与学院复杂 Word 排版折磨，急需真题源核验 + 自动排版构建工作台',
        stage:PRODUCT_STAGES[1],
        price:'¥69 工程模板包 / ¥129 含3节录屏指南',
        link:'',orders:0,revenue:0,
        note:'趁寒假打磨自身论文同步抽离通用版（严守学术诚信红线：只卖反幻觉文献核验流程与 Word 自动构建脚本，绝不碰代写）'
      },
      {
        id:uid(),date:today(),
        name:'EvidenceHire · 纯本地简历证据核查助手',
        delivery:PRODUCT_TYPES[0],
        pain:'业务面试官与猎头讨厌 AI 瞎打匹配分，且怕简历上传云端泄密；需要浏览器本地秒提原文证据链 + 自动生成致命追问清单',
        stage:PRODUCT_STAGES[0],
        price:'基础版免费引流 / ¥69 买断岗位核查包',
        link:'',orders:0,revenue:0,
        note:'基于 PDF.js + Mammoth.js 纯前端内存解析，零服务器成本、零隐私顾虑，封装单页 Web 版即可公开体验'
      },
      {
        id:uid(),date:today(),
        name:'HR 招聘漏斗去重与面试官画像离线工具箱',
        delivery:PRODUCT_TYPES[2],
        pain:'中小企业 HR 与招聘 BP 每天耗费数小时手工合并多渠道表格、对齐不同面试官偏好',
        stage:PRODUCT_STAGES[0],
        price:'¥49 模板包 / 企业轻咨询定制',
        link:'',orders:0,revenue:0,
        note:'100% 使用虚构模拟候选人数据制作演示录屏与开源引流钩子，建立“懂组织业务的 AI 业务流架构师”名片'
      }
    ];
    initialized=true;persist();page='studio';studio='products';render();
    toast('已载入 3 个高赔率种子产品框架！挑最顺手的一个走完最后一公里。');
  }

  function exportBackup(){
    const data={format:'growth-compass',version:1,exportedAt:new Date().toISOString(),state};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`growth-plan-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('备份已生成。换设备时导入这份最新文件。');
  }

  const txt=(x,n=10000)=>typeof x==='string'?x.slice(0,n):'';
  const num=x=>x===''||x===null||x===undefined?'':typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100000000?x:'';
  const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(dateNumber(x))&&new Date(dateNumber(x)).toISOString().slice(0,10)===x;

  function normalizeBackup(input){
    if(!input||input.format!=='growth-compass'||![1,2].includes(input.version)||!input.state||typeof input.state!=='object'||Array.isArray(input.state))throw Error('文件不是受支持的成长计划备份。');
    const s=input.state,d=defaults(),p=s.profile;
    if(!p||!validDate(p.start)||Number(p.start.slice(0,4))<2000||Number(p.start.slice(0,4))>2100)throw Error('计划开始日期无效。');
    d.profile={
      name:txt(p.name,100),
      start:p.start,
      goal:txt(p.goal,3000)||d.profile.goal,
      balance:num(p.balance),
      expense:num(p.expense),
      city:txt(p.city,100),
      hours:Math.min(40,Math.max(.5,num(p.hours)||6)),
      funRate:num(p.funRate)===''?12:Math.min(35,Math.max(0,num(p.funRate))),
      extraIncome:num(p.extraIncome)
    };
    for(let w=1;w<=12;w++){if(s.checks?.[w]){d.checks[w]={};for(const t of tasks(w))d.checks[w][t.id]=s.checks[w][t.id]===true;}}
    if(Array.isArray(s.interviews))s.interviews.slice(0,3).forEach((it,i)=>{if(it&&typeof it==='object')for(const key of ['headline','context','role','action','result','learning'])d.interviews[i][key]=txt(it[key]);});
    if(s.ai&&typeof s.ai==='object')for(const key of Object.keys(d.ai))d.ai[key]=txt(s.ai[key]);
    const array=(key,convert)=>{if(!Array.isArray(s[key]))return;if(s[key].length>2000)throw Error('备份记录过多，请分阶段保存。');d[key]=s[key].filter(v=>v&&typeof v==='object').map(convert);};
    array('evidence',v=>({id:txt(v.id,80)||uid(),date:validDate(v.date)?v.date:today(),task:txt(v.task,300),before:num(v.before)===''?0:num(v.before),after:num(v.after)===''?0:num(v.after),quality:txt(v.quality,3000)}));
    array('products',v=>({
      id:txt(v.id,80)||uid(),
      date:validDate(v.date)?v.date:today(),
      name:txt(v.name,300),
      delivery:PRODUCT_TYPES.includes(v.delivery)?v.delivery:PRODUCT_TYPES[0],
      pain:txt(v.pain,1000),
      stage:PRODUCT_STAGES.includes(v.stage)?v.stage:PRODUCT_STAGES[0],
      price:txt(v.price,200),
      link:txt(v.link,500),
      orders:num(v.orders)===''?0:num(v.orders),
      revenue:num(v.revenue)===''?0:num(v.revenue),
      note:txt(v.note,4000)
    }));
    array('contents',v=>({id:txt(v.id,80)||uid(),date:validDate(v.date)?v.date:'',title:txt(v.title,300),platform:txt(v.platform,300),format:CONTENT_FORMATS.includes(v.format)?v.format:'实践记录',note:txt(v.note,5000),status:['选题','草稿','已发布'].includes(v.status)?v.status:'选题',feedback:txt(v.feedback,3000)}));
    array('opportunities',v=>({id:txt(v.id,80)||uid(),date:validDate(v.date)?v.date:today(),company:txt(v.company,300),role:txt(v.role,300),stage:txt(v.stage,60)||'条款核实中',income:num(v.income),cost:num(v.cost),move:num(v.move),note:txt(v.note,5000)}));
    if(s.milestones&&typeof s.milestones==='object'&&!Array.isArray(s.milestones)){
      for(const m of BUILTIN_MILESTONES)if(s.milestones[m.id]===true)d.milestones[m.id]=true;
    }
    for(let w=1;w<=12;w++)if(s.reviews?.[w]&&typeof s.reviews[w]==='object'){d.reviews[w]=reviewTemplate();for(const key of Object.keys(d.reviews[w]))d.reviews[w][key]=txt(s.reviews[w][key]);}
    return d;
  }

  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.dataset.bind)changeBound(el);
    if(el.dataset.array){const a=state[el.dataset.array];const item=Array.isArray(a)?a.find(x=>x.id===el.dataset.id):null;if(item&&el.dataset.key==='feedback'){item.feedback=el.value;persist();}}
    if(el.dataset.prodNum){
      const item=state.products.find(x=>x.id===el.dataset.id);
      if(item){item[el.dataset.prodNum]=el.value===''?0:Math.min(100000000,Math.max(0,Number(el.value)||0));initialized=true;persist();}
    }
  });

  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.dataset.task){state.checks[selectedWeek]??={};state.checks[selectedWeek][el.dataset.task]=el.checked;initialized=true;persist();render();}
    if(el.dataset.milestone){state.milestones[el.dataset.milestone]=el.checked;initialized=true;persist();render();}
    if(el.id==='week-select'){selectedWeek=Number(el.value);render();}
    if(el.id==='interview-select'){sessionStorageSafe('interview-index',el.value);render();}
    if(el.dataset.contentStatus){const item=state.contents.find(c=>c.id===el.dataset.contentStatus);if(item){item.status=el.value;persist();}}
    if(el.dataset.productStage){const item=state.products.find(p=>p.id===el.dataset.productStage);if(item){item.stage=el.value;persist();render();}}
    if(el.dataset.opportunityStage){const item=state.opportunities.find(o=>o.id===el.dataset.opportunityStage);if(item){item.stage=el.value;persist();render();}}
    if(el.dataset.bind?.startsWith('profile.')||el.dataset.prodNum)render();
  });

  document.addEventListener('click',async e=>{
    const b=e.target.closest('button,a.brand');if(!b)return;
    if(b.matches('a.brand')){e.preventDefault();navigate('overview');return;}
    if(b.dataset.nav){navigate(b.dataset.nav);return;}
    if(b.dataset.goStudio){studio=b.dataset.goStudio;navigate('studio');return;}
    if(b.dataset.studio){studio=b.dataset.studio;render();return;}
    if(b.dataset.week){selectedWeek=Number(b.dataset.week);navigate('overview');return;}
    if(b.dataset.reviewWeek){selectedWeek=Number(b.dataset.reviewWeek);render();return;}
    if(b.dataset.delete){const key=b.dataset.delete;if(!['evidence','products','contents','opportunities'].includes(key))return;if(await confirmAction('删除这条记录？此操作只影响当前浏览器，已导出的备份仍可恢复。')){state[key]=state[key].filter(x=>x.id!==b.dataset.id);persist();render();}return;}
    switch(b.dataset.action){
      case 'theme':{
        const next=document.documentElement.classList.contains('dark')?'light':'dark';
        applyTheme(next);
        try{localStorage.setItem(THEME,next);}catch{}
        break;
      }
      case 'seed-products':seedThreeProducts();break;
      case 'settings':showSettings();break;
      case 'close-dialog':$('#settings-dialog').close();break;
      case 'export':exportBackup();break;
      case 'import':$('#import-file').click();break;
      case 'prev-week':selectedWeek=Math.max(1,selectedWeek-1);render();break;
      case 'next-week':selectedWeek=Math.min(12,selectedWeek+1);render();break;
      case 'current-week':selectedWeek=currentWeek();navigate('overview');break;
      case 'copy-entry':{
        const link=location.href.split('#')[0]+(entryKey?'#key='+entryKey:'');
        try{await navigator.clipboard.writeText(link);toast(entryKey?'专属入口已复制。该链接只载入起始资料，请妥善保管。':'网页地址已复制。换设备需另行导入进度备份。');}catch{toast('复制失败，请从地址栏复制完整网页地址。');}break;
      }
      case 'finish-review':state.reviews[selectedWeek]??=reviewTemplate();if(!state.reviews[selectedWeek].wins.trim()&&!state.reviews[selectedWeek].next.trim()){toast('先写一个真实产出或下周单点突破，再完成校准。');break;}state.reviews[selectedWeek].updated=today();state.checks[selectedWeek]??={};state.checks[selectedWeek].review=true;persist();render();toast('本周减法校准已保存。放下内耗，轻装向前。');break;
    }
  });

  document.addEventListener('submit',e=>{
    const form=e.target;if(!['settings-form','product-form','evidence-form','content-form','opportunity-form'].includes(form.id))return;e.preventDefault();const data=Object.fromEntries(new FormData(form));
    if(form.id==='settings-form'){
      if(!validDate(data.start)||Number(data.start.slice(0,4))<2000||Number(data.start.slice(0,4))>2100){toast('请输入 2000—2100 年之间的有效开始日期。');return;}
      const hours=Number(data.hours);if(!Number.isFinite(hours)||hours<.5||hours>40){toast('每周创客时间预算请填写 0.5—40 小时。');return;}
      Object.assign(state.profile,{name:data.name.trim(),city:data.city.trim(),start:data.start,hours,goal:data.goal.trim()});initialized=true;selectedWeek=currentWeek();persist();$('#settings-dialog').close();render();toast('双轨基线已更新。');return;
    }
    if(form.id==='product-form'){
      if(!data.name.trim()||!data.pain.trim()){toast('请填写产品名称与要解决的真实痛点。');return;}
      state.products.push({
        id:uid(),date:today(),
        name:data.name.trim(),
        delivery:PRODUCT_TYPES.includes(data.delivery)?data.delivery:PRODUCT_TYPES[0],
        pain:data.pain.trim(),
        stage:PRODUCT_STAGES.includes(data.stage)?data.stage:PRODUCT_STAGES[0],
        price:(data.price||'').trim(),
        link:(data.link||'').trim(),
        orders:data.orders===''?0:Math.max(0,Number(data.orders)||0),
        revenue:data.revenue===''?0:Math.max(0,Number(data.revenue)||0),
        note:(data.note||'').trim()
      });
    }
    if(form.id==='evidence-form'){
      if(!validDate(data.date)||!data.task.trim()||!data.quality.trim()||![data.before,data.after].every(v=>v!==''&&Number.isFinite(Number(v))&&Number(v)>=0)){toast('请填写有效日期、可比样本、非负耗时和质量记录。');return;}
      state.evidence.push({id:uid(),date:data.date,task:data.task.trim(),before:Number(data.before),after:Number(data.after),quality:data.quality.trim()});
    }
    if(form.id==='content-form'){
      if(!data.title.trim()){toast('请先写下一个具体的实战录屏选题。');return;}
      state.contents.push({id:uid(),date:data.date,title:data.title.trim(),platform:data.platform.trim(),format:CONTENT_FORMATS.includes(data.format)?data.format:CONTENT_FORMATS[0],status:data.status,note:data.note.trim(),feedback:''});
    }
    if(form.id==='opportunity-form'){
      if(!data.company.trim()||!data.role.trim()){toast('请填写企业 / 客户名称与角色。');return;}
      const getNumber=k=>data[k]===''?'':Number(data[k]);state.opportunities.push({id:uid(),date:today(),company:data.company.trim(),role:data.role.trim(),stage:data.stage,income:getNumber('income'),cost:getNumber('cost'),move:getNumber('move'),note:data.note.trim()});
    }
    initialized=true;persist();render();toast('已记入工作台。');
  });

  $('#import-file').addEventListener('change',async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;if(file.size>2000000){toast('文件超过 2 MB，请检查是否选中了正确的备份。');return;}
    try{const restored=normalizeBackup(JSON.parse(await file.text()));
      if($('#settings-dialog').open)$('#settings-dialog').close();
      if(!await confirmAction('导入会替换当前浏览器的全部进度（旧版备份将自动无损升级至双轨版）。确认导入？'))return;
      state=restored;initialized=true;selectedWeek=currentWeek();persist();render();toast('备份已无损导入并升级！');
    }catch(error){toast(error instanceof SyntaxError?'文件不是有效的 JSON 备份。':error.message);}
  });

  window.addEventListener('storage',e=>{
    if(e.key===STORE&&e.newValue){try{state=normalizeBackup(JSON.parse(e.newValue));initialized=true;render();toast('已同步另一标签页的最新进度。');}catch{toast('其他标签页的数据无法读取，请检查备份。');}}
    if(e.key===THEME&&e.newValue)applyTheme(e.newValue);
  });

  async function decodeSeed(key){
    const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const cryptoKey=await crypto.subtle.importKey('raw',bytes(key),{name:'AES-GCM'},false,['decrypt']);
    const decrypted=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(window.GROWTH_SEED.iv)},cryptoKey,bytes(window.GROWTH_SEED.data));
    return normalizeBackup(JSON.parse(new TextDecoder().decode(decrypted)));
  }

  async function boot(){
    $('#today-label').textContent=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric',weekday:'long'}).format(new Date());
    applyTheme(document.documentElement.classList.contains('dark')?'dark':'light');
    let raw=null;try{raw=localStorage.getItem(STORE);entryKey=localStorage.getItem(ENTRY)||'';if(raw){state=normalizeBackup(JSON.parse(raw));initialized=true;}}catch(error){storageOK=false;toast('本地记录读取失败。请导入备份；暂不覆盖原记录。');}
    const key=new URLSearchParams(location.hash.slice(1)).get('key');
    if(key){
      entryKey=key;
      if(!initialized&&!raw){try{state=await decodeSeed(key);initialized=true;persist();toast('专属加密基线已载入并升级为双轨模式。');}catch(error){toast('专属入口无法解锁。请检查完整链接，或导入计划备份。');}}
      try{localStorage.setItem(ENTRY,key);}catch{}
    }
    selectedWeek=currentWeek();render();
    if(storageOK){$('#save-status').textContent=initialized?'已保存 · 当前浏览器':'当前浏览器 · 待设置基线';}else{$('#save-status').textContent='保存不可用，请导出备份';$('#save-status').classList.add('error');}
  }
  boot();
})();
