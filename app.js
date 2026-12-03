/* AI 비판적 문해력 및 의사소통 역량 강화 프로그램 · 비판적 AI 활용과 동료 피드백으로 완성하는 소논문형 보고서 글쓰기 — 앱 본체
   서버(Supabase)가 config.js에 설정되어 있으면 공유 저장소를 쓰고,
   없으면 같은 코드로 '체험 모드'(이 브라우저에만 저장)로 동작합니다. */
'use strict';

/* ================= 상수 ================= */
const STEPS=[
 {t:'학습 안내',s:'도입',g:'시작',goal:'이 교과서의 학습 흐름과 세 가지 원칙을 이해한다.'},
 {t:'기본 정보와 본문',s:'중심 주장 세우기 · 글 올리기',g:'Ⅰ. 내 글 분석',goal:'자신의 글을 올리거나 직접 쓰고, 글 전체가 입증하려는 중심 주장을 한 문장으로 세운다.'},
 {t:'단락 요지 쓰기',s:'내 말로 한 문장 압축',g:'Ⅰ. 내 글 분석',core:true,goal:'각 단락이 독자에게 남겨야 할 주장을 자신의 말로 한 문장으로 압축하고, 단락의 역할과 앞 단락과의 관계를 밝힌다.'},
 {t:'논증 요소 분석',s:'근거·예시·전제·반론·반박',g:'Ⅰ. 내 글 분석',goal:'단락마다 요지(주장)를 떠받치는 근거·예시·전제·반론·반박을 자신의 말로 분석하고, 비어 있는 요소를 확인한다.'},
 {t:'역개요 점검',s:'요지로 본 글의 뼈대 · 자가 점검',g:'Ⅰ. 내 글 분석',goal:'요지와 논증 요소만으로 글의 현재 구조를 재구성하고, 자가 점검 질문으로 가장 약한 곳을 스스로 진단한다.'},
 {t:'AI에게 조언 구하기',s:'각자 AI에 묻고 내 말로 요약',g:'Ⅱ. AI 활용',goal:'각자 쓰는 AI에 중심 주장과 요지만으로 질문하고, AI의 답을 자기 말로 요약해 적는다.'},
 {t:'AI 조언 검토',s:'수용 · 부분 수용 · 거부',g:'Ⅱ. AI 활용',goal:'AI의 지적을 원문과 대조해 수용·부분 수용·거부로 판단하고, 그 근거와 반영 방법을 쓴다.'},
 {t:'동료 요약문에 메모하기',s:'내가 검토하기 · 홈페이지 요약문 · 간단 메모',g:'Ⅲ. 동료와 주고받기',give:true,goal:'홈페이지에 공개된 동료의 요약문(중심 주장과 단락 요지)을 읽고, 단락마다 짧은 메모를 남긴다.'},
 {t:'지정 동료 초고 상세 검토',s:'내가 검토하기 · 원고 전체(홈페이지에서 바로) · 내용·구성·표현 메모',g:'Ⅲ. 동료와 주고받기',give:true,goal:'홈페이지에서 바로(또는 LMS 토론 게시판에서) 지정 동료 1명의 초고 전체를 자세히 읽고, 내용·구성·표현·인용 영역으로 나누어 점검하고 메모하며 수정 방향을 제안한다.'},
 {t:'받은 의견에 답하기',s:'내가 검토받기 · 이해·판단·반영 계획',g:'Ⅲ. 동료와 주고받기',recv:true,goal:'동료와 교수자에게 받은 메모·종합 피드백·초고 검토마다 어떻게 이해했는지, 수용 여부와 이유, 어떻게 반영할지 답한다.'},
 {t:'수정개요 작성',s:'단락 이동·통합·추가·삭제',g:'Ⅳ. 고쳐 쓰기 설계',goal:'자기 점검·AI 조언·동료 피드백을 종합해, 수정 후 단락 배열과 요지로 새 글의 설계도를 만든다.'},
 {t:'학습 성찰과 제출',s:'판단 이유 정리',g:'Ⅳ. 고쳐 쓰기 설계',goal:'무엇을 왜 그렇게 고치기로 했는지 설명하고 학습 기록을 제출한다.'},
 {t:'조 모임',s:'1인 6분 · 설명 3분 · 메모 전달 1분 30초 · 토의 1분 30초',g:'Ⅲ. 동료와 주고받기',goal:'한 사람에 6분씩, 6단락 요약문을 바탕으로 3분 동안 내 글을 설명하고(메모 전달 1분 30초 · 토의 1분 30초), 조원은 남긴 메모를 말로 전하며, 지정 동료와 원문에 대해 토의한다. 말로 새로 들은 의견은 메모로 남긴다.'}
];
const ORDER=[0,1,2,3,4,5,6,7,8,12,9,10,11];
const nextOf=i=>ORDER[ORDER.indexOf(i)+1],prevOf=i=>ORDER[ORDER.indexOf(i)-1];
const sn=i=>i===12?'조 모임':i+'단계';const sym=i=>i===12?'🗣':i;
const ROLES=['주장','전제','이유','근거','반론','반박','서론·문제 제기','논제 제시','예시·사례','재반박','한계·조건','결론'];
const TPL=[['주장','글 전체에서 입증하려는 핵심 주장','대학은 사고 과정을 대신하는 생성형 AI 활용을 제한해야 한다.'],['전제','주장이 성립하려면 참이어야 하는 가정','대학 교육의 목적은 결과물이 아니라 스스로 생각하는 힘을 기르는 데 있다.'],['이유','왜 그 주장이 옳은가','AI가 초고를 대신 쓰면 생각을 만드는 과정이 생략되기 때문이다.'],['근거','이유를 뒷받침하는 자료·사례 2~3가지','① AI 산출물의 오류를 검증 없이 옮긴 사례, ② AI 의존과 비판적 사고 저하를 다룬 연구, ③ 평가 공정성 문제가 이를 보여 준다.'],['반론','예상되는 반대 의견','분별 있게 쓰면 AI가 오히려 사고를 넓히는 도구가 된다는 반론이 있다.'],['반박','반론에 대한 응답','그것은 사고를 돕는 활용이며, 제한해야 할 것은 사고를 대신하는 활용이다.']];
function tplCard(compact){return `<div class="tplcard"><b>📐 6단락 요약은 이 순서로, 한 단락에 한 줄씩</b><div class="tplrow">${TPL.map(([r,d],i)=>`<div><span class="tn">${i+1}</span><b>${r}</b><small>${d}</small></div>`).join('')}</div>${compact?'':`<details class="aipv"><summary>예시 보기</summary><ol class="tplex">${TPL.map(([r,,e])=>`<li><b>${r}</b> ${e}</li>`).join('')}</ol></details>`}</div>`}
const RELS=['근거 제시 (왜냐하면)','결론 도출 (따라서)','예시 (예를 들어)','대조·반론 (그러나)','추가 (또한)','구체화 (즉)','전환 (한편)'];
const AN=[['evidence','근거','요지를 뒷받침하는 이유·자료'],['example','예시','근거를 구체화하는 사례'],['premise','전제','근거→주장에 필요한 숨은 가정'],['counter','반론','예상되는 반대 의견'],['rebuttal','반박','반론에 대한 응답']];
const OPS=['유지','수정','이동','통합','분리','삭제','추가'];
const TAGS={'논리 비약':'#c0392b','근거 부족':'#d35400','과잉 일반화':'#b7791f','개념 모호':'#7d5ba6','연결 불분명':'#2c7a7b','논제 불일치':'#8b1e2d','반론 미고려':'#3a5a98','표현':'#6b6b72','잘된 점':'#2f6f4f'};
const SUMTAGS={'좋은 점':'#2a8c9a','질문':'#2f6fbf','보완 제안':'#d0533f'};
const tagColor=t=>TAGS[t]||SUMTAGS[t]||'#888';
const isSum=c=>String(c.quote||'').startsWith('§');
const noResp=c=>c.tag==='잘된 점'||c.tag==='좋은 점';
const RLABEL={author:'작성자',reviewer:'동료',teacher:'교수자',auto:'자동 점검'};
const VERD=['수용','부분 수용','거부'];
const VERD_PEER=['수용','부분 수용','보류: 좋지만 시간상 어려움','보류: 다른 의견이 있음'];
const REFQ=['단락 요지를 쓰기 가장 어려웠던 단락은 어디였고, 그 이유는 무엇이었는가?','기존 글에서 발견한 가장 큰 논리적 문제는 무엇이었는가?','주장과 근거의 관계에서 어떤 문제를 발견했는가?','필요한 전제나 반론을 새롭게 확인했는가?','AI의 조언 중 수용하거나 거부한 것은 무엇이며 그 이유는 무엇인가?','수정개요에서 가장 크게 달라진 부분은 무엇인가?','수정 후 글의 논증 구조가 어떻게 개선될 것으로 기대하는가?'];
const OUTQ=['① 요지만 이어 읽었을 때 중심 주장이 입증되었다고 느껴지나요? 가장 약한 연결은 몇 단락과 몇 단락 사이이며, 왜 약한가요?','② 두 단락의 순서를 바꿔도 글이 성립한다면, 그 두 단락의 관계는 무엇인가요?','③ 이 글에 대한 가장 강한 반론을 한 문장으로 쓰고, 그것이 어느 단락에서 다뤄지는지(혹은 다뤄지지 않는지) 쓰세요.'];
const FBQ=[['good','① 설득력 있게 구성된 부분은 무엇인가요?','잘된 점'],['need','② 근거가 더 필요한 주장은 무엇인가요?','근거가 필요한 주장'],['arrange','③ 단락 배열이나 연결에서 보완할 점은 무엇인가요?','배열·연결 보완'],['question','④ 글쓴이가 검토해 볼 질문이나 수정 제안은 무엇인가요?','검토 질문·제안']];
const CHK=['좋았던 점을 구체적으로 짚었는가?','논리적 비약이나 설명이 필요한 지점을 지적했는가?','고칠 문장을 대신 쓰지 않고, 질문이나 방향으로 제시했는가?','인신 평가가 아니라 글의 내용과 구성에 초점을 두었는가?'];
const CHEER=['좋은 글은 처음부터 완성되지 않습니다. 고쳐 쓰는 과정이 곧 생각하는 과정입니다.','중심 주장 한 문장이 선명하면, 나머지 단락이 갈 길을 압니다.','요지가 한 문장으로 안 써진다면, 고칠 곳을 하나 찾은 것입니다.','보이지 않던 전제를 찾아내는 순간, 논증이 단단해집니다.','뼈대만 남겨 보면, 글이 정말 하고 싶은 말이 드러납니다.','좋은 질문을 던지는 사람이 좋은 답을 얻습니다.','받아들일지 말지 스스로 판단하는 힘, 그것이 비판적 사고입니다.','읽은 그대로 솔직하게 말해 주는 것이 동료에게 주는 가장 큰 도움입니다.','글 전체를 읽어 주는 동료는 가장 정직한 첫 독자입니다. 나도 그런 독자가 되어 줍시다.','모든 의견을 따를 필요는 없습니다. 이유 있는 판단이면 충분합니다.','설계도가 분명하면, 고쳐 쓰기는 생각보다 빨리 끝납니다.','여기까지 온 과정 자체가 이미 한 걸음 성장한 글쓰기입니다.','말로 설명해 보면 내 글에서 흐릿한 곳이 스스로 들립니다.'];
const JLAB=['','글 올리기','요지 쓰기','논증 요소','역개요 점검','AI에 묻기','AI 답 판단','요약문 메모','초고 상세 검토','받은 의견 답하기','수정개요','성찰·제출','조 모임'];
const PHASES=[['Ⅰ','내 글 분석',[1,2,3,4],'#1f4e9c','분석'],['Ⅱ','AI 활용',[5,6],'#23808f','AI'],['Ⅲ','동료와 주고받기',[7,8,12,9],'#3aa0c4','동료'],['Ⅳ','고쳐 쓰기 설계',[10,11],'#d9a441','설계']];
let DONE_SEEN=null;
const AI_MAX=5;
const ABS=/(모든|항상|반드시|전혀|절대|누구나|무조건|완전히|결코)/;

/* ================= 상태 ================= */
const CFG=window.AIDT_CONFIG||{};
const LIVE=!!(CFG.supabaseUrl&&CFG.supabaseAnonKey&&/^https:\/\//.test(CFG.supabaseUrl))&&!/[?&]demo\b/.test(location.search);
const DKEY='aidt-demo-v4';
let MYDR={given:[],received:[]},DRCOUNT={};
let db=null,ME=null,PEOPLE={},MYP=null,S=null,MY=null,VIEW=null,CUR=null,PEERS=[],MYREV={fb:new Set(),cm:new Set(),n:0},TD=null,CLASSES=[];
const UI={tab9:'give',tab7:'doc',tab8:'memo',tabT:'rec',tpage:'dash',tclass:'',sel:null,pending:null,showResolved:false,focusC:null,auth:'login'};

/* ================= 유틸 ================= */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').replace(/[\s.,·'"“”‘’!?()\[\]\-:;~…]/g,'');
const cut=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n)+'…':s};
const len=s=>String(s||'').trim().length;
const none=v=>!len(v)||/^없음/.test(String(v).trim());
function grams(s){s=norm(s);const g=new Set();for(let i=0;i<s.length-1;i++)g.add(s.slice(i,i+2));return g}
function jacc(a,b){const A=grams(a),B=grams(b);if(!A.size||!B.size)return 0;let n=0;A.forEach(x=>{if(B.has(x))n++});return n/(A.size+B.size-n)}
function lcs(a,b){a=norm(a);b=norm(b);let best=0,prev=new Array(b.length+1).fill(0);for(let i=1;i<=a.length;i++){const cur=new Array(b.length+1).fill(0);for(let j=1;j<=b.length;j++){if(a[i-1]===b[j-1]){cur[j]=prev[j-1]+1;if(cur[j]>best)best=cur[j]}}prev=cur}return best}
function toast(m,party){const t=$('#toast');t.textContent=m;t.classList.toggle('party',!!party);t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2800)}
function blockPaste(e,msg){e.preventDefault();toast(msg||'이 칸에는 붙여 넣기를 할 수 없습니다. 자신의 말로 직접 쓰세요.')}
const NPAI='onpaste="blockPaste(event,\'AI 답을 그대로 옮기지 않도록 이 칸만 붙여 넣기를 막아 두었습니다. 내 말로 직접 쓰세요.\')" ondrop="event.preventDefault()"',NP='';
const SAVEHINT=(w)=>`<div class="notice savehint">💾 <b>다른 파일에 먼저 써서 저장하세요.</b> 인터넷이 끊기거나 실수로 지워지면 되살릴 수 없습니다. ${w||'긴 글은'} 메모장·한글·워드 같은 <b>내 파일에 먼저 쓰고 저장한 뒤, 복사해서 이 칸에 붙여 넣으세요.</b></div>`;
function dl(name,content,type){const b=new Blob([content],{type});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const fmt=t=>{if(!t)return '';const d=new Date(t);return isNaN(d)?String(t):d.toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})};
const emptyAn=()=>({evidence:'',example:'',premise:'',counter:'',rebuttal:''});
function radios(name,cur,fn,opts){return `<div class="judge">${(opts||VERD).map(v=>`<label><input type="radio" name="${name}" ${cur===v?'checked':''} onchange="${fn}('${v}')"> ${v}</label>`).join('')}</div>`}
const debouncers={};
function later(key,fn,ms=700){clearTimeout(debouncers[key]);debouncers[key]=setTimeout(fn,ms)}
async function q(p){const r=await p;if(r.error){toast('서버 오류: '+r.error.message);throw r.error}return r.data}
/* 화면을 다시 그릴 때 아직 ‘남기기·추가’를 누르지 않은 입력을 지우지 않도록 */
function clr(...ids){ids.forEach(i=>{const e=document.getElementById(i);if(e)e.value=''})}
function typedInputs(){return [...document.querySelectorAll('#main textarea[id],#main input[id]')].filter(e=>!e.getAttribute('oninput')&&!['checkbox','radio','file','password','hidden','number'].includes(e.type)&&e.value.trim()&&e.value!==e.defaultValue)}
function keepInputs(){const a=document.activeElement;return {v:typedInputs().map(e=>[e.id,e.value]),f:a&&a.id&&a.closest&&a.closest('#main')?[a.id,a.selectionStart,a.selectionEnd]:null}}
function restoreInputs(k){if(!k)return;k.v.forEach(([id,v])=>{const e=document.getElementById(id);if(e&&!e.value)e.value=v});
 if(k.f){const e=document.getElementById(k.f[0]);if(e&&e.focus&&document.activeElement!==e){try{e.focus({preventScroll:true});if(e.setSelectionRange&&k.f[1]!=null)e.setSelectionRange(k.f[1],k.f[2])}catch(x){}}}}
function flashSaved(){const s=$('#saved');if(!s)return;s.textContent='저장됨 ✓';clearTimeout(s._h);s._h=setTimeout(()=>s.textContent='',1500)}
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('스크립트를 불러오지 못했습니다'));document.head.appendChild(s)})}
const nameOf=id=>(PEOPLE[id]&&PEOPLE[id].name)||'(알 수 없음)';
function roleOf(c,ownerId){if(c.auto)return 'auto';const p=PEOPLE[c.author||c.reviewer];if(p&&p.role==='teacher')return 'teacher';return (c.author||c.reviewer)===ownerId?'author':'reviewer'}

/* ================= 체험 모드 저장소 (Supabase와 같은 호출 방식) ================= */
function fakeClient(){
 let DB;try{DB=JSON.parse(localStorage.getItem(DKEY))}catch(e){}
 if(!DB||!DB.profiles)DB=seedDemo('draft');
 const persist=()=>{try{localStorage.setItem(DKEY,JSON.stringify(DB))}catch(e){}};
 const clone=x=>JSON.parse(JSON.stringify(x));
 class Q{
  constructor(t){this.t=t;this.f=[];this.op='select';this.one=false;this.maybe=false;this.ord=null}
  select(){return this}
  eq(c,v){this.f.push(r=>r[c]===v);return this}
  neq(c,v){this.f.push(r=>r[c]!==v);return this}
  in(c,a){this.f.push(r=>a.includes(r[c]));return this}
  order(c,o){this.ord=[c,(o&&o.ascending===false)?-1:1];return this}
  single(){this.one=true;return this}
  maybeSingle(){this.one=true;this.maybe=true;return this}
  insert(v){this.op='insert';this.val=v;return this}
  update(v){this.op='update';this.val=v;return this}
  upsert(v,o){this.op='upsert';this.val=v;this.conf=o&&o.onConflict?o.onConflict.split(','):['id'];return this}
  delete(){this.op='delete';return this}
  then(res,rej){let out;try{out={data:this.run(),error:null}}catch(e){out={data:null,error:{message:e.message}}}return Promise.resolve(out).then(res,rej)}
  run(){
   const T=DB[this.t]||(DB[this.t]=[]);const match=r=>this.f.every(f=>f(r));let rows;
   if(this.op==='select'){rows=T.filter(match);if(this.ord){const[c,d]=this.ord;rows.sort((a,b)=>(a[c]>b[c]?1:a[c]<b[c]?-1:0)*d)}}
   else if(this.op==='insert'){rows=[].concat(this.val).map(v=>({id:uid(),created_at:new Date().toISOString(),...v}));T.push(...rows);persist()}
   else if(this.op==='update'){rows=T.filter(match);rows.forEach(r=>Object.assign(r,this.val));persist()}
   else if(this.op==='upsert'){rows=[].concat(this.val).map(v=>{const ex=T.find(r=>this.conf.every(k=>r[k]===v[k]));if(ex){Object.assign(ex,v);return ex}const n={id:uid(),created_at:new Date().toISOString(),...v};T.push(n);return n});persist()}
   else if(this.op==='delete'){rows=T.filter(match);DB[this.t]=T.filter(r=>!match(r));if(this.t==='comments'){const ids=rows.map(r=>r.id);DB.replies=DB.replies.filter(r=>!ids.includes(r.comment))}persist()}
   rows=clone(rows);
   if(this.one){if(!rows.length){if(this.maybe)return null;throw new Error('결과가 없습니다')}return rows[0]}
   return rows;
  }
 }
 return {from:t=>new Q(t),_me:()=>clone(DB.profiles.find(p=>p.id===DB.me)),_users:()=>clone(DB.profiles),_setMe:id=>{DB.me=id;persist()},_reset:k=>{const me=DB.me;DB=seedDemo(k);DB.me=me;persist()}};
}

/* ================= 시작 ================= */
async function boot(){
 try{
  if(LIVE){
   await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
   db=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey);
   const {data:{session}}=await db.auth.getSession();
   if(!session)return showAuth('login');
   const prof=await q(db.from('profiles').select('*').eq('id',session.user.id).maybeSingle());
   if(!prof)return showAuth('join');
   ME=prof;
  }else{db=fakeClient();ME=db._me()}
  await afterLogin();
 }catch(e){$('#main').innerHTML=`<div class="notice w">불러오기 오류: ${esc(e.message||e)}</div>`}
}
function blankData(){return {selfchk:{},title:'',author:ME?ME.name:'',thesis:'',paras:[],outline:['','',''],ai:[],aiExtra:'',applied:{},rev:[],revLogic:'',revReason:'',roAI:'',revAI:'',meetNotes:'',reflect:REFQ.map(()=>''),status:'진행 중',intro:false,step:0}}
async function afterLogin(){
 const ps=await q(db.from('profiles').select('*'));PEOPLE={};ps.forEach(p=>PEOPLE[p.id]=p);PEOPLE[ME.id]=ME;
 VIEW=null;CUR=null;UI.pending=null;
 if(ME.role==='teacher'){S=null;MYP=null;MY=null;UI.tpage='dash';await loadTeacher()}
 else{
  MYP=await q(db.from('projects').select('*').eq('owner',ME.id).maybeSingle());
  if(!MYP)MYP=await q(db.from('projects').insert({owner:ME.id,class_code:ME.class_code,data:blankData(),shared:false,status:'진행 중'}).select().single());
  S=Object.assign(blankData(),MYP.data||{});if(!S.author)S.author=ME.name;SAVE.ver=MYP.updated_at||null;SAVE.base=jcopy(S);SAVE.pending=false;SAVE.fail=0;saveBadge();offerBackup();tabWatch();
  MY=await loadCtx(MYP.id);await loadMyReviews();await loadDR();await loadInfo();await loadRatings();
  await loadPlan(ME.class_code);await loadAssign();await loadEndorse();await loadRoster();await loadDrafts(ME.class_code);
  if(LIVE&&!INFO&&!INFO_MISSING){renderWho();renderNav();return showInfo(false)}
  const t=planStart();if(t!==null&&t!==S.step){await go(t);return}
 }
 render();window.scrollTo(0,0);
}
/* ===== 수업 타이머 (교수자가 켜고 분반 학생 모두에게 보임) ===== */
const CT_PRESETS=[['접속·안내',5],['6단락 요약 올리기',10],['AI 피드백',10],['수용 여부 판단',5],['조원 요약문 메모',10],['조 모임',32],['정리·집에서 할 일 안내',3]];
function ctOf(x){if(!x||!x.timer_label||(!x.timer_end&&x.timer_left==null))return null;return {label:x.timer_label,end:x.timer_end?new Date(x.timer_end).getTime():null,left:x.timer_left,total:x.timer_total||0}}
function ctRemain(t){if(!t)return null;if(t.end)return Math.max(0,Math.round((t.end-Date.now())/1000));return t.left==null?null:t.left}
const mmss=x=>{x=Math.max(0,x|0);return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')};
let CT_BUZZ=false;
function ctPaint(){
 let el=document.getElementById('ctpill');if(!el){el=document.createElement('div');el.id='ctpill';el.onclick=()=>el.classList.toggle('big');document.body.appendChild(el)}
 if(!ME||ME.role==='teacher'||!PLAN||!PLAN.timer){el.style.display='none';return}
 const t=PLAN.timer,r=ctRemain(t);if(r===null){el.style.display='none';return}
 el.style.display='';el.className=(el.classList.contains('big')?'big ':'')+(r===0?'end':r<=60?'low':'')+(t.end?'':' paused');
 el.innerHTML=`<span class="ct-l">⏱ ${esc(t.label)}</span><b>${r===0?'시간 종료':mmss(r)}</b>${t.end?'':'<small>일시정지</small>'}`;
 if(r===0&&t.end&&!CT_BUZZ){CT_BUZZ=true;try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}toast('⏰ ‘'+t.label+'’ 시간이 끝났습니다.')}
 if(r>0)CT_BUZZ=false}
setInterval(()=>{try{ctPaint();if(ME&&ME.role==='teacher'&&UI.tpage==='timer')ctBigPaint()}catch(e){}},1000);
setInterval(async()=>{try{if(ME&&ME.role==='student'&&ME.class_code&&!document.hidden)await loadPlan(ME.class_code)}catch(e){}},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ME&&ME.role==='student'&&ME.class_code)loadPlan(ME.class_code)});
/* 교수자: 수업 타이머 화면 (크게 띄우기) */
function ctCode(){const all=CLASSES.filter(c=>c.code);if(!UI.pclass||!all.some(c=>c.code===UI.pclass))UI.pclass=(all[0]||{}).code;return UI.pclass}
function timerPage(){const all=CLASSES.filter(c=>c.code),code=ctCode(),t=(PLANS[code]||{}).timer,cls=all.find(c=>c.code===code)||{};
 if(TD.planMissing)return heroT('수업 타이머','')+'<div class="notice w">수업 타이머를 쓰려면 Supabase에서 추가 SQL을 실행해야 합니다.</div>';
 return `<div class="tabs" style="margin-bottom:12px">${all.map(c=>`<button class="${c.code===code?'on':''}" onclick="UI.pclass='${esc(c.code)}';render()">${esc(c.name)}</button>`).join('')}</div>
 <div class="ctbig" id="ctbig"><div class="cb-c">${esc(cls.name||'')}</div><div class="cb-l" id="cbl">${t?esc(t.label):'타이머가 꺼져 있습니다'}</div><div class="cb-t" id="cbt">${t?mmss(ctRemain(t)):'--:--'}</div><div class="cb-bar"><i id="cbbar"></i></div><div class="cb-s" id="cbs">${t?(t.end?'진행 중 · 학생 화면에도 보입니다':'일시정지'):'아래에서 활동을 고르면 바로 시작됩니다'}</div></div>
 <div class="card"><h3>활동 고르고 시작</h3><p class="hint">누르면 바로 시작되고, 이 분반 학생들의 화면 오른쪽 아래에 남은 시간이 뜹니다(20초마다 맞춰짐). 이 화면을 프로젝터로 띄워도 됩니다.</p>
  <div class="row" style="gap:6px;flex-wrap:wrap">${CT_PRESETS.map(([l,m],k)=>`<button class="btn s ${t&&t.label===l?'p':''}" onclick="ctStart('${code}',${k})">${l} · ${m}분</button>`).join('')}</div>
  <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><input class="t" id="ctl" style="width:180px" placeholder="직접 이름 (예: 질문 받기)"><input class="t" id="ctm" type="number" min="1" max="120" style="width:90px" placeholder="분"><button class="btn s" onclick="ctStart('${code}',-1)">▶ 직접 시작</button></div></div>
 <div class="card"><h3>조절</h3><div class="row" style="gap:6px;flex-wrap:wrap">
  <button class="btn" onclick="ctCtl('${code}','pause')" ${!t||!t.end?'disabled':''}>⏸ 일시정지</button><button class="btn" onclick="ctCtl('${code}','resume')" ${!t||t.end?'disabled':''}>▶ 계속</button>
  <button class="btn" onclick="ctCtl('${code}','plus')" ${!t?'disabled':''}>＋1분</button><button class="btn" onclick="ctCtl('${code}','minus')" ${!t?'disabled':''}>－1분</button>
  <button class="btn" onclick="ctCtl('${code}','stop')" ${!t?'disabled':''}>■ 끄기</button>
  <button class="btn p" onclick="ctFull()">📺 전체 화면</button></div>
  <p class="hint" style="margin-top:8px">학생 화면은 20초마다 맞춰지므로 조절 후 최대 20초쯤 늦게 반영될 수 있습니다. 조 모임 안의 1인 6분 타이머는 학생 쪽 조 모임 화면에서 따로 돌립니다.</p></div>`}
function ctBigPaint(){const t=(PLANS[ctCode()]||{}).timer,el=$('#cbt');if(!el)return;const r=ctRemain(t);
 el.textContent=t?(r===0?'시간 종료':mmss(r)):'--:--';const box=$('#ctbig');if(box){box.classList.toggle('low',!!t&&r<=60&&r>0);box.classList.toggle('end',!!t&&r===0)}
 const bar=$('#cbbar');if(bar)bar.style.width=t&&t.total?Math.max(0,Math.min(100,r/t.total*100))+'%':'0'}
async function ctSave(code,v){const r=await db.from('class_plan').upsert({code,...v,updated_at:new Date().toISOString()},{onConflict:'code'});
 if(r.error){toast(/column|schema/i.test(r.error.message)?'수업 타이머를 쓰려면 Supabase에서 추가 SQL을 실행해야 합니다.':'저장 실패: '+r.error.message);return false}
 const cur=PLANS[code]||{steps:[],note:''};PLANS[code]=Object.assign(cur,{timer:ctOf({timer_label:v.timer_label??(cur.timer||{}).label,timer_end:v.timer_end,timer_left:v.timer_left,timer_total:v.timer_total??(cur.timer||{}).total})});render();return true}
async function ctStart(code,k){let l,m;if(k<0){l=($('#ctl').value||'').trim()||'활동';m=parseInt($('#ctm').value,10);if(!(m>0&&m<=180))return toast('분을 1~180 사이로 넣으세요.')}else[l,m]=CT_PRESETS[k];
 if(await ctSave(code,{timer_label:l,timer_end:new Date(Date.now()+m*60000).toISOString(),timer_left:null,timer_total:m*60}))toast(`‘${l}’ ${m}분 시작`)}
async function ctCtl(code,a){const t=(PLANS[code]||{}).timer;if(!t)return;const r=ctRemain(t);
 if(a==='pause')return ctSave(code,{timer_label:t.label,timer_end:null,timer_left:r,timer_total:t.total});
 if(a==='resume')return ctSave(code,{timer_label:t.label,timer_end:new Date(Date.now()+r*1000).toISOString(),timer_left:null,timer_total:t.total});
 if(a==='plus'||a==='minus'){const d=a==='plus'?60:-60,nr=Math.max(0,r+d);return ctSave(code,t.end?{timer_label:t.label,timer_end:new Date(Date.now()+nr*1000).toISOString(),timer_left:null,timer_total:Math.max(t.total,nr)}:{timer_label:t.label,timer_end:null,timer_left:nr,timer_total:Math.max(t.total,nr)})}
 if(a==='stop'){if(!confirm('타이머를 끌까요? 학생 화면에서도 사라집니다.'))return;return ctSave(code,{timer_label:'',timer_end:null,timer_left:null,timer_total:0})}}
function ctFull(){const e=$('#ctbig');if(!e)return;(e.requestFullscreen?e.requestFullscreen():e.webkitRequestFullscreen?e.webkitRequestFullscreen():null)}
/* ===== 오늘 활동 (교수자가 분반별로 지정) ===== */
let PLAN={steps:[],note:''},PLAN_MISSING=false,PLANS={};
async function loadPlan(code){
 const r=await db.from('class_plan').select('*').eq('code',code).maybeSingle();
 if(r.error){PLAN_MISSING=true;PLAN={steps:[],note:''};return}
 PLAN=r.data?{steps:(r.data.steps||[]).filter(n=>n>=1&&n<=12),note:r.data.note||'',timer:ctOf(r.data)}:{steps:[],note:'',timer:null};ctPaint();
}
const inPlan=i=>PLAN.steps.length>0&&PLAN.steps.includes(i);
function planStart(){if(!PLAN.steps.length||inPlan(S.step))return null;const f=doneFlags(S,MY,MYREV.n,MYDR);const t=PLAN.steps.find(i=>!f[i]);return t===undefined?null:t}
function planBar(){
 if(!PLAN.steps.length)return '';
 const f=doneFlags(S,MY,MYREV.n,MYDR),all=PLAN.steps.every(i=>f[i]);
 return `<div class="planbar"><div class="pb-h"><b>📌 오늘 할 일</b>${PLAN.note?`<span>${esc(PLAN.note)}</span>`:''}${all?'<em>모두 끝! 🎉</em>':''}</div>
 <div class="pchips">${PLAN.steps.map((i,k)=>`${k?'<span class="parr">→</span>':''}<button class="pchip ${f[i]?'done':''} ${S.step===i?'cur':''}" onclick="go(${i})"><i>${f[i]?'✓':sym(i)}</i>${JLAB[i]}</button>`).join('')}</div></div>`;
}
async function loadCtx(pid){
 const [project,comments,feedback,reader]=await Promise.all([
  q(db.from('projects').select('*').eq('id',pid).single()),
  q(db.from('comments').select('*').eq('project',pid).order('created_at')),
  q(db.from('feedback').select('*').eq('project',pid).order('created_at')),
  q(db.from('reader').select('*').eq('project',pid))]);
 const ids=comments.map(c=>c.id);
 const replies=ids.length?await q(db.from('replies').select('*').in('comment',ids).order('created_at')):[];
 return {pid,project,comments,feedback,reader,replies};
}
async function loadMyReviews(){
 const fb=await q(db.from('feedback').select('*').eq('reviewer',ME.id));
 const cm=await q(db.from('comments').select('*').eq('author',ME.id));
 MYREV={fb:new Set(fb.map(f=>f.project)),cm:new Set(cm.filter(c=>c.project!==(MYP&&MYP.id)).map(c=>c.project))};
 MYREV.n=fb.length+cm.filter(c=>c.project!==(MYP&&MYP.id)).length;
}
async function reloadCtx(){
 if(!CUR)return render();
 const n=await loadCtx(CUR.pid);
 if(MY&&MY.pid===n.pid)MY=n;if(VIEW&&VIEW.pid===n.pid)VIEW=n;CUR=n;
 if(ME.role!=='teacher')await loadMyReviews();
 render();
}
/* ===== 저장: 여러 창·기기 덮어쓰기 방지, 실패 시 다시 시도, 기기에 임시 보관 ===== */
const SAVE={ver:null,base:null,pending:false,busy:false,fail:0};
const jcopy=x=>JSON.parse(JSON.stringify(x));
const BK=()=>ME?'lw-bk-'+ME.id:null;
function backupLocal(){try{if(BK())localStorage.setItem(BK(),JSON.stringify({t:Date.now(),data:S,base:SAVE.base}))}catch(e){}}
function clearBackup(){try{if(BK())localStorage.removeItem(BK())}catch(e){}}
function saveBadge(err){let el=document.getElementById('savewarn');
 if(!SAVE.fail){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='savewarn';document.body.appendChild(el)}
 el.innerHTML='⚠ <b>아직 저장되지 않았습니다.</b> 인터넷 연결을 확인하세요. 자동으로 다시 시도합니다. 창을 닫지 마세요. <button class="btn s" onclick="flushSave()">지금 다시 저장</button>'}
function save(){if(!MYP)return;SAVE.pending=true;backupLocal();later('save',flushSave,600)}
async function flushSave(){
 if(!S||!MYP)return;if(SAVE.busy){later('save',flushSave,400);return}
 clearTimeout(debouncers.save);SAVE.busy=true;
 const snap=JSON.stringify(S),now=new Date().toISOString();
 try{
  let qy=db.from('projects').update({data:S,status:S.status,shared:MYP.shared,updated_at:now}).eq('id',MYP.id);
  let r;
  if(SAVE.ver){r=await qy.eq('updated_at',SAVE.ver).select('id,updated_at');if(r.error)throw r.error;
   if(!r.data||!r.data.length){SAVE.busy=false;return mergeServer()}
   SAVE.ver=r.data[0].updated_at}
  else{r=await qy;if(r.error)throw r.error;SAVE.ver=now}
  MYP.updated_at=SAVE.ver;SAVE.base=JSON.parse(snap);SAVE.fail=0;saveBadge();
  if(JSON.stringify(S)===snap){SAVE.pending=false;clearBackup();flashSaved()}else later('save',flushSave,300);
 }catch(e){SAVE.fail++;saveBadge(e);later('save',flushSave,Math.min(30000,3000*SAVE.fail))}
 finally{SAVE.busy=false}
}
// 다른 창·기기에서 먼저 저장된 경우: 서버 내용 위에 이 창에서 고친 부분만 얹어 합치기
async function mergeServer(){
 try{
  const r=await db.from('projects').select('*').eq('id',MYP.id).maybeSingle();if(r.error||!r.data)throw r.error||new Error('기록 없음');
  const srv=Object.assign(blankData(),r.data.data||{}),base=SAVE.base||{},mine=[];
  Object.keys(S).forEach(k=>{if(JSON.stringify(S[k])!==JSON.stringify(base[k]))mine.push(k)});
  const theirs=Object.keys(srv).some(k=>!mine.includes(k)&&JSON.stringify(srv[k])!==JSON.stringify(S[k]));
  const merged=Object.assign({},srv);mine.forEach(k=>merged[k]=S[k]);
  S=merged;SAVE.base=srv;SAVE.ver=r.data.updated_at;MYP.updated_at=SAVE.ver;
  toast('다른 창(또는 기기)에서 고친 내용과 합쳤습니다. 홈페이지는 한 창에서만 열어 주세요.');
  if(theirs){const a=document.activeElement;if(!a||!/TEXTAREA|INPUT/.test(a.tagName))render()}
  later('save',flushSave,100);
 }catch(e){SAVE.fail++;saveBadge(e);later('save',flushSave,Math.min(30000,3000*SAVE.fail))}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&SAVE.pending)flushSave()});
