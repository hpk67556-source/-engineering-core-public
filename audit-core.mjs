// Engineering Core audit prototype: in-memory metadata-only Codex hook accounting.
// No I/O, no hook registration, no raw argument/result retention in returned report.
export function auditEvents(events) {
  const report = {observations:0, invalid:0, pairs:0, preOnly:0, postOnly:0,
    anomalies:0, categories:{patch:0,shell:0,mcp:0,other:0},
    coverage:"unknown", semanticCompliance:"unknown"};
  if (!Array.isArray(events)) {report.invalid=1;return report;}
  const calls=new Map();
  const validId=x=>typeof x==="string"&&x.length>0&&x.length<=512&&x.trim()===x;
  const category=n=>n==="apply_patch"?"patch":n==="Bash"?"shell":n.startsWith("mcp__")?"mcp":"other";
  for (const event of events) {
    if (!event||typeof event!=="object"||Array.isArray(event)||
        !["PreToolUse","PostToolUse"].includes(event.hook_event_name)||
        ![event.session_id,event.turn_id,event.tool_use_id,event.tool_name].every(validId)) {
      report.invalid++;continue;
    }
    report.observations++;
    const key=JSON.stringify([event.session_id,event.turn_id,event.tool_use_id]);
    const previous=calls.get(key);
    const pre=event.hook_event_name==="PreToolUse";
    if(!previous){
      calls.set(key,{name:event.tool_name,pre:pre?1:0,post:pre?0:1,anomaly:false});
      continue;
    }
    if(previous.name!==event.tool_name)previous.anomaly=true;
    if(pre){if(previous.post>0||previous.pre>0)previous.anomaly=true;previous.pre++;}
    else{if(previous.post>0)previous.anomaly=true;previous.post++;}
  }
  for(const item of calls.values()){
    report.categories[category(item.name)]++;
    if(item.anomaly){report.anomalies++;continue;}
    if(item.pre===1&&item.post===1)report.pairs++;
    else if(item.pre===1)report.preOnly++;
    else if(item.post===1)report.postOnly++;
  }
  return report;
}

export function auditTests() {
  const e=(hook_event_name,tool_use_id="c",tool_name="Bash",session_id="s",turn_id="t")=>({
    hook_event_name,tool_use_id,tool_name,session_id,turn_id,
    tool_input:{command:"SYNTHETIC_SECRET_MARKER"},tool_response:{text:"SYNTHETIC_PRIVATE_RESULT"},
    cwd:"SYNTHETIC_PRIVATE_PATH",transcript_path:"SYNTHETIC_PRIVATE_TRANSCRIPT"});
  const pre=(...a)=>e("PreToolUse",...a),post=(...a)=>e("PostToolUse",...a);
  const cases=[
    ["matching pair",[pre(),post()],r=>r.pairs===1&&r.categories.shell===1],
    ["pre only",[pre()],r=>r.preOnly===1&&r.pairs===0],
    ["post only",[post()],r=>r.postOnly===1&&r.pairs===0],
    ["duplicate pre",[pre(),pre(),post()],r=>r.anomalies===1&&r.pairs===0],
    ["duplicate post",[pre(),post(),post()],r=>r.anomalies===1&&r.pairs===0],
    ["out of order",[post(),pre()],r=>r.anomalies===1&&r.pairs===0],
    ["name mismatch",[pre(),post("c","apply_patch")],r=>r.anomalies===1],
    ["sessions isolated",[pre("c","Bash","s1"),post("c","Bash","s2")],r=>r.preOnly===1&&r.postOnly===1],
    ["turns isolated",[pre("c","Bash","s","t1"),post("c","Bash","s","t2")],r=>r.preOnly===1&&r.postOnly===1],
    ["interleaved pairs",[pre("a"),pre("b","apply_patch"),post("b","apply_patch"),post("a")],r=>r.pairs===2&&r.categories.patch===1],
    ["unknown tool name categorized",[pre("c","SYNTHETIC_PRIVATE_TOOL"),post("c","SYNTHETIC_PRIVATE_TOOL")],r=>r.categories.other===1&&!JSON.stringify(r).includes("SYNTHETIC")],
    ["mcp category",[pre("c","mcp__SYNTHETIC_PRIVATE_SERVER__read"),post("c","mcp__SYNTHETIC_PRIVATE_SERVER__read")],r=>r.categories.mcp===1&&!JSON.stringify(r).includes("SYNTHETIC")],
    ["malformed",[null,{},pre("", "Bash"),{...pre(),hook_event_name:"Stop"}],r=>r.invalid===4&&r.observations===0],
    ["empty",[],r=>r.observations===0&&r.coverage==="unknown"],
    ["not a batch",null,r=>r.invalid===1],
    ["private fields excluded",[pre(),post()],r=>!JSON.stringify(r).includes("SYNTHETIC")],
    ["nonzero outcome cannot infer success",[pre(),{...post(),tool_response:{exit_code:1}}],r=>r.semanticCompliance==="unknown"],
    ["complete observed pairs not complete coverage",[pre(),post()],r=>r.coverage==="unknown"&&r.semanticCompliance==="unknown"]
  ];
  return cases.map(([name,events,assert])=>{const report=auditEvents(events);return {name,passed:assert(report)};});
}
