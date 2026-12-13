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
  const reviewTemplate = () => ({wins:'',obstacle:'',lesson:'',next:'',energy:'',boundary:'',updated:''});

  const PRODUCT_STAGES = ['本地自用 (127.0.0.1)','脱敏通用化','公开 MVP 上线','首单验证 (¥1+)','持续复利'];
  const PRODUCT_TYPES = ['纯前端本地 Web 工具（零服务器）','方法论工程包 + 录屏实操指南','业务流自动化脚本 / Agent 技能包','浏览器插件 / 轻咨询交付'];
  const CONTENT_FORMATS = ['85%屏幕实录 + 15%真声旁白','交互工具在线体验帖','一线踩坑与实测对比图文','其他形式'];
  const PRESENCE_CATEGORIES = [
    '🏋️ 高心率 (115bpm) 60秒放大20%音量控声脱敏',
    '🚪 人多×陌生领域：进场3秒单点破冰 / 费曼新手发问',
    '🙋 5秒厚脸皮配额：克服“不好意思”主动争取机会/权益',
    '🛡️ 3档温和立界拒绝 / 亲密冲突带时间戳暂停（零恶言）'
  ];

  const SCRIPTS_BANK = [
    {
      id:'sc_stranger',
      badge:'人多 × 陌生领域',
      title:'进场 3 秒单点破冰 + 费曼新手提问特权',
      rule:'绝不站在场子边缘扫视全场超过 10 秒！进门 3 秒内锁定最近 1 人切入 1v1，主动自报新手身份，把“怕露怯出丑”的概率在逻辑上直接归零：',
      text:'你好，这块我是第一次接触的新手，特别好奇刚才提到的关键一步在实际落地时是怎么跑通的？方便拿大白话点拨我两句吗？'
    },
    {
      id:'sc_boundary_work',
      badge:'修补 0/10 档断层 · 职场',
      title:'3 档温和立界（拒接无意义杂活 / 首次被越界留痕）',
      rule:'不再因“怕语气太冲伤体面”而锁死在 0 档硬忍。用客观排期与公开事实留痕温和挡回（阿克塞尔罗德善意以牙还牙）：',
      text:'这块确实挺急，但我手头正卡着今天必交的核心数据节点；要么我明早 10 点空出来帮你看一眼，要么你先找其他同事搭把手？'
    },
    {
      id:'sc_boundary_dorm',
      badge:'修补 0/10 档断层 · 空间',
      title:'合租宿舍静音立界（借客观交付递台阶，零火药味）',
      rule:'不指责对方素质，借具体客观交付事由笑着递台阶，95% 的人会立刻配合且不记仇：',
      text:'哥们，我这会儿得核对/录一段明天早会要交的材料，外放容易串音，麻烦耳机救我一命，谢啦！'
    },
    {
      id:'sc_love_pause',
      badge:'亲密冲突熔断协议',
      title:'恋人/亲人起争执：带恢复时间戳的温柔暂停口令',
      rule:'永久封存“直戳对方软肋伤人”的核按钮！严禁一声不吭直接冷淡失联（会被误判为冷暴力引发追击），上头时先发这句定心丸：',
      text:'我现在情绪有点上头，继续说怕口不择言讲出伤你的重话。我不是冷暴力不理你，给我 40 分钟一个人静一静降温，今晚 21:00 我一定主动找你好好说。'
    },
    {
      id:'sc_airlock',
      badge:'消除家人温差愧疚',
      title:'下班 45 分钟「减压气闸舱」预防针口令',
      rule:'白天戴“职业外向温和面具”耗尽前额叶电量，提前与家人约定下班前 45 分钟合法断联充电，彻底告别冷脸后的自责：',
      text:'爸妈，我每天刚下班那 45 分钟脑子像跑干了电的手机，要是回消息慢或字少不是烦你们，是我先去吃晚饭冲个澡回血，充好电我再跟你们踏实聊。'
    },
    {
      id:'sc_omit',
      badge:'防芒格未做之错',
      title:'10 秒不对称赔率主动争取口令（谈条款 / 要核心模块）',
      rule:'开口被拒的最坏损失 = 尴尬 10 秒（¥0）；开口成功的收益 = 几千元差额或高价值履历筹码。数 3-2-1 先开口：',
      text:'我想提前跟您确认一下咱们这个阶段的具体考核标准和节点衔接细则，方便我把前置准备做得更扎实，也看看哪块跨模块数据痛点我能提前接过来分担。'
    }
  ];

  const BUILTIN_MILESTONES = [
    {id:'m_hike',icon:'🏔️',title:'双周山海轻户外徒步常态化',hint:'零门槛高性价比，强化心肺耐力与真实高纯度社交活力'},
    {id:'m_thesis_70',icon:'📑',title:'寒假空窗期攻克毕业论文 70% 核心初稿',hint:'入职新城市前卸下双线作战包袱，保住春季精力与睡眠'},
    {id:'m_first_mvp',icon:'🚀',title:'打破 127.0.0.1 封印：上线首个公开 MVP',hint:'让陌生人无需配环境，点开链接即可体验你的工具'},
    {id:'m_first_yuan',icon:'💰',title:'赚到人生第一笔非工资数字产品收入 (¥1+)',hint:'跑通不依赖雇主工时的独立商业价值闭环'},
    {id:'m_trip',icon:'🚄',title:'借跨城节点完成一次顺路错峰轻旅行',hint:'用必花路费顺路停留 2 天，低成本收获高浓度记忆股息'},
    {id:'m_studio_room',icon:'🏠',title:'转正后解锁安静睡眠与独立创客空间',hint:'守住 7.5h 深度睡眠免疫红线与每晚黄金创作自由'},
    {id:'m_ski',icon:'🏂',title:'安全垫达标勋章：室内雪场练换刃 & 冬季真雪场',hint:'有余粮垫底的里程碑奖赏，零财务负罪感'},
    {id:'m_moto_license',icon:'🪪',title:'考取摩托车增驾照 + 旅行以租代买体验',hint:'先拿证试遍排量，存款未破 5 万前严禁分期背车贷'},
    {id:'m_moto_own',icon:'🏍️',title:'安全垫破 5 万后：≤20% 纯闲钱全款收保值机车',hint:'配齐顶级全盔护具与百万意外险，踏实享受风与自由'}
  ];

  function defaults() {
    return {
      profile:{
        name:'',
        start:'2026-12-14',
        goal:'白昼在企业现场用离线合规工具高质量交付；夜晚把通用解法锻造成独立数字资产，修习沉稳洪亮、有分寸的主动进攻气场。',
        balance:'',
        expense:'',
        city:'',
        hours:6,
        funRate:12,
        extraIncome:''
      },
      checks:{},
      interviews:[emptyInterview('一次高杠杆离线自动化改造'),emptyInterview('一次复杂业务交付破局'),emptyInterview('一次防幻觉产品架构实践')],
      ai:{title:'高频业务流程离线自动化与证据核查改造',problem:'',role:'',actions:'',result:'',boundary:'',link:''},
      evidence:[],
      products:[],
      contents:[],
      opportunities:[],
      presenceLogs:[],
      milestones:{},
      reviews:{}
    };
  }

  let state = defaults(), page='overview', studio='products', selectedWeek=1, initialized=false, entryKey='', confirmResolve;
  let storageOK=true, sighTimer=null;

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
    {a:1,b:3,title:'锁死条款，寒假攻坚',desc:'核清书面录用与涨薪衔接细则，体面交接留足现金缓冲；趁寒假空窗一鼓作气干掉毕业论文 70% 核心工作量。',deliver:'条款排雷闭环 + 论文初稿主体'},
    {a:4,b:7,title:'新场破冰，离线封神',desc:'进驻新平台前两周用“3秒单点破冰+新手提问”快速融入；严守数据合规，用本地离线脚本降维干掉繁琐台账。',deliver:'驻场口碑立稳 + 首个公开 MVP'},
    {a:8,b:10,title:'稳声述职，首单验证',desc:'用生理性叹息+放大20%音量+屏幕焦点法稳拿高评转正；把脱敏工具推向真实用户完成首笔非工资变现。',deliver:'顺利高薪转正 + 数字产品首单'},
    {a:11,b:12,title:'高储蓄率，解锁山海',desc:'开启包吃住高净储蓄飞轮，配齐父母千元医保防线；用 12% 快乐基金无负罪感解锁徒步与室内滑雪勋章。',deliver:'安全垫跃升 + 下一季杠铃计划'}
  ];

  const weekTitles=[
    '锁死书面条款，体面收尾萃取方法论',
    '留足过渡现金底仓，启动论文问卷预测试',
    '寒假整块深潜：完成论文数据回收与统计',
    '一鼓作气拿下论文初稿 70%，吃饱练壮充能',
    '新城市驻场首周：进场3秒破冰与田野观察',
    '搭建本地离线脚本工具箱，严守数据零外传',
    '跑通首个内网台账提速实证，释放夜间精力',
    '打磨脱敏微型工具 MVP，发布首条屏幕实录',
    '高心率控声脱敏 + 可视化看板主导转正述职',
    '测试陌生人首单付费闭环，主动争取跨模块课题',
    '审计高净储蓄水位，配齐家庭千元医疗保险防线',
    '完成 12 周双轨与气场总复盘，兑现山海里程碑'
  ];

  const weeklyAI=[
    '把现阶段沉淀的通用脚本与评估框架彻底剥离前司业务数据，归入个人洁净组件库。',
    '为寒假论文工作台写好防呆校验脚本，顺手评估哪一步最适合抽离成大四学生通用工程包。',
    '集中处理论文样本清洗与统计图表生成，保留完整可复现脚本与题源核验索引。',
    '完成论文核心章节初稿自动排版构建，绝不把论文重头拖到春季驻场实习期双线消耗。',
    '进入新团队前 30 天先当“人类学田野观察员”：摸清现有 Excel 台账痛点与信息安全红线。',
    '在本地电脑配置断网也能跑的 Python / PowerQuery / VBA 离线自动化模板，敏感数据零上云。',
    '挑一个最耗时的跨表去重或周报汇总痛点，实测记录原人工耗时 vs 离线脚本耗时差。',
    '用 100% 虚构模拟数据将通用痛点封装成单页零后端 Web 工具，上线可交互 MVP。',
    '将前两个月的离线提效铁证整理成一页极简可视化漏斗看板，作为转正述职硬核筹码。',
    '将公开 MVP 推给 10—20 位精准同行/学弟妹体验，验证 ¥19—¥69 最小商业付费闭环。',
    '砍掉无复利的手工归档繁琐动作，只保留可复用的核心代码资产与实测账本。',
    '盘点本周期“驻场职级跃迁 + 公开代码资产 + 净存款增量”，确立下一季主攻产品。'
  ];

  const weeklyPresence=[
    '核对新 Offer 关键衔接条款：算清 10 秒开口赔率，温和但直接向对方 HR 书面确认细则。',
    '与家人提前约定“下班/专注后 45 分钟减压气闸舱”，从源头消除电量耗竭后的冷脸与愧疚。',
    '健身深蹲/快走后趁心率 115bpm 微喘时，练 1 次“生理性叹息 + 放大 20% 音量”60 秒控声录音。',
    '家庭聚会面对假客套局坦然启用“省电温和模式”，不因“嘴不够甜”自我怀疑，把真诚留给同频人。',
    '新环境报到首周：每天进大会议室/食堂执行“进场 3 秒锁定最近 1 人破冰”，拒绝站边缘观望。',
    '跨部门请教业务时启用“费曼合法外行提问特权”：大方亮出新手身份发问，体验零出丑焦虑。',
    '练习 1 次“3 档温和立界法”：遇到不合理杂活或室友噪音，借客观交付排期笑着挡回，不硬忍。',
    '录一段 45 秒“85% 屏幕实录 + 15% 洪亮胸腔真声”演示视频，用屏幕焦点彻底消除镜头紧张。',
    '重要述职/汇报演练：桌下 5 秒十指死扣泄压 + 双小臂压桌沿锁死支点 + 前 5 字上调 20% 音量砸向后墙。',
    '本周兑现 1 次“5 秒厚脸皮主动配额”：主动向导师/主管申请接触薪酬绩效、HRIS 或核心研发人才模块。',
    '复盘亲密/挚友沟通：确认零“无声冷淡失联”、零“动用对方软肋说重话”，冲突一律走带时间戳暂停口令。',
    '回听第 1 周与第 12 周的高心率控声录音，验收“有教养的进攻者”沉稳气场进化幅度。'
  ];

  function tasks(w) { return [
    {id:'ai',track:'双轨资产',night:true,title:'驻场离线提效 & 微型产品封装',desc:weeklyAI[w-1],time:90},
    {id:'interview',track:'气场破局',night:false,title:'稳声止抖 · 3秒破冰 · 温和立界实战',desc:weeklyPresence[w-1],time:35},
    {id:'thesis',track:'底线攻坚',night:false,title:'毕业论文 / 核心节点 · 85 分帕累托推进',desc:w<=4?'寒假黄金窗口高优先级：集中整块创客时间把问卷回收、统计与正文初稿干掉 70%+！':'按导师与学院节点稳步收尾定稿答辩，零学术瑕疵，不陷入过度完美主义内耗。',time:75},
    {id:'content',track:'屏幕叙事',night:true,title:'创客分发 · 85% 屏幕实录 + 15% 沉稳真声',desc:w<=4?'记录寒假工具改造或论文防幻觉工程流素材；忙时只存屏幕实录片段即可。':'围绕本周离线提效或公开 MVP 发一条实录演示，吸引同频弱连接与种子用户。',time:40},
    {id:'job',track:'条款与机会',night:false,title:'契约排雷 · 跨模块渗透 · 市场嗅觉',desc:w<=2?'书面锁死三方/Offer 满3个月与拿毕业证计薪衔接、免试用期及过渡现金底线。':'记录驻场采集到的高价值产业痛点、跨模块学习收获或外部种子用户反馈。',time:25},
    {id:'review',track:'身心负熵',night:false,title:'减法复盘 · 7.5h 深睡 + 力量增肌 + 山海徒步',desc:'核对睡眠免疫底线、高蛋白增肌（目标 54→62kg+）、双周徒步与现金水位；定下周唯一主攻点。',time:15}
  ]; }

  function currentWeek(){ return Math.max(1,Math.min(12,Math.floor((dateNumber(today())-dateNumber(state.profile.start))/604800000)+1)); }
  function weekRange(w){ const a=addDays(state.profile.start,(w-1)*7); return shortDate(a)+' — '+shortDate(addDays(a,6)); }
  const checked = w => tasks(w).filter(t => state.checks[w]?.[t.id]).length;
  const completed = () => Array.from({length:12},(_,i)=>checked(i+1)).reduce((a,b)=>a+b,0);
  const phaseCount = p => Array.from({length:p.b-p.a+1},(_,i)=>checked(p.a+i)).reduce((a,b)=>a+b,0);

  function totalSideRevenue() {
    const prodRev = state.products.reduce((s, p) => s + (Number(p.revenue) || 0), 0);
    const extra = Number(state.profile.extraIncome) || 0;
    return prodRev + extra;
  }

  function toast(message){ $('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('visible'),3500); }
  function persist(){
    try {localStorage.setItem(STORE,JSON.stringify({format:'growth-compass',version:2,state}));storageOK=true;$('#save-status').textContent='已保存 · 当前浏览器';$('#save-status').classList.remove('error');}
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
    return heading('FIELD LAB × CALIBRATED ASSERTIVENESS',`${state.profile.name?esc(state.profile.name)+'，':''}有教养地主动进攻，有底线地自由生长。`,'白天在企业现场用离线合规工具降维交付，夜晚锻造署名数字资产；既有看懂他人冷暖的分寸感，又有关键时刻放大 20% 音量主动拿筹码的笃定气场。',true)+
      (!initialized?`<div class="welcome"><strong>欢迎进入《生长指南 v3 · 双轨与气场工作台》。</strong> 可先设置个人基线，或通过专属加密书签载入完整预设。已有备份可直接导入无缝升级。<br><button class="button small" type="button" data-action="settings">设置个人基线</button> <button class="button small" type="button" data-action="seed-products">载入 3 个高赔率产品框架</button> <button class="button small" type="button" data-action="import">导入备份</button></div>`:'')+
      `<section class="hero"><div><div class="eyebrow">WEEK ${String(w).padStart(2,'0')} · ${weekRange(w)} · ${p.title}</div><h2>${weekTitles[w-1]}</h2><p>${esc(state.profile.goal)}</p><div class="hero-tags"><span>现实主义君子 × 程序正义</span><span>稳声止抖 · 3秒破冰</span><span>创客预算 ${esc(state.profile.hours)}h / 周</span></div></div><div class="hero-side"><span class="big-number">${Math.round(completed()/72*100)}<small>%</small></span><small>12 周飞轮总进度</small></div></section>`+
      `<div class="metrics">${metric('现金安全垫',balance,sideRev>0?`累计非工资数字收入 ${money(sideRev)}`:'守住余粮，保留随时说不的底气')}${metric('本周飞轮行动',checked(w)+'<small>/ 6</small>',weekRange(w))}${metric('气场破局实测',state.presenceLogs.length,'控声脱敏 / 陌生破冰 / 温和立界','次')}${metric('独立产品与实录',shippedProducts+`<small>个 / ${published}条</small>`,`内网提效铁证 ${state.evidence.length} 条`)}</div>`+
      `<div class="two-col"><section class="panel"><div class="panel-head"><div><h2>本周六维飞轮清单</h2><p>合计约 4 小时 40 分钟；忙时先保底线交付、7.5h 深睡与 1 次气场/产品微突破。</p></div><span class="badge">第 ${w} 周</span></div>${progress(checked(w),6,'本周完成度')}${taskList()}<div class="button-row"><button class="button primary" type="button" data-nav="presence">⚡ 临场稳声 &amp; 立界话术舱</button><button class="button" type="button" data-go-studio="products">推进产品管线 ↗</button><button class="button ghost" type="button" data-nav="review">记录本周复盘</button></div></section><div><section class="panel"><div class="panel-head"><h2>三维进化操作系统</h2><span class="badge warm">外冷内热 · 带刺善良</span></div><div class="focus-line"><span class="step-number">昼</span><div><p>白昼驻场轨：离线合规提效 + 程序正义立威</p><small>严守上市公司数据红线（敏感资料零传外网，全走本地 Python/Excel 脚本）；用确定性交付与规则意识赢得跨层级尊重。</small></div></div><div class="focus-line"><span class="step-number">气</span><div><p>气场边界轨：生理开关止抖 + 3档温和立界</p><small>上场前两次生理性叹息、前5字放大20%音量托稳声带；陌生人多场进门3秒找1人破冰；亲密冲突发带时间戳暂停令，永不戳软肋。</small></div></div><div class="focus-line"><span class="step-number">夜</span><div><p>夜间资产与山海轨：85%安全垫 + 15%记忆股息</p><small>下班前45分钟合法放空回血；把通用方法脱敏做成零后端微型产品，周末去山野徒步与力量增肌，撑起挺拔体面。</small></div></div><div class="quick-links"><a class="button small" href="./council/">🏛️ 10名家×20学科智囊</a><a class="button small" href="./voice/">🎙️ 10分钟口播正音室</a><a class="button small" href="./compass/">🧭 3年财富战略罗盘</a></div></section><section class="panel"><p class="eyebrow">ONE FOCUS NEXT</p><h3>本周唯一主攻的破局点</h3><p class="subtitle">${esc(state.reviews[w]?.next||'一次只签一份欲望合同：在复盘里定下本周最关键的 1 个具体动作。')}</p><div class="button-row"><button class="text-button" type="button" data-nav="review">更新主攻重点 →</button></div></section></div></div>`;
  }

  function presenceView(){
    return heading('SOMATIC PRESENCE & BOUNDARY OS','气场与边界：10 秒接管生理紧张，温和而坚定地拿回主动权。','把“手抖、声颤、人多陌生场不好意思、0/10档硬忍、亲密冲突冷淡扎心”全部转化为可一键执行的物理开关与标准协议。')+
      `<div class="sigh-box"><div class="sigh-orb-wrap"><div class="sigh-orb" id="sigh-orb">就绪</div></div><div style="flex:1;min-width:0"><div class="eyebrow">STANFORD PHYSIOLOGICAL SIGH · 迷走神经物理退烧键</div><h2 id="sigh-title">临场前 30 秒：斯坦福「生理性叹息」止颤引导</h2><p class="muted" id="sigh-desc" style="font-size:12.5px;margin-top:4px">汇报、面试或高压开会前点击右侧按钮跟着圆环做 3 轮：<strong>鼻吸 8 分满 (2.5秒) → 不吐气鼻补吸一小口 (1秒) → 嘴巴细慢长吐气 (6.5秒)</strong>，物理压低心率、松开横膈膜痉挛。</p></div><div style="flex-shrink:0"><button class="button primary" type="button" data-action="toggle-sigh" id="sigh-btn">▶ 启动 30 秒退烧引导</button></div></div>`+
      `<div class="two-col"><section class="panel"><div class="panel-head"><div><h2>当场止住「手抖 · 声颤 · 音量自动压低」三道硬件锁</h2><p>紧张时默念“别紧张”无效，直接执行以下三个物理动作反制肾上腺素：</p></div><span class="badge warm">上台前扫一眼</span></div><div class="focus-line"><span class="step-number">01</span><div><p>反直觉稳声铁律：前 5 个字刻意上调 20% 音量“送气砸向后墙”</p><small>越怕别人听出颤音而压低声音，声带下方的气流支撑（声门下压）就越弱，声音反而越抖！沉肩微收下巴，吐掉半口废气吸到小腹，<strong>第一句话前 5 个字主动放大 20% 音量慢半拍推出去</strong>，强气流一托住声带，3 秒内颤音立刻消失。</small></div></div><div class="focus-line"><span class="step-number">02</span><div><p>物理锁死手抖：桌下 5 秒十指死扣泄压 + 双臂实压硬支点</p><small>轮到你前 10 秒，双手在桌下死死十指互扣（或抓紧大腿）全力绷紧 5 秒后松开，提前耗掉末梢多余放电；<strong>严禁单手悬空拿薄 A4 纸、满水软塑料杯或激光笔</strong>！坐姿把双小臂压实桌面边缘，站姿双手捏紧硬壳本/平板两侧建立反向张力。</small></div></div><div class="focus-line"><span class="step-number">03</span><div><p>治本肌肉记忆：每周 2 次「健身后高心率 60 秒控声脱敏」</p><small>平时静息心率 75 练熟没用，一上场心率 115 身体就懵。每次练完深蹲/爬楼趁心跳 115bpm 微喘的那 1 分钟，立刻开手机录音，做一次生理性叹息后用洪亮慢速讲 60 秒工作逻辑——练 6 次就能形成高心率稳声本能。</small></div></div></section><section class="panel"><div class="panel-head"><div><h2>气场与边界 · 实战脱敏账本</h2><p>每突破一次“不好意思”或成功稳住一次冲突，记下一条真实证据证伪聚光灯效应。</p></div><span class="badge">${state.presenceLogs.length} 次突破</span></div><form id="presence-form"><div class="form-grid"><label class="field full"><span>训练 / 破局类型</span><select name="category">${PRESENCE_CATEGORIES.map(c=>`<option>${c}</option>`).join('')}</select></label>${formField('日期','date','','date',true)}${formField('具体场景','scene','例如：部门周会发言 / 融创雪场问路 / 婉拒临时杂活','text',true)}<label class="field full"><span>执行的物理开关 &amp; 真实反馈（对比原本担心的事）</span><textarea name="outcome" required maxlength="2500" placeholder="用了哪一招？原本担心什么，实际对方反应如何？（你会发现 95% 的担忧根本没发生）"></textarea></label></div><div class="button-row"><button class="button primary" type="submit">记入气场突破证据</button></div></form><div class="section-gap">${state.presenceLogs.length?state.presenceLogs.slice().reverse().map(l=>`<div class="record"><div><div class="meta"><span class="badge">${esc(l.category)}</span><span>${esc(l.date)}</span></div><h3>${esc(l.scene)}</h3><p>${esc(l.outcome)}</p></div><button class="text-button" type="button" data-delete="presenceLogs" data-id="${esc(l.id)}">删除</button></div>`).join(''):'<div class="empty">尚无记录。今天健身心率上来后录一段 60 秒洪亮控声，或主动用 3 秒破冰问一句话，拿下第 1 条！</div>'}</div></section></div><section class="panel section-gap"><div class="panel-head"><div><h2>六大高频卡点 · 即用口令库（点击一键复制）</h2><p>专治“陌生场迈不开腿”“怕语气太冲干脆 0 档硬忍”“亲密争吵先冷淡后气急戳软肋”与“下班耗竭冷脸愧疚”。</p></div></div><div class="script-grid">${SCRIPTS_BANK.map(s=>`<div class="script-card"><div style="display:grid;gap:6px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="badge">${esc(s.badge)}</span><button class="button small" type="button" data-copy-script="${s.id}">复制口令</button></div><h3>${esc(s.title)}</h3><p class="muted" style="font-size:11.5px;line-height:1.55">${esc(s.rule)}</p></div><blockquote>“${esc(s.text)}”</blockquote></div>`).join('')}</div></section>`;
  }

  function toggleSighGuide(){
    const orb=$('#sigh-orb'),title=$('#sigh-title'),desc=$('#sigh-desc'),btn=$('#sigh-btn');
    if(!orb)return;
    if(sighTimer){
      clearTimeout(sighTimer);sighTimer=null;
      orb.className='sigh-orb';orb.textContent='就绪';
      if(title)title.textContent='临场前 30 秒：斯坦福「生理性叹息」止颤引导';
      if(btn)btn.textContent='▶ 启动 30 秒退烧引导';
      return;
    }
    let round=1;
    if(btn)btn.textContent='⏹ 停止引导';
    const runRound=()=>{
      if(!$('#sigh-orb')){sighTimer=null;return;}
      $('#sigh-orb').className='sigh-orb inhale1';
      $('#sigh-orb').textContent='鼻吸 1';
      $('#sigh-title').textContent=`第 ${round}/3 轮 · 鼻子深吸气至 8 分满…`;
      $('#sigh-desc').textContent='肩膀放松下沉，让气息落向小腹（2.5 秒）';
      sighTimer=setTimeout(()=>{
        if(!$('#sigh-orb'))return;
        $('#sigh-orb').className='sigh-orb inhale2';
        $('#sigh-orb').textContent='补吸!';
        $('#sigh-title').textContent=`第 ${round}/3 轮 · 别吐气！鼻子再短促补吸一小口撑开肺泡`;
        $('#sigh-desc').textContent='这一小口补吸是触发迷走神经降心率的关键（1 秒）';
        sighTimer=setTimeout(()=>{
          if(!$('#sigh-orb'))return;
          $('#sigh-orb').className='sigh-orb exhale';
          $('#sigh-orb').textContent='慢吐…';
          $('#sigh-title').textContent=`第 ${round}/3 轮 · 嘴巴像吹蜡烛一样细、慢、长吐气…`;
          $('#sigh-desc').textContent='感受心率明显放缓，喉咙肌肉松开（6.5 秒）';
          sighTimer=setTimeout(()=>{
            if(!$('#sigh-orb'))return;
            if(round<3){round++;runRound();}
            else{
              sighTimer=null;
              $('#sigh-orb').className='sigh-orb';
              $('#sigh-orb').textContent='完成✓';
              $('#sigh-title').textContent='3 轮生理性叹息完成！心率已回落，前 5 个字放大 20% 音量沉稳开口。';
              $('#sigh-btn').textContent='▶ 再做一轮';
              toast('迷走神经退烧完成！双臂压实支点，洪亮慢速开口。');
            }
          },6500);
        },1000);
      },2500);
    };
    runRound();
  }

  function roadmap(){return heading('A 12-WEEK FLYWHEEL','从平稳过渡、寒假攻坚，到驻场封神与独立变现。',`${esc(state.profile.start)} 至 ${addDays(state.profile.start,83)} · 用 12 周同步跑通“条款排雷与论文清障 → 新平台离线降维转正 → 气场破冰立界 → 首个公开数字产品闭环”。`)+
    `<div class="phase-grid">${phaseData.map((p,i)=>`<section class="phase ${currentWeek()>=p.a&&currentWeek()<=p.b?'current':''}"><span class="phase-index">0${i+1}</span><div class="range">第 ${p.a}—${p.b} 周</div><h3>${p.title}</h3><p>${p.desc}</p>${progress(phaseCount(p),(p.b-p.a+1)*6,'飞轮进度')}<small>里程碑交付：${p.deliver}</small></section>`).join('')}</div><section class="panel"><div class="panel-head"><div><h2>每周飞轮节拍</h2><p>点击任意一周切换行动视图；忙时优先保住底线节点、7.5h 深睡与 1 个最小微突破。</p></div><button class="button small" type="button" data-action="current-week">回到当前周</button></div><div class="week-grid">${weekTitles.map((t,i)=>`<button class="week-card ${i+1===selectedWeek?'selected':''}" type="button" data-week="${i+1}"><span class="eyebrow">WEEK ${String(i+1).padStart(2,'0')} · ${weekRange(i+1)}</span><strong>${t}</strong><p>${weeklyAI[i]}</p>${progress(checked(i+1),6,'已完成')}</button>`).join('')}</div></section><div class="note-card"><strong>警惕“防御性归档陷阱”与“未做之错”</strong><p>每天花两小时打包备份过去不会带来超额回报；每周拿出一件外部真实用户能点开使用的最小产品（MVP），并兑现 1 次原本不好意思开口的主动争取，才会改写你的复利斜率。</p></div>`;}

  function field(label,path,value,placeholder='',type='textarea',full=false){return `<label class="field ${full?'full':''}"><span>${label}</span>${type==='textarea'?`<textarea data-bind="${path}" placeholder="${esc(placeholder)}" maxlength="10000">${esc(value)}</textarea>`:`<input data-bind="${path}" type="${type}" ${type==='number'?'min="0" max="100000000" step="any"':''} value="${esc(value)}" placeholder="${esc(placeholder)}" maxlength="300">`}</label>`;}
  function formField(label,name,placeholder='',type='text',required=false){return `<label class="field"><span>${label}</span><input name="${name}" type="${type}" placeholder="${esc(placeholder)}" ${required?'required':''} ${type==='number'?'min="0" max="100000000" step="any"':''} maxlength="300"></label>`;}

  function studioView(){
    return heading('MICRO-PRODUCT & EVIDENCE STUDIO','把自用工作台，锻造成署名资产。','不再满足于 localhost 单机运转：左边孵化可售卖的微型工具，中间沉淀内网离线提效铁证，右边用屏幕实录建立创客影响力。')+
      `<div class="tabs" role="tablist" aria-label="创客工作台模块">${[
        ['products','独立产品孵化器'],
        ['ai','内网离线提效实证'],
        ['content','屏幕叙事 (Build in Public)'],
        ['interview','高阶述职与提案卡']
      ].map(([id,label])=>`<button class="tab ${studio===id?'active':''}" type="button" role="tab" aria-selected="${studio===id}" id="tab-${id}" aria-controls="studio-panel" data-studio="${id}">${label}</button>`).join('')}</div><div id="studio-panel" role="tabpanel" aria-labelledby="tab-${studio}">${studio==='products'?productsView():studio==='ai'?aiView():studio==='content'?contentView():interviewView()}</div>`;
  }

  function productsView(){
    const stageCounts = PRODUCT_STAGES.map(st => ({st, count: state.products.filter(p => p.stage === st).length}));
    const totalRev = state.products.reduce((s, p) => s + (Number(p.revenue) || 0), 0);
    const totalOrders = state.products.reduce((s, p) => s + (Number(p.orders) || 0), 0);
    return `<div class="pipeline-bar">${stageCounts.map(x=>`<div class="pipe-step"><strong>${x.count}</strong><span>${esc(x.st)}</span></div>`).join('')}</div>`+
      `<div class="two-col"><section class="panel"><div class="panel-head"><div><h2>微型产品管线（从 127.0.0.1 到商业闭环）</h2><p>把你为自己造的工作台走完“脱敏封装 → 零后端交付 → 陌生人首单验证”最后一公里。</p></div><span class="badge">累计 ¥${totalRev.toLocaleString('zh-CN')} · ${totalOrders} 单</span></div>`+
      `<form id="product-form"><div class="form-grid">${formField('产品 / 工具名称','name','例如：防幻觉毕业论文工程包 / 本地简历证据助手','text',true)}<label class="field"><span>零运维交付形态</span><select name="delivery">${PRODUCT_TYPES.map(t=>`<option>${t}</option>`).join('')}</select></label>${formField('目标人群与高频真痛点','pain','谁在什么场景下痛得愿意掏 ¥49—¥199？','text',true)}<label class="field"><span>当前阶段</span><select name="stage">${PRODUCT_STAGES.map(s=>`<option>${s}</option>`).join('')}</select></label>${formField('定价策略','price','例如：免费引流版 + ¥69 完整工程包','text')}${formField('线上体验 / 售卖链接','link','GitHub Pages / 小报童 / 飞书模板链接','text')}${formField('已验证单数 / 种子用户数','orders','0','number')}${formField('已实现收入（元）','revenue','0','number')}<label class="field full"><span>下一步最小封装动作 &amp; 合规自检</span><textarea name="note" maxlength="4000" placeholder="还差哪一步就能发给第一个陌生人用？（确认 100% 不含任何雇主私有数据）"></textarea></label></div><div class="button-row"><button class="button primary" type="submit">加入产品管线</button>${!state.products.length?`<button class="button" type="button" data-action="seed-products">一键载入 3 个现成金矿产品框架</button>`:''}</div></form>`+
      `<div class="section-gap">${state.products.length?state.products.slice().reverse().map(p=>`<div class="record"><div style="flex:1;min-width:0"><div class="meta"><span class="badge ${p.stage.includes('首单')||p.stage.includes('复利')?'warm':''}">${esc(p.stage)}</span><span>${esc(p.delivery)}</span>${p.price?`<span>· ${esc(p.price)}</span>`:''}</div><h3>${esc(p.name)}</h3><p><strong>痛点：</strong>${esc(p.pain)}</p>${p.note?`<p>${esc(p.note)}</p>`:''}${p.link?`<p><a href="${esc(p.link)}" target="_blank" rel="noopener" style="color:var(--accent-text)">打开产品入口 ↗</a></p>`:''}<div class="form-grid section-gap" style="max-width:420px"><label class="field"><span>验证单数/用户</span><input type="number" min="0" max="100000000" step="1" data-prod-num="orders" data-id="${esc(p.id)}" value="${p.orders??0}"></label><label class="field"><span>累计收入（元）</span><input type="number" min="0" max="100000000" step="any" data-prod-num="revenue" data-id="${esc(p.id)}" value="${p.revenue??0}"></label></div></div><div class="record-actions"><select aria-label="${esc(p.name)}阶段" data-product-stage="${esc(p.id)}">${PRODUCT_STAGES.map(s=>`<option ${s===p.stage?'selected':''}>${s}</option>`).join('')}</select><button class="text-button" type="button" data-delete="products" data-id="${esc(p.id)}">删除</button></div></div>`).join(''):'<div class="empty">管线尚空。点击上方「一键载入 3 个现成金矿产品框架」立刻启动。</div>'}</div></section>`+
      `<div><section class="panel"><h2>一人 AI 产品实验室 · 4 条军规</h2><div class="focus-line"><span class="step-number">01</span><div><p>产权洁癖：数据留内网，架构归自己</p><small>绝不触碰任何雇主真实简历、文档或业务数字；只把下班后用模拟数据独立重写的通用引擎拿出来商业化。</small></div></div><div class="focus-line"><span class="step-number">02</span><div><p>零后端优先：浏览器本地运行就是最大卖点</p><small>像 PDF.js 本地解析简历、localStorage + 加密种子：既帮客户消除了“隐私上传第三方”的恐惧，又让你零服务器成本躺赢。</small></div></div><div class="focus-line"><span class="step-number">03</span><div><p>反幻觉克制：卖“确定性证据”而非“AI 算命”</p><small>用户讨厌 AI 瞎编匹配分或假文献；只提取原文证据、做硬条件校验与防呆排版，才是别人愿意掏钱的真壁垒。</small></div></div><div class="focus-line"><span class="step-number">04</span><div><p>收第一笔 ¥49，胜过 1,000 个口头夸奖</p><small>不要在本地打磨三个月完美界面。一周发可交互链接，用真实付款检验真伪需求。</small></div></div></section></div></div>`;
  }

  function aiView(){
    const totalBefore=state.evidence.reduce((s,e)=>s+e.before,0),totalAfter=state.evidence.reduce((s,e)=>s+e.after,0),delta=totalBefore-totalAfter;
    const ratio=totalAfter>0?(totalBefore/totalAfter).toFixed(1)+'x':'—';
    return `<div class="two-col"><section class="panel"><div class="panel-head"><h2>白昼驻场实验 · 内网离线降维交付档案</h2><span class="badge">离线合规优先</span></div><div class="form-grid">${field('改造课题名称','ai.title',state.ai.title,'例如：跨表候选人去重 / 大型企业台账离线自动化','text',true)}${field('现场原流程与摩擦','ai.problem',state.ai.problem,'原来人工怎么做？耗时和出错点在哪？')}${field('我的架构与合规边界','ai.role',state.ai.role,'如何用本地 Python / PowerQuery 脚本解决，确保敏感数据零外传？')}${field('编排逻辑与人工复核点','ai.actions',state.ai.actions,'规则过滤、异常回退与人工终审分别怎么设计？')}${field('实测业务结果','ai.result',state.ai.result,'引用右侧可比样本耗时差与错漏拦截记录。')}${field('可抽离为独立产品的通用内核','ai.boundary',state.ai.boundary,'剥离公司背景后，哪个模块可以放进「独立产品孵化器」？','textarea',true)}${field('脱敏演示 / 代码库链接','ai.link',state.ai.link,'仅填写使用模拟数据的公开演示链接','text',true)}</div></section><section class="panel"><div class="panel-head"><div><h2>Before / After 实测证据账本</h2><p>不编造宏观估算口径；每一条微观实测都是转正述职与产品化的铁证。</p></div></div><div class="metrics" style="grid-template-columns:repeat(3,minmax(0,1fr))">${metric('可比实测',state.evidence.length,'真实样本','次')}${metric('净省时间',state.evidence.length?Math.round(delta):'—','原耗时 - 新耗时','分钟')}${metric('提速倍率',state.evidence.length?ratio:'—','含人工复核耗时')}</div><form id="evidence-form"><div class="form-grid">${formField('日期','date','','date',true)}${formField('可比样本范围','task','例如：同一批 30 份技术岗简历证据核查', 'text',true)}${formField('原人工耗时（分钟）','before','如实记录','number',true)}${formField('新流程耗时（分钟）','after','含人工复核时间','number',true)}<label class="field full"><span>质量校验、拦截错漏与可复用启发</span><textarea name="quality" required maxlength="3000" placeholder="核对了什么？发现了几处问题？哪一步可抽象成通用工具？"></textarea></label></div><div class="button-row"><button class="button primary" type="submit">记入实测证据</button></div></form><div class="section-gap">${state.evidence.length?state.evidence.slice().reverse().map(e=>`<div class="record"><div><div class="meta">${esc(e.date)} · ${e.before} → ${e.after} 分钟（省 ${Math.round(e.before-e.after)} 分钟）</div><h3>${esc(e.task)}</h3><p>${esc(e.quality)}</p></div><button class="text-button" type="button" data-delete="evidence" data-id="${esc(e.id)}">删除</button></div>`).join(''):'<div class="empty">暂无实测。先测一组真实基线，用微观铁证代替空泛汇报。</div>'}</div></section></div>`;
  }

  function contentView(){
    return `<div class="two-col"><section class="panel"><div class="panel-head"><div><h2>屏幕叙事（Screen-First Build in Public）</h2><p>告别正襟危坐盯提词器念说教稿：85% 镜头给运转中的工具屏幕 + 15% 洪亮沉稳的真声旁白。</p></div></div><form id="content-form"><div class="form-grid">${formField('实战选题（具体痛点 + 结果）','title','例如：我写了个纯本地简历证据核查器，3分钟标出面试追问点','text',true)}${formField('主发平台','platform','小红书 / 抖音 / GitHub / 即刻')}<label class="field"><span>呈现形态</span><select name="format">${CONTENT_FORMATS.map(f=>`<option>${f}</option>`).join('')}</select></label><label class="field"><span>状态</span><select name="status"><option>选题</option><option>草稿</option><option>已发布</option></select></label>${formField('计划 / 发布日期','date','','date')}<label class="field full"><span>屏幕演示动线（前 3 秒痛点画面 → 工具运转实录 → 结尾引流钩子）</span><textarea name="note" maxlength="5000" placeholder="不需要写逐字播音稿！只列 3 个你要在屏幕上鼠标点击演示的动作 + 引导去哪体验你的 MVP。"></textarea></label></div><div class="button-row"><button class="button primary" type="submit">加入创作队列</button><a class="button" href="./voice/">🎙️ 开拍前 2 分钟松下巴挂胸腔热身</a></div></form><div class="section-gap">${state.contents.length?state.contents.slice().reverse().map(c=>`<div class="record"><div style="flex:1;min-width:0"><div class="meta"><span class="badge">${esc(c.format||'实践记录')}</span><span>${esc(c.platform||'平台待定')} · ${esc(c.date||'日期待定')}</span></div><h3>${esc(c.title)}</h3><p>${esc(c.note)}</p><label class="field section-gap"><span>真实用户提问 / 引流转化 / 链接</span><input data-array="contents" data-id="${esc(c.id)}" data-key="feedback" value="${esc(c.feedback)}" placeholder="有几个人求工具链接或付费？带来了什么同行弱连接？"></label></div><div class="record-actions"><select aria-label="${esc(c.title)}的发布状态" data-content-status="${esc(c.id)}">${['选题','草稿','已发布'].map(s=>`<option ${s===c.status?'selected':''}>${s}</option>`).join('')}</select><button class="text-button" type="button" data-delete="contents" data-id="${esc(c.id)}">删除</button></div></div>`).join(''):'<div class="empty">还没有屏幕叙事记录。直接录一段 40 秒你电脑上现成工作台的运转画面就是最好的第一条！</div>'}</div></section>`+
      `<section class="panel"><h2>为什么“屏幕叙事”最契合你的真诚洁癖？</h2><div class="focus-line"><span class="step-number">1</span><div><p>彻底消灭“提词器破句”与露脸紧绷</p><small>眼睛看着自己亲手写的工具界面操作鼠标，就像给同频朋友演示软件一样，无需背稿硬演。</small></div></div><div class="focus-line"><span class="step-number">2</span><div><p>用真工具和客观事实赢得尊重</p><small>无需任何违心吹捧或浮夸表演；干净克制的深林绿界面配上实测提速数据，本身就是最高级的名片。</small></div></div><div class="focus-line"><span class="step-number">3</span><div><p>自动过滤出高纯度同频弱连接</p><small>被真实效率工具吸引来的读者，天然是重逻辑、讲边界的创客与职场同行。</small></div></div><div class="note-card"><strong>公开分发红线</strong><p>录屏一律使用专门构造的模拟数据，严禁在画面角落漏出任何雇主内部群名、真名或真实报表。</p></div></section></div>`;
  }

  function interviewView(){
    const storedIndex=Number(sessionStorageSafe('interview-index')||0),i=[0,1,2].includes(storedIndex)?storedIndex:0,item=state.interviews[i];
    return `<div class="two-col"><section class="panel"><div class="panel-head"><h2>高阶沟通 · 转正述职 / 跨部门提案 / 商业洽谈</h2><span class="badge">每个案例练成 90 秒</span></div><label class="field"><span>正在打磨的代表作</span><select id="interview-select">${state.interviews.map((it,n)=>`<option value="${n}" ${n===i?'selected':''}>${n+1}. ${it.title}</option>`).join('')}</select></label><hr class="divider"><div class="form-grid">${field('前 15 秒核心结论（放大20%音量先砸结果）',`interviews.${i}.headline`,item.headline,'一句话：我用什么离线系统解决了什么级别的问题，实测带来什么改变？','text',true)}${field('业务约束与真痛点',`interviews.${i}.context`,item.context,'当时最卡脖子的瓶颈是什么？（砍掉冗长铺垫）')}${field('人类判断 vs 工具编排边界',`interviews.${i}.role`,item.role,'哪部分洞察和规则由我定义？哪部分交给脚本自动跑？')}${field('关键取舍与合规动作',`interviews.${i}.action`,item.action,'为什么选这个方案而不是常规堆人力？数据安全与异常怎么兜底？')}${field('可核对的微观铁证',`interviews.${i}.result`,item.result,'实测耗时变化、错漏拦截数、业务方具体反馈（无实测不补造）。')}${field('可迁移的系统复利',`interviews.${i}.learning`,item.learning,'这套机制还能复用到公司哪个更大模块？','textarea',true)}</div></section><div><section class="panel"><div class="panel-head"><h2>述职上场前 30 秒检查表</h2><button class="button small" type="button" data-nav="presence">⚡ 打开止抖呼吸器</button></div><div class="mini-list"><div class="mini-item"><span>01</span><p>生理退烧与硬支点就位。<small>连做 2 次生理性叹息；桌下十指死扣 5 秒泄压；双小臂压实桌沿，手里不拿薄纸。</small></p></div><div class="mini-item"><span>02</span><p>前 5 字音量上调 20% + 屏幕焦点。<small>打开一页清晰流程图/数据看板引开众人视线；第一句话沉肩送气洪亮砸向后排墙面。</small></p></div><div class="mini-item"><span>03</span><p>被追问强制停顿 2 秒 + 诚实边界。<small>遇强者追问先默数 2 秒吸气再答；没核实过的数据坦然进“太难筐”（说核实后回复），绝不硬编。</small></p></div></div><div class="quote">“核心瓶颈在……因为它拖慢了……所以我搭了离线流程……实测把耗时从 X 降到 Y，且人工复核确保了零差错。”</div></section></div></div>`;
  }

  function financeView(){
    const b=state.profile.balance,e=state.profile.expense,valid=e!==''&&Number(e)>0,target=valid?Number(e)*3:null,months=valid&&b!==''?(Number(b)/Number(e)).toFixed(1):'—';
    const sideRev=totalSideRevenue();
    const funRate=Number(state.profile.funRate)||12;
    const funBudget=valid?Math.round(Number(e)*(funRate/100)*1.5):null;
    const doneMs=BUILTIN_MILESTONES.filter(m=>state.milestones[m.id]).length;
    return heading('CAPITAL, SPACE & SOVEREIGNTY','小钱精算省损耗，大钱果断投复利与热爱。','用 85% 的理性筑牢零破产现金底座与家庭医疗防线，留 15% 预算给挺拔体态、独立睡眠空间与 21 岁的山海记忆股息。')+
      `<div class="metrics">${metric('当前现金安全垫',money(b),target?`3 个月安全线 ${money(target)}`:'过渡期建议留足 ≥ ¥8,000')}${metric('可支撑自由月数',months,valid?'现金结余 ÷ 每月刚性开支':'填写月开支后自动测算','个月')}${metric('非工资数字总收入',money(sideRev),`来自 ${state.products.length} 个产品管线 + 外部副业`)}${metric('自由与热爱里程碑',`${doneMs}<small>/ ${BUILTIN_MILESTONES.length}</small>`,'赚钱与活出掌控感同步推进')}</div>`+
      `<div class="two-col"><section class="panel"><div class="panel-head"><h2>杠铃资金底座 &amp; 独立造血追踪</h2><span class="badge">实时自动保存</span></div><div class="form-grid">${field('当前可支配现金结余（元）','profile.balance',b,'离职跨城过渡期建议 ≥ 8000-10000','number')}${field('每月刚性必要开支（元）','profile.expense',e,'包吃住下真实月杂支/高蛋白加餐','number')}${field('产品管线外的其他副业/奖学金收入（元）','profile.extraIncome',state.profile.extraIncome,'咨询、稿费、比赛奖金等累计','number')}${field('快乐与体验基金比例（5%—25%）','profile.funRate',funRate,'建议 10%—15%','number')}</div><div class="section-gap" id="reserve-progress">${valid&&b!==''?progress(Math.min(Number(b),target),target,'3 个月生存安全垫覆盖度（元）'):'<p class="muted small-text">填写上方现金结余与每月必要开支后，自动显示安全垫水位。</p>'}</div><div class="note-card"><strong>温情钢板边界 &amp; 睡眠空间红线</strong><p>1. 转正首月优先为父母配齐城乡医保 + 百元级百万医疗/意外险封顶家庭黑天鹅，对外低调管理收入预期守住本金。<br>2. 实习过渡期住免费宿舍极省钱；转正后若多人宿舍严重干扰 7.5h 深度睡眠或夜间录屏创造，果断评估通勤 15 分钟圈安静独立单间——健康免疫稳态优先级永远第一。</p></div></section>`+
      `<section class="panel"><div class="panel-head"><div><h2>空间与热爱阶梯解锁器</h2><p>按现金流水位科学解锁《最优解人生》记忆股息，存款未破 5 万严禁背分期车贷${funBudget?`（参考月度体验预算约 ¥${funBudget}）`:''}。</p></div></div><div class="milestone-grid">${BUILTIN_MILESTONES.map(m=>{const ck=!!state.milestones[m.id];return `<label class="milestone-card ${ck?'done':''}"><input type="checkbox" data-milestone="${m.id}" ${ck?'checked':''}><div><strong style="font-size:12.5px;display:block">${m.icon} ${esc(m.title)}</strong><small class="muted" style="font-size:11px;line-height:1.5;display:block;margin-top:3px">${esc(m.hint)}</small></div></label>`;}).join('')}</div></section></div>`+
      `<section class="panel section-gap"><div class="panel-head"><div><h2>驻场实验室（Offer）排雷与商业合作评估表</h2><p>离职入职前必书面锁死：盖章三方/Offer、满3个月与拿毕业证涨薪衔接、是否免试用期、具体作息与扣除迁移答辩路费后的现金底线。</p></div></div><form id="opportunity-form"><div class="form-grid">${formField('企业 / 客户名称','company','目标公司或外部微咨询客户','text',true)}${formField('角色 / 合作性质','role','例如：上市硬科技 HR（驻场） / 自动化顾问单','text',true)}<label class="field"><span>当前阶段</span><select name="stage">${stages().map(s=>`<option>${s}</option>`).join('')}</select></label>${formField('预计转正后月到手 / 项目收入（元）','income','扣除五险一金后净额','number')}${formField('预计每月吃住杂支总成本（元）','cost','包吃住可填 1000-1500','number')}${formField('过渡期迁移 + 往返答辩预留成本（元）','move','路费、过年、安置预留','number')}<label class="field full"><span>4 大必查条款排雷 / 跨模块成长空间 / 夜间创客友好度</span><textarea name="note" maxlength="5000" placeholder="1. 满3个月与6月拿毕业证涨薪衔接及免试用期是否书面确认？ 2. 固薪与绩效结构？ 3. 是否标准白班双休？ 4. 过渡期低薪月份现金流是否充足？"></textarea></label></div><div class="button-row"><button class="button primary" type="submit">保存机会评估</button></div></form><div class="section-gap">${state.opportunities.length?state.opportunities.slice().reverse().map(o=>`<div class="record"><div><div class="meta"><span class="badge">${esc(o.stage)}</span><span>${esc(o.role)} · ${esc(o.date)}</span></div><h3>${esc(o.company)}</h3><p>${o.income!==''&&o.cost!==''?'转正预计月净攒 '+money(o.income-o.cost)+'（年净攒约 '+money((o.income-o.cost)*12)+'）':'净结余待核实'}${o.move!==''?' · 过渡预留成本 '+money(o.move):''}</p><p>${esc(o.note)}</p></div><div class="record-actions"><select aria-label="${esc(o.company)}阶段" data-opportunity-stage="${esc(o.id)}">${stages().map(s=>`<option ${s===o.stage?'selected':''}>${s}</option>`).join('')}</select><button class="text-button" type="button" data-delete="opportunities" data-id="${esc(o.id)}">删除</button></div></div>`).join(''):'<div class="empty">暂无记录。可将已拿到的 Offer 或潜在合作填入，算清真实净储蓄率与条款盲区。</div>'}</div></section>`;
  }

  function stages(){return ['条款核实中','已签书面Offer','驻场实习期','已转正复利','外部合作洽谈','已交付收款','未通过','主动放弃'];}

  function reviewView(){
    const w=selectedWeek,r=state.reviews[w]||reviewTemplate();
    return heading('VIA NEGATIVA & WEEKLY CALIBRATION','每周 15 分钟：做减法，向前翻篇。','遵循张一鸣四步闭环（Realize → Correct → Learn → Forgive）：看清事实、修正系统、沉淀教训、立刻原谅自己零内耗。',true)+
      `<div class="two-col"><section class="panel"><div class="panel-head"><div><h2>第 ${w} 周双轨与气场校准</h2><p>${weekRange(w)} · 本周飞轮 ${checked(w)} / 6</p></div><span class="badge">输入即自动保存</span></div><div class="form-grid">${field('本周一个可验证的产出（驻场提效 / 论文节点 / 对外作品）',`reviews.${w}.wins`,r.wins,'推进了哪章论文、省下了多少真实分钟、或核清了哪条关键条款？','textarea',true)}${field('气场与关系边界复盘（主动开口 / 温和立界 / 冲突暂停）',`reviews.${w}.boundary`,r.boundary||'','本周有没有克服一次“不好意思”主动争取？与家人恋人沟通是否守住了“下班气闸舱”与“带时间戳暂停、绝不戳软肋”？','textarea',true)}${field('底层瓶颈投影（不要停在表象自责）',`reviews.${w}.obstacle`,r.obstacle,'表象卡壳背后，是物理环境受限、并发欲望太多，还是落入了0/10档硬忍断层？','textarea',true)}${field('一条系统级修正或 Stop Doing（下周砍掉什么）',`reviews.${w}.lesson`,r.lesson,'哪件不产生复利的杂活或内耗习惯可以从下周直接砍掉？','textarea',true)}${field('下周唯一主攻的单点突破（只签一份欲望合同）',`reviews.${w}.next`,r.next,'写成 2 小时内能启动的具体动作。','textarea',true)}${field('硬件服务器稳态（7.5h 深睡 · 力量增肌 · 徒步心肺 · 挺拔穿搭）',`reviews.${w}.energy`,r.energy,'睡眠是否充足？高蛋白饮食与力量训练跟上了吗？镜子里的精气神提气吗？','textarea',true)}</div><div class="button-row"><button class="button primary" type="button" data-action="finish-review">完成本周校准并打钩</button></div></section>`+
      `<div><section class="panel"><h2>防内耗与防吃亏 · 四问自检</h2><div class="focus-line"><span class="step-number">1</span><div><p>我这周有没有因“不好意思”犯下芒格说的“未做之错”？</p><small>开口被拒只尴尬 10 秒，不开口却会白白让出属于你的筹码。</small></div></div><div class="focus-line"><span class="step-number">2</span><div><p>遇到越界或杂活时，我启用了“3 档温和立界”还是又在 0 档硬忍？</p><small>借排期客观挡回、公开事实留痕，才是让老油条尊重你的体面方式。</small></div></div><div class="focus-line"><span class="step-number">3</span><div><p>我是在“向外发布资产”，还是在“向内囤积压缩包”？</p><small>每周推进一小步真实可用的工具或论文正文，胜过十次完美整理。</small></div></div><div class="focus-line"><span class="step-number">4</span><div><p>我的身体服务器、独处氧气与快乐账户是正现金流吗？</p><small>每天留足 1—2h 独处充电氧气，睡饱、练背、去山野呼吸本身就是头等正事。</small></div></div></section><section class="panel"><h2>历史校准轨迹</h2><div class="review-history">${Object.keys(state.reviews).sort((a,b)=>b-a).filter(k=>Object.values(state.reviews[k]).some(Boolean)).map(k=>`<details ${Number(k)===w?'open':''}><summary>第 ${k} 周 · ${weekRange(Number(k))}</summary><p><strong>真实产出：</strong>${esc(state.reviews[k].wins||'尚未填写')}</p>${state.reviews[k].boundary?`<p><strong>气场边界：</strong>${esc(state.reviews[k].boundary)}</p>`:''}<p><strong>下周单点：</strong>${esc(state.reviews[k].next||'尚未填写')}</p><button class="text-button section-gap" type="button" data-review-week="${k}">切换到该周详细记录 →</button></details>`).join('')||'<div class="empty">第一条校准记录，从这一周开始。</div>'}</div><div class="button-row"><button class="text-button" type="button" data-action="export">导出一份 JSON 阶段备份 ↗</button></div></section></div></div>`;
  }

  function render(){
    if(sighTimer&&page!=='presence'){clearTimeout(sighTimer);sighTimer=null;}
    document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===page));
    $('#main').innerHTML=({overview,roadmap,presence:presenceView,studio:studioView,finance:financeView,review:reviewView})[page]();
    document.querySelectorAll('form input[type=date]').forEach(i=>{if(!i.value)i.value=today();});
    $('.avatar').textContent=state.profile.name?Array.from(state.profile.name)[0]:'我';
  }
  function navigate(next){if(!['overview','roadmap','presence','studio','finance','review'].includes(next))return;page=next;render();window.scrollTo({top:0,behavior:'instant'});}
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
    $('#settings-fields').innerHTML=`${formField('称呼','name','你希望怎么称呼自己')}${formField('当前/目标城市','city','例如：当前城市 → 下一站城市')}${formField('本轮 12 周飞轮起点','start','','date',true)}${formField('每周夜间/周末创客预算（小时）','hours','建议 5—8 小时','number',true)}<label class="field full"><span>当前双轨与气场主线宣言</span><textarea name="goal" required maxlength="3000"></textarea></label>`;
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
    const data={format:'growth-compass',version:2,exportedAt:new Date().toISOString(),state};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`growth-plan-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('备份已生成。换设备时导入这份最新文件。');
  }

  const txt=(x,n=10000)=>typeof x==='string'?x.slice(0,n):'';
  const num=x=>x===''||x===null||x===undefined?'':typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100000000?x:'';
  const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(dateNumber(x))&&new Date(dateNumber(x)).toISOString().slice(0,10)===x;

  function normalizeBackup(input){
    if(!input||input.format!=='growth-compass'||![1,2,3].includes(input.version)||!input.state||typeof input.state!=='object'||Array.isArray(input.state))throw Error('文件不是受支持的成长计划备份。');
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
    if(Array.isArray(s.interviews))s.interviews.slice(0,3).forEach((it,i)=>{if(it&&typeof it==='object')for(const key of ['headline','context','role','action','result','learning']){if(txt(it[key]))d.interviews[i][key]=txt(it[key]);if(txt(it.title))d.interviews[i].title=txt(it.title,120);}});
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
    array('presenceLogs',v=>({id:txt(v.id,80)||uid(),date:validDate(v.date)?v.date:today(),category:txt(v.category,120)||PRESENCE_CATEGORIES[0],scene:txt(v.scene,300),outcome:txt(v.outcome,2500)}));
    if(s.milestones&&typeof s.milestones==='object'&&!Array.isArray(s.milestones)){
      for(const m of BUILTIN_MILESTONES)if(s.milestones[m.id]===true)d.milestones[m.id]=true;
    }
    for(let w=1;w<=12;w++)if(s.reviews?.[w]&&typeof s.reviews[w]==='object'){d.reviews[w]=reviewTemplate();for(const key of Object.keys(d.reviews[w]))d.reviews[w][key]=txt(s.reviews[w][key]);}
    return d;
  }

  function mergeSeedIntoState(seeded){
    if(!state.profile.name&&seeded.profile.name)state.profile.name=seeded.profile.name;
    if(!state.profile.city&&seeded.profile.city)state.profile.city=seeded.profile.city;
    if(state.profile.balance===''&&seeded.profile.balance!=='')state.profile.balance=seeded.profile.balance;
    if(state.profile.expense===''&&seeded.profile.expense!=='')state.profile.expense=seeded.profile.expense;
    if(seeded.profile.goal)state.profile.goal=seeded.profile.goal;
    if(seeded.profile.start)state.profile.start=seeded.profile.start;
    if(!state.opportunities.length&&seeded.opportunities.length)state.opportunities=seeded.opportunities;
    if(!state.products.length&&seeded.products.length)state.products=seeded.products;
    if(!state.presenceLogs.length&&seeded.presenceLogs.length)state.presenceLogs=seeded.presenceLogs;
    seeded.interviews.forEach((it,idx)=>{
      if(state.interviews[idx]&&!state.interviews[idx].headline&&it.headline)state.interviews[idx]=it;
    });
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
    if(b.dataset.copyScript){
      const item=SCRIPTS_BANK.find(x=>x.id===b.dataset.copyScript);
      if(item){
        try{await navigator.clipboard.writeText(item.text);toast('口令已复制！可直接发微信或存入手机备忘录。');}
        catch{toast('复制失败，请长按文本手动复制。');}
      }
      return;
    }
    if(b.dataset.delete){const key=b.dataset.delete;if(!['evidence','products','contents','opportunities','presenceLogs'].includes(key))return;if(await confirmAction('删除这条记录？此操作只影响当前浏览器，已导出的备份仍可恢复。')){state[key]=state[key].filter(x=>x.id!==b.dataset.id);persist();render();}return;}
    switch(b.dataset.action){
      case 'presence-quick':navigate('presence');break;
      case 'toggle-sigh':toggleSighGuide();break;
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
      case 'reload-seed':{
        const k=new URLSearchParams(location.hash.slice(1)).get('key')||entryKey;
        if(!k&&!window.EMBEDDED_PLAIN_STATE){toast('未检测到专属解锁密钥，请使用带 #key= 的专属书签链接打开。');break;}
        try{
          const seeded=window.EMBEDDED_PLAIN_STATE?normalizeBackup(window.EMBEDDED_PLAIN_STATE):await decodeSeed(k);
          mergeSeedIntoState(seeded);
          initialized=true;selectedWeek=currentWeek();persist();
          if($('#settings-dialog').open)$('#settings-dialog').close();
          render();toast('最新专属起始基线已无损合并至当前工作台！');
        }catch{toast('专属密钥与当前版本种子不匹配，请打开最新完整专属书签。');}
        break;
      }
      case 'prev-week':selectedWeek=Math.max(1,selectedWeek-1);render();break;
      case 'next-week':selectedWeek=Math.min(12,selectedWeek+1);render();break;
      case 'current-week':selectedWeek=currentWeek();navigate('overview');break;
      case 'copy-entry':{
        const link=window.PRESET_MOBILE_URL||(location.href.split('#')[0]+(entryKey?'#key='+entryKey:''));
        try{await navigator.clipboard.writeText(link);toast((entryKey||window.PRESET_MOBILE_URL)?'专属加密入口已复制！请发至微信文件传输助手收藏。':'网页地址已复制。换设备需另行导入进度备份。');}catch{toast('复制失败，请从地址栏复制完整网页地址。');}break;
      }
      case 'finish-review':state.reviews[selectedWeek]??=reviewTemplate();if(!state.reviews[selectedWeek].wins.trim()&&!state.reviews[selectedWeek].next.trim()){toast('先写一个真实产出或下周单点突破，再完成校准。');break;}state.reviews[selectedWeek].updated=today();state.checks[selectedWeek]??={};state.checks[selectedWeek].review=true;persist();render();toast('本周减法与气场校准已保存。轻装向前！');break;
    }
  });

  document.addEventListener('submit',e=>{
    const form=e.target;if(!['settings-form','product-form','evidence-form','content-form','opportunity-form','presence-form'].includes(form.id))return;e.preventDefault();const data=Object.fromEntries(new FormData(form));
    if(form.id==='settings-form'){
      if(!validDate(data.start)||Number(data.start.slice(0,4))<2000||Number(data.start.slice(0,4))>2100){toast('请输入 2000—2100 年之间的有效开始日期。');return;}
      const hours=Number(data.hours);if(!Number.isFinite(hours)||hours<.5||hours>40){toast('每周创客时间预算请填写 0.5—40 小时。');return;}
      Object.assign(state.profile,{name:data.name.trim(),city:data.city.trim(),start:data.start,hours,goal:data.goal.trim()});initialized=true;selectedWeek=currentWeek();persist();$('#settings-dialog').close();render();toast('双轨与气场基线已更新。');return;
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
    if(form.id==='presence-form'){
      if(!validDate(data.date)||!data.scene.trim()||!data.outcome.trim()){toast('请填写日期、具体场景与真实反馈。');return;}
      state.presenceLogs.push({id:uid(),date:data.date,category:data.category,scene:data.scene.trim(),outcome:data.outcome.trim()});
    }
    initialized=true;persist();render();toast('已记入工作台。');
  });

  $('#import-file').addEventListener('change',async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;if(file.size>2000000){toast('文件超过 2 MB，请检查是否选中了正确的备份。');return;}
    try{const restored=normalizeBackup(JSON.parse(await file.text()));
      if($('#settings-dialog').open)$('#settings-dialog').close();
      if(!await confirmAction('导入会替换当前浏览器的全部进度（旧版 v1/v2 备份将自动无损升级至 v3）。确认导入？'))return;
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
    let raw=null,prevKey='';
    try{raw=localStorage.getItem(STORE);prevKey=localStorage.getItem(ENTRY)||'';entryKey=prevKey;if(raw){state=normalizeBackup(JSON.parse(raw));initialized=true;}}catch(error){storageOK=false;toast('本地记录读取失败。请导入备份；暂不覆盖原记录。');}

    if(window.EMBEDDED_PLAIN_STATE&&!raw){
      try{state=normalizeBackup(window.EMBEDDED_PLAIN_STATE);initialized=true;persist();}catch{}
    }

    const key=new URLSearchParams(location.hash.slice(1)).get('key');
    if(key){
      entryKey=key;
      if(!initialized&&!raw){
        try{state=await decodeSeed(key);initialized=true;persist();toast('专属加密基线已载入（v3 双轨与气场版）。');}
        catch(error){toast('专属入口无法解锁。请检查完整链接，或导入计划备份。');}
      } else if(key!==prevKey){
        try{const seeded=await decodeSeed(key);mergeSeedIntoState(seeded);initialized=true;persist();toast('已自动合并最新 v3 专属加密基线，保留了你原有的本地记录！');}
        catch{}
      }
      try{localStorage.setItem(ENTRY,key);}catch{}
    }
    selectedWeek=currentWeek();render();
    if(storageOK){$('#save-status').textContent=initialized?'已保存 · 当前浏览器':'当前浏览器 · 待设置基线';}else{$('#save-status').textContent='保存不可用，请导出备份';$('#save-status').classList.add('error');}
  }
  boot();
})();