window.addEventListener('pagehide',()=>{if(SAVE.pending){backupLocal();flushSave()}});
window.addEventListener('beforeunload',e=>{if(SAVE.pending||SAVE.busy){backupLocal();flushSave();e.preventDefault();e.returnValue=''}});
window.addEventListener('online',()=>{if(SAVE.pending)flushSave()});
// 같은 계정으로 다른 창이 열려 있으면 알림
let BC=null;
function tabWatch(){try{if(BC)BC.close();BC=new BroadcastChannel('lw-'+ME.id);BC.onmessage=e=>{if(e.data==='hello')BC.postMessage('here');if(e.data==='hello'||e.data==='here')toast('⚠ 이 홈페이지가 다른 창(탭)에서도 열려 있습니다. 한 창만 쓰고 나머지는 닫아 주세요. 두 창에서 쓰면 내용이 섞일 수 있습니다.')};BC.postMessage('hello')}catch(e){}}
// 저장되지 않은 채 닫힌 내용이 이 기기에 남아 있으면 되살리기
function offerBackup(){try{const raw=BK()&&localStorage.getItem(BK());if(!raw)return;const b=JSON.parse(raw);if(!b||!b.data)return;
 const changed=Object.keys(b.data).filter(k=>JSON.stringify(b.data[k])!==JSON.stringify((b.base||{})[k])&&JSON.stringify(b.data[k])!==JSON.stringify(S[k]));
 if(!changed.length){clearBackup();return}
 if(confirm(`저장되지 않은 채 닫힌 작성 내용이 이 기기에 남아 있습니다 (${new Date(b.t).toLocaleString('ko-KR')}).\n되살릴까요?`)){changed.forEach(k=>S[k]=b.data[k]);save();toast('되살렸습니다.')}else clearBackup()}catch(e){}}

/* ================= 로그인 (서버 모드) ================= */
function showAuth(mode){
 UI.auth=mode||UI.auth;$('#nav').innerHTML='';$('#gprog').style.display='none';
 $('#who').innerHTML=LIVE&&mode==='join'?`<button class="btn s" onclick="logout()">로그아웃</button>`:'';
 const tab=UI.auth;
 $('#main').innerHTML=`<div class="authwrap">
  <span class="authart">${ART.welcome()}</span><p class="progtag">AI 비판적 문해력 및 의사소통 역량 강화 프로그램</p><h2 style="text-align:center;margin:4px 0">비판적 AI 활용과 동료 피드백으로 완성하는 소논문형 보고서 글쓰기</h2><p class="hint" style="text-align:center">AI 피드백 → 동료 피드백 → 자가 검토(역개요·수정개요), 말하기와 쓰기를 잇는 디지털 교과서</p>
  ${tab==='join'?`<div class="card"><h3>수업 참여</h3><p class="hint">로그인은 되었지만 아직 수업에 참여하지 않았습니다.</p>${joinFields()}<button class="btn p" style="width:100%;margin-top:12px" onclick="doJoin()">수업 참여하기</button></div>`:`
  <div class="tabs"><button class="${tab==='login'?'on':''}" onclick="showAuth('login')">로그인</button><button class="${tab==='signup'?'on':''}" onclick="showAuth('signup')">처음 가입</button></div>
  <div class="card">
   <label class="f">이메일</label><input class="t" id="au_email" type="email" autocomplete="email">
   <label class="f">비밀번호${tab==='signup'?' (8자 이상)':''}</label><input class="t" id="au_pw" type="password" autocomplete="${tab==='signup'?'new-password':'current-password'}">
   ${tab==='signup'?joinFields():''}
   <button class="btn p" style="width:100%;margin-top:14px" onclick="${tab==='signup'?'doSignup()':'doLogin()'}">${tab==='signup'?'가입하고 시작하기':'로그인'}</button>
  </div>`}</div>`;
}
function joinFields(){return `<label class="f">이름 (LMS와 같은 실명)</label><input class="t" id="au_name" autocomplete="name">
 <div class="row" style="gap:10px"><div style="flex:1;min-width:140px"><label class="f">학과</label><input class="t" id="au_dept" placeholder="예: 국어국문학과"></div><div style="flex:1;min-width:140px"><label class="f">학번</label><input class="t" id="au_sno" inputmode="numeric" placeholder="예: 2026123456"></div></div>
 <p class="hint" style="margin:4px 0 0">🔒 학과·학번은 교수자만 봅니다. 동료에게는 이름만 보입니다.</p>
 <label class="f">수업 참여 코드</label><input class="t" id="au_code" placeholder="교수자가 알려 준 코드">
 <details style="margin-top:8px"><summary class="hint">교수자이신가요?</summary><label class="f">교수자 코드</label><input class="t" id="au_tcode" placeholder="교수자만 입력"></details>`}
async function doLogin(){
 const email=$('#au_email').value.trim(),password=$('#au_pw').value;
 const {error}=await db.auth.signInWithPassword({email,password});
 if(error)return toast('로그인 실패: 이메일과 비밀번호를 확인하세요.');
 $('#logo').innerHTML=ART.logo();
boot();
}
function infoErr(isT){
 if(isT)return '';
 const d=$('#au_dept').value.trim(),n=$('#au_sno').value.trim();
 if(d.length<2)return '학과를 입력하세요.';
 if(!/^[0-9]{6,12}$/.test(n))return '학번을 숫자로 정확히 입력하세요.';
 return '';
}
async function doSignup(){
 const email=$('#au_email').value.trim(),password=$('#au_pw').value;
 if(password.length<8)return toast('비밀번호는 8자 이상으로 정하세요.');
 if(!len($('#au_name').value))return toast('이름을 입력하세요.');
 if(!len($('#au_code').value)&&!len($('#au_tcode')&&$('#au_tcode').value))return toast('수업 참여 코드를 입력하세요.');
 const vals=joinVals(),ie=infoErr(!!vals.p_teacher_code);if(ie)return toast(ie);
 const {data,error}=await db.auth.signUp({email,password});
 if(error)return toast('가입 실패: '+error.message);
 if(!data.session)return toast('가입 확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인하세요.');
 await join(vals);
}
function joinVals(){return {p_name:$('#au_name').value.trim(),p_code:$('#au_code').value.trim(),p_teacher_code:($('#au_tcode')&&$('#au_tcode').value.trim())||null}}
async function doJoin(){if(!len($('#au_name').value))return toast('이름을 입력하세요.');const v=joinVals(),ie=infoErr(!!v.p_teacher_code);if(ie)return toast(ie);await join(v)}
async function join(v){
 const info=v.p_teacher_code?null:{dept:$('#au_dept').value.trim(),student_no:$('#au_sno').value.trim()};
 const {error}=await db.rpc('join_class',v);
 if(error)return toast(error.message.includes('코드')?error.message:'참여 실패: '+error.message);
 if(info){const {data:{user}}=await db.auth.getUser();if(user)await db.from('student_info').upsert({id:user.id,...info,updated_at:new Date().toISOString()},{onConflict:'id'})}
 boot();
}
/* 학과·학번 (본인과 교수자만) */
let INFO=null,INFO_MISSING=false;
async function loadInfo(){
 const r=await db.from('student_info').select('*').eq('id',ME.id).maybeSingle();
 if(r.error){INFO_MISSING=true;INFO=null;return}
 INFO=r.data||null;
}
function showInfo(edit){
 $('#main').innerHTML=`<div class="authwrap"><div class="card"><h3>${edit?'내 정보 수정':'학과·학번을 입력하세요'}</h3>
  <p class="hint">${edit?'':'교수자가 학생을 확인할 수 있도록 학과와 학번을 한 번만 입력합니다. '}🔒 학과·학번은 <b>교수자만</b> 봅니다. 동료에게는 이름만 보입니다.</p>
  <label class="f">이름</label><input class="t" value="${esc(ME.name)}" disabled>
  <label class="f">학과</label><input class="t" id="au_dept" value="${esc(INFO?INFO.dept:'')}" placeholder="예: 국어국문학과">
  <label class="f">학번</label><input class="t" id="au_sno" inputmode="numeric" value="${esc(INFO?INFO.student_no:'')}" placeholder="예: 2026123456">
  <div class="row" style="margin-top:14px"><button class="btn p" onclick="saveInfo()">저장하고 계속</button>${edit?'<button class="btn" onclick="render()">취소</button>':''}</div>
  ${edit?'':'<p class="hint" style="margin-top:8px">이름을 잘못 입력했다면 교수자에게 알려 주세요.</p>'}</div>
  ${edit?`<div class="card"><h3>비밀번호 변경</h3><label class="f">새 비밀번호 (8자 이상)</label><input class="t" type="password" id="pw1" autocomplete="new-password"><label class="f">새 비밀번호 확인</label><input class="t" type="password" id="pw2" autocomplete="new-password">
  <div class="row" style="margin-top:12px"><button class="btn p" onclick="changePw()">비밀번호 바꾸기</button></div><p class="hint" style="margin-top:8px">비밀번호를 잊어 로그인할 수 없다면 교수자에게 초기화를 부탁하세요.</p></div>`:''}</div>`;
}
function showPwOnly(){$('#main').innerHTML=`<div class="authwrap"><div class="card"><h3>비밀번호 변경</h3><label class="f">새 비밀번호 (8자 이상)</label><input class="t" type="password" id="pw1" autocomplete="new-password"><label class="f">새 비밀번호 확인</label><input class="t" type="password" id="pw2" autocomplete="new-password"><div class="row" style="margin-top:12px"><button class="btn p" onclick="changePw()">비밀번호 바꾸기</button><button class="btn" onclick="render()">돌아가기</button></div></div></div>`}
async function changePw(){const a=$('#pw1').value,b=$('#pw2').value;
 if(a.length<8)return toast('비밀번호는 8자 이상으로 정하세요.');if(a!==b)return toast('두 비밀번호가 다릅니다.');
 if(!LIVE)return toast('체험 모드에서는 비밀번호를 바꾸지 않습니다.');
 const {error}=await db.auth.updateUser({password:a});if(error)return toast('변경 실패: '+error.message);
 $('#pw1').value='';$('#pw2').value='';toast('비밀번호를 바꿨습니다. 다음 로그인부터 새 비밀번호를 쓰세요.')}
async function saveInfo(){
 const ie=infoErr(false);if(ie)return toast(ie);
 const row={id:ME.id,dept:$('#au_dept').value.trim(),student_no:$('#au_sno').value.trim(),updated_at:new Date().toISOString()};
 const r=await db.from('student_info').upsert(row,{onConflict:'id'});
 if(r.error)return toast('저장 실패: '+r.error.message);
 INFO=row;toast('저장했습니다.');render();window.scrollTo(0,0);
}
async function logout(){if(LIVE)await db.auth.signOut();location.reload()}

/* ================= 상태 판정 ================= */
function gistState(p){
 const g=(p.gist||'').trim();
 if(!g)return{k:'empty',ok:false,m:'아직 요지를 쓰지 않았습니다.'};
 if(g.length<10)return{k:'short',ok:false,m:'너무 짧습니다. 주장이 드러나는 완결된 한 문장으로 쓰세요.'};
 const L=lcs(g,p.text);
 if(L>=14||(norm(g).length>=10&&L/norm(g).length>0.6))return{k:'copy',ok:false,m:`원문과 ${L}자가 연속으로 같습니다. 원문 문장을 옮기지 말고 자신의 말로 압축하세요.`};
 if(/^이\s*단락은.*(설명|소개|이야기|다룬|서술)/.test(g))return{k:'topic',ok:false,m:'‘무엇에 대해 설명한다’는 주제 소개입니다. 단락이 주장하는 내용 자체를 쓰세요.'};
 if(/[.?!]\s*\S/.test(g))return{k:'multi',ok:false,m:'두 문장 이상입니다. 한 문장으로 압축하세요. 압축되지 않는다면 단락에 주장이 둘 섞여 있다는 신호입니다.'};
 if(!p.role)return{k:'norole',ok:false,m:'요지는 좋습니다. 단락의 역할을 골라 주세요.'};
 if(p.changed)return{k:'changed',ok:false,m:'본문이 수정되었습니다. 요지가 여전히 맞는지 확인하고 다시 저장하세요.'};
 return{k:'ok',ok:true,m:'완료'};
}
const anOK=p=>AN.every(([k])=>len(p.an&&p.an[k])>=2);
const respOK=r=>r&&r.verdict&&len(r.plan)>=10;
function doneFlags(D,X,rev,DR){
 DR=DR||{given:[],received:[]};const recv=DR.received.filter(r=>r.summary&&r.summary.submitted);
 const P=D.paras||[],pts=(D.ai||[]).filter(e=>!e.refusal).flatMap(e=>e.points);
 const need=(X?X.comments:[]).filter(c=>!noResp(c)),fb=X?X.feedback:[];
 return [!!D.intro,P.length>=2&&len(D.thesis)>=10,P.length>0&&P.every(p=>gistState(p).ok),P.length>0&&P.every(anOK),(D.outline||[]).every(r=>len(r)>=20)&&selfDone(D),
  pts.length>0,pts.length>0&&pts.every(p=>p.verdict&&len(p.reason)>=20&&(p.verdict==='거부'||len(p.plan)>=10)),rev>0,DR.given.some(r=>r.summary&&r.summary.submitted),
  (need.length+fb.length+recv.length)>0&&need.every(c=>respOK(c.resp))&&fb.every(f=>respOK(f.resp))&&recv.every(drRespDone),
  (D.rev||[]).length>=2&&D.rev.every(r=>len(r.gist)>=10||r.op==='삭제')&&len(D.revReason)>=20,D.status==='제출 완료',len(D.meetNotes)>=10];
}
const stepDone=i=>!!S&&doneFlags(S,MY,MYREV.n,MYDR)[i];
const pctOf=f=>Math.round(f.slice(1).filter(Boolean).length/12*100);
const gistsDone=()=>S.paras.length>0&&S.paras.every(p=>gistState(p).ok);
const anDone=()=>S.paras.length>0&&S.paras.every(anOK);
function locked(i){return false}
const lockMsg={5:'요지·논증 요소 완성 후 열림',6:'AI 질문 후 열림'};

/* ================= 상단·내비게이션 ================= */
function renderWho(){
 const rl=ME.role==='teacher'?'교수자':'학생',cls=ME.class_code?(CLASSES.find(c=>c.code===ME.class_code)||{}).name||ME.class_code:'';
 if(!LIVE){
  const us=db._users();
  $('#who').innerHTML=`<span class="demo">체험 모드</span><span class="hint">체험 계정</span><select onchange="demoSwitch(this.value)">${us.map(u=>`<option value="${u.id}" ${u.id===ME.id?'selected':''}>${esc(u.name)} (${u.role==='teacher'?'교수자':'학생'})</option>`).join('')}</select><span id="saved"></span>`;
 }else{
  $('#who').innerHTML=`<span class="chip"><b>${esc(ME.name)}</b> · ${rl}${cls?' · '+esc(cls):''}</span>${ME.role==='student'&&!INFO_MISSING?'<button class="btn s" onclick="showInfo(true)">내 정보</button>':ME.role==='teacher'?'<button class="btn s" onclick="showPwOnly()">비밀번호</button>':''}<button class="btn s" onclick="logout()">로그아웃</button><span id="saved"></span>`;
 }
}
async function demoSwitch(id){if(SAVE.pending)await flushSave();db._setMe(id);ME=db._me();await afterLogin()}
async function demoReset(k){if(!confirm('체험 데이터를 처음 상태로 되돌릴까요?'))return;db._reset(k);ME=db._me();await afterLogin()}
function recvCount(){if(!MY)return 0;return MY.comments.filter(c=>!c.auto&&c.author!==ME.id).length+MY.feedback.length+((MYDR&&MYDR.received)||[]).filter(r=>r.summary&&r.summary.submitted).length}
function newRecv(){const k='aidt-seen9-'+ME.id,n=recvCount();let seen=0;try{seen=+localStorage.getItem(k)||0;if(S.step===9){localStorage.setItem(k,n);return 0}}catch(e){}return Math.max(0,n-seen)}
function renderNav(){try{ctPaint()}catch(e){}
 const fl=$('#flow');
 if(ME.role==='teacher'){
  $('#gprog').style.display='none';
  fl.innerHTML=`<div class="flowin"><div class="ph"><div class="ph-t"><b style="background:#1f4e9c"></b>교수자</div><div class="ph-s">
   <button class="fs wide ${UI.tpage==='dash'?'on':''}" onclick="tgo('dash')"><i>★</i><span>학생 현황</span></button>
   <button class="fs wide ${UI.tpage==='drafts'?'on':''}" onclick="tgo('drafts')"><i>📄</i><span>초고 올리기</span></button>
   <button class="fs wide ${UI.tpage==='plan'?'on':''}" onclick="tgo('plan')"><i>📌</i><span>오늘 활동·조 편성</span></button>
   <button class="fs wide ${UI.tpage==='timer'?'on':''}" onclick="tgo('timer')"><i>⏱</i><span>수업 타이머</span></button>
   <button class="fs wide ${UI.tpage==='classes'?'on':''}" onclick="tgo('classes')"><i>#</i><span>분반·참여 코드</span></button></div></div></div>`;
  return;
 }
 const f=doneFlags(S,MY,MYREV.n,MYDR);
 const nw=newRecv();
 const item=i=>`<button class="fs ${i===9&&nw?'newdot':''} ${S.step===i?'on':''} ${f[i]?'done':''} ${PLAN.steps.length&&!inPlan(i)?'off':''} ${inPlan(i)?'today':''} ${STEPS[i].give?'give':''} ${STEPS[i].recv?'recv':''}" onclick="go(${i})" title="${sn(i)} · ${STEPS[i].t}"><i>${f[i]?'✓':sym(i)}</i><span>${STEPS[i].give?'✍️ ':STEPS[i].recv?'📥 ':''}${JLAB[i]}</span></button>`;
 fl.innerHTML=`<div class="flowin"><button class="fintro ${S.step===0?'on':''}" onclick="go(0)" title="학습 안내"><i>i</i><span>안내</span></button>
  ${PHASES.map(([r,t,ids,c,sh],k)=>`${k?'<span class="farrow">›</span>':''}<div class="ph ${ids.includes(S.step)?'cur':''}"><div class="ph-t"><b style="background:${c}"></b>${r}. <span class="pl">${t}</span><span class="ps">${sh}</span><em>${ids.filter(i=>f[i]).length}/${ids.length}</em></div><div class="ph-s">${ids.map(item).join('')}</div></div>`).join('')}</div>
  <div class="fnow">${S.step?`${sn(S.step)} · ${STEPS[S.step].t}`:'학습 안내'}</div>
  <button class="fmini" onclick="UI.flowOpen=!UI.flowOpen;renderNav()" aria-expanded="${!!UI.flowOpen}">
   <span class="fm-now"><b>${S.step?sn(S.step):'안내'}</b> ${S.step&&S.step!==12?STEPS[S.step].t:S.step?'':'학습 안내'}${f[S.step]&&S.step?' ✓':''}</span>
   <span class="fm-dots">${ORDER.slice(1).map(i=>`<i class="${f[i]?'d':''} ${S.step===i?'c':''}"></i>`).join('')}</span>
   ${nw?'<span class="fm-new" onclick="event.stopPropagation();go(9)">● 새 의견</span>':''}<span class="fm-tog">${UI.flowOpen?'접기 ▴':'전체 단계 ▾'}</span></button>`;
 fl.classList.toggle('open',!!UI.flowOpen);
 const on=fl.querySelector('.fs.on');if(on&&fl.scrollWidth>fl.clientWidth)on.scrollIntoView({inline:'center',block:'nearest'});
 const now=new Set(f.map((v,i)=>v?i:-1).filter(i=>i>0));
 if(DONE_SEEN){const nw=[...now].filter(i=>!DONE_SEEN.has(i));if(nw.length)toast(`🎉 ${nw[0]}단계 ‘${STEPS[nw[0]].t}’ 완료! 잘하고 있어요.`,true)}
 DONE_SEEN=now;
 $('#gprog').style.display='';const p=pctOf(f);$('#gbar').style.width=p+'%';$('#gpct').textContent=p+'%';
}
function toolsHTML(){
 if(ME.role==='teacher')return !LIVE?`<div class="toolsrow"><span class="hint">체험 데이터</span><button class="btn s" onclick="demoReset('draft')">↺ 작성 중으로</button><button class="btn s" onclick="demoReset('full')">📘 완성본으로</button></div>`:'';
 return `<div class="toolsrow"><button class="btn s p" onclick="openShelf()">📄 동료 초고 읽기</button><button class="btn s" onclick="go(0)">ⓘ 학습 안내</button><button class="btn s" onclick="viewPortfolio()">📄 학습 기록 보기·PDF</button><button class="btn s" onclick="dlPortfolio()">⬇ 학습 기록 Word(.docx)</button>${!LIVE?`<span class="hint" style="margin-left:6px">체험 데이터</span><button class="btn s" onclick="demoReset('draft')">↺ 작성 중으로</button><button class="btn s" onclick="demoReset('full')">📘 모든 단계 완성본</button>`:''}</div>`;
}
async function go(n){
 {const am=document.getElementById('aimodal');if(am)am.remove()}
 if(bodyPending()){applyText(S.bodyDraft,true);toast('1단계 본문을 저장하고 단락을 나누었습니다.')}
 const un=typedInputs().filter(e=>e.id!=='body');if(un.length&&!confirm('아직 ‘남기기 · 추가 · 보내기’를 누르지 않은 글이 있습니다.\n이동하면 그 글은 지워집니다. 그래도 이동할까요?\n(취소를 누르면 이 화면에 남습니다)'))return;
 if(locked(n))toast(n===5?'AI 단계는 중심 주장·모든 단락의 요지·논증 요소를 완성해야 열립니다.':'먼저 5단계에서 AI에게 질문하세요.');
 S.step=n;UI.sel=null;UI.pending=null;UI.flowOpen=false;UI.shelf=false;$('#selbtn').style.display='none';save();
 if(n===7){VIEW=null;PEERS=await q(db.from('projects').select('*').eq('shared',true).neq('owner',ME.id).order('updated_at',{ascending:false}));PEERS=PEERS.filter(p=>p.class_code===ME.class_code)}
 if(n>=8&&n<=12){MY=await loadCtx(MYP.id);await loadDR()}
 if(n===12){PEERS=await q(db.from('projects').select('*').eq('shared',true).neq('owner',ME.id));PEERS=PEERS.filter(p=>p.class_code===ME.class_code);MYC=await q(db.from('comments').select('*').eq('author',ME.id));await loadRoster()}
 if(n===8){await loadCounts();await loadRoster()}
 if(n===7||n===8||n===1||n===5)await loadDrafts(ME.class_code);
 render();window.scrollTo(0,0);
}
function head(i,concept,open){const s=STEPS[i],dn=stepDone(i);return `<section class="hero">${dn&&i>0?'<span class="ribbon">✓ 완료한 단계</span>':''}<div class="htext"><span class="hstep">${i?sn(i)+' · '+s.g.replace(/^[ⅠⅡⅢⅣ]+\. /,''):'시작하기'}${s.core?' · 핵심 활동':''}</span>${s.give?'<span class="hstep hrole">✍️ 내가 동료를 검토하는 페이지</span>':s.recv?'<span class="hstep hrole">📥 내가 받은 검토를 보는 페이지</span>':''}<h2>${s.t}</h2><p class="lead">${s.goal}</p><p class="cheer">✦ ${CHEER[i]}</p></div><div class="hart">${ART.hero(i)}</div></section>${concept?`<details class="concept" ${open&&!seenConcept(i)&&!isPhone()?'open':''}><summary>개념 익히기</summary>${concept}</details>`:''}`}
const isPhone=()=>window.innerWidth<=640;
function seenConcept(i){const k='aidt-concept-'+(ME&&ME.id)+'-'+i;let v=false;try{v=!!localStorage.getItem(k);localStorage.setItem(k,'1')}catch(e){}return v}
function heroT(t,lead){return `<section class="hero"><div class="htext"><span class="hstep">교수자</span><h2>${t}</h2><p class="lead">${lead}</p></div><div class="hart">${ART.hero('t')}</div></section>`}
function nextBtn(i){
 if(inPlan(i)){const k=PLAN.steps.indexOf(i),nx=PLAN.steps[k+1];
  return `<div class="row" style="margin-top:18px">${k>0?`<button class="btn" onclick="go(${PLAN.steps[k-1]})">← 이전: ${STEPS[PLAN.steps[k-1]].t}</button>`:''}${nx!==undefined?`<button class="btn p" onclick="go(${nx})">오늘 할 일 다음: ${STEPS[nx].t} →</button>`:`<span class="notice i" style="margin:0">📌 오늘 할 일의 마지막 단계입니다. 마치면 교수자의 안내를 기다리세요.</span>`}</div>`}
 const nx=nextOf(i),pv=prevOf(i);
 return nx!==undefined?`<div class="row" style="margin-top:18px">${i>0&&pv!==undefined?`<button class="btn" onclick="go(${pv})">← 이전</button>`:''}<button class="btn p" onclick="go(${nx})">다음: ${STEPS[nx].t} →</button></div>`:''}

/* ================= 0. 안내 ================= */
function step0(){
 return head(0)+`
 <div class="card"><h3>이 교과서에서 하는 일</h3>
  <p class="progline"><b>AI 비판적 문해력 및 의사소통 역량 강화 프로그램</b> · 글쓰기 디지털 교과서입니다. AI의 답을 그대로 믿지 않고 <b>근거로 따져 읽는 힘</b>(비판적 AI 문해력)과, 내 글을 <b>말로 설명하고 동료와 의견을 주고받는 힘</b>(의사소통 역량)을 글쓰기 안에서 함께 기릅니다.</p>
  <p>이미 써 둔 자신의 글을 <b>단락 요지</b>로 압축하고, 그 요지를 바탕으로 논증 구조를 분석·점검한 뒤, AI와 동료의 의견을 <b>비판적으로 검토</b>해 <b>수정개요</b>를 세웁니다. 이 교과서는 글을 대신 고쳐 주지 않습니다. 고쳐야 할 곳을 스스로 찾고, 왜 그렇게 고치는지 설명할 수 있게 돕습니다.</p>
  <div class="flow">${ORDER.slice(1).map((i,k)=>`<span class="${STEPS[i].core?'k':''}">${sym(i)} ${STEPS[i].t}</span>${k<11?'<i>→</i>':''}`).join('')}</div>
 </div>
 <div class="journey"><h3>나의 고쳐 쓰기 여정</h3><p class="hint" style="margin:0 0 6px">단계를 마칠 때마다 돌다리가 초록색으로 바뀝니다. 마지막 깃발까지 가 봅시다.</p>${ART.journey(doneFlags(S,MY,MYREV.n,MYDR),S.step,JLAB)}</div>
 <div class="prin">
  <div>${ART.prin[0]}<b>① 요지는 내 말로</b>모든 활동의 출발점은 단락마다 직접 쓴 한 문장 요지입니다. 원문 문장을 그대로 옮기면 안 됩니다(내 파일에 써 둔 요지를 붙여 넣는 것은 괜찮습니다). 요지가 안 써지는 단락이 곧 고쳐야 할 단락입니다.</div>
  <div>${ART.prin[1]}<b>② AI는 요지로 먼저, 전문은 내 판단으로</b>각자 쓰는 AI에 중심 주장과 요지로 먼저 묻습니다. 내 초고 전문을 넣을지는 글의 완성도와 보안이 필요한 내용인지를 따져 스스로 정합니다. 동료의 글은 넣지 않습니다. AI의 답은 복사하지 않고 자기 말로 요약합니다.</div>
  <div>${ART.prin[2]}<b>③ 판단은 내가 한다</b>AI의 지적은 수용·부분 수용·거부로, 동료의 의견은 수용·부분 수용·보류로 판단하고 근거를 씁니다. 그 판단의 기록이 수정개요가 됩니다.</div>
 </div>
 <div class="notice i" style="margin-top:14px">작업 내용은 자동으로 저장됩니다. ${LIVE?'다른 기기에서 로그인해도 이어서 작업할 수 있고, 교수자가 진행 상황을 확인합니다.':'<b>체험 모드</b>에서는 이 브라우저에만 저장됩니다. 오른쪽 위에서 체험 계정을 바꾸면 동료·교수자 화면을 볼 수 있습니다.'}</div>
 ${!LIVE?'<div class="notice a">모든 화면을 먼저 둘러보려면 왼쪽 아래 <b>‘체험 데이터: 모든 단계 완성본’</b>을 누르세요.</div>':''}
 <div class="row" style="margin-top:18px"><button class="btn p" onclick="S.intro=true;go(1)">학습 시작하기 →</button></div>`;
}

/* ================= 1. 기본 정보 ================= */
function step1(){
 const txt=S.bodyDraft!=null?S.bodyDraft:S.paras.map(p=>p.text).join('\n\n');
 return head(1,`<p><b>주제</b>는 ‘무엇에 대해 쓰는가’이고, <b>중심 주장</b>은 ‘글 전체에서 입증하려는 핵심 명제’입니다. 찬반이 갈릴 수 있는 하나의 평서문이어야 합니다.</p>
 <div class="ex"><div class="bad">✗ 주제: 생성형 AI와 대학 교육</div><div class="bad">✗ 질문: 생성형 AI를 어디까지 써야 할까?</div><div class="good">✓ 중심 주장: 대학은 학습자의 사고 과정을 대신하는 생성형 AI 활용을 제한해야 한다.</div></div>`,true)+`
 ${tplCard(true)}
 <div class="card"><h3>기본 정보</h3>
  <label class="f">글 제목</label><input class="t" value="${esc(S.title)}" oninput="S.title=this.value;save()">
  <label class="f">작성자</label><input class="t" value="${esc(S.author)}" oninput="S.author=this.value;save()">
  <label class="f">중심 주장 — 글 전체에서 입증하려는 핵심 명제 한 문장</label>
  <input class="t" maxlength="100" value="${esc(S.thesis)}" placeholder="예: 대학은 ○○한 생성형 AI 활용을 제한해야 한다." oninput="S.thesis=this.value;save();renderNav();$('#thc').textContent=this.value.length" ${NP}>
  <div class="hint"><span id="thc">${(S.thesis||'').length}</span>/100자 · 본문 문장을 복사하지 말고, 글을 다 읽은 지금 시점에서 다시 써 보세요.</div>
 </div>
 <div class="card"><h3>본문</h3>
  ${SAVEHINT('6단락 요약문은')}
  <div class="row" style="margin-bottom:8px">
   <label class="btn">📄 파일 올리기 (.docx · .txt · .md)<input type="file" accept=".docx,.txt,.md" hidden onchange="upload(this.files[0])"></label>
   <span class="hint">또는 아래에 직접 쓰세요. 줄바꿈으로 단락을 구분합니다.</span>
  </div>
  <textarea id="body" class="t body" oninput="S.bodyDraft=this.value;save()" placeholder="여기에 글을 쓰세요. 한 단락이 끝나면 줄을 바꿉니다.">${esc(txt)}</textarea>
  <div class="row" style="margin-top:8px"><button class="btn p" onclick="applyText($('#body').value)">본문 저장 · 단락 나누기</button>${S.paras.length?'<button class="btn" onclick="cancelBody()">🗑 올린 본문 취소</button>':''}${undoBtn('body')}<span class="hint">현재 ${S.paras.length}개 단락 · 취소한 뒤 파일이나 붙여 넣기로 다시 올릴 수 있습니다.</span></div>
  <div class="notice i">🔒 본문은 <b>AI에게 전송되지 않습니다.</b> 동료 검토에 공개하기 전까지는 교수자만 볼 수 있습니다.</div>
 </div>`+myDraftCard()+nextBtn(1);
}
function undoBtn(k){return S._undo&&S._undo.k===k?`<button class="btn" onclick="undoCancel()">↩ 방금 취소한 것 되살리기</button>`:''}
function cancelBody(){if(!confirm('올린 본문(요약문)을 취소할까요?\n단락마다 고른 역할과 쓴 요지도 함께 지워집니다.\n방금 취소한 것은 ‘되살리기’로 한 번 되돌릴 수 있습니다.'))return;
 S._undo={k:'body',paras:JSON.parse(JSON.stringify(S.paras)),title:S.title};S.paras=[];S.bodyDraft=null;save();render();toast('본문을 취소했습니다. 다시 올리면 됩니다.')}
function clearGists(){if(!confirm('모든 단락의 역할·관계·요지를 지우고 처음부터 다시 쓸까요?\n방금 지운 것은 ‘되살리기’로 한 번 되돌릴 수 있습니다.'))return;
 S._undo={k:'gist',paras:JSON.parse(JSON.stringify(S.paras))};S.paras.forEach(p=>{p.gist='';p.role='';p.rel='';p.changed=false});save();render();toast('요지를 모두 지웠습니다. 다시 쓰세요.')}
function undoCancel(){const u=S._undo;if(!u)return;if(u.k==='body'&&S.paras.length&&!confirm('지금 올라와 있는 본문을 버리고, 취소했던 본문으로 되돌릴까요?'))return;
 S.paras=u.paras;if(u.title&&!S.title)S.title=u.title;S._undo=null;save();render();toast('되살렸습니다.')}
