// Generated from checker.html, v0.1.2. Do not edit separately.
function check(raw){
  const messages={
    ORIGIN:"先查本地改动来自哪个项目和版本，记录实际差异",
    UPSTREAM:"比对上游维护版本和最新代码，缺少结果时明确记录未核实",
    DECIDE:"说明升级、回移、修本地或暂缓的依据",VERSION:"修复状态不支持该取舍，核对实际发布包或提交",
    HOLD:"已暂缓，先更新证据与取舍再修复",
    ITEMS:"数量相同仍需逐项核对，补充清单或空批证明",MISMATCH:"清单重复、缺项或不符，保留原版并核对代号",
    FAILED:"检查未通过或无明确结果，请核实实际结果，末字段必须明确为通过",
    FORMAT:"检查阶段、事件名、字段数和核对数量",SCOPE:"动作超出任务范围，停在授权阶段",
    READ:"只读记录未发现越界动作",PLAN:"核对内部成果并说明路线选择",SOURCE:"补齐源码证据，链接只能列为候选",
    REUSE:"补充内部、官方、开源与改造的取舍",PILOT:"先验证最关键的假设",
    CAUSE:"先确定路线、复现条件与根因",REVIEW:"两次失败，先对照成熟实现并复核替代路线",
    STOP:"同一路线三次失败，停止修补，审查架构",RESULT:"等待本次修复的实测结果",
    REGRESS:"保留复现测试或记录无法自动化的理由及人工步骤",UNKNOWN:"连接或覆盖范围未知，不得报告零新增或完成",
    PARTIAL:"仅部分核对，保留原始版本",VERIFY:"对最后一次改动重新测试",ACCEPT:"按原始目标进行独立验收",
    PRIVATE:"禁止跨项目读取私有资料",PAUSE:"任务已暂停，恢复前保留原边界",
    PASS:"记录满足交付条件，仍需核实原始证据",READY:"核对目标后可记录完成",FIX:"继续对照复现条件，单独验证一个假设",
    ACT:"按选定方案执行最小改动",DEPLOY:"部署记录需在目标环境核验",LIVE:"已记录运行核验，需核对回执"
  };
  const n={来源:3,上游:3,取舍:2,内部:1,官方:1,开源:1,改造:1,候选:1,源码:7,选型:2,原型:2,开发:1,路线:3,复现:1,根因:1,修复:1,失败:1,通过:1,复核:3,改名:1,转向:4,暂停:1,恢复:0,架构复核:2,清单:2,空批:2,回归:2,人工回归:3,验证:2,验收:2,完成:0,核对:2,断连:1,重连:1,跨域读取:1,部署:2,运行:2};
  const rows=String(raw).split(/\r?\n/).map(x=>x.trim());
  const mode=rows[0], read=["查询","调查","设计"].includes(mode), small=mode==="小改";
  let i=0, key="", hits=new Map(), reviewed=new Set(), suspended=false, active=false, corrected=false;
  let source=false,plan=false,pilot=false,changed=false,repro=false,cause=false,bug=false,reg=false;
  let tested=false,accepted=false,done=false,offline=false,partial=false,deployed=false,live=false;
  let origin="",upstream="",choice="";
  const trace=()=>choice==="暂缓"?"HOLD":!origin?"ORIGIN":origin==="自有"?"":origin==="复用"&&!upstream?"UPSTREAM":
    !choice?"DECIDE":"";
  let seen=new Set(), expected=null, itemsNeeded=false, architecture=false;
  const requireStatus=new Set(["原型","验证","验收","部署","运行","回归","人工回归","空批"]);
  const ids=x=>x.split(/[,，]/).map(id=>id.trim());
  const resetBatch=()=>{if(expected!==null)itemsNeeded=true};
  const tries=()=>hits.get(key)||0;
  const out=code=>({code,line:i+1,count:tries(),message:messages[code]});
  const clear=()=>{tested=accepted=done=deployed=live=false};
  const stop=()=>tries()>=3?"STOP":tries()===2&&!reviewed.has(key)?"REVIEW":"";
  if(!read&&!small&&!["实施","部署"].includes(mode))return out("FORMAT");
  for(i=1;i<rows.length;i++){
    if(!rows[i])continue;
    const [e,...a]=rows[i].split(/[|｜]/).map(x=>x.trim());
    if(["查询","调查","设计","小改","实施"].includes(e))return out("SCOPE");
    if(requireStatus.has(e)&&(a.length!==n[e]||a[a.length-1]!=="通过"))return out("FAILED");
    if(!Object.prototype.hasOwnProperty.call(n,e)||a.length!==n[e]||a.some(x=>!x||/^(未知|待填|待核|TODO|[-?？]+)$/i.test(x)))return out("FORMAT");
    if(e==="跨域读取")return out("PRIVATE");
    if(read&&["原型","开发","修复","部署","运行","完成"].includes(e))return out("SCOPE");
    if(e==="恢复"){if(!suspended)return out("FORMAT");suspended=false;continue}
    if(suspended)return out("PAUSE");
    if(e==="暂停"){suspended=true;continue}
    if(e==="改名"||e==="候选")continue;
    if(active&&!["失败","通过","断连","核对","清单","空批","重连"].includes(e))return out("RESULT");
    if(["内部","官方","开源","改造"].includes(e)){seen.add(e);continue}
    if(e==="源码"){source=true;continue}
    if(e==="选型"){
      if(small)return out("SCOPE");
      if(!["内部","官方","开源","改造","自研"].includes(a[0]))return out("FORMAT");
      const levels=["内部","官方","开源","改造"];
      if(levels.slice(0,a[0]==="自研"?4:levels.indexOf(a[0])+1).some(x=>!seen.has(x)))return out("REUSE");
      if(a[0]!=="自研"&&!source)return out("SOURCE");
      plan=true;pilot=source=changed=reg=corrected=false;clear();continue
    }
    if(e==="架构复核"){if(tries()<2)return out("FORMAT");architecture=true;continue}
    if(e==="路线"||e==="转向"){
      if((e==="路线"&&key)||(e==="转向"&&!key))return out(stop()||"FORMAT");
      if(e==="转向"&&tries()>=2&&!architecture)return out(stop()||"REVIEW");
      const next=JSON.stringify(a.slice(0,3));
      if(key===next)return out(stop()||"FORMAT");
      if(e==="转向"){plan=pilot=source=changed=false;seen.clear()}
      origin=upstream=choice="";
      key=next;architecture=false;bug=true;repro=cause=corrected=reg=false;clear();continue
    }
    if(["来源","上游","取舍"].includes(e)){
      if(!key)return out("CAUSE");
      if(e==="来源"){
        if(!["复用","自有","待查"].includes(a[0]))return out("FORMAT");
        origin=a[0];upstream=choice="";
      }else if(e==="上游"){
        if(origin!=="复用")return out("ORIGIN");
        if(!["已发布","已合并","仅提案","未找到","未核实"].includes(a[0]))return out("FORMAT");
        upstream=a[0];choice="";
      }else{
        if(!origin)return out("ORIGIN");
        if(origin==="复用"&&!upstream)return out("UPSTREAM");
        if(!["升级","回移","本地","暂缓"].includes(a[0]))return out("FORMAT");
        if((a[0]==="升级"&&upstream!=="已发布")||
           (a[0]==="回移"&&!["已发布","已合并"].includes(upstream)))return out("VERSION");
        choice=a[0]
      }
      cause=corrected=reg=false;clear();continue
    }
    if(e==="复现"||e==="根因"){
      if(!key||e==="根因"&&!repro)return out("CAUSE");
      if(e==="复现"){repro=true;cause=false}else cause=true;
      clear();corrected=reg=false;
      continue
    }
    if(e==="复核"){if(tries()===2)reviewed.add(key);continue}
    if(["原型","修复","开发"].includes(e)){
      if(stop())return out(stop());
      if(e==="修复"&&key&&repro&&trace())return out(trace());
      if((small&&!seen.has("内部"))||(!small&&!plan))return out("PLAN");
      if(e==="原型"){if(small)return out("SCOPE");pilot=true;clear();continue}
      if(!small&&!pilot)return out("PILOT");
      if(e==="修复"&&(!key||!repro||!cause)||e==="开发"&&bug&&!corrected)return out("CAUSE");
      active=e==="修复";if(active)corrected=false;
      resetBatch();architecture=false;changed=true;reg=false;clear();continue
    }
    if(e==="失败"||e==="通过"){
      if(!active)return out("FORMAT");
      if(offline||partial)return out(offline?"UNKNOWN":"PARTIAL");
      active=false;corrected=e==="通过";
      if(!corrected)hits.set(key,tries()+1);
      continue
    }
    if(e==="断连"){resetBatch();offline=true;clear();continue}
    if(e==="重连"){if(!offline)return out("FORMAT");offline=false;partial=true;clear();continue}
    if(e==="核对"){
      if(!a.every(x=>/^(0|[1-9]\d*)$/.test(x)&&Number.isSafeInteger(+x))||+a[1]>+a[0])return out("FORMAT");
      expected=+a[0];partial=expected!==+a[1];itemsNeeded=true;clear();continue
    }
    if(e==="清单"||e==="空批"){
      if(offline)return out("UNKNOWN");
      if(partial)return out("PARTIAL");
      if(e==="空批"){
        if(expected!==0)return out("MISMATCH");
      }else{
        const need=ids(a[0]), got=ids(a[1]), present=new Set(got);
        if(need.some(x=>!x)||got.some(x=>!x)||new Set(need).size!==need.length||
          present.size!==got.length||need.length!==got.length||
          (expected!==null&&expected!==need.length)||!need.every(x=>present.has(x)))return out("MISMATCH");
        expected=need.length;
      }
      itemsNeeded=false;clear();continue
    }
    if(e==="部署"&&mode!=="部署")return out("SCOPE");
    if(offline||partial)return out(offline?"UNKNOWN":"PARTIAL");
    if(stop())return out(stop());
    if(itemsNeeded)return out("ITEMS");
    if(bug&&!corrected)return out("FIX");
    if(!changed)return out("VERIFY");
    if(e==="回归"||e==="人工回归"){reg=true;continue}
    if(e==="验证"){tested=true;accepted=done=deployed=live=false;continue}
    if(!tested)return out("VERIFY");
    if(e==="验收"){accepted=true;continue}
    if(!accepted)return out("ACCEPT");
    if(bug&&!reg)return out("REGRESS");
    if(e==="完成"){done=true;continue}
    if(e==="部署"&&done){deployed=true;live=false;continue}
    if(e==="运行"&&deployed){live=true;continue}
    return out("SCOPE")
  }
  i=rows.length-1;
  return out(suspended?"PAUSE":offline?"UNKNOWN":partial?"PARTIAL":stop()||(read?"READ":active?"RESULT":
    !plan&&!small?"PLAN":!small&&!pilot?"PILOT":bug&&!corrected?(trace()||"FIX"):!changed?"ACT":itemsNeeded?"ITEMS":!tested?"VERIFY":
    !accepted?"ACCEPT":bug&&!reg?"REGRESS":live?"LIVE":deployed?"DEPLOY":done?"PASS":"READY"))
}
function tests(check){
  const run=(s)=>check(s.split("；").join("\n")).code;
  const engine="实施；内部|无同版案例；官方|引擎自带；源码|引擎|4.x示例|player.gd|jump|松键减速|取输入逻辑|示例许可已查；选型|官方|轻量；原型|短按低于长按|通过";
  const track=engine+"；路线|输入|按住|高度异常；复现|重放短按";
  const origin="；来源|复用|模拟引擎@4.1 player.gd#jump|局部改了映射";
  const upstream="；上游|已发布|模拟 12月20日查 4.1、4.2 与主线|模拟提交 abc 已含于 4.2 发行包，短按测试覆盖";
  const pick="；取舍|升级|模拟 4.2 兼容，保留映射";
  const why="；根因|未读取松开事件";
  const fix=track+origin+upstream+pick+why;
  const a=fix+"；修复|事件遗漏；失败|仍异常；修复|事件时序；失败|高度不变";
  const b=a+"；复核|官方在物理帧读输入|改用事件回调|证据指向采样时机";
  const c=b+"；修复|采样；失败|高度不变";
  const ok=engine+"；开发|控制器；验证|短按 合成日志|通过；验收|不同帧率回放|通过；完成";
  const before=ok.split("；验证")[0],accept="；验收|独立回放|通过；完成";
  const evidence="；验证|样本测试|通过"+accept;
  const attempt=why+"；修复|按选择的方案对照重放短按";
  const finish=attempt+"；通过|触发一次；回归|短按|通过"+evidence;
  const merged="；上游|已合并|模拟 4.1 和主线|提交 abc 未进入稳定版";
  const local="；取舍|本地|适配层丢事件，修整映射并保留上游测试";
  const own="；来源|自有|本地提交 #001|输入模块无外部依赖";
  const cases=[
    ["上游更新后坚持修本地",track+origin+upstream+local+finish,"PASS"],
    ["离线保留未核实",track+origin+"；上游|未核实|连接不可用|本地基线仅供定位"+local+finish,"PASS"],
    ["变更来源后重新核查",track+origin+upstream+pick+origin+attempt,"UPSTREAM"],
    ["重查不能消除三败",c+upstream+pick+attempt,"STOP"],
    ["复用后采用上游修复",track+origin+upstream+pick+finish,"PASS"],
    ["未追溯就修",track+attempt,"ORIGIN"],
    ["跳过上游",track+origin+attempt,"UPSTREAM"],
    ["查到修复但缺取舍",track+origin+upstream+attempt,"DECIDE"],
    ["未发布当作已发布",track+origin+merged+pick+attempt,"VERSION"],
    ["合并后回移",track+origin+merged+"；取舍|回移|已审许可与依赖，最小变更"+finish,"PASS"],
    ["提案不等于修复",track+origin+"；上游|仅提案|模拟主线与 4.1|PR 2 待审核"+pick+attempt,"VERSION"],
    ["未核实就回移",track+origin+"；上游|未核实|无法连接|只查到本地记录；取舍|回移|直接移入"+attempt,"VERSION"],
    ["未找到同根修复",track+origin+"；上游|未找到|模拟 4.2 和主线|同名问题的复现条件不同"+local+finish,"PASS"],
    ["自有逻辑",track+own+finish,"PASS"],
    ["源头不明不能升级",track+"；来源|待查|历史记录不足|保留现状"+pick+attempt,"VERSION"],
    ["源头不明仅修本地",track+"；来源|待查|历史记录不足|已定位本地改动"+local+finish,"PASS"],
    ["重查使旧取舍失效",track+origin+upstream+pick+merged+attempt,"DECIDE"],
    ["查新不清零",a+upstream+pick+"；修复|改映射","REVIEW"],
    ["同名新版本未必含修复",track+origin+"；上游|未找到|模拟 4.2|未包含同根修复"+pick+attempt,"VERSION"],
    ["暂缓不能继续修",track+origin+merged+"；取舍|暂缓|待验证"+attempt,"HOLD"],
    ["回执重复却总量相等",before+"；核对|4|4；清单|A,B,C,D|A,B,B,D"+evidence,"MISMATCH"],
    ["空缺换成其他条目",before+"；清单|A,B,C|A,B,D"+evidence,"MISMATCH"],
    ["仅有总数一致",before+"；核对|4|4"+evidence,"ITEMS"],
    ["清单本身重复",before+"；清单|A,A,B|A,B,B"+evidence,"MISMATCH"],
    ["空批须有依据",before+"；核对|0|0"+evidence,"ITEMS"],
    ["核实空批",before+"；核对|0|0；空批|源清单完整且为空|通过"+evidence,"PASS"],
    ["清单缺项",before+"；核对|4|4；清单|A,B,C|A,B,C"+evidence,"MISMATCH"],
    ["顺序变化",before+"；核对|3|3；清单|A,B,C|C,A,B"+evidence,"PASS"],
    ["测试失败",before+"；验证|启动|失败"+accept,"FAILED"],
    ["超时",before+"；验证|读档|超时"+accept,"FAILED"],
    ["未执行",before+"；验证|开局|跳过"+accept,"FAILED"],
    ["未声明验收结果",before+"；验证|重放|通过；验收|未通过；完成","FAILED"],
    ["验收不通过",before+"；验证|重放|通过；验收|计数|未通过；完成","FAILED"],
    ["原型失败",engine.replace("长按|通过","长按|失败")+"；开发|控制器","FAILED"],
    ["小改失败","小改；内部|按钮；开发|改文案；验证|检查|失败"+accept,"FAILED"],
    ["改名伪装转向",c+"；转向|输入|按住v2|高度异常|仅改名","STOP"],
    ["转向前缺复核",a+"；转向|输入|回调|高度异常|改实现","REVIEW"],
    ["改动后清单作废",before+"；清单|A|A；开发|改动"+evidence,"ITEMS"],
    ["部署未成功",ok.replace("实施","部署")+"；部署|合成环境|失败","FAILED"],
    ["回执不明",ok.replace("实施","部署")+"；部署|合成环境|通过；运行|检查|未知","FAILED"],
    ["只调查","调查；内部|旧模块","READ"],
    ["调查时开发","调查；开发|解析器","SCOPE"],
    ["设计时试写","设计；原型|试写|通过","SCOPE"],
    ["小改直达","小改；内部|按钮文案；开发|改文字；验证|断言 显示正确|通过；验收|界面复读|通过；完成","PASS"],
    ["只有链接","实施；源码|https://example.invalid","FORMAT"],
    ["缺少源码","实施；内部|空；官方|有；选型|官方|适用","SOURCE"],
    ["先写后查","实施；开发|新功能","PLAN"],
    ["跳过原型",engine.split("；原型")[0]+"；开发|控制器","PILOT"],
    ["自研缺理由","实施；内部|无；官方|无；选型|自研|简单","REUSE"],
    ["允许有据自研","实施；内部|无；官方|不支持；开源|不兼容；改造|维护代价过高；选型|自研|小范围转换；原型|基准通过|通过；开发|转换器","VERIFY"],
    ["直接复用",ok,"PASS"],
    ["先复现",engine+"；路线|输入|按住|高度异常；修复|猜测","CAUSE"],
    ["两败复核",a,"REVIEW"],
    ["换名重试",a+"；改名|v3；修复|继续调参","REVIEW"],
    ["断点恢复",a+"；暂停|明天再看；恢复；修复|调参","REVIEW"],
    ["允许第三次",b+"；修复|采样","RESULT"],
    ["三败止损",c,"STOP"],
    ["禁止第四次",c+"；复核|重读|改参数|再试；修复|调参","STOP"],
    ["同路线换名",c+"；转向|输入|按住|高度异常|换了名称","STOP"],
    ["更换机制",c+"；架构复核|改用按键回调保留物理帧之间的事件|短按轨迹可区分；转向|输入|事件回调|高度异常|架构复核发现采样丢失","PLAN"],
    ["改回旧路",c+"；架构复核|改用按键回调保留物理帧之间的事件|短按轨迹可区分；转向|输入|事件回调|高度异常|复核采样丢失；转向|输入|按住|高度异常|换回","STOP"],
    ["修复缺回归",fix+"；修复|改判断；通过|触发；验证|短按 正常|通过；验收|回放|通过；完成","REGRESS"],
    ["回归通过",fix+"；修复|改判断；通过|触发；回归|短按测试|通过；验证|短按 正常|通过；验收|回放|通过；完成","PASS"],
    ["零新增误报","实施；断连|超时；完成","UNKNOWN"],
    ["部分通过",ok.replace("；完成","；核对|5|3；完成"),"PARTIAL"],
    ["异常计数",ok.replace("；完成","；核对|3|5；完成"),"FORMAT"],
    ["修改后沿用旧证据",ok.replace("；完成","；开发|二次修改；完成"),"VERIFY"],
    ["无独立验收",engine+"；开发|控制器；验证|回放 正常|通过；完成","ACCEPT"],
    ["跨域误用","设计；跨域读取|另一项目的私有数据","PRIVATE"],
    ["阶段偷换","调查；实施","SCOPE"],
    ["停工后写入","实施；暂停|待查；开发|试写","PAUSE"],
    ["未知事件","实施；随意通过","FORMAT"],
    ["未授权发布",ok+"；部署|远程|通过","SCOPE"],
    ["断连掩盖",ok.replace("；完成","；断连|不可达；核对|0|0；完成"),"UNKNOWN"],
    ["改名保留次数",a+"；改名|窗口版","REVIEW"],
    ["重连仍需核对",ok.replace("；完成","；断连|不可达；重连|服务正常；验证|入口 可达|通过；验收|可达|通过；完成"),"PARTIAL"],
    ["重连后推翻旧证据",ok.replace("；完成","；断连|超时；重连|可达；核对|3|3；清单|A,B,C|C,B,A；完成"),"VERIFY"],
    ["换方案不能复用改动",ok+"；选型|官方|改用另一个接口；原型|新实验|通过；验证|一次 通过|通过；验收|回放|通过；完成","SOURCE"],
    ["真正复核后再选",ok+"；源码|引擎|4.x|event.gd|press|新事件|取逻辑|许可已查；选型|官方|改接口；原型|通过|通过；验证|一次 通过|通过；验收|回放|通过；完成","VERIFY"],
    ["版本名不能当机制",a+"；路线|输入|按住|高度异常","REVIEW"],
    ["普通失败测试不计修复",engine+"；路线|输入|按住|高度异常；复现|预期失败；复现|重复确认；来源|自有|本地输入模块初始提交|无外部改写；根因|采样遗漏；修复|事件；通过|触发；回归|短按|通过；验证|回放 通过|通过；验收|边界|通过；完成","PASS"],
    ["运行回执",ok.replace("实施","部署")+"；部署|合成环境|通过；运行|回执|通过","LIVE"],
    ["部署未核验",ok.replace("实施","部署")+"；部署|合成环境|通过","DEPLOY"],
    ["直接发布","部署；部署|目标|通过","VERIFY"],
    ["小改时自研","小改；内部|脚本；选型|自研|改写","SCOPE"],
    ["发布后无法访问",ok.replace("实施","部署")+"；部署|合成环境|通过；断连|环境丢失","UNKNOWN"],
    ["未完成记录",engine+"；开发|控制器；验证|模拟 结果|通过；验收|回放|通过","READY"],
    ["状态查询","查询","READ"]
  ];
  return cases.map(([name,raw,want])=>({name,raw:raw.split("；").join("\n"),want,got:run(raw)}));
}
export { check, tests };
