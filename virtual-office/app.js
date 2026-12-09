'use strict';
const KEY='vo_state_v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=p=>p+Math.random().toString(36).slice(2,8);
const todayStr=(d=0)=>{const x=new Date();x.setDate(x.getDate()+d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const ST={new:'جديدة',doing:'قيد التنفيذ',review:'بانتظار المراجعة',done:'مكتملة'};
const STK=Object.keys(ST);
const AV={ready:['جاهز','#1fa971'],busy:['مشغول','#e6a100'],away:['غير متاح','#98a2b3']};
const TYPE={human:'موظف حقيقي',avatar:'شخصية عرض',ai:'مساعد AI'};
const AI_WORKER='https://virtual-office-ai.melghobashy.workers.dev/api/work';
const aiConnected=()=>AI_WORKER.indexOf('REPLACE_WORKER_URL')===-1;
const STAGES=['جديد','تم التواصل','عرض مُرسل','تفاوض','تم الإغلاق'];

function seed(){
 const d=[
  {id:'d_mgmt',name:'الإدارة',color:'#6c5ce7',demo:1},
  {id:'d_ops',name:'التشغيل',color:'#0984e3',demo:1},
  {id:'d_prod',name:'الإنتاج والتنفيذ',color:'#00b894',demo:1},
  {id:'d_mkt',name:'التسويق والمبيعات',color:'#e17055',demo:1},
  {id:'d_cs',name:'خدمة العملاء',color:'#fdcb6e',demo:1}];
 const p=[
  {id:'p_me',name:'أنا (المالك)',title:'المالك',type:'human',depts:['d_mgmt'],resp:'القرارات والموافقات النهائية',delivers:'',avail:'ready',demo:0,owner:1,updated:Date.now()},
  {id:'p_a1',name:'وكيل الإدارة',title:'مدير الإدارة (AI)',type:'ai',depts:['d_mgmt'],resp:'تلخيص الوضع اليومي، تجهيز القرارات للمالك',delivers:'المالك',avail:'ready',demo:1,updated:Date.now()},
  {id:'p_a2',name:'وكيل التشغيل',title:'مسؤول التشغيل (AI)',type:'ai',depts:['d_ops'],resp:'جدولة الشغل ومتابعة المواعيد والعمليات',delivers:'وكيل الإنتاج',avail:'ready',demo:1,updated:Date.now()},
  {id:'p_a3',name:'وكيل الإنتاج',title:'مسؤول الإنتاج والتنفيذ (AI)',type:'ai',depts:['d_prod'],resp:'تنفيذ المخرجات المطلوبة ومراجعة الجودة',delivers:'وكيل خدمة العملاء',avail:'ready',demo:1,updated:Date.now()},
  {id:'p_a4',name:'وكيل التسويق والمبيعات',title:'مسؤول التسويق والمبيعات (AI)',type:'ai',depts:['d_mkt'],resp:'العملاء المحتملين والمحتوى والعروض',delivers:'وكيل التشغيل',avail:'ready',demo:1,updated:Date.now()},
  {id:'p_a5',name:'وكيل خدمة العملاء',title:'مسؤول خدمة العملاء (AI)',type:'ai',depts:['d_cs'],resp:'الرد على العملاء وتسليم المخرجات ومتابعة الرضا',delivers:'المالك',avail:'ready',demo:1,updated:Date.now()}];
 const t=[
  {id:'t1',title:'تجهيز عرض سعر للعميل التجريبي',project:'مشروع تجريبي أ',ownerId:'p_a4',due:todayStr(-2),status:'doing',deliverable:'ملف عرض سعر PDF',needsDecision:0,demo:1,updated:Date.now(),history:[]},
  {id:'t2',title:'مراجعة جدول التسليم الأسبوعي',project:'مشروع تجريبي أ',ownerId:'p_a2',due:todayStr(0),status:'new',deliverable:'جدول محدّث',needsDecision:0,demo:1,updated:Date.now(),history:[]},
  {id:'t3',title:'اعتماد ميزانية الحملة',project:'مشروع تجريبي ب',ownerId:'p_a1',due:todayStr(1),status:'review',deliverable:'ملخص من صفحة واحدة',needsDecision:1,demo:1,updated:Date.now(),history:[]},
  {id:'t4',title:'إعداد المخرج النهائي للعميل',project:'مشروع تجريبي ب',ownerId:'p_a3',due:todayStr(3),status:'doing',deliverable:'ملف التسليم',needsDecision:0,demo:1,updated:Date.now(),history:[]},
  {id:'t5',title:'الرد على استفسار العميل',project:'مشروع تجريبي أ',ownerId:'p_a5',due:todayStr(0),status:'new',deliverable:'رد مكتوب (مسودة)',needsDecision:0,demo:1,updated:Date.now(),history:[]}];
 const l=[
  {id:'l1',name:'عميل محتمل تجريبي 1',stage:'تم التواصل',last:todayStr(-3),next:'إرسال عرض',nextDate:todayStr(1),demo:1},
  {id:'l2',name:'عميل محتمل تجريبي 2',stage:'تفاوض',last:todayStr(-1),next:'مكالمة متابعة',nextDate:todayStr(2),demo:1}];
 return {company:'شركتي (اسم تجريبي)',accent:'#2f6fed',sales:true,depts:d,people:p,tasks:t,leads:l,clients:[{id:'c1',name:'عميل تجريبي',project:'مشروع تجريبي أ',demo:1}],view:{mode:'owner',id:null},entered:false};
}
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.depts)S=seed();
function save(){localStorage.setItem(KEY,JSON.stringify(S))}

/* ---------- ghobashco migration (keeps saved user data) ---------- */
(function ghMigrate(){
 if(S.gh1)return;
 const NAVY='#0B2A3C',TEAL='#1AA7B8',COP='#C8803A';
 S.company='ghobashco';S.accent=TEAL;
 const dn={d_mgmt:['الإدارة',NAVY],d_ops:['التشغيل','#3E7C8C'],d_prod:['الإنتاج والتنفيذ',TEAL],d_mkt:['التسويق والمبيعات',COP],d_cs:['خدمة العملاء','#7FC8D2']};
 S.depts.forEach(d=>{if(dn[d.id]){d.name=dn[d.id][0];d.color=dn[d.id][1];d.demo=0}});
 S.people.forEach(p=>{if(p.type==='ai'||p.owner)p.demo=0});
 const P='Mandarin Vortex KSA';
 S.tasks=S.tasks.filter(t=>!t.demo);S.leads=S.leads.filter(l=>!l.demo);S.clients=S.clients.filter(c=>!c.demo);
 const mk=(id,title,ownerId,status,deliverable,due,dec)=>({id:id,title:title,project:P,ownerId:ownerId,due:todayStr(due),status:status,deliverable:deliverable,needsDecision:dec?1:0,demo:0,updated:Date.now(),history:[{ts:Date.now(),text:'تم إنشاء المهمة (مشروع Mandarin Vortex)'}]});
 const T=[
  mk('gm1','اعتماد عرض السعر وجدول الأسعار قبل إرساله','p_a1','review','عرض سعر PDF + ملف الأسعار الداخلي',0,1),
  mk('gm2','تأكيد: هامش 35% على التكلفة، وهل الشحن من مصر والجمارك داخلين في السعر','p_a1','new','قرار المالك',0,1),
  mk('gm3','تثبيت سعر الصرف على 15 جنيه/ريال وتحديث الأسعار','p_a2','done','ملف الأسعار الداخلي محدّث',0),
  mk('gm4','تحديد أطوال أجهزة 7000 PPM وإضافتها للعرض','p_a2','new','أطوال مؤكدة من الشركة في مصر',1),
  mk('gm5','عرض السعر PDF (جدول العميل بالريال، من غير ضريبة 15% والشحن المحلي)','p_a3','review','quote.pdf',0),
  mk('gm6','ملف الأسعار الداخلي (تكلفة EGP، +35%، SAR)','p_a3','review','internal_price_sheet.xlsx (داخلي، مش للعملاء)',0),
  mk('gm7','البروشور بصياغة "وكيل ghobashco في المملكة"','p_a3','doing','بروشور PDF',1),
  mk('gm8','العرض التقديمي (Deck) للجهاز','p_a3','review','عرض تقديمي PDF/PowerPoint',1),
  mk('gm9','الهوية البصرية: الاتجاه 1 (كحلي وتركواز ونحاسي)','p_a4','done','شعار وألوان',0),
  mk('gm10','قائمة العملاء المحتملين (مزارع، مصانع، مباني)','p_a4','new','قائمة عملاء مستهدفين',3),
  mk('gm11','جمع أرقام تجربتك قبل/بعد للتسويق','p_a4','new','أرقام ونتائج من تجربة المالك',3,1),
  mk('gm12','بيانات الجوال والإيميل والسجل التجاري والرقم الضريبي للعرض','p_a5','new','بيانات الاتصال والتسجيل',1,1),
  mk('gm13','تجهيز ردود جاهزة لاستفسارات العملاء (التركيب، الضمان، الأسعار)','p_a5','new','مسودات ردود',4)];
 T.forEach(t=>{if(!S.tasks.some(x=>x.id===t.id))S.tasks.push(t)});
 S.leads=S.leads.filter(l=>!l.demo);
 S.gh1=1;save();
})();
const person=id=>S.people.find(p=>p.id===id);
const dept=id=>S.depts.find(d=>d.id===id);
const pname=id=>(person(id)||{name:'—'}).name;
const mode=()=>S.view.mode;
let tab='live';

/* ---------- permissions ---------- */
function visibleTasks(){
 if(mode()==='owner')return S.tasks;
 if(mode()==='member'){const me=person(S.view.id);if(!me)return[];return S.tasks.filter(t=>t.ownerId===me.id||(person(t.ownerId)||{depts:[]}).depts.some(x=>me.depts.includes(x)))}
 if(mode()==='client'){const c=S.clients.find(c=>c.id===S.view.id);return c?S.tasks.filter(t=>t.project===c.project):[]}
 return[];
}
const canEdit=t=>mode()==='owner'||(mode()==='member'&&t.ownerId===S.view.id);

/* ---------- modal form ---------- */
function openForm(title,fields,onSave,extra){
 const sh=$('#sheet');
 sh.innerHTML='<h3 style="margin:0">'+esc(title)+'</h3>'+fields.map(f=>{
  const v=f.v==null?'':f.v;let h='<label>'+esc(f.l)+'</label>';
  if(f.t==='select')h+='<select data-k="'+f.k+'">'+f.o.map(o=>'<option value="'+esc(o[0])+'"'+(o[0]===v?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
  else if(f.t==='area')h+='<textarea rows="3" data-k="'+f.k+'">'+esc(v)+'</textarea>';
  else if(f.t==='checks')h+='<div class="chk" data-k="'+f.k+'">'+f.o.map(o=>'<label><input type="checkbox" value="'+esc(o[0])+'"'+((v||[]).includes(o[0])?' checked':'')+'>'+esc(o[1])+'</label>').join('')+'</div>';
  else if(f.t==='bool')h='<label style="display:flex;gap:6px;align-items:center;color:var(--ink)"><input type="checkbox" data-k="'+f.k+'"'+(v?' checked':'')+'>'+esc(f.l)+'</label>';
  else h+='<input type="'+(f.t||'text')+'" data-k="'+f.k+'" value="'+esc(v)+'">';
  return h}).join('')+
  '<div class="row" style="margin-top:12px"><button class="b p" id="fsave">حفظ</button><button class="b" id="fcancel">إلغاء</button>'+(extra||'')+'</div>';
 openedAt=Date.now();$('#modal').classList.add('show');
 $('#fcancel').onclick=closeModal;
 $('#fsave').onclick=()=>{
  const o={};
  sh.querySelectorAll('[data-k]').forEach(el=>{
   const k=el.dataset.k;
   if(el.classList.contains('chk'))o[k]=[...el.querySelectorAll('input:checked')].map(i=>i.value);
   else if(el.type==='checkbox')o[k]=el.checked;
   else o[k]=el.value.trim()});
  if(onSave(o)!==false)closeModal()};
}
function closeModal(){$('#modal').classList.remove('show')}
let openedAt=0;$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&Date.now()-openedAt>500)closeModal()});
function info(html,btns){$('#sheet').innerHTML=html+'<div class="row" style="margin-top:12px">'+(btns||'')+'<button class="b" id="fcancel">إغلاق</button></div>';openedAt=Date.now();$('#modal').classList.add('show');$('#fcancel').onclick=closeModal}