function bodyPending(){return S&&S.bodyDraft!=null&&S.bodyDraft.trim()&&S.bodyDraft.split(/\n+/).map(x=>x.trim()).filter(Boolean).join('\n')!==S.paras.map(p=>p.text).join('\n')}
function applyText(txt,quiet){S.bodyDraft=null;
 const lines=txt.split(/\n+/).map(s=>s.trim()).filter(Boolean);
 S.paras=lines.map((t,i)=>{const o=S.paras[i];if(o){const ch=o.text!==t;return{...o,text:t,changed:o.changed||(ch&&!!o.gist)}}return{text:t,gist:'',role:'',rel:'',an:emptyAn(),changed:false}});
 save();if(quiet)return;render();toast(`${lines.length}개 단락으로 나누었습니다.`);
}
async function upload(f){if(!f)return;try{let t;if(/\.docx$/i.test(f.name))t=await readDocx(f);else t=await f.text();if(!S.title)S.title=f.name.replace(/\.[^.]+$/,'');applyText(t)}catch(e){toast('파일을 읽지 못했습니다: '+e.message)}}
async function zipEntries(file,want){
 const u=new Uint8Array(await file.arrayBuffer()),dv=new DataView(u.buffer),out={};
 let e=-1;for(let i=u.length-22;i>=0;i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}
 if(e<0)throw new Error('압축 형식(docx·hwpx)이 아닙니다');
 const n=dv.getUint16(e+10,true);let o=dv.getUint32(e+16,true);
 for(let k=0;k<n;k++){
  const m=dv.getUint16(o+10,true),cs=dv.getUint32(o+20,true),nl=dv.getUint16(o+28,true),xl=dv.getUint16(o+30,true),cl=dv.getUint16(o+32,true),lo=dv.getUint32(o+42,true);
  const name=new TextDecoder().decode(u.slice(o+46,o+46+nl));
  if(want(name)){const ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),raw=u.slice(ds,ds+cs);
   out[name]=m===0?new TextDecoder().decode(raw):await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}
  o+=46+nl+xl+cl;
 }
 return out;
}
/* PDF 읽기: pdf.js(Apache-2.0)를 PDF를 올릴 때만 불러옴 */
let PDFJS=null;
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('PDF 읽기 도구를 불러오지 못했습니다'));document.head.appendChild(s)})}
async function readPdf(f){
 if(!PDFJS){await loadScript('vendor/pdfjs/pdf.min.js');PDFJS=window.pdfjsLib;PDFJS.GlobalWorkerOptions.workerSrc='vendor/pdfjs/pdf.worker.min.js'}
 let doc;try{doc=await PDFJS.getDocument({data:new Uint8Array(await f.arrayBuffer()),cMapUrl:'vendor/pdfjs/cmaps/',cMapPacked:true}).promise}catch(e){throw new Error(/Password/i.test(e.name||e.message)?'암호가 걸린 PDF라 읽을 수 없습니다. 암호를 풀고 다시 올려 주세요.':'열 수 없는 PDF입니다. 파일이 손상되지 않았는지 확인하거나 .docx·.hwpx로 올려 주세요.')}
 const all=[];
 for(let pn=1;pn<=doc.numPages;pn++){
  const page=await doc.getPage(pn),tc=await page.getTextContent();
  const it=tc.items.filter(i=>i.str!==undefined&&i.str.trim()).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:Math.abs(i.transform[3])||i.height||10}));
  it.sort((a,b)=>b.y-a.y||a.x-b.x);
  const lines=[];
  for(const i of it){const L=lines.find(l=>Math.abs(l.y-i.y)<=Math.max(2,i.h*0.35));
   if(L){L.items.push(i)}else lines.push({y:i.y,items:[i]})}
  lines.forEach(l=>{l.items.sort((a,b)=>a.x-b.x);let t='',end=null;
   for(const i of l.items){const g=end===null?0:i.x-end,hb=/[가-힣]/.test(i.s[0]||'')&&/[A-Za-z0-9)]$/.test(t);if(end!==null&&g>i.h*(hb?0.3:0.17)&&!t.endsWith(' ')&&!i.s.startsWith(' '))t+=' ';t+=i.s;end=i.x+i.w}
   l.t=t.replace(/\s+/g,' ').trim();l.x0=l.items[0].x;l.x1=end;l.h=Math.max(...l.items.map(i=>i.h));l.page=pn});
  lines.sort((a,b)=>b.y-a.y);
  all.push(...lines.filter(l=>l.t&&!/^[-–—\s]*\d{1,3}[-–—\s]*$/.test(l.t)&&!/^-?\s*\d+\s*\/\s*\d+\s*-?$/.test(l.t)));
 }
 if(!all.length||all.map(l=>l.t).join('').replace(/\s/g,'').length<20)throw new Error('글자가 없는 PDF(스캔한 이미지)라 읽을 수 없습니다. 원본 .docx나 .hwpx로 올려 주세요.');
 const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[Math.floor(b.length/2)]||0};
 const bodyH=med(all.map(l=>l.h)),body=[],notes=[];
 all.forEach(l=>(l.h<bodyH*0.82?notes:body).push(l));
 const left=med(body.map(l=>Math.round(l.x0))),right=[...body.map(l=>l.x1)].sort((a,b)=>a-b)[Math.floor(body.length*0.9)]||0;
 const gaps=[];for(let i=1;i<body.length;i++)if(body[i].page===body[i-1].page)gaps.push(body[i-1].y-body[i].y);const gap=med(gaps)||bodyH*1.6;
 // 문단 나누기 + 줄 끝 이음 판단(한글 단어가 줄 끝에서 잘렸는지)
 const groups=[];let g=null;
 body.forEach((l,i)=>{const prev=body[i-1];
  const brk=!prev||prev.x1<right-bodyH*2.2||l.x0>left+bodyH*0.8||(l.page===prev.page&&prev.y-l.y>gap*1.45)||Math.abs(l.x0-left)>bodyH*6;
  if(brk||!g){g=[];groups.push(g)}g.push(l)});
 const words=new Set(),wc={};body.forEach(l=>l.t.split(/\s+/).forEach(w=>{const k=w.replace(/[^가-힣A-Za-z0-9]/g,'');if(k){words.add(k);wc[k]=(wc[k]||0)+1}}));
 const joins=[];groups.forEach(G=>G.forEach((l,i)=>{if(i)joins.push([G[i-1],l])}));
 const dec=joins.map(([a,b])=>{const at=a.t.split(' ').pop(),bt=b.t.split(' ')[0];
  if(/[A-Za-z]-$/.test(at))return 'hy';
  if(!/[가-힣]$/.test(at)||!/^[가-힣]/.test(bt))return 'sp';
  const A=at.replace(/[^가-힣A-Za-z0-9]/g,''),B=bt.replace(/[^가-힣A-Za-z0-9]/g,'');
  const SOLO=/^(수|것|등|및|더|잘|못|안|그|이|저|한|두|세|네|몇|각|전|총|또|꼭|곧|늘|단|왜|뭐|좀|때|중|간|내|외|후|앞|뒤|위|곳|면|측|데|바|줄|채|듯|뿐|만|분|번|개|명|년|월|일|건|씩)$/;
  const PART=/^(을|를|은|는|가|의|에|도|만|와|과|로|으로|에서|에게|께|까지|부터|보다|처럼|마저|조차|이나|나|란|이란|라는|이라는|로서|로써|으로서|으로써)$/;
  const VEND=/^(한다|하는|하고|하며|하면|하여|해야|했다|하지|하게|하기|하거나|하던|했던|하려|하려면|하므로|하지만|했지만|해도|하여도|되거나|되지만|되던|한|할|함|합니다|했고|했으나|하였다|된다|되는|되고|되어|되며|된|될|됨|됩니다|됐다|되었다|시킨다|시키는|적|적인|적으로|성|화|화된|화한다|들|들은|들이|들을|들의)$/;
  const Bp=B.replace(/[^가-힣]/g,'');
  if(/^(다|요|고|며|면|지|게|서|니|까|죠|라|자)[.,!?…”’"')]*$/.test(bt))return 'nj';
  if(A.length===1&&!SOLO.test(A))return 'nj';
  if(VEND.test(Bp)&&/(야|게|지|고|도|록|려|면|서)$/.test(A))return 'sp';
  if(PART.test(Bp)||VEND.test(Bp))return 'nj';
  if(A.length===1&&SOLO.test(A))return 'sp';
  if(words.has(A+B)||(words.has(A+B.slice(0,1))&&!words.has(A)))return 'nj';
  if((wc[A]||0)>0&&(wc[B]||0)>0&&words.has(A)&&words.has(B)&&A.length>1&&B.length>1)return 'sp?';
  return '?'});
 const ragged=joins.filter(([a])=>a.x1<right-bodyH*2.5).length>joins.length*0.3;
 const nNj=dec.filter(d=>d==='nj').length,nSp=dec.filter(d=>d==='sp?').length,def=ragged?'sp':(nNj>=nSp?'nj':'sp');
 let k=0;const paras=groups.map(G=>G.reduce((cur,l,i)=>{if(!i)return l.t;const d=dec[k++];
  if(d==='hy')return cur.slice(0,-1)+l.t;if(d==='nj'||(d==='?'&&def==='nj'))return cur+l.t;return cur+' '+l.t},''));
 let t=paras.join('\n');
 const nt=[];notes.forEach((l,i)=>{const prev=notes[i-1];if(prev&&prev.page===l.page&&prev.y-l.y<l.h*1.8&&!/^\d{1,3}[).]?\s/.test(l.t))nt[nt.length-1]+=' '+l.t;else nt.push(l.t)});
 if(nt.length)t+='\n[각주]\n'+nt.join('\n');
 return t;
}
async function readAnyFile(f){
 if(/\.hwp$/i.test(f.name))throw new Error('한글(.hwp) 파일은 읽을 수 없습니다. 한글에서 ‘다른 이름으로 저장’ → .hwpx 또는 .docx로 저장해 올려 주세요.');
 if(/\.pdf$/i.test(f.name))return await readPdf(f);
 if(/\.hwpx$/i.test(f.name)){const z=await zipEntries(f,n=>/^Contents\/section\d+\.xml$/.test(n));const keys=Object.keys(z).sort((a,b)=>parseInt(a.match(/\d+/))-parseInt(b.match(/\d+/)));if(!keys.length)throw new Error('한글 본문을 찾지 못했습니다');
  const own=(t,p)=>{let a=t.parentNode;while(a&&a.localName!=='p')a=a.parentNode;return a===p};
  return keys.map(k=>{const d=new DOMParser().parseFromString(z[k],'application/xml');return [...d.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].filter(t=>own(t,p)).map(t=>t.textContent).join('')).filter(x=>x.trim()).join('\n')}).join('\n')}
 if(/\.docx$/i.test(f.name)){const z=await zipEntries(f,n=>n==='word/document.xml'||n==='word/footnotes.xml'),W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  if(!z['word/document.xml'])throw new Error('본문을 찾지 못했습니다');
  const ptext=xml=>{const d=new DOMParser().parseFromString(xml,'application/xml');return [...d.getElementsByTagNameNS(W,'p')].map(p=>[...p.getElementsByTagNameNS(W,'t')].map(t=>t.textContent).join('')).filter(x=>x.trim())};
  let t=ptext(z['word/document.xml']).join('\n');
  if(z['word/footnotes.xml']){const fn=ptext(z['word/footnotes.xml']);if(fn.length)t+='\n[각주]\n'+fn.map((x,i)=>(i+1)+') '+x).join('\n')}
  return t}
 return await f.text();
}
async function readDocx(file){
 const u=new Uint8Array(await file.arrayBuffer()),dv=new DataView(u.buffer);
 let e=-1;for(let i=u.length-22;i>=0;i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}
 if(e<0)throw new Error('docx 형식이 아닙니다');
 const n=dv.getUint16(e+10,true);let o=dv.getUint32(e+16,true);
 for(let k=0;k<n;k++){
  const m=dv.getUint16(o+10,true),cs=dv.getUint32(o+20,true),nl=dv.getUint16(o+28,true),xl=dv.getUint16(o+30,true),cl=dv.getUint16(o+32,true),lo=dv.getUint32(o+42,true);
  const name=new TextDecoder().decode(u.slice(o+46,o+46+nl));
  if(name==='word/document.xml'){
   const ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),raw=u.slice(ds,ds+cs);
   const xml=m===0?new TextDecoder().decode(raw):await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
   const d=new DOMParser().parseFromString(xml,'application/xml'),W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
   return [...d.getElementsByTagNameNS(W,'p')].map(p=>[...p.getElementsByTagNameNS(W,'t')].map(t=>t.textContent).join('')).filter(s=>s.trim()).join('\n');
  }
  o+=46+nl+xl+cl;
 }
 throw new Error('본문을 찾지 못했습니다');
}

/* ================= 2. 요지 ================= */
function gcls(g){return g.ok?'ok':['empty','norole','changed'].includes(g.k)?'mid':'bad'}
function step2(){
 if(!S.paras.length)return head(2)+`<div class="notice w">먼저 1단계에서 본문을 올리세요.</div>`;
 const done=S.paras.filter(p=>gistState(p).ok).length;
 return head(2,`<p><b>요지</b>는 그 단락이 독자에게 남겨야 할 <b>단 하나의 주장</b>입니다. 단락 속 문장을 옮기거나 이어 붙이면 요지 쓰기가 아닙니다. 요지가 한 문장으로 써지지 않는다면, 그 단락에는 주장이 둘 이상 섞여 있거나 주장이 없는 것입니다. 그 자체가 이미 수정할 곳을 알려 주는 진단입니다.</p>
 <div class="ex"><div class="bad">✗ 이 단락은 AI가 사고에 미치는 영향을 설명한다. <span class="hint">— 주제 소개일 뿐 주장이 아님</span></div><div class="bad">✗ 글쓰기는 완성된 생각을 옮겨 적는 일이 아니라 생각을 만들어 가는 과정이다. <span class="hint">— 원문 문장 복사</span></div><div class="good">✓ AI가 초고를 쓰면 생각을 만드는 과정이 생략된다. <span class="hint">— 자신의 말로, 단락의 주장을 한 문장에</span></div></div>
 <p class="hint">규칙: ① 한 문장 ② 100자 안팎(근거 줄은 2~3가지를 담으니 조금 길어도 됨) ③ 원문 문장 그대로 옮기기 금지 (내 파일에 미리 써 둔 요지는 붙여 넣어도 됨) ④ 단락의 역할과 앞 단락과의 관계 표시. 이 요지는 다음 단계의 ‘주장(소주제문)’이 되고, AI에게 전달되는 유일한 본문 정보가 됩니다.</p>`,true)+`
 ${tplCard(false)}
 ${SAVEHINT('여섯 줄 요지는')}
 <div class="row" style="justify-content:flex-end;gap:6px;margin-bottom:6px"><button class="btn s" onclick="clearGists()">🗑 요지 모두 지우고 다시 쓰기</button>${undoBtn('gist')}</div>
 <div class="row" style="justify-content:space-between"><b id="gcount">진행: ${done} / ${S.paras.length} 단락</b><span class="hint">입력하면 바로 점검됩니다</span></div>
 <div class="progress"><i id="gprog2" style="width:${done/S.paras.length*100}%"></i></div>
 ${S.paras.map((p,i)=>{const g=gistState(p);return `<div class="card"><div class="pcard">
  <div><div class="ptxt"><span class="pno">${i+1}</span>${esc(p.text)}</div></div>
  <div>
   ${TPL[i]&&p.role!==TPL[i][0]?`<div class="tplhint">📐 ${i+1}단락 추천 역할: <b>${TPL[i][0]}</b> — ${TPL[i][1]} <button class="btn s" onclick="setP(${i},'role','${TPL[i][0]}');render()">이 역할로</button></div>`:''}
   <div class="row"><div style="flex:1"><label class="f" style="margin-top:0">단락의 역할</label><select class="t" onchange="setP(${i},'role',this.value)"><option value="">선택</option>${ROLES.map(r=>`<option ${p.role===r?'selected':''}>${r}</option>`).join('')}</select></div>
   ${i>0?`<div style="flex:1"><label class="f" style="margin-top:0">앞 단락과의 관계</label><select class="t" onchange="setP(${i},'rel',this.value)"><option value="">선택</option>${RELS.map(r=>`<option ${p.rel===r?'selected':''}>${r}</option>`).join('')}</select></div>`:''}</div>
   <label class="f">${i+1}단락의 요지${TPL[i]?` (${TPL[i][0]})`:''} — 내 말로 한 줄</label>
   <textarea class="t" rows="3" maxlength="140" placeholder="${TPL[i]?esc(TPL[i][1])+' — 한 줄로':'이 단락이 독자에게 남겨야 할 주장은?'}" oninput="setGist(${i},this.value)">${esc(p.gist)}</textarea>
   <div class="gstate ${gcls(g)}" id="gs${i}">${g.ok?'✓ ':'• '}${g.m} <span class="hint" style="float:right">${(p.gist||'').length}/80</span></div>
  </div></div></div>`}).join('')}
 <div class="notice a">💡 요지가 잘 써지지 않는 단락을 기억해 두세요. 수정개요에서 가장 먼저 다뤄야 할 곳일 가능성이 큽니다.</div>`+nextBtn(2);
}
function setP(i,k,v){S.paras[i][k]=v;save();refreshGist(i);renderNav()}
function setGist(i,v){S.paras[i].gist=v;S.paras[i].changed=false;save();refreshGist(i);renderNav()}
function refreshGist(i){const el=$('#gs'+i);if(!el)return;const p=S.paras[i],g=gistState(p);el.className='gstate '+gcls(g);el.innerHTML=`${g.ok?'✓ ':'• '}${g.m} <span class="hint" style="float:right">${(p.gist||'').length}/80</span>`;
 const done=S.paras.filter(p=>gistState(p).ok).length;$('#gprog2').style.width=(done/S.paras.length*100)+'%';$('#gcount').textContent=`진행: ${done} / ${S.paras.length} 단락`}

/* ================= 3. 논증 요소 ================= */
function step3(){
 if(!S.paras.length)return head(3)+`<div class="notice w">먼저 1·2단계를 진행하세요.</div>`;
 const done=S.paras.filter(anOK).length;
 return head(3,`<p>2단계에서 쓴 요지가 각 단락의 <b>주장(소주제문)</b>입니다. 이제 그 주장을 무엇이 떠받치는지 분석합니다.</p>
 <div class="ex"><div><b>근거</b> 주장이 옳다고 믿을 이유나 자료 · <b>예시</b> 근거를 구체화하는 사례 · <b>전제</b> 근거에서 주장으로 넘어가려면 참이어야 하는 가정(글에 쓰여 있지 않은 숨은 전제 포함) · <b>반론</b> 예상되는 반대 의견 · <b>반박</b> 반론에 대한 응답</div></div>
 <p>해당 요소가 없으면 <b>‘없음’</b>이라고 쓰세요. ‘없음’이 많은 단락, 특히 <b>전제를 찾지 못한 근거 단락</b>과 <b>반론 없는 글</b>이 다음 단계의 점검 대상입니다. 원문 문장을 옮기지 말고 요약해서 쓰세요.</p>`,true)+`
 <div class="row" style="justify-content:space-between"><b id="acount">진행: ${done} / ${S.paras.length} 단락</b></div>
 <div class="progress"><i id="aprog" style="width:${done/S.paras.length*100}%"></i></div>
 ${S.paras.map((p,i)=>`<details class="card pacc" ${accOpen('a3',i,S.paras.findIndex(x=>!anOK(x)))?'open':''} ontoggle="UI.a3=UI.a3||{};UI.a3[${i}]=this.open"><summary><span class="pno">${i+1}</span><span class="pacc-t">${esc(cut(p.gist||'요지 미작성',38))}</span><em class="${anOK(p)?'ok':''}">${anOK(p)?'✓ 완료':AN.filter(([k])=>len(p.an[k])).length+'/'+AN.length}</em></summary><div class="pcard">
  <div><div class="ptxt"><span class="pno">${i+1}</span>${esc(p.text)}</div>
   <div class="gistbox"><small>주장(요지) · ${esc(p.role||'역할 미선택')}</small>${p.gist?esc(p.gist):'<i class="hint">2단계에서 요지를 먼저 쓰세요</i>'}</div></div>
  <div>${AN.map(([k,lab,h])=>`<div class="anrow"><label>${lab}<small>${h}</small></label><div><textarea class="t" rows="${k==='premise'?2:1}" maxlength="150" placeholder="${k==='premise'?'근거가 주장으로 이어지려면 무엇이 참이어야 하나?':'내 말로 요약, 없으면 ‘없음’'}" oninput="setAn(${i},'${k}',this.value)" ${NP}>${esc(p.an[k])}</textarea><div class="warnline" id="aw${i}${k}">${anWarn(p,k)}</div></div></div>`).join('')}</div>
 </div></details>`).join('')}`+nextBtn(3);
}
function accOpen(key,i,firstTodo){const m=UI[key];if(m&&m[i]!==undefined)return m[i];return i===(firstTodo<0?-1:firstTodo)}
function anWarn(p,k){return lcs(p.an[k]||'',p.text)>=20?'원문 문장을 옮긴 것 같습니다. 요약해서 쓰세요.':''}
function setAn(i,k,v){const p=S.paras[i];p.an=p.an||emptyAn();p.an[k]=v;save();const w=$('#aw'+i+k);if(w)w.textContent=anWarn(p,k);const done=S.paras.filter(anOK).length;$('#aprog').style.width=(done/S.paras.length*100)+'%';$('#acount').textContent=`진행: ${done} / ${S.paras.length} 단락`;renderNav()}

/* ================= 4. 역개요 ================= */
function diagnose(){
 const P=S.paras,out=[],has=r=>P.some(p=>p.role===r);
 if(!has('반론')&&!has('한계·조건')&&P.every(p=>none(p.an.counter)))out.push(['w','반론이 글 어디에도 없습니다(역할·논증 요소 모두). 반대 입장의 독자는 어디에서 설득을 멈출까요?']);
 P.forEach((p,i)=>{if(!none(p.an.counter)&&none(p.an.rebuttal))out.push(['w',`${i+1}단락: 반론은 있지만 반박이 없습니다. 반론을 인정만 하고 끝나면 오히려 중심 주장이 약해집니다.`])});
 const ev=P.filter(p=>p.role==='근거').length;
 if(ev<2)out.push(['w',`‘근거’ 역할 단락이 ${ev}개입니다. 중심 주장을 받치는 근거가 충분한지 확인하세요.`]);
 P.forEach((p,i)=>{
  if(p.role==='근거'&&none(p.an.premise))out.push(['w',`${i+1}단락: 근거 단락인데 전제를 ‘없음’으로 썼습니다. 근거에서 주장으로 넘어가는 다리가 정말 필요 없나요?`]);
  if(p.role==='근거'&&none(p.an.evidence))out.push(['w',`${i+1}단락: 근거 단락인데 근거가 비어 있습니다.`]);
  if(!none(p.an.premise)&&ABS.test(p.an.premise))out.push(['w',`${i+1}단락의 전제 “${cut(p.an.premise,40)}”는 범위가 넓습니다. 이 전제는 참입니까?`]);
  if(!none(p.an.premise)&&/(원인|인과|때문|결과)/.test(p.an.premise))out.push(['i',`${i+1}단락의 전제는 인과 관계를 가정합니다. 함께 나타나는 것(상관)과 원인이 되는 것(인과)을 구분했나요?`]);
  if(i>0&&!p.rel)out.push(['w',`${i+1}단락: 앞 단락과의 관계가 비어 있습니다.`]);
  if(ABS.test(p.gist))out.push(['w',`${i+1}단락 요지의 ‘${p.gist.match(ABS)[0]}’: 근거가 이만큼 넓은 범위를 보여 주나요? (과잉 일반화)`]);
  if(i>0&&p.rel==='결론 도출 (따라서)'&&P.slice(0,i).filter(x=>x.role==='근거').length<=1)out.push(['w',`${i+1}단락은 ‘따라서’로 이어지지만 앞선 근거가 충분하지 않을 수 있습니다.`]);
 });
 const adds=P.filter((p,i)=>i>0&&p.rel==='추가 (또한)').length;if(adds>=2)out.push(['i',`‘추가(또한)’ 관계가 ${adds}번 나옵니다. 근거를 나열만 하고 서로 받쳐 주지 않는 구조일 수 있습니다.`]);
 const last=P[P.length-1];
 if(last&&!['결론','반박'].includes(last.role))out.push(['i','마지막 단락의 역할이 ‘반박’이나 ‘결론’이 아닙니다.']);
 if(last&&S.thesis&&jacc(last.gist,S.thesis)<0.3)out.push(['w','중심 주장과 마지막 단락 요지의 표현이 많이 다릅니다. 결론이 중심 주장보다 강하거나 약해지지 않았는지 확인하세요.']);
 return out;
}
const SELFQ=[
 {s:'단락 하나하나',qs:[
  ['p1','모든 단락의 요지를 한 문장으로 쓸 수 있었는가?'],
  ['p2','각 단락에 중심 생각이 하나만 들어 있는가? (두 가지 주장이 섞인 단락은 없는가)'],
  ['p3','단락의 중심 문장(소주제문)이 단락 앞부분에서 분명히 드러나는가?'],
  ['p4','단락 안의 모든 문장이 그 단락의 중심 생각을 뒷받침하는가? (벗어난 문장은 없는가)'],
  ['p5','단락의 길이가 내용의 중요도에 맞게 균형 잡혀 있는가? (나누거나 합칠 단락은 없는가)']]},
 {s:'중심 주장과의 관계',qs:[
  ['t1','모든 단락의 요지가 중심 주장과 직접 연결되는가?','관계가 약해 빼도 되는 단락은 없는가?'],
  ['t2','요지만 이어 읽어도 중심 주장이 입증되는가?'],
  ['t3','글을 다 쓴 지금도 처음 세운 중심 주장이 그대로 맞는가? (쓰는 동안 주장이 바뀌거나 커지지 않았는가)'],
  ['t4','서론에서 밝힌 목적과 예고한 내용을 본론이 모두 다루는가?'],
  ['t5','결론이 새로운 주장을 덧붙이지 않고 본론의 논의를 바탕으로 정리하는가?']]},
 {s:'순서와 흐름',qs:[
  ['o1','단락의 배열에 분명한 원리(중요도, 인과, 시간, 일반→구체 등)가 있는가?'],
  ['o2','같은 내용이 여러 단락에 흩어져 반복되지 않는가?'],
  ['o3','각 단락의 첫 문장이 앞 단락과의 관계를 보여 주는가? (그러나·따라서·또한 등)'],
  ['o4','순서를 바꾸면 더 설득력이 생기는 단락은 없는가?'],
  ['o5','가장 강한 근거가 효과적인 위치에 놓여 있는가?']]},
 {s:'근거와 논증',qs:[
  ['e1','각 근거 단락에 구체적인 자료나 사례가 있는가?'],
  ['e2','근거들의 분량과 깊이가 한쪽에 치우치지 않고 균형 잡혀 있는가?'],
  ['e3','근거에서 주장으로 넘어가는 과정에 빠진 단계나 숨은 전제가 없는가?'],
  ['e4','지나친 일반화나 단정적 표현(모든, 반드시, 전혀 등) 없이 근거가 보여 주는 만큼만 주장하는가?'],
  ['e5','예상되는 반론을 다루는 자리가 있고, 그 반론에 응답하는가?']]},
 {s:'독자의 자리에서',qs:[
  ['r1','처음 읽는 독자도 단락마다 ‘이 내용이 왜 여기 있는가’를 알 수 있는가?'],
  ['r2','핵심 개념을 독자가 이해할 수 있게 정의하고, 같은 뜻으로 일관되게 쓰는가?'],
  ['r3','독자가 가장 먼저 반문할 지점에 답이 준비되어 있는가?'],
  ['r4','제목이 글의 중심 주장과 범위를 정확히 보여 주는가?']]}];
const SRATE=[['yes','그렇다'],['part','부분적으로'],['no','아니다']];
const selfQs=()=>SELFQ.flatMap(g=>g.qs);
const selfDone=D=>{const c=D.selfchk||{};return selfQs().every(([id])=>c[id]&&c[id].r&&(c[id].r==='yes'||len(c[id].n)>=10))};
function selfHTML(){
 const c=S.selfchk||{},n=selfQs().filter(([id])=>c[id]&&c[id].r).length,tot=selfQs().length;
 return `<div class="card"><h3>자가 점검 — 역개요로 내 글 살펴보기 (${n}/${tot})</h3>
 <p class="hint">글쓰기 센터에서 역개요를 검토할 때 쓰는 질문들입니다. 위의 뼈대(요지·논증 요소)를 보면서 답하세요. ‘부분적으로’나 ‘아니다’에는 <b>어느 단락이 문제이고 어떻게 고칠지</b> 쓰세요(10자 이상). 이 항목들은 10단계 수정개요의 ‘반영할 의견’으로 넘어갑니다.</p>
 <div class="progress"><i style="width:${n/tot*100}%"></i></div>
 ${SELFQ.map(g=>`<details ${g.qs.some(([id])=>!(c[id]&&c[id].r))?'open':''} style="margin-bottom:8px"><summary style="cursor:pointer;font-weight:700;padding:6px 0">${g.s} <span class="hint">(${g.qs.filter(([id])=>c[id]&&c[id].r).length}/${g.qs.length})</span></summary>
  ${g.qs.map(([id,qq])=>{const x=c[id]||{};return `<div class="pt" style="background:#fff"><div style="font-size:14px">${qq}</div>
   <div class="judge">${SRATE.map(([v,l])=>`<label><input type="radio" name="sc_${id}" ${x.r===v?'checked':''} onchange="setSelf('${id}','r','${v}')"> ${l}</label>`).join('')}</div>
   ${x.r&&x.r!=='yes'?`<textarea class="t" rows="2" placeholder="어느 단락이 문제인가? 어떻게 고칠까? " oninput="setSelf('${id}','n',this.value)" ${NP}>${esc(x.n||'')}</textarea>`:''}</div>`}).join('')}</details>`).join('')}
 </div>`;
}
function setSelf(id,f,v){S.selfchk=S.selfchk||{};S.selfchk[id]=S.selfchk[id]||{};S.selfchk[id][f]=v;save();if(f==='r')render();else renderNav()}
function elLine(p){return AN.filter(([k])=>k!=='evidence').map(([k,l])=>`${l}: ${none(p.an[k])?'<span style="color:#9b2c2c">없음</span>':esc(cut(p.an[k],36))}`).join(' · ')}
function step4(){
 const P=S.paras;if(!P.length)return head(4)+`<div class="notice w">먼저 1~3단계를 진행하세요.</div>`;
 const D=diagnose();
 return head(4,`<p><b>역개요</b>는 다 쓴 글이 <b>지금 실제로</b> 어떤 순서와 논리로 짜여 있는지 기록한 것입니다. 요지와 논증 요소만 뽑아 순서대로 읽으면 글의 뼈대가 드러납니다. 뼈대만으로 중심 주장이 입증되지 않는다면 문장을 아무리 다듬어도 글은 설득력을 얻지 못합니다.</p><p>아래 자동 점검은 <b>단서</b>일 뿐입니다. 진단은 여러분이 세 질문에 답하면서 내립니다.</p>`)+`
 <div class="card"><h3>요지로 본 현재 글의 뼈대</h3>
  <div class="thesis"><small>중심 주장</small>${esc(S.thesis)||'<i>1단계에서 중심 주장을 쓰세요</i>'}</div>
  ${P.map((p,i)=>`${i>0?`<div class="conn ${p.rel?'':'missing'}">↓ ${p.rel?esc(p.rel):'관계 미표시'}</div>`:''}
  <div class="node"><span class="n">${i+1}</span><div>${p.role?`<span class="badge">${esc(p.role)}</span>`:''}${p.gist?esc(p.gist):'<i class="hint">요지 미작성</i>'}<div class="el">근거: ${none(p.an.evidence)?'<span style="color:#9b2c2c">없음</span>':esc(cut(p.an.evidence,50))}<br>${elLine(p)}</div></div></div>`).join('')}
 </div>
 <div class="card"><h3>자동 점검 단서 (${D.length})</h3>
  ${D.length?`<ul class="diag">${D.map(d=>`<li>${d[0]==='w'?'⚠️':'ℹ️'} ${esc(d[1])}</li>`).join('')}</ul>`:'<p class="hint">자동으로 찾은 단서가 없습니다. 그래도 아래 질문에 답하며 직접 점검하세요.</p>'}
 </div>
 <div class="card"><h3>현재 구조 진단</h3><p class="hint">자기 글의 약점을 먼저 찾은 사람이 AI와 동료의 의견도 잘 판단합니다.</p>
  ${OUTQ.map((q,k)=>`<label class="f">${q}</label><textarea class="t" rows="3" oninput="S.outline[${k}]=this.value;save();renderNav()" ${NP}>${esc(S.outline[k])}</textarea>`).join('')}
 </div>`+selfHTML()+aiCard('ro','🤖 AI에게 역개요 점검받기',`<p>자가 점검을 마쳤다면, 같은 역개요를 AI에게 보여 주고 <b>내가 놓친 곳</b>이 있는지 물어볼 수 있습니다. 프롬프트에는 <b>중심 주장과 단락별 역할·요지·연결, 내가 먼저 찾은 문제</b>만 들어 있고 <b>원문은 들어가지 않습니다.</b></p>
 <p>AI의 지적은 정답이 아니라 <b>확인해 볼 질문</b>입니다. 원문을 다시 읽고 정말 그런지 스스로 판단하세요. 요지만 보고 한 말이라 원문과 맞지 않는 지적도 있습니다. <b>내가 먼저 찾은 문제와 AI의 지적이 겹치는지, 다른지</b>를 비교해 보면 자기 글을 보는 눈이 길러집니다.</p>`,'roAI','AI 지적 가운데 원문을 확인해 보니 맞았던 것 / 받아들이지 않은 것과 그 이유 (내 말로)')+nextBtn(4);
}

/* ================= 5. AI 조언 ================= */
function payload(type,qq){
 return `[중심 주장]\n${S.thesis}\n\n[단락별 분석 — 학생이 직접 쓴 요약]\n`+S.paras.map((p,i)=>`${i+1}. (${p.role}${i>0&&p.rel?' | 앞 단락과: '+p.rel:''})\n   주장(요지): ${p.gist}\n`+AN.map(([k,l])=>`   ${l}: ${p.an[k]||'-'}`).join('\n')).join('\n')+`\n\n[학생의 현재 구조 진단]\n${S.outline.map(x=>'- '+cut(x,80)).join('\n')}\n\n[질문 유형] ${type}\n[학생 질문] ${qq||'(아직 없음)'}\n\n※ 본문은 전송되지 않습니다.`;
}
const ptOK=p=>p.verdict&&len(p.reason)>=20&&(p.verdict==='거부'||len(p.plan)>=10);
function canAsk(){return true}
const PROMPTS=[
 ['전제 찾기','각 근거 단락의 요지가 중심 주장을 뒷받침하려면 어떤 숨은 전제가 필요한지, 그 전제가 의심스러운 곳은 어디인지 질문으로 짚어 줘.'],
 ['반론 찾기','이 중심 주장에 대한 가장 강한 반론 3가지를 들고, 내 글이 그 반론에 답하고 있는지 내가 원문에서 확인할 질문을 줘.'],
 ['연결 점검','단락 순서와 연결에서 비약이 있는 곳, 결론이 중심 주장보다 강하거나 약해진 곳을 질문으로 짚어 줘.'],
 ['근거 점검','각 단락의 근거가 주장을 뒷받침하기에 충분하고 구체적인지, 지나친 일반화는 없는지 질문으로 짚어 줘.']];
