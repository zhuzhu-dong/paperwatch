import {uiText} from './i18n'
import {createApp} from "vue"
import ImportDialog from "./components/ImportDialog.vue"
import {router, cards, detailLink, mountProgress, mountEvidence, updateStage, progress, statusLabel} from "./workspace"
export function startWorkspace(){
const $ = id => document.getElementById(id);
mountProgress()
const evidencePanel=mountEvidence()
const docCards=cards("docCards",async id=>{await detailLink("document",id);$("noteList").value=id;await viewNote()})
let paperItems=[],paperReviews=[]
const paperCards=cards("paperCards",async id=>{listScroll=window.scrollY;await detailLink("paper",id);showPaper()})
let listScroll=0;
function showPaper(){
 const id=new URLSearchParams(location.search).get("paper"),item=paperItems.find(p=>p.paper.version===id)
 $("paperTools").hidden=!!item;
 $("paperCards").hidden=!!item
 $("papers").replaceChildren()
 if(item){
  const back=el("button",null,uiText("返回论文列表"))
  back.onclick=async()=>{await detailLink("paper",null);showPaper();window.scrollTo(0,listScroll)}
  $("papers").append(back,renderLibraryItem(item,paperReviews))
 }
}
const importer=createApp(ImportDialog,{request:api,saved:async(id,message)=>{
 if(topic?.topic_id!==id)return;
 await detailLink("document",null);await resetNotes();$("message").textContent=message;
}}).mount("#importMount");
function showImport(){importer.open(topic.topic_id,topic.config.name,String(topic.config.max_cost))}
$("openImport").onclick=handle(showImport)

let topics = [], topic = null, run = null, after = 0, refreshing = false;
let qaScope = null;
const example = {name:uiText("过程反馈与动作选择"),intent:uiText("跟踪过程评分实际参与多步动作选择的论文"),background:"",mode:"focused",
 questions:[{rq_id:"rq1",text:uiText("过程评分是否实际参与多步动作选择？"),relevance_criteria:uiText("论文研究多步任务中的过程反馈与决策机制"),requirements:[uiText("过程反馈参与动作选择")]}],
 queries:[{rq_ids:["rq1"],term_groups:[["process reward model","stepwise feedback"]]}],categories:["cs.AI","cs.CL","cs.LG"],expansion:true,
 seeds:[],fixture_versions:[],lookback_days:7,max_cost:"0.50"};
const blank = {name:"",intent:"",background:"",mode:"focused",questions:[],queries:[],exclusions:[],
 categories:[],seeds:[],fixture_versions:[],lookback_days:7,expansion:true,max_cost:"0.50"};
let confirmations = [], draftMeta = "";
const draftFields=["name","intent","background","mode","draftBudget","categories","seeds",
 "lookback","scheduleMode","interval","maxCost","config"];
let draftSuggestions={}, draftAnswers={};
function draftKey(){return "paperwatch:new-topic:"+profile.email;}
function rememberDraft(){
 if(screenName!=="editor"||topic||!profile)return;
 const fields=Object.fromEntries(draftFields.map(id=>[id,$(id).value]));
 try{sessionStorage.setItem(draftKey(),JSON.stringify({fields,confirmations,draftMeta,draftSuggestions,draftAnswers}));}
 catch{$("message").textContent=uiText("浏览器未能暂存草稿，请在刷新前保存课题。");}
}
function forgetDraft(){
 try{sessionStorage.removeItem(draftKey());}catch{}
}
function restoreDraft(){
 let saved;
 try{saved=JSON.parse(sessionStorage.getItem(draftKey()));}catch{return}
 if(!saved?.fields)return;
 for(const id of draftFields)if(typeof saved.fields[id]==="string")$(id).value=saved.fields[id];
 $("intervalLabel").hidden=$("scheduleMode").value!=="repeat";
 confirmations=saved.confirmations||[];draftMeta=saved.draftMeta||"";
 draftAnswers=saved.draftAnswers||{};draftSuggestions=saved.draftSuggestions||{};
 const pending=$("pending");pending.replaceChildren();
 for(const item of confirmations)pending.append(el("li",null,item));
 $("pendingWrap").hidden=!confirmations.length;
 if(Object.keys(draftSuggestions).length)renderSuggestions(draftSuggestions);
 try{showConfig()}catch{$("save").disabled=true;$("message").textContent=uiText("请先修正高级 JSON");}
}
$("editor").addEventListener("input",rememberDraft);
function splitList(value){return value.split(",").map(s=>s.trim()).filter(Boolean);}
function fill(value){
 $("intent").value=value.intent||"";
 $("background").value=value.background||"";
 $("name").value=value.name||"";
 $("mode").value=value.mode||"focused";
 $("categories").value=(value.categories||[]).join(", ");
 $("seeds").value=(value.seeds||[]).join(", ");
 $("lookback").value=value.lookback_days??7;
 $("interval").value=(value.interval_minutes===null||value.interval_minutes===undefined)?"":value.interval_minutes;
 $("scheduleMode").value=value.interval_minutes?"repeat":"once";
 $("intervalLabel").hidden=!value.interval_minutes;
 $("maxCost").value=value.max_cost??"0.50";
 const pending=value.pending_confirmations||[];
 const list=$("pending");list.replaceChildren();
 for(const item of pending){const li=document.createElement("li");li.textContent=item;list.append(li);}
 $("pendingWrap").hidden=!pending.length;
 renderQuestionFields(value);
 renderQueryFields(value);
 renderScopeFields(value);
}
function intentWarnings(value){
 if(!topic)return [];
 const before=topic.config, warnings=[];
 if(value.intent!==before.intent&&JSON.stringify(value.questions||[])===JSON.stringify(before.questions||[]))
  warnings.push(uiText("研究意图已修改，但研究问题和筛选依据未变，请确认它们仍然适用。"));
 for(const q of value.questions||[]){
  const old=(before.questions||[]).find(item=>item.rq_id===q.rq_id);
  if(old&&q.text!==old.text&&(q.relevance_criteria===old.relevance_criteria||JSON.stringify(q.requirements||[])===JSON.stringify(old.requirements||[])))
   warnings.push(uiText("研究问题已修改，但相关性依据或决定性条件沿用了旧设置，请逐项检查。"));
  const oldScope=(before.scope_contracts||[]).find(item=>item.rq_id===q.rq_id),scope=(value.scope_contracts||[]).find(item=>item.rq_id===q.rq_id);
  if(old&&q.text!==old.text&&scope&&JSON.stringify(scope)===JSON.stringify(oldScope))
   warnings.push(uiText("研究问题已修改，但研究范围约束未变，请检查中心概念和排除范围。"));
 }
 if((value.intent!==before.intent||JSON.stringify(value.questions||[])!==JSON.stringify(before.questions||[]))&&JSON.stringify(value.queries||[])===JSON.stringify(before.queries||[]))
  warnings.push(uiText("研究方向或问题已修改，但检索词未变，请确认仍能找到目标论文。"));
 return [...new Set(warnings)];
}
function renderQuestionFields(value){
 const root=$("questionFields");root.replaceChildren();
 const questions=value.questions||[];
 if(!questions.length){root.append(el("p","note",uiText("生成草案后可在这里检查并修改研究问题。")));return;}
 questions.forEach((q,index)=>{
  const group=el("fieldset","question-fields");group.append(el("legend",null,uiText("研究问题 ")+(index+1)));
  const fields=[["text",uiText("研究问题"),false],["relevance_criteria",uiText("相关性依据"),false],
   ["requirements",uiText("决定性条件（每行一条）"),true],["priority",uiText("阅读优先项（每行一条，可选）"),true]];
  for(const [key,label,multiple] of fields){
   const wrap=el("label",null,label),input=el("textarea");input.rows=multiple?3:2;
   input.value=multiple?(q[key]||[]).join("\n"):(q[key]||"");
   input.oninput=()=>{try{const data=JSON.parse($("config").value||"{}");if(!data.questions?.[index])return;
    data.questions[index][key]=multiple?input.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean):input.value;
    $("config").value=JSON.stringify(data,null,2);if(key==="text"){renderQueryFields(data);renderScopeFields(data)}showConfig();rememberDraft()}catch{$("message").textContent=uiText("请先修正高级 JSON")}};
   wrap.append(input);group.append(wrap);
  }
  root.append(group);
 });
}
function updateStructured(change,refresh){
 try{const data=JSON.parse($("config").value||"{}");change(data);$("config").value=JSON.stringify(data,null,2);
  if(refresh)refresh(data);showConfig();rememberDraft()}
 catch{$("message").textContent=uiText("请先修正高级 JSON")}
}
function renderQueryFields(value){
 const root=$("queryFields");root.replaceChildren();const queries=value.queries||[];
 if(!queries.length)root.append(el("p","note",uiText("尚无固定查询。")));
 queries.forEach((query,index)=>{
  const legacy=Array.isArray(query),groups=legacy?[query]:(query.term_groups||[]);
  const group=el("fieldset","question-fields");group.append(el("legend",null,uiText("查询 ")+(index+1)));
  if(!legacy){const choices=el("div");choices.append(el("p","note",uiText("关联研究问题")));
   for(const question of value.questions||[]){const label=el("label","choice"),box=el("input");box.type="checkbox";box.checked=(query.rq_ids||[]).includes(question.rq_id);
    box.onchange=()=>updateStructured(data=>{const ids=data.queries[index].rq_ids;data.queries[index].rq_ids=box.checked?[...ids,question.rq_id]:ids.filter(id=>id!==question.rq_id)},null);
    label.append(box,document.createTextNode(question.text));choices.append(label)}group.append(choices)
  }else group.append(el("p","note",uiText("旧查询关联全部研究问题；添加第二行时会转换为多组查询。")));
  const label=el("label",null,uiText("英文检索词")),input=el("textarea");input.rows=3;input.value=groups.map(g=>g.join(", ")).join("\n");
  input.oninput=()=>updateStructured(data=>{const parsed=input.value.split(/\r?\n/).map(line=>line.split(",").map(s=>s.trim()).filter(Boolean)).filter(g=>g.length);
   if(legacy)data.queries[index]=parsed.length>1?{rq_ids:(data.questions||[]).map(q=>q.rq_id),term_groups:parsed}:(parsed[0]||[]);
   else data.queries[index].term_groups=parsed},null);
  label.append(input);group.append(label);
  const remove=el("button",null,uiText("删除此查询"));remove.type="button";remove.onclick=()=>updateStructured(data=>data.queries.splice(index,1),renderQueryFields);group.append(remove);root.append(group);
 });
 $("addQuery").disabled=queries.length>=3||!(value.questions||[]).length;
}
$("addQuery").onclick=()=>updateStructured(data=>{data.queries=data.queries||[];if(data.queries.length<3&&data.questions?.length)data.queries.push({rq_ids:data.questions.map(q=>q.rq_id),term_groups:[]})},renderQueryFields);
function renderScopeFields(value){
 const root=$("scopeFields");root.replaceChildren();
 for(const question of value.questions||[]){
  const group=el("fieldset","question-fields");group.append(el("legend",null,question.text));
  const scope=(value.scope_contracts||[]).find(s=>s.rq_id===question.rq_id);
  if(!scope){const add=el("button",null,uiText("为此问题设置范围"));add.type="button";add.onclick=()=>updateStructured(data=>{data.scope_contracts=data.scope_contracts||[];data.scope_contracts.push({rq_id:question.rq_id,central_concept:"",allowed_adjacent:[],excluded_families:[],central_rules:[],central_terms:[]})},renderScopeFields);group.append(el("p","note",uiText("此问题尚无独立范围约束。")),add);root.append(group);continue}
  for(const [key,label,multiple] of [["central_concept",uiText("核心概念"),false],["allowed_adjacent",uiText("可纳入的相邻方向（每行一条）"),true],["excluded_families",uiText("排除的方向（每行一条）"),true]]){
   const wrap=el("label",null,label),input=el("textarea");input.rows=multiple?3:2;input.value=multiple?(scope[key]||[]).join("\n"):(scope[key]||"");
   input.oninput=()=>updateStructured(data=>{const entry=(data.scope_contracts||[]).find(s=>s.rq_id===question.rq_id);if(entry)entry[key]=multiple?input.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean):input.value},null);
   wrap.append(input);group.append(wrap);
  }
  if((scope.central_rules||[]).length||(scope.central_terms||[]).length)group.append(el("p","note",uiText("已有的高级规则和术语会保留，可在高级配置中查看。")));
  const remove=el("button",null,uiText("移除此范围约束"));remove.type="button";remove.onclick=()=>updateStructured(data=>{data.scope_contracts=(data.scope_contracts||[]).filter(s=>s.rq_id!==question.rq_id)},renderScopeFields);group.append(remove);root.append(group);
 }
}
$("scheduleMode").onchange=()=>{
 const repeat=$("scheduleMode").value==="repeat";$("intervalLabel").hidden=!repeat;
 $("interval").value=repeat?($("interval").value||"60"):"";
 $("interval").dispatchEvent(new Event("input"));
};
function compose(){
 let base={};
 base=JSON.parse($("config").value||"{}");
 base.name=$("name").value.trim();
 base.intent=$("intent").value.trim();
 base.background=$("background").value.trim();
 base.mode=$("mode").value;
 base.categories=splitList($("categories").value);
 base.seeds=splitList($("seeds").value);
 base.lookback_days=Number($("lookback").value)||7;
 const interval=$("interval").value.trim();
 base.interval_minutes=$("scheduleMode").value==="repeat"?Number(interval):null;
 base.max_cost=$("maxCost").value.trim()||"0.50";
 return base;
}
function updateSave(){
 const value=compose();
 const needsDraft=!value.questions?.length;
 $("save").disabled=!value.name||!value.intent;
 $("save").textContent=needsDraft?uiText("生成草案并检查配置"):uiText("检查配置");
}
function showConfig(){
 try{
 const value=compose(), lines=[];
 lines.push(uiText("名称 · ")+(value.name||uiText("（未填）")));
 lines.push(uiText("分类 · ")+((value.categories&&value.categories.length)?value.categories.join(uiText("、")):uiText("全部 arXiv")));
 for(const q of value.questions||[]){
  lines.push(q.rq_id+" · "+q.text);
  lines.push(uiText("  决定性条件 · ")+((q.requirements||[]).join(uiText("、"))||uiText("无")));
  lines.push(uiText("  优先项 · ")+((q.priority||[]).join(uiText("、"))||uiText("无")));
 }
 for(const s of value.scope_contracts||[]){
  lines.push(s.rq_id+uiText(" · 中心概念 · ")+(s.central_concept||uiText("未填")));
  lines.push(uiText("  相邻家族 · ")+((s.allowed_adjacent||[]).join(uiText("、"))||uiText("无"))+
             uiText(" · 排除家族 · ")+((s.excluded_families||[]).join(uiText("、"))||uiText("无")));
 }
 for(const query of value.queries||[]){
  const groups=Array.isArray(query)?[query]:(query.term_groups||[]);
  const rq=Array.isArray(query)?uiText("旧查询"):(query.rq_ids||[]).join(uiText("、"));
  lines.push(rq+" · "+groups.map(g=>"("+g.join(" OR ")+")").join(" AND "));
 }
 for(const item of confirmations)lines.push(uiText("待确认 · ")+item);
 if(draftMeta)lines.push(draftMeta);
 $("reviewConfig").textContent=lines.join("\n");
 $("questionEditNotice").textContent=intentWarnings(value).join(" ");
 }catch{$("reviewConfig").textContent="";}
 updateSave();
}
function config(value){$("config").value=JSON.stringify(value,null,2);fill(value);showConfig();}
for(const id of ["name","intent","background","categories","seeds","lookback","interval","maxCost","mode"]){
 $(id).oninput=()=>{try{$("config").value=JSON.stringify(compose(),null,2);showConfig()}catch{$("message").textContent=uiText("请先修正高级 JSON")}};
}
$("config").oninput=()=>{try{const value=JSON.parse($("config").value);if(!value||typeof value!=="object"||Array.isArray(value))throw Error(uiText("请输入配置对象"));fill(value);confirmations=value.pending_confirmations||[];showConfig();$("message").textContent=""}catch(e){$("save").disabled=true;$("message").textContent=e.message}};
async function api(path, method="GET", data){
 const response=await fetch(path,{method,...(data===undefined?{}:{headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})});
 if(response.status===204)return null;
 if(response.status===401&&!loggingOut&&!path.startsWith("/api/account/")){location.reload();throw Error(uiText("会话已过期"))}
 const value=await response.json();
 if(!response.ok) throw Error(typeof value.detail==="string"?value.detail:JSON.stringify(value.detail));
 return value;
}
function handle(fn){return async event=>{
 const button=event?.currentTarget instanceof HTMLButtonElement?event.currentTarget:null;
 if(button?.getAttribute("aria-busy")==="true")return;
 button?.setAttribute("aria-busy","true");
 try{$("message").textContent="";await fn()}catch(error){$("message").textContent=error.message}
 finally{button?.removeAttribute("aria-busy")}
};}
function option(value,label){return new Option(label,value);}
function selectRun(value){$("runEmpty").hidden=!!value;$("stop").hidden=true;progress.status="";if(value!==run)progress.step=0;run=value||null;after=0;$("report").replaceChildren();$("unfinishedPapers").replaceChildren();$("viewBrief").textContent=uiText("查看简报");$("viewBrief").hidden=true;$("events").textContent="";$("brief").hidden=true;$("status").textContent="";}
async function loadTopics(selected){
 topics=await api("/api/topics");
 $("topic").replaceChildren(option("",uiText("新课题")),...topics.map(t=>option(t.topic_id,t.config.name)));
 $("topic").value=selected||"";
 await changeTopic(); drawCards();
}
let noteTimer, noteView = 0;
function notesPath(){return "/api/topics/"+topic.topic_id+"/documents";}
async function resetNotes(selected){
 clearTimeout(noteTimer); ++noteView;
 $("notesSection").hidden=!(topic && screenName==="collection" && libraryTab==="notes");
 $("notePanel").hidden=true; $("noteList").replaceChildren(option("",uiText("选择资料"))); $("noteSource").textContent=""; $("noteResult").replaceChildren();
 if(!topic)return;
 $("noteBudget").value=topic.config.max_cost;
 const path=notesPath(), rows=await api(path);
 if(!topic||notesPath()!==path)return;
 for(const row of rows)$("noteList").append(option(row.id,(materialKinds[row.kind]||uiText("研究笔记"))+" · "+row.filename+" · "+row.created));
 docCards(rows.map(row=>({id:row.id,title:row.filename,status:[({include:uiText("推荐阅读"),review:uiText("待复核"),skip:uiText("未推荐")}[row.decision]),materialKinds[row.kind]||uiText("研究笔记"),row.queued?uiText("排队中"):statusLabel(row.status)||(row.kind==="reading"?uiText("待匹配全文"):uiText("已保存"))].filter(Boolean).join(" · "),summary:row.summary})));
 $("noteList").value=selected||new URLSearchParams(location.search).get("document")||"";
 if(rows.some(row=>row.queued||row.status==="running")&&!$("noteList").value&&screenName==="collection"&&libraryTab==="notes")
  noteTimer=setTimeout(handle(()=>{if(!$("importDialog").open)return resetNotes()}),2500);
 if($("noteList").value)await viewNote();else $("docCards").hidden=false;
}
const materialKinds={html:uiText("网页快照"), pdf:uiText("论文全文"), reading:uiText("阅读清单条目")};
$("noteList").onchange=handle(viewNote);
$("closeNote").onclick=async()=>{await detailLink("document",null);
 await resetNotes(); $("docCards").querySelector("button")?.focus();
};
async function actionDialog(title,message,withNote=false,acceptLabel=null){
 const dialog=$("actionDialog");
 $("actionTitle").textContent=title;
 $("actionText").textContent=message;
 $("actionInputLabel").hidden=!withNote;
 $("actionInput").value="";
 $("actionSubmit").textContent=acceptLabel||(withNote?uiText("保存备注"):uiText("确认删除"));
 $("actionSubmit").className=(withNote||acceptLabel)?"primary":"danger";
 dialog.returnValue="";
 const closed=new Promise(resolve=>dialog.addEventListener("close",resolve,{once:true}));
 dialog.showModal();
 if(withNote)$("actionInput").focus();
 await closed;
 if(dialog.returnValue!=="accept")return null;
 return withNote?$("actionInput").value.trim():true;
}
$("deleteDocument").onclick=handle(async()=>{
 const id=$("noteList").value;
 if(!id||!topic)return;
 const path=notesPath();
 if(!await actionDialog(uiText("删除资料？"),uiText("这份资料及其分析结果将被永久删除。")))return;
 if(!topic||notesPath()!==path||$("noteList").value!==id)return;
 await api(path+"/"+id,"DELETE",{});
 if(topic&&notesPath()===path&&$("noteList").value===id){
  clearTimeout(noteTimer);++noteView;
  await detailLink("document",null);await resetNotes();
  $("message").textContent=uiText("资料已删除");
 }
});
async function viewNote(){
 clearTimeout(noteTimer); const token=++noteView, id=$("noteList").value;
 $("docCards").hidden=!!id; $("notePanel").hidden=!id||!topic;
 if($("notePanel").hidden)return;
 const path=notesPath()+"/"+id, doc=await api(path);
 if(token!==noteView)return;
 const lines=doc.analyses.find(a=>a.result?.source_lines)?.result.source_lines || doc.content.replace(/\r\n?/g,"\n").split("\n"), source=$("noteSource"), output=$("noteResult");
 $("sourceDetails").open=false; source.textContent=lines.map((line,i)=>(i+1)+"  "+line).join("\n"); output.replaceChildren();
 function button(label,fn){const b=el("button",null,label); b.onclick=handle(fn);output.append(b);}
 button(uiText("针对这份资料提问"),()=>askAboutDocument(doc));
 if(doc.kind==="html"||doc.kind==="pdf"){
  const original=el("a",null,uiText("下载原件"));original.href=path+"/original";output.append(original);
  if(doc.arxiv)output.append(" · ",arxivLink(doc.arxiv,null,uiText("查看关联论文")));
 }
 const cited=Number(new URLSearchParams(location.search).get("line"));
 if(cited>0&&cited<=lines.length){$("sourceDetails").open=true;source.replaceChildren(lines.slice(0,cited-1).join("\n")+"\n",el("mark",null,lines[cited-1]),"\n"+lines.slice(cited).join("\n"))}
 if(doc.kind==="reading")output.append(el("pre",null,doc.content));
 const active=doc.analyses.find(a=>a.status==="running");
 if(active){
  button(uiText("停止分析"),async()=>{await api("/api/runs/"+active.run+"/cancel","POST",{});await viewNote();});
  noteTimer=setTimeout(handle(viewNote),1500);
 }else{
  if(!doc.analyses.length)output.append(el("p",null,uiText("已保存，等待手动启动分析")));
  button(doc.analyses.length?uiText("重新分析"):uiText("开始分析"),async()=>{
   const res=await api(path+"/analyses","POST",{budget:$("noteBudget").value});
   if(res.busy)throw Error(uiText("其他任务正在运行，请稍后再分析"));
   await viewNote();
  });
 }
 for(const a of doc.analyses){
  output.append(el("p",null,(materialKinds[doc.kind]||uiText("笔记"))+uiText("分析 · ")+a.started+" · "+a.status+(a.error?" · "+a.error:"")));
  if(!a.result)continue;
  if(a.result.review)output.append(el("p",null,uiText("研究判断 · ")+({include:uiText("推荐阅读"),review:uiText("待复核"),skip:uiText("未推荐")}[a.result.review.decision])));
  if(a.result.review_error)output.append(el("p",null,uiText("核查未完成 · ")+a.result.review_error));
  if(a.result.scope)output.append(el("p","note",a.result.scope));
  function citation(p){
   const label=p.start===p.end?String(p.start):p.start+"–"+p.end;
   const ref=el("button","line-ref",uiText("〔")+(p.page?uiText("第 ")+p.page+uiText(" 页 · "):"")+label+uiText("〕"));
   ref.title=uiText("查看原文第 ")+label+uiText(" 行"); ref.setAttribute("aria-label",ref.title);
   ref.onclick=()=>{
    evidencePanel.show(ref.title,p.quote||lines.slice(p.start-1,p.end).join("\n"))
   };
   return ref;
  }
  output.append(el("h3",null,uiText("摘要")));
  const paragraph=el("p");
  for(const p of a.result.summary) paragraph.append(p.text,citation(p)," ");
  output.append(paragraph);
  for(const conflict of a.result.conflicts||[]){
   output.append(el("h3",null,uiText("说法有分歧 · ")+conflict.subject));
   const wrap=el("div","table-wrap"), table=el("table"), header=table.insertRow();
   for(const title of [uiText("来源"),uiText("说法"),uiText("原文")])header.append(el("th",null,title));
   for(const p of conflict.statements){
    const row=table.insertRow();
    row.insertCell().textContent=p.source;row.insertCell().textContent=p.text;
    row.insertCell().append(citation(p));
   }
   wrap.append(table);output.append(wrap);
  }
  if(a.result.observations.length){
   output.append(el("h3",null,uiText("需留意")));
   for(const p of a.result.observations){
    const item=el("p",null,p.text); item.append(citation(p));output.append(item);
   }
  }
  if(a.result.questions.length){
   const more=el("details");more.append(el("summary",null,uiText("可选追问（")+a.result.questions.length+uiText("）")));
   for(const p of a.result.questions){
    const item=el("p",null,p.text);item.append(citation(p));more.append(item);
   }
   output.append(more);
  }
 }
}
async function changeTopic(){
 clearTimeout(meetingTimer);meetingToken++;$("meetingForm").reset();$("meetingList").replaceChildren();$("meetingStatus").textContent="";
 $("qaForm").reset();$("qaAnswers").replaceChildren();$("qaStatus").textContent="";
 qaScope=null;$("qaScope").hidden=true;
 draftSuggestions={};draftAnswers={};$("draftBudget").value="0.10";
 topic=topics.find(t=>t.topic_id===$("topic").value)||null;
 $("rq").replaceChildren(option("",uiText("全部")),...(topic?.config.questions||[]).map(q=>option(q.rq_id,q.text)));
 confirmations=topic?.config.pending_confirmations||[];draftMeta="";
 config(topic?.config||blank);
 await resetNotes();
 $("suggestions").replaceChildren();
 const ready=!!topic?.config.fixture_versions?.length;
 $("fixture").disabled=!ready;
 $("fixture").title=ready?"":uiText("固定候选运行需要 fixture_versions（评估模式）");
 selectRun(null); $("papers").replaceChildren(); $("report").replaceChildren(); await loadRuns();
 await loadDeferred(); await loadEstimate(); await loadHistory();
}
async function loadRuns(){
 const values=topic?await api("/api/topics/"+topic.topic_id+"/runs"):[];
 $("runs").replaceChildren(option("",uiText("选择运行")),...values.map(r=>option(r.id,r.started+" · "+r.mode+" · "+r.status)));
 if(run) $("runs").value=run;
}
function eventLine(event){
 const d=event.data||{}, s=event.stage, cut=v=>String(v??"").slice(0,140);
 const stages={run_started:uiText("运行开始"),snapshot:uiText("冻结历史快照"),topic_draft:uiText("草案生成"),startup_reconcile:uiText("重启对账"),screen_candidate:uiText("初筛候选"),
  discovery:uiText("论文发现"),discovery_totals:uiText("发现汇总"),expand:uiText("查询扩展"),get_fulltext:uiText("获取全文"),
  parse_pdf:uiText("PDF 解析"),search_fulltext:uiText("全文检索"),card_retrieval:uiText("卡片检索"),repair:uiText("修复补查"),verify:uiText("事实核查"),
  reading_card:uiText("阅读卡片"),matrix:uiText("横向比较"),verify_matrix:uiText("横向比较核查"),matrix_status:uiText("横向比较结果"),
  matrix_unavailable:uiText("横向比较不可用"),matrix_dropped:uiText("横向比较丢弃"),matrix_verdict_alignment:uiText("横向比较裁决对齐"),
  matrix_simplify_retry:uiText("横向比较简化重试"),
  backlog:uiText("候选队列"),run_terminated:uiText("本轮终止"),cycle:uiText("调查周期"),
  plan:uiText("调查规划"),plan_unavailable:uiText("规划不可用"),plan_query_rejected:uiText("规划查询拒绝"),
  plan_query_downweighted:uiText("规划查询降权"),deep_ranking:uiText("深读排序"),deep_read:uiText("深读调查"),
  plan_probe:uiText("缺口核查"),gap_status:uiText("缺口状态"),query_yield:uiText("查询收益"),wave:uiText("调查波次"),
  state:uiText("研究状态"),state_unavailable:uiText("状态摘要不可用"),state_rejected:uiText("状态校验丢弃"),
  correction:uiText("认识修正"),corrections_dropped:uiText("修正记录失败"),task:uiText("跨轮任务"),
  tasks_dropped:uiText("任务更新失败"),checkpoint_hit:uiText("检查点命中"),supersede_rejected:uiText("旧事实声明丢弃"),
  plan_task_rejected:uiText("规划任务丢弃"),
  analyze:uiText("事实分析"),triage:uiText("摘要初筛"),compare:uiText("历史比较"),verify_comparison:uiText("比较核查"),
  comparison_status:uiText("比较结果"),comparison_draft:uiText("比较草案"),comparison_verdicts:uiText("比较裁决"),
  comparison_suggestion_dropped:uiText("建议丢弃"),comparison_suggestion_reverify:uiText("建议重核"),
  comparison_simplify_retry:uiText("比较简化重试"),comparison_verdict_misalignment:uiText("比较裁决对齐"),
  verification_retry:uiText("核查重试"),verification_downgrade:uiText("裁决降级"),schema_rejected:uiText("格式拒绝"),
  schema_retry:uiText("格式重试"),transport_retry:uiText("传输重试"),run_limited:uiText("额度限制"),run_error:uiText("运行错误"),
  cancel_requested:uiText("已请求停止"),stopped:uiText("已停止"),facts_reused:uiText("事实复用"),seeds_deferred:uiText("种子延期"),
  seed_source_unavailable:uiText("种子来源不可用"),no_candidates:uiText("无候选"),fixture_input:uiText("固定候选")};
 const bits=[];
 if(d.status)bits.push(d.status);
 if(d.model)bits.push(uiText("模型 ")+d.model);
 if(d.mode)bits.push(uiText("模式 ")+d.mode);
 if(d.version)bits.push(d.version);
 if(d.origin)bits.push(d.origin==="expanded"?uiText("扩展查询"):uiText("固定查询"));
 if(d.coverage)bits.push(d.coverage==="complete"?uiText("窗口完整"):uiText("窗口部分"));
 if(d.query)bits.push(cut(d.query));
 if(d.rationale)bits.push(uiText("原因 ")+cut(d.rationale));
 if(Array.isArray(d.versions))bits.push(d.versions.length+uiText(" 篇"));
 if(Array.isArray(d.evidence))bits.push(d.evidence.length+uiText(" 条证据"));
 if(d.members!=null)bits.push(uiText("快照 ")+d.members+uiText(" 条"));
 if(d.side)bits.push(d.side==="history"?uiText("历史侧"):uiText("当前侧"));
 if(d.round!=null)bits.push(uiText("第 {0} 轮").replace("{0}", String(d.round)));
 if(d.kept!=null)bits.push(uiText("保留差异 ")+d.kept);
 if(Array.isArray(d.deltas))bits.push(uiText("差异 ")+d.deltas.length);
 else if(d.deltas&&typeof d.deltas==="object")bits.push(uiText("差异裁决 ")+Object.keys(d.deltas).length);
 if(Array.isArray(d.suggestions))bits.push(uiText("建议 ")+d.suggestions.length);
 else if(typeof d.suggestions==="number")bits.push(uiText("建议 ")+d.suggestions);
 else if(d.suggestions&&typeof d.suggestions==="object")bits.push(uiText("建议裁决 ")+Object.keys(d.suggestions).length);
 if(d.reason)bits.push(cut(d.reason));
 if(d.fields)bits.push(uiText("字段 ")+cut(d.fields));
 if(d.elapsed_ms!=null)bits.push(d.elapsed_ms+" ms");
 if(d.cost)bits.push("$"+d.cost);
 const known=stages[s];
 const text=(known||s)+" · "+bits.filter(Boolean).join(" · ");
 return event.time+" · "+text+(known?"":" · "+cut(JSON.stringify(d)));
}
async function refresh(){
 if(!run||refreshing)return;
 refreshing=true;const id=run;
 try{
 const [state,events]=await Promise.all([api("/api/runs/"+id),api("/api/runs/"+id+"/events?after="+after)]);
 if(run!==id)return;
 updateStage([...events.map(e=>e.stage),state.phase],state.status);
 Object.assign(progress,{status:state.status,phase:state.phase_label||state.phase,counts:state.counts});
 $("status").textContent=["$"+state.cost,...(state.accounting?[uiText("已确认 $")+state.accounting.actual,uiText("估算 $")+state.accounting.estimated]:[]),uiText("请求 ")+state.requests,...state.counts.map(c=>c.status+" "+c.count)].filter(Boolean).join(" · ");
 for(const event of events){after=event.id;$("events").textContent+=eventLine(event)+"\n";}
 $("stop").hidden=state.status!=="running";
 const briefable=["completed","partial","error","cancelled","interrupted"].includes(state.status);
 const unfinished=$("unfinishedPapers");unfinished.replaceChildren();
 if(briefable && state.unfinished?.length){
  unfinished.append(el("h3",null,uiText("尚未完成的论文")),el("p","note",uiText("这些论文尚无研究结论；可以重新调查。")));
  for(const item of state.unfinished){
   const row=el("div","finding");row.append(arxivLink(item.version,null,item.title||item.version),el("span","note"," · "+(item.status==="error"?uiText("调查失败"):uiText("延期"))));
   const retry=el("button",null,uiText("重新调查"));retry.onclick=handle(async()=>{const value=await api(selected()+"/retry","POST",{version_id:item.version});selectRun(value.run_id);await loadRuns();$("runs").value=value.run_id;await refresh();});
   row.append(retry);unfinished.append(row);
  }
 }
 $("viewBrief").hidden=!briefable;$("brief").hidden=!briefable;$("brief").href="/api/runs/"+id+"/brief";
 if(briefable && lastTerminal!==id+"|"+state.status){
  lastTerminal=id+"|"+state.status;
  loadDeferred().catch(()=>{});loadEstimate().catch(()=>{});loadHistory().catch(()=>{});
 }
 }finally{refreshing=false;}
}
function selected(){if(!topic)throw Error(uiText("请先保存课题"));return "/api/topics/"+topic.topic_id;}
function renderSuggestions(draft){
 const root=$("suggestions");root.replaceChildren();
 const add=(key,label,apply)=>{
  const row=document.createElement("div");
  const text=document.createElement("span");text.textContent=label+" ";
  const button=document.createElement("button");button.type="button";button.textContent=uiText("采用");
  button.onclick=handle(async()=>{apply();row.remove();delete draftSuggestions[key];rememberDraft();});
  row.append(text,button);root.append(row);
 };
 if(draft.name)add("name",uiText("名称建议 · ")+draft.name,()=>{$("name").value=draft.name;showConfig();});
 if(draft.suggested_categories&&draft.suggested_categories.length)
  add("suggested_categories",uiText("分类建议 · ")+draft.suggested_categories.join(uiText("、")),()=>{$("categories").value=draft.suggested_categories.join(", ");showConfig();});
 if(draft.suggested_lookback_days)
  add("suggested_lookback_days",uiText("回看建议 · ")+draft.suggested_lookback_days+uiText(" 天"),()=>{$("lookback").value=draft.suggested_lookback_days;showConfig();});
 if(!root.childNodes.length){const note=document.createElement("div");note.textContent=uiText("无额外建议");root.append(note);}
}
$("topic").onchange=handle(changeTopic);
$("example").onclick=handle(async()=>{await openTopic("","editor");confirmations=[];draftMeta="";draftSuggestions={};draftAnswers={};$("suggestions").replaceChildren();config(example);rememberDraft();});
$("broaden").onclick=handle(async()=>{$("categories").value="";showConfig();rememberDraft();});
async function generateDraft(){
 const data=await api("/api/topics/draft","POST",{intent:$("intent").value,background:$("background").value,budget:$("draftBudget").value});
 const draft=data.draft, current=compose();
 confirmations=draft.pending_confirmations||[];
 draftMeta=uiText("草案花费 · $")+data.cost+uiText(" · 请求 ")+data.requests+uiText(" 次");
 if(data.warnings&&data.warnings.length)draftMeta+=uiText(" · 契约警告 ")+data.warnings.length+uiText(" 条");
 config({...current,mode:draft.mode,questions:draft.questions,queries:draft.queries,
  scope_contracts:draft.scope_contracts||current.scope_contracts,
  exclusions:draft.exclusions,pending_confirmations:confirmations});
 draftSuggestions={name:draft.name,suggested_categories:draft.suggested_categories,suggested_lookback_days:draft.suggested_lookback_days};
 draftAnswers={};renderSuggestions(draftSuggestions);rememberDraft();
}
$("draft").onclick=handle(generateDraft);
$("save").onclick=handle(async()=>{
 let data=compose();
 if($("scheduleMode").value==="repeat"&&(!Number.isInteger(data.interval_minutes)||data.interval_minutes<30||data.interval_minutes>43200))throw Error(uiText("监测间隔应为 30 至 43200 的整数分钟"));
 if(!data.name)throw Error(uiText("请填写课题名称"));
 if(!data.questions||!data.questions.length)
 { $("save").disabled=true;try{await generateDraft();data=compose()}finally{updateSave()} }
 if(!data.queries?.length)throw Error(uiText("请至少添加一条检索查询。"));
 for(const query of data.queries){
  const legacy=Array.isArray(query),groups=legacy?[query]:query.term_groups;
  if(!legacy&&(!Array.isArray(query.rq_ids)||!query.rq_ids.length))throw Error(uiText("每条查询至少关联一个研究问题。"));
  if(!Array.isArray(groups)||!groups.length||groups.length>(legacy?1:3)||groups.some(g=>!Array.isArray(g)||!g.length||g.length>(legacy?6:4)||g.some(term=>!/^[a-zA-Z0-9][a-zA-Z0-9 -]{0,79}$/.test(term))))
   throw Error(uiText("请检查检索词：每条查询最多三组，每组最多四个英文词组；只能使用字母、数字、空格和连字符。"));
 }
 for(const scope of data.scope_contracts||[])if(!scope.central_concept?.trim())throw Error(uiText("请填写范围的核心概念，或移除该范围约束。"));
 reviewAndStart(data);
});
async function persistTopic(data,startLive){
 const saved=topic?await api(selected(),"PUT",{expected_revision:topic.revision_id,patch:data}):await api("/api/topics","POST",data);
 if(!topic)forgetDraft();
 if(saved.warning)$("message").textContent=saved.warning;
 if(saved.contract_warnings&&saved.contract_warnings.length)
  $("message").textContent=(saved.warning?saved.warning+uiText("；"):"")+
   uiText("契约警告：")+saved.contract_warnings.map(item=>item.message).join(uiText("；"));
 await loadTopics(saved.topic_id);
 if(!startLive){await openTopic(saved.topic_id,"overview");return}
 navigate("monitor");
 const started=await api(selected()+"/runs","POST",{mode:"live"});
 selectRun(started.run_id);await loadRuns();await refresh();
}
for(const mode of ["live","fixture"]){$(mode).onclick=handle(async()=>{
 const value=await api(selected()+"/runs","POST",{mode});selectRun(value.run_id);await loadRuns();await refresh();
});}
$("stop").onclick=handle(async()=>{if(run)await api("/api/runs/"+run+"/cancel","POST",{});await refresh();});
$("runs").onchange=handle(async()=>{selectRun($("runs").value);await refresh();});
$("library").onclick=handle(()=>loadLibrary(true));
$("more").onclick=handle(()=>loadLibrary(false));
for(const id of ["sort","decision","priority","rq","excluded"]){$(id).onchange=handle(()=>loadLibrary(true));}
let searchTimer;
$("search").addEventListener("input",()=>{clearTimeout(searchTimer);searchTimer=setTimeout(handle(()=>loadLibrary(true)),300)});
$("search").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();clearTimeout(searchTimer);handle(()=>loadLibrary(true))()}});
$("viewBrief").onclick=handle(async()=>{if(!run)return;if($("report").childElementCount){$("report").replaceChildren();$("viewBrief").textContent=uiText("查看简报");return}await openReading(run);});
async function deleteTopic(t){
 if(!await actionDialog(uiText("删除课题？"),uiText("删除课题「")+t.config.name+uiText("」及其论文、笔记、运行记录和配置版本？此操作不可撤销。")))return;
 await api("/api/topics/"+t.topic_id,"DELETE",{});await loadTopics();navigate("home");
}
let libOffset = 0, libTotal = 0, notifiedRun = null, lastTerminal = null;
function splitRow(line){
 const cells=[];let cur="",esc=false;
 const s=line.trim().replace(/^\|/,"").replace(/\|$/,"");
 for(const ch of s){
  if(esc){cur+=ch;esc=false;continue;}
  if(ch==="\\"){cur+=ch;esc=true;continue;}
  if(ch==="|"){cells.push(cur.trim());cur="";continue;}
  cur+=ch;
 }
 cells.push(cur.trim());return cells;
}
const TABLE_SEP=/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;
function el(tag, cls, text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
function arxivLink(version, pageIndex, label){
 const a=document.createElement("a");
 a.href=(pageIndex===null||pageIndex===undefined)?"https://arxiv.org/abs/"+version:"https://arxiv.org/pdf/"+version+"#page="+(pageIndex+1);
 a.target="_blank";a.rel="noopener";a.textContent=label;return a;
}
function decisionBadge(decision){
 const label={include:uiText("推荐阅读"),review:uiText("待复核"),skip:uiText("未推荐")}[decision]||decision||"—";
 return el("span","badge "+({include:"b-include",review:"b-review",skip:"b-skip"}[decision]||""),label);
}
function verdictClass(v){
 if([uiText("满足"),uiText("支持"),uiText("明确未命中"),uiText("推荐阅读"),uiText("高价值")].includes(v))return "v-ok";
 if([uiText("未满足"),uiText("相反"),uiText("命中排除"),uiText("未推荐"),uiText("失败"),uiText("已停止")].includes(v))return "v-bad";
 if([uiText("证据不足"),uiText("待确认"),uiText("待复核"),uiText("延期"),uiText("中断"),uiText("部分完成")].includes(v))return "v-warn";
 return "";
}
function readingStatusLabel(status){
 return {verified:uiText("原文支持"),unsupported:uiText("未核实（未获支持）"),uncited:uiText("未核实（未引用）"),abstract_only:uiText("摘要级未核实")}[status]||status||"—";
}
function renderReadingCard(reading, version){
 const labels={method:uiText("方法"),contribution:uiText("贡献"),baseline:uiText("基线"),metric:uiText("指标"),limitation:uiText("局限")};
 const card=el("div","reading");
 card.append(el("div","reading-head",uiText("阅读卡片 · ")+(reading.level==="fulltext"?uiText("全文"):uiText("摘要级"))+
  " · "+(reading.verified?uiText("原文支持"):uiText("未全部核实"))));
 for(const key of Object.keys(labels)){
  const field=(reading.fields||{})[key]||{};
  if(!field.text){card.append(el("div","reading-field missing",labels[key]+uiText(" · 未提供")));continue;}
  const row=el("div","reading-field");
  row.append(el("span","reading-label",labels[key]+" · "));
  row.append(el("span",null,field.text));
  row.append(el("span",field.status==="verified"?"v-ok":"v-warn"," · "+readingStatusLabel(field.status)));
  if(field.status==="verified")for(const e of field.evidence||[]){
   row.append(document.createTextNode(" "));
   row.append(arxivLink(version,e.page_index,
    (e.page_index===null||e.page_index===undefined)?uiText("摘要"):uiText("第 ")+(e.page_index+1)+uiText(" 页")));
  }
  card.append(row);
 }
 return card;
}
function renderLibraryItem(item, reviews){
 const paper=item.paper||{}, article=el("article","paper-detail");
 const head=el("header","paper-detail-head"), title=el("h2");
 title.append(arxivLink(paper.version,null,paper.title||paper.version));
 head.append(decisionBadge(item.decision),title,el("p","note",paper.version));article.append(head);
 const askPaper=el("button",null,uiText("针对这篇论文提问"));askPaper.onclick=handle(()=>askAboutPaper(paper));article.append(askPaper);
 const reason=(item.relevance||[]).find(m=>m.reason)?.reason||item.reason;
 if(reason)article.append(el("p","paper-reason",reason));
 if(item.reading&&Object.values(item.reading.fields||{}).some(f=>f&&f.text))article.append(renderReadingCard(item.reading,paper.version));
 const cmp=item.comparison||{};
 const factsById=new Map((item.facts||[]).map(f=>[f.id,{...f,version:paper.version}]));
 for(const [id,fact] of Object.entries(item.history||{}))factsById.set(id,fact);
 function sources(ids){
  const available=[...new Set(ids)].map(id=>factsById.get(id)).filter(Boolean);
  if(!available.length)return null;
  const detail=el("details","comparison-sources");detail.append(el("summary",null,uiText("查看依据论文与原文")));
  for(const fact of available){
   const block=el("div","source-fact");block.append(arxivLink(fact.version,null,fact.version),el("p",null,fact.statement));
   for(const e of fact.evidence||[]){
    const label=(e.page_index===null||e.page_index===undefined)?uiText("摘要"):uiText("第 ")+(e.page_index+1)+uiText(" 页");
    const quote=el("details");quote.append(el("summary",null,label),el("blockquote",null,e.quote||""),arxivLink(fact.version,e.page_index,uiText("打开来源")+" ↗"));block.append(quote);
   }
   detail.append(block);
  }
  return detail;
 }
 if((cmp.deltas||[]).length||(cmp.suggestions||[]).length){
  const section=el("details","fold paper-section");section.append(el("summary",null,uiText("跨论文比较与建议（需核对）")));
  section.append(el("p","note",uiText("跨论文比较由模型根据选取的片段生成，可能遗漏上下文；用于研究判断前请核对两侧原文。")));
  for(const d of cmp.deltas||[]){section.append(el("p",null,d.rationale));const refs=sources([...(d.current_ids||[]),...(d.baseline_ids||[])]);if(refs)section.append(refs);}
  for(const s of cmp.suggestions||[]){
   section.append(el("p",null,s.text));
   if((s.conditions||[]).length) section.append(el("p","note",uiText("适用条件：")+s.conditions.join(uiText("；"))));
   if((s.unknowns||[]).length) section.append(el("p","note",uiText("仍需确认：")+s.unknowns.join(uiText("；"))));
   const refs=sources([...(s.claim_ids||[]),...(s.delta_indices||[]).flatMap(index=>{const d=(cmp.deltas||[]).find(d=>d.index===index);return d?[...(d.current_ids||[]),...(d.baseline_ids||[])]:[]})]);if(refs)section.append(refs);
  }
  article.append(section);
 }
 if((item.unresolved_gaps||[]).length){
  const section=el("section","paper-section");section.append(el("h3",null,uiText("仍需确认")));
  const list=el("ul");for(const gap of item.unresolved_gaps)list.append(el("li",null,gap));section.append(list);article.append(section);
 }
 if((item.facts||[]).length){
  const section=el("section","paper-section");section.append(el("h3",null,uiText("原文依据")),el("p","note",uiText("这些是模型认为原文支持的陈述；请结合原文判断。")));
  for(const fact of item.facts){
   const detail=el("details","evidence-entry"), summary=el("summary",null,fact.statement);detail.append(summary);
   for(const e of fact.evidence||[]){
    const label=(e.page_index===null||e.page_index===undefined)?uiText("摘要"):uiText("第 ")+(e.page_index+1)+uiText(" 页");
    const quote=el("blockquote",null,e.quote||"");detail.append(quote,arxivLink(paper.version,e.page_index,label+" ↗"));
   }
   section.append(detail);
  }
  article.append(section);
 }
 const audit=el("details","fold paper-section"), auditBody=el("div");audit.append(el("summary",null,uiText("查看判断细节")),auditBody);article.append(audit);
 for(const [rq, relation] of Object.entries(item.relatedness||{}))
  if(relation!=="core"&&relation!=="legacy")auditBody.append(el("div","plain",uiText("关联（")+rq+" · "+relation+uiText("）")));
 for(const m of item.relevance||[]) auditBody.append(el("div","plain",uiText("关联判断（")+m.id+" · "+m.verdict+uiText("）· ")+(m.reason||"")));
 const details={}; for(const d of item.rule_details||[]) details[d.id]=d;
 const ruleLabel={satisfied:uiText("满足"),violated:uiText("未满足"),unknown:uiText("证据不足"),not_triggered:uiText("不适用")};
 Object.values(item.questions||{}).forEach((q,i)=>{
  (q.requirements||[]).forEach((req,j)=>{
   const rid="R"+(i+1)+"."+(j+1), d=details[rid]||{}, verdict=ruleLabel[d.verdict]||d.verdict||"—";
   auditBody.append(el("div","plain "+verdictClass(verdict),uiText("决定性条件（")+rid+" · "+verdict+uiText("）· ")+req+(d.reason?" · "+d.reason:"")));
  });
 });
 (item.exclusions||[]).forEach((ex,pos)=>{
  const rid="X"+(pos+1), d=details[rid]||{};
  const label={violated:uiText("命中排除"),not_triggered:uiText("明确未命中"),unknown:uiText("待确认")}[d.verdict]||d.verdict||"—";
  auditBody.append(el("div","plain "+verdictClass(label),uiText("排除规则（")+rid+" · "+label+uiText("）· ")+ex+(d.reason?" · "+d.reason:"")));
 });
 for(const f of Object.values(item.history||{})) auditBody.append(el("div","plain",uiText("历史事实 · ")+f.statement+" · "+f.version));
 const personal=el("section","paper-section");personal.append(el("h3",null,uiText("我的记录")));
 if(item.review_note)personal.append(el("p",null,item.review_note));
 else personal.append(el("p","note",uiText("还没有备注。")));
 const actions=el("div","actions");personal.append(actions);article.append(personal);
 for(const action of ["confirm",item.excluded?"restore":"exclude","note","retry"]){
  const button=el("button",null,{confirm:uiText("确认"),exclude:uiText("排除"),note:uiText("备注"),restore:uiText("恢复"),retry:uiText("重试")}[action]);
  button.onclick=handle(async()=>{
   if(action==="retry"){const current=topic.topic_id;const value=await api(selected()+"/retry","POST",{version_id:paper.version});await openTopic(current,"monitor");selectRun(value.run_id);await loadRuns();$("runs").value=value.run_id;await refresh();}
   else{const note=action==="note"?await actionDialog(uiText("论文备注"),paper.title||paper.version,true):null;if(action==="note"&&!note)return;
    await api(selected()+"/reviews","POST",{revision_id:topic.revision_id,version_id:paper.version,action,note});
    $("message").textContent=uiText("已保存人工复核");await loadLibrary(true);}
  });
  actions.append(button);
 }
 return article;
}
async function loadLibrary(reset){
 const root=selected();
 if(reset){libOffset=0;$("papers").replaceChildren();}
 const query=new URLSearchParams({rq_id:$("rq").value,decision:$("decision").value,
  priority:$("priority").value,include_excluded:$("excluded").checked,
  q:$("search").value.trim(),sort:$("sort").value,offset:libOffset,limit:20});
 for(const key of ["rq_id","decision","priority","q","sort"])if(!query.get(key))query.delete(key);
 const data=await api(root+"/library?"+query);
 const pageCount=data.items.length;
 const version=new URLSearchParams(location.search).get("paper");
 if(version&&!data.items.some(item=>item.paper.version===version)){
  const detail=await api(root+"/library?include_excluded=true&version_id="+encodeURIComponent(version));
  data.items.push(...detail.items);
 }
 if(!topic||root!==selected())return;
 $("paperTotal").textContent=String(data.total);
 libTotal=data.total;libOffset+=pageCount;
 paperItems=reset?data.items:[...paperItems,...data.items];paperReviews=data.reviews;
 paperCards(paperItems.map(item=>({id:item.paper.version,title:item.paper.title,status:decisionBadge(item.decision).textContent,summary:item.reason})));
 showPaper();
 $("more").hidden=libOffset>=libTotal;
}
async function loadDeferred(){
 const panel=$("deferredPanel");panel.replaceChildren();
 if(!topic)return;
 const data=await api("/api/topics/"+topic.topic_id+"/deferred");
 panel.append(el("h3",null,uiText("延期队列 · ")+data.total+uiText(" 篇")));
 const rerun=el("button",null,uiText("再跑一轮"));
 rerun.onclick=handle(async()=>{const v=await api(selected()+"/runs","POST",{mode:"live"});selectRun(v.run_id);await loadRuns();await refresh();});
 panel.append(rerun);
 if(!data.items.length){panel.append(el("div","note",uiText("无延期条目")));return;}
 const list=el("ul");
 for(const item of data.items){
  const li=el("li");
  li.append(arxivLink(item.version,null,(item.title||item.version)+" "));
  li.append(el("span","note",item.version+" · "+(item.state==="aged"?uiText("多次调查失败，等待手动重试"):item.state==="active"?uiText("正在调查"):uiText("等待调查"))));
  const retry=el("button",null,uiText("重试这篇"));
  retry.onclick=handle(async()=>{const v=await api(selected()+"/retry","POST",{version_id:item.version});selectRun(v.run_id);await loadRuns();await refresh();});
  if(item.state!=="active")li.append(retry);list.append(li);
 }
 panel.append(list);
}
function scheduleLabel(t){
 if(!t.config.interval_minutes)return uiText("单次运行 · 本轮结束后需手动启动下一轮");
 const due=t.next_due?new Date(t.next_due).toLocaleString(document.documentElement.lang):uiText("正在安排");
 if(t.next_due&&new Date(t.next_due).getTime()<=Date.now())return uiText("已到预定时间，等待启动；如持续等待，请检查模型设置或其他进行中的任务。")+" · "+due;
 const minutes=t.config.interval_minutes, interval=minutes%1440===0?(minutes/1440)+uiText(" 天"):minutes%60===0?(minutes/60)+uiText(" 小时"):minutes+uiText(" 分钟");
 return uiText("持续监测 · 每 ")+interval+uiText(" · 下次自动运行：")+due;
}
async function loadEstimate(){
 if(!topic){$("estimate").textContent="";$("schedule").textContent="";return;}
 const data=await api("/api/topics/"+topic.topic_id+"/estimate");
 $("estimate").textContent=uiText("预计再跑一轮 ≈ ")+(data.estimate?("$"+data.estimate):"—")+uiText("（上限 $")+data.cap+uiText("）· 延期 ")+data.deferred_count+uiText(" 篇");
 $("schedule").textContent=scheduleLabel(topic);
 $("stopTracking").hidden=!topic.config.interval_minutes;
}
async function stopTracking(current){
 const selectedRun=run;
 await api("/api/topics/"+current.topic_id+"/tracking/stop","POST",{expected_revision:current.revision_id});
 const selectedId=topic?.topic_id||"";
 await loadTopics(selectedId);
 $("message").textContent=uiText("已停止后续自动监测；正在进行的调查会继续。如需中止，请在调查进展中选择“停止本轮”。");
 if(screenName==="overview"&&topic?.topic_id===current.topic_id)await showOverview();
 if(screenName==="monitor"&&topic?.topic_id===current.topic_id){await loadEstimate();if(selectedRun){selectRun(selectedRun);$("runs").value=selectedRun;await refresh()}}
}
$("stopTracking").onclick=handle(()=>stopTracking(topic));
async function showBrief(runId){
 selectRun(runId);if(![...$("runs").options].some(o=>o.value===runId))$("runs").append(option(runId,uiText("历史调查")));$("runs").value=runId;await refresh();
 await openReading(runId);
}
async function openReading(runId){
 const data=await api("/api/runs/"+runId+"/reading");if(run!==runId)return;
 const root=$("report");root.replaceChildren();root.append(el("h2",null,uiText("本轮阅读建议")));
 if(data.status!=="completed")root.append(el("p","note",uiText("本轮未完全结束，未调查的论文不代表不相关。")));
 if(data.counts?.unfinished)root.append(el("p","note",uiText("未完成调查：{0} 篇").replace("{0}",String(data.counts.unfinished))));
 if((data.coverage||[]).some(c=>c.coverage!=="complete"))root.append(el("p","v-warn",uiText("部分检索未完成，不能据此判断是否还有相关论文。")));
 for(const q of data.questions||[])root.append(el("p","reading-question",q.text));
 if(!data.items.length)root.append(el("p","empty",uiText("本轮没有可展示的推荐或待复核论文。")));
 const history=new Map((data.history||[]).map(f=>[f.id,f]));
 for(const item of data.items){
  const paper=item.paper||{}, section=el("article","brief-paper"), heading=el("h3");
  heading.append(arxivLink(paper.version,null,paper.title||paper.version));
  section.append(decisionBadge(item.decision),heading);
  const reason=(item.relevance||[]).find(m=>m.reason)?.reason||item.reason;
  if(reason)section.append(el("p",null,reason));
  const level=(item.reading||{}).level;
  section.append(el("p","note",level==="fulltext"?uiText("已调查全文中的相关片段"):level==="abstract"?uiText("仅依据摘要，尚未调查全文"):uiText("调查深度未记录，请查看完整报告")));
  for(const gap of item.unresolved_gaps||[])section.append(el("p","note",uiText("仍需确认：")+gap));
  const facts=new Map((item.facts||[]).map(f=>[f.id,{...f,version:paper.version}]));
  for(const [id,fact] of history)facts.set(id,fact);
  const showSources=(ids)=>{
   const entries=[...new Set(ids)].map(id=>facts.get(id)).filter(Boolean);if(!entries.length)return null;
   const detail=el("details","comparison-sources");detail.append(el("summary",null,uiText("查看依据论文与原文")));
   for(const fact of entries){const block=el("div","source-fact");block.append(arxivLink(fact.version,null,fact.version),el("p",null,fact.statement));
    for(const e of fact.evidence||[]){const label=e.page_index==null?uiText("摘要"):uiText("第 ")+(e.page_index+1)+uiText(" 页");const passage=el("details");passage.append(el("summary",null,label),el("blockquote",null,e.quote||""),arxivLink(fact.version,e.page_index,uiText("打开来源")+" ↗"));block.append(passage)}detail.append(block)}
   return detail;
  };
  const keyFacts=(item.facts||[]).filter(f=>f.decision_basis);
  const refs=showSources(keyFacts.map(f=>f.id));if(refs)section.append(refs);
  const cmp=item.comparison||{};
  if((cmp.deltas||[]).length||(cmp.suggestions||[]).length){
   const comparison=el("details","fold");comparison.append(el("summary",null,uiText("跨论文比较与建议（需核对）")),el("p","note",uiText("跨论文比较由模型根据选取的片段生成，可能遗漏上下文；用于研究判断前请核对两侧原文。")));
   for(const delta of cmp.deltas||[]){comparison.append(el("p",null,delta.rationale));const refs=showSources([...(delta.current_ids||[]),...(delta.baseline_ids||[])]);if(refs)comparison.append(refs)}
   for(const suggestion of cmp.suggestions||[]){comparison.append(el("p",null,suggestion.text));
    if((suggestion.conditions||[]).length)comparison.append(el("p","note",uiText("适用条件：")+suggestion.conditions.join(uiText("；"))));
    if((suggestion.unknowns||[]).length)comparison.append(el("p","note",uiText("仍需确认：")+suggestion.unknowns.join(uiText("；"))));
    const ids=[...(suggestion.claim_ids||[])];for(const index of suggestion.delta_indices||[]){const d=(cmp.deltas||[]).find(d=>d.index===index);if(d)ids.push(...(d.current_ids||[]),...(d.baseline_ids||[]))}const refs=showSources(ids);if(refs)comparison.append(refs);
   }
   section.append(comparison);
  }
  if(topic&&topic.revision_id===data.revision_id){const link=el("a",null,uiText("在论文库中打开并记录判断")+" ↗");link.href="/topics/"+topic.topic_id+"/library/papers?paper="+encodeURIComponent(paper.version);section.append(link);const ask=el("button",null,uiText("针对这篇论文提问"));ask.onclick=handle(()=>askAboutPaper(paper));section.append(ask)}
  else if(topic){
   if(item.currently_excluded)section.append(el("p","note",uiText("这篇论文曾被排除；新结果仍会隐藏，需在论文库显示已排除条目后恢复。")));
   const retry=el("button",null,uiText("按当前问题重新调查"));retry.onclick=handle(async()=>{
    const current=topic, revision=current.revision_id;
    const message=uiText("将使用当前研究问题和设置重新调查这篇论文，单次模型费用上限为 $")+current.config.max_cost+uiText("。旧判断不会自动成为新证据。");
    if(!await actionDialog(uiText("重新调查这篇论文？"),message,false,uiText("开始调查")))return;
    if(topic?.topic_id!==current.topic_id||topic?.revision_id!==revision)throw Error(uiText("课题设置已变化，请刷新后重试。"));
    const value=await api(selected()+"/retry","POST",{version_id:paper.version,expected_revision:revision});selectRun(value.run_id);await loadRuns();$("runs").value=value.run_id;await refresh();
   });section.append(retry);
  }
  root.append(section);
 }
 root.append(el("p","note",uiText("结论仅基于本轮访问的来源和当时的历史证据；原文支持不等于独立验证。")));
 if((data.coverage||[]).length){
  const coverage=el("details","fold"),summary=el("summary",null,uiText("查看检索范围与覆盖"));coverage.append(summary,el("p","note",uiText("覆盖只描述这些查询在指定时间窗内观察到的来源返回，不代表领域检索完整。")));
  for(const c of data.coverage){const line=el("div","finding");line.append(el("p",null,(c.origin==="base"?uiText("固定查询"):uiText("扩展查询"))+" · "+(c.coverage==="complete"?uiText("已观察完整窗口"):uiText("窗口未完整观察"))+" · "+String(c.candidates)+uiText(" 篇候选")),el("p","note",(c.start||"—")+" → "+(c.end||"—")),el("p","note",c.query||""));coverage.append(line)}root.append(coverage);
 }
 const full=el("details","fold"),body=el("div");full.append(el("summary",null,uiText("查看完整报告与调查明细")),body);root.append(full);
 full.ontoggle=handle(async()=>{if(full.open&&!body.childElementCount){const text=await fetchText("/api/runs/"+runId+"/brief");renderBrief(text,body)}});
 $("viewBrief").textContent=uiText("收起简报");root.scrollIntoView({behavior:"smooth"});
}
async function loadHistory(){
 const panel=$("historyPanel");panel.replaceChildren();
 if(!topic)return;
 const id=topic.topic_id, data=await api("/api/topics/"+id+"/history?limit=50");
 if(topic?.topic_id!==id)return;
 panel.append(el("h3",null,uiText("历史运行 · ")+data.total+uiText(" 次")));
 if(!data.items.length){panel.append(el("div","note",uiText("暂无历史运行")));return;}
 const list=el("ul");
 const appendRows=rows=>{for(const r of rows){
  const counts=r.counts||{}, li=el("li");
  li.append(el("div",null,(r.current_questions?uiText("当前研究问题"):uiText("先前研究问题"))+" · "+statusLabel(r.status)));
  for(const question of r.questions||[])li.append(el("p","note",question));
  li.append(el("div","note",(r.revision_name||uiText("(未命名)"))+" · $"+r.cost+uiText(" · 核查 ")+(counts.verified||0)+uiText(" / 延期 ")+(counts.deferred||0)+(counts.error?(uiText(" / 失败 ")+(counts.error||0)):"")));
  li.append(el("div","note",r.started+" → "+(r.ended||"—")+" · "+r.id));
  const view=el("button",null,uiText("查看简报"));view.disabled=r.status==="running";view.onclick=handle(()=>showBrief(r.id));li.append(view);
  const cont=el("button",null,uiText("按此配置再跑一轮"));
  if(r.revision!==topic.revision_id)cont.title=uiText("将使用当时的研究问题、来源和预算，而不是当前设置。 ");
  cont.disabled=!r.max_cost;
  cont.onclick=handle(async()=>{
   const scope=(r.categories||[]).join(", ")||uiText("全部 arXiv 分类");
   const cycle=r.cycle_cost?uiText("，周期费用上限 $")+r.cycle_cost:uiText("，未设置周期费用上限");
   const message=uiText("研究问题：")+(r.questions||[]).join("；")+uiText("。arXiv 来源范围：")+scope+uiText("。每轮模型费用上限 $")+r.max_cost+cycle+uiText("。此设置可能与当前课题不同。");
   if(!await actionDialog(uiText("按历史配置继续调查？"),message,false,uiText("开始调查")))return;
   const v=await api("/api/runs/"+r.id+"/continue","POST",{});selectRun(v.run_id);await loadRuns();await refresh();await loadHistory();});
  li.append(cont);
  const del=el("button","danger",uiText("删除本轮记录"));
  del.onclick=handle(async()=>{if(!await actionDialog(uiText("删除本轮记录？"),uiText("删除该运行及其条目、事件、请求？不可撤销。")))return;
   await api("/api/runs/"+r.id,"DELETE",{});if(run===r.id)selectRun(null);
   await loadRuns();await loadHistory();await loadDeferred();await loadEstimate();});
  li.append(del);
  list.append(li);
 }};
 appendRows(data.items);
 panel.append(list);
 let offset=data.items.length;
 if(offset<data.total){const more=el("button",null,uiText("加载更多历史调查"));panel.append(more);
  more.onclick=handle(async()=>{more.disabled=true;try{const next=await api("/api/topics/"+id+"/history?limit=50&offset="+offset);if(topic?.topic_id!==id)return;appendRows(next.items);offset+=next.items.length;more.hidden=offset>=next.total||!next.items.length}finally{more.disabled=false}});
 }
}
async function pollSchedule(){
 try{
  const values=await api("/api/topics");
  if(screenName==="home"||screenName==="collections"){topics=values;drawCards()}
  if(!topic)return;
  const current=values.find(t=>t.topic_id===topic.topic_id);
  if(current){topic.next_due=current.next_due;
   $("schedule").textContent=scheduleLabel(current);}
  const runs=await api("/api/topics/"+topic.topic_id+"/runs");
  const running=runs.find(r=>r.status==="running");
  if(running&&running.id!==run&&running.id!==notifiedRun){
   notifiedRun=running.id;
   const text=uiText("定时运行已开始：")+running.id;
   $("notice").hidden=false;$("notice").textContent=text;
   if("Notification" in window){
    if(Notification.permission==="granted")new Notification("PaperWatch",{body:text});
    else if(Notification.permission!=="denied")Notification.requestPermission();
   }
   if(screenName==="monitor"){selectRun(running.id);await loadRuns();await refresh()}else await loadRuns();
  }
 }catch(error){}
}
const INLINE=/\[([^\]]*)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\\([\\\[\]*_!`|~#])/g;
function renderInline(text){
 const frag=document.createDocumentFragment();let last=0,m;INLINE.lastIndex=0;
 while((m=INLINE.exec(text))){
  if(m.index>last)frag.append(document.createTextNode(text.slice(last,m.index)));
  if(m[1]!==undefined){
   if(/^https:\/\/arxiv\.org\//.test(m[2])){const a=document.createElement("a");a.href=m[2];a.target="_blank";a.rel="noopener";a.textContent=m[1];frag.append(a);}
   else frag.append(document.createTextNode(m[1]));
  }else if(m[3]!==undefined){const s=document.createElement("strong");s.textContent=m[3];frag.append(s);}
  else if(m[4]!==undefined){const c=document.createElement("code");c.textContent=m[4];frag.append(c);}
  else if(m[5]!==undefined){frag.append(document.createTextNode(m[5]));}
  last=INLINE.lastIndex;
 }
 if(last<text.length)frag.append(document.createTextNode(text.slice(last)));
 return frag;
}
function highlightVerdicts(root){
 const tokens=uiText("满足|未满足|证据不足|相反|支持|命中排除|明确未命中|待确认|推荐阅读|待复核|未推荐|高价值|延期|失败|部分完成|已停止|中断");
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let n;
 while((n=walker.nextNode()))nodes.push(n);
 for(const node of nodes){
  const tag=node.parentNode&&node.parentNode.nodeName;
  if(tag==="A"||tag==="CODE")continue;
  const text=node.nodeValue||"";const re=new RegExp("("+tokens+")","g");
  if(!re.test(text))continue;
  const frag=document.createDocumentFragment();let last=0,m;re.lastIndex=0;
  while((m=re.exec(text))){
   if(m.index>last)frag.append(document.createTextNode(text.slice(last,m.index)));
   frag.append(el("span",verdictClass(m[1]),m[1]));last=re.lastIndex;
  }
  if(last<text.length)frag.append(document.createTextNode(text.slice(last)));
  node.parentNode.replaceChild(frag,node);
 }
}
function renderBrief(markdown,root=$("report")){
 root.replaceChildren();
 const toc=el("nav","toc");toc.append(el("strong",null,uiText("目录")));root.append(toc);
 let section=null,lists=[];
 const closeLists=()=>{lists=[];};
 const lines=markdown.split(/\r?\n/);
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(line.trim()===""){closeLists();continue;}
  if(/^\s*\|.*\|\s*$/.test(line)&&i+1<lines.length&&TABLE_SEP.test(lines[i+1])){
   closeLists();
   const table=el("table"),thead=el("thead"),head=el("tr");
   const header=splitRow(line);
   for(const text of header){const th=el("th");th.append(renderInline(text));head.append(th);}
   thead.append(head);table.append(thead);
   const body=el("tbody");
   i+=2;
   for(;i<lines.length&&/^\s*\|.*\|\s*$/.test(lines[i]);i++){
    const cells=splitRow(lines[i]),tr=el("tr");
    for(let c=0;c<header.length;c++){const td=el("td");td.append(renderInline(cells[c]||""));tr.append(td);}
    body.append(tr);
   }
   i--;
   table.append(body);
   const wrap=el("div","table-wrap");wrap.append(table);(section||root).append(wrap);
   continue;
  }
  let m;
  if((m=/^(#{1,3})\s+(.*)$/.exec(line))){
   const level=m[1].length,text=m[2];closeLists();
   if(level===1){const h=el("h2");h.append(renderInline(text));root.append(h);section=null;}
   else if(level===2){
    const details=document.createElement("details");details.open=true;
    const summary=document.createElement("summary");summary.append(renderInline(text));
    const body=el("div");details.append(summary,body);root.append(details);section=body;
    const link=el("a",null,text);link.href="#";
    link.onclick=(e)=>{e.preventDefault();details.open=true;details.scrollIntoView({behavior:"smooth"});};
    toc.append(link);
   }else{
    const h=el("h4");h.append(renderInline(text));(section||root).append(h);
    const link=el("a",null,"· "+text);link.href="#";
    link.onclick=(e)=>{e.preventDefault();h.scrollIntoView({behavior:"smooth"});};
    toc.append(link);
   }
   continue;
  }
  if((m=/^(\s*)[-*]\s+(.*)$/.exec(line))){
   const level=Math.min(2,Math.floor(m[1].length/2)),text=m[2];
   if(lists.length>level+1)lists.length=level+1;
   if(!lists[level]){
    const list=el("ul");
    const parent=level===0?(section||root):((lists[level-1]&&lists[level-1].lastLi)||section||root);
    parent.append(list);lists[level]={ul:list,lastLi:null};
   }
   const li=el("li");li.append(renderInline(text));lists[level].ul.append(li);lists[level].lastLi=li;
   continue;
  }
  closeLists();
  const p=el("div","plain");p.append(renderInline(line));(section||root).append(p);
 }
 highlightVerdicts(root);
}
async function fetchText(path){const r=await fetch(path);const t=await r.text();if(!r.ok)throw Error(t||("HTTP "+r.status));return t;}
setInterval(()=>{if(screenName==="monitor"&&run)refresh().catch(e=>{$("message").textContent=e.message})},1000);
setInterval(pollSchedule,15000);
let screenName="home",libraryTab="papers",registerOwner=false;
const screens={overview:uiText("课题详情"),settings:uiText("设置"),home:uiText("首页"),editor:uiText("课题配置"),collections:uiText("资料库"),collection:uiText("课题资料库"),monitor:uiText("运行监控")};
function pagePath(view){
 const id=topic?.topic_id;
 if(view==="overview")return "/topics/"+id+"/overview";
 if(view==="settings")return "/settings";
 if(view==="editor")return id?"/topics/"+id+"/edit":"/topics/new";
 if(view==="collection")return "/topics/"+id+"/library/"+libraryTab;
 if(view==="monitor")return id?"/topics/"+id+"/monitor":"/monitor";
 return view==="collections"?"/library":"/home";
}
function navigate(view,write=true){
 clearTimeout(meetingTimer);meetingToken++;
 if(write && location.pathname!==pagePath(view))router.push(pagePath(view));
 screenName=view;closeAccountMenu();
 if(view==="settings"){renderProfile();loadModelSettings().catch(error=>{$("modelStatus").textContent=error.message})}
 for(const id of ["home","collections","editor","monitor","settings","overview"])$(id).hidden=id!==view;
 $("topicPicker").hidden=view!=="monitor";$("topicContext").hidden=!topic||!["overview","monitor","collection"].includes(view);
 $("openImport").hidden=view!=="collection"||libraryTab!=="notes";
 $("libraryName").textContent=topic?.config.name||uiText("资料库");
 $("editorTitle").textContent=topic?uiText("修改课题配置"):uiText("创建课题");
 $("paperPanel").hidden=view!=="collection"||libraryTab!=="papers";
 $("notesSection").hidden=view!=="collection"||libraryTab!=="notes";
 $("qaPanel").hidden=view!=="collection"||libraryTab!=="qa";
 $("meetingsPanel").hidden=view!=="collection"||libraryTab!=="meetings";
 $("meetingsTab").classList.toggle("active",view==="collection"&&libraryTab==="meetings");
 $("qaTab").classList.toggle("active",view==="collection"&&libraryTab==="qa");
 $("notesTab").classList.toggle("active",view==="collection"&&libraryTab==="notes");
 $("papersTab").classList.toggle("active",view==="collection"&&libraryTab==="papers");
 document.querySelectorAll(".global-nav [data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===({collection:"collections",editor:"home",overview:"home"}[view]||view)));
 $("crumb").textContent=uiText("工作台　/　")+screens[view];
 $("topicMode").textContent=topic?(topic.config.mode==="focused"?uiText("目标明确型"):uiText("方向探索型")):"";
 for(const [id,active] of [["overviewTab",view==="overview"],["monitorTab",view==="monitor"]])$(id).classList.toggle("active",active);
 if(view==="home")drawHome();
 window.scrollTo(0,0);
}
function drawHome(){
 const root=$("homeLead");root.replaceChildren();
 $("topicCount").textContent=String(topics.length);
 root.hidden=topics.length>0;
 if(!topics.length)root.append(el("p",null,uiText("从一个研究问题开始，创建课题后可以探索论文或开启持续追踪。")));
}
$("overviewTab").onclick=handle(()=>openTopic(topic.topic_id,"overview"));
$("monitorTab").onclick=handle(()=>openTopic(topic.topic_id,"monitor"));
$("editTopic").onclick=handle(()=>openTopic(topic.topic_id,"editor"));
async function showOverview(){
 const current=topic, c=current.config, root=$("overview"), path=selected();
 const lead=el("div","overview-lead");
 lead.append(el("small","kicker",uiText("研究意图")),el("p",null,c.intent));
 const layout=el("div","overview-grid"), findings=el("div"), side=el("div","research-margin");
 layout.append(findings,side);root.replaceChildren(lead,layout);
 findings.append(el("h2",null,uiText("优先阅读")),el("p","note",uiText("正在载入研究结果…")));
 side.append(el("h2",null,uiText("研究问题")));
 for(const q of c.questions||[]){const row=el("div","rq-line");row.append(el("small",null,q.rq_id),el("p",null,q.text));side.append(row)}
 const [papers,review,history]=await Promise.all([api(path+"/library?decision=include&sort=priority&limit=3"),api(path+"/library?decision=review&limit=3"),api(path+"/history?limit=1")]);
 if(topic!==current||screenName!=="overview")return;
 findings.replaceChildren(el("h2",null,uiText("优先阅读")));
 for(const item of papers.items){
  const paper=item.paper, row=el("article","finding"), link=el("a","finding-title",paper.title||paper.version);
  link.href="/topics/"+current.topic_id+"/library/papers?paper="+encodeURIComponent(paper.version);
  const reason=(item.relevance||[]).find(match=>match.verdict==="supported"&&match.reason)?.reason;
  row.append(el("small","kicker",paper.version),link);if(reason)row.append(el("p",null,reason));findings.append(row);
 }
 const group=(history.question_groups||[]).find(g=>g.current&&g.latest_run);
 if(!papers.items.length)findings.append(el("p","empty",group?uiText("目前没有推荐论文，可以在论文库查看待复核条目。"):uiText("当前研究问题完成首次调查后，这里会显示推荐论文和阅读理由。")));
 const library=el("a",null,uiText("查看全部论文")+" ↗");library.href="/topics/"+current.topic_id+"/library/papers";findings.append(library);
 if(review.total){
  const pending=el("section","brief-slip");pending.append(el("h3",null,uiText("需要你的判断")));
  pending.append(el("p","note",uiText("以下论文的证据尚不足以形成明确建议。")));
  for(const item of review.items){
   const link=el("a","finding-title",item.paper.title||item.paper.version);
   link.href="/topics/"+current.topic_id+"/library/papers?paper="+encodeURIComponent(item.paper.version);
   const row=el("div","finding"), reason=(item.unresolved_gaps||[])[0]||(item.relevance||[]).find(match=>match.reason)?.reason;
   row.append(link);if(reason)row.append(el("p",null,reason));pending.append(row);
  }
  findings.append(pending);
 }
 const brief=el("div","latest-investigation");brief.append(el("small","kicker",uiText("最近一次调查")));
 const latest=group?{id:group.latest_run,status:group.latest_status,ended:group.latest_time}:null;
 if(latest){
  brief.append(el("h2",null,statusLabel(latest.status)),el("p","note",latest.ended?new Date(latest.ended).toLocaleString(document.documentElement.lang):uiText("调查正在进行")));
  const button=el("button","primary",latest.status==="running"?uiText("查看调查进展"):uiText("阅读本次简报"));button.onclick=handle(async()=>{await openTopic(current.topic_id,"monitor");if(latest.status!=="running")await showBrief(latest.id)});brief.append(button);
 }else{brief.append(el("h2",null,uiText("开始第一次调查")),el("p","note",uiText("调查完成后，这里会显示推荐论文和需要确认的内容。")));const start=el("button","primary",uiText("前往调查"));start.onclick=handle(()=>openTopic(current.topic_id,"monitor"));brief.append(start)}
 findings.prepend(brief);
 const earlier=(history.question_groups||[]).filter(g=>!g.current&&g.latest_run);
 if(earlier.length){
  const section=el("details","fold earlier-research");section.append(el("summary",null,uiText("先前的研究问题")),el("p","note",uiText("旧结果保留在原调查中，不会自动作为当前问题的依据。")));
  for(const group of earlier){const row=el("div","finding");for(const question of group.questions)row.append(el("p",null,question));
   if(group.latest_time)row.append(el("p","note",uiText("最近调查：")+new Date(group.latest_time).toLocaleDateString(document.documentElement.lang)));
   const open=el("button",null,uiText("查看该问题的最近简报"));open.onclick=handle(async()=>{await openTopic(current.topic_id,"monitor");await showBrief(group.latest_run)});row.append(open);section.append(row)}findings.append(section);
 }
 if(c.background){const details=el("details","fold");details.append(el("summary",null,uiText("研究背景")),el("p",null,c.background));side.append(details)}
 side.append(el("h2",null,uiText("监测安排")),el("p",null,scheduleLabel(current)));
 if(current.active_run)side.append(el("p","tracking-active",uiText("调查进行中")));
 side.append(el("p","note",uiText("服务运行时自动调查；服务停止期间不会运行。")));
 const editSchedule=el("button",null,uiText("调整追踪设置"));editSchedule.onclick=handle(()=>openTopic(current.topic_id,"editor"));side.append(editSchedule);
 if(c.interval_minutes){const stop=el("button",null,uiText("停止持续监测"));stop.onclick=handle(()=>stopTracking(current));side.append(stop)}
 const monitor=el("button",null,uiText("查看调查进展"));monitor.onclick=handle(()=>openTopic(current.topic_id,"monitor"));side.append(monitor);
}
async function openTopic(id,view,tab="papers",write=true){
 $("topic").value=id;await changeTopic();libraryTab=tab;navigate(view,write);
 if(view==="editor"&&!topic)restoreDraft();
 if(view==="overview")await showOverview();
 if(view==="collection"){if(tab==="notes")await resetNotes();else if(tab==="qa")await loadQA();else if(tab==="meetings")await loadMeetings();else await loadLibrary(true)}
 if(view==="monitor"&&$("runs").options.length>1){selectRun($("runs").options[1].value);$("runs").value=run;await refresh()}
}
document.addEventListener("click",event=>{
 for(const menu of document.querySelectorAll("#topicCards .topic-more[open]"))
  if(!menu.contains(event.target))menu.open=false;
});
document.addEventListener("keydown",event=>{
 if(event.key!=="Escape")return;
 const menu=document.querySelector("#topicCards .topic-more[open]");
 if(menu){menu.open=false;menu.querySelector("summary").focus()}
});
function positionTopicMenu(more){
 if(!more.open)return;
 const menu=more.querySelector(".topic-menu"),anchor=more.getBoundingClientRect();
 const below=anchor.right+menu.offsetWidth+12>document.documentElement.clientWidth;
 menu.classList.toggle("below",below);
 menu.classList.toggle("above",(below?anchor.bottom:anchor.top)+menu.offsetHeight>window.innerHeight && anchor.top>=menu.offsetHeight);
}
window.addEventListener("resize",()=>document.querySelectorAll(".topic-more[open]").forEach(positionTopicMenu));
function drawCards(){
 for(const [id,view] of [["topicCards","home"],["collectionCards","collections"]]){
  const root=$(id);root.replaceChildren();
  if(!topics.length)root.append(el("p","card",uiText("暂无课题，请先在首页创建课题。")));
  for(const t of topics){
   const card=el("article","card row"),info=el("a"),actions=el("div");
   info.append(el("h3",null,t.config.name),el("small",null,t.config.intent));
   if(view==="home"){
    const status=el("p","tracking-status",t.config.interval_minutes?uiText("持续监测已开启"):uiText("持续监测未开启"));
    if(t.active_run)status.append(document.createTextNode(" · "+uiText("调查进行中")));
    info.append(status,el("p","note",t.config.interval_minutes?scheduleLabel(t):uiText("不会自动启动调查")));
   }
   function action(label,fn,cls,parent=actions){
    const button=el("button",cls,label);button.onclick=handle(fn);parent.append(button);
   }
   const home=view==="home";
   info.href="/topics/"+t.topic_id+(home?"/overview":"/library/papers");
   info.className="topic-overview-link";
   info.setAttribute("aria-label",(home?uiText("查看详情："):uiText("查看资料库："))+t.config.name);
   info.onclick=event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();handle(()=>openTopic(t.topic_id,home?"overview":"collection"))()};
   card.append(info);
   if(home){
    actions.className="topic-actions";
    action(uiText("打开课题"),()=>openTopic(t.topic_id,"overview"),"primary");
    action(uiText("调查进展"),()=>openTopic(t.topic_id,"monitor"));
    if(t.config.interval_minutes)action(uiText("停止持续监测"),()=>stopTracking(t));
    card.className="card home-topic";
    const more=el("details","topic-more"),toggle=el("summary",null,"⋯"),menu=el("div","topic-menu");
    toggle.setAttribute("aria-label",uiText("更多操作"));toggle.title=uiText("更多操作");
    more.append(toggle,menu);actions.append(more);more.ontoggle=()=>positionTopicMenu(more);
    menu.onclick=()=>{more.open=false};
    action(uiText("组会简报"),()=>openTopic(t.topic_id,"collection","meetings"),null,menu);
    action(uiText("课题问答"),()=>openTopic(t.topic_id,"collection","qa"),null,menu);
    action(uiText("修改配置"),()=>openTopic(t.topic_id,"editor"),null,menu);
    action(uiText("删除课题"),()=>deleteTopic(t),"danger",menu);
    card.append(actions);
   }
   root.append(card);
  }
 }
}
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=handle(async()=>{
 if(b.dataset.page==="monitor"&&topics.length){await openTopic(topic?.topic_id||topics[0].topic_id,"monitor");return}
 navigate(b.dataset.page);
}));
$("newTopic").onclick=handle(()=>openTopic("","editor"));
$("topic").onchange=handle(()=>openTopic($("topic").value,"monitor"));
$("papersTab").onclick=handle(async()=>{libraryTab="papers";navigate("collection");await loadLibrary(true)});
$("notesTab").onclick=handle(async()=>{libraryTab="notes";navigate("collection");await resetNotes()});
$("qaTab").onclick=handle(async()=>{document.querySelector(".nav-more").open=false;libraryTab="qa";navigate("collection");await loadQA()});
$("meetingsTab").onclick=handle(async()=>{document.querySelector(".nav-more").open=false;libraryTab="meetings";navigate("collection");await loadMeetings()});

let meetingTimer,meetingToken=0;
function meetingCard(issue){
 const card=el("article","card"),due=new Date(issue.due).toLocaleString(document.documentElement.lang);
 card.append(el("h3",null,due+" · "+(issue.delivered?uiText("已交付"):uiText("待交付"))));
 if(!issue.delivered){
  card.append(el("p",null,uiText("最多推荐 ")+issue.max_papers+uiText(" 篇")));
  const cancel=el("button",null,uiText("取消计划")),id=topic.topic_id;
  cancel.onclick=handle(async()=>{
   await api("/api/topics/"+id+"/meeting-briefs/"+issue.id,"DELETE",{});
   if(topic?.topic_id===id&&!$("meetingsPanel").hidden)await loadMeetings();
  });
  card.append(cancel);return card;
 }
 card.append(el("p",null,issue.content.summary+uiText(" 生成于 ")+new Date(issue.delivered).toLocaleString(document.documentElement.lang)));
 for(const p of issue.content.papers){
  card.append(el("h4",null,p.title),el("p",null,uiText("研究问题 · ")+p.questions.join(" / ")),
   el("p",null,uiText("入选依据 · ")+p.reason));
  if(p.source_url){const link=el("a",null,uiText("查看资料原文"));link.href=p.source_url;card.append(link)}
  else card.append(arxivLink(p.version,p.page_index,p.page_index==null?uiText("先读摘要"):uiText("先读第 ")+(p.page_index+1)+uiText(" 页")));
  const inspect=el("button",null,uiText("查看原文摘录"));inspect.onclick=()=>evidencePanel.show(p.title,p.quote,p.source_url||arxivLink(p.version,p.page_index,"").href);card.append(inspect);
 }
 return card;
}
async function loadMeetings(){
 const id=topic?.topic_id,token=++meetingToken;
 clearTimeout(meetingTimer);
 if(!id)return;
 try{
  const issues=await api("/api/topics/"+id+"/meeting-briefs");
  if(token!==meetingToken)return;
  $("meetingList").replaceChildren(...issues.map(meetingCard));
  if(!issues.length)$("meetingList").append(el("p","note",uiText("尚未安排组会简报。")));
  const pending=issues.filter(i=>!i.delivered);
  if(pending.length){
   const delay=Math.min(...pending.map(i=>new Date(i.due).getTime()-Date.now()));
   meetingTimer=setTimeout(loadMeetings,Math.max(3000,Math.min(delay,3600000)));
  }
 }catch(error){
  if(token!==meetingToken)return;
  $("meetingStatus").textContent=error.message;
  meetingTimer=setTimeout(loadMeetings,10000);
 }
}
$("meetingForm").onsubmit=async event=>{
 event.preventDefault();const id=topic?.topic_id;
 if(!id)return;
 if(!$("meetingDue").value){
  $("meetingStatus").textContent=uiText("请选择交付时间。");
  ($("meetingDueDisplay")||$("meetingDue")).focus();
  return;
 }
 $("meetingSave").disabled=true;
 try{
  await api("/api/topics/"+id+"/meeting-briefs","POST",{
   due:new Date($("meetingDue").value).toISOString(),max_papers:Number($("meetingMax").value)});
  if(topic?.topic_id===id&&!$("meetingsPanel").hidden){
   $("meetingStatus").textContent=uiText("已安排交付。");await loadMeetings();
  }
 }catch(error){if(topic?.topic_id===id)$("meetingStatus").textContent=error.message}
 finally{$("meetingSave").disabled=false}
};

const pendingQA=new Set();
let qaLoad=0;
async function askAboutPaper(paper){
 const id=topic?.topic_id;if(!id)return;
 await openTopic(id,"collection","qa");
 if(topic?.topic_id!==id)return;
 qaScope={version_id:paper.version,title:paper.title||paper.version};
 $("qaScopeText").textContent=uiText("仅使用这篇论文已核查的片段：")+qaScope.title+" · "+qaScope.version_id;
 $("qaScope").hidden=false;$("qaQuestion").focus();
}
async function askAboutDocument(doc){
 const id=topic?.topic_id;if(!id)return;
 await openTopic(id,"collection","qa");
 if(topic?.topic_id!==id)return;
 qaScope={document_id:doc.id,title:doc.filename};
 $("qaScopeText").textContent=uiText("仅使用这份资料已核查的片段：")+qaScope.title;
 $("qaScope").hidden=false;$("qaQuestion").focus();
}
$("qaClearScope").onclick=()=>{qaScope=null;$("qaScope").hidden=true;$("qaQuestion").focus()};
function renderQA(entry){
 const card=el("article","card"),answer=entry.answer;
 card.append(el("h3",null,entry.question));
 if(entry.version_id)card.append(el("p","note",uiText("提问范围：")+entry.version_id));
 if(entry.document_id)card.append(el("p","note",uiText("提问范围：资料 ")+(entry.document_title||entry.document_id)));
 if(entry.prior_settings)card.append(el("p","note",uiText("此回答生成于之前的课题设置；研究问题相同。")));
 if(!answer){
  const states={running:uiText("正在作答"),error:uiText("作答失败"),cancelled:uiText("已取消"),interrupted:uiText("运行中断")};
  card.append(el("p",null,entry.error||states[entry.status]||entry.status));
  return card;
 }
 card.append(el("strong",null,{answered:uiText("模型认为引文支持"),conflict:uiText("来源可能存在分歧"),insufficient:uiText("证据不足")}[answer.status]));
 for(const point of answer.points){
  card.append(el("p",null,point.text));
  for(const source of point.citations){
   const details=el("details"),page=source.page?uiText("第 ")+source.page+uiText(" 页"):source.source_url.startsWith("/")?uiText("资料原文"):source.field==="title"?uiText("标题"):uiText("摘要");
   details.append(el("summary",null,source.title+" · "+page),el("blockquote",null,source.quote));
   const link=el("a",null,uiText("打开论文原文"));
   link.href=source.source_url;link.target="_blank";link.rel="noopener noreferrer";
   const inspect=el("button",null,source.title+" · "+page);inspect.onclick=()=>evidencePanel.show(inspect.textContent,source.quote,source.source_url);card.append(inspect);
   if(source.analyzed_at)card.append(el("small","note",uiText("资料核查时间：")+source.analyzed_at));
  }
 }
 if(answer.gap)card.append(el("p",null,answer.gap));
 const cost=el("details","fold");cost.append(el("summary",null,uiText("费用明细")),el("small",null,uiText("模型请求 ")+entry.requests+uiText(" 次 · 费用 $")+entry.cost));card.append(cost);
 return card;
}
async function loadQA(){
 const id=topic?.topic_id,seq=++qaLoad;
 if(!id)return;
 $("qaSubmit").disabled=pendingQA.has(id);
 const entries=await api("/api/topics/"+id+"/qa");
 if(seq!==qaLoad||topic?.topic_id!==id)return;
 $("qaAnswers").replaceChildren(...entries.map(renderQA));
 if(!entries.length)$("qaAnswers").append(el("p","note",uiText("当前课题配置还没有问答记录。")));
}
$("qaForm").onsubmit=async event=>{
 event.preventDefault();
 const id=topic?.topic_id,question=$("qaQuestion").value.trim();
 if(!id||!question||pendingQA.has(id))return;
 pendingQA.add(id);$("qaSubmit").disabled=true;$("qaStatus").textContent=uiText("正在查找已核查片段并核对回答…");
 try{
  await api("/api/topics/"+id+"/qa","POST",{question,budget:$("qaBudget").value,...(qaScope?.version_id?{version_id:qaScope.version_id}:qaScope?.document_id?{document_id:qaScope.document_id}:{})});
  if(topic?.topic_id===id){$("qaQuestion").value="";$("qaStatus").textContent=uiText("问答已保存。")}
 }catch(error){if(topic?.topic_id===id)$("qaStatus").textContent=error.message}
 finally{
  pendingQA.delete(id);
  if(topic?.topic_id===id){
   $("qaSubmit").disabled=false;
   try{await loadQA()}catch(error){$("qaStatus").textContent=error.message}
  }
 }
};
function reviewAndStart(data){
 const root=$("reviewItems");root.replaceChildren(el("p",null,data.name));
 for(const warning of intentWarnings(data))root.append(el("p","v-warn",warning));
 for(const q of data.questions){const section=el("section","review-question");section.append(el("h3",null,q.text),el("p",null,uiText("相关性依据：")+q.relevance_criteria),el("p",null,uiText("决定性条件：")+((q.requirements||[]).join(uiText("；"))||uiText("无"))),el("p",null,uiText("阅读优先项：")+((q.priority||[]).join(uiText("；"))||uiText("无"))));root.append(section)}
 for(const scope of data.scope_contracts||[])root.append(el("p","note",scope.rq_id+uiText(" · 中心概念 · ")+scope.central_concept+uiText(" · 排除家族 · ")+((scope.excluded_families||[]).join(uiText("、"))||uiText("无"))));
 const queries=(data.queries||[]).map(q=>(Array.isArray(q)?[q]:q.term_groups||[]).map(g=>"("+g.join(" OR ")+")").join(" AND "));
 root.append(el("p",null,uiText("检索词：")+(queries.join(uiText("；"))||uiText("无"))));
 const prompts=data.pending_confirmations||[], controls=[];
 for(const question of prompts){
  const field=el("fieldset"),answer=el("input"),choices=[];
  field.append(el("legend",null,question));answer.hidden=true;answer.placeholder=uiText("填写回答");answer.maxLength=300;
  answer.setAttribute("aria-label",uiText("其他回答"));
  for(const value of [uiText("确认"),uiText("否认"),uiText("其他回答")]){
   const label=el("label","choice"),box=el("input");box.type="radio";box.name="answer"+controls.length;box.value=value;box.required=true;
   box.onchange=()=>{answer.hidden=value!==uiText("其他回答");answer.required=!answer.hidden;if(!answer.hidden)answer.focus()};
   label.append(box,document.createTextNode(value));field.append(label);choices.push(box);
  }
  const previous=Object.hasOwn(draftAnswers,question)?draftAnswers[question]:null;
  if(previous){
   for(const box of choices)box.checked=box.value===previous.choice;
   answer.value=previous.text;answer.hidden=previous.choice!==uiText("其他回答");answer.required=!answer.hidden;
  }
  field.oninput=()=>{draftAnswers={...draftAnswers,[question]:{choice:choices.find(b=>b.checked)?.value,text:answer.value}};rememberDraft()};
  field.append(answer);root.append(field);controls.push({question,choices,answer});
 }
 if(!prompts.length)root.append(el("p",null,uiText("当前配置没有待确认项。")));
 $("reviewCost").textContent=(data.interval_minutes?uiText("持续监测：每 ")+data.interval_minutes+uiText(" 分钟运行一轮，保存后生效。"):uiText("单次运行。"))+uiText("每轮费用上限 $")+data.max_cost;
 $("reviewDialog").showModal();$("revise").onclick=()=>$("reviewDialog").close();
 $("reviewForm").onsubmit=async e=>{
  e.preventDefault();const button=e.submitter;button.disabled=true;
  if(controls.length)data.clarifications=controls.map(({question,choices,answer})=>{const value=choices.find(b=>b.checked).value;return {question,answer:value===uiText("其他回答")?answer.value.trim():value}});
  data.pending_confirmations=[];
  try{await persistTopic(data,button.value==="start")}catch(error){$("message").textContent=error.message}
  finally{button.disabled=false;$("reviewDialog").close()}
 };
}
let profile;
async function loadModelSettings(){
 const data=await api("/api/model-settings");
 $("modelUrl").value=data.url||"";$("modelName").value=data.name||"";$("modelKey").value="";
 $("modelInputRate").value=data.input_rate??"";$("modelOutputRate").value=data.output_rate??"";
 $("modelStatus").textContent=data.source==="environment"?uiText("当前使用环境变量；首次在此保存时请输入密钥。"):data.configured?uiText("已保存；连接尚未测试。"):uiText("尚未配置模型。");
}
$("modelForm").onsubmit=async e=>{
 e.preventDefault();const button=e.submitter;button.disabled=true;
 try{await api("/api/model-settings","PUT",{url:$("modelUrl").value,name:$("modelName").value,api_key:$("modelKey").value,input_rate:$("modelInputRate").value,output_rate:$("modelOutputRate").value});$("modelKey").value="";$("modelStatus").textContent=uiText("已保存；连接尚未测试。")}
 catch(error){$("modelStatus").textContent=error.message}finally{button.disabled=false}
};
$("clearModel").onclick=handle(async()=>{await api("/api/model-settings","DELETE",{});await loadModelSettings();$("modelStatus").textContent=uiText("工作区配置已清除；若有环境配置将继续使用。")});
function renderProfile(){
 const name=profile.nickname||profile.email;
 $("displayName").textContent=name;$("accountMenuButton").title=name;
 $("avatar").textContent=Array.from(name)[0].toLocaleUpperCase();
 $("profileEmail").value=profile.email;
 for(const field of ["nickname","affiliation","interests"])$(field).value=profile[field];
}
function closeAccountMenu(){
 $("accountMenu").hidden=true;$("accountMenuButton").setAttribute("aria-expanded","false");
}
$("accountMenuButton").onclick=()=>{
 const menu=$("accountMenu");menu.hidden=!menu.hidden;
 $("accountMenuButton").setAttribute("aria-expanded",String(!menu.hidden));
};
document.addEventListener("click",e=>{if(!e.target.closest(".account-box"))closeAccountMenu()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("accountMenu").hidden){closeAccountMenu();$("accountMenuButton").focus()}});
$("openPassword").onclick=()=>{$("message").textContent="";$("passwordDialog").showModal()};
$("cancelPassword").onclick=()=>$("passwordDialog").close();
$("passwordDialog").onclose=()=>{$("passwordForm").reset();$("passwordStatus").textContent=""};
$("passwordDialog").oncancel=e=>{if($("cancelPassword").disabled)e.preventDefault()};
$("passwordForm").onsubmit=async e=>{
 e.preventDefault();const form=e.currentTarget,button=e.submitter,status=$("passwordStatus");
 const {current_password,new_password,confirmation}=Object.fromEntries(new FormData(form));
 if(new_password!==confirmation){status.textContent=uiText("两次输入的新密码不一致");form.elements.confirmation.focus();return}
 button.disabled=true;$("cancelPassword").disabled=true;
 try{await api("/api/account/password","PUT",{current_password,new_password});$("passwordDialog").close();$("message").textContent=uiText("密码已更新")}
 catch(error){status.textContent=error.message}finally{button.disabled=false;$("cancelPassword").disabled=false}
};
$("profileForm").onsubmit=async e=>{
 e.preventDefault();
 try{profile=await api("/api/account/profile","PUT",{nickname:$("nickname").value,affiliation:$("affiliation").value,interests:$("interests").value});renderProfile();$("message").textContent=uiText("资料已保存")}catch(error){$("message").textContent=error.message}
};
$("deleteAccount").onclick=()=>{$("deletionForm").reset();$("deletionError").textContent="";$("deletionDialog").showModal()};
$("cancelDeletion").onclick=()=>$("deletionDialog").close();
$("deletionForm").onsubmit=async e=>{
 e.preventDefault();const button=e.submitter;button.disabled=true;
 try{await api("/api/account","DELETE",{password:$("deletionPassword").value});forgetDraft();location.replace("/login")}
 catch(error){$("deletionError").textContent=error.message}
 finally{button.disabled=false}
};
let ownerExists=false,loggingOut=false;
function accountMode(register,write=true){
 const path=register?"/register":"/login";
 if(write && location.pathname!==path)router.push(path+location.search);
 registerOwner=register;$("accountError").textContent="";
 $("accountSwitch").textContent=register?uiText("返回登录"):uiText("注册");
 $("accountTitle").textContent=register?uiText("注册"):uiText("登录");
 $("accountHint").textContent=register?(ownerExists?"":uiText("注册后可管理本机已有的课题与资料。")):(ownerExists?"":uiText("首次使用？请选择注册创建工作区账号。"));
 $("password").autocomplete=register?"new-password":"current-password";
 $("accountSubmit").textContent=register?uiText("注册并进入"):uiText("登录");
 $("accountSubmit").disabled=register&&ownerExists;
}
$("accountSwitch").onclick=()=>accountMode(!registerOwner);
async function restorePage(){
 const path=location.pathname, match=path.match(/^\/topics\/([^/]+)\/(edit|overview|monitor|library\/(papers|notes|qa|meetings))$/);
 if(match&&topics.some(t=>t.topic_id===match[1])){
  await openTopic(match[1],match[2]==="edit"?"editor":match[2]==="overview"?"overview":match[2]==="monitor"?"monitor":"collection",match[3]||"papers",false);return;
 }
 if(path==="/topics/new"){await openTopic("","editor","papers",false);return}
 if(path==="/settings"){navigate("settings",false);return}
 if(path==="/library"){navigate("collections",false);return}
 if(path==="/monitor"){await openTopic("","monitor","papers",false);return}
 if(path!=="/home")await router.replace("/home");
 navigate("home",false);
}
async function bootstrap(){
 if($("passwordDialog").open)$("passwordDialog").close();
 if($("deletionDialog").open)$("deletionDialog").close();
 if($("reviewDialog").open)$("reviewDialog").close();
 const status=await api("/api/account/status");ownerExists=status.registered;
 $("shell").hidden=!status.authenticated;$("auth").hidden=status.authenticated;
 const authPath=["/login","/register"].includes(location.pathname);
 if(status.authenticated){
  if(authPath){
   const next=new URLSearchParams(location.search).get("next");
   await router.replace(next&&/^\/(settings|home|monitor|library|topics\/[a-z0-9/-]+)$/.test(next)?next:"/home");
  }
  $("accountSettings").hidden=!!status.local_mode;$("logout").hidden=!!status.local_mode;
  profile=status.local_mode?{email:uiText("本地工作区"),nickname:"",affiliation:"",interests:""}:await api("/api/account/profile");renderProfile();await loadTopics();await restorePage();return;
 }
 if(!authPath)await router.replace("/login"+(location.pathname==="/"?"":"?next="+encodeURIComponent(location.pathname)));
 accountMode(location.pathname==="/register",false);
}
let routeQueue=Promise.resolve();
window.addEventListener("popstate",()=>{routeQueue=routeQueue.then(bootstrap).catch(error=>{$("message").textContent=error.message})});
$("accountForm").onsubmit=async e=>{
 e.preventDefault();$("accountSubmit").disabled=true;
 try{await api("/api/account/"+(registerOwner?"register":"login"),"POST",{email:$("email").value,password:$("password").value});$("password").value="";await bootstrap()}
 catch(error){$("accountError").textContent=error.message}finally{$("accountSubmit").disabled=false}
};
$("logout").onclick=handle(async()=>{loggingOut=true;try{await api("/api/account/logout","POST",{});forgetDraft();location.replace("/login")}catch(error){loggingOut=false;throw error}});
bootstrap().catch(error=>{document.body.textContent=uiText("工作台加载失败：")+error.message});

}