/* ---------- task ops ---------- */
function log(t,txt){t.history.push({ts:Date.now(),text:txt});t.updated=Date.now()}
function touchPerson(id){const p=person(id);if(p)p.updated=Date.now()}
function setStatus(id,st){
 const t=S.tasks.find(x=>x.id===id);if(!t||!canEdit(t))return;
 log(t,'الحالة: '+ST[t.status]+' ← '+ST[st]+' (بواسطة '+viewName()+')');t.status=st;touchPerson(t.ownerId);save();render()}
function viewName(){return mode()==='owner'?'المالك':mode()==='member'?pname(S.view.id):'العميل'}
function editTask(id){
 const t=id?S.tasks.find(x=>x.id===id):{title:'',project:'',ownerId:S.people[0]&&S.people[0].id,due:todayStr(1),status:'new',deliverable:'',needsDecision:0};
 if(!t)return;
 openForm(id?'تعديل مهمة':'مهمة جديدة',[
  {k:'title',l:'العنوان',v:t.title},{k:'project',l:'المشروع',v:t.project},
  {k:'ownerId',l:'المسؤول عن التسليم (واحد فقط)',t:'select',v:t.ownerId,o:S.people.map(p=>[p.id,p.name])},
  {k:'due',l:'الموعد',t:'date',v:t.due},
  {k:'status',l:'الحالة',t:'select',v:t.status,o:STK.map(k=>[k,ST[k]])},
  {k:'deliverable',l:'المخرج المطلوب',v:t.deliverable},
  {k:'needsDecision',l:'بانتظار قرار المالك',t:'bool',v:t.needsDecision}],o=>{
  if(!o.title){alert('اكتب عنوان المهمة');return false}
  if(!o.ownerId){alert('اختار مسؤول');return false}
  if(id){
   if(o.ownerId!==t.ownerId){alert('تغيير المسؤول يتم من زر "تسليم لقسم/شخص" لحفظ بيانات التسليم');return false}
   const oldStatus=t.status;Object.assign(t,o);if(oldStatus!==o.status)log(t,'الحالة: '+ST[oldStatus]+' ← '+ST[o.status]);else log(t,'تم تعديل المهمة')}
  else S.tasks.push(Object.assign({id:uid('t'),history:[{ts:Date.now(),text:'تم إنشاء المهمة'}],updated:Date.now(),demo:0},o));
  touchPerson(o.ownerId);save();render()},
  id&&mode()==='owner'?'<button class="b d" id="fdel">حذف المهمة</button>':'');
 const del=$('#fdel');if(del)del.onclick=()=>{if(confirm('حذف المهمة؟')){S.tasks=S.tasks.filter(x=>x.id!==id);save();closeModal();render()}};
}
function handoff(id){
 const t=S.tasks.find(x=>x.id===id);if(!t||!canEdit(t))return;
 openForm('تسليم المهمة',[
  {k:'toId',l:'يُسلَّم إلى (المسؤول الجديد)',t:'select',v:t.ownerId,o:S.people.map(p=>[p.id,p.name+' — '+(p.depts.map(x=>(dept(x)||{}).name).join('، '))])},
  {k:'delivered',l:'إيه اللي اتسلّم؟',t:'area'},
  {k:'next',l:'الخطوة الجاية على مين وإيه هي؟',t:'area'}],o=>{
  if(o.toId===t.ownerId){alert('اختار شخص مختلف');return false}
  if(!o.delivered){alert('اكتب إيه اللي اتسلّم');return false}
  log(t,'تسليم من '+pname(t.ownerId)+' إلى '+pname(o.toId)+' | المُسلَّم: '+o.delivered+' | الخطوة الجاية: '+(o.next||'—'));
  t.ownerId=o.toId;touchPerson(o.toId);save();render()});
}
function taskCard(t,full){
 const od=t.status!=='done'&&t.due<todayStr(),isClient=mode()==='client';
 const b=!isClient&&canEdit(t);
 const i=STK.indexOf(t.status);
 return '<div class="task"><div class="row"><b>'+esc(t.title)+'</b><span class="sp"></span>'+(t.demo?'<span class="tag demo">تجريبي</span>':'')+(t.needsDecision&&!isClient?'<span class="tag bad">قرار المالك</span>':'')+'</div>'+
 '<div class="mut">'+esc(t.project)+(isClient?'':' · المسؤول: '+esc(pname(t.ownerId)))+' · الموعد: '+esc(t.due)+(od?' <span class="tag bad">متأخرة</span>':'')+' · <span class="tag">'+ST[t.status]+'</span></div>'+
 '<div class="mut">المخرج: '+esc(t.deliverable||'—')+'</div>'+
 (full&&!isClient&&t.history.length?'<div class="mut" style="margin-top:4px">'+t.history.slice(-4).map(h=>'• '+esc(h.text)).join('<br>')+'</div>':'')+
 (b?'<div class="row" style="margin-top:6px">'+
  (i>0?'<button class="b" data-act="st" data-id="'+t.id+'" data-v="'+STK[i-1]+'">→ '+ST[STK[i-1]]+'</button>':'')+
  (i<3?'<button class="b p" data-act="st" data-id="'+t.id+'" data-v="'+STK[i+1]+'">'+ST[STK[i+1]]+' ←</button>':'')+
  '<button class="b" data-act="ho" data-id="'+t.id+'">تسليم</button><button class="b" data-act="et" data-id="'+t.id+'">تعديل</button>'+
  (((person(t.ownerId)||{}).type==='ai'&&aiConnected())?'<button class="b" data-act="airun" data-id="'+t.id+'">⚡ نفّذ بالوكيل</button>':'')+'</div>':'')+'</div>';
}

/* ---------- tabs ---------- */
function tabsFor(){
 if(mode()==='client')return[['tasks','مشروعي']];
 const a=[['live','النشاط'],['today','اليوم'],['tasks','المهام'],['team','الفريق']];
 if(mode()==='owner'){if(S.sales)a.push(['leads','العملاء المحتملين']);a.push(['settings','الإعدادات'])}
 return a}