function promptText(k){
 const P=S.paras.filter(p=>len(p.gist));
 const g=P.length?S.paras.map((p,i)=>`${i+1}. ${p.role?'('+p.role+') ':''}${p.gist||'(요지 미작성)'}`).join('\n'):'1. (2단계에서 쓴 1단락 요지)\n2. (2단계에서 쓴 2단락 요지)\n…';
 return `아래는 내 논증문의 중심 주장과 단락별 요지야. 글 원문은 주지 않을게.

[요청] ${PROMPTS[k][1]}

[규칙]
- 글을 대신 쓰거나 고친 문장을 제시하지 마.
- 원문을 못 봤으니 단정하지 말고, 내가 원문에서 확인할 질문 형태로 지적해.
- 가장 중요한 지적 3가지만, 단락 번호와 함께, 각각 3문장 이내로 써.

[중심 주장]
${S.thesis||'(1단계에서 쓴 중심 주장)'}

[단락별 요지]
${g}`;
}
/* ===== AI 바로 열기 (학생 자기 계정, 무료) ===== */
const AIRULES=`[규칙]
- 글을 대신 쓰거나 고친 문장을 제시하지 마.
- 원문을 못 봤으니 단정하지 말고, 내가 원문에서 확인할 질문 형태로 지적해.
- 가장 중요한 지적 3가지만, 단락 번호와 함께, 각각 3문장 이내로 써.`;
function roPrompt(){
 const g=S.paras.length?S.paras.map((p,i)=>`${i+1}. (${p.role||'역할 미선택'}${i>0&&p.rel?' | 앞 단락과: '+p.rel:''}) ${p.gist||'(요지 미작성)'}${p.an&&len(p.an.evidence)?`\n   근거: ${p.an.evidence}`:''}${p.an&&len(p.an.counter)&&!none(p.an.counter)?`\n   반론: ${p.an.counter}`:''}`).join('\n'):'1. (2단계에서 쓴 1단락 요지)\n…';
 const mine=S.outline.filter(x=>len(x)>=5);
 return `아래는 내 소논문형 보고서의 역개요야. 중심 주장과, 각 단락이 실제로 하는 일(역할)·요지·앞 단락과의 관계만 적었어. 글 원문은 주지 않을게.

[요청] 이 역개요만 보고 글의 뼈대를 점검해 줘.
1. 요지만 이어 읽었을 때 논리가 끊기거나 건너뛰는 곳
2. 중심 주장과 어긋나거나 중심 주장을 돕지 않는 단락
3. 순서를 바꾸거나 합치거나 나누면 좋을 단락
4. 빠져 있는 논증 단계(숨은 전제, 반론과 반박, 결론의 근거)

${AIRULES}

[중심 주장]
${S.thesis||'(1단계에서 쓴 중심 주장)'}

[역개요]
${g}${mine.length?`\n\n[내가 먼저 찾은 문제]\n${mine.map(x=>'- '+x).join('\n')}`:''}`;
}
function revPrompt(){
 const before=S.paras.map((p,i)=>`${i+1}. ${p.gist||'(요지 미작성)'}`).join('\n')||'(고치기 전 요지)';
 const after=S.rev.length?S.rev.map((r,i)=>`${i+1}. [${r.op}${r.from!==null&&r.from!==undefined?' · 원래 '+(r.from+1)+'단락':' · 새 단락'}] (${r.role||'역할 미정'}) ${r.op==='삭제'?'(삭제)':(r.gist||'(수정 후 요지 미작성)')}${len(r.why)?`\n   바꾼 이유: ${r.why}`:''}`).join('\n'):'(10단계 표에서 수정개요를 먼저 작성하세요)';
 return `아래는 내 소논문형 보고서의 수정개요야. 고치기 전 단락 요지와, 고친 뒤의 단락 배열·요지·바꾼 이유를 적었어. 글 원문은 주지 않을게.

[요청] 이 수정개요가 고치기 전보다 중심 주장을 더 잘 입증하는지 점검해 줘.
1. 수정 후 요지만 이어 읽었을 때 끊기거나 비약하는 곳
2. 결론이 중심 주장보다 강해지거나 약해진 곳
3. 수정 후 요지 가운데 한 문장 주장이 아니거나 두 주장이 섞인 것
4. 고치기 전 문제 가운데 수정개요에서도 아직 해결되지 않은 것

${AIRULES}

[중심 주장]
${S.thesis||'(1단계에서 쓴 중심 주장)'}

[고치기 전 단락 요지]
${before}

[수정개요]
${after}`;
}
function fullPrompt(){const L=draftsOf(ME.id),d=L[0],body=d&&DBODY[d.id];
 return `아래는 내가 쓴 소논문형 보고서 초고 전문이야. 위에는 내가 직접 정리한 중심 주장과 단락별 요지가 있어.

[요청] ${PROMPTS[UI.pk||0][1]}
그리고 내가 쓴 요지가 실제 단락 내용과 어긋나는 곳이 있으면 짚어 줘.

[규칙]
- 글을 대신 쓰거나 고친 문장을 제시하지 마. 고칠 방향만 말해.
- 가장 중요한 지적 3가지만, 단락 번호와 함께, 각각 3문장 이내로 써.
- 문장 다듬기(맞춤법·표현)보다 논증(주장·근거·연결)을 먼저 봐.

[중심 주장]
${S.thesis||'(1단계에서 쓴 중심 주장)'}

[내가 쓴 단락별 요지]
${S.paras.map((p,i)=>`${i+1}. ${p.gist||'(요지 미작성)'}`).join('\n')}

[초고 전문]
${body||'(초고를 불러오는 중이거나 아직 올라온 초고가 없습니다)'}`}
const PEND='\n\n[프롬프트 끝] 위 내용을 모두 받았으면 답해 줘.';
const PT={ai5:()=>promptText(UI.pk||0)+PEND,ro:()=>roPrompt()+PEND,rev:()=>revPrompt()+PEND,full:()=>fullPrompt()+PEND};
function aiBar(kind){return `<div class="aibar"><button class="btn p" onclick="openAI('${kind}','chatgpt')">🤖 ChatGPT로 바로 묻기</button><button class="btn" onclick="openAI('${kind}','claude')">Claude 열기</button><button class="btn" onclick="openAI('${kind}','gemini')">Gemini 열기</button><button class="btn" onclick="openAI('${kind}','copy')">📋 복사만</button></div>
 <p class="hint" style="margin-top:6px">누르면 프롬프트 <b>전체</b>가 복사되고 AI 창이 열립니다. 길면 잘리지 않도록 입력칸에 <b>붙여 넣기</b>로 보냅니다(짧으면 ChatGPT는 미리 채워짐). 붙여 넣은 뒤 맨 끝 <b>‘[프롬프트 끝]’</b>이 보이는지 확인하세요. 각자 자기 계정으로 로그인해서 씁니다.</p>`}
function copyText(t){try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).catch(()=>fallbackCopy(t));return}}catch(e){}fallbackCopy(t)}
function fallbackCopy(t){const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.top='0';a.style.opacity='0';document.body.appendChild(a);a.focus();a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}
// 복사 성공 여부를 돌려줌 (클릭한 그 순간에 불러야 브라우저가 허락함)
async function copyFull(t){try{if(navigator.clipboard&&navigator.clipboard.writeText&&window.isSecureContext){await navigator.clipboard.writeText(t);return true}}catch(e){}return fallbackCopy(t)}
const AIURL={chatgpt:'https://chatgpt.com/',claude:'https://claude.ai/new',gemini:'https://gemini.google.com/app'};
const AINAME={chatgpt:'ChatGPT',claude:'Claude',gemini:'Gemini'};
const QMAX=3500; // 주소에 실어 보낼 수 있는 안전한 길이. 넘으면 잘리므로 붙여 넣기로 보냄
let AIT='';
async function openAI(kind,which){
 if(kind==='full'){const d=draftsOf(ME.id)[0];if(d&&DBODY[d.id]===undefined){aiModal('','',which,false,true);await draftBody(d.id)}}
 const t=PT[kind]();AIT=t;
 const w=which!=='copy'?window.open('about:blank','_blank'):null; // 팝업 차단을 피하려고 먼저 창을 엶
 const ok=await copyFull(t);
 let pre=false;
 if(w){let u=AIURL[which];if(which==='chatgpt'&&encodeURIComponent(t).length<=QMAX){u+='?q='+encodeURIComponent(t);pre=true}
  try{w.opener=null;w.location.href=u}catch(e){window.open(u,'_blank','noopener')}}
 aiModal(t,kind,which,ok,false,pre,!!w||which==='copy')}
function aiModal(t,kind,which,ok,loading,pre,opened){let m=document.getElementById('aimodal');
 if(!m){m=document.createElement('div');m.id='aimodal';m.onclick=e=>{if(e.target===m)m.remove()};document.body.appendChild(m)}
 if(loading){m.innerHTML='<div class="aim"><p>초고 전문을 불러오는 중입니다…</p></div>';return}
 const name=AINAME[which]||'AI',lines=t.split('\n').length;
 m.innerHTML=`<div class="aim" role="dialog" aria-label="AI에 보낼 프롬프트">
 <div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">🤖 ${which==='copy'?'프롬프트 복사':name+'에 보내기'}</h3><button class="btn s" onclick="document.getElementById('aimodal').remove()">닫기 ✕</button></div>
 <div class="notice ${ok?'g':'w'}" style="margin:10px 0">${ok?'✅ <b>프롬프트 전체를 복사했습니다.</b>':'⚠ <b>자동 복사가 안 됐습니다.</b> 아래 <b>📋 전체 복사</b>를 누르거나, 상자를 길게 눌러 <b>전체 선택 → 복사</b>하세요.'}
 ${which==='copy'?'<br>AI 대화창 입력칸에 붙여 넣으세요.':pre?`<br>${name} 입력칸에 질문이 채워져 있습니다. <b>맨 끝에 ‘[프롬프트 끝]’이 보이는지</b> 확인하고 보내세요. 안 보이면 입력칸을 비우고 붙여 넣으세요.`:`<br>${opened?`새 창으로 열린 <b>${name}</b>`:`<b>${name}</b>(<a href="${AIURL[which]}" target="_blank" rel="noopener">여기를 눌러 열기</a>)`} 입력칸을 누르고 <b>붙여 넣기</b>(PC: Ctrl+V, 휴대폰: 길게 눌러 붙여넣기) 하세요.`}</div>
 <ol class="aisteps"><li>붙여 넣은 뒤 <b>맨 끝 줄 ‘[프롬프트 끝]’까지 들어갔는지</b> 확인합니다. (전체 ${t.length.toLocaleString()}자 · ${lines}줄)</li><li>휴대폰에서 ChatGPT 앱이 열리면 질문이 비어 있을 수 있습니다. 그때도 붙여 넣으면 됩니다.</li><li>AI 답을 읽은 뒤 이 창을 닫고, 아래 칸에 <b>내 말로</b> 정리하세요.</li></ol>
 <textarea class="t aimt" readonly rows="9" onfocus="this.select()">${esc(t)}</textarea>
 <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="btn p" onclick="aiRecopy(this)">📋 전체 복사</button>${which!=='copy'?`<a class="btn" href="${AIURL[which]}" target="_blank" rel="noopener">${name} 다시 열기</a>`:''}</div></div>`;
 const ta=m.querySelector('.aimt');if(ta)ta.scrollTop=0}
async function aiRecopy(b){const ok=await copyFull(AIT);if(!ok){const ta=document.querySelector('#aimodal .aimt');if(ta){ta.focus();ta.select();ta.setSelectionRange(0,ta.value.length)}}b.textContent=ok?'✅ 복사했습니다':'선택했습니다 → 복사하세요';setTimeout(()=>b.textContent='📋 전체 복사',2500)}
function aiCard(kind,title,intro,field,label){
 return `<div class="card aicard"><h3>${title} <span class="hint" style="font-weight:600">(선택)</span></h3>${intro}
 <details class="aipv"><summary>보낼 프롬프트 미리 보기</summary><div class="payload">${esc(PT[kind]())}</div></details>
 ${aiBar(kind)}
 <label class="f" style="margin-top:12px">${label}</label><textarea class="t" rows="4" maxlength="800" placeholder="AI 창을 내려 두고, 원문을 다시 확인해 맞다고 판단한 지적만 내 말로 적으세요. 받아들이지 않은 지적은 왜 아닌지도 적어 보세요." oninput="S.${field}=this.value;save()" ${NPAI}>${esc(S[field]||'')}</textarea>
 <p class="hint">이 칸은 AI 답을 그대로 옮기지 않도록 붙여 넣기를 막아 두었습니다. 지워질 수 있으니 짧게 쓰고, 길어지면 내 파일에도 적어 두세요.</p></div>`}
function fullCard(){if(DRAFTS_MISSING)return '';const L=draftsOf(ME.id),d=L[0];
 if(d&&DBODY[d.id]===undefined)draftBody(d.id).then(()=>{if(S.step===5)render()});
 return `<div class="card aicard"><h3>①-2 내 초고 전문으로 묻기 <span class="hint" style="font-weight:600">(선택)</span></h3>
 <p>요지로 물어본 뒤 원하면 <b>내 초고 전문</b>으로도 물어볼 수 있습니다. 위에서 고른 질문 유형과 <b>내가 쓴 요지</b>가 함께 들어가므로, AI가 ‘요지와 실제 단락이 어긋나는 곳’도 짚어 줍니다.</p>
 <div class="notice w"><b>전문을 넣기 전에 스스로 판단하세요.</b><br>• <b>글의 수준:</b> 아직 생각이 정리되지 않은 초고라면, AI의 말이 내 생각을 대신하기 쉽습니다. 요지 피드백만으로 충분한지 먼저 따져 보세요.<br>• <b>보안이 필요한 내용인가:</b> 개인 정보(이름·학번·연락처), 인터뷰·설문 원자료, 아직 발표하지 않은 연구나 공모전 출품 예정 글이 들어 있다면 넣지 않거나 그 부분을 지우고 넣으세요. AI 서비스에 따라 입력한 글이 학습에 쓰일 수 있습니다.<br>• <b>동료의 글</b>은 어떤 경우에도 넣지 않습니다.</div>
 <p class="hint">• 전문은 길어서 ChatGPT도 <b>복사해서 열기</b>로 열립니다. 열린 창에 붙여 넣으세요. • AI가 고쳐 쓴 문장을 받아 옮기지 말고, 지적만 아래 ②에 <b>내 말로</b> 요약하세요. ‘물어본 내용’은 <b>내 초고 전문으로 물음</b>을 고르세요.</p>
 ${d?`<p class="hint">보낼 초고: <b>${fmt(d.created_at)} · ${upBy(d)} 올림 · ${(d.chars||0).toLocaleString()}자</b> (새 버전은 1단계에서 올릴 수 있음)</p>
 <details class="aipv"><summary>보낼 프롬프트 미리 보기</summary><div class="payload" style="max-height:260px;overflow:auto">${esc(fullPrompt())}</div></details>${DBODY[d.id]!==undefined?aiBar('full'):'<p class="hint">초고를 불러오는 중…</p>'}`
 :'<div class="notice w">아직 홈페이지에 내 초고가 없습니다. 교수자가 올리기를 기다리거나 1단계에서 ‘새 초고 올리기’로 올려 주세요.</div>'}</div>`}
function step5(){
 const k=UI.pk||0,pSel=(j)=>`<select class="t" id="ex_p${j}" style="width:auto"><option value="">관련 단락</option><option value="all">전체</option>${S.paras.map((_,i)=>`<option value="${i}">${i+1}단락</option>`).join('')}</select>`;
 const ready=gistsDone()&&len(S.thesis)>=10;
 return head(5,`<p>평소 쓰는 AI(ChatGPT·Claude·Gemini 등)를 <b>따로 열어</b> 아래 질문 프롬프트로 물어봅니다. 프롬프트에는 <b>내 중심 주장과 단락 요지만</b> 들어 있습니다. <b>먼저 요지로 묻고</b>, 원하면 아래 ①-2에서 <b>내 초고 전문</b>으로도 물을 수 있습니다. 전문을 넣을지는 <b>스스로 판단</b>하세요.</p><p>AI의 답은 <b>복사해 붙이지 않습니다.</b> 끝까지 읽고 생각한 뒤, 각 지적이 무슨 뜻인지 <b>자기 말로 요약</b>해 적습니다. 요약할 수 없는 지적은 아직 이해하지 못한 지적입니다. 적은 지적은 6단계에서 원문과 대조해 판단합니다.</p>`,true)+`
 ${ready?'':'<div class="notice w">중심 주장(1단계)과 단락 요지(2단계)를 먼저 써 두면 프롬프트에 자동으로 들어가 더 좋은 답을 받을 수 있습니다.</div>'}
 <div class="card"><h3>① 질문 고르고 AI에게 묻기</h3>
  <p class="hint">무엇을 물어볼지 고른 뒤 아래 버튼으로 내 AI를 여세요. 여러 개를 차례로 물어봐도 됩니다.</p>
  <div class="judge">${PROMPTS.map(([t],i)=>`<label><input type="radio" name="pk" ${k===i?'checked':''} onchange="UI.pk=${i};render()"> ${t}</label>`).join('')}</div>
  <div class="payload" id="pl">${esc(promptText(k))}</div>
  <div style="margin-top:10px">${aiBar('ai5')}</div>
 </div>
 ${fullCard()}
 <div class="card"><h3>② AI의 답을 내 말로 요약해 적기</h3>
  <div class="notice a">AI 답을 <b>그대로 옮겨 적지 마세요.</b> 끝까지 읽고 생각한 뒤, AI 창을 닫거나 내려 두고 <b>기억나는 핵심을 내 말로</b> 쓰세요. 이 칸은 붙여 넣기가 되지 않습니다. 지적이 3개보다 적으면 나머지 칸은 비워 둡니다.</div>
  <div class="row"><label class="f" style="margin:0">사용한 AI</label><select class="t" id="ex_tool" style="width:auto"><option>ChatGPT</option><option>Claude</option><option>Gemini</option><option>기타</option></select>
   <label class="f" style="margin:0 0 0 8px">물어본 내용</label><select class="t" id="ex_type" style="width:auto">${PROMPTS.map(([t],i)=>`<option ${k===i?'selected':''}>${t}</option>`).join('')}<option>내 초고 전문으로 물음</option><option>내가 만든 질문</option></select></div>
  ${[0,1,2].map(j=>`<label class="f">AI 지적 ${j+1} — 무엇이 왜 문제라고 했는가 (내 말로)</label><div class="row" style="align-items:flex-start">${pSel(j)}<textarea class="t" id="ex_t${j}" rows="2" maxlength="200" style="flex:1;min-width:220px" placeholder="예: 2단락에서 ‘반복되면 능력을 잃는다’는 건 확인 안 된 예측이라 근거가 필요하다고 함" ${NPAI}></textarea></div>`).join('')}
  <label class="hint" style="display:block;margin-top:10px"><input type="checkbox" id="ex_ok"> AI의 문장을 옮겨 적지 않고, 이해한 내용을 내 말로 요약했습니다.</label>
  <div class="row" style="margin-top:10px"><button class="btn p" onclick="saveExt()">요약 저장하고 6단계에서 판단하기 →</button></div>
 </div>
 ${S.ai.length?`<p class="hint">지금까지 적은 AI 지적: ${S.ai.filter(e=>!e.refusal).reduce((n,e)=>n+e.points.length,0)}개 · 6단계에서 판단합니다.</p>`:''}
 <div class="row" style="margin-top:18px"><button class="btn" onclick="go(4)">← 이전</button>${S.ai.length?'<button class="btn" onclick="go(6)">6단계: AI 조언 검토 →</button>':''}</div>`;
}
async function copyPrompt(){
 const t=promptText(UI.pk||0);
 try{await navigator.clipboard.writeText(t);toast('복사했습니다. AI 대화창에 붙여 넣으세요.')}
 catch(e){const r=document.createRange();r.selectNodeContents($('#pl'));getSelection().removeAllRanges();getSelection().addRange(r);toast('자동 복사가 안 됩니다. 선택된 글을 길게 눌러 복사하세요.')}
}
function saveExt(){
 const pts=[0,1,2].map(j=>({t:$('#ex_t'+j).value.trim(),p:$('#ex_p'+j).value})).filter(x=>x.t);
 const tool=$('#ex_tool').value,type=$('#ex_type').value;
 S.ai.push({id:uid(),type:'외부 AI · '+tool,q:type,ext:true,tool,refusal:false,at:new Date().toISOString(),
  points:pts.map(x=>({p:x.p===''||x.p==='all'?null:+x.p,text:x.t,verdict:'',reason:'',plan:''}))});
 save();clr('ex_t0','ex_t1','ex_t2');go(6);
}
function askAI(){
 const qq=$('#aiq').value.trim(),type=$('#aitype').value;
 if(!qq)return toast('질문이 비어 있습니다.');
 const nq=norm(qq),nd=norm(S.paras.map(p=>p.text).join(''));
 for(let i=0;i+12<=nq.length;i++){if(nd.includes(nq.slice(i,i+12)))return toast('질문에 본문 문장이 들어 있습니다. 본문은 AI에 보낼 수 없습니다. 단락 번호로 가리켜 물어보세요.')}
 S.ai.push({id:uid(),type,q:qq,...mock(type,qq),at:new Date().toISOString()});save();clr('aiq');render();
}
function mock(type,qq){
 if(/(고쳐|써\s*줘|써\s*주|작성해|대신|다듬|바꿔\s*줘|첨삭|윤문|요약해|만들어\s*줘|완성해)/.test(qq))return{refusal:true,points:[{text:'이 도구는 문장을 대신 쓰거나 고치거나 요약하지 않습니다. 질문을 바꿔 보세요. 예: “3단락 요지에서 중심 주장으로 가려면 어떤 전제가 필요한가?”',verdict:'',reason:''}]};
 const P=S.paras,pts=[],idx=r=>P.map((p,i)=>p.role===r?i:-1).filter(i=>i>=0);
 const ev=idx('근거'),cn=P.map((p,i)=>(p.role==='반론'||!none(p.an.counter))?i:-1).filter(i=>i>=0),cc=idx('결론');
 const counter=()=>{if(!cn.length)pts.push({p:null,text:`역할과 논증 요소 어디에도 반론이 없습니다. 중심 주장(“${cut(S.thesis,40)}”)에 반대하는 독자라면 어떤 이유를 가장 먼저 들겠습니까? 그 반론을 인정하면 주장의 범위는 넓어집니까, 좁아집니까?`});else cn.forEach(i=>{if(none(P[i].an.rebuttal))pts.push({p:i,text:`${i+1}단락에 반론(“${cut(P[i].an.counter||P[i].gist,40)}”)이 있지만 반박이 없습니다. 반론을 인정한 뒤 중심 주장을 어떻게 지킵니까?`});else pts.push({p:i,text:`${i+1}단락의 반박(“${cut(P[i].an.rebuttal,40)}”)은 사실 판단에 기대고 있습니까, 개념의 구분에 기대고 있습니까? 사실 판단이라면 그것을 뒷받침할 근거가 본문에 있습니까?`})})};
 const premise=()=>{(ev.length?ev:[Math.min(1,P.length-1)]).slice(0,2).forEach(i=>{const p=P[i];if(!p)return;if(none(p.an.premise))pts.push({p:i,text:`${i+1}단락의 전제를 ‘없음’으로 썼습니다. 근거(“${cut(p.an.evidence,35)}”)에서 요지(“${cut(p.gist,35)}”)로 넘어가려면 어떤 가정이 참이어야 합니까? 원문에서 그 가정을 정당화했는지 확인하세요.`});else pts.push({p:i,text:`${i+1}단락에 적은 전제 “${cut(p.an.premise,45)}”는 참입니까? 이 전제가 성립하지 않는 경우를 하나 떠올릴 수 있다면, 본문에서 전제를 따로 정당화해야 합니다.`})})};
 const link=()=>{P.forEach((p,i)=>{if(i>0&&p.rel==='결론 도출 (따라서)'){const b=P.slice(0,i).filter(x=>x.role==='근거').length;if(b<=1)pts.push({p:i,text:`${i+1}단락은 ‘따라서’로 앞 내용을 받지만 앞에 근거로 표시된 단락은 ${b}개입니다. 이 근거만으로 ${i+1}단락의 요지가 도출됩니까?`})}});P.forEach((p,i)=>{if(ABS.test(p.gist))pts.push({p:i,text:`${i+1}단락 요지의 ‘${p.gist.match(ABS)[0]}’는 예외 하나로도 반박됩니다. 근거가 실제로 보여 주는 범위는 어디까지입니까?`})});const adds=P.map((p,i)=>i>0&&p.rel==='추가 (또한)'?i:-1).filter(i=>i>=0);if(adds.length>=2)pts.push({p:adds[0],text:`${adds.map(i=>i+1).join('·')}단락이 모두 ‘또한’으로 이어집니다. 순서를 바꿔도 글이 성립한다면, 이 근거들은 서로를 어떻게 받쳐 줍니까?`})};
 const thesisChk=()=>{const c=cc.length?cc[cc.length-1]:P.length-1;if(P[c]&&jacc(P[c].gist,S.thesis)<0.3)pts.push({p:c,text:`중심 주장과 ${c+1}단락(결론) 요지를 나란히 놓으면 표현이 상당히 다릅니다. 결론이 중심 주장보다 더 강하거나 약한 주장을 하고 있지는 않습니까?`})};
 if(type==='반론'){counter();premise()}else if(type==='전제'){premise();link()}else if(type==='연결'){link();thesisChk()}else{thesisChk();counter();link();premise()}
 const seen=new Set(),out=pts.filter(x=>!seen.has(x.text)&&seen.add(x.text));
 const asked=qq.match(/(\d+)\s*단락/);if(asked){const t=+asked[1]-1;out.sort((a,b)=>(b.p===t)-(a.p===t))}
 if(out.length<2)out.push({p:null,text:'분석만 읽은 독자가 중심 주장에 동의하지 않는다면, 근거가 부족해서입니까, 연결이 끊겨서입니까? 가장 약한 고리 하나를 골라 원문에서 확인해 보세요.'});
 return{refusal:false,points:out.slice(0,3).map(x=>({...x,verdict:'',reason:''}))};
}

/* ================= 6. AI 조언 검토 ================= */
function step6(){
 if(!S.ai.length)return head(6)+`<div class="notice w">아직 적은 AI 지적이 없습니다. 5단계에서 AI에게 물어보고, 답을 내 말로 요약해 적으면 이곳에서 판단합니다.</div><button class="btn p" onclick="go(5)">5단계로</button>`+nextBtn(6);
 return head(6,`<p>AI의 지적은 <b>정답이 아니라 가설</b>입니다. 본문을 본 적 없는 AI는 틀릴 수 있습니다. 각 지적을 <b>원문과 대조한 뒤</b> 수용·부분 수용·거부 중 하나로 판단하고, 내 글의 어느 부분 때문에 그렇게 판단했는지 근거를 쓰세요. 근거가 분명하다면 거부도 좋은 판단입니다.</p><p>수용하거나 부분 수용한 지적은 <b>내 글에 어떻게 반영할지</b>까지 씁니다. 이 내용은 10단계 수정개요로 이어집니다.</p>`,true)+`
 ${S.ai.map((e,k)=>`<div class="ai"><div class="q">Q${k+1}. [${esc(e.type)}] ${esc(e.q)} <span class="hint">· ${esc(fmt(e.at))}</span></div>
  ${e.ext?'<div class="hint" style="margin-bottom:4px">아래는 AI의 답을 내가 요약한 것입니다.</div>':''}
  ${e.points.map((pt,j)=>`<div class="pt"><div class="tx ${e.ext?'ext':''}">${pt.p!==null&&pt.p!==undefined?`<b>${pt.p+1}단락</b> · `:''}${esc(pt.text)}</div>
   ${e.refusal?'<div class="hint">대필 요청이 거절되었습니다. 판단할 필요가 없습니다.</div>':`${radios(`v${k}_${j}`,pt.verdict,`(v=>judge(${k},${j},'verdict',v))`)}
   <textarea class="t" rows="2" placeholder="판단 근거: 원문의 어느 부분 때문에 이 지적이 맞거나 틀렸는가?" oninput="judge(${k},${j},'reason',this.value)" ${NP}>${esc(pt.reason)}</textarea>
   <div class="hint" id="jl${k}_${j}">${len(pt.reason)}자</div>
   ${pt.verdict&&pt.verdict!=='거부'?`<label class="f">반영 방법: 내 글의 어디를 어떻게 고칠 것인가?</label><textarea class="t" rows="2" oninput="judge(${k},${j},'plan',this.value)" ${NP}>${esc(pt.plan||'')}</textarea>`:''}`}
  </div>`).join('')}</div>`).reverse().join('')}
 <div class="card"><h3>원문과 대조해 추가로 발견한 점</h3><p class="hint">AI가 짚지 않았지만, 원문을 다시 읽으며 새로 찾은 문제를 쓰세요.</p><textarea class="t" rows="3" oninput="S.aiExtra=this.value;save()" ${NP}>${esc(S.aiExtra)}</textarea></div>
 <div class="row"><button class="btn" onclick="go(5)">← AI에게 더 물어보기</button></div>`+nextBtn(6);
}
function judge(k,j,f,v){S.ai[k].points[j][f]=v;save();if(f==='verdict')return render();if(f==='reason'){const l=$('#jl'+k+'_'+j);if(l)l.textContent=len(v)+'자'}renderNav()}

/* ================= 공통: 문서·메모 보기 ================= */
function paraHTML(ctx,i){
 const text=ctx.project.data.paras[i].text;
 const cs=ctx.comments.filter(c=>c.p===i&&(UI.showResolved||!c.resolved)).map(c=>({c,at:text.indexOf(c.quote)})).filter(x=>x.at>=0&&x.c.quote).sort((a,b)=>a.at-b.at);
 let h='',pos=0;
 cs.forEach(({c,at})=>{if(at<pos)return;const col=TAGS[c.tag]||'#999';h+=esc(text.slice(pos,at))+`<mark data-c="${c.id}" class="${UI.focusC===c.id?'focus':''}" style="border-color:${col};background:${col}1f;color:inherit" onclick="focusC('${c.id}')">${esc(c.quote)}</mark>`;pos=at+c.quote.length});
 return h+esc(text.slice(pos));
}
function docView(ctx,mode){
 CUR=ctx;const D=ctx.project.data,owner=ctx.project.owner,canResolve=owner===ME.id||ME.role==='teacher';
 const list=ctx.comments.filter(c=>!isSum(c)&&(UI.showResolved||!c.resolved)).sort((a,b)=>a.p-b.p);
 const myR=i=>{const r=ctx.reader.find(x=>x.reviewer===ME.id&&x.p===i);return r?r.text:''};
 return `<div class="notice i">문장을 <b>드래그해서 선택</b>하면 ‘메모 남기기’ 버튼이 나타납니다.${mode==='review'?' 각 단락 아래에는 <b>내가 읽은 요지</b>를 쓰세요. 작성자의 요지는 보이지 않습니다.':''}</div>
 <div class="row" style="margin-bottom:10px"><button class="btn s" onclick="autoCheck()">🔎 표현 점검 실행 (‘나’ 사용 등)</button><label class="hint"><input type="checkbox" ${UI.showResolved?'checked':''} onchange="UI.showResolved=this.checked;render()"> 해결된 메모도 보기</label><span class="hint">메모 ${ctx.comments.filter(c=>!c.resolved).length}개 열림 · ${ctx.comments.filter(c=>c.resolved).length}개 해결</span><button class="btn s" onclick="reloadCtx()">↻ 새로고침</button></div>
 <div class="docwrap">
  <div class="doc" onmouseup="onSel()" onkeyup="onSel()" ontouchend="onSel()">
   <h1>${esc(D.title||'제목 없음')}</h1><div class="by">${esc(D.author||nameOf(owner))}</div>
   ${(D.paras||[]).map((p,i)=>`<div class="para"><span class="pn">${i+1}</span><div class="ptext" data-p="${i}">${paraHTML(ctx,i)}</div>
    ${mode==='review'?`<div class="rg"><span>📖 내가 읽은 요지</span><input value="${esc(myR(i))}" placeholder="이 단락이 주장하는 바를 한 문장으로" oninput="setReader(${i},this.value)" ${NP}></div>`:''}</div>`).join('')}
  </div>
  <div class="side" id="side">${UI.pending?commentForm():''}${list.length?list.map(c=>cardHTML(c,owner,canResolve)).join(''):'<p class="hint">아직 메모가 없습니다.</p>'}</div>
 </div>`;
}
function commentForm(){
 const p=UI.pending;
 return `<div class="ccard" style="border-left-color:var(--accent)"><div class="au">새 메모 · ${p.p+1}단락</div><div class="q">“${esc(cut(p.quote,80))}”</div>
  <select class="t" id="ctag" style="margin:6px 0">${Object.keys(TAGS).map(t=>`<option>${t}</option>`).join('')}</select>
  <textarea class="t" id="cbody" rows="3" placeholder="어떤 문제가 왜 생기는지, 질문의 형태로 써 보세요."></textarea>
  <div class="acts"><button onclick="addComment()" style="background:var(--accent);color:#fff;border-color:var(--accent)">등록</button><button onclick="UI.pending=null;render()">취소</button></div></div>`;
}
function cardHTML(c,owner,canResolve){
 const col=TAGS[c.tag]||'#999',paras=CUR.project.data.paras,orphan=!paras[c.p]||paras[c.p].text.indexOf(c.quote)<0,rl=roleOf(c,owner);
 const reps=CUR.replies.filter(r=>r.comment===c.id);
 return `<div class="ccard ${c.resolved?'res':''} ${UI.focusC===c.id?'focus':''}" id="cc_${c.id}" style="border-left-color:${col}" onmouseenter="hl('${c.id}',1)" onmouseleave="hl('${c.id}',0)">
  <div class="hd"><span><span class="au">${c.auto?'표현 점검':esc(nameOf(c.author))}</span><span class="rolechip r-${rl}">${RLABEL[rl]}</span>${endBadge('memo',c.id)}</span><span class="badge" style="background:${col}22;color:${col}">${esc(c.tag)}</span></div>
  <div class="q">${c.p+1}단락 · “${esc(cut(c.quote,70))}”${orphan?' <span style="color:#9b2c2c">(본문이 바뀌어 위치를 찾지 못함)</span>':''}</div>
  <div>${esc(c.body)}</div><div class="hint">${esc(fmt(c.created_at))}</div>
  ${reps.map(r=>{const rr=roleOf({author:r.author},owner);return `<div class="rep"><b>${esc(nameOf(r.author))}</b><span class="rolechip r-${rr}">${RLABEL[rr]}</span> ${esc(r.body)}</div>`}).join('')}
  ${c.resp&&c.resp.verdict?`<div class="rep"><b>작성자 답변</b> <span class="badge">${esc(c.resp.verdict)}</span> ${esc(c.resp.plan)}</div>`:''}
  <div class="row" style="margin-top:6px"><input class="t" id="r_${c.id}" placeholder="답글" style="flex:1;padding:4px 8px;font-size:13px" onkeydown="if(event.key==='Enter')reply('${c.id}')"></div>
  <div class="acts"><button onclick="reply('${c.id}')">답글</button>${canResolve?`<button onclick="toggleRes('${c.id}')">${c.resolved?'다시 열기':'✓ 해결'}</button>`:''}${c.author===ME.id||ME.role==='teacher'?`<button onclick="delComment('${c.id}')">삭제</button>`:''}</div>
 </div>`;
}
function onSel(){setTimeout(()=>{
 const sel=getSelection(),b=$('#selbtn');
 if(!sel||sel.isCollapsed||!sel.rangeCount){b.style.display='none';return}
 const el=n=>n&&(n.nodeType===3?n.parentElement:n);
 const a=el(sel.anchorNode)&&el(sel.anchorNode).closest('.ptext'),f=el(sel.focusNode)&&el(sel.focusNode).closest('.ptext');
 if(!a||a!==f){b.style.display='none';return}
 const qq=sel.toString().replace(/\s+/g,' ').trim();if(qq.length<2){b.style.display='none';return}
 const r=sel.getRangeAt(0).getBoundingClientRect();
 b.style.left=Math.max(8,r.left+scrollX+r.width/2-55)+'px';b.style.top=(r.top+scrollY-42)+'px';b.style.display='block';
 UI.sel={p:+a.dataset.p,quote:qq};
},0)}
function startComment(){if(!UI.sel||!CUR)return;if(CUR.project.data.paras[UI.sel.p].text.indexOf(UI.sel.quote)<0)return toast('단락 안의 연속된 문장만 선택하세요.');UI.pending=UI.sel;$('#selbtn').style.display='none';getSelection().removeAllRanges();render();setTimeout(()=>{const b=$('#cbody');if(b)b.focus()},50)}
async function addComment(){const body=$('#cbody').value.trim();if(!body)return toast('메모 내용이 비어 있습니다.');clr('cbody');
 await q(db.from('comments').insert({project:CUR.pid,author:ME.id,auto:false,p:UI.pending.p,quote:UI.pending.quote,tag:$('#ctag').value,body,resolved:false,resp:null}));UI.pending=null;await reloadCtx()}
async function reply(id){const i=$('#r_'+id),v=i.value.trim();if(!v)return;i.value='';await q(db.from('replies').insert({comment:id,author:ME.id,body:v}));await reloadCtx()}
async function toggleRes(id){const c=CUR.comments.find(c=>c.id===id);await q(db.from('comments').update({resolved:!c.resolved}).eq('id',id));await reloadCtx()}
async function delComment(id){if(!confirm('메모를 삭제할까요?'))return;await q(db.from('comments').delete().eq('id',id));await reloadCtx()}
function focusC(id){UI.focusC=id;render();setTimeout(()=>{const c=$('#cc_'+id);if(c)c.scrollIntoView({block:'nearest',behavior:'smooth'})},30)}
function hl(id,on){const m=document.querySelector(`mark[data-c="${id}"]`);if(m)m.classList.toggle('focus',!!on||UI.focusC===id)}
function setReader(i,v){
 const ex=CUR.reader.find(x=>x.reviewer===ME.id&&x.p===i);if(ex)ex.text=v;else CUR.reader.push({project:CUR.pid,reviewer:ME.id,p:i,text:v});
 const pid=CUR.pid;later('rd'+i,async()=>{const r=await db.from('reader').upsert({project:pid,reviewer:ME.id,p:i,text:v},{onConflict:'project,reviewer,p'});if(r.error)toast('저장 실패: '+r.error.message);else flashSaved()});
}
async function autoCheck(){
 let n=0;const RX=/(나는|내가|나의|나에게|나도|나를|내 생각)/g,rows=[];
 CUR.project.data.paras.forEach((p,i)=>{let m;RX.lastIndex=0;while((m=RX.exec(p.text))){const qq=m[0];if(CUR.comments.some(c=>c.p===i&&c.auto&&c.quote===qq)||rows.some(r=>r.p===i&&r.quote===qq))continue;rows.push({project:CUR.pid,author:ME.id,auto:true,p:i,quote:qq,tag:'표현',body:'학술적 글에서는 ‘나’를 쓰지 않습니다. ‘본 연구’, ‘본 논문’ 등으로 바꾸고, 개인 경험이 근거라면 그것이 일반화될 수 있는지도 함께 점검하세요.',resolved:false,resp:null});n++}});
 if(rows.length)await q(db.from('comments').insert(rows));
 toast(n?`표현 점검 메모 ${n}개를 추가했습니다.`:'새로 찾은 표현 문제가 없습니다.');await reloadCtx();
}
function fbBox(f,owner){const rl=roleOf({reviewer:f.reviewer},owner);return `<div class="fbbox"><div class="row" style="justify-content:space-between"><span><b>${esc(nameOf(f.reviewer))}</b><span class="rolechip r-${rl}">${RLABEL[rl]}</span></span><span class="hint">${esc(fmt(f.created_at))}</span></div>
 <dl>${FBQ.map(([k,,sh])=>`<dt>${sh}</dt><dd>${esc(f[k])}</dd>`).join('')}</dl>`}
