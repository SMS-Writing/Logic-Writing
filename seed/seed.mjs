// 평가 예시: 예시 계정 2개(최유나·한도윤)로 요약문 메모·종합 피드백·초고 상세 검토 → 답변 → 도움 정도 평가까지 입력 (한 번만 실행)
import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
const cfg = readFileSync('config.js', 'utf8');
const URL = cfg.match(/supabaseUrl:\s*"([^"]+)"/)[1], KEY = cfg.match(/supabaseAnonKey:\s*"([^"]+)"/)[1];
const CODE = readFileSync('seed/RUN', 'utf8').split('\n')[0].trim();
const src = readFileSync('samples.js', 'utf8').split('function seedDemo')[0];
const sampleProject = new Function(src + ';return sampleProject;')();
const tag = randomBytes(3).toString('hex'), pw = () => randomBytes(9).toString('base64url');
async function call(path, { method = 'POST', token, body, prefer } = {}) {
  const r = await fetch(URL + path, { method, headers: { apikey: KEY, 'Content-Type': 'application/json',
    ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : null;
}
async function signup(local, name, dept, sno) {
  const password = pw(), email = `${local}.${tag}@example.com`;
  const d = await call('/auth/v1/signup', { body: { email, password } });
  const token = d.access_token || (d.session && d.session.access_token);
  if (!token) throw new Error('세션 없음: ' + JSON.stringify(d).slice(0, 200));
  const uid = (d.user && d.user.id) || JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString()).sub;
  await call('/rest/v1/rpc/join_class', { token, body: { p_name: name, p_code: CODE, p_teacher_code: null } });
  await call('/rest/v1/student_info', { token, prefer: 'return=minimal', body: { id: uid, dept, student_no: sno } });
  return { email, password, token, uid, name };
}
const A = await signup('logicwriting.demo.e', '최유나(예시)', '국어국문학과', '2026990003');
const B = await signup('logicwriting.demo.f', '한도윤(예시)', '철학과', '2026990004');
writeFileSync('seed/creds.txt', `A ${A.email} ${A.password}\nB ${B.email} ${B.password}\n`);
const dA = sampleProject('full'); dA.author = A.name; dA.step = 9; dA.intro = true;
const [pa] = await call('/rest/v1/projects', { token: A.token, prefer: 'return=representation', body: { owner: A.uid, class_code: CODE, data: dA, shared: true, status: '진행 중' } });
await call('/rest/v1/projects', { token: B.token, prefer: 'return=minimal', body: { owner: B.uid, class_code: CODE, data: { title: '', author: B.name, thesis: '', paras: [], outline: ['', '', ''], ai: [], aiExtra: '', applied: {}, rev: [], revLogic: '', revReason: '', reflect: ['', '', '', '', '', '', ''], status: '진행 중', intro: true, step: 8 }, shared: false, status: '진행 중' } });
// 7단계: 정우진 → 이하은 요약문 메모
const M = [[0, '§요지', '좋은 점', '1단락 요지만 읽어도 글이 무엇을 문제 삼는지 바로 알 수 있어요.'],
  [2, '§요지', '질문', '3단락 요지에서 ‘AI에 기대면 비판적 사고력이 낮아진다’는 원인과 결과가 확실한가요? 반대일 수도 있을 것 같아요.'],
  [-1, '§전체', '보완 제안', '중심 주장은 ‘사고를 돕는 활용은 허용’인데 6단락 요지는 ‘원칙적으로 막아야’여서 결론이 더 강해졌어요.']];
const memoIds = [];
for (const [p, quote, t, body] of M) { const [c] = await call('/rest/v1/comments', { token: B.token, prefer: 'return=representation', body: { project: pa.id, author: B.uid, auto: false, p, quote, tag: t, body, resolved: false } }); memoIds.push([c.id, t]); }
// 종합 피드백
const [fb] = await call('/rest/v1/feedback', { token: B.token, prefer: 'return=representation', body: { project: pa.id, reviewer: B.uid,
  good: '2단락에서 글쓰기를 생각을 만드는 과정으로 규정해 중심 주장의 토대를 분명히 했다.',
  need: '3단락의 연구 근거는 출처가 없고 상관관계를 원인으로 단정했다. 4단락의 평가 공정성은 중심 주장과 거리가 있다.',
  arrange: '반론을 다루는 5단락을 결론 바로 앞에 두는 것은 좋지만, 4단락을 빼거나 3단락 뒤로 합치면 흐름이 더 단단해질 것 같다.',
  question: '‘사고를 돕는 활용’과 ‘사고를 대신하는 활용’을 가르는 기준은 무엇인가? 그 기준이 서론에 있으면 결론도 분명해질 것 같다.' } });
// 8단계: 초고 상세 검토
const qs = ['a1', 'a3', 'a2', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6'];
const fix = { a3: '3단락에서 상관관계 자료로 인과를 단정해 논리 전개가 끊긴다.', a2: '6단락 결론이 서론의 중심 주장보다 강해져 주제가 일관되지 않다.', c3: '2단락 ‘잃게 될 것으로 보여진다’는 이중 피동이다.', d3: '3단락의 ‘여러 연구’에 출처 표기가 없다.' };
const answers = Object.fromEntries(qs.map(q => [q, fix[q] ? { r: 'fix', n: fix[q] } : { r: 'good' }]));
answers.memos = [
  { id: 'm1', area: 'content', where: '3단락 둘째 문장', body: 'AI 의존도와 사고력 점수가 함께 낮다는 자료만으로는 AI가 원인이라고 할 수 없어요. 인과를 주장하려면 다른 근거가 필요합니다.' },
  { id: 'm2', area: 'content', where: '5단락', body: '‘대부분의 학생이 과제를 통째로 맡긴다’는 근거가 없어 반론에 대한 답이 약해 보여요.' },
  { id: 'm3', area: 'structure', where: '4단락', body: '평가 공정성 이야기는 사고 과정 대체라는 중심 주장과 직접 이어지지 않아 흐름이 끊겨요.' },
  { id: 'm4', area: 'expression', where: '2단락 마지막 문장', body: '‘잃게 될 것으로 보여진다’는 이중 피동이에요. ‘잃게 된다’처럼 줄이면 더 분명해요.' },
  { id: 'm5', area: 'citation', where: '3단락', body: '연구를 인용했다면 저자와 연도를 밝히고 참고문헌에 넣어 주세요.' }];
const summary = { submitted: true, submitted_at: new Date().toISOString(),
  thesis: '대학은 사고를 대신하는 AI 활용은 막고 사고를 돕는 활용만 허용해야 한다.',
  best: '2단락에서 글쓰기를 생각을 만드는 과정으로 정의해 논증의 출발점을 잘 세웠다.',
  content: '3단락은 상관관계를 인과로 바꾸지 말고 표현을 낮추거나 인과를 보여 주는 근거를 보강하면 좋겠다.',
  structure: '4단락을 빼거나 3단락에 흡수하고, 결론을 서론의 중심 주장 수준으로 맞추면 흐름이 일관된다.',
  expression: '이중 피동과 ‘결국’, ‘대부분’ 같은 단정 표현을 줄여 객관적인 문장으로 다듬으면 좋겠다.',
  citation: '3단락 연구의 출처를 본문과 참고문헌에 같은 형식으로 밝혀야 한다.',
  first: '결론이 중심 주장보다 강해진 문제를 먼저 고쳐야 한다. 결론이 흔들리면 글 전체의 설득력이 떨어진다.' };
const [dr] = await call('/rest/v1/draft_reviews', { token: B.token, prefer: 'return=representation', body: { author: A.uid, reviewer: B.uid, answers, summary } });
// 9단계: 이하은의 답변
const R = (verdict, plan) => ({ verdict, plan });
for (const [id, t] of memoIds) if (t !== '좋은 점')
  await call(`/rest/v1/comments?id=eq.${id}`, { method: 'PATCH', token: A.token, prefer: 'return=minimal', body: { resp: t === '질문' ? R('수용', '3단락의 ‘떨어뜨린다’를 ‘관련이 있다’로 낮추고, 원인을 보여 주는 근거를 찾아 보강하겠다.') : R('수용', '6단락 결론을 ‘사고를 대신하는 활용은 제한하고 돕는 활용은 허용’으로 서론과 맞추겠다.') } });
await call(`/rest/v1/feedback?id=eq.${fb.id}`, { method: 'PATCH', token: A.token, prefer: 'return=minimal', body: { resp: R('부분 수용', '4단락은 빼지 않고 사고 과정과 연결되는 부분만 남겨 3단락 뒤에 합치겠다. 활용 기준은 서론에 추가한다.') } });
await call(`/rest/v1/draft_reviews?id=eq.${dr.id}`, { method: 'PATCH', token: A.token, prefer: 'return=minimal', body: { resp: {
  content: R('수용', '3단락의 인과 단정을 고치고 5단락 일반화 표현에 근거를 붙이겠다.'),
  structure: R('부분 수용', '4단락은 3단락에 흡수하되 결론은 중심 주장 수준으로 다시 쓴다.'),
  expression: R('수용', '이중 피동과 단정 표현을 찾아 모두 고치겠다.'),
  citation: R('보류: 좋지만 시간상 어려움', '원 연구를 찾는 데 시간이 걸려 이번에는 표현을 낮추고 다음 원고에서 보강한다.'),
  first: R('수용', '결론부터 다시 써서 서론의 중심 주장과 맞추겠다.') } } });
// 도움 정도 평가 (교수자만 열람)
const rate = (kind, target, score, note) => call('/rest/v1/peer_ratings', { token: A.token, prefer: 'return=minimal', body: { rater: A.uid, reviewer: B.uid, kind, target, score, note } });
await rate('memo', B.uid, 3, '좋은 지적이었지만 메모가 짧아서 어떻게 고칠지는 스스로 더 생각해야 했다.');
await rate('feedback', fb.id, 4, '4단락 문제를 짚어 줘서 구성을 다시 보게 됐다.');
await rate('draft', dr.id, 5, '위치와 이유를 영역별로 정확히 짚어 줘서 수정개요를 바로 쓸 수 있었다.');
writeFileSync('seed/creds.txt', `A ${A.email} ${A.password}\nB ${B.email} ${B.password}\n`);
console.log('완료: 예시 계정 2개, 요약문 메모 3, 종합 피드백 1, 초고 상세 검토 1, 답변, 도움 평가 3');