function render(){
 document.documentElement.style.setProperty('--acc',S.accent);
 $('#title').textContent=S.company;$('#entername').textContent=S.company;
 const va=$('#viewas');
 va.innerHTML='<option value="owner|">عرض: المالك</option>'+S.people.filter(p=>!p.owner).map(p=>'<option value="member|'+p.id+'">عرض كـ: '+esc(p.name)+'</option>').join('')+S.clients.map(c=>'<option value="client|'+c.id+'">عرض كعميل: '+esc(c.name)+'</option>').join('');
 va.value=S.view.mode+'|'+(S.view.id||'');
 if(va.value!==S.view.mode+'|'+(S.view.id||'')){S.view={mode:'owner',id:null};va.value='owner|'}
 const ts=tabsFor();if(!ts.find(x=>x[0]===tab))tab=ts[0][0];
 $('#tabs').innerHTML=ts.map(x=>'<button data-tab="'+x[0]+'" class="'+(x[0]===tab?'on':'')+'">'+x[1]+'</button>').join('');
 const c=$('#content');
 c.innerHTML=({live:vLive,today:vToday,tasks:vTasks,team:vTeam,leads:vLeads,settings:vSettings})[tab]();
 buildNav();if(window.OFFICE)OFFICE.rebuild();
}
function vToday(){
 const v=visibleTasks().filter(t=>t.status!=='done'),T=todayStr();
 const late=v.filter(t=>t.due<T),now=v.filter(t=>t.due===T),dec=v.filter(t=>t.needsDecision||t.status==='review');
 const sec=(h,a)=>'<div class="card"><h3>'+h+' ('+a.length+')</h3>'+(a.length?a.map(t=>taskCard(t)).join(''):'<div class="mut">لا يوجد</div>')+'</div>';
 return '<div class="stat"><div><strong>'+late.length+'</strong>متأخر</div><div><strong>'+now.length+'</strong>اليوم</div><div><strong>'+dec.length+'</strong>ينتظر قرار</div></div>'+sec('المتأخر',late)+sec('المطلوب اليوم',now)+sec('ينتظر قرار المالك / المراجعة',dec);
}
function vTasks(){
 const v=visibleTasks();
 let h=mode()==='client'?'<div class="mut" style="margin-bottom:6px">تشوف مشروعك ومخرجاتك فقط.</div>':'<div class="row" style="margin-bottom:8px">'+(mode()==='owner'?'<button class="b p" data-act="nt">+ مهمة جديدة</button>':'')+'<span class="mut">'+v.length+' مهمة</span></div>';
 STK.forEach(k=>{const a=v.filter(t=>t.status===k);h+='<div class="kcol"><h4>'+ST[k]+' ('+a.length+')</h4>'+a.map(t=>taskCard(t,true)).join('')+'</div>'});
 return h}
function aiPanel(p){
 if(!aiConnected())return '<div class="card" style="margin-top:8px;background:#fff8e6;border-color:#f3dc9c">وكيل AI غير مربوط بخدمة تنفيذ.</div>';
 return '<div class="card" style="margin-top:8px;background:#eefbf3;border-color:#bfe8cf">'+
 '<div class="row"><span class="tag ok">متصل</span><b>وكيل AI شغال فعلاً</b></div>'+
 '<div class="mut" style="margin:4px 0">اكتب طلبك والوكيل هيجهّز مسودة أو خطوات. الناتج مسودة بتحتاج مراجعتك، ومفيش حاجة بتتبعت بره التطبيق.</div>'+
 '<div class="row"><input type="text" id="ai-ask" placeholder="مثال: جهّز مسودة رد على عميل" style="flex:1;min-width:140px;font:inherit;padding:7px;border:1px solid var(--line);border-radius:8px"><button class="b p" data-act="aichat" data-id="'+p.id+'">نفّذ</button></div>'+
 '<div class="row" style="margin-top:4px"><button class="b" data-act="aichat" data-id="'+p.id+'" data-q="لخّص وضع القسم النهاردة من المهام الحالية">لخّص الوضع</button><button class="b" data-act="aichat" data-id="'+p.id+'" data-q="اقترح 3 خطوات عملية للقسم هالأسبوع">اقترح خطوات</button></div>'+
 '<div id="ai-out" style="margin-top:6px"></div></div>';
}
async function aiRun(pid,msg,task){
 const p=person(pid);if(!p)return;
 const out=task?$('#ai-task-out'):$('#ai-out');
 if(out)out.innerHTML='<div class="mut">الوكيل بيشتغل… (أول طلب ممكن ياخد ثواني)</div>';
 const sys='أنت '+p.name+'، '+p.title+' في شركة "'+S.company+'". مسؤول عن قسم '+p.depts.map(x=>(dept(x)||{}).name).join('، ')+'. مسؤولياتك: '+(p.resp||'-')+'. بتسلّم لـ: '+(p.delivers||'-')+'. رد بالعربية بلهجة مصرية بسيطة وواضحة، عملي ومختصر، وجهّز مسودة قابلة للاستخدام أو خطوات مرقمة. متدّعيش إنك نفذت أي إجراء خارجي أو بعتت حاجة.';
 const open=S.tasks.filter(t=>t.status!=='done').map(t=>'- '+t.title+' ('+ST[t.status]+'، مسؤول: '+pname(t.ownerId)+'، موعد: '+t.due+')').join('\n');
 const prompt=(task?('المهمة: '+task.title+'\nالمشروع: '+task.project+'\nالمخرج المطلوب: '+(task.deliverable||'-')+'\nالموعد: '+task.due+'\n\nجهّز مسودة المخرج المطلوب كاملة، ولو المخرج مش نصي حط خطة تنفيذ مرقمة.'):('المهام المفتوحة في الشركة:\n'+open+'\n\nطلب المالك: '+msg));
 try{
  const r=await fetch(AI_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({system:sys,prompt})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.error)throw new Error(j.error||('HTTP '+r.status));
  const txt=j.text||'';
  window._lastAI={text:txt,taskId:task?task.id:null,pid};
  if(out)out.innerHTML='<div class="card" style="background:#fff;margin:6px 0"><div class="mut">مسودة الوكيل — بتحتاج مراجعتك قبل الاعتماد:</div><div style="white-space:pre-wrap;margin-top:4px">'+esc(txt)+'</div>'+
   (task?'<div class="row" style="margin-top:6px"><button class="b p" data-act="aisave" data-id="'+task.id+'">سجّل في سجل المهمة وانقلها للمراجعة</button></div>':'')+
   '<div class="row" style="margin-top:6px"><button class="b" data-act="aicopy">نسخ النص</button></div></div>';
 }catch(e){if(out)out.innerHTML='<div class="tag bad">الوكيل مش قادر يرد دلوقتي: '+esc(e.message)+' — جرّب تاني بعد شوية.</div>'}
}
function personCard(p){
 const ts=S.tasks.filter(t=>t.ownerId===p.id&&t.status!=='done');
 const last=Math.max(p.updated||0,...S.tasks.filter(t=>t.ownerId===p.id).map(t=>t.updated||0));
 const a=AV[p.avail]||AV.away;
 return '<div class="row"><span class="dot" style="background:'+a[1]+';width:14px;height:14px"></span><b style="font-size:17px">'+esc(p.name)+'</b><span class="tag">'+TYPE[p.type]+'</span>'+(p.demo?'<span class="tag demo">تجريبي</span>':'')+'</div>'+
 '<div class="mut">'+esc(p.title)+' · '+p.depts.map(x=>esc((dept(x)||{}).name)).join('، ')+'</div>'+
 (p.type==='ai'?aiPanel(p):'')+
 '<div style="margin-top:8px"><b>المسؤوليات:</b> '+esc(p.resp||'—')+'</div>'+
 '<div><b>بيسلّم لـ:</b> '+esc(p.delivers||'—')+'</div>'+
 '<div><b>الحالة (تُضبط يدويًا):</b> '+a[0]+'</div>'+
 '<div><b>آخر تحديث:</b> '+new Date(last).toLocaleString('ar-EG')+'</div>'+
 '<div style="margin-top:8px"><b>المهام الحالية ('+ts.length+'):</b></div>'+(ts.length?ts.map(t=>taskCard(t)).join(''):'<div class="mut">لا مهام حالية</div>');
}
function showPerson(id){
 const p=person(id);if(!p)return;
 const own=mode()==='owner';
 let b='';
 if(own){b='<button class="b p" data-act="avail" data-id="'+id+'">تغيير الحالة</button><button class="b" data-act="newtask" data-id="'+id+'">+ مهمة له</button>'}
 info(personCard(p),b);bindSheet();
}
function showDept(id){
 const d=dept(id);if(!d)return;
 const ps=S.people.filter(p=>p.depts.includes(id));
 const ts=visibleTasks().filter(t=>(person(t.ownerId)||{depts:[]}).depts.includes(id)&&t.status!=='done');
 info('<div class="row"><span class="dot" style="background:'+d.color+';width:14px;height:14px"></span><b style="font-size:17px">قسم '+esc(d.name)+'</b></div><div style="margin-top:6px"><b>المسؤولون:</b> '+(ps.map(p=>'<a href="#" data-act="pp" data-id="'+p.id+'">'+esc(p.name)+'</a>').join('، ')||'—')+'</div><div style="margin-top:8px"><b>مهام القسم ('+ts.length+')</b></div>'+(ts.map(t=>taskCard(t)).join('')||'<div class="mut">لا مهام</div>'));bindSheet();
}
function vTeam(){
 let h='';
 S.depts.forEach(d=>{
  const ps=S.people.filter(p=>p.depts.includes(d.id));
  h+='<div class="card"><h3><span class="dot" style="background:'+d.color+'"></span>'+esc(d.name)+'</h3>'+(ps.map(p=>'<div class="row" style="padding:5px 0"><span class="dot" style="background:'+(AV[p.avail]||AV.away)[1]+'"></span><a href="#" data-act="pp" data-id="'+p.id+'">'+esc(p.name)+'</a><span class="mut">'+TYPE[p.type]+'</span>'+(p.demo?'<span class="tag demo">تجريبي</span>':'')+'</div>').join('')||'<div class="mut">لا أحد</div>')+'</div>'});
 return h}