function fbForm(ctx){
 CUR=ctx;const mine=ctx.feedback.find(f=>f.reviewer===ME.id)||{};
 return `<div class="card"><h3>종합 피드백 ${mine.id?'(제출함 · 고쳐서 다시 제출 가능)':''}</h3>
  <div class="hint">중심 주장: <b>${esc(ctx.project.data.thesis||'(미입력)')}</b></div>
  ${FBQ.map(([k,qq])=>`<label class="f">${qq}</label><textarea class="t" rows="2" id="fb_${k}" ${NP}>${esc(mine[k]||'')}</textarea>`).join('')}
  <div class="chk"><b style="font-size:13px">제출 전 확인</b>${CHK.map(c=>`<label><input type="checkbox" class="fbchk"> ${c}</label>`).join('')}</div>
  <button class="btn p" onclick="submitFb()">피드백 제출</button></div>
  ${ctx.feedback.filter(f=>f.reviewer!==ME.id&&ME.role==='teacher').map(f=>fbBox(f,ctx.project.owner)+(f.resp&&f.resp.verdict?`<div class="hint"><b>작성자 답변</b> [${esc(f.resp.verdict)}] ${esc(f.resp.plan)}</div>`:'')+'</div>').join('')}`;
}
async function submitFb(){
 const o={};for(const [k] of FBQ){o[k]=$('#fb_'+k).value.trim()}
 await q(db.from('feedback').upsert({project:CUR.pid,reviewer:ME.id,...o},{onConflict:'project,reviewer'}));
 toast('종합 피드백을 제출했습니다.');await reloadCtx();
}

/* ================= 7. 동료 검토 ================= */
function step7(){
 const top=head(7,`<p>동료가 홈페이지에 올린 <b>요약문</b>, 곧 <b>중심 주장과 단락별 요지</b>를 읽고 짧게 메모합니다. 글 전체를 자세히 보는 검토는 8단계에서 지정 동료 1명에게 합니다.</p>
 <p>요지만 이어 읽어도 주장이 이해되는지, 요지가 한 가지 주장으로 분명한지, 단락과 단락이 자연스럽게 이어지는지 살펴보세요. 메모는 <b>좋은 점·질문·보완 제안</b> 중 하나를 골라 한두 문장으로 씁니다. 고칠 문장을 대신 써 주지 말고 질문으로 남기세요.</p>`)+`
 <label class="toggle"><input type="checkbox" ${MYP.shared?'checked':''} onchange="setShared(this.checked)"> <span><b>내 요약문(중심 주장과 단락 요지)을 같은 분반 동료에게 공개</b><br><span class="hint">공개해야 동료가 내 요약문에 메모를 남길 수 있습니다. 동료 화면에는 요약문만 보입니다.</span></span></label>
 <div class="notice i">이 페이지는 <b>내가 동료의 요약문을 검토</b>하는 곳입니다. 내 요약문에 달린 메모는 <b>9단계 ‘받은 의견에 답하기’</b>에서 봅니다.</div>`;
 if(!VIEW){
  const mates=GROUP?GROUP.map(g=>g.student).filter(Boolean):null,mine=mates?PEERS.filter(p=>mates.includes(p.owner)):PEERS,L=(mates&&!UI.peerAll)?mine:PEERS;
  const notYet=GROUP?GROUP.filter(g=>g.student!==ME.id&&!(g.student&&PEERS.some(p=>p.owner===g.student))):[];
  return top+`<div class="where"><span>📄</span><div><b>동료의 초고 전문은 어디서 보나요?</b><br>아래 요약문 카드의 <b>‘📄 초고 전문’</b>, 또는 화면 아래 <b>‘📄 동료 초고 읽기’</b> 버튼에서 바로 읽을 수 있습니다. LMS 토론 게시판에서 읽어도 됩니다.</div><button class="btn s p" onclick="openShelf()">초고 목록 열기</button></div>`+(GROUP?`<div class="tabs" style="margin-bottom:10px"><button class="${!UI.peerAll?'on':''}" onclick="UI.peerAll=false;render()">👥 우리 조 (${GROUP[0].grp}조)</button><button class="${UI.peerAll?'on':''}" onclick="UI.peerAll=true;render()">분반 전체</button></div>
  ${!UI.peerAll&&notYet.length?`<p class="hint">아직 요약문을 공개하지 않은 조원: ${notYet.map(g=>esc(g.name)+(g.absent?'(결석)':'')).join(', ')}</p>`:''}`:'')+`<h3>메모할 수 있는 동료의 요약문 (${L.length})</h3>
  ${L.length?L.map(p=>`<div class="peercard"><div class="row" style="justify-content:space-between"><span class="hint">${esc(nameOf(p.owner))}</span>${MYREV.cm.has(p.id)?'<span class="lv h">메모 남김</span>':''}</div>
   <h3>${esc(p.data.title||'제목 없음')}</h3><p class="hint" style="margin:4px 0 10px">중심 주장: ${esc(p.data.thesis||'(미입력)')}</p>
   <div class="row" style="gap:6px"><button class="btn p" onclick="openPeer('${p.id}')">요약문 보고 메모하기</button>${draftsOf(p.owner).length?`<button class="btn s" onclick="UI.shelfOpen='${p.owner}';openShelf()">📄 초고 전문 읽기</button>`:''}</div></div>`).join(''):'<div class="notice w">아직 공개된 동료의 요약문이 없습니다. 동료가 공개하면 이곳에 나타납니다.</div>'}`+nextBtn(7);
 }
 return top+`<button class="back" onclick="VIEW=null;CUR=null;render()">← 동료 요약문 목록</button>`+sumReview(VIEW)+draftPanel(VIEW.project.owner,false)+nextBtn(7);
}
function sumMemoList(ctx,p){
 return ctx.comments.filter(c=>isSum(c)&&c.p===p).map(c=>{const col=tagColor(c.tag);return `<div class="smemo" style="border-left-color:${col}"><span class="badge" style="background:${col}1f;color:${col}">${esc(c.tag)}</span> ${esc(c.body)} <span class="hint">· ${esc(nameOf(c.author))}</span>${ME.role==='teacher'?'':endBadge('memo',c.id)}${c.author===ME.id||ME.role==='teacher'?` <button class="xbtn" onclick="delComment('${c.id}')" title="삭제">✕</button>`:''}</div>`}).join('');
}
function sumInput(p){const k=p<0?'all':p;
 if(UI.sOpen!==k)return `<button class="btn s smemo-add" onclick="UI.sOpen=${p<0?"'all'":p};render();setTimeout(()=>{const e=$('#sd_${k}');if(e)e.focus()},50)">＋ ${p<0?'요약문 전체에':'이 요지에'} 메모 남기기</button>`;
 return `<div class="sinput3"><select class="t" id="st_${k}">${Object.keys(SUMTAGS).map(t=>`<option>${t}</option>`).join('')}</select>
  <input class="t" id="sd_${k}" maxlength="80" placeholder="① 무엇이: ${p<0?'요약문 전체에서 눈에 띈 점':'이 요지에서 눈에 띈 점'}" ${NP}>
  <input class="t" id="se_${k}" maxlength="80" placeholder="② 왜: 좋은 이유 또는 문제인 이유" ${NP}>
  <input class="t" id="ss_${k}" maxlength="80" placeholder="③ 어떻게: 고칠 방향 제안 (좋은 점이면 생략 가능)" onkeydown="if(event.key==='Enter')addSumMemo(${p})" ${NP}>
  <button class="btn s p" onclick="addSumMemo(${p})">남기기</button></div>`;
}
function sumReview(ctx){
 CUR=ctx;const D=ctx.project.data,P=D.paras||[];
 return `<div class="card"><div class="hint">${esc(nameOf(ctx.project.owner))}의 요약문</div><h3 style="margin:2px 0 10px">${esc(D.title||'제목 없음')}</h3>
  <div class="thesis"><small>중심 주장</small>${esc(D.thesis||'(아직 쓰지 않음)')}</div>
  ${P.map((p,i)=>`${i>0?`<div class="conn ${p.rel?'':'missing'}">↓ ${p.rel?esc(p.rel):'관계 미표시'}</div>`:''}
   <div class="node" style="flex-direction:column;gap:6px"><div style="display:flex;gap:12px"><span class="n">${i+1}</span><div>${p.role?`<span class="badge">${esc(p.role)}</span>`:''}${p.gist?esc(p.gist):'<i class="hint">요지 미작성</i>'}</div></div>
   ${sumMemoList(ctx,i)}${sumInput(i)}</div>`).join('')}
  <div class="node" style="flex-direction:column;gap:6px;margin-top:12px;background:var(--soft)"><b style="font-size:14px">요약문 전체</b>${sumMemoList(ctx,-1)}${sumInput(-1)}</div>
 </div>`;
}
async function addSumMemo(p){
 const k=p<0?'all':p,tag=$('#st_'+k).value,d=$('#sd_'+k).value.trim(),e=$('#se_'+k).value.trim(),sg=$('#ss_'+k).value.trim();
 if(!d&&!e&&!sg)return toast('메모 칸이 모두 비어 있습니다.');
 const body=[d,e].filter(Boolean).join(' — ')+(sg?' → 제안: '+sg:'');UI.sOpen=null;clr('sd_'+k,'se_'+k,'ss_'+k);
 await q(db.from('comments').insert({project:CUR.pid,author:ME.id,auto:false,p,quote:p<0?'§전체':'§요지',tag,body,resolved:false,resp:null}));
 await reloadCtx();
}
async function openPeer(pid){VIEW=await loadCtx(pid);UI.pending=null;render();window.scrollTo(0,0)}
async function setShared(v){MYP.shared=v;await q(db.from('projects').update({shared:v}).eq('id',MYP.id));toast(v?'동료 검토용으로 공개했습니다.':'공개를 해제했습니다.')}

/* ================= 9. 받은 의견에 답하기 ================= */
function stepRecv(){
 const t=UI.tab8,n=MY.comments.filter(c=>!noResp(c)),recv=MYDR.received.filter(r=>r.summary&&r.summary.submitted);
 const md=n.filter(c=>respOK(c.resp)).length,fd=MY.feedback.filter(f=>respOK(f.resp)).length,dd=recv.filter(drRespDone).length;
 return head(9,`<p>받은 의견마다 세 가지를 답합니다. ① 이 의견을 <b>어떻게 이해했는가</b>, ② <b>수용·부분 수용·보류</b> 중 어떤 판단을 했고 왜 그런가, ③ 수정개요에 <b>어떻게 반영할 것인가</b>. 모든 제안을 그대로 받아들일 필요는 없습니다. 보류할 때는 <b>‘좋지만 시간상 어려움’</b>인지 <b>‘다른 의견이 있음’</b>인지 고르고, 그 이유나 내 생각을 쓰세요.</p>`,true)+`
 ${MYP.shared?'':'<div class="notice w">아직 내 글을 동료에게 공개하지 않았습니다. 7단계에서 요약문을 공개해야 동료의 메모를 받을 수 있습니다. 교수자의 의견과 8단계 초고 검토는 공개 여부와 관계없이 도착합니다.</div>'}
 <div class="stats"><div class="stat"><b>${md}/${n.length}</b>메모 답변</div><div class="stat"><b>${fd}/${MY.feedback.length}</b>종합 피드백 답변</div><div class="stat"><b>${dd}/${recv.length}</b>초고 검토 답변</div>${RATE_MISSING?'':(()=>{const T=rateTargets();return `<div class="stat"><b>${T.filter(t=>RATINGS[t.kind+':'+t.target]).length}/${T.length}</b>🔒 도움 정도 평가</div>`})()}<button class="btn s" onclick="go(9)">↻ 새 의견 확인</button></div>
 ${RATE_MISSING?'':(()=>{const T=rateTargets(),d=T.filter(x=>RATINGS[x.kind+':'+x.target]).length;if(!T.length)return '';
  return `<div class="ratebanner ${d===T.length?'done':''}"><div><b>⭐ 동료 피드백 도움 정도 평가 ${d}/${T.length}</b><br><span>집에 가서, 동료가 준 의견이 내 글을 고치는 데 얼마나 도움이 됐는지 1~5점으로 평가하세요. 서면 메모와 조 모임에서 말로 들은 내용을 함께 떠올립니다. 🔒 교수자만 보며 동료에게는 보이지 않습니다.</span></div>${t!=='rate'?`<button class="btn p" onclick="UI.tab8='rate';render();window.scrollTo(0,0)">${d===T.length?'평가 다시 보기':'평가하러 가기'} →</button>`:''}</div>`})()}
 ${len(S.meetNotes)?`<div class="card"><h3>🗣 조 모임에서 들은 말 (내 메모)</h3><div class="fbbox">${esc(S.meetNotes).replace(/\n/g,'<br>')}</div><p class="hint">고칠 것이 있으면 <a href="#" onclick="go(12);return false">조 모임</a>에서 고칠 수 있습니다. 반영할 내용은 10단계 수정개요에 모입니다.</p></div>`:''}
 <div class="tabs">
  ${RATE_MISSING?'':`<button class="${t==='rate'?'on':''} tabrate" onclick="UI.tab8='rate';render()">⭐ 동료 피드백 평가</button>`}
  <button class="${t==='memo'?'on':''}" onclick="UI.tab8='memo';render()">💬 요약문에 받은 메모</button>
  <button class="${t==='fb'?'on':''}" onclick="UI.tab8='fb';render()">🧾 받은 종합 피드백</button>
  <button class="${t==='dr'?'on':''}" onclick="UI.tab8='dr';render()">📋 받은 초고 상세 검토</button>
  ${MY.reader.length?`<button class="${t==='cmp'?'on':''}" onclick="UI.tab8='cmp';render()">🔍 독자 요지 비교</button>`:''}
  <button class="${t==='doc'?'on':''}" onclick="UI.tab8='doc';render()">📄 내 글에서 보기</button>
 </div>`+(t==='rate'?rateAll():t==='memo'?memoResp():t==='fb'?fbResp():t==='dr'?(DR_MISSING?'<div class="notice w">초고 검토 기능에 서버 설정이 더 필요합니다. 교수자에게 알려 주세요.</div>':drGet()):t==='cmp'?cmpView():docView(MY,'own'))+nextBtn(9);
}
function rateAll(){
 const T=rateTargets();
 if(!T.length)return '<div class="notice w">아직 평가할 동료 의견이 없습니다. 동료가 7단계 메모나 8단계 상세 검토를 남기면 이곳에 나타납니다.</div>';
 const prev=x=>{if(x.kind==='memo'){const L=MY.comments.filter(c=>c.author===x.reviewer&&!c.auto);return `<ul class="rprev">${L.map(c=>`<li>${c.p>=0?`<b>${c.p+1}단락</b> `:''}<span class="badge" style="background:${tagColor(c.tag)}1f;color:${tagColor(c.tag)}">${esc(c.tag)}</span> ${esc(cut(c.body,90))}</li>`).join('')}</ul>`}
  if(x.kind==='feedback'){const f=MY.feedback.find(f=>f.id===x.target);return f?`<p class="rprev">잘된 점: ${esc(cut(f.good,70))}<br>보완할 점: ${esc(cut(f.need,70))}</p>`:''}
  const r=MYDR.received.find(r=>r.id===x.target);return r?`<p class="rprev">가장 먼저 고칠 것: ${esc(cut(r.summary.first||'',90))}<br>상세 메모 ${((r.answers&&r.answers.memos)||[]).length}개 · 내용·구성·표현 수정 방향</p>`:''};
 return `<p class="hint">의견마다 <b>내 글을 고치는 데 실제로 쓸모 있었는지</b>를 기준으로 고르세요. 친한 정도가 아니라 위치와 이유가 구체적이었는지, 고칠 방향이 분명했는지를 봅니다. 조 모임에서 말로 들은 내용도 함께 떠올리세요.</p>
 ${T.map(x=>`<div class="card rcard"><div class="rc-h"><b>${esc(nameOf(x.reviewer))}</b> <span class="badge">${RKIND[x.kind]}</span>${RATINGS[x.kind+':'+x.target]?'<span class="pill ok">✓ 평가함</span>':''}</div>${prev(x)}${rateBox(x.kind,x.target,x.reviewer)}</div>`).join('')}`;
}
const RESP_PH='이 의견을 어떻게 이해했는가? 왜 그렇게 판단했는가? 어떻게 반영할 것인가? (보류라면 그 이유나 나의 다른 의견)';
function memoResp(){
 CUR=MY;const n=MY.comments.filter(c=>!noResp(c)),good=MY.comments.filter(noResp);if(!n.length&&!good.length)return '<p class="hint">아직 받은 메모가 없습니다.</p>';
 return (good.length?`<div class="notice o"><b>받은 칭찬</b><br>${good.map(c=>`· ${esc(memoWhere(c))} — ${esc(c.body)} <span class="hint">(${esc(nameOf(c.author))})</span>`).join('<br>')}</div>`:'')+n.map(c=>{const col=tagColor(c.tag),r=c.resp||{},rl=roleOf(c,MYP.owner);return `<div class="ccard" style="border-left-color:${col};margin-bottom:10px">
  <div class="hd"><span><span class="au">${c.auto?'표현 점검':esc(nameOf(c.author))}</span><span class="rolechip r-${rl}">${RLABEL[rl]}</span>${endBadge('memo',c.id)}</span><span class="badge" style="background:${col}22;color:${col}">${esc(c.tag)}</span></div>
  <div class="q">${esc(memoWhere(c))}</div><div>${esc(c.body)}</div>
  ${radios('m'+c.id,r.verdict,`(v=>setResp('c','${c.id}','verdict',v))`,VERD_PEER)}
  <textarea class="t" rows="2" placeholder="${RESP_PH}" oninput="setResp('c','${c.id}','plan',this.value)" ${NP}>${esc(r.plan||'')}</textarea></div>`}).join('')+memoRates();
}
function memoRates(){const T=rateTargets().filter(t=>t.kind==='memo');if(!T.length||RATE_MISSING)return '';
 return `<h3 style="margin:18px 0 8px">메모를 남긴 동료 평가</h3><p class="hint">동료 한 명이 남긴 메모 전체를 두고 평가합니다.</p>`+T.map(t=>rateBox('memo',t.target,t.reviewer)).join('')}
function memoWhere(c){if(!isSum(c))return `${c.p+1}단락 · “${c.quote}”`;if(c.p<0)return '요약문 전체';const g=S&&S.paras[c.p]?S.paras[c.p].gist:'';return `${c.p+1}단락 요지${g?' · “'+cut(g,50)+'”':''}`}
function fbResp(){
 if(!MY.feedback.length)return '<p class="hint">아직 받은 종합 피드백이 없습니다.</p>';
 return MY.feedback.map(f=>{const r=f.resp||{};return fbBox(f,MYP.owner)+endBadge('feedback',f.id)+`${radios('f'+f.id,r.verdict,`(v=>setResp('f','${f.id}','verdict',v))`,VERD_PEER)}
  <textarea class="t" rows="3" placeholder="${RESP_PH}" oninput="setResp('f','${f.id}','plan',this.value)" ${NP}>${esc(r.plan||'')}</textarea>${rateBox('feedback',f.id,f.reviewer)}</div>`}).join('');
}
function setResp(kind,id,k,v){
 const o=(kind==='c'?MY.comments:MY.feedback).find(x=>x.id===id);o.resp=Object.assign({verdict:'',plan:''},o.resp||{});o.resp[k]=v;
 const send=async()=>{const r=await db.from(kind==='c'?'comments':'feedback').update({resp:o.resp}).eq('id',id);if(r.error)toast('저장 실패: '+r.error.message);else flashSaved()};
 if(k==='verdict'){send();render()}else{later('resp'+id,send);renderNav()}
}
function readerNames(ctx){return [...new Set(ctx.reader.filter(r=>len(r.text)).map(r=>r.reviewer))]}
function level(x){return x>=0.35?['h','잘 전달됨']:x>=0.18?['m','부분 전달']:['l','다르게 읽힘']}
function cmpView(){
 const R=readerNames(MY);
 if(!R.length)return `<div class="notice w">아직 독자 요지가 없습니다. 동료가 7단계에서 내 글의 각 단락 아래에 자신이 읽은 요지를 쓰면 이곳에 비교가 나타납니다.</div>`;
 const rd=(id,i)=>{const r=MY.reader.find(x=>x.reviewer===id&&x.p===i);return r?r.text:''};
 return `<p class="hint">일치도는 표현의 겹침으로 계산한 <b>참고 수치</b>입니다. ‘다르게 읽힘’이 나온 단락은 중심 문장이 분명한지, 주장이 둘 섞여 있지 않은지 원문에서 확인하세요. 이 단락들은 10단계 ‘반영할 의견’에 자동으로 올라갑니다.</p>
 <div style="overflow:auto"><table class="tb"><tr><th style="width:44px">단락</th><th>내가 의도한 요지</th>${R.map(r=>`<th>${esc(nameOf(r))}이(가) 읽은 요지</th>`).join('')}</tr>
 ${S.paras.map((p,i)=>`<tr><td><b>${i+1}</b></td><td>${p.gist?esc(p.gist):'<i class="hint">미작성</i>'}</td>${R.map(r=>{const g=rd(r,i);if(!len(g))return '<td class="hint">—</td>';const[l,lab]=level(jacc(p.gist,g));return `<td>${esc(g)}<br><span class="lv ${l}">${lab}</span></td>`}).join('')}</tr>`).join('')}</table></div>`;
}

/* ================= 9. 초고 동료 검토 (전체 원고) ================= */
const AREAS=[
 {k:'content',t:'내용',d:'주장·근거·논리 전개',memo:true,qs:[['a1','보고서의 목적과 성격에 맞게 쓰였는가?'],['a3','글의 내용이 논리적으로 전개되고 있는가?']]},
 {k:'structure',t:'구성',d:'주제의 일관성·단락 배열·연결',memo:true,qs:[['a2','주제가 전체 흐름을 통해 일관적으로 표현되고 있는가?']]},
 {k:'expression',t:'표현',d:'문장 호응·어휘·피동·객관성·맞춤법',memo:true,qs:[['c1','문장 성분 간 호응이 정확한가?'],['c2','중의적 표현은 없는가?'],['c3','불필요한 피동 표현이나 문법 오류는 없는가?'],['c4','의미가 적절한 어휘를 선택했는가?'],['c5','객관적인 표현을 사용하고 있는가?'],['c6','맞춤법, 띄어쓰기 등은 정확한가?']]},
 {k:'citation',t:'인용과 참조',d:'인용 방식·출처·주석·참고문헌',memo:false,qs:[['d1','직접 인용은 자료에서 꼭 필요한 부분을 가져왔는가?'],['d2','간접 인용은 자신의 말로 정확하게 요약했는가?'],['d3','인용과 참조의 출처는 빠짐없이 다 표기했는가?'],['d4','인용과 주석의 형식을 잘 지켰는가?'],['d5','참고문헌의 표기와 정렬 방식은 올바른가?'],['d6','전체 인용 및 참조 형식은 통일되어 있는가?']]}];
const DRQ=AREAS.map(a=>({s:a.t,qs:a.qs}));
const DRS=[['thesis','내가 읽은 이 글의 중심 주장 — 한 문장, 내 말로',10],['best','이 글에서 가장 잘된 점',10],
 ['content','내용 면 수정 방향',15],['structure','구성 면 수정 방향',15],['expression','표현 면 수정 방향',15],['citation','인용·참조 면 수정 방향',15],
 ['first','가장 먼저 고쳐야 할 한 가지와 그 이유',10]];
const DRA=[['content','내용'],['structure','구성'],['expression','표현'],['citation','인용·참조'],['first','우선 과제']];
const drMemos=(r,k)=>((r.answers&&r.answers.memos)||[]).filter(m=>m.area===k);
const RATE=[['good','잘됨'],['fix','보완 필요'],['na','해당 없음']];
const drQs=()=>DRQ.flatMap(g=>g.qs);
function drComplete(r){const a=r.answers||{},s=r.summary||{};return drQs().every(([id])=>a[id]&&a[id].r&&(a[id].r!=='fix'||len(a[id].n)>=10))&&AREAS.filter(x=>x.memo).every(x=>drMemos(r,x.k).length>0)&&DRS.every(([k,,m])=>len(s[k])>=m)}
function drRespDone(r){return DRA.every(([k])=>respOK(r.resp&&r.resp[k]))}
let DR_MISSING=false;
async function loadDR(){
 const g=await db.from('draft_reviews').select('*').eq('reviewer',ME.id);
 if(g.error){DR_MISSING=true;MYDR={given:[],received:[]};return}
 const r=await db.from('draft_reviews').select('*').eq('author',ME.id);
 MYDR={given:g.data||[],received:r.data||[]};
}
/* 동료 피드백 도움 정도 평가 — 평가한 본인과 교수자만 봄 */
let RATINGS={},RATE_MISSING=false;
const HELP=[[1,'전혀 도움 안 됨'],[2,'별로 도움 안 됨'],[3,'보통'],[4,'도움됨'],[5,'매우 도움됨']];
const RKIND={memo:'요약문 메모 · 말로 전한 의견',feedback:'종합 피드백',draft:'초고 상세 검토 · 원문 토의'};
async function loadRatings(){
 const r=await db.from('peer_ratings').select('*').eq('rater',ME.id);
 if(r.error){RATE_MISSING=true;RATINGS={};return}
 RATINGS={};(r.data||[]).forEach(x=>RATINGS[x.kind+':'+x.target]=x);
}
const isPeer=id=>{const p=PEOPLE[id];return !!p&&p.role==='student'&&id!==ME.id};
function rateTargets(){
 const out=[];
 [...new Set(MY.comments.filter(c=>!c.auto&&isPeer(c.author)).map(c=>c.author))].forEach(a=>out.push({kind:'memo',target:a,reviewer:a}));
 MY.feedback.filter(f=>isPeer(f.reviewer)).forEach(f=>out.push({kind:'feedback',target:f.id,reviewer:f.reviewer}));
 MYDR.received.filter(r=>r.summary&&r.summary.submitted&&isPeer(r.reviewer)).forEach(r=>out.push({kind:'draft',target:r.id,reviewer:r.reviewer}));
 return out;
}
function rateBox(kind,target,reviewer){
 if(RATE_MISSING||!isPeer(reviewer))return '';
 const x=RATINGS[kind+':'+target]||{};
 return `<div class="ratebox"><div class="rb-h">🔒 <b>${esc(nameOf(reviewer))}</b> · ${RKIND[kind]} — 내 글을 고치는 데 얼마나 도움이 됐나요?<span class="rb-p">교수자만 봅니다 · 동료에게는 보이지 않습니다</span></div>
 <div class="rb-s">${HELP.map(([v,l])=>`<button class="${x.score===v?'on':''}" onclick="setRate('${kind}','${target}','${reviewer}',${v})"><b>${v}</b><span>${l}</span></button>`).join('')}</div>
 ${x.score?`<input class="t" maxlength="200" placeholder="그렇게 평가한 이유 (선택)" value="${esc(x.note||'')}" oninput="setRateNote('${kind}','${target}',this.value)" ${NP}><button class="btn s rb-x" onclick="unRate('${kind}','${target}')">평가 취소</button>`:''}</div>`;
}
async function setRate(kind,target,reviewer,score){
 const key=kind+':'+target,x={rater:ME.id,reviewer,kind,target,score,note:(RATINGS[key]&&RATINGS[key].note)||'',updated_at:new Date().toISOString()};
 RATINGS[key]=x;render();
 const r=await db.from('peer_ratings').upsert(x,{onConflict:'rater,kind,target'});
 if(r.error)toast('저장 실패: '+r.error.message);else flashSaved();
}
async function unRate(kind,target){const key=kind+':'+target;if(!RATINGS[key])return;delete RATINGS[key];render();
 const r=await db.from('peer_ratings').delete().eq('rater',ME.id).eq('kind',kind).eq('target',target);if(r.error)toast('취소 실패: '+r.error.message);else toast('평가를 취소했습니다. 다시 고르면 됩니다.')}
function setRateNote(kind,target,v){const x=RATINGS[kind+':'+target];if(!x)return;x.note=v;
 later('rt'+kind+target,async()=>{const r=await db.from('peer_ratings').update({note:v,updated_at:new Date().toISOString()}).eq('rater',ME.id).eq('kind',kind).eq('target',target);if(r.error)toast('저장 실패: '+r.error.message);else flashSaved()})}
async function loadCounts(){
 DRCOUNT={};
 if(LIVE){const d=await db.rpc('review_counts');(d.data||[]).forEach(x=>DRCOUNT[x.author]=Number(x.n))}
 else{const d=await q(db.from('draft_reviews').select('*'));d.forEach(x=>DRCOUNT[x.author]=(DRCOUNT[x.author]||0)+1)}
}
function stepDraft(){
 return head(8,`<p><b>지정 동료 1명</b>의 <b>초고 전체</b>를 자세히 읽고 검토합니다. 7단계가 요약문에 짧게 메모하는 활동이었다면, 이 단계는 글 전체를 한 편의 보고서로 놓고 <b>내용·구성·표현·인용</b> 영역별로 꼼꼼히 봅니다.</p><p>영역마다 ① 점검 질문에 답하고 ② 위치를 밝혀 <b>메모</b>를 남긴 뒤(내용·구성·표현은 각 1개 이상) ③ 그 영역의 <b>수정 방향</b>을 씁니다.</p>
 <p><b>초고는 이 화면에서 바로 열립니다</b> (아래 ‘📄 초고 전문’). LMS 토론 게시판에서 읽어도 됩니다. 반드시 끝까지 읽은 뒤 작성하세요.</p>
 <p>고칠 문장을 대신 써 주지 말고, <b>어디에서 무엇이 왜 문제인지</b> 짚은 뒤 고칠 <b>방향</b>을 제안하세요. <b>내가 받은 초고 검토는 9단계 ‘받은 의견에 답하기’</b>에서 봅니다.</p>`,true)+`
 ${DR_MISSING?'<div class="notice w">초고 동료 검토 기능을 쓰려면 서버 설정을 한 번 더 해야 합니다. 교수자에게 알려 주세요.</div>':drGive()}`+nextBtn(8);
}
function drGive(){
 const mine=MYDR.given[0];
 if(!mine){
  const mates=Object.values(PEOPLE).filter(p=>p.role==='student'&&p.class_code===ME.class_code&&p.id!==ME.id).sort((a,b)=>(DRCOUNT[a.id]||0)-(DRCOUNT[b.id]||0)||a.name.localeCompare(b.name));
  const asg=PEOPLE[targetId()];
  if(GROUP&&!asg&&!UI.pickOther)return `<div class="card"><h3>📌 내 검토 대상</h3><div class="notice w">같은 조에서 아직 가입한 다른 조원이 없습니다. 조원이 가입하면 자동으로 정해집니다. 잠시 뒤 다시 들어오거나 교수자에게 알려 주세요.</div><button class="btn s" onclick="go(8)">↻ 다시 확인</button> <button class="btn s" onclick="UI.pickOther=true;render()">직접 고르기</button></div>`;
  if(asg&&!UI.pickOther)return `<div class="card"><h3>📌 ${ASSIGN?'교수자가 배정한 검토 대상':`내 검토 대상 · ${GROUP?GROUP[0].grp+'조 ':''}화살표 다음 사람`}</h3><p style="font-size:18px;margin:6px 0 10px"><b>${esc(asg.name)}</b></p>
   ${!ASSIGN&&GROUP?`<p class="hint">조 순서: ${GROUP.map(g=>g.student===ME.id?`<b>${esc(g.name)}(나)</b>`:g.student===asg.id?`<b style="color:var(--accent)">${esc(g.name)}</b>`:esc(g.name)+(g.absent||!g.student?'(빠짐)':'')).join(' → ')} → 처음으로<br>다음 사람이 결석이면 그다음 사람의 글을 검토합니다.</p>`:''}
   <p class="hint">${draftsOf(asg.id).length?`시작하면 아래에 ${esc(asg.name)}의 <b>초고 전문</b>이 열립니다. 끝까지 읽고 검토하세요.`:`${esc(asg.name)}의 초고가 아직 홈페이지에 없습니다. LMS 토론 게시판에서 열어 두고 시작하세요.`}</p>
   <div class="row" style="margin-top:10px"><button class="btn p" onclick="startDR('${asg.id}')">${esc(asg.name)}의 초고 검토 시작</button><button class="btn s" onclick="UI.pickOther=true;render()">다른 동료 고르기</button></div></div>${draftPanel(asg.id,false)}`;
  return `<div class="card"><h3>검토할 동료 고르기</h3>
  <p class="hint">초고 전체를 읽고 검토할 동료 <b>1명</b>을 고르세요. 교수자가 짝을 정해 주었다면 그 동료를 고릅니다. 아직 검토를 받지 못한 동료(<b>0명</b>)를 먼저 골라 주세요.</p>
  ${mates.length?`<select class="t" id="dr_pick"><option value="">동료 선택</option>${mates.map(p=>`<option value="${p.id}">${esc(p.name)} · 받은 검토 ${DRCOUNT[p.id]||0}명</option>`).join('')}</select>
  <div class="row" style="margin-top:10px"><button class="btn p" onclick="startDR()">이 동료의 초고 검토 시작</button></div>`:'<div class="notice w">같은 분반에 가입한 다른 학생이 아직 없습니다.</div>'}</div>`;
 }
 const a=mine.answers||{},sm=mine.summary||{},qs=drQs(),done=qs.filter(([id])=>a[id]&&a[id].r).length,sub=!!sm.submitted,mc=(a.memos||[]).length;
 const qHTML=([id,qq])=>{const x=a[id]||{};return `<div class="pt" style="background:#fff"><div style="font-weight:600;font-size:14px">${qq}</div>
  <div class="judge">${RATE.map(([v,l])=>`<label><input type="radio" name="dr_${id}" ${x.r===v?'checked':''} onchange="setDrAns('${id}','r','${v}')"> ${l}</label>`).join('')}</div>
  ${x.r==='fix'?`<textarea class="t" rows="2" placeholder="어느 단락·문장에서 무엇이 문제인가?" oninput="setDrAns('${id}','n',this.value)" ${NP}>${esc(x.n||'')}</textarea>`:''}</div>`};
 return `${targetId()&&targetId()!==mine.author&&PEOPLE[targetId()]?`<div class="notice w">${ASSIGN?'교수자가 배정한':'조 순서상'} 검토 대상은 <b>${esc(nameOf(targetId()))}</b>입니다. 지금은 ${esc(nameOf(mine.author))}를 검토하고 있습니다. 바꾸려면 ‘대상 바꾸기’를 누르세요.</div>`:''}${endBadge('draft',mine.id)}<div class="toggle" style="justify-content:space-between"><span><b>검토 대상: ${esc(nameOf(mine.author))}</b><br><span class="hint">아래 <b>📄 초고 전문</b>에서 바로 읽거나 LMS에서 열어 두고, 끝까지 읽은 뒤 작성하세요.</span></span><span>${sub?'<span class="lv h">제출함</span>':''} <button class="btn s" onclick="resetDR()">대상 바꾸기</button></span></div>
 <div class="stats"><div class="stat"><b>${done}/${qs.length}</b>점검 질문</div><div class="stat"><b>${mc}</b>상세 메모</div>${AREAS.filter(x=>x.memo).map(x=>`<div class="stat"><b>${drMemos(mine,x.k).length}</b>${x.t} 메모</div>`).join('')}<span class="hint">입력하면 자동 저장됩니다</span></div>
 ${draftPanel(mine.author,true)}
 ${AREAS.map((ar,ai)=>{const aq=ar.qs.filter(([id])=>a[id]&&a[id].r).length,am=drMemos(mine,ar.k).length,ad=len(sm[ar.k])>=15,aok=aq===ar.qs.length&&(!ar.memo||am>0)&&ad;
  const first=AREAS.findIndex(x=>!(x.qs.every(([id])=>a[id]&&a[id].r)&&(!x.memo||drMemos(mine,x.k).length>0)&&len(sm[x.k])>=15));
  return `<details class="card area area-${ar.k} pacc" ${accOpen('a8',ai,first)?'open':''} ontoggle="UI.a8=UI.a8||{};UI.a8[${ai}]=this.open"><summary><span class="pacc-t"><b>${ar.t}</b> <span class="hint" style="font-weight:600">${ar.d}</span></span><em class="${aok?'ok':''}">${aok?'✓ 완료':`질문 ${aq}/${ar.qs.length} · 메모 ${am}`}</em></summary>
  <h4 class="sub">점검 질문</h4>${ar.qs.map(qHTML).join('')}
  <h4 class="sub">${ar.t} 메모 ${ar.memo?'<span class="hint">(1개 이상)</span>':'<span class="hint">(선택)</span>'}</h4>
  ${drMemos(mine,ar.k).map(m=>`<div class="dmemo"><b>${esc(m.where||'위치 미지정')}</b> ${esc(m.body)} <button class="xbtn" onclick="delDrMemo('${m.id}')" title="삭제">✕</button></div>`).join('')||'<p class="hint" style="margin:4px 0">아직 메모가 없습니다.</p>'}
  <div class="dminput"><input class="t" id="dmw_${ar.k}" maxlength="40" placeholder="① 위치 (예: 2단락 셋째 문장)"><textarea class="t" id="dmb_${ar.k}" rows="2" maxlength="200" placeholder="② 문제: 무엇이 왜 문제인가 (또는 무엇이 왜 좋은가)" ${NP}></textarea><textarea class="t" id="dms_${ar.k}" rows="2" maxlength="200" placeholder="③ 제안: 어떻게 고치면 좋을까 (고칠 문장을 대신 쓰지 말고 방향만)" ${NP}></textarea><button class="btn s p" onclick="addDrMemo('${ar.k}')">＋ 메모 추가</button></div>
  <label class="f">${ar.t} 면 수정 방향 <span class="hint">(위 메모를 종합해서)</span></label><textarea class="t" rows="3" oninput="setDrSum('${ar.k}',this.value)" ${NP}>${esc(sm[ar.k]||'')}</textarea>
 </details>`}).join('')}
 <div class="card"><h3>종합</h3>${SAVEHINT('상세 검토는')}
  ${DRS.filter(([k])=>['thesis','best','first'].includes(k)).map(([k,lab,m])=>`<label class="f">${lab}</label><textarea class="t" rows="2" oninput="setDrSum('${k}',this.value)" ${NP}>${esc(sm[k]||'')}</textarea>`).join('')}
  <div class="drmiss ${drMissing(mine).length?'':'ok'}" id="drmiss">${drMissHTML(mine)}</div>
  <div class="row" style="margin-top:12px"><button class="btn p" onclick="submitDR()">${sub?'고쳐서 다시 제출':'검토 제출'}</button>${sub?`<button class="btn" onclick="unsubmitDR()">제출 취소</button><span class="hint">제출: ${esc(fmt(sm.submitted_at))}</span>`:''}</div></div>`;
}
function addDrMemo(k){const m=MYDR.given[0],where=$('#dmw_'+k).value.trim(),pb=$('#dmb_'+k).value.trim(),sg=$('#dms_'+k).value.trim();
 if(!where&&!pb&&!sg)return toast('메모 칸이 모두 비어 있습니다.');
 const body=(pb||'')+(sg?' → 제안: '+sg:'');m.answers=m.answers||{};m.answers.memos=m.answers.memos||[];m.answers.memos.push({id:uid(),area:k,where,body});saveDR(true);clr('dmw_'+k,'dmb_'+k,'dms_'+k);render()}
function delDrMemo(id){const m=MYDR.given[0];m.answers.memos=(m.answers.memos||[]).filter(x=>x.id!==id);saveDR(true);render()}
async function startDR(pick){const id=pick||$('#dr_pick').value;if(!id)return toast('검토할 동료를 고르세요.');await q(db.from('draft_reviews').insert({author:id,reviewer:ME.id,answers:{},summary:{}}));await loadDR();render()}
async function resetDR(){const m=MYDR.given[0];if(!confirm(`${nameOf(m.author)}에 대한 검토 내용을 지우고 대상을 다시 고를까요?`))return;await q(db.from('draft_reviews').delete().eq('id',m.id));await loadDR();await loadCounts();render()}
function saveDR(now){const m=MYDR.given[0];const f=async()=>{const r=await db.from('draft_reviews').update({answers:m.answers,summary:m.summary,updated_at:new Date().toISOString()}).eq('id',m.id);if(r.error)toast('저장 실패: '+r.error.message);else flashSaved()};if(now)return f();later('dr',f)}
function setDrAns(id,f,v){const m=MYDR.given[0];m.answers=m.answers||{};m.answers[id]=m.answers[id]||{};m.answers[id][f]=v;saveDR(f==='r');if(f==='r')render()}
function setDrSum(k,v){const m=MYDR.given[0];m.summary=m.summary||{};m.summary[k]=v;saveDR();drMissPaint()}
async function unsubmitDR(){const m=MYDR.given[0];if(!confirm('검토 제출을 취소할까요? 쓴 내용은 그대로 남고, 동료에게는 다시 제출할 때까지 보이지 않습니다.'))return;m.summary.submitted=false;delete m.summary.submitted_at;await saveDR(true);await loadCounts();toast('제출을 취소했습니다. 고친 뒤 다시 제출하세요.');render()}
function drMissing(m){const a=m.answers||{},sm=m.summary||{},out=[];
 AREAS.forEach((ar,ai)=>{const parts=[];const nq=ar.qs.filter(([id])=>!(a[id]&&a[id].r)).length;if(nq)parts.push(`점검 질문 ${nq}개 고르기`);
  const nf=ar.qs.filter(([id])=>a[id]&&a[id].r==='fix'&&!len(a[id].n)).length;if(nf)parts.push(`‘보완 필요’ ${nf}개에 이유`);
  if(ar.memo&&!drMemos(m,ar.k).length)parts.push('위치 메모 1개 (위치·문제·제안 쓰고 ‘메모 추가’)');
  const d=DRS.find(([k])=>k===ar.k);if(d&&!len(sm[ar.k]))parts.push('맨 아래 ‘수정 방향’');
  if(parts.length)out.push({ai,k:ar.k,t:`‘${ar.t}’ 칸: `+parts.join(' · ')+(ar.k==='citation'&&nq?' — 인용이 없는 글이면 ‘해당 없음’':'')})});
 DRS.filter(([k,,mm])=>!AREAS.some(x=>x.k===k)&&!len(sm[k])).forEach(([k,l,mm])=>out.push({t:`종합 ‘${l.split(' —')[0]}’`}));
 return out}
function drOpen(ai,k){UI.a8=UI.a8||{};UI.a8[ai]=true;render();setTimeout(()=>{const e=document.querySelector('.area-'+k);if(e){e.open=true;e.scrollIntoView({behavior:'smooth',block:'start'})}},60)}
function drMissHTML(m){const L=drMissing(m);return L.length?`<b>📝 비어 있는 칸 ${L.length}곳 — 비워 둔 채로도 제출할 수 있습니다</b><ul>${L.map(x=>`<li>${esc(x.t)}${x.k?` <button class="btn s" type="button" onclick="drOpen(${x.ai},'${x.k}')">펼쳐서 채우기</button>`:''}</li>`).join('')}</ul>`:'<b>✅ 모든 칸을 채웠습니다.</b>'}
function drMissPaint(){const e=$('#drmiss'),m=MYDR&&MYDR.given[0];if(e&&m){e.innerHTML=drMissHTML(m);e.classList.toggle('ok',!drMissing(m).length)}}
async function submitDR(){const m=MYDR.given[0];
 m.summary.submitted=true;m.summary.submitted_at=new Date().toISOString();await saveDR(true);toast('초고 검토를 제출했습니다.');render()}
function drFlags(r){const a=r.answers||{};return DRQ.map(g=>({s:g.s,items:g.qs.filter(([id])=>a[id]&&a[id].r==='fix').map(([id,qq])=>({qq,n:a[id].n}))})).filter(g=>g.items.length)}
function drSummaryHTML(r){const s=r.summary||{},a=r.answers||{},good=drQs().filter(([id])=>a[id]&&a[id].r==='good').length,fix=drQs().filter(([id])=>a[id]&&a[id].r==='fix').length,mc=(a.memos||[]).length;
 return `<div class="row" style="justify-content:space-between"><span><b>${esc(nameOf(r.reviewer))}</b>의 상세 검토 → <b>${esc(nameOf(r.author))}</b>의 초고</span><span class="hint">${esc(fmt(s.submitted_at))} · 잘됨 ${good} · 보완 필요 ${fix} · 메모 ${mc}</span></div>
 <div class="ex" style="margin:8px 0"><div><b>이 글에서 가장 잘된 점</b> ${esc(s.best)}</div><div><b>가장 먼저 고칠 점</b> ${esc(s.first)}</div></div>`}
function drAreaHTML(r,ar){const a=r.answers||{},s=r.summary||{},fx=ar.qs.filter(([id])=>a[id]&&a[id].r==='fix'),ms=drMemos(r,ar.k);
 return `${fx.length?`<div class="hint" style="font-weight:700;margin-top:4px">보완 필요로 답한 점검 질문</div><ul class="diag">${fx.map(([id,qq])=>`<li><b>${esc(qq)}</b><br><span class="hint">${esc(a[id].n)}</span></li>`).join('')}</ul>`:''}
  ${ms.length?`<div class="hint" style="font-weight:700;margin-top:4px">메모</div>${ms.map(m=>`<div class="dmemo"><b>${esc(m.where||'위치 미지정')}</b> ${esc(m.body)}</div>`).join('')}`:''}
  <div style="margin:8px 0 4px"><b style="font-size:13px">수정 방향 제안</b><br>${esc(s[ar.k])}</div>`}
function drGet(){
 const recv=MYDR.received.filter(r=>r.summary&&r.summary.submitted);
 if(!recv.length)return `<div class="notice w">아직 제출된 상세 검토가 없습니다. 지정 동료가 8단계에서 내 초고 검토를 제출하면 이곳에 나타납니다.</div>`;
 const respUI=(r,k)=>{const x=(r.resp&&r.resp[k])||{};return `${radios(`dr${r.id}${k}`,x.verdict,`(v=>setDrResp('${r.id}','${k}','verdict',v))`,VERD_PEER)}
   <textarea class="t" rows="2" placeholder="이해한 내용 · 판단 이유 · 반영 계획 (보류라면 이유나 다른 의견)" oninput="setDrResp('${r.id}','${k}','plan',this.value)" ${NP}>${esc(x.plan||'')}</textarea>`};
 return recv.map(r=>{const s=r.summary,[l,lab]=level(jacc(S.thesis,s.thesis));return `<div class="card">${endBadge('draft',r.id)}${drSummaryHTML(r)}
  <div class="pcard" style="margin:10px 0"><div class="gistbox" style="background:#eef1f6"><small style="color:#444">내가 세운 중심 주장</small>${esc(S.thesis||'(1단계에서 작성)')}</div><div class="gistbox"><small>동료가 읽은 중심 주장</small>${esc(s.thesis)} <span class="lv ${l}">${lab}</span></div></div>
  <p class="hint">영역마다 동료의 점검과 메모를 읽고, 수용·부분 수용·보류를 고른 뒤 반영 계획이나 보류 이유를 쓰세요.</p>
  ${AREAS.map(ar=>`<div class="fbbox area-${ar.k}"><h4 style="margin:0 0 4px">${ar.t} <span class="hint">${ar.d}</span></h4>${drAreaHTML(r,ar)}${respUI(r,ar.k)}</div>`).join('')}
  <div class="fbbox"><h4 style="margin:0 0 4px">우선 과제</h4><div>${esc(s.first)}</div>${respUI(r,'first')}</div>${rateBox('draft',r.id,r.reviewer)}</div>`}).join('');
}
function setDrResp(id,k,f,v){const r=MYDR.received.find(x=>x.id===id);r.resp=r.resp||{};r.resp[k]=Object.assign({verdict:'',plan:''},r.resp[k]||{});r.resp[k][f]=v;
 const send=async()=>{const x=await db.from('draft_reviews').update({resp:r.resp}).eq('id',id);if(x.error)toast('저장 실패: '+x.error.message);else flashSaved()};
 if(f==='verdict'){send();render()}else{later('drr'+id,send);renderNav()}}
// 교수자용: 제출 여부와 상관없이 검토 전체를 그대로 보여 줌
function drFullHTML(r){const a=r.answers||{},s=r.summary||{},sub=!!s.submitted,RL={good:'잘됨',fix:'보완 필요',na:'해당 없음'};
 const nAns=drQs().filter(([id])=>a[id]&&a[id].r).length,nAll=drQs().length,mc=(a.memos||[]).length;
 const txt=v=>len(v)?esc(v).replace(/\n/g,'<br>'):'<span class="hint">(비어 있음)</span>';
 return `<div class="card drfull ${sub?'':'draft'}"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><span><b>${esc(nameOf(r.reviewer))}</b> → <b>${esc(nameOf(r.author))}</b>의 초고</span>
  <span class="hint"><span class="badge ${sub?'ok':'wip'}">${sub?'제출 '+esc(fmt(s.submitted_at)):'작성 중 (미제출)'}</span> · 점검 질문 ${nAns}/${nAll} · 메모 ${mc} · 마지막 저장 ${esc(fmt(r.updated_at||r.created_at))}</span></div>
  <div class="ex" style="margin:8px 0">${DRS.filter(([k])=>!AREAS.some(x=>x.k===k)).map(([k,l])=>`<div><b>${esc(l.split(' —')[0])}</b><br>${txt(s[k])}</div>`).join('')}</div>
  ${AREAS.map(ar=>{const x=r.resp&&r.resp[ar.k],ms=drMemos(r,ar.k);return `<div class="fbbox area-${ar.k}"><h4 style="margin:0 0 6px">${ar.t}</h4>
   <table class="tb drq"><tr><th>점검 질문</th><th>답</th><th>설명</th></tr>${ar.qs.map(([id,qq])=>{const v=a[id]||{};return `<tr><td>${esc(qq)}</td><td class="r-${v.r||'none'}">${v.r?RL[v.r]||esc(v.r):'<span class="hint">미응답</span>'}</td><td>${len(v.n)?esc(v.n):''}</td></tr>`}).join('')}</table>
   ${ms.length?`<div class="hint" style="font-weight:700;margin-top:6px">위치 메모</div>${ms.map(m=>`<div class="dmemo"><b>${esc(m.where||'위치 미지정')}</b> ${esc(m.body)}</div>`).join('')}`:(ar.memo?'<div class="hint" style="margin-top:6px">위치 메모 없음</div>':'')}
   <div style="margin:8px 0 4px"><b style="font-size:13px">수정 방향 제안</b><br>${txt(s[ar.k])}</div>
   ${x&&x.verdict?`<div class="hint"><b>글쓴이 답변</b> [${esc(x.verdict)}] ${esc(x.plan)}</div>`:''}</div>`}).join('')}</div>`}
function teacherDR(uid){
 const recv=(TD.dr||[]).filter(r=>r.author===uid),given=(TD.dr||[]).filter(r=>r.reviewer===uid);
 const box=r=>drFullHTML(r);
 return `<h3>받은 초고 상세 검토 (${recv.length})</h3>${recv.map(box).join('')||'<p class="hint">없음</p>'}<h3>이 학생이 한 초고 상세 검토 (${given.length})</h3>${given.map(box).join('')||'<p class="hint">없음</p>'}`;
}
function drDoc(r){const s=r.summary||{},a=r.answers||{},RL={good:'잘됨',fix:'보완 필요',na:'해당 없음'};return `<p><b>검토자: ${esc(nameOf(r.reviewer))}</b> (${s.submitted?'제출 '+esc(fmt(s.submitted_at)):'작성 중 · 미제출'})<br>읽은 중심 주장: ${esc(s.thesis)}<br>가장 잘된 점: ${esc(s.best)}<br>가장 먼저 고칠 점: ${esc(s.first)}</p>`+
 `<table><tr><th>영역</th><th>점검 질문 · 메모</th><th>수정 방향 제안</th><th>글쓴이 답변</th></tr>${AREAS.map(ar=>{const x=r.resp&&r.resp[ar.k];const items=[...ar.qs.map(([id,qq])=>{const v=a[id]||{};return `· ${esc(qq)} → ${v.r?RL[v.r]||esc(v.r):'미응답'}${len(v.n)?' ('+esc(v.n)+')':''}`}),...drMemos(r,ar.k).map(m=>`· [${esc(m.where||'위치')}] ${esc(m.body)}`)].join('<br>');return `<tr><td>${ar.t}</td><td>${items}</td><td>${esc(s[ar.k])}</td><td>${x&&x.verdict?`[${esc(x.verdict)}] ${esc(x.plan)}`:''}</td></tr>`}).join('')}</table>`}

/* ================= 10. 수정개요 ================= */
function applyItems(){
 const out=[],acc=v=>['수용','부분 수용'].includes(v);
 MY.comments.forEach(c=>{if(c.resp&&acc(c.resp.verdict))out.push({key:'c'+c.id,src:'메모 · '+(c.auto?'표현 점검':nameOf(c.author)),p:c.p,tag:c.tag,v:c.resp.verdict,text:c.resp.plan})});
 MY.feedback.forEach(f=>{if(f.resp&&acc(f.resp.verdict))out.push({key:'f'+f.id,src:'종합 피드백 · '+nameOf(f.reviewer),p:null,tag:'종합',v:f.resp.verdict,text:f.resp.plan})});
 S.ai.forEach((e,k)=>{if(!e.refusal)e.points.forEach((pt,j)=>{if(acc(pt.verdict))out.push({key:`a${k}_${j}`,src:e.ext?'AI 지적 · '+(e.tool||'외부 AI'):'질문 생성기',p:pt.p,tag:'AI',v:pt.verdict,text:pt.plan||pt.reason})})});
 selfQs().forEach(([id,qq])=>{const x=(S.selfchk||{})[id];if(x&&(x.r==='no'||x.r==='part'))out.push({key:'s'+id,src:'자가 점검 · '+cut(qq,30),p:null,tag:'자가 점검',v:x.r==='no'?'아니다':'부분적으로',text:x.n})});
 MYDR.received.filter(r=>r.summary&&r.summary.submitted).forEach(r=>DRA.forEach(([k,lab])=>{const x=r.resp&&r.resp[k];if(x&&acc(x.verdict))out.push({key:'d'+r.id+'_'+k,src:'초고 검토 · '+nameOf(r.reviewer),p:null,tag:lab,v:x.verdict,text:x.plan})}));
 if(len(S.meetNotes))out.push({key:'m0',src:'조 모임에서 들은 말',p:null,tag:'조 모임',v:'',text:S.meetNotes});
 S.paras.forEach((p,i)=>{const R=MY.reader.filter(r=>r.p===i&&len(r.text));if(R.length&&Math.min(...R.map(r=>jacc(p.gist,r.text)))<0.18)out.push({key:'r'+i,src:'독자 요지 비교',p:i,tag:'다르게 읽힘',v:'',text:'독자가 이 단락의 요지를 의도와 다르게 읽음'})});
 return out;
}
function itemGroup(x){const k=x.key[0];
 if(k==='m')return 'meet';if(k==='a')return 'ai';if(k==='s')return 'self';if(k==='r')return 'reader';
 if(k==='c'){const c=MY.comments.find(c=>'c'+c.id===x.key);if(c&&c.auto)return 'ai';if(c&&PEOPLE[c.author]&&PEOPLE[c.author].role==='teacher')return 'teacher'}
 if(k==='f'){const f=MY.feedback.find(f=>'f'+f.id===x.key);if(f&&PEOPLE[f.reviewer]&&PEOPLE[f.reviewer].role==='teacher')return 'teacher'}
 return 'peer'}
const AGROUPS=[['peer','👥 동료 의견',true],['meet','🗣 조 모임에서 들은 말',true],['teacher','🧑‍🏫 교수자 의견',true],['ai','🤖 AI 조언',false],['self','🔍 자가 점검(역개요)',false],['reader','📖 독자 요지 비교',false]];
function applyGroups(items){
 return AGROUPS.map(([g,t,op])=>{const L=items.filter(x=>itemGroup(x)===g);if(!L.length)return '';const d=L.filter(x=>S.applied[x.key]).length;
  const isOpen=UI['ag_'+g]!==undefined?UI['ag_'+g]:(op&&d<L.length);
  return `<details class="agroup" ${isOpen?'open':''} ontoggle="UI['ag_${g}']=this.open"><summary><span>${t}</span><em class="${d===L.length?'ok':''}">반영 ${d}/${L.length}</em></summary>
  ${L.map(x=>`<label class="apitem ${S.applied[x.key]?'on':''}"><input type="checkbox" ${S.applied[x.key]?'checked':''} onchange="S.applied['${x.key}']=this.checked;save();render()">
   <div><div class="ap-h"><span class="badge">${esc(x.tag)}</span> <b>${x.p===null||x.p===undefined?'전체':(x.p+1)+'단락'}</b> <span class="ref">${esc(x.src)}${x.v?' · '+x.v:''}</span></div><div class="ap-t">${esc(x.text||'(계획 미작성)')}</div></div></label>`).join('')}</details>`}).join('');
}
function initRev(){if(S.rev.length&&!confirm('지금의 수정개요를 지우고 현재 글 구조에서 다시 시작할까요?'))return;S.rev=S.paras.map((p,i)=>({id:uid(),from:i,op:'유지',role:p.role,gist:p.gist,why:''}));save();render()}
function stepRev(){
 const items=applyItems(),ap=items.filter(x=>S.applied[x.key]).length;
 return head(9,`<p><b>역개요</b>가 ‘지금 글이 어떻게 짜여 있는가’라면, <b>수정개요</b>는 ‘고친 글을 어떻게 짤 것인가’입니다. 수정개요도 <b>단락 요지</b>로 씁니다. 수정 후 각 단락이 무엇을 주장할지 한 문장으로 쓸 수 없다면, 아직 고칠 방향이 정해지지 않은 것입니다.</p><p>고치는 순서는 큰 것에서 작은 것으로 갑니다. ① 중심 주장·전체 배열 → ② 단락의 역할과 연결 → ③ 단락 안의 근거·전제 → ④ 문장·표현.</p>`,true)+`
 <div class="card"><h3>반영하기로 한 의견 (${ap}/${items.length} 반영)</h3><p class="hint">수용·부분 수용한 의견과 자가 점검에서 ‘아니다·부분적으로’로 답한 항목이 묶음별로 모입니다. 수정개요에 반영했으면 체크하세요.</p>
  ${items.length?applyGroups(items):'<p class="hint">아직 모인 의견이 없습니다. 6·9단계에서 판단을 마치면 이곳에 나타납니다.</p>'}
 </div>
 <div class="card"><h3>수정개요 — 수정 후 단락 배열과 요지</h3>
  <div class="row" style="margin-bottom:10px"><button class="btn" onclick="initRev()">현재 글 구조에서 시작</button><button class="btn" onclick="S.rev.push({id:uid(),from:null,op:'추가',role:'',gist:'',why:''});save();render()">＋ 새 단락 추가</button><span class="hint">▲▼로 순서를 바꾸면 단락 이동이 됩니다.</span></div>
  ${S.rev.length?`<div style="overflow:auto"><table class="tb"><tr><th style="width:40px">새 순서</th><th style="width:150px">원래 단락</th><th style="width:84px">작업</th><th style="width:120px">역할</th><th>수정 후 요지 (한 문장)</th><th style="width:22%">이유 · 반영한 의견</th><th style="width:76px"></th></tr>
  ${S.rev.map((r,i)=>{const o=r.from!==null&&S.paras[r.from];return `<tr style="${r.op==='삭제'?'opacity:.55':''}"><td><b>${i+1}</b></td>
   <td>${o?`<b>${r.from+1}단락</b><div class="ref">${esc(cut(o.gist,60))}</div>`:'<span class="badge">새 단락</span>'}</td>
   <td><select onchange="setRev(${i},'op',this.value,1)">${OPS.map(v=>`<option ${r.op===v?'selected':''}>${v}</option>`).join('')}</select></td>
   <td><select onchange="setRev(${i},'role',this.value)"><option value="">선택</option>${ROLES.map(v=>`<option ${r.role===v?'selected':''}>${v}</option>`).join('')}</select></td>
   <td><textarea maxlength="100" placeholder="고친 뒤 이 단락이 주장할 내용" oninput="setRev(${i},'gist',this.value)" ${NP}>${esc(r.gist)}</textarea></td>
   <td><textarea placeholder="왜 이렇게 바꾸나? 어떤 의견을 반영했나?" oninput="setRev(${i},'why',this.value)" ${NP}>${esc(r.why)}</textarea></td>
   <td><button class="btn s" onclick="mvRev(${i},-1)" ${i?'':'disabled'}>▲</button><button class="btn s" onclick="mvRev(${i},1)" ${i<S.rev.length-1?'':'disabled'}>▼</button><button class="btn s" onclick="S.rev.splice(${i},1);save();render()">✕</button></td></tr>`}).join('')}</table></div>`:'<div class="notice i">‘현재 글 구조에서 시작’을 누르면 지금의 단락과 요지가 불려 옵니다. 그 위에서 이동·통합·분리·추가·삭제를 설계하세요.</div>'}
 </div>
 ${aiCard('rev','🤖 AI에게 수정개요 점검받기',`<p>수정개요 표를 채웠다면, <b>수정 후 요지만으로 중심 주장이 입증되는지</b> AI의 눈으로 한 번 더 점검합니다. 프롬프트에는 <b>고치기 전 요지와 수정개요(작업·역할·수정 후 요지·바꾼 이유)</b>만 들어 있고 <b>원문은 들어가지 않습니다.</b></p>
 <p>받아들일 지적이 있으면 <b>위 수정개요 표를 직접 고치고</b>, 무엇을 왜 고쳤는지 아래에 적으세요. 이미 동료와 교수자의 의견을 반영한 수정개요이니, AI가 그와 다른 말을 하면 <b>누구의 판단이 내 글에 더 맞는지</b> 근거를 들어 정하세요.</p>`,'revAI','AI 지적을 보고 수정개요에서 고친 것 / 고치지 않은 것과 그 이유 (내 말로)')}
 ${S.rev.length?`<div class="card"><h3>수정 전후 비교</h3><div class="pcard"><div><b class="hint">수정 전 (역개요)</b><div class="thesis" style="background:#555"><small>중심 주장</small>${esc(S.thesis)}</div>${S.paras.map((p,i)=>`<div class="node" style="margin-bottom:4px"><span class="n">${i+1}</span><div><span class="badge">${esc(p.role)}</span>${esc(p.gist)}</div></div>`).join('')}</div>
  <div><b class="hint">수정 후 (수정개요)</b><div class="thesis"><small>중심 주장</small>${esc(S.thesis)}</div>${S.rev.filter(r=>r.op!=='삭제').map((r,i)=>`<div class="node" style="margin-bottom:4px"><span class="n">${i+1}</span><div><span class="badge">${esc(r.role||'역할?')}</span><span class="badge" style="background:var(--accent-soft);color:var(--accent)">${esc(r.op)}</span>${esc(r.gist)||'<i class="hint">요지 미작성</i>'}</div></div>`).join('')}</div></div></div>`:''}
 <div class="card"><h3>수정 설계의 근거</h3>
  <label class="f">단락 사이의 논리적 연결을 보완할 방법</label><textarea class="t" rows="3" oninput="S.revLogic=this.value;save()" ${NP}>${esc(S.revLogic)}</textarea>
  <label class="f">자기 점검·AI 조언·동료 피드백을 반영한 수정 판단의 이유</label><textarea class="t" rows="4" oninput="S.revReason=this.value;save();renderNav()" ${NP}>${esc(S.revReason)}</textarea>
 </div>
 <div class="notice i">수정개요대로 글을 고친 뒤 1단계에서 본문을 다시 저장하면, 바뀐 단락은 2단계에서 요지를 다시 확인하도록 표시됩니다.</div>`+nextBtn(10);
}
function setRev(i,k,v,re){S.rev[i][k]=v;save();renderNav();if(re)render()}
function mvRev(i,d){const a=S.rev;[a[i],a[i+d]]=[a[i+d],a[i]];if(a[i+d].op==='유지')a[i+d].op='이동';save();render()}

/* ================= 11. 성찰 ================= */
function stepRef(){
 const sub=S.status==='제출 완료';
 return head(11,`<p>글의 구조를 고치는 것만큼 중요한 일은 <b>왜 그렇게 고쳤는지 설명하는 일</b>입니다. 막연한 소감 대신, 단락 번호와 받은 의견을 짚어 가며 구체적으로 쓰세요.</p>`,true)+`
 <div class="card"><h3>성찰 질문</h3>${SAVEHINT('성찰 답은')}${REFQ.map((qq,k)=>`<label class="f">${k+1}. ${qq}</label><textarea class="t" rows="3" oninput="S.reflect[${k}]=this.value;save()" ${NP}>${esc(S.reflect[k])}</textarea>`).join('')}
  <div class="toteacher"><label class="f">${REFQ.length+1}. 💬 교수자에게 한 마디 <span class="hint">(선택 · 교수자만 봅니다 · 동료에게 보이지 않습니다)</span></label>
  <p class="hint" style="margin:2px 0 6px">수업 중에 <b>문제가 생겼다면</b> 알려 주세요. 예: 로그인·비밀번호가 안 됨, 파일이 안 올라감, 조원이 결석해 피드백을 못 받음, 시간이 모자람, AI가 이상하게 답함, 받은 피드백이 성의 없었음. <b>무엇이 · 언제 · 어떻게</b> 됐는지 쓰면 도와드리기 쉽습니다.</p>
  ${INFO_MISSING?'<div class="notice w">지금은 보낼 수 없습니다. 교수자에게 직접 말해 주세요.</div>':`<textarea class="t" id="toT" rows="3" maxlength="1000" placeholder="예: 3단계에서 파일을 올리면 글자가 깨졌어요. 조원 ○○가 결석해서 원문 피드백을 못 받았어요.">${esc((INFO&&INFO.note_to_teacher)||'')}</textarea>
  <div class="row" style="margin-top:6px"><button class="btn p s" onclick="saveToTeacher()">${INFO&&INFO.note_at?'고쳐서 다시 보내기':'교수자에게 보내기'}</button>${INFO&&INFO.note_at?`<button class="btn s" onclick="saveToTeacher(true)">보낸 말 취소</button><span class="hint">보냄: ${esc(fmt(INFO.note_at))}</span>`:''}</div>`}</div></div>
 <div class="card"><h3>제출</h3>
  <div class="stats">${STEPS.slice(1,11).map((s,i)=>`<div class="stat"><b>${stepDone(i+1)?'✓':'—'}</b>${i+1}. ${s.t}</div>`).join('')}</div>
  ${sub?`<div class="celebrate">${ART.celebrate()}<h3 style="margin:6px 0 2px">끝까지 해냈습니다!</h3><p class="hint" style="margin:0 0 10px">학습 기록을 제출했습니다. 이제 수정개요대로 글을 고쳐 쓸 차례입니다. 제출 후에도 내용을 고칠 수 있습니다.</p></div>`:''}
  <div class="journey" style="box-shadow:none">${ART.journey(doneFlags(S,MY,MYREV.n,MYDR),S.step,JLAB)}</div>
  <div class="row"><button class="btn p" onclick="submitAll()">${sub?'다시 제출':'학습 기록 제출 완료'}</button>${sub?'<button class="btn" onclick="unsubmitAll()">제출 취소</button>':''}<button class="btn" onclick="viewPortfolio()">📄 학습 기록 보기·PDF</button><button class="btn" onclick="dlPortfolio()">⬇ 학습 기록 Word(.docx)</button><button class="btn" onclick="dlRev()">⬇ 수정개요 Word(.docx)</button><button class="btn" onclick="dlTxt()">⬇ 본문 (.txt)</button></div>
  <p class="hint">Word(.docx) 파일은 휴대폰의 Word·한컴·폴라리스 앱이나 구글 문서에서 바로 열립니다. ‘보기·PDF’를 누르면 내려받지 않고 바로 읽을 수 있고, 인쇄 화면에서 PDF로도 저장할 수 있습니다. 제출한 기록은 교수자가 바로 확인합니다.</p></div><div class="row" style="margin-top:18px"><button class="btn" onclick="go(10)">← 이전</button></div>`;
}
function unsubmitAll(){if(!confirm('학습 기록 제출을 취소할까요? 쓴 내용은 그대로 남습니다. 고친 뒤 다시 제출하세요.'))return;S.status='진행 중';save();render();toast('제출을 취소했습니다.')}
async function saveToTeacher(clear){const v=clear?'':(($('#toT')||{}).value||'').trim();if(!clear&&!v)return toast('보낼 내용을 쓰세요.');if(clear&&!confirm('교수자에게 보낸 말을 취소할까요?'))return;
 const row={note_to_teacher:v||null,note_at:v?new Date().toISOString():null,updated_at:new Date().toISOString()};
 const r=await db.from('student_info').update(row).eq('id',ME.id);
 if(r.error)return toast(/column|schema/i.test(r.error.message)?'아직 보낼 수 없습니다(교수자 설정 필요). 교수자에게 직접 말해 주세요.':'보내기 실패: '+r.error.message);
 INFO=Object.assign(INFO||{id:ME.id},row);clr('toT');render();toast(v?'교수자에게 보냈습니다. 고치거나 취소할 수 있습니다.':'보낸 말을 취소했습니다.')}
function submitAll(){S.status='제출 완료';save();render();toast('학습 기록을 제출했습니다. 비어 있는 칸은 나중에 채우고 다시 제출해도 됩니다.')}

/* ================= 교수자 ================= */
async function loadTeacher(){
 CLASSES=await q(db.from('classes').select('*').order('code'));
 const [projects,comments,feedback,dr]=await Promise.all([q(db.from('projects').select('*')),q(db.from('comments').select('*')),q(db.from('feedback').select('*')),db.from('draft_reviews').select('*').then(r=>r.data||[])]);
 const [info,rt]=await Promise.all([db.from('student_info').select('*').then(r=>r.error?[]:(r.data||[])),db.from('peer_ratings').select('*').then(r=>r.error?null:(r.data||[]))]);
 TD={projects,comments,feedback,dr,info:{},rt:rt||[],rtMissing:rt===null};info.forEach(x=>TD.info[x.id]=x);
 const [pl,as,en]=await Promise.all([db.from('class_plan').select('*'),db.from('peer_assign').select('*'),db.from('endorsements').select('*')]);
 TD.planMissing=!!pl.error;PLANS={};(pl.data||[]).forEach(x=>PLANS[x.code]={steps:x.steps||[],note:x.note||'',timer:ctOf(x)});
 TD.assign=as.error?null:(as.data||[]);TD.endorse=en.error?null:(en.data||[]);
 const ro=await db.from('roster').select('*');TD.roster=ro.error?null:(ro.data||[]);
 const df=await db.from('drafts').select('id,class_code,owner_name,student,title,file_name,chars,uploaded_by,created_at').order('created_at',{ascending:false});TD.drafts=df.error?null:(df.data||[]);
}
/* ===== 초고 전문 ===== */
const nm=x=>String(x||'').replace(/\s/g,'');
let DRAFTS=[],DRAFTS_MISSING=false;const DBODY={};
async function loadDrafts(code){const r=await db.from('drafts').select('id,class_code,owner_name,student,title,file_name,chars,uploaded_by,created_at').eq('class_code',code).order('created_at',{ascending:false});
 if(r.error){DRAFTS_MISSING=true;DRAFTS=[];return}DRAFTS=r.data||[]}
function draftsOf(uid,list){const p=PEOPLE[uid];if(!p)return [];return (list||DRAFTS).filter(d=>d.class_code===p.class_code&&(d.student===uid||(!d.student&&nm(d.owner_name)===nm(p.name)))).sort((a,b)=>a.created_at<b.created_at?1:-1)}
async function draftBody(id){if(DBODY[id]!==undefined)return DBODY[id];const r=await db.from('drafts').select('body').eq('id',id).single();DBODY[id]=r.error?'(불러오지 못했습니다: '+r.error.message+')':r.data.body;return DBODY[id]}
const upBy=d=>upLabel(d)==='교수자'?'교수자가':'본인이';
const upLabel=d=>PEOPLE[d.uploaded_by]&&PEOPLE[d.uploaded_by].role==='teacher'?'교수자':'본인';
function draftPanel(uid,open){
 if(DRAFTS_MISSING)return '';const L=draftsOf(uid);const who=esc(nameOf(uid));
 if(!L.length)return `<div class="notice w">📄 ${who}의 초고 전문이 아직 홈페이지에 없습니다. LMS 토론 게시판에서 읽어 주세요.</div>`;
 const sel=UI['dv_'+uid]||L[0].id,d=L.find(x=>x.id===sel)||L[0];
 return `<details class="card dpanel" ${open?'open':''} ontoggle="if(this.open)showDraft('${uid}')"><summary>📄 <b>${who}의 초고 전문</b><span class="hint">${fmt(d.created_at)} · ${upBy(d)} 올림 · ${(d.chars||0).toLocaleString()}자${L.length>1?` · 버전 ${L.length}개`:''}</span></summary>
  ${L.length>1?`<div class="row" style="margin:6px 0"><select class="t" style="width:auto" onchange="UI['dv_${uid}']=this.value;render()">${L.map((x,i)=>`<option value="${x.id}" ${x.id===d.id?'selected':''}>${i===0?'최근 · ':''}${fmt(x.created_at)} · ${upLabel(x)}${x.file_name?' · '+esc(x.file_name):''}</option>`).join('')}</select></div>`:''}
  <div class="dbody" id="db_${uid}" data-id="${d.id}">${DBODY[d.id]!==undefined?fmtDraft(DBODY[d.id]):'<p class="hint">불러오는 중…</p>'}</div></details>`}