function vLeads(){
 let h='<button class="b p" data-act="nl" style="margin-bottom:8px">+ عميل محتمل</button>';
 h+=S.leads.map(l=>'<div class="card"><div class="row"><b>'+esc(l.name)+'</b><span class="sp"></span>'+(l.demo?'<span class="tag demo">تجريبي</span>':'')+'<span class="tag">'+esc(l.stage)+'</span></div><div class="mut">آخر تواصل: '+esc(l.last||'—')+'</div><div>الإجراء التالي: '+esc(l.next||'—')+' <span class="mut">('+esc(l.nextDate||'—')+')</span></div><div class="row" style="margin-top:6px"><button class="b" data-act="el" data-id="'+l.id+'">تعديل</button><button class="b d" data-act="dl" data-id="'+l.id+'">حذف</button></div></div>').join('')||'<div class="mut">لا يوجد</div>';
 return h}
function vSettings(){
 const integ=[['التقويم',0],['CRM',0],['إدارة المهام الخارجية',0],['الملفات',0],['واتساب / رسائل',0],['ربط وكلاء AI بتنفيذ فعلي',aiConnected()?1:0],['نشر محتوى',0]];
 return '<div class="card"><h3>الشركة</h3><div class="row"><button class="b" data-act="co">اسم الشركة واللون</button><label class="row"><input type="checkbox" data-act="sales" '+(S.sales?'checked':'')+'> قسم المبيعات والعملاء المحتملين</label></div></div>'+
 '<div class="card"><h3>الأقسام</h3>'+S.depts.map((d,i)=>'<div class="row" style="padding:4px 0"><span class="dot" style="background:'+d.color+'"></span>'+esc(d.name)+(d.demo?' <span class="tag demo">تجريبي</span>':'')+'<span class="sp"></span><button class="b" data-act="dup" data-id="'+d.id+'">▲</button><button class="b" data-act="ddown" data-id="'+d.id+'">▼</button><button class="b" data-act="ed" data-id="'+d.id+'">تعديل</button><button class="b d" data-act="dd" data-id="'+d.id+'">حذف</button></div>').join('')+'<button class="b p" data-act="nd" style="margin-top:6px">+ قسم</button></div>'+
 '<div class="card"><h3>الأشخاص والوكلاء</h3>'+S.people.map(p=>'<div class="row" style="padding:4px 0"><span>'+esc(p.name)+'</span><span class="tag">'+TYPE[p.type]+'</span>'+(p.demo?'<span class="tag demo">تجريبي</span>':'')+'<span class="sp"></span><button class="b" data-act="ep" data-id="'+p.id+'">تعديل</button>'+(p.owner?'':'<button class="b d" data-act="dp" data-id="'+p.id+'">حذف</button>')+'</div>').join('')+'<button class="b p" data-act="np" style="margin-top:6px">+ إضافة عضو فريق</button></div>'+
 '<div class="card"><h3>عملاء البوابة</h3>'+S.clients.map(c=>'<div class="row" style="padding:4px 0">'+esc(c.name)+' · '+esc(c.project)+'<span class="sp"></span><button class="b d" data-act="dc" data-id="'+c.id+'">حذف</button></div>').join('')+'<button class="b" data-act="nc" style="margin-top:6px">+ عميل</button><div class="mut">العميل يشوف مشروعه ومخرجاته فقط (جرّبه من قائمة "عرض كـ").</div></div>'+
 '<div class="card"><h3>التكاملات</h3>'+integ.map(i=>'<div class="row toggle"><input type="checkbox" disabled'+(i[1]?' checked':'')+'> '+i[0]+' <span class="tag '+(i[1]?'ok':'')+'">'+(i[1]?'متصل (نموذج مجاني)':'غير متصل')+'</span></div>').join('')+'<div class="mut">وكلاء الـ AI بيشتغلوا بنموذج مجاني (Cloudflare Workers AI) بحد استخدام يومي. غير كده لا شيء يُرسل أو يُنشر أو يتغير خارج هذا التطبيق.</div></div>'+
 '<div class="card"><h3>البيانات</h3><div class="mut">محفوظة في متصفح هذا الجهاز فقط (localStorage). للنقل بين الأجهزة: تصدير ثم استيراد.</div><div class="row" style="margin-top:6px"><button class="b" data-act="exp">تصدير</button><button class="b" data-act="imp">استيراد</button><button class="b d" data-act="deldemo">حذف البيانات التجريبية</button><button class="b d" data-act="reset">إعادة ضبط كاملة</button></div></div>';
}