function fmtDraft(t){let n=0;return String(t).split(/\n+/).filter(x=>x.trim()).map(x=>x.trim()==='[각주]'?'<h4 style="margin:14px 0 4px">각주</h4>':`<p><span class="dpn">${++n}</span>${esc(x)}</p>`).join('')}
async function showDraft(uid){const el=$('#db_'+uid);if(!el)return;const id=el.dataset.id;const t=await draftBody(id);const el2=$('#db_'+uid);if(el2&&el2.dataset.id===id)el2.innerHTML=fmtDraft(t)}
function afterDraftRender(){document.querySelectorAll('details.dpanel[open] .dbody').forEach(el=>{const uid=el.id.slice(3);if(DBODY[el.dataset.id]===undefined)showDraft(uid)})}
/* 학생: 동료 초고 읽기 (어디서 읽는지 한눈에) */
function shelfList(){const mates=GROUP?GROUP.filter(g=>g.student&&g.student!==ME.id).map(g=>g.student):[];
 const cls=Object.values(PEOPLE).filter(p=>p.role==='student'&&p.class_code===ME.class_code&&p.id!==ME.id).map(p=>p.id);
 const ids=UI.shelfAll||!mates.length?[...mates,...cls.filter(x=>!mates.includes(x)).sort((a,b)=>nameOf(a).localeCompare(nameOf(b)))]:mates;
 const tgt=targetId();
 return `${mates.length?`<div class="tabs" style="margin:6px 0 10px"><button class="${!UI.shelfAll?'on':''}" onclick="UI.shelfAll=false;render()">👥 우리 조 (${GROUP[0].grp}조)</button><button class="${UI.shelfAll?'on':''}" onclick="UI.shelfAll=true;render()">분반 전체</button></div>`:''}
 <div class="shelf">${ids.map(id=>{const L=draftsOf(id),open=UI.shelfOpen===id;return `<div class="sbook ${L.length?'':'none'} ${open?'open':''} ${id===tgt?'tgt':''}">
  <div class="sb-ic">${L.length?'📖':'📭'}</div><div class="sb-t"><b>${esc(nameOf(id))}</b>${id===tgt?' <span class="pill">📌 내 검토 대상</span>':''}<div class="hint">${L.length?`${fmt(L[0].created_at)} · ${(L[0].chars||0).toLocaleString()}자${L.length>1?` · 버전 ${L.length}개`:''}`:'아직 홈페이지에 없음 (LMS에서 읽기)'}</div></div>
  ${L.length?`<button class="btn s ${open?'':'p'}" onclick="UI.shelfOpen=${open?'null':`'${id}'`};render()">${open?'접기':'📄 읽기'}</button>`:''}</div>${open?draftPanel(id,true):''}`}).join('')}</div>`}
function shelfCard(title){if(DRAFTS_MISSING)return '';return `<div class="card shelfcard"><h3>${title||'📄 동료 초고 읽기'}</h3><p class="hint">LMS 토론 게시판에 가지 않아도 <b>여기서 바로</b> 초고 전문을 읽을 수 있습니다. LMS에서 읽어도 됩니다. 최근에 올린 버전이 먼저 열립니다.</p>${shelfList()}</div>`}
async function openShelf(){UI.shelf=true;await loadDrafts(ME.class_code);render();window.scrollTo(0,0)}
function shelfPage(){return `<button class="back" onclick="UI.shelf=false;render()">← ${sn(S.step)}로 돌아가기</button>`+heroT2('📄 동료 초고 읽기','같은 분반 동료의 초고 전문을 홈페이지에서 바로 읽습니다. 7단계 메모, 8단계 상세 검토, 조 모임 토의 때 열어 보세요.')+shelfCard('조원·분반 초고 목록')}
function heroT2(t,lead){return `<section class="hero"><div class="htext"><span class="hstep">어디서든 열기</span><h2>${t}</h2><p class="lead">${lead}</p></div><div class="hart">${ART.hero(8)}</div></section>`}
/* 교수자: 초고 올리기 */
function draftNames(code){const ro=(TD.roster||[]).filter(r=>r.class_code===code).sort((a,b)=>a.grp-b.grp||a.ord-b.ord);
 if(ro.length)return ro.map(r=>({name:r.name,student:r.student,grp:r.grp}));
 return Object.values(PEOPLE).filter(p=>p.role==='student'&&p.class_code===code).sort((a,b)=>a.name.localeCompare(b.name)).map(p=>({name:p.name,student:p.id,grp:null}))}
function draftsPage(){
 const cs=CLASSES.filter(c=>c.code),code=UI.dclass||(cs[0]&&cs[0].code)||'';UI.dclass=code;
 if(TD.drafts===null)return heroT('초고 올리기','학생들의 초고 파일을 올려 홈페이지에서 읽게 합니다.')+'<div class="notice w">이 기능을 쓰려면 Supabase에서 추가 SQL을 실행해야 합니다.</div>';
 const names=draftNames(code),Q=UI.dq||[];
 return heroT('초고 올리기','학생들의 초고 파일을 한꺼번에 올립니다. 같은 분반 학생 모두가 읽을 수 있고, 학생이 새 파일을 올리면 그것이 맨 위에 보입니다.')+`
 <div class="card"><h3>1. 분반 고르기</h3><select class="t" style="width:auto" onchange="UI.dclass=this.value;UI.dq=[];render()">${cs.map(c=>`<option value="${esc(c.code)}" ${c.code===code?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
 <div class="card"><h3>2. 파일 고르기 (여러 개 한꺼번에)</h3>
  <p class="hint"><b>.docx · .hwpx · .pdf · .txt</b> 파일을 올릴 수 있습니다. 파일 이름에 <b>학생 이름</b>이 들어 있으면 자동으로 짝지어집니다 (예: <code>3조_최수빈_초고.docx</code>). PDF도 읽을 수 있습니다(글자가 들어 있는 PDF만, 스캔 이미지는 안 됨). 한글 .hwp는 읽을 수 없으니 .hwpx나 .docx로 저장해 주세요. Word 각주는 글 끝에 ‘각주’로 붙습니다.</p>
  <label class="btn p">📂 파일 선택<input type="file" multiple accept=".docx,.hwpx,.txt,.md,.hwp,.pdf" hidden onchange="dqAdd(this.files)"></label></div>
 ${Q.length?`<div class="card"><h3>3. 확인하고 올리기 (${Q.length}개)</h3><p class="hint">짝이 맞지 않으면 오른쪽에서 학생을 고르세요. 읽지 못한 파일은 빨간색으로 표시됩니다.</p>
  ${Q.map((x,i)=>`<div class="dqrow ${x.err?'err':''}"><div><b>${esc(x.file)}</b><div class="hint">${x.err?esc(x.err):`${x.text.length.toLocaleString()}자 · 첫 줄: ${esc(cut(x.text.split('\n')[0],50))}`}</div></div>
   ${x.err?'':`<select class="t" onchange="UI.dq[${i}].name=this.value;render()"><option value="">학생 선택</option>${names.map(n=>`<option ${x.name===n.name?'selected':''}>${esc(n.name)}</option>`).join('')}</select>`}<button class="xbtn" onclick="UI.dq.splice(${i},1);render()">✕</button></div>`).join('')}
  <div class="row" style="margin-top:12px"><button class="btn p" onclick="dqUpload()">⬆ ${Q.filter(x=>!x.err&&x.name).length}개 올리기</button><button class="btn" onclick="UI.dq=[];render()">취소</button></div></div>`:''}
 <div class="card"><h3>올린 초고 현황 (${names.filter(n=>draftsOf2(code,n).length).length}/${names.length}명)</h3>
  <div class="dlist">${names.map(n=>{const L=draftsOf2(code,n);return `<div class="drow ${L.length?'':'none'}"><span>${n.grp?`<span class="pill">${n.grp}조</span> `:''}<b>${esc(n.name)}</b></span><span class="hint">${L.length?`${fmt(L[0].created_at)} · ${L[0].uploaded_by&&PEOPLE[L[0].uploaded_by]&&PEOPLE[L[0].uploaded_by].role==='teacher'?'교수자':'본인'} · ${(L[0].chars||0).toLocaleString()}자${L.length>1?` · ${L.length}개`:''}`:'아직 없음'}</span>${L.length?`<span><button class="btn s" onclick="tViewDraft('${L[0].id}','${esc(n.name)}')">보기</button> <button class="btn s" onclick="delDraft('${L[0].id}')">최근 것 삭제</button></span>`:'<span></span>'}</div>`}).join('')}</div></div>
 <div id="tdview"></div>`;
}
function draftsOf2(code,n){return (TD.drafts||[]).filter(d=>d.class_code===code&&((n.student&&d.student===n.student)||nm(d.owner_name)===nm(n.name)))}
async function dqAdd(files){const code=UI.dclass,names=draftNames(code).map(n=>n.name).sort((a,b)=>b.length-a.length);UI.dq=UI.dq||[];
 for(const f of files){let text='',err='';try{text=(await readAnyFile(f)).trim();if(!text)err='내용이 비어 있습니다'}catch(e){err=e.message}
  const base=nm(f.name),name=names.find(n=>base.includes(nm(n)))||'';UI.dq.push({file:f.name,text,err,name})}
 render()}
async function dqUpload(){const code=UI.dclass,names=draftNames(code),ok=UI.dq.filter(x=>!x.err&&x.name);if(!ok.length)return toast('올릴 파일이 없습니다. 학생을 골라 주세요.');
 const rows=ok.map(x=>{const n=names.find(y=>y.name===x.name);const first=x.text.split('\n')[0].trim();return {class_code:code,owner_name:x.name,student:(n&&n.student)||null,title:first.length<=80?first:x.file.replace(/\.[^.]+$/,''),body:x.text,chars:x.text.length,file_name:x.file,uploaded_by:ME.id}});
 const r=await db.from('drafts').insert(rows);if(r.error)return toast('올리기 실패: '+r.error.message);
 UI.dq=[];await loadTeacher();toast(rows.length+'개를 올렸습니다.');render()}
async function delDraft(id){if(!confirm('이 초고 파일을 지울까요?'))return;const r=await db.from('drafts').delete().eq('id',id);if(r.error)return toast('삭제 실패: '+r.error.message);await loadTeacher();render()}
async function tViewDraft(id,name){const t=await draftBody(id);$('#tdview').innerHTML=`<div class="card"><h3>📄 ${name}의 초고</h3><div class="dbody">${fmtDraft(t)}</div></div>`;$('#tdview').scrollIntoView({behavior:'smooth'})}
/* 학생: 새 초고 올리기 (1단계) */
function myDraftCard(){if(DRAFTS_MISSING)return '';const L=draftsOf(ME.id);
 return `<div class="card"><h3>📄 동료가 읽을 초고 전문</h3><p class="hint">같은 분반 학생들이 7·8단계에서 읽는 원문입니다. ${L.length?`지금 맨 위에 보이는 것: <b>${fmt(L[0].created_at)} · ${upBy(L[0])} 올림 · ${(L[0].chars||0).toLocaleString()}자</b>`:'아직 올라온 초고가 없습니다.'} 고친 초고를 새로 올리면 그것이 맨 위에 보입니다.</p>
 ${L.filter(d=>d.uploaded_by===ME.id).map(d=>`<div class="row mydr" style="justify-content:space-between;margin:6px 0"><span>📄 ${esc(d.file_name||d.title||'초고')} · ${fmt(d.created_at)} · 내가 올림</span><button class="btn s" onclick="myDraftDel('${d.id}')">🗑 올리기 취소</button></div>`).join('')}
 ${L.some(d=>d.uploaded_by!==ME.id)?'<p class="hint">교수자가 올린 파일은 지울 수 없지만, 새로 올리면 내 파일이 맨 위에 보입니다.</p>':''}
 <label class="btn">⬆ 새 초고 올리기 (.docx · .hwpx · .pdf · .txt)<input type="file" accept=".docx,.hwpx,.txt,.md,.hwp,.pdf" hidden onchange="myDraftUp(this.files[0])"></label></div>`}
async function myDraftDel(id){if(!confirm('내가 올린 이 초고 파일을 취소(삭제)할까요? 취소한 뒤 다시 올릴 수 있습니다.'))return;const r=await db.from('drafts').delete().eq('id',id);if(r.error)return toast('취소 실패: '+r.error.message);DBODY&&delete DBODY[id];await loadDrafts(ME.class_code);toast('올린 초고를 취소했습니다.');render()}
async function myDraftUp(f){if(!f)return;let text;try{text=(await readAnyFile(f)).trim()}catch(e){return toast(e.message)}if(!text)return toast('내용이 비어 있습니다.');
 const first=text.split('\n')[0].trim();const r=await db.from('drafts').insert({class_code:ME.class_code,owner_name:ME.name,student:ME.id,title:first.length<=80?first:f.name,body:text,chars:text.length,file_name:f.name,uploaded_by:ME.id});
 if(r.error)return toast('올리기 실패: '+r.error.message);await loadDrafts(ME.class_code);toast('새 초고를 올렸습니다. 동료에게 이 파일이 먼저 보입니다.');render()}
/* ===== 조 편성 보드 (교수자) ===== */
function rosterCard(c){
 const rows=TD.roster.filter(r=>r.class_code===c.code),grps=[...new Set(rows.map(r=>r.grp))].sort((a,b)=>a-b);
 const linked=new Set(rows.map(r=>r.student).filter(Boolean));
 const free=Object.values(PEOPLE).filter(p=>p.role==='student'&&p.class_code===c.code&&!linked.has(p.id));
 const manual=(TD.assign||[]).filter(a=>a.class_code===c.code);
 return `<div class="card"><h3>${esc(c.name)} · 조 편성과 지정 동료</h3>
 <p class="hint">조원끼리는 6단락 요약문을 다 같이 검토하고(7단계), 원문 전체는 <b>화살표 방향 다음 사람</b>의 글을 읽고 피드백합니다(8단계). 조의 마지막 사람은 첫 사람의 글을 맡습니다. <b>결석</b>을 누르면 그 학생을 맡은 사람의 대상이 자동으로 그다음 사람으로 바뀝니다. 가입하지 않은 학생도 빠진 것으로 칩니다.</p>
 ${free.length?`<div class="notice w">명단과 이름이 달라 연결되지 않은 가입자: ${free.map(p=>esc(p.name)).join(', ')} → 아래 해당 칸의 ‘계정 연결’에서 골라 주세요.</div>`:''}
 ${manual.length?`<div class="notice i">수동 배정 ${manual.length}건이 있어 조 순서보다 우선합니다. <button class="btn s" onclick="asClear('${c.code}')">수동 배정 지우기</button></div>`:''}
 ${grps.map(g=>{const G=rows.filter(r=>r.grp===g).sort((a,b)=>a.ord-b.ord);
  return `<div class="rgrp"><div class="rg-n">${g}조</div><div class="rg-m">${G.map((r,k)=>{const t=r.student?rosterCompute(rows,r.student).target:null;
   return `${k?'<span class="rarr">→</span>':''}<div class="rmem ${r.absent?'abs':''} ${r.student?'':'nolink'}"><b>${esc(r.name)}</b><small>${esc(r.dept)}</small>
    <span class="rst">${r.absent?'결석':r.student?'✓ 가입':'미가입'}</span>
    ${r.student?`<span class="rto">→ ${t?esc(nameOf(t)):'대상 없음'}</span>`:free.length?`<select class="t rlink" onchange="rosterLink('${c.code}',${g},${r.ord},this.value)"><option value="">계정 연결</option>${free.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>`:''}
    <button class="btn s" onclick="rosterAbsent('${c.code}',${g},${r.ord},${!r.absent})">${r.absent?'출석으로':'결석'}</button></div>`}).join('')}<span class="rarr">↩</span></div></div>`}).join('')}</div>`;
}
async function rosterAbsent(code,g,o,v){const r=await db.from('roster').update({absent:v}).eq('class_code',code).eq('grp',g).eq('ord',o);if(r.error)return toast('저장 실패: '+r.error.message);await loadTeacher();render()}
async function rosterLink(code,g,o,uid){if(!uid)return;const r=await db.from('roster').update({student:uid}).eq('class_code',code).eq('grp',g).eq('ord',o);if(r.error)return toast('저장 실패: '+r.error.message);await loadTeacher();render()}
/* ===== 8단계 짝 배정 (교수자) ===== */
function assignCard(c){
 if(TD.assign===null)return '<div class="card"><h3>'+esc(c.name)+' · 8단계 짝 배정</h3><div class="notice w">짝 배정을 쓰려면 Supabase에서 추가 SQL을 실행해야 합니다.</div></div>';
 const sts=Object.values(PEOPLE).filter(p=>p.role==='student'&&p.class_code===c.code).sort((a,b)=>a.name.localeCompare(b.name));
 if(sts.length<2)return `<div class="card"><h3>${esc(c.name)} · 8단계 짝 배정</h3><p class="hint">학생이 2명 이상 가입하면 배정할 수 있습니다.</p></div>`;
 const cur=Object.fromEntries(TD.assign.filter(a=>a.class_code===c.code).map(a=>[a.reviewer,a.author])),ed=UI.asEdit&&UI.asEdit[c.code],m=ed||cur;
 const got={};Object.values(m).forEach(a=>{if(a)got[a]=(got[a]||0)+1});const none=sts.filter(x=>!got[x.id]);
 return `<div class="card"><h3>${esc(c.name)} · 8단계 짝 배정</h3>
 <p class="hint">검토자마다 초고 전체를 읽을 동료 1명을 정합니다. 배정하면 학생의 8단계에 ‘교수자가 배정한 검토 대상’으로 먼저 보입니다. ‘자동 배정’은 무작위로 한 줄로 세워 다음 사람을 검토하게 하므로 모두 1명씩 검토하고 1명씩 받습니다.</p>
 <div class="row" style="gap:6px;margin:6px 0 10px"><button class="btn s" onclick="asAuto('${c.code}')">🔀 자동 배정</button><button class="btn s p" onclick="asSave('${c.code}')">저장</button><button class="btn s" onclick="asClear('${c.code}')">배정 지우기</button>${ed?'<span class="hint">저장하지 않은 변경이 있습니다.</span>':''}</div>
 ${none.length?`<div class="notice w" style="margin-bottom:8px">검토를 받지 못하는 학생: ${none.map(x=>esc(x.name)).join(', ')}</div>`:''}
 <div class="asgrid">${sts.map(r=>`<div class="asrow"><b>${esc(r.name)}</b><span class="hint">→ 검토 대상</span><select class="t" onchange="asSet('${c.code}','${r.id}',this.value)"><option value="">미배정</option>${sts.filter(x=>x.id!==r.id).map(x=>`<option value="${x.id}" ${m[r.id]===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>`).join('')}</div></div>`;
}
function asE(code){UI.asEdit=UI.asEdit||{};if(!UI.asEdit[code])UI.asEdit[code]=Object.fromEntries(TD.assign.filter(a=>a.class_code===code).map(a=>[a.reviewer,a.author]));return UI.asEdit[code]}
function asSet(code,r,a){asE(code)[r]=a;render()}
function asAuto(code){const sts=Object.values(PEOPLE).filter(p=>p.role==='student'&&p.class_code===code).map(p=>p.id);
 for(let i=sts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sts[i],sts[j]]=[sts[j],sts[i]]}
 const e={};sts.forEach((id,i)=>e[id]=sts[(i+1)%sts.length]);UI.asEdit=UI.asEdit||{};UI.asEdit[code]=e;render()}
async function asSave(code){const e=asE(code),now=new Date().toISOString();
 const rows=Object.entries(e).filter(([,a])=>a).map(([reviewer,author])=>({reviewer,author,class_code:code,updated_at:now}));
 const clear=Object.entries(e).filter(([,a])=>!a).map(([r])=>r);
 if(rows.length){const r=await db.from('peer_assign').upsert(rows,{onConflict:'reviewer'});if(r.error)return toast('저장 실패: '+r.error.message)}
 for(const r of clear)await db.from('peer_assign').delete().eq('reviewer',r);
 delete UI.asEdit[code];await loadTeacher();toast('짝 배정을 저장했습니다.');render()}
async function asClear(code){if(!confirm('이 분반의 짝 배정을 모두 지울까요?'))return;await db.from('peer_assign').delete().eq('class_code',code);if(UI.asEdit)delete UI.asEdit[code];await loadTeacher();render()}
/* ===== 반영 여부 · 교수자 추천 ===== */
function appliedOf(kind,id,authorId){const pr=TD.projects.find(p=>p.owner===authorId);const ap=(pr&&pr.data&&pr.data.applied)||{};
 if(kind==='memo')return !!ap['c'+id];if(kind==='feedback')return !!ap['f'+id];return Object.keys(ap).some(k=>ap[k]&&k.startsWith('d'+id+'_'))}
function givenBy(uid){const out=[];
 TD.comments.filter(c=>c.author===uid&&!c.auto).forEach(c=>{const pr=TD.projects.find(p=>p.id===c.project);if(pr)out.push({kind:'memo',id:c.id,author:pr.owner,text:(c.p>=0?(c.p+1)+'단락 · ':'')+c.tag+' · '+c.body})});
 TD.feedback.filter(f=>f.reviewer===uid).forEach(f=>{const pr=TD.projects.find(p=>p.id===f.project);if(pr)out.push({kind:'feedback',id:f.id,author:pr.owner,text:'잘된 점: '+f.good+' / 보완: '+f.need})});
 TD.dr.filter(r=>r.reviewer===uid).forEach(r=>{const sm=r.summary||{};out.push({kind:'draft',id:r.id,author:r.author,text:(sm.submitted?'':'[작성 중 · 미제출] ')+'가장 먼저 고칠 점: '+(sm.first||'(비어 있음)')+' · 메모 '+((r.answers&&r.answers.memos)||[]).length+'개'})});
 return out}
const isEndorsed=(k,t)=>(TD&&TD.endorse||[]).some(e=>e.kind===k&&e.target===String(t));
async function endorseToggle(kind,target,reviewer){
 if(isEndorsed(kind,target))await db.from('endorsements').delete().eq('kind',kind).eq('target',String(target));
 else{const r=await db.from('endorsements').insert({teacher:ME.id,reviewer,kind,target:String(target)});if(r.error)return toast('저장 실패: '+r.error.message)}
 const en=await db.from('endorsements').select('*');TD.endorse=en.data||[];render()}
/* ===== 조 모임 (3분 설명 · 말로 전하기 · 원문 토의) ===== */
let MYC=[];const SEGS=[['🎤 발표자 설명',180],['💬 조원 메모 전달',90],['🗣 지정 동료 토의',90]];const MEET_SEC=SEGS[0][1];const TIMER={seg:0,left:SEGS[0][1],run:false,h:null,end:0};
function meetOrder(){return GROUP?GROUP.filter(g=>g.student&&!g.absent):null}
function tFmt(x){return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')}
const segDone=()=>TIMER.seg>=SEGS.length;
function tPaint(){const e=$('#mtime');if(e){e.textContent=segDone()?'끝':tFmt(TIMER.left);e.parentNode.classList.toggle('low',!segDone()&&TIMER.left<=20);e.parentNode.classList.toggle('end',segDone())}
 const l=$('#mseg');if(l)l.textContent=segDone()?'✅ 이 발표자 끝 · 다음 발표자로':SEGS[TIMER.seg][0];
 document.querySelectorAll('.msegs i').forEach((x,j)=>{x.className=j<TIMER.seg?'d':j===TIMER.seg?'c':''});
 const b=$('#mtbtn');if(b)b.textContent=TIMER.run?'⏸ 멈춤':segDone()?'↺ 다시':(TIMER.seg===0&&TIMER.left===SEGS[0][1]?'▶ 시작 (6분)':'▶ 계속')}
function tNext(auto){TIMER.seg++;if(segDone()){clearInterval(TIMER.h);TIMER.run=false;TIMER.left=0;try{navigator.vibrate&&navigator.vibrate([300,150,300,150,300])}catch(e){}toast('⏰ 6분이 끝났습니다. 다음 발표자로 넘어가세요.')}
 else{TIMER.left=SEGS[TIMER.seg][1];if(TIMER.run)TIMER.end=(auto?TIMER.end:Date.now())+TIMER.left*1000;if(auto){try{navigator.vibrate&&navigator.vibrate([250,120,250])}catch(e){}toast('⏰ 다음: '+SEGS[TIMER.seg][0]+' ('+tFmt(TIMER.left)+')')}}tPaint()}
/* 끝나는 시각 기준으로 계산: 화면이 꺼지거나 탭이 뒤로 가도 시간이 밀리지 않음 */
function tTick(){if(!TIMER.run)return;let l=Math.ceil((TIMER.end-Date.now())/1000),g=0;
 while(l<=0&&TIMER.run&&g++<5){tNext(true);if(!TIMER.run)return;l=Math.ceil((TIMER.end-Date.now())/1000)}
 TIMER.left=Math.max(0,l);tPaint()}
function tToggle(){if(TIMER.run){tTick();clearInterval(TIMER.h);TIMER.run=false}else{if(segDone()){TIMER.seg=0;TIMER.left=SEGS[0][1]}TIMER.run=true;TIMER.end=Date.now()+TIMER.left*1000;clearInterval(TIMER.h);TIMER.h=setInterval(tTick,250)}tPaint()}
function tSkip(){if(segDone())return;tNext(false)}
function tReset(){clearInterval(TIMER.h);TIMER.run=false;TIMER.seg=0;TIMER.left=SEGS[0][1];tPaint()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tTick()});
function meetGo(k){const o=meetOrder();if(!o||!o.length)return;UI.mi=(k+o.length)%o.length;tReset();render();window.scrollTo(0,0)}
const MEET_Q=['원문에서 요지와 가장 어긋난 단락은 어디였나요? 글쓴이는 그 단락에서 원래 무엇을 말하려 했나요?','내가 ‘가장 먼저 고칠 것’으로 꼽은 문제에 글쓴이도 동의하나요? 다르게 본다면 왜인가요?','단락 순서나 연결을 바꾼다면 어떤 순서가 좋을지 함께 정해 보세요.','근거가 약한 단락에 어떤 자료나 예시를 더하면 좋을지 같이 찾아보세요.'];
function stepMeet(){
 const o=meetOrder();
 const top=head(12,`<p>조별로 모여 <b>화살표 순서대로</b> 한 사람씩 발표합니다. 한 사람에 <b>6분</b>입니다. ① 발표자가 <b>6단락 요약문</b>을 보며 <b>3분</b> 동안 설명 → ② 다른 조원이 7단계에서 남긴 <b>메모를 말로</b> 전하기 <b>1분 30초</b> → ③ <b>지정 동료</b>가 원문을 읽은 사람으로서 <b>토의 1분 30초</b>.</p><p>각자 폰에서 ◀ ▶로 지금 발표자를 맞추고, 타이머는 한 사람(발표자 또는 진행자)이 켜면 됩니다. 구간이 바뀔 때마다 진동과 알림으로 알려 줍니다. 내 차례에 <b>말로 새로 들은 의견</b>은 맨 아래 칸에 바로 적어 두세요. 9단계와 수정개요에서 함께 봅니다.</p>`,true);
 if(!o||o.length<1)return top+`<div class="notice w">조 편성 정보가 없습니다. 교수자의 안내에 따라 조별로 모여 진행하고, 아래 칸에 모임에서 들은 말을 적어 두세요.</div>`+meetNotesCard()+nextBtn(12);
 if(UI.mi===undefined){const me=o.findIndex(g=>g.student===ME.id);UI.mi=0;if(me<0)UI.mi=0}
 const k=Math.min(UI.mi,o.length-1),cur=o[k],pid=cur.student,isMe=pid===ME.id;
 const rv=o.length>1?o[(k-1+o.length)%o.length].student:null;
 const proj=isMe?{data:S}:PEERS.find(p=>p.owner===pid),D=proj?proj.data:null;
 const myMemos=proj&&!isMe?MYC.filter(c=>c.project===proj.id):[];
 const myDR=MYDR.given.find(r=>r.author===pid),iAmRv=!isMe&&(rv===ME.id||!!myDR);
 const rows=o.map((g,j)=>`<button class="mchip ${j===k?'on':''} ${g.student===ME.id?'me':''}" onclick="meetGo(${j})">${j+1}. ${esc(g.name)}${g.student===ME.id?' (나)':''}</button>`).join('<span class="parr">→</span>');
 const summary=D?`<div class="thesis"><small>중심 주장</small>${esc(D.thesis||'(미입력)')}</div>${(D.paras||[]).map((p,i)=>`<div class="mgist"><span class="n">${i+1}</span>${p.gist?esc(p.gist):'<i class="hint">요지 미작성</i>'}</div>`).join('')}`:'<div class="notice w">이 조원은 아직 요약문을 공개하지 않았습니다. 발표를 들으며 진행하세요.</div>';
 return top+`<div class="card meet"><div class="mhead"><b>${GROUP[0].grp}조 발표 순서</b><div class="mchips">${rows}<span class="parr">↩</span></div></div>
  <div class="mtimer"><div class="mtl"><div class="mseg" id="mseg">${segDone()?'✅ 이 발표자 끝 · 다음 발표자로':SEGS[TIMER.seg][0]}</div><div class="mclock"><span id="mtime">${segDone()?'끝':tFmt(TIMER.left)}</span></div>
   <div class="msegs">${SEGS.map(([t,sec],j)=>`<i class="${j<TIMER.seg?'d':j===TIMER.seg?'c':''}"><b>${t.split(' ').slice(1).join(' ')}</b>${tFmt(sec)}</i>`).join('')}</div></div>
   <div class="row" style="gap:6px"><button class="btn p" id="mtbtn" onclick="tToggle()">${TIMER.run?'⏸ 멈춤':'▶ 시작 (6분)'}</button><button class="btn s" onclick="tSkip()">⏭ 다음 구간</button><button class="btn s" onclick="tReset()">↺ 처음부터</button></div>
   <div class="row" style="gap:6px;margin-left:auto"><button class="btn s" onclick="meetGo(${k-1})">◀ 이전 발표자</button><button class="btn s p" onclick="meetGo(${k+1})">다음 발표자 ▶</button></div></div>
  <h3 style="margin:14px 0 4px">지금 발표: ${esc(cur.name)}${isMe?' (나)':''}</h3>
  <p class="hint" style="margin:0 0 10px">${rv?`이 사람의 지정 동료: <b>${esc(nameOf(rv))}</b>${rv===ME.id?' (나)':''}`:''}</p>
  ${isMe?`<div class="notice i"><b>🎤 내 차례예요.</b> 아래 요약문을 보며 3분 동안 설명하세요. ① 중심 주장 → ② 단락 흐름 → ③ 가장 자신 없는 단락 순서로 말하면 좋습니다. 조원의 말을 들으며 새로 알게 된 것은 맨 아래 칸에 적으세요.</div>`
   :iAmRv?`<div class="notice o"><b>🗣 나는 이 사람의 지정 동료예요.</b> 메모 전달이 끝나면 원문을 읽은 사람으로서 1분 30초 동안 토의를 이끄세요.</div>`
   :`<div class="notice i"><b>💬 내가 남긴 메모를 말로 전하세요.</b> ‘무엇이 · 왜 · 어떻게’ 순서로 짧게 말하세요. 조원 모두 합쳐 1분 30초입니다.</div>`}
  <div class="mgrid"><div><h4 class="sub">${isMe?'내':esc(cur.name)+'의'} 6단락 요약문</h4>${summary}</div>
  <div>${isMe?`<h4 class="sub">조원에게 들을 것</h4><p class="hint">조원들은 7단계에서 남긴 메모를 말로 전하고, 지정 동료는 원문에 대해 토의합니다. 내가 받은 서면 메모는 9단계에서 다시 볼 수 있습니다.</p>`
   :`<h4 class="sub">💬 내가 남긴 메모 (${myMemos.length})</h4>${myMemos.length?myMemos.map(c=>`<div class="smemo" style="border-left-color:${tagColor(c.tag)}"><span class="badge" style="background:${tagColor(c.tag)}1f;color:${tagColor(c.tag)}">${esc(c.tag)}</span> ${c.p>=0?`<b>${c.p+1}단락</b> `:''}${esc(c.body)}</div>`).join(''):'<p class="hint">이 조원에게 남긴 메모가 없습니다. 발표를 듣고 떠오른 질문 하나를 말해 주세요.</p>'}
   ${iAmRv?`<h4 class="sub" style="margin-top:12px">🗣 원문 토의</h4>${myDR&&myDR.summary?`<div class="fbbox"><b>내가 꼽은 우선 과제</b><div>${esc(myDR.summary.first||'(미작성)')}</div></div>${['content','structure','expression'].filter(k2=>len(myDR.summary[k2])).map(k2=>`<div class="fbbox"><b>${({content:'내용',structure:'구성',expression:'표현'})[k2]} 수정 방향</b><div>${esc(myDR.summary[k2])}</div></div>`).join('')}`:'<p class="hint">8단계 상세 검토를 아직 작성하지 않았습니다. 원문을 읽은 기억을 바탕으로 토의하세요.</p>'}
    ${draftsOf(pid).length?`<button class="btn s" style="margin-top:8px" onclick="UI.shelfOpen='${pid}';openShelf()">📄 ${esc(cur.name)}의 원문 다시 보기</button>`:''}
    <p class="hint" style="margin-top:8px"><b>토의 질문</b></p><ol class="mq">${MEET_Q.map(x=>`<li>${x}</li>`).join('')}</ol>`:''}`}</div></div></div>
 `+meetNotesCard()+nextBtn(12);
}
function meetNotesCard(){return `<div class="card"><h3>📝 내 차례에 말로 새로 들은 의견</h3>${SAVEHINT('메모가 길어지면')}<p class="hint">서면 메모에 없던 의견을 <b>누가 · 무엇을</b> 말했는지 짧게 적으세요 (10자 이상). 9단계 ‘받은 의견에 답하기’와 10단계 수정개요에서 함께 봅니다.</p>
 <textarea class="t" rows="4" maxlength="1000" placeholder="예: 김하늘 — 4단락이 중심 주장과 거리가 멀다고 함. 결론 앞으로 옮기자는 의견." oninput="S.meetNotes=this.value;save();renderNav()">${esc(S.meetNotes||'')}</textarea></div>`}
/* ===== 조 편성 (화살표 순서 지정 동료) ===== */
let GROUP=null,RTARGET=null;
function rosterCompute(rows,uid){const me=rows.find(r=>r.student===uid);if(!me)return {group:null,target:null};
 const g=rows.filter(r=>r.class_code===me.class_code&&r.grp===me.grp).sort((a,b)=>a.ord-b.ord);
 const c=g.filter(r=>r.student&&!r.absent&&r.student!==uid).sort((a,b)=>((a.ord<=me.ord)-(b.ord<=me.ord))||a.ord-b.ord);
 return {group:g.map(r=>({grp:r.grp,ord:r.ord,name:r.name,student:r.student,absent:r.absent})),target:c.length?c[0].student:null}}
async function loadRoster(){GROUP=null;RTARGET=null;
 if(LIVE){await db.rpc('link_roster');const g=await db.rpc('my_group');if(g.error||!g.data||!g.data.length)return;GROUP=g.data;const t=await db.rpc('my_review_target');RTARGET=t.error?null:t.data;return}
 const rows=await q(db.from('roster').select('*'));if(!rows.length)return;
 if(!rows.some(r=>r.student===ME.id)){const r=rows.find(r=>r.class_code===ME.class_code&&!r.student&&r.name.replace(/\s/g,'')===ME.name.replace(/\s/g,''));if(r){r.student=ME.id;await db.from('roster').update({student:ME.id}).eq('class_code',r.class_code).eq('grp',r.grp).eq('ord',r.ord)}}
 const x=rosterCompute(rows,ME.id);GROUP=x.group;RTARGET=x.target}
const targetId=()=>(ASSIGN&&ASSIGN.author)||RTARGET;
/* 학생 쪽: 배정·추천 불러오기 */
let ASSIGN=null,ENDORSE=new Set();
async function loadAssign(){const r=await db.from('peer_assign').select('*').eq('reviewer',ME.id).maybeSingle();ASSIGN=r.error?null:r.data}
async function loadEndorse(){const r=await db.from('endorsements').select('*');ENDORSE=new Set((r.error?[]:(r.data||[])).map(e=>e.kind+':'+e.target))}
const endBadge=(k,t)=>ENDORSE.has(k+':'+t)?'<span class="endorse" title="교수자가 좋은 피드백으로 추천했습니다">👍 교수자 추천</span>':'';
const PRESETS=[['요약하기',[1,2]],['AI 피드백',[5,6]],['동료 피드백',[7,8]],['조 모임',[12]],['집에서: 받은 의견 답하기·평가',[9]],['자가 점검(역개요)',[3,4]],['수정개요',[10]],['성찰·제출',[11]]];
function planPage(){
 const all=CLASSES.filter(c=>c.code);if(!UI.pclass||!all.some(c=>c.code===UI.pclass))UI.pclass=(all[0]||{}).code;const cs=all.filter(c=>c.code===UI.pclass);
 return heroT('오늘 활동 · 조 편성','분반을 골라 오늘 수업에서 할 단계를 순서대로 정하고, 조 편성과 8단계 지정 동료를 확인합니다.')+
 (TD.planMissing?'<div class="notice w">이 기능을 쓰려면 Supabase에서 추가 SQL을 실행해야 합니다.</div>':'')+
 `<div class="tabs" style="margin-bottom:14px">${all.map(c=>`<button class="${c.code===UI.pclass?'on':''}" onclick="UI.pclass='${esc(c.code)}';render()">${esc(c.name)}</button>`).join('')}</div>`+
 cs.map(c=>{const ed=UI.planEdit&&UI.planEdit[c.code],cur=PLANS[c.code]||{steps:[],note:''},st=ed?ed.steps:cur.steps,note=ed?ed.note:cur.note;
  return `<div class="card"><h3>${esc(c.name)} <span class="hint">${esc(c.code)}</span></h3>
  <p class="hint">학생 화면 맨 위에 ‘오늘 할 일’로 보이고, 로그인하면 그중 아직 안 한 첫 단계로 바로 이동합니다. 다른 단계는 흐리게 표시됩니다(들어갈 수는 있음).</p>
  <div class="pchips" style="margin:8px 0 12px">${st.length?st.map((i,k)=>`${k?'<span class="parr">→</span>':''}<span class="pchip cur"><i>${sym(i)}</i>${JLAB[i]} <button class="xbtn" onclick="planDel('${c.code}',${k})" title="빼기">✕</button></span>`).join(''):'<span class="hint">지정 안 함 (학생은 모든 단계를 순서대로 봄)</span>'}</div>
  <div class="row" style="gap:6px;flex-wrap:wrap">${PRESETS.map(([t,ids],k)=>`<button class="btn s" onclick="planAdd('${c.code}',${k})">＋ ${t} (${ids.join('·')})</button>`).join('')}</div>
  <label class="f">한 줄 안내 (선택)</label><input class="t" maxlength="80" value="${esc(note)}" placeholder="예: 10분 안에 1·2단계, AI 피드백 마친 사람부터 동료 피드백" oninput="planNote('${c.code}',this.value)">
  <div class="row" style="margin-top:10px"><button class="btn p" onclick="planSave('${c.code}')">저장</button><button class="btn" onclick="planClear('${c.code}')">비우기</button>${ed?'<span class="hint">저장하지 않은 변경이 있습니다.</span>':''}</div></div>
  ${(TD.roster||[]).some(r=>r.class_code===c.code)?rosterCard(c):assignCard(c)}`}).join('');
}
function planE(code){UI.planEdit=UI.planEdit||{};if(!UI.planEdit[code]){const c=PLANS[code]||{steps:[],note:''};UI.planEdit[code]={steps:[...c.steps],note:c.note}}return UI.planEdit[code]}
function planAdd(code,k){const e=planE(code);PRESETS[k][1].forEach(i=>{if(!e.steps.includes(i))e.steps.push(i)});render()}
function planDel(code,k){planE(code).steps.splice(k,1);render()}
function planNote(code,v){planE(code).note=v}
function planClear(code){const e=planE(code);e.steps=[];e.note='';render()}
async function planSave(code){const e=planE(code);
 const r=await db.from('class_plan').upsert({code,steps:e.steps,note:e.note,updated_at:new Date().toISOString()},{onConflict:'code'});
 if(r.error)return toast('저장 실패: '+r.error.message);
 PLANS[code]={steps:[...e.steps],note:e.note};delete UI.planEdit[code];toast('오늘 활동을 저장했습니다.');render()}
async function tgo(p){UI.tpage=p;VIEW=null;CUR=null;UI.pending=null;await loadTeacher();render();window.scrollTo(0,0)}
function studentRows(){
 const studs=Object.values(PEOPLE).filter(p=>p.role==='student'&&(!UI.tclass||p.class_code===UI.tclass));
 return studs.map(st=>{
  const pr=TD.projects.find(p=>p.owner===st.id),D=pr?Object.assign(blankData(),pr.data):null;
  const X=pr?{comments:TD.comments.filter(c=>c.project===pr.id),feedback:TD.feedback.filter(f=>f.project===pr.id)}:{comments:[],feedback:[]};
  const rev=TD.feedback.filter(f=>f.reviewer===st.id&&(!pr||f.project!==pr.id)).length+TD.comments.filter(c=>c.author===st.id&&(!pr||c.project!==pr.id)).length;
  const DRx={given:(TD.dr||[]).filter(r=>r.reviewer===st.id),received:(TD.dr||[]).filter(r=>r.author===st.id)};
  const f=D?doneFlags(D,X,rev,DRx):Array(13).fill(false);const nx=ORDER.slice(1).find(i=>!f[i])??-1;
  const pts=D?D.ai.filter(e=>!e.refusal).flatMap(e=>e.points):[],need=X.comments.filter(c=>c.tag!=='잘된 점');
  const pl=PLANS[st.class_code]||{steps:[]},gp=D?D.paras.filter(p=>gistState(p).ok).length:0,gn=D?D.paras.length:0;
  const drStarted=(TD.dr||[]).some(r=>r.reviewer===st.id),asg=(TD.assign||[]).find(a=>a.reviewer===st.id);
  const flags=[];if(!D||!gn)flags.push('nobody');else if(gp<gn)flags.push('gist');
  if(D&&gn&&!(pr&&pr.shared))flags.push('share');const rt=TD.roster&&TD.roster.some(x=>x.student===st.id)?rosterCompute(TD.roster,st.id).target:null;if(!drStarted&&!asg&&!rt)flags.push('noreview');
  if(!(TD.info[st.id]))flags.push('info');if((TD.info[st.id]||{}).note_to_teacher)flags.push('note');
  if((TD.roster||[]).some(x=>x.class_code===st.class_code)&&!(TD.roster||[]).some(x=>x.student===st.id))flags.push('roster');
  if(pl.steps.includes(12)&&D&&!f[12])flags.push('meet');
  if((pl.steps.includes(9)||pl.steps.includes(12))&&pr&&!TD.rtMissing){const isStu=id=>PEOPLE[id]&&PEOPLE[id].role==='student'&&id!==st.id;
   const T=new Set([...X.comments.filter(c=>!c.auto&&isStu(c.author)).map(c=>'memo:'+c.author),...X.feedback.filter(x=>isStu(x.reviewer)).map(x=>'feedback:'+x.id),...DRx.received.filter(r=>r.summary&&r.summary.submitted&&isStu(r.reviewer)).map(r=>'draft:'+r.id)]);
   const done=new Set(TD.rt.filter(r=>r.rater===st.id).map(r=>r.kind+':'+r.target));if(T.size&&[...T].some(t=>!done.has(t)))flags.push('rate')}
  return {st,pr,D,f,flags,plan:pl.steps.length?`${pl.steps.filter(i=>f[i]).length}/${pl.steps.length}`:'',pct:pctOf(f),cur:nx<0?'완료':(nx===12?'조 모임':nx+'. '+STEPS[nx].t),gist:D?`${D.paras.filter(p=>gistState(p).ok).length}/${D.paras.length}`:'-',ai:`${pts.filter(p=>p.verdict).length}/${pts.length}`,
   resp:`${need.filter(c=>respOK(c.resp)).length+X.feedback.filter(x=>respOK(x.resp)).length}/${need.length+X.feedback.length}`,rev,drg:DRx.given.filter(r=>r.summary&&r.summary.submitted).length,drr:DRx.received.filter(r=>r.summary&&r.summary.submitted).length,status:pr?pr.status:'시작 전',shared:pr&&pr.shared,upd:pr?fmt(pr.updated_at):'',
   dept:(TD.info[st.id]||{}).dept||'',sno:(TD.info[st.id]||{}).student_no||'',...helpStat(st.id)};
 });
}
function helpStat(id){const got=TD.rt.filter(x=>x.reviewer===id),gave=TD.rt.filter(x=>x.rater===id),gv=givenBy(id);
 return {hN:got.length,hAvg:got.length?(got.reduce((a,x)=>a+x.score,0)/got.length).toFixed(1):'',hGave:gave.length,hGiven:gv.length,hApp:gv.filter(x=>appliedOf(x.kind,x.id,x.author)).length,hEnd:gv.filter(x=>isEndorsed(x.kind,x.id)).length}}
function teacherRates(uid){
 if(TD.rtMissing)return '<div class="notice w">도움 정도 평가 기능을 쓰려면 Supabase에서 추가 SQL을 실행해야 합니다.</div>';
 const got=TD.rt.filter(x=>x.reviewer===uid),gave=TD.rt.filter(x=>x.rater===uid),h=helpStat(uid);
 const tb=(rows,who)=>rows.length?`<div style="overflow:auto"><table class="tb"><tr><th>${who}</th><th>종류</th><th>점수</th><th>이유</th><th>시각</th></tr>${rows.map(x=>`<tr><td>${esc(nameOf(who==='평가한 학생'?x.rater:x.reviewer))}</td><td>${RKIND[x.kind]||x.kind}</td><td><b>${x.score}</b> · ${(HELP.find(h=>h[0]===x.score)||[,''])[1]}</td><td>${esc(x.note||'')}</td><td class="hint">${fmt(x.updated_at)}</td></tr>`).join('')}</table></div>`:'<p class="hint">없음</p>';
 return `<div class="notice i">🔒 이 화면은 교수자만 봅니다. 학생에게는 자기가 받은 평가가 보이지 않습니다.</div>
 <div class="stats"><div class="stat"><b>${h.hAvg||'-'}</b>이 학생 피드백의 평균 도움도 (${h.hN}건)</div><div class="stat"><b>${h.hGave}</b>이 학생이 한 평가</div></div>
 <div class="card"><h3>이 학생이 준 피드백 · 반영 여부 · 추천</h3><p class="hint">글쓴이가 10단계 수정개요에 반영했으면 ‘반영됨’이 붙습니다. 좋은 피드백은 👍 추천하면 학생 화면(준 사람·받은 사람)에 ‘교수자 추천’ 배지가 보입니다. 다음 수업에서 모범 사례로 보여 주기 좋습니다.</p>
  ${(()=>{const gv=givenBy(uid);if(!gv.length)return '<p class="hint">아직 준 피드백이 없습니다.</p>';
   return gv.map(x=>{const rt=TD.rt.find(r=>r.kind===x.kind&&(x.kind==='memo'?r.target===uid&&r.rater===x.author:r.target===String(x.id))),ap=appliedOf(x.kind,x.id,x.author),en=isEndorsed(x.kind,x.id);
    return `<div class="givenrow"><div><span class="badge">${RKIND[x.kind]}</span> <b>→ ${esc(nameOf(x.author))}</b> ${rt?`<span class="pill">도움 ${rt.score}점</span>`:''} ${ap?'<span class="pill ok">✓ 반영됨</span>':''}<div class="ref">${esc(x.text).replace(/\n/g,'<br>')}</div>${x.kind==='draft'?(()=>{const r=TD.dr.find(d=>d.id===x.id);return r?`<details class="drmore"><summary>검토 전문 보기</summary>${drFullHTML(r)}</details>`:''})():''}</div>
    ${TD.endorse===null?'':`<button class="btn s ${en?'p':''}" onclick="endorseToggle('${x.kind}','${x.id}','${uid}')">${en?'👍 추천함':'👍 추천'}</button>`}</div>`}).join('')})()}</div>
 <div class="card"><h3>이 학생의 피드백이 받은 평가</h3>${tb(got,'평가한 학생')}</div>
 <div class="card"><h3>이 학생이 동료 피드백에 준 평가</h3>${tb(gave,'평가받은 동료')}</div>`;
}
const NEED=[['note','💬 교수자에게 한 마디 남김'],['gist','✏️ 요지 미완성'],['share','🔒 요약문 미공개 (동료가 메모 못 함)'],['noreview','👥 8단계 검토 대상 없음 (배정·선택 안 함)'],['nobody','📄 본문 미입력'],['info','🪪 학과·학번 미입력'],['roster','🧩 조 명단에 연결 안 됨 (오늘 활동 메뉴에서 연결)'],['meet','🗣 조 모임 메모 미작성'],['rate','⭐ 동료 피드백 도움 평가 미완료 (집에서)']];
function notesCard(rows){const L=rows.filter(r=>(TD.info[r.st.id]||{}).note_to_teacher).sort((a,b)=>String(TD.info[b.st.id].note_at||'').localeCompare(String(TD.info[a.st.id].note_at||'')));if(!L.length)return '';
 return `<div class="card tnotes"><h3>💬 학생이 교수자에게 남긴 말 · ${L.length}명</h3><p class="hint">성찰 단계 마지막 칸입니다. 학생만 쓰고 교수자만 봅니다. 학생이 취소하면 사라집니다.</p>${L.map(r=>{const i=TD.info[r.st.id];return `<div class="tnote"><div class="row" style="justify-content:space-between"><b>${r.pr?`<a href="#" onclick="openStudent('${r.pr.id}');return false">${esc(r.st.name)}</a>`:esc(r.st.name)}</b><span class="hint">${esc(fmt(i.note_at))}</span></div><div>${esc(i.note_to_teacher).replace(/\n/g,'<br>')}</div></div>`}).join('')}</div>`}
function needPanel(rows){
 const groups=NEED.map(([k,t])=>[t,rows.filter(r=>r.flags.includes(k))]).filter(([,L])=>L.length);
 if(!rows.length)return '';
 if(!groups.length)return '<div class="notice o">🎉 지금 도움이 필요한 학생이 없습니다.</div>';
 return `<div class="card needp"><h3>🚩 도움이 필요한 학생</h3><p class="hint">수업 중 이 칸만 보고 돌아다니며 도와주세요. 이름을 누르면 그 학생의 기록이 열립니다. ‘↻ 새로고침’으로 최신 상태를 불러옵니다.</p>
 ${groups.map(([t,L])=>`<div class="needg"><b>${t} · ${L.length}명</b><div>${L.map(r=>r.pr?`<button class="nchip" onclick="openStudent('${r.pr.id}')">${esc(r.st.name)}</button>`:`<span class="nchip">${esc(r.st.name)}</span>`).join('')}</div></div>`).join('')}</div>`;
}
async function resetPw(uid){
 const tmp='lw'+String(Math.floor(100000+Math.random()*900000));
 if(!confirm(`${nameOf(uid)} 학생의 비밀번호를 임시 비밀번호 ${tmp} 로 바꿀까요?\n바꾼 뒤 학생에게 알려 주고, 로그인 후 ‘내 정보’에서 새 비밀번호로 바꾸게 하세요.`))return;
 if(!LIVE)return toast('체험 모드에서는 바꾸지 않습니다. 실제로는 임시 비밀번호 '+tmp+' 로 바뀝니다.');
 const {error}=await db.rpc('teacher_reset_password',{p_uid:uid,p_pw:tmp});
 if(error)return toast(/function|schema/i.test(error.message)?'이 기능을 쓰려면 Supabase에서 추가 SQL을 실행해야 합니다.':'초기화 실패: '+error.message);
 $('#main').insertAdjacentHTML('afterbegin',`<div class="notice o" style="font-size:16px">🔑 ${esc(nameOf(uid))} 학생의 임시 비밀번호: <b style="font-size:20px;letter-spacing:1px">${tmp}</b><br><span class="hint">학생에게 알려 주세요. 이 화면을 벗어나면 다시 볼 수 없습니다.</span></div>`);window.scrollTo(0,0)}
function teacherDash(){
 if(VIEW)return teacherStudent();
 const rows=studentRows(),tc={};
 TD.comments.filter(c=>rows.some(r=>r.pr&&r.pr.id===c.project)).forEach(c=>{tc[c.tag]=(tc[c.tag]||0)+1});const mx=Math.max(1,...Object.values(tc));
 return heroT('학생 현황','학생별 진행률과 학습 기록을 확인하고, 글에 메모와 피드백을 남깁니다.')+`
 ${!LIVE?'<div class="notice a">체험 모드입니다. 오른쪽 위에서 학생 계정으로 바꾸면 학생 화면을, 다시 선민서(교수자)로 돌아오면 그 결과를 이곳에서 볼 수 있습니다.</div>':''}
 <div class="row" style="margin-bottom:12px"><select class="t" style="width:auto" onchange="UI.tclass=this.value;render()"><option value="">전체 분반</option>${CLASSES.map(c=>`<option value="${esc(c.code)}" ${UI.tclass===c.code?'selected':''}>${esc(c.name)}</option>`).join('')}</select><button class="btn s" onclick="tgo('dash')">↻ 새로고침</button><button class="btn s" onclick="dlCSV()">⬇ 현황표 (.csv)</button></div>
 ${notesCard(rows)}${needPanel(rows)}
 <div class="row" style="justify-content:space-between;margin:4px 0 8px"><b>전체 학생 (${rows.length}명)</b><button class="btn s" onclick="UI.allCols=!UI.allCols;render()">${UI.allCols?'핵심 칸만 보기':'모든 칸 보기'}</button></div>
 <div class="card ${UI.allCols?'':'slim'}"><div style="overflow:auto"><table class="tb"><tr><th>학생</th><th>분반</th><th>진행률</th><th>오늘 할 일</th><th>다음 할 단계</th><th>요지 완성</th><th>AI 지적 판단</th><th>받은 의견 답변</th><th>동료 검토</th><th>초고 검토<br>(함/받음)</th><th>피드백 도움도 🔒<br>(평균·건수)</th><th>공개</th><th>상태</th><th>최근 저장</th><th></th></tr>
 ${rows.length?rows.map(r=>`<tr><td><b>${esc(r.st.name)}</b>${(()=>{const x=(TD.roster||[]).find(y=>y.student===r.st.id);return x?` <span class="pill">${x.grp}조</span>`:''})()}${r.dept||r.sno?`<div class="hint" style="font-size:12px;white-space:nowrap">${esc(r.dept)} · ${esc(r.sno)}</div>`:'<div class="hint" style="font-size:12px">학과·학번 미입력</div>'}</td><td>${esc((CLASSES.find(c=>c.code===r.st.class_code)||{}).name||r.st.class_code||'')}</td><td><div class="progress" style="margin:4px 0;width:80px"><i style="width:${r.pct}%"></i></div>${r.pct}%</td><td>${r.plan||'<span class="hint">—</span>'}</td><td>${esc(r.cur)}</td><td>${r.gist}</td><td>${r.ai}</td><td>${r.resp}</td><td>${r.rev}건</td><td>${r.drg} / ${r.drr}</td><td>${r.hN?`<b>${r.hAvg}</b> · ${r.hN}건`:'—'}${r.hGiven?`<div class="hint" style="font-size:12px;white-space:nowrap">반영 ${r.hApp}/${r.hGiven}${r.hEnd?' · 👍'+r.hEnd:''}</div>`:''}</td><td>${r.shared?'공개':'—'}</td><td>${esc(r.status)}</td><td class="hint">${esc(r.upd)}</td><td>${r.pr?`<button class="btn s p" onclick="openStudent('${r.pr.id}')">열기</button>`:''}</td></tr>`).join(''):'<tr><td colspan="15" class="hint">아직 가입한 학생이 없습니다. ‘분반·참여 코드’에서 코드를 확인해 학생들에게 알려 주세요.</td></tr>'}</table></div></div>
 <div class="card"><h3>메모 유형 분포</h3><div class="bars">${Object.entries(tc).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div><span>${esc(k)}</span><i style="width:${v/mx*100}%;background:${TAGS[k]||'#999'}"></i><span>${v}</span></div>`).join('')||'<p class="hint">메모 없음</p>'}</div><p class="hint">학생들의 글에서 자주 지적된 논리 문제를 다음 수업 주제로 고를 때 참고하세요.</p></div>`;
}
async function openStudent(pid){VIEW=await loadCtx(pid);UI.tabT='rec';UI.pending=null;render();window.scrollTo(0,0)}
function teacherStudent(){
 const t=UI.tabT,D=Object.assign(blankData(),VIEW.project.data);
 return `<button class="back" onclick="VIEW=null;CUR=null;tgo('dash')">← 학생 현황</button>
 ${heroT(esc(nameOf(VIEW.project.owner))+' 학생의 기록',(()=>{const i=TD.info[VIEW.project.owner];return (i?esc(i.dept)+' · '+esc(i.student_no)+' · ':'')})()+esc(D.title||'제목 없음')+' · '+esc(VIEW.project.status))}
${(()=>{const i=TD.info[VIEW.project.owner];return i&&i.note_to_teacher?`<div class="notice a">💬 <b>교수자에게 한 마디</b> <span class="hint">${esc(fmt(i.note_at))}</span><br>${esc(i.note_to_teacher).replace(/\n/g,'<br>')}</div>`:''})()}
 <div class="tabs"><button class="${t==='rec'?'on':''}" onclick="UI.tabT='rec';render()">📚 학습 기록</button><button class="${t==='doc'?'on':''}" onclick="UI.tabT='doc';render()">📝 글에 메모하기</button><button class="${t==='fb'?'on':''}" onclick="UI.tabT='fb';render()">🧾 종합 피드백</button><button class="${t==='dr'?'on':''}" onclick="UI.tabT='dr';render()">📋 초고 동료 검토</button><button class="${t==='rt'?'on':''}" onclick="UI.tabT='rt';render()">🔒 피드백 평가·추천</button></div><div class="row" style="justify-content:flex-end;margin:-6px 0 10px"><button class="btn s" onclick="resetPw('${VIEW.project.owner}')">🔑 이 학생 비밀번호 초기화</button></div>
 ${t==='rec'?`<div class="row" style="margin-bottom:10px"><button class="btn s" onclick="viewPortfolio(VIEW)">📄 보기·PDF</button><button class="btn s" onclick="dlPortfolio(VIEW)">⬇ 이 학생 기록 Word(.docx)</button></div><div class="preview">${portfolioBody(D,VIEW,(TD.dr||[]).filter(r=>r.author===VIEW.project.owner))}</div>`:t==='doc'?docView(VIEW,'teacher'):t==='dr'?teacherDR(VIEW.project.owner):t==='rt'?teacherRates(VIEW.project.owner):fbForm(VIEW)}`;
}
function classesPage(){
 return heroT('분반·참여 코드','학생이 가입할 때 입력할 분반 참여 코드를 관리합니다.')+`
 <div class="card"><p class="hint">학생은 가입할 때 아래 <b>참여 코드</b>를 입력합니다. 코드는 분반마다 다르게 두고, 수업 시간에만 알려 주세요.</p>
 <table class="tb"><tr><th>참여 코드</th><th>분반 이름</th><th>학생 수</th></tr>${CLASSES.map(c=>`<tr><td><b>${esc(c.code)}</b></td><td>${esc(c.name)}</td><td>${Object.values(PEOPLE).filter(p=>p.class_code===c.code&&p.role==='student').length}</td></tr>`).join('')}</table></div>
 <div class="card"><h3>새 분반 만들기</h3><div class="row"><input class="t" id="nc_code" placeholder="참여 코드 (예: WRITING-C)" style="flex:1;min-width:160px"><input class="t" id="nc_name" placeholder="분반 이름 (예: 글쓰기 C분반)" style="flex:1;min-width:160px"><button class="btn p" onclick="addClass()">추가</button></div></div>`;
}
async function addClass(){const code=$('#nc_code').value.trim(),name=$('#nc_name').value.trim();if(code.length<4||!name)return toast('코드(4자 이상)와 이름을 입력하세요.');await q(db.from('classes').insert({code,name}));toast('분반을 만들었습니다.');tgo('classes')}
function dlCSV(){const rows=studentRows();const e=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
 const csv=['학생,학과,학번,분반,진행률,다음 단계,요지 완성,AI 판단,의견 답변,동료 검토,초고 검토 함,초고 검토 받음,피드백 도움도 평균,받은 도움 평가 수,한 도움 평가 수,공개,상태,최근 저장',...rows.map(r=>[r.st.name,r.dept,r.sno,r.st.class_code,r.pct+'%',r.cur,r.gist,r.ai,r.resp,r.rev,r.drg,r.drr,r.hAvg,r.hN,r.hGave,r.shared?'공개':'',r.status,r.upd].map(e).join(','))].join('\n');
 dl('학생현황.csv','﻿'+csv,'text/csv;charset=utf-8')}

/* ================= 내보내기 ================= */
const DOCCSS='<style>body{font-family:"맑은 고딕",sans-serif;font-size:11pt;line-height:1.7}h1{font-size:16pt}h2{font-size:13pt;border-bottom:1px solid #999;margin-top:22pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5pt;vertical-align:top;font-size:10pt}th{background:#eee}.c{color:#555;font-size:10pt}mark{background:#fde68a}</style>';
function wrapDoc(b){return `<html><head><meta charset="utf-8">${DOCCSS}</head><body>${b}<p class="c">© 선민서 · 고려대학교 학부대학 글쓰기 수업용 개인 제작 자료</p></body></html>`}
function revTable(D){return `<table><tr><th>순서</th><th>원래 단락</th><th>작업</th><th>역할</th><th>수정 후 요지</th><th>이유</th></tr>${(D.rev||[]).map((r,i)=>`<tr><td>${i+1}</td><td>${r.from===null?'새 단락':r.from+1}</td><td>${esc(r.op)}</td><td>${esc(r.role)}</td><td>${esc(r.gist)}</td><td>${esc(r.why)}</td></tr>`).join('')}</table><p><b>연결 보완:</b> ${esc(D.revLogic)}</p><p><b>수정 판단의 이유:</b> ${esc(D.revReason)}</p>`}
function portfolioBody(D,X,DRR){
 DRR=(DRR||[]).filter(r=>r.summary&&r.summary.submitted);
 const owner=X.project.owner;
 const body=D.paras.map((p,i)=>{let t=esc(p.text);X.comments.filter(c=>c.p===i).forEach((c,k)=>{t=t.replace(esc(c.quote),`<mark>${esc(c.quote)}</mark><sup>[${i+1}-${k+1}]</sup>`)});return `<p><b>${i+1}</b> ${t}</p>`}).join('');
 const an=D.paras.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.role)}<br><span class="c">${esc(p.rel)}</span></td><td>${esc(p.gist)}</td>${AN.map(([k])=>`<td>${esc(p.an&&p.an[k])}</td>`).join('')}</tr>`).join('');
 const cm=X.comments.map(c=>{const k=X.comments.filter(x=>x.p===c.p).indexOf(c)+1,rl=roleOf(c,owner);return `<tr><td>${isSum(c)?(c.p<0?'요약 전체':`${c.p+1}단락 요지`):`[${c.p+1}-${k}]`}</td><td>${esc(c.tag)}</td><td>${c.auto?'표현 점검':esc(nameOf(c.author))} (${RLABEL[rl]})</td><td>${isSum(c)?'':`“${esc(c.quote)}”<br>`}${esc(c.body)}${X.replies.filter(r=>r.comment===c.id).map(r=>`<br>↳ ${esc(nameOf(r.author))}: ${esc(r.body)}`).join('')}</td><td>${c.resp&&c.resp.verdict?`[${esc(c.resp.verdict)}] ${esc(c.resp.plan)}`:''}</td></tr>`}).join('');
 const fb=X.feedback.map(f=>`<p><b>${esc(nameOf(f.reviewer))}</b><br>${FBQ.map(([k,qq])=>`${qq}<br>→ ${esc(f[k])}`).join('<br>')}<br><b>답변:</b> ${f.resp&&f.resp.verdict?`[${esc(f.resp.verdict)}] ${esc(f.resp.plan)}`:'(미작성)'}</p>`).join('');
 const R=readerNames(X),rd=(id,i)=>{const r=X.reader.find(x=>x.reviewer===id&&x.p===i);return r?r.text:''};
 const ai=D.ai.map((e,k)=>`<p><b>Q${k+1} [${esc(e.type)}]</b> ${esc(e.q)}</p>`+e.points.map(pt=>`<p class="c">${e.ext?'AI 지적(내 요약)':'질문'}: ${esc(pt.text)}<br><b>판단: ${esc(pt.verdict||'-')}</b> — ${esc(pt.reason)}${pt.plan?`<br>반영: ${esc(pt.plan)}`:''}</p>`).join('')).join('');
 return `<h1>${esc(D.title)}</h1><p>작성자: ${esc(D.author)} · 상태: ${esc(D.status)}<br>중심 주장: ${esc(D.thesis)}</p>
 <h2>1. 본문 (메모 위치 표시)</h2>${body}
 <h2>2. 단락 요지와 논증 요소</h2><table><tr><th>단락</th><th>역할·관계</th><th>주장(요지)</th>${AN.map(a=>`<th>${a[1]}</th>`).join('')}</tr>${an}</table>
 <h2>3. 역개요 진단</h2>${OUTQ.map((qq,i)=>`<p class="c">${qq}</p><p>${esc(D.outline[i])}</p>`).join('')}<p><b>자가 점검</b></p><table><tr><th>점검 질문</th><th>답</th><th>문제와 고칠 방향</th></tr>${selfQs().map(([id,qq])=>{const x=(D.selfchk||{})[id]||{};return `<tr><td>${qq}</td><td>${({yes:'그렇다',part:'부분적으로',no:'아니다'})[x.r]||''}</td><td>${esc(x.n||'')}</td></tr>`}).join('')}</table>
${len(D.roAI)?`<p><b>AI 역개요 점검에서 확인한 것:</b> ${esc(D.roAI)}</p>`:''}
 <h2>4. AI 조언과 나의 판단</h2>${ai||'<p class="c">없음</p>'}<p><b>원문 대조 추가 발견:</b> ${esc(D.aiExtra)}</p>
 <h2>5. 메모와 답변</h2><table><tr><th>번호</th><th>유형</th><th>작성</th><th>내용</th><th>작성자 답변</th></tr>${cm}</table>
 <h2>6. 종합 피드백과 답변</h2>${fb||'<p class="c">없음</p>'}
 ${R.length?`<h2>7. 독자 요지 비교</h2><table><tr><th>단락</th><th>작성자 요지</th>${R.map(r=>`<th>${esc(nameOf(r))}</th>`).join('')}</tr>${D.paras.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.gist)}</td>${R.map(r=>`<td>${esc(rd(r,i))}</td>`).join('')}</tr>`).join('')}</table>`:''}
 <h2>8. 지정 동료의 초고 상세 검토</h2>${DRR.length?DRR.map(drDoc).join(''):'<p class="c">없음</p>'}
 ${len(D.meetNotes)?`<h2>조 모임에서 들은 말</h2><p>${esc(D.meetNotes).replace(/\n/g,'<br>')}</p>`:''}
 <h2>9. 수정개요</h2>${revTable(D)}${len(D.revAI)?`<p><b>AI 수정개요 점검을 보고 고친 것:</b> ${esc(D.revAI)}</p>`:''}
 <h2>10. 학습 성찰</h2>${REFQ.map((qq,i)=>`<p class="c">${i+1}. ${qq}</p><p>${esc(D.reflect[i])}</p>`).join('')}`;
}
const FOOT='Copyright © 2026 선민서. · 고려대학교 학부대학 글쓰기 수업용 개인 제작 자료';
function pfData(X){X=X&&X.project?X:MY;const D=X===MY?S:Object.assign(blankData(),X.project.data);const DRR=X===MY?MYDR.received:(TD&&TD.dr||[]).filter(r=>r.author===X.project.owner);return {D,html:portfolioBody(D,X,DRR)}}
function saveDocx(name,html){try{dl(name+'.docx',DOCX.build(html,FOOT),'application/vnd.openxmlformats-officedocument.wordprocessingml.document');toast('Word 파일을 내려받았습니다.')}catch(e){toast('파일을 만들지 못했습니다: '+e.message)}}
function viewPage(title,html){
 const w=window.open('','_blank');if(!w)return toast('새 창이 막혔습니다. 브라우저의 팝업 차단을 풀어 주세요.');
 w.document.write(`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
 <style>body{font-family:"Pretendard Variable","Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#15294a;max-width:860px;margin:0 auto;padding:16px 18px 60px;line-height:1.7;word-break:keep-all}
 h1{color:#1f4e9c;font-size:22px}h2{color:#1f4e9c;font-size:17px;border-bottom:2px solid #1f4e9c;padding-bottom:4px;margin-top:28px}
 table{border-collapse:collapse;width:100%;font-size:13.5px;margin:8px 0}td,th{border:1px solid #c3cfdf;padding:6px;vertical-align:top}th{background:#e9f0f7}
 .c{color:#5b6a80;font-size:13.5px}mark{background:#fde68a}.bar{position:sticky;top:0;background:#1f4e9c;color:#fff;margin:-16px -18px 16px;padding:10px 18px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
 .bar button{border:0;border-radius:8px;padding:7px 14px;font-weight:700;background:#fff;color:#1f4e9c;font-size:14px}.bar span{font-size:12.5px;opacity:.9}
 @media print{.bar{display:none}body{padding:0}}</style></head><body>
 <div class="bar"><button onclick="window.print()">🖨 인쇄 · PDF로 저장</button><span>인쇄 화면에서 ‘PDF로 저장’을 고르면 PDF 파일이 됩니다.</span></div>${html}<p class="c">${FOOT}</p></body></html>`);
 w.document.close();
}
function viewPortfolio(X){const {D,html}=pfData(X);viewPage('학습 기록 · '+(D.author||''),html)}
function dlPortfolio(X){const {D,html}=pfData(X);saveDocx(`학습기록_${D.author||'작성자'}`,html)}
function revHTML(){return `<h1>수정개요</h1><p>제목: ${esc(S.title)}<br>작성자: ${esc(S.author)}<br>중심 주장: ${esc(S.thesis)}</p>${revTable(S)}`}
function dlRev(){saveDocx(`수정개요_${S.author||'작성자'}`,revHTML())}
function dlTxt(){dl(`${S.title||'본문'}.txt`,S.title+'\n'+S.author+'\n\n'+S.paras.map(p=>p.text).join('\n\n'),'text/plain;charset=utf-8')}

/* ================= 렌더 ================= */
const VIEWS=[step0,step1,step2,step3,step4,step5,step6,step7,stepDraft,stepRecv,stepRev,stepRef,stepMeet];
function render(){
 if(!ME)return;
 const hd=document.querySelector('header');if(hd)document.documentElement.style.setProperty('--hh',hd.offsetHeight+'px');
 renderWho();renderNav();
 const KEEP=keepInputs();
 if(ME.role==='teacher'){$('#main').innerHTML=(UI.tpage==='classes'?classesPage():UI.tpage==='plan'?planPage():UI.tpage==='drafts'?draftsPage():UI.tpage==='timer'?timerPage():teacherDash())+toolsHTML();restoreInputs(KEEP);return}
 if(!S)return;
 if(LIVE&&!INFO&&!INFO_MISSING)return showInfo(false);
 $('#main').innerHTML=planBar()+(UI.shelf?shelfPage():VIEWS[S.step]())+toolsHTML();restoreInputs(KEEP);afterDraftRender();
 try{if(!UI.shelf&&typeof SCENE!=="undefined")SCENE.place(S.step)}catch(e){}
}
document.addEventListener('mousedown',e=>{if(e.target.id!=='selbtn'&&!e.target.closest('.doc'))$('#selbtn').style.display='none'});
$('#logo').innerHTML=ART.logo();
boot();