/* ---------- forms for settings ---------- */
function deptOpts(){return S.depts.map(d=>[d.id,d.name])}
function editPerson(id){
 const p=id?person(id):{name:'',title:'',type:'ai',depts:[S.depts[0]&&S.depts[0].id],resp:'',delivers:'',avail:'ready'};
 openForm(id?'تعديل':'عضو جديد',[
  {k:'name',l:'الاسم',v:p.name},{k:'title',l:'المسمى',v:p.title},
  {k:'type',l:'النوع',t:'select',v:p.type,o:[['human','موظف حقيقي له حساب'],['avatar','شخصية افتراضية للعرض'],['ai','مساعد AI']]},
  {k:'depts',l:'الأقسام / الأدوار (ممكن أكتر من واحد)',t:'checks',v:p.depts,o:deptOpts()},
  {k:'resp',l:'المسؤوليات',t:'area',v:p.resp},{k:'delivers',l:'بيسلّم لمين',v:p.delivers},
  {k:'avail',l:'الحالة (يدوي)',t:'select',v:p.avail,o:Object.keys(AV).map(k=>[k,AV[k][0]])}],o=>{
  if(!o.name){alert('اكتب الاسم');return false}
  if(!o.depts.length){alert('اختار قسم واحد على الأقل');return false}
  if(id)Object.assign(p,o,{updated:Date.now()});else S.people.push(Object.assign(o,{id:uid('p'),demo:0,updated:Date.now()}));
  save();render()});
}
function bindSheet(){$('#sheet').querySelectorAll('[data-act]').forEach(el=>el.onclick=ev=>{ev.preventDefault();act(el)})}
function act(el){
 const a=el.dataset.act,id=el.dataset.id;
 if(a==='autotog'){S.auto.on=S.auto.on?0:1;save();return refreshLive()}
 if(a==='st'){closeModal();return setStatus(id,el.dataset.v)}
 if(a==='ho'){closeModal();return handoff(id)}
 if(a==='et')return editTask(id);
 if(a==='nt')return editTask();
 if(a==='pp'){closeModal();return showPerson(id)}
 if(a==='aichat'){const q=el.dataset.q||(($('#ai-ask')||{}).value||'').trim();if(!q)return alert('اكتب طلبك الأول');return aiRun(id,q,null)}
 if(a==='airun'){const t=S.tasks.find(x=>x.id===id);if(!t)return;info('<b style="font-size:17px">⚡ تنفيذ بالوكيل: '+esc(pname(t.ownerId))+'</b>'+taskCard(t,false)+'<div id="ai-task-out"></div>','');aiRun(t.ownerId,null,t);return}
 if(a==='aisave'){const t=S.tasks.find(x=>x.id===id);if(!t||!window._lastAI||window._lastAI.taskId!==id)return;log(t,'مسودة وكيل AI ('+pname(window._lastAI.pid)+'):\n'+window._lastAI.text.slice(0,1500));if(t.status!=='review'&&t.status!=='done'){log(t,'الحالة: '+ST[t.status]+' ← بانتظار المراجعة (مسودة AI جاهزة)');t.status='review'}touchPerson(t.ownerId);save();closeModal();render();return}
 if(a==='aicopy'){if(window._lastAI&&navigator.clipboard)navigator.clipboard.writeText(window._lastAI.text);return}
 if(a==='avail'){const p=person(id);const k=Object.keys(AV);p.avail=k[(k.indexOf(p.avail)+1)%k.length];p.updated=Date.now();save();render();return showPerson(id)}
 if(a==='newtask'){closeModal();return editTask()}
 if(a==='sales'){S.sales=el.checked;save();return render()}
 if(a==='co')return openForm('الشركة',[{k:'company',l:'الاسم',v:S.company},{k:'accent',l:'اللون (مثال #2f6fed)',v:S.accent}],o=>{if(o.company)S.company=o.company;if(/^#[0-9a-fA-F]{6}$/.test(o.accent))S.accent=o.accent;save();render()});
 if(a==='nd'||a==='ed'){const d=id?dept(id):{name:'',color:'#2f6fed'};return openForm('قسم',[{k:'name',l:'الاسم',v:d.name},{k:'color',l:'اللون (#rrggbb)',v:d.color}],o=>{if(!o.name)return false;if(!/^#[0-9a-fA-F]{6}$/.test(o.color))o.color='#2f6fed';if(id)Object.assign(d,o);else S.depts.push(Object.assign(o,{id:uid('d'),demo:0}));save();render()})}
 if(a==='dd'){if(S.depts.length<2)return alert('لازم قسم واحد على الأقل');if(confirm('حذف القسم؟ الأشخاص بيتشالوا منه.')){S.depts=S.depts.filter(d=>d.id!==id);S.people.forEach(p=>{p.depts=p.depts.filter(x=>x!==id);if(!p.depts.length)p.depts=[S.depts[0].id]});save();render()}return}
 if(a==='dup'||a==='ddown'){const i=S.depts.findIndex(d=>d.id===id),j=a==='dup'?i-1:i+1;if(j>=0&&j<S.depts.length){[S.depts[i],S.depts[j]]=[S.depts[j],S.depts[i]];save();render()}return}
 if(a==='np')return editPerson();
 if(a==='ep')return editPerson(id);
 if(a==='dp'){if(confirm('حذف؟ مهامه بتفضل من غير مسؤول وهتتنقل للمالك.')){S.tasks.forEach(t=>{if(t.ownerId===id)t.ownerId=S.people[0].id});S.people=S.people.filter(p=>p.id!==id);if(S.view.id===id)S.view={mode:'owner',id:null};save();render()}return}
 if(a==='nc')return openForm('عميل',[{k:'name',l:'الاسم'},{k:'project',l:'اسم المشروع (يجب أن يطابق مشروع المهام)'}],o=>{if(!o.name||!o.project)return false;S.clients.push(Object.assign(o,{id:uid('c'),demo:0}));save();render()});
 if(a==='dc'){S.clients=S.clients.filter(c=>c.id!==id);save();return render()}
 if(a==='nl'||a==='el'){const l=id?S.leads.find(x=>x.id===id):{name:'',stage:STAGES[0],last:todayStr(0),next:'',nextDate:todayStr(1)};return openForm('عميل محتمل',[{k:'name',l:'الاسم',v:l.name},{k:'stage',l:'المرحلة',t:'select',v:l.stage,o:STAGES.map(s=>[s,s])},{k:'last',l:'آخر تواصل',t:'date',v:l.last},{k:'next',l:'الإجراء التالي',v:l.next},{k:'nextDate',l:'موعده',t:'date',v:l.nextDate}],o=>{if(!o.name)return false;if(id)Object.assign(l,o);else S.leads.push(Object.assign(o,{id:uid('l'),demo:0}));save();render()})}
 if(a==='dl'){S.leads=S.leads.filter(l=>l.id!==id);save();return render()}
 if(a==='exp'){const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});const u=document.createElement('a');u.href=URL.createObjectURL(b);u.download='virtual-office.json';u.click();return}
 if(a==='imp')return openForm('استيراد',[{k:'json',l:'الصق محتوى ملف التصدير',t:'area'}],o=>{try{const n=JSON.parse(o.json);if(!n.depts||!n.people||!n.tasks)throw 0;S=n;save();render()}catch(e){alert('ملف غير صالح');return false}});
 if(a==='deldemo'){if(confirm('حذف كل العناصر المعلّمة تجريبي؟')){S.tasks=S.tasks.filter(t=>!t.demo);S.leads=S.leads.filter(l=>!l.demo);S.clients=S.clients.filter(c=>!c.demo);S.people=S.people.filter(p=>!p.demo);S.depts=S.depts.filter(d=>!d.demo);if(!S.depts.length)S.depts=[{id:uid('d'),name:'قسم جديد',color:'#2f6fed',demo:0}];S.people.forEach(p=>{p.depts=p.depts.filter(x=>dept(x));if(!p.depts.length)p.depts=[S.depts[0].id]});S.view={mode:'owner',id:null};save();render()}return}
 if(a==='reset'){if(confirm('مسح كل البيانات والرجوع للنسخة التجريبية؟')){localStorage.removeItem(KEY);S=seed();save();render()}return}
}
document.addEventListener('click',e=>{
 const tb=e.target.closest('[data-tab]');if(tb){tab=tb.dataset.tab;return render()}
 const el=e.target.closest('#content [data-act]');if(el){if(el.type!=='checkbox')e.preventDefault();act(el);if(el.dataset.act==='pp')return}
 const sh=e.target.closest('#sheet [data-act]');if(sh&&!sh.onclick){e.preventDefault();act(sh)}
});
$('#viewas').onchange=e=>{const[m,i]=e.target.value.split('|');S.view={mode:m,id:i||null};save();render()};
function setLayout(m){document.body.classList.toggle('only3d',m==='3');document.body.classList.toggle('only2d',m==='2');['v3','v2','vb'].forEach(x=>$('#'+x).classList.remove('on'));$('#'+({3:'v3',2:'v2',b:'vb'})[m]).classList.add('on');setTimeout(()=>window.OFFICE&&OFFICE.resize(),50)}
$('#v3').onclick=()=>setLayout('3');$('#v2').onclick=()=>setLayout('2');$('#vb').onclick=()=>setLayout('b');
setLayout('b');

/* ---------- 3D office ---------- */
const PLACES=()=>{
 const pl=[{id:'reception',name:'الاستقبال',pos:[0,6,12],look:[0,1,3]}];
 S.depts.forEach((d,i)=>pl.push({id:'dept:'+d.id,name:d.name,pos:zoneC(i).map((v,k)=>k===1?5.5:k===2?v+6.5:v),look:[zoneC(i)[0],1,zoneC(i)[2]]}));
 pl.push({id:'meeting',name:'غرفة الاجتماعات',pos:[16,7,8],look:[13,0,-1]},{id:'board',name:'لوحة المهام',pos:[0,5,-1],look:[0,3.5,-13]},{id:'all',name:'نظرة عامة',pos:[0,16,20],look:[0,0,0]});
 return pl};
function zoneC(i){const cols=3,r=Math.floor(i/cols),c=i%cols;return[-7+c*7,0,-4+r*7]}
(function(){
 let ok=false,renderer,scene,camera,dyn,clickables=[],cv;
 const stage=$('#stage');
 try{
  const t=document.createElement('canvas');if(!(t.getContext('webgl2')||t.getContext('webgl')))throw 0;
  renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ok=true
 }catch(e){}
 if(!ok){stage.innerHTML='<div style="padding:20px;text-align:center">الجهاز مش بيدعم 3D. استخدم لوحة 2D.</div>';window.OFFICE={rebuild(){},resize(){}};return}
 cv=renderer.domElement;stage.insertBefore(cv,stage.firstChild);
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 scene=new THREE.Scene();scene.background=new THREE.Color(0xdfe6f2);scene.fog=new THREE.Fog(0xdfe6f2,40,90);
 camera=new THREE.PerspectiveCamera(55,1,.1,200);
 scene.add(new THREE.HemisphereLight(0xffffff,0x8899aa,.95));
 const sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(10,20,12);scene.add(sun);
 const floor=new THREE.Mesh(new THREE.BoxGeometry(34,.4,26),new THREE.MeshLambertMaterial({color:0xf3f1ec}));floor.position.set(3,-.2,-1);scene.add(floor);
 const wallM=new THREE.MeshLambertMaterial({color:0xffffff});
 const back=new THREE.Mesh(new THREE.BoxGeometry(34,7,.4),wallM);back.position.set(3,3.5,-14);scene.add(back);
 const left=new THREE.Mesh(new THREE.BoxGeometry(.4,7,26),wallM);left.position.set(-14,3.5,-1);scene.add(left);
 function label(txt,color,scale){
  const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');
  g.fillStyle=color||'rgba(16,24,40,.85)';const w=Math.min(500,40+txt.length*26);g.beginPath();g.roundRect?g.roundRect((512-w)/2,8,w,80,24):g.rect((512-w)/2,8,w,80);g.fill();
  g.fillStyle='#fff';g.font='bold 44px system-ui,Tahoma,Arial';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText(txt,256,50,w-24);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(scale||3.4,(scale||3.4)*96/512,1);s.renderOrder=5;return s}
 const mk=(geo,col,x,y,z)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:col}));m.position.set(x,y,z);return m};
 function build(){
  if(dyn)scene.remove(dyn);dyn=new THREE.Group();clickables=[];
  // reception
  const rg=new THREE.Group();rg.add(mk(new THREE.BoxGeometry(5,1,1.4),0x344054,0,.5,5));const rl=label('الاستقبال');rl.position.set(0,2.2,5);rg.add(rl);rg.userData={kind:'reception'};dyn.add(rg);rg.traverse(o=>o.isMesh&&(o.userData.root=rg));clickables.push(rg);
  // departments
  S.depts.forEach((d,i)=>{
   const c=zoneC(i),g=new THREE.Group();g.userData={kind:'dept',id:d.id};
   const col=new THREE.Color(d.color);
   g.add(mk(new THREE.BoxGeometry(6.4,.1,6.4),col.clone().lerp(new THREE.Color(0xffffff),.55),c[0],.05,c[2]));
   const lb=label(d.name,d.color);lb.position.set(c[0],3.6,c[2]-2.6);g.add(lb);
   dyn.add(g);g.traverse(o=>o.isMesh&&(o.userData.root=g));clickables.push(g);
   const ps=S.people.filter(p=>p.depts[0]===d.id);
   ps.forEach((p,k)=>{
    const px=c[0]-1.6+(k%3)*1.7,pz=c[2]+(Math.floor(k/3))*2.2-.4;
    const desk=mk(new THREE.BoxGeometry(1.4,.8,.8),0x8a6d4b,px,.4,pz+.6);dyn.add(desk);
    const pg=new THREE.Group();pg.userData={kind:'person',id:p.id};
    const bodyCol=p.type==='ai'?0x5b6b8c:p.type==='human'?0x2d3748:0x9aa5b8;
    pg.add(mk(new THREE.CylinderGeometry(.35,.45,1.1,14),bodyCol,0,.8,0));
    pg.add(mk(new THREE.SphereGeometry(.34,16,12),p.type==='ai'?0xbfd4ff:0xf1c9a5,0,1.7,0));
    if(p.type==='ai'){pg.add(mk(new THREE.BoxGeometry(.7,.14,.3),0x1c2433,0,1.75,.25));const an=mk(new THREE.CylinderGeometry(.03,.03,.4,6),0x1c2433,0,2.2,0);pg.add(an);pg.add(mk(new THREE.SphereGeometry(.08,8,8),0xff5555,0,2.45,0))}
    const av=(AV[p.avail]||AV.away)[1];
    const ring=mk(new THREE.TorusGeometry(.5,.07,8,24),new THREE.Color(av).getHex(),0,.1,0);ring.rotation.x=Math.PI/2;pg.add(ring);
    const nl=label(p.name,null,2.2);nl.position.set(0,2.9,0);pg.add(nl);
    pg.position.set(px,0,pz-.2);dyn.add(pg);pg.traverse(o=>{if(o.isMesh||o.isSprite)o.userData.root=pg});clickables.push(pg);
   });
  });
  // meeting room (glass)
  const mg=new THREE.Group();mg.userData={kind:'meeting'};
  const glass=new THREE.MeshLambertMaterial({color:0x9bd1ff,transparent:true,opacity:.35});
  const gb=new THREE.Mesh(new THREE.BoxGeometry(8,3.2,7),glass);gb.position.set(14,1.6,-1);mg.add(gb);
  mg.add(mk(new THREE.CylinderGeometry(2.2,2.2,.15,24),0x7b5e3b,14,.9,-1));
  for(let k=0;k<6;k++){const a=k/6*Math.PI*2;mg.add(mk(new THREE.BoxGeometry(.6,.6,.6),0x445,14+Math.cos(a)*2.9,.3,-1+Math.sin(a)*2.9))}
  const ml=label('غرفة الاجتماعات');ml.position.set(14,4.2,-1);mg.add(ml);dyn.add(mg);mg.traverse(o=>o.isMesh&&(o.userData.root=mg));clickables.push(mg);
  // task board
  const bg=new THREE.Group();bg.userData={kind:'board'};
  bg.add(mk(new THREE.BoxGeometry(11,4,.2),0xffffff,0,3.6,-13.7));bg.add(mk(new THREE.BoxGeometry(11.3,4.3,.1),0x344054,0,3.6,-13.8));
  STK.forEach((k,i)=>{const n=S.tasks.filter(t=>t.status===k).length;const x=-4.1+i*2.75;
   bg.add(mk(new THREE.BoxGeometry(2.4,3.4,.05),[0xe8eefc,0xfff3d6,0xffe3e3,0xdff7ea][i],x,3.6,-13.55));
   const l=label(ST[k]+' · '+n,null,2.6);l.position.set(x,5.2,-13.4);bg.add(l);
   for(let j=0;j<Math.min(n,4);j++)bg.add(mk(new THREE.BoxGeometry(1.8,.5,.06),0xffffff,x,4.3-j*.7,-13.5));});
  dyn.add(bg);bg.traverse(o=>o.isMesh&&(o.userData.root=bg));clickables.push(bg);
  scene.add(dyn);
 }
 /* camera */
 let tgt=new THREE.Vector3(0,1,0),th=0,ph=.9,rad=28,anim=null;
 function applyCam(){camera.position.set(tgt.x+rad*Math.sin(th)*Math.cos(ph),tgt.y+rad*Math.sin(ph),tgt.z+rad*Math.cos(th)*Math.cos(ph));camera.lookAt(tgt)}
 function flyTo(pos,look){
  const ft=new THREE.Vector3(...look),fp=new THREE.Vector3(...pos);
  const d=fp.clone().sub(ft);const r=d.length(),nph=Math.asin(d.y/r),nth=Math.atan2(d.x,d.z);
  anim={t:0,from:{tgt:tgt.clone(),th,ph,rad},to:{tgt:ft,th:nth,ph:nph,rad:r}}}
 function step(){
  if(anim){anim.t=Math.min(1,anim.t+.04);const e=anim.t<.5?2*anim.t*anim.t:1-Math.pow(-2*anim.t+2,2)/2;
   tgt.lerpVectors(anim.from.tgt,anim.to.tgt,e);th=anim.from.th+(anim.to.th-anim.from.th)*e;ph=anim.from.ph+(anim.to.ph-anim.from.ph)*e;rad=anim.from.rad+(anim.to.rad-anim.from.rad)*e;if(anim.t>=1)anim=null}
  applyCam();renderer.render(scene,camera);requestAnimationFrame(step)}
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;camera.fov=w/h<1?78:55;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 addEventListener('resize',resize);new ResizeObserver(resize).observe(stage);
 /* input */
 const pts=new Map();let moved=0,lastD=0,down=null;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;down={x:e.clientX,y:e.clientY};anim=null});
 cv.addEventListener('pointermove',e=>{
  const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(pts.size===1){th-=dx*.006;ph=Math.max(.15,Math.min(1.4,ph+dy*.006));moved+=Math.abs(dx)+Math.abs(dy)}
  else if(pts.size===2){const a=[...pts.values()];const d0=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);p.x=e.clientX;p.y=e.clientY;const b=[...pts.values()];const d1=Math.hypot(b[0].x-b[1].x,b[0].y-b[1].y);rad=Math.max(5,Math.min(45,rad*d0/Math.max(d1,1)));moved+=10;return}
  p.x=e.clientX;p.y=e.clientY});
 cv.addEventListener('pointerup',e=>{pts.delete(e.pointerId);if(moved<8&&down)pick(e.clientX,e.clientY)});
 cv.addEventListener('pointercancel',e=>pts.delete(e.pointerId));
 cv.addEventListener('wheel',e=>{e.preventDefault();rad=Math.max(5,Math.min(45,rad*(1+e.deltaY*.001)))},{passive:false});
 const ray=new THREE.Raycaster();
 function pick(x,y){
  const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1),camera);
  const objs=[];dyn.traverse(o=>{if(o.userData.root)objs.push(o)});
  const hits=ray.intersectObjects(objs,false);
  for(const h of hits){const g=h.object.userData.root.userData;
   if(g.kind==='person'){showPerson(g.id);return}
   if(g.kind==='dept'){showDept(g.id);return}
   if(g.kind==='board'){tab='tasks';render();return}
   if(g.kind==='meeting'){const rv=visibleTasks().filter(t=>t.status==='review'||t.needsDecision);info('<b style="font-size:17px">غرفة الاجتماعات</b><div class="mut">مهام المراجعة والقرارات ('+rv.length+')</div>'+(rv.map(t=>taskCard(t)).join('')||'<div class="mut">لا يوجد</div>'));bindSheet();return}
   if(g.kind==='reception'){const T=todayStr(),v=S.tasks.filter(t=>t.status!=='done');info('<b style="font-size:17px">'+esc(S.company)+'</b><div>المهام المفتوحة: '+v.length+' · المتأخرة: '+v.filter(t=>t.due<T).length+'</div><div>الفريق: '+S.people.length+' · الأقسام: '+S.depts.length+'</div><div class="mut" style="margin-top:6px">'+(aiConnected()?'وكلاء الـ AI متصلين وشغالين فعلاً: اضغط على أي وكيل، اكتب طلبك، أو نفّذ مهمة من مهامه بزر "⚡ نفّذ بالوكيل".':'الوكلاء AI معرّفون لأقسامهم لكن غير مربوطين بتنفيذ فعلي.')+'</div>');return}
  }}
 window.OFFICE={screenOf(id){let r=null;dyn.traverse(o=>{if(o.userData&&o.userData.kind==='person'&&o.userData.id===id){const v=new THREE.Vector3();o.getWorldPosition(v);v.y+=1.2;v.project(camera);const b=cv.getBoundingClientRect();r={x:b.left+(v.x+1)/2*b.width,y:b.top+(1-v.y)/2*b.height}}});return r},rebuild:build,resize,fly:flyTo,state:()=>({th,ph,rad})};
 build();resize();th=.5;ph=.8;rad=34;step();
 window.flyPlace=id=>{const p=PLACES().find(x=>x.id===id);if(p)flyTo(p.pos,p.look)};
})();
function buildNav(){const n=$('#nav');if(!n)return;n.innerHTML=PLACES().map(p=>'<button data-place="'+esc(p.id)+'">'+esc(p.name)+'</button>').join('')}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('[data-place]');if(b&&window.flyPlace)flyPlace(b.dataset.place)});
$('#enterbtn').onclick=()=>{$('#enter').style.display='none';S.entered=true;if(window.flyPlace)flyPlace('reception')};
if(S.entered)$('#enter').style.display='none';
/* ---------- live activity (self-updating) ---------- */
(function liveMigrate(){
 if(S.live1)return;
 const at=(h,m)=>new Date('2026-12-09T'+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':00+03:00').getTime();
 S.feed=S.feed||[];
 const ev=(ts,pid,txt)=>S.feed.push({ts:ts,pid:pid,text:txt});
 ev(at(23,46),'p_a4','درس كورسات Google Skillshop وMeta Blueprint المجانية (أساسيات التسويق الرقمي)');
 ev(at(23,46),'p_a3','درس Canva Design School وإدراك (أساسيات التصميم): التسلسل البصري، التباين، 60-30-10');
 ev(at(23,47),'p_a1','درس HubSpot Academy (استراتيجية التسويق وخطوات الإدارة)');
 ev(at(23,47),'p_a5','درس HubSpot Academy (خدمة العملاء وبناء العلاقة)');
 ev(at(23,48),'p_a1','كتب خطة التطوير من الكورسات وسلّمها للإنتاج والتسويق');
 ev(at(23,50),'p_a3','سلّم التصميم الجديد: شعار أبسط، بروشور 4 صفحات، عرض 8 شرائح، عرض السعر');
 ev(at(23,50),'p_a4','حدّث رسائل التسويق: عنوان واحد قوي وأرقام "وفق الشركة المصنّعة"');
 const mk=(id,title,ownerId,status,deliverable,due,hist)=>{if(S.tasks.some(x=>x.id===id))return;S.tasks.push({id:id,title:title,project:'Mandarin Vortex KSA',ownerId:ownerId,due:todayStr(due),status:status,deliverable:deliverable,needsDecision:0,demo:0,updated:Date.now(),history:[{ts:Date.now(),text:hist}]})};
 mk('lv1','دراسة كورسات مجانية في التصميم والتسويق وتطبيقها','p_a4','done','خطة تطوير من الكورسات',0,'اكتملت: 5 مواقع مجانية');
 mk('lv2','إعادة تصميم الشعار والبروشور والعرض وعرض السعر','p_a3','review','ملفات التصميم الجديدة (brand2)',0,'سُلّمت للمراجعة');
 mk('lv3','خطة محتوى لينكدإن لأسبوعين لمديري المرافق والصيانة','p_a4','new','جدول منشورات (مسودة)',5,'تم إنشاء المهمة');
 mk('lv4','قائمة تحقق لمراجعة جودة التصميم على مبادئ Canva','p_a3','new','قائمة تحقق قصيرة',4,'تم إنشاء المهمة');
 mk('lv5','رسالة واتساب أعمال تعريفية لمديري المشتريات','p_a5','new','نص رسالة قصير (مسودة)',3,'تم إنشاء المهمة');
 S.auto={on:1,day:todayStr(),n:0,last:0,fail:0};
 S.live1=1;save();
})();

/* ---------- learning plan (Google + Udemy free) ---------- */
(function learnMigrate(){
 if(S.live2)return;
 const mk=(id,title,ownerId,deliverable,due)=>{if(S.tasks.some(x=>x.id===id))return;S.tasks.push({id:id,title:title,project:'تطوير الفريق',ownerId:ownerId,due:todayStr(due),status:'doing',deliverable:deliverable,needsDecision:0,demo:0,updated:Date.now(),history:[{ts:Date.now(),text:'دخلت خطة الدراسة (كورس مجاني)'}]})};
 mk('ln1','دراسة Google Ads على Skillshop (مجاني)','p_a4','ملخص نقاط تطبيقية للحملات',3);
 mk('ln2','دراسة Google Analytics Academy على Skillshop (مجاني)','p_a2','ملخص قياس النتائج',4);
 mk('ln3','دراسة Google Business Profile على Skillshop (مجاني)','p_a5','ملخص ظهور الشركة محليًا',4);
 mk('ln4','دراسة كورس Canva مجاني على Udemy','p_a3','قائمة تحسينات للتصميم',3);
 mk('ln5','دراسة Grow with Google: أساسيات التسويق الرقمي (مجاني)','p_a1','ملخص للمالك',3);
 S.feed=S.feed||[];
 [['p_a4','بدأ دراسة Google Ads على Skillshop'],['p_a2','بدأ دراسة Google Analytics Academy'],['p_a5','بدأ دراسة Google Business Profile'],['p_a3','بدأ كورس Canva المجاني على Udemy'],['p_a1','بدأ Grow with Google: أساسيات التسويق الرقمي']].forEach(x=>S.feed.push({ts:Date.now(),pid:x[0],text:x[1]}));
 S.live2=1;save();
})();

/* ---------- HR department: owns courses & development ---------- */
(function hrMigrate(){
 if(S.hr1)return;
 if(!S.depts.some(d=>d.id==='d_hr'))S.depts.push({id:'d_hr',name:'الموارد البشرية والتطوير',color:'#8E6BBF',demo:0});
 if(!S.people.some(p=>p.id==='p_a6'))S.people.push({id:'p_a6',name:'وكيل الموارد البشرية',title:'مسؤول الموارد البشرية والتطوير (AI)',type:'ai',depts:['d_hr'],resp:'المسؤول الدائم عن الكورسات وتطوير الموظفين: اختيار الكورسات المجانية، توزيعها، ومتابعة التقدم وتطبيقه على الشغل',delivers:'المالك',avail:'ready',demo:0,updated:Date.now()});
 const mk=(id,title,status,deliverable,due)=>{if(S.tasks.some(x=>x.id===id))return;S.tasks.push({id:id,title:title,project:'تطوير الفريق',ownerId:'p_a6',due:todayStr(due),status:status,deliverable:deliverable,needsDecision:0,demo:0,updated:Date.now(),history:[{ts:Date.now(),text:'تم إنشاء المهمة'}]})};
 mk('hr1','إدارة خطة التعلّم المجانية وتوزيع الكورسات على الموظفين (Google وUdemy وCanva وHubSpot)','doing','خطة تعلّم لكل قسم + متابعة',2);
 mk('hr2','تقرير أسبوعي عن تقدم الكورسات وإيه اللي اتطبق في الشغل','new','تقرير قصير للمالك (مسودة)',6);
 mk('hr3','اقتراح كورسات مجانية جديدة لكل قسم حسب احتياج الشغل','new','قائمة كورسات مقترحة (مسودة)',5);
 S.tasks.forEach(t=>{if(/^ln\d$/.test(t.id)&&!/متابعة: الموارد البشرية/.test(t.deliverable||''))t.deliverable=(t.deliverable||'')+' (متابعة: الموارد البشرية)'});
 S.feed=S.feed||[];
 [['وزّع كورسات Google على الموظفين: Ads للتسويق، Analytics للتشغيل، Business Profile لخدمة العملاء'],['وزّع كورس Canva على Udemy للإنتاج وGrow with Google للإدارة'],['بقى المسؤول الدائم عن الكورسات وتطوير الموظفين']].forEach(x=>S.feed.push({ts:Date.now(),pid:'p_a6',text:x[0]}));
 S.hr1=1;save();
})();
const LEARN=[
 ['Google Skillshop: Google Ads','https://skillshop.withgoogle.com/googleads/?locale=en'],
 ['Google Analytics Academy (Skillshop)','https://support.google.com/analytics/answer/15440208?hl=en'],
 ['Skillshop: Google Business Profile','https://skillshop.exceedlms.com/student/catalog/list?category_ids=678-google-my-business'],
 ['Grow with Google: أساسيات التسويق الرقمي','https://skillshop.exceedlms.com/student/collection/1830706-fundamentals-of-digital-marketing'],
 ['Grow with Google: مكتبة الكورسات','https://grow.google/intl/en_au/course-library/'],
 ['Udemy: Canva Essentials (مجاني وقت البحث، اتأكد إن السعر Free قبل التسجيل)','https://www.udemy.com/course/canva-free-course/'],
 ['Udemy: Learn Canva in 30 Minutes (مجاني وقت البحث، اتأكد من السعر)','https://www.udemy.com/course/learn-canva-in-30-minutes/'],
 ['Canva Design School','https://www.canva.com/design-school/courses/'],
 ['HubSpot Academy','https://www.hubspot.com/resources/courses/marketing']];
const AUTO_MAX=6,AUTO_GAP=150000;
let autoBusy=null;
function ago(ts){const s=Math.max(0,Math.round((Date.now()-ts)/1000));if(s<60)return 'منذ '+s+' ث';if(s<3600)return 'منذ '+Math.floor(s/60)+' د';if(s<86400)return 'منذ '+Math.floor(s/3600)+' س';return 'منذ '+Math.floor(s/86400)+' يوم'}
function feedAdd(pid,text){S.feed=S.feed||[];S.feed.push({ts:Date.now(),pid:pid,text:text});if(S.feed.length>80)S.feed=S.feed.slice(-80);save()}
function activityOf(p){
 if(autoBusy&&autoBusy.pid===p.id)return['work','بيكتب مسودة: '+autoBusy.title,autoBusy.start];
 const ts=S.tasks.filter(t=>t.ownerId===p.id&&t.status!=='done');
 const d=ts.find(t=>t.status==='doing');if(d)return['work','شغال على: '+d.title,d.updated];
 const r=ts.find(t=>t.status==='review');if(r)return['wait','مسلّم للمراجعة: '+r.title,r.updated];
 const n=ts.find(t=>t.status==='new');if(n)return['ready','جاهز يبدأ: '+n.title,n.updated];
 return['idle','متاح، مفيش مهام مفتوحة',p.updated||Date.now()]}

function hrCard(){
 const L=S.tasks.filter(t=>/^ln\d$/.test(t.id));
 let h='<div class="card"><h3>الموارد البشرية والتطوير: متابعة الكورسات</h3><div class="mut" style="margin-bottom:4px">وكيل الموارد البشرية مسؤول دايمًا عن الكورسات وتطوير الموظفين، وبيحدّث الموظفين والأقسام. الأرقام دي بتتحدث لوحدها من المهام.</div>';
 L.forEach(t=>{h+='<div class="row" style="padding:4px 0;border-top:1px solid var(--line);font-size:13px"><b>'+esc(pname(t.ownerId))+'</b><span class="sp"></span><span class="tag">'+ST[t.status]+'</span><div style="flex-basis:100%" class="mut">'+esc(t.title)+'</div></div>'});
 h+='<div style="margin-top:6px;font-weight:700;font-size:13px">حالة الأقسام</div>';
 S.depts.forEach(d=>{const ts=S.tasks.filter(t=>(person(t.ownerId)||{depts:[]}).depts.includes(d.id));const o=ts.filter(t=>t.status!=='done').length,r=ts.filter(t=>t.status==='review').length,n=ts.filter(t=>t.status==='done').length;h+='<div class="row" style="padding:3px 0;font-size:13px"><span class="dot" style="background:'+d.color+'"></span>'+esc(d.name)+'<span class="sp"></span><span class="mut">مفتوح '+o+' · مراجعة '+r+' · مكتمل '+n+'</span></div>'});
 return h+'</div>'}
function vLive(){
 const A=S.auto||{on:0,n:0},T=todayStr();if(A.day!==T){A.day=T;A.n=0}
 const col={work:'#e6a100',wait:'#2f6fed',ready:'#1fa971',idle:'#98a2b3'};
 let h='<div class="card"><div class="row"><span class="dot pulse" style="background:#1fa971"></span><b>المقر شغال الآن</b><span class="sp"></span><span class="mut" id="lv-clock">'+new Date().toLocaleTimeString('ar-EG')+'</span></div>'+
 '<div class="mut" style="margin:4px 0">الحالة بتتحدث لوحدها من المهام. والتشغيل التلقائي بيخلي الموظفين يجهّزوا مسودات للمهام الجديدة بنفسهم وإنت فاتح التطبيق (مجاني، حد أقصى '+AUTO_MAX+' مسودات في اليوم). كل المسودات محتاجة مراجعتك.</div>'+
 '<div class="mut" style="margin-bottom:4px">'+(S.srv&&Date.now()-S.srv<240000?'<span class="tag ok">الخلفية: شغالة 24 ساعة (Cloudflare مجاني)</span>':'<span class="tag">الخلفية: مش متصلة، التشغيل وإنت فاتح التطبيق بس</span>')+'</div><div class="row"><button class="b '+(A.on?'p':'')+'" data-act="autotog">'+(A.on?'التشغيل التلقائي: شغال':'التشغيل التلقائي: واقف')+'</button><span class="tag">النهاردة: '+(A.n||0)+'/'+AUTO_MAX+'</span>'+(A.fail?'<span class="tag bad">آخر محاولة فشلت، هيعيد تلقائيًا</span>':'')+'</div></div>';
 h+='<div class="card"><h3>الموظفين دلوقتي</h3>';
 S.people.filter(p=>!p.owner).forEach(p=>{const a=activityOf(p);h+='<div class="row" style="padding:6px 0;border-top:1px solid var(--line);align-items:flex-start"><span class="dot'+(a[0]==='work'?' pulse':'')+'" style="background:'+col[a[0]]+';margin-top:6px"></span><div style="flex:1;min-width:0"><b>'+esc(p.name)+'</b><div style="font-size:13px">'+esc(a[1])+'</div></div><span class="mut">'+ago(a[2])+'</span></div>'});
 h+='</div>'+hrCard()+'<div class="card"><h3>خطة التعلّم المجانية (المسؤول: وكيل الموارد البشرية)</h3>'+LEARN.map(c=>'<div style="padding:4px 0;font-size:13px"><a href="'+c[1]+'" target="_blank" rel="noopener">'+esc(c[0])+'</a></div>').join('')+'</div><div class="card"><h3>سجل النشاط</h3>';
 const f=(S.feed||[]).slice().sort((a,b)=>b.ts-a.ts).slice(0,25);
 h+=f.length?f.map(e=>'<div style="padding:5px 0;border-top:1px solid var(--line);font-size:13px"><b>'+esc(pname(e.pid))+'</b> '+esc(e.text)+' <span class="mut">'+ago(e.ts)+'</span></div>').join(''):'<div class="mut">لسه مفيش نشاط</div>';
 return h+'</div>'}
async function autoTick(){
 const A=S.auto;if(!A||!A.on||autoBusy||document.hidden||!aiConnected())return;
 if(S.srv&&Date.now()-S.srv<240000)return;
 const T=todayStr();if(A.day!==T){A.day=T;A.n=0}
 if(A.n>=AUTO_MAX||Date.now()-(A.last||0)<AUTO_GAP*(1+Math.min(A.fail||0,4)))return;
 const t=S.tasks.filter(x=>x.status==='new'&&!x.needsDecision&&!x.autoDone&&(person(x.ownerId)||{}).type==='ai').sort((a,b)=>a.due<b.due?-1:1)[0];
 if(!t)return;
 const p=person(t.ownerId);autoBusy={pid:p.id,title:t.title,start:Date.now()};A.last=Date.now();refreshLive();
 const sys='أنت '+p.name+'، '+p.title+' في شركة "'+S.company+'". مسؤولياتك: '+(p.resp||'-')+'. رد بالعربية بلهجة مصرية بسيطة وواضحة، عملي ومختصر، وجهّز مسودة قابلة للاستخدام. متدّعيش إنك نفذت أي إجراء خارجي أو بعتت حاجة، ومتخترعش أرقام أو معلومات مش مذكورة.';
 const prompt='المهمة: '+t.title+'\nالمشروع: '+t.project+'\nالمخرج المطلوب: '+(t.deliverable||'-')+'\nالموعد: '+t.due+'\n\nجهّز مسودة المخرج المطلوب، ولو مش نصي حط خطة تنفيذ مرقمة.';
 try{
  const r=await fetch(AI_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({system:sys,prompt})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.error||!j.text)throw new Error(j.error||('HTTP '+r.status));
  log(t,'مسودة تلقائية من وكيل AI ('+p.name+') — بتحتاج مراجعتك:\n'+j.text.slice(0,1500));
  log(t,'الحالة: '+ST[t.status]+' ← '+ST.review+' (تلقائي)');t.status='review';t.autoDone=1;touchPerson(p.id);
  A.n=(A.n||0)+1;A.fail=0;feedAdd(p.id,'جهّز مسودة تلقائية لمهمة: '+t.title+' (مسلّمة للمراجعة)');
 }catch(e){A.fail=(A.fail||0)+1;save()}
 autoBusy=null;save();refreshLive();if(tab!=='live'&&!$('#modal').classList.contains('show'))render()}
function refreshLive(){if(tab==='live'&&!$('#modal').classList.contains('show')){const c=$('#content'),y=c.scrollTop;c.innerHTML=vLive();c.scrollTop=y}}
(function(){const st=document.createElement('style');st.textContent='@keyframes pl{0%{box-shadow:0 0 0 0 rgba(230,161,0,.6)}100%{box-shadow:0 0 0 9px rgba(230,161,0,0)}}.dot.pulse{animation:pl 1.4s infinite}main>section{min-width:0}main{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}@media(max-width:800px){main{grid-template-columns:minmax(0,1fr)}}';document.head.appendChild(st)})();
setInterval(refreshLive,5000);
setInterval(autoTick,20000);
setTimeout(autoTick,8000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render()}});

/* ---------- background mode (Cloudflare Cron + KV, free) ---------- */
const AI_BASE=AI_WORKER.replace(/\/api\/work$/,'');
async function bgSync(){
 if(!aiConnected()||!S.auto||!S.auto.on)return;
 try{
  const el=S.tasks.filter(x=>x.status==='new'&&!x.needsDecision&&!x.autoDone&&(person(x.ownerId)||{}).type==='ai').slice(0,20).map(t=>{const p=person(t.ownerId);return{id:t.id,title:t.title,project:t.project,deliverable:t.deliverable||'',due:t.due,pid:p.id,pname:p.name,ptitle:p.title,presp:p.resp||'',company:S.company}});
  let r=await fetch(AI_BASE+'/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tasks:el})});
  if(!r.ok)throw new Error('sync '+r.status);
  r=await fetch(AI_BASE+'/api/outbox');if(!r.ok)throw new Error('outbox '+r.status);
  const j=await r.json();const ids=[];let n=0;
  (j.items||[]).forEach(it=>{ids.push(it.id);const t=S.tasks.find(x=>x.id===it.taskId);if(!t||t.autoDone||t.status!=='new')return;
   log(t,'مسودة من وكيل AI ('+pname(it.pid)+') اتجهزت في الخلفية — بتحتاج مراجعتك:\n'+String(it.text).slice(0,1500));
   log(t,'الحالة: '+ST[t.status]+' ← '+ST.review+' (تلقائي)');t.status='review';t.autoDone=1;touchPerson(it.pid);
   S.feed=S.feed||[];S.feed.push({ts:it.ts||Date.now(),pid:it.pid,text:'جهّز مسودة في الخلفية لمهمة: '+t.title+' (مسلّمة للمراجعة)'});n++});
  if(ids.length){await fetch(AI_BASE+'/api/ack',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ids:ids})}).catch(()=>{})}
  S.srv=Date.now();S.srvNext=j.next||0;if(S.feed&&S.feed.length>80)S.feed=S.feed.slice(-80);save();
  if(n){if(tab==='live')refreshLive();else if(!$('#modal').classList.contains('show'))render()}
 }catch(e){S.srv=0}
}
setTimeout(bgSync,2500);setInterval(bgSync,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bgSync()});

render();
