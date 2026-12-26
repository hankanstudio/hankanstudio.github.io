// 웹사이트에서 화면보다 먼저 읽는 것: 주소, 친구에게 보내기, 유럽은 허락한 뒤에만 이용 기록
window.NK_URL = 'https://hankanstudio.github.io/moonlit-saju/'; window.NK_CH = '-web';
window.NK_EU = (function () { try { return /^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) && !/Moscow|Istanbul|Kiev|Kyiv|Minsk|Samara|Volgograd|Saratov|Kirov|Astrakhan|Ulyanovsk|Kaliningrad|Simferopol/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { return false; } })();
window.FB_CONF={ apiKey: 'AIzaSyAuaSLvWh3plFdKqH3DRr-x2Jg1o52zVY8', projectId: 'nokcho-bungeo' };
// 익명 이용 기록(웹·앱 같이 씀). sajuruns/{익명 uid}_{판} 한 장 = {uid, ver, json, at}. 이름·생일·쓴 글은 안 들어감(ui.js log 참고)
// 규칙은 web/FIRESTORE_ADD.txt. 콘솔에 안 넣었으면 거절되고 끝(화면에는 영향 없음)
(function () {
  const C = window.FB_CONF; if (!C || !C.apiKey || !C.projectId) return;
  const K = 'sj_fb_en', J = 'application/json'; let S = null; try { S = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  const post = async (u, b, h) => { const r = await fetch(u, { method: 'POST', keepalive: true, headers: Object.assign({ 'Content-Type': J }, h || {}), body: JSON.stringify(b) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw { code: r.status }; return j; };
  const keep = o => { S = o; try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} };
  async function tok() {
    if (S && S.t && S.x > Date.now() + 60000) return S.t;
    if (S && S.r) { try { const j = await post(`https://securetoken.googleapis.com/v1/token?key=${C.apiKey}`, { grant_type: 'refresh_token', refresh_token: S.r }); keep({ u: j.user_id, r: j.refresh_token, t: j.id_token, x: Date.now() + j.expires_in * 1000 }); return S.t; } catch (e) { if (!e || !e.code || e.code >= 500) throw e; } }
    const j = await post(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${C.apiKey}`, { returnSecureToken: true });
    keep({ u: j.localId, r: j.refreshToken, t: j.idToken, x: Date.now() + j.expiresIn * 1000 }); return S.t;
  }
  const D = `projects/${C.projectId}/databases/(default)/documents`; let off = false;
  async function put(id, d) {
    const t = await tok(), s = x => ({ stringValue: String(x) });
    await post(`https://firestore.googleapis.com/v1/${D}:commit`, { writes: [{ update: { name: `${D}/sajuruns/${S.u}_${id}`, fields: { uid: s(S.u), ver: s((d.ver || '') + (window.NK_CH || '')), json: s(JSON.stringify(d).slice(0, 55000)) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }] }, { Authorization: 'Bearer ' + t });
  }
  // 30초에 한 번만. 화면을 닫을 때는 바로
  let last = 0, held = null, ht = 0;
  const send = () => { const h = held; held = null; clearTimeout(ht); ht = 0; if (!h || off) return Promise.resolve(); last = Date.now(); return put(h.id, h.d).catch(e => { if (e && (e.code === 403 || e.code === 400)) off = true; window.__logerr = e && e.code; }); };
  window.NK_DB = { doc: p => ({ set(d) { if (p.slice(0, 5) !== 'runs/') return Promise.resolve(); held = { id: p.slice(5), d }; if (!last || document.hidden || Date.now() - last > 30000) return send(); if (!ht) ht = setTimeout(send, 30000 - (Date.now() - last)); return Promise.resolve(); } }), collection: () => { throw 0; } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(send, 0); });
})();


// ── 언어: 글 묶음(l/xx.js)을 갈아 끼움. 영어는 늘 들어 있고 나머지는 고를 때 받음. 못 받으면 영어
const LANGS=[['en','English'],['ko','한국어'],['ja','日本語'],['zh-Hans','简体中文'],['zh-Hant','繁體中文'],['es','Español'],['pt','Português'],['fr','Français'],['de','Deutsch'],['it','Italiano'],['nl','Nederlands'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['fil','Filipino'],['vi','Tiếng Việt'],['th','ไทย'],['hi','हिन्दी'],['bn','বাংলা'],['ur','اردو'],['ar','العربية'],['he','עברית'],['tr','Türkçe'],['ru','Русский'],['uk','Українська'],['pl','Polski'],['cs','Čeština'],['hu','Magyar'],['ro','Română'],['el','Ελληνικά'],['sv','Svenska'],['da','Dansk'],['nb','Norsk'],['fi','Suomi']];
const PK={},NKL=(c,p)=>{PK[c]=p;};window.NKL=NKL;
const LDJ={},loadJ=f=>LDJ[f]||(LDJ[f]=new Promise(r=>{const s=document.createElement('script');s.src=f+'.js';s.onload=()=>r(1);s.onerror=()=>{delete LDJ[f];r(0);};document.head.appendChild(s);}));
const RTL=['ar','he','ur'];
// 제목 글꼴. [이름, 구글 글꼴 이름]. 라틴 글자는 Marcellus
const HDF={ko:['Noto Serif KR','600'],ja:['Noto Serif JP','600'],'zh-Hans':['Noto Serif SC','600'],'zh-Hant':['Noto Serif TC','600'],th:['Noto Serif Thai','500'],hi:['Noto Serif Devanagari','500'],bn:['Noto Serif Bengali','500'],ar:['Noto Naskh Arabic','600'],ur:['Noto Naskh Arabic','600'],he:['Noto Serif Hebrew','500'],ru:['Noto Serif','500'],uk:['Noto Serif','500'],el:['Noto Serif','500'],vi:['Noto Serif','500'],ro:['Noto Serif','500']};
const QMK={fr:['«\u00a0','\u00a0»'],de:['„','“'],cs:['„','“'],pl:['„','”'],ro:['„','”'],hu:['„','”'],ru:['«','»'],uk:['«','»'],el:['«','»'],es:['«','»'],it:['«','»'],nb:['«','»'],ar:['«','»'],ja:['「','」'],'zh-Hant':['「','」'],sv:['”','”'],fi:['”','”'],da:['»','«'],he:['״','״'],ur:['“','”']};
let QT=t=>'“'+t+'”',SP=' ',CM=', ',LG='en',T=null,LOC='en-u-ca-gregory-nu-latn',H24=false,APF=false,ORD=['month','day','year'],MONL=[],MONS=[],DAYL=[],DAYN=[],REGN=null,REGS=null,REGE=null,HDC='',NFM=n=>String(n);
const dtf=o=>{try{return new Intl.DateTimeFormat(LOC,o);}catch(e){return new Intl.DateTimeFormat('en-u-ca-gregory-nu-latn',o);}};
const CC_E={US:'United States',GB:'United Kingdom',KR:'South Korea',HK:'Hong Kong',MO:'Macau',MM:'Myanmar',TR:'Turkey',CZ:'Czechia'};
const ccE=c=>CC_E[c]||(REGE?REGE.of(c):c),ccN=c=>{if(LG==='en')return ccE(c);try{return(c==='HK'||c==='MO'||c==='PS'?REGS:REGN).of(c)||c;}catch(e){return ccE(c);}};
// {n} 자리 채우기. {e.l}은 첫 글자를 작게. {a:이/가}는 받침에 맞는 토씨(한국어). {남|여}는 화면에 그리기 직전에 gx 가 고름
const jong=s=>{const c=s.charCodeAt(s.length-1)-0xac00;return c>=0&&c<11172?c%28:0;};
const F=(t,o)=>t.replace(/\{(\w+)(\.l|:[^{}\/]*\/[^{}\/]*)?\}/g,(m,k,x)=>{if(o[k]==null)return m;const v=String(o[k]);if(!x)return v;if(x==='.l')return v.replace(/^./u,c=>c.toLocaleLowerCase(LG));const[a,b]=x.slice(1).split('/');return v+(jong(v)?a:b);});
let SEXF=()=>'f';const gx=s=>String(s).replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>SEXF()==='m'?a:b);
const mgE=(a,b)=>{if(b==null)return a;if(typeof a!=='object'||typeof b!=='object')return b;const o=Array.isArray(a)?a.slice():{...a};for(const k in b)o[k]=k in o?mgE(o[k],b[k]):b[k];return o;};
const Yr=y=>LG==='th'?+y+543:+y;
const pickL=()=>{const has=c=>LANGS.some(x=>x[0]===c),al={iw:'he',in:'id',tl:'fil',no:'nb',nn:'nb'};for(const t of(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'en'])){const l=t.toLowerCase(),p=l.split('-')[0],c=p==='zh'?/hant|tw|hk|mo/.test(l)?'zh-Hant':'zh-Hans':al[p]||p;if(has(c))return c;}return'en';};
async function setL(c){if(!LANGS.some(x=>x[0]===c))c='en';if(!PK[c]){await loadJ('l/'+c);if(!PK[c])c='en';}
 const qm=QMK[c]||['“','”'];QT=t=>qm[0]+t+qm[1];SP=/^(ja|zh)/.test(c)?'':' ';CM=c==='ar'||c==='ur'?'، ':c==='ja'?'、':/^zh/.test(c)?'，':', ';LG=c;T=c==='en'?PK.en:mgE(PK.en,PK[c]);LOC=c+'-u-ca-gregory-nu-latn';const D=document.documentElement;D.lang=c;D.dir=RTL.includes(c)?'rtl':'ltr';const ap=$('#app');ap&&(c==='ur'?ap.lang='fa':ap.removeAttribute('lang'));   // 우르두어: 기기가 나스탈리크 글꼴을 고르면 줄이 겹쳐서 나스흐로
 
 const ml=dtf({month:'long'}),ms=dtf({month:'short'}),dl=dtf({weekday:'long'}),up=s=>s.replace(/^./u,q=>q.toLocaleUpperCase(c));MONL=[...Array(12)].map((_,i)=>up(ml.format(new Date(2001,i,15))));MONS=[...Array(12)].map((_,i)=>up(ms.format(new Date(2001,i,15))));DAYL=[...Array(7)].map((_,i)=>up(dl.format(new Date(2001,6,1+i))));const dn=dtf({day:'numeric'});DAYN=[...Array(31)].map((_,i)=>dn.format(new Date(2001,0,1+i)));
 if(MONS.some(s=>s.length>6))MONS=c==='vi'?MONS.map((_,i)=>'Th '+(i+1)):MONS;
 try{const P=dtf({hour:'numeric',minute:'2-digit'}).formatToParts(new Date(2001,0,1,15,0)),a=P.findIndex(x=>x.type==='dayPeriod');H24=a<0;APF=a>=0&&(a<P.findIndex(x=>x.type==='hour')||RTL.includes(c));}catch(e){H24=c!=='en';APF=false;}
 try{ORD=dtf({year:'numeric',month:'long',day:'numeric'}).formatToParts(new Date(2001,0,1)).map(x=>x.type).filter(x=>x==='month'||x==='day'||x==='year');}catch(e){}if(ORD.length!==3)ORD=['day','month','year'];
 try{const n=new Intl.NumberFormat(c+'-u-nu-latn');NFM=x=>n.format(x);}catch(e){NFM=x=>String(x);}
 try{REGE=REGE||new Intl.DisplayNames(['en'],{type:'region'});REGN=new Intl.DisplayNames([c],{type:'region'});REGS=new Intl.DisplayNames([c],{type:'region',style:'short'});}catch(e){}
 const h=HDF[c];HDC=h?`'NkHd ${c}','${h[0]}','Marcellus',serif`:"'Marcellus','Times New Roman',serif";D.style.setProperty('--hd',HDC);
 if(h&&!window.NK_URL&&!$('#gf-'+c)){const l=document.createElement('link');l.id='gf-'+c;l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${h[0].replace(/ /g,'+')}:wght@${h[1]}&display=swap`;document.head.appendChild(l);}
 document.title=window.NK_URL?T.web.t:document.title;}

// 영어 글 묶음. 다른 언어는 모두 이 모양 그대로 (en/i18n/GUIDE.md)
NKL('en',{
 name:'English',
 el:['Wood','Fire','Earth','Metal','Water'],
 ani:['Rat','Ox','Tiger','Rabbit','Dragon','Snake','Horse','Goat','Monkey','Rooster','Dog','Pig'],
 st:['Tree','Flower','Sun','Lantern','Mountain','Field','Rock','Gem','Ocean','Rain'],
 me:['A big tree','A wildflower','The sun','A lantern','A mountain','A field','A rock','A gem','The ocean','The rain'],
 meIs:[
  'You are a big tree',
  'You are a wildflower',
  'You are the sun',
  'You are a lantern',
  'You are a mountain',
  'You are a field',
  'You are a rock',
  'You are a gem',
  'You are the ocean',
  'You are the rain'],
 sea:[
  'in early spring',
  'in spring',
  'in late spring',
  'in early summer',
  'in midsummer',
  'in late summer',
  'in early autumn',
  'in autumn',
  'in late autumn',
  'in early winter',
  'in midwinter',
  'in late winter'],
 hr:[
  'at midnight',
  'deep in the night',
  'before dawn',
  'at first light',
  'in the morning',
  'late in the morning',
  'at noon',
  'in the afternoon',
  'late in the afternoon',
  'at sunset',
  'in the evening',
  'at night'],
 scene:'{me} {s}, {h}',
 scene0:'{me} {s}',
 pil:['Year','Month','Day','Hour'],
 south:{
  a:['spring','summer','autumn','winter'],
  t:'You were born south of the equator, so your real season was {a}. Saju uses one calendar for the whole world, and there your month is {b}.'},
 tell:{
  sw:{
   n:'Sowol',
   r:'Royal stargazer',
   form:'When were you born? If you know the hour, I can see more.',
   start:'Let me lay out your characters.',
   done:'There you are. {s}. That is the picture your birthday makes.',
   hero:'Only 1 in {n} people get this title. Shall we start with love?',
   love:'Love is my favorite thing to read. Come closer.',
   cut:['How does it feel so far? Let\'s keep going.','This next part is about the two of you.','We are almost at the end. One more thing.'],
   end:'That\'s everything I saw tonight. I\'ll keep your chart here for you.'},
  eh:{
   n:'Eunho',
   r:'Playful fortune teller',
   form:'So, when were you born? The hour makes it much more fun.',
   start:'All right. Let\'s put your characters down, one by one.',
   done:'Done. {s}. I like this one.',
   hero:'Just 1 in {n} people get this title. Love first?',
   love:'Oh, a love story. My kind of work.',
   cut:['Fun, right? Stay with me.','Here comes the good part.','Last bit. Then you\'re free to go.'],
   end:'That\'s it. Forget it all if you like, I wrote it down for you.'}},
 title:'{a} {n}',
 noun:['Trailblazer','Contender','Maker','Storyteller','Dealmaker','Builder','Problem-Solver','Leader','Thinker','Teacher'],
 adj0:'Easygoing',
 rare:'1 in {n} people',
 top:'Top {p}%',
 tr:{
  cut:[
   'Sharp',
   'Quick decisions',
   'You decide fast, and you decide well.',
   'Others are still reading the menu when you have already ordered. When a plan goes in circles, you are the one who ends it.',
   'Just ask them. They\'ll know.'],
  go:[
   'Bold',
   'Drive',
   'You start the same day.',
   'Other people talk about it. By then you have done it and fixed it once. When something new begins, take the first turn.',
   'Wait, you already did it?'],
  say:[
   'Silver-Tongued',
   'A way with words',
   'People stop and listen to you.',
   'You tell an ordinary story and it gets funny. When you explain something, people get it the first time.',
   'Say that again. That was so good.'],
  keep:[
   'Steady',
   'Staying power',
   'You are still there at the end.',
   'You do a little every day, even when no one is looking. After a year the difference is huge.',
   'You\'re still doing that? Wow.'],
  see:[
   'Wise',
   'Insight',
   'You see under the surface.',
   'You notice things weeks before others do. Your first feeling about a person is usually right.',
   'How did you know?'],
  eye:[
   'Keen-Eyed',
   'An eye for value',
   'You spot what will be worth something.',
   'You find the one good thing in a messy shop. You can smell a bad deal from far away.',
   'Where did you find that?'],
  save:[
   'Savvy',
   'Saving power',
   'Your savings grow quietly.',
   'You know when to spend and when to hold. You never mention it, but something is always put away.',
   'When did you save all that?'],
  earn:[
   'Resourceful',
   'Earning power',
   'You can make a living anywhere.',
   'You walk toward paid work and don\'t wait for it to come. When someone asks your price, say the higher one.',
   'You got paid for that?'],
  pop:[
   'Magnetic',
   'Charm',
   'People look your way.',
   'In a room full of strangers, someone always talks to you first. You don\'t even have to try.',
   'I feel like I\'ve known you for years.'],
  lead:[
   'Commanding',
   'Leadership',
   'The group looks at you first.',
   'You don\'t ask to be in charge. People just wait to hear what you will say.',
   'You pick. We\'ll do whatever you say.'],
  duty:[
   'Trusted',
   'Reliability',
   'If you said it, it gets done.',
   'You stay up late to finish what you promised. That is why the important things end up with you.',
   'I\'m not worried, because it\'s you.'],
  learn:[
   'Bright',
   'Fast learning',
   'New things come easily to you.',
   'Your hands figure it out before you finish the manual. Then you teach someone else.',
   'Is this really your first time?'],
  idea:[
   'Inventive',
   'Ideas',
   'You think of what no one else does.',
   'You look at something normal and ask why. The odd thing you said last month turns out to be the answer.',
   'How do you even think of that?'],
  make:[
   'Gifted',
   'Skilled hands',
   'Things get better when you touch them.',
   'A dish, a room, a page of writing. You change a little and it looks right.',
   'You made this? You could sell it.'],
  luck:[
   'Lucky',
   'Luck with people',
   'Help shows up when you need it.',
   'When you were stuck, someone you didn\'t expect stepped in. That is your own kindness coming back.',
   'Here, let me help you with that.'],
  self:[
   'Independent',
   'Independence',
   'You can stand on your own.',
   'Nobody has to tell you what to do next. You can travel alone, eat alone and enjoy it.',
   'I wish I could live like you.'],
  win:[
   'Unbeatable',
   'Fighting spirit',
   'Strong rivals make you better.',
   'In a game or at work, you look for the way to win. If you lose once, you come back and win.',
   'Okay, you really hate losing.'],
  guts:[
   'Fearless',
   'Nerve',
   'You get calm when it gets big.',
   'Other people shake, and your head clears. You do better with a big job than with a small one.',
   'Aren\'t you nervous?'],
  fine:[
   'Elegant',
   'Taste',
   'You notice the small difference.',
   'A new haircut, one wrong letter, a crooked frame. You see it first. What you pick, people end up copying.',
   'You noticed that?'],
  flex:[
   'Free-Spirited',
   'Fitting in anywhere',
   'You feel at home anywhere.',
   'New city, new job, new people. Give you a week and it is yours. Good things find you far from home.',
   'You made friends already?'],
  even:[
   'Well-Balanced',
   'Balance',
   'People calm down next to you.',
   'You hear both sides before you speak. When friends are angry, they call you first.',
   'You\'re always fair.'],
  heal:[
   'Resilient',
   'Bouncing back',
   'You get up quickly.',
   'A bad day is over once you\'ve slept. When you rest, your strength comes right back.',
   'You\'re okay already?'],
  body:[
   'Tireless',
   'Stamina',
   'You have energy when others are done.',
   'Your day is longer than other people\'s. Pick one sport, keep it, and this strength stays with you.',
   'Don\'t you ever get tired?'],
  no:[
   'Honest',
   'Clear lines',
   'You can say no.',
   'You say it simply, so people know where they stand. The friends who stay, stay for good.',
   'Thanks for being honest with me.'],
  open:[
   'Warm-Hearted',
   'Warmth',
   'You say hello first.',
   'In an awkward room you smile first, and everyone relaxes. New chances come in through the door you open.',
   'I\'m so glad you talked to me.'],
  sense:[
   'Intuitive',
   'Reading people',
   'You know before they say it.',
   'One look at a face and you know the mood. When something changes in the room, you feel it first.',
   'How did you know I was upset?'],
  late:[
   'Ever-Rising',
   'Finishing strong',
   'Your life gets better with age.',
   'Your best years are still ahead of you. What you have saved up comes back bigger later.',
   'You just keep getting better.'],
  love:[
   'Devoted',
   'Lasting love',
   'Your people stay for life.',
   'You make new friends and still call the old ones. On the hard days, you are the one who shows up.',
   'How many years has it been now?']},
 meT:[
  [
   'You grow straight up.',
   'When you want something, you go for it by the shortest road. You\'d rather lead than wait in line. People lean on you because you stay where you are.'],
  [
   'You bend, and you don\'t break.',
   'You look soft, but you grow back after every storm. When there is a wall, you find a way around it. A new place feels like yours in no time.'],
  ['You warm up a room.','You don\'t hide much. When you are happy, everyone near you gets happier too. You give first and count later.'],
  [
   'You light people up one at a time.',
   'You notice who is having a bad day. You do your best work up close, with care. Only a few people know how deep your feelings go.'],
  [
   'You are the one who stays.',
   'You don\'t rush, and that is why people trust you. You can carry a lot without complaining. Once you decide something, it is decided.'],
  [
   'Things grow around you.',
   'You feed people, teach people and remember the small things. You\'d rather be useful than famous. Slow, steady work turns into gold for you.'],
  [
   'You say it straight.',
   'You cut through long talks and get to the point. You are fair, and you keep your word. Under the hard outside there is a very loyal heart.'],
  [
   'You see the small things.',
   'You know right away when something is a little off. You have taste, and people copy it. Every time life polishes you, you shine more.'],
  ['Your mind is wide open.','You think big and learn fast. You can talk with anyone from anywhere. Give you some space and you surprise everybody.'],
  [
   'You feel what others miss.',
   'You read a mood before anyone speaks. You are quiet, and your words sink in. People feel better after they talk to you.']],
 seaT:[
  [
   'Trees shoot up in spring. Starting is easy for you, so pick one thing and see it to the end.',
   'Trees give the most shade in summer. Many people rest under you, so rest before you get tired too.',
   'In autumn a tree becomes good timber. Hard days made you strong and useful.',
   'In winter a tree saves its strength. Your biggest growth comes later, and it lasts.'],
  [
   'Flowers open first in spring. People notice you the moment you walk in.',
   'Flowers are at their fullest in summer. For you, rest is like water, so take a lot of it.',
   'Only strong flowers stay open in autumn. You bloom after others have given up.',
   'Under the snow, the roots are still awake. You are tougher than you look, and your spring is coming.'],
  [
   'Everyone waits for the spring sun. You get a warm welcome wherever you go.',
   'The sun is strongest in summer. You have more energy than most, so keep a little for yourself.',
   'The autumn sun is gentle. You know how to be bright and still be easy to be with.',
   'People need the sun most in winter. They remember your kindness for years.'],
  [
   'Spring nights are soft. Your words make people feel at home.',
   'Summer evenings are long and busy. Keep one quiet hour a day, and your light stays steady.',
   'Autumn is the season of lanterns. You do your finest work when things get dark.',
   'In winter everyone gathers around the fire. You are the warm spot in the room.'],
  [
   'In spring a mountain turns green. You let others grow on you, and you enjoy it.',
   'In summer a mountain is full of life. A walk by the water clears your head better than any advice.',
   'In autumn a mountain turns to gold. What you have worked on for years pays off.',
   'In winter a mountain stands still under the snow. When others panic, you stay calm.'],
  [
   'In spring a field is ready for seeds. Whatever you start early grows well.',
   'In summer a field is thick and green. You look after many things at once, so let people help you.',
   'Autumn is harvest time. You are good at turning effort into something you can hold.',
   'In winter a field rests. Your best ideas start in your quiet seasons.'],
  [
   'In spring, rock opens up for new green shoots. You change faster than people expect.',
   'In summer, iron goes into the fire. A little pressure makes you sharper.',
   'In autumn, iron is at its hardest. You are strong alone, and stronger with one good partner.',
   'In winter, iron is cold and clear. You see things as they really are.'],
  [
   'In spring, a gem is found in soft soil. Your talent shows when someone gives you a chance, so ask for one.',
   'In summer, a gem loves cool water. You shine most on calm days.',
   'In autumn, a gem is at its clearest. You know your own taste, and you can trust it.',
   'In winter, a gem catches the cold light. You look calm, and you think fast.'],
  [
   'In spring, the ice breaks and the water runs. You love to start, to travel and to meet people.',
   'In summer, everyone runs to the sea. People come to you to cool down.',
   'In autumn, the water is deep and clear. You understand people in one look.',
   'In winter, the sea is at its strongest. You have a huge store of energy, so give it a direction.'],
  [
   'Spring rain wakes the seeds. You help other people bloom.',
   'In summer, everyone waits for the rain. A few words from you can save someone\'s day.',
   'In autumn, dew settles at dawn. You are gentle, and you are exact.',
   'In winter, rain turns to snow. You look quiet from outside, and a whole world is going on inside.']],
 help:[
  {c:'Green',p:'A park or a path in the woods',f:'Leafy greens, green tea',h:'Early morning',d:'Start something small today.'},
  {c:'Red',p:'A sunny window seat',f:'Something grilled or spicy',h:'Around noon',d:'Tell someone what you like about them.'},
  {
   c:'Yellow, brown',
   p:'A quiet village or a pottery class',
   f:'Rice, potatoes, sweet pumpkin',
   h:'Mid-afternoon',
   d:'Keep one small promise to yourself.'},
  {c:'White, silver',p:'A gallery or a tidy desk',f:'Pears, radish, rice cakes',h:'Early evening',d:'Clean out one drawer.'},
  {c:'Blue, black',p:'A river or the sea',f:'Soup and seafood',h:'Late evening',d:'Go to bed one hour earlier.'}],
 more:['A little more Wood.','A little more Fire.','A little more Earth.','A little more Metal.','A little more Water.'],
 hw:{
  hot:'You were born in the hot season. Water cools you down.',
  cold:'You were born in the cold season. Fire warms you up.',
  low:'You have very little {e} in your chart. A small amount goes a long way.',
  r:[
   '{e} is the same kind as you. It works like a good friend at your side.',
   'You have a lot of energy inside. {e} lets it out as talent.',
   'You are strong. {e} gives you something worth working on.',
   'You are strong. {e} keeps you on the right road.',
   '{e} feeds you and gives you strength.']},
 next:{
  marry:['Marriage','Who will you marry, and when?'],
  pair:['Love match','Are you two a good match?'],
  again:['Your ex','Will you two meet again?'],
  money:['Money','When does money come in?'],
  job:['Career','Where will you shine?'],
  ny:['Your {Y}','Which months are the best?']},
 lst:['Single','I like someone','Together','Married'],
 how:[
  [
   'You love like a best friend.',
   'You want to walk next to them. You split the bill and share a playlist. Someone with their own plans and their own friends suits you best.'],
  [
   'You love with everything you have.',
   'Once it starts, you give a lot of time, money and sleep. Keep one evening a week just for yourself. The love lasts longer that way.'],
  [
   'You love by taking care.',
   'You cook, you bring snacks, you remember what they like. You can relax around them, and they can relax around you. The one who says thank you is the right one.'],
  [
   'You love with jokes and honesty.',
   'You tease, you talk, you say what you think. It is never boring with you. Say the sweet things out loud as often as the funny ones.'],
  [
   'You love in a big, generous way.',
   'A sudden trip, a small gift, a late-night drive. You turn an ordinary day into a date. Someone who says yes easily is good for you.'],
  [
   'You love in a steady way.',
   'You call when you said you would. You think about next year before you say the big words. Your love grows a little every day.'],
  [
   'You fall hard for someone strong.',
   'You like a person who is really good at something. Your heart races, so you act cool. Let them see that you care. It works better than you think.'],
  [
   'You love with respect.',
   'You are polite and loyal, and you keep your promises. You want to be proud of each other. Take your time. You are worth waiting for.'],
  [
   'You take your time to open up.',
   'You like someone for a long while before you say it. You need quiet days, too. The right person will not rush you.'],
  [
   'You need to feel safe first.',
   'When someone is kind to you, you wonder why. You watch for a while. Once you trust them, nobody loves deeper than you. If you want to know something, just ask.']],
 lme:[
  [
   'You walk straight up to them.',
   'You are bad at playing games, and that is a good thing. You ask them out first. Before you talk about your day, ask about theirs.'],
  [
   'You move closer, little by little.',
   'You sit near them, and then a little nearer. They notice late, and then they can\'t stop thinking about you. Drop one clear hint.'],
  [
   'Your whole face gives it away.',
   'Everyone knows before you say it. You laugh at all their jokes. Nobody minds, because it feels good to be liked by you.'],
  [
   'You look after them quietly.',
   'You send the song, save the seat, bring the umbrella. They may think you are kind to everyone. Tell them it is only for them.'],
  ['You wait, and you don\'t say much.','You think they can tell. They can\'t. One short sentence from you is worth a hundred from someone else.'],
  ['You take care of them first.','Did you eat? Did you get home? You ask every day. Sometimes let them take care of you.'],
  ['You are blunt, and you show up.','Sweet talk is hard for you, so you fix their bike. Add one warm word when you do it.'],
  ['You get picky, because it matters.','You think about what to wear and what to say. You wait for them to come closer. Smile first, and they will.'],
  ['You want to know everything about them.','You ask, you listen, you remember. Hours go by. Before the night ends, pick the next day to meet.'],
  ['You feel it long before you say it.','You notice when their voice changes. You keep it to yourself. Tell them one of the things you noticed.']],
 who:[
  [
   'They look fresh, like they just came back from a walk.',
   'They stand tall, and they are always learning something. You may find them in teaching, design, writing or anything that helps people or plants grow.'],
  [
   'They have bright eyes and a big laugh.',
   'You hear them before you see them. They talk with their hands. You may find them in media, beauty, food, tech or on a stage.'],
  [
   'They have a calm face you can trust.',
   'A low voice, an easy way of sitting, never in a hurry. You may find them in building, food, health care, land or running an office.'],
  [
   'They look neat, with clean lines.',
   'A good shirt, short nails, clear words. They are on time. You may find them in finance, law, engineering or medicine.'],
  [
   'They have soft eyes and a quiet smile.',
   'They listen a long time, and then they say the one right thing. You may find them in research, travel, trade, music or counseling.']],
 lani:[
  'They are quick and funny, and they text back at 1 a.m.',
  'They are patient, and they have kept the same friends for years.',
  'They are brave, and they stand up for people.',
  'They are gentle and stylish, and a little shy at first.',
  'They dream big, and small talk bores them.',
  'They think before they speak, and they have great taste.',
  'They can\'t sit still, and they will make you laugh a lot.',
  'They are kind and creative, and soft with animals.',
  'They can fix almost anything, and joke about the rest.',
  'They dress well, and they notice details.',
  'They are loyal, and so honest that it\'s funny.',
  'They are generous and easygoing, and serious about good food.'],
 where:{
  0:['Through people you already know.','A friend of a friend, a wedding, a reunion. When someone wants to introduce you, say yes.'],
  1:['At work or in class.','Look at the people you meet for a reason: a class, a project, a shared office.'],
  2:['Closer than you think.','It may be a friend, a neighbor or someone you see every week. Look again at who is already near you.'],
  3:['After work, doing what you love.','A club, a concert, an online group, a trip. Go where people like the same thing as you.'],
  x:['Somewhere new.','A trip, a new neighborhood, a class you have never tried. The first visit matters more than the tenth.']},
 goodPl:'Good places for you: {p}.',
 place:[
  'a bookstore, a park or a campus',
  'a concert, a party or a cooking class',
  'a hiking trail, a market or a friend\'s house',
  'a gym, a gallery or a conference',
  'a late café, a beach or an airport'],
 hit:[
  [
   'They fall for how you stand on your own feet.',
   'They fell for how you stand on your own feet.',
   'You have your own plans and your own people. They want to be part of that.',
   'Don\'t cancel your plans for a date.',
   'Keep those plans. They still like that about you.'],
  [
   'They fall for how fun you are.',
   'They fell for how fun you are.',
   'You tell a story with your whole body. They go home and remember one thing you said.',
   'Talk about what you love.',
   'Tell them a story tonight.'],
  [
   'They fall for how you live.',
   'They fell for how you live.',
   'You know good places, and you pick the right gift. A day with you just goes well.',
   'Take them to your favorite spot.',
   'Take them back to a place they liked.'],
  [
   'They fall for how you keep your word.',
   'They fell for how you keep your word.',
   'You are on time, and you do what you said. It makes them feel safe.',
   'Dress up once. They won\'t forget it.',
   'Dress up once this month. They will smile.'],
  [
   'They fall for how well you listen.',
   'They fell for how well you listen.',
   'You remember a small thing they said two weeks ago. Not many people do that for them.',
   'Then ask one more question.',
   'Ask them one more question tonight.']],
 fit:[
  ['Someone who says "let\'s go".','They pull you outside, and you try new things with them. Your world gets bigger.'],
  ['Someone who makes you laugh out loud.','They warm you up on slow days. You smile more in photos when they are around.'],
  ['Someone who keeps you calm.','Next to them you sleep well and eat well. Small worries get smaller.'],
  ['Someone who helps you decide.','They say it clearly and kindly. With them, a problem that took a week takes an hour.'],
  ['Someone you can talk to until late.','They ask good questions. With them, you find words for things you never said before.']],
 fit2:[
  ['Go outside together more.','Try one new thing as a pair each month. Your world gets bigger together.'],
  ['Laugh out loud together.','Watch something silly. Dance in the kitchen. Slow days get warm.'],
  ['Slow down together.','Eat well and sleep well, side by side. Small worries get smaller.'],
  ['Decide things together.','Say it clearly and kindly. A problem that took a week takes an hour.'],
  ['Talk until late, like before.','Ask each other good questions. You will find words for things you never said.']],
 slow:[
  'Go slowly with someone who is always in a hurry.',
  'Go slowly with someone who is hot today and cold tomorrow.',
  'Go slowly with someone who never changes their mind.',
  'Go slowly with someone who corrects you all day.',
  'Go slowly with someone who keeps you guessing.'],
 opp:'The {a} is your opposite, so give each other more time.',
 stg:[
  [
   'You talk about everything and text all day.',
   'You share friends and plans. Keep a little space for yourselves.',
   'You feel like a team. People ask how you do it.'],
  ['You laugh a lot, and you eat a lot.','You say what you really think. Say it kindly.','Your days have a shape. Sunday has its own breakfast.'],
  ['Many dates, many places.','You talk about money for the first time. Be open. It goes well.','You start planning a trip, or a home.'],
  ['You both try hard to look good.','You see each other tired, and you like it.','You introduce each other to everyone. The promises get bigger.'],
  [
   'You take it slowly. Long messages, short meetings.',
   'You tell them something you have never told anyone.',
   'They know you better than you know yourself.']],
 sg:[
  'You become a team.',
  'You eat, laugh and grow closer.',
  'You build a life together.',
  'Your promises get bigger.',
  'You get to know each other deeply.'],
 yr:{
  a:{
   0:[
    ['Friends bring someone along.','A friend introduces you to someone good.'],
    ['A year for friends. Enjoy it.','You have fun, and you don\'t need a reason.']],
   1:[
    ['Your charm is easy to see this year.','People ask your friends about you.'],
    ['You talk more, and people get to know you.','A new hobby brings new faces.']],
   2:[
    ['You go out more, and you meet more people.','A trip or an event brings someone.'],
    ['A busy year. Leave one evening a week open.','You spend more time out than at home.']],
   3:[
    ['Work or school brings someone to you.','Someone you respect starts to look different.'],
    ['Work takes your time. Keep your weekends free.','You get noticed at work first, and in love later.']],
   4:[
    ['Someone who truly understands you appears.','A long talk turns into love.'],
    ['You learn what kind of love you want.','A quiet year. You get to like your own company.']],
   sp:[
    ['Someone who could be your partner comes into view.','You meet someone you want to see again.'],
    ['A kind face is near you. Take a second look.','Small hellos this year can turn into more.']],
   hp:[['Someone moves close to you this year.','You and someone fall into step.'],['A friend slowly becomes more.','Someone keeps sitting next to you.']],
   ch:[
    ['A move or a new job brings a new person.','A big change opens a door.'],
    ['A lot changes this year. Love comes after you settle.','You see love in a new way.']]},
  b:{
   0:[['You make friends as a couple.','You feel like best friends this year.'],['Give each other some time alone.','Your own friends need you, too.']],
   1:[
    ['You laugh more together this year.','You start something fun together.'],
    ['Say the small things out loud.','You talk about everything, late into the night.']],
   2:[
    ['Money and home go well for you two.','A good year to buy something for the home.'],
    ['Plan the spending together.','You go out often. Pick one night to stay in.']],
   3:[
    ['You make a promise to each other.','Your families get closer.'],
    ['Work is heavy. Be soft with each other.','You are both tired. Eat dinner together.']],
   4:[
    ['You understand each other without words.','You feel safe, and it shows.'],
    ['A quiet year. Read, cook and rest together.','You need slow weekends.']],
   sp:[
    ['You two feel like a new couple again.','You fall for each other one more time.'],
    ['Ordinary days, warm days.','You get used to each other in a good way.']],
   hp:[
    ['You move closer, in the heart and maybe in the house.','Everything is easier when you do it together.'],
    ['You start to finish each other\'s sentences.','You like the same small things.']],
   ch:[
    ['You change something big together, and it goes well.','A new home or a new city suits you two.'],
    ['Moves and work keep you busy. Talk ten minutes a day.','Plans change. Decide the big things slowly.']]}},
 do:{
  a:[
   ['Say yes when friends invite you.','Host a small dinner, and ask friends to bring someone.'],
   ['Post, speak and dress the way you like. Let people see you.','Join a class or a club, and talk to one person each time.'],
   ['Go to one new place each month.','Travel somewhere for more than three days.'],
   ['Say what you want clearly when someone asks you out.','Tell a friend you trust what kind of person you want to meet.'],
   ['Meet the same person three times before you decide.','Write to someone you lost touch with.']],
  b:[
   ['Meet another couple for dinner.','Start a hobby you can do side by side.'],
   ['Tell each other one funny thing every day.','Take more photos of the two of you.'],
   ['Choose one thing to save for, together.','Fix or change one room at home.'],
   ['Set a date for the big plan.','Visit both families.'],
   ['Take one trip with no schedule.','Read the same book, and talk about it.']]},
 day:[
  ['You two get close without trying.','They sit a little nearer than before.','Holding hands feels natural.'],
  ['It is easy to talk on this day.','You both keep talking, and it gets late.','You laugh at the same things.'],
  ['Say how you feel, and it gets through.','One honest line works on this day.','They hear what you really mean.'],
  ['You run into someone you are glad to see.','Go out. Someone is happy you came.','A good day to meet someone new.'],
  ['Your heart is light on this day.','A calm day. Good for a long walk.','You are easy to be with on this day.']],
 fix:[
  ['Go for a walk together.','You get stiff when you are angry, and walking helps. Say sorry for one thing. Leave the rest for tomorrow.'],
  ['Wait one hour.','You heat up fast, and you cool down fast. Don\'t send the long message yet. In an hour, one line will be enough.'],
  ['Talk about it on the same day.','You go quiet and keep it inside for weeks. Say it while it is still small.'],
  ['Hug first, be right later.','You are usually right, and that is the hard part. Ask how they felt before you explain.'],
  ['Write it down.','You think too much at night. Put it in a short note. Let them read it slowly and answer slowly.']],
 now:[
  [
   ['Say yes to invitations.','This is an open year for you. Go to one new place each month, and stay a little longer than you planned.'],
   ['Enjoy your own days first.','Your door opens wider in {Y}. Until then, do what makes you happy. People who are having fun get noticed.']],
  [
   ['Make the first move.','Your words land well these days. Name a day and a place. "Sometime" doesn\'t count.'],
   ['Keep it light for now.','Short, friendly messages work best. Let them take a step closer. {Y} is your stronger year.']],
  [
   ['Plan something together.','You two are in step right now. Book a trip, or pick a day to celebrate. You will talk about it for years.'],
   ['Do the small things.','You are both busy these days. Ten minutes of talk before sleep is enough. Things get easier in {Y}.']],
  [
   ['Go on a real date.','Leave the house, dress up, and don\'t talk about chores. You will remember why you chose each other.'],
   ['Say thank you once a day.','Work or family takes a lot of you right now. One thank-you a day keeps you close. {Y} is a warm year for you two.']]],
 msg:[
  [
   'Hey, I walked past that place we talked about. Want to go this week?',
   'I found a café you\'d like. Saturday?',
   'I need someone to laugh at my jokes in person. Free on Friday?'],
  ['I had fun the other day. Let\'s do it again.','I saw this and thought of you.','Are we getting dinner this week, or do I have to ask twice?'],
  [
   'Thank you for yesterday. I felt really good.',
   'What was the best part of your day? I want to hear it.',
   'I like you a lot today. That\'s the whole message.'],
  ['Thank you for this morning. I noticed.','Let\'s eat out tonight, just us.','If we met today, I\'d still ask for your number.']],
 date:[
  'Walk through a park, then share one dessert.',
  'See a live show, then talk about it over something spicy.',
  'Go to a market, buy too much, and cook it together.',
  'Visit a small gallery, and each pick a favorite.',
  'Walk along the water after dark.'],
 mon:[
  ['Go out with friends. Bring one new person.','Invite people over.'],
  ['Say how you feel.','Wear what you like, and go out more.'],
  ['Go somewhere new, or take a small trip.','Buy a small gift, for no reason.'],
  ['Have a clear talk about "us".','Make a plan, and set a date.'],
  ['Have long, quiet talks.','Write to someone you miss.']],
 q:{
  how:'How do you love?',
  now:'What should you do now?',
  yr:['When does love come?','When do you two grow closest?'],
  who:['What will they be like?','What is your partner like?'],
  whr:'Where will you meet them?',
  hit:['What will they fall for?','What did they fall for?'],
  me:['What do you do when you like someone?','What are you like when you love someone?'],
  fit:['Who is good for you?','What is good for the two of you?'],
  stg:['What happens after you get together?','How does it change with time?'],
  mon:'Which months are the best?',
  day:['Which days are good for meeting?','Which days are good for a date?'],
  fix:'How do you make up after a fight?',
  todo:'What can you try this week?'},
 w:{
  how:'Look at the bottom of your Day. That is your partner seat. Yours is {c}, the {a}.',
  yr:'Every year has its own two characters. These are the years that fit your partner seat best.',
  who:'In your chart, {e} stands for your partner.',
  who2:'In your chart, {e} stands for your partner. It is hidden inside, so you know them when you meet them.',
  whr:[
   'Your partner character sits in your Year. That spot is about family and childhood.',
   'Your partner character sits in your Month. That spot is about work and study.',
   'Your partner character sits in your Day. That spot is about you and your partner.',
   'Your partner character sits in your Hour. That spot is about dreams and later life.'],
  whrx:'Your partner character is not in the open. It arrives with the years, so new places help.',
  hit:'Your chart has the most {e}. That is what people see first in you.',
  me:'{me}. This is how {e.l} moves when it likes someone.',
  fit:['{e} helps your chart the most. These people carry a lot of it.','{e} helps your chart the most. This is how to bring more of it home.'],
  stg:'This comes from the {a} in your partner seat too.',
  fix:'Your element is {e}.'},
 lab:{
  day3:'Three days in the next two months.',
  tryY:'In your best years, try this',
  age:'age {n}',
  wk:['First weeks','Three months','One year'],
  an:'Your best-match animals',
  born:'born {y}',
  ani:'Your partner seat is the {a}, so there is some {a} in them.',
  msg:'You could send this today',
  todo:['Wear','Go','Do']},
 ui:{
  sub:'Korean fortune telling, from the year, month, day and hour you were born',
  ask:'Who should read yours?',
  free:'Free, with no sign-up. Your birthday stays on this phone. Pictures made with AI.',
  lang:'Language',
  fWho:'Whose birthday is it?',
  fMe:'Your birthday',
  name:'Name',
  nameP:'Any name you like',
  iam:'I am a',
  they:'They are a',
  woman:'Woman',
  man:'Man',
  on:'Born on',
  month:'Month',
  day:'Day',
  year:'Year',
  time:'Time',
  hour:'Hour',
  min:'Minute',
  ap:'AM/PM',
  am:'AM',
  pm:'PM',
  noTime:'I don\'t know the time',
  in:'Born in',
  city:'City or country',
  map:'Pick it on the map',
  save:'Save',
  read:'Read my saju',
  noTown:'We don\'t have that town by name. Pick it on the map, or type a bigger city near it.',
  guest:'Guest',
  you:'You',
  close:'Close',
  need:{
   sex:'Choose woman or man.',
   bd:'Add your birthday.',
   bad:'That date doesn\'t exist. Check the day.',
   time:'Add the time, or tick "I don\'t know the time".',
   ap:'Was it AM or PM?',
   pl:'Add the place where you were born.'},
  rv:[
   'Your Year brings <em>the {x}</em>. It is {e.l}.',
   'Your Month brings <em>the {x}</em>. It is {e.l}.',
   'Your Day brings <em>the {x}</em>. That is you.',
   'Your Hour brings <em>the {x}</em>. It is {e.l}.'],
  rvb:'With it comes <em>the {x}</em>. It is {e.l}.',
  rvb2:'Next to you sits <em>the {x}</em>. It is {e.l}.',
  see:'See my chart',
  loveT:'Your love story',
  loveS:'When, where and who.',
  loveC:'{n} short chapters.',
  loveF:'Read it free',
  c8:'Your eight characters',
  c6:'Your six characters',
  me:'This is you',
  what:'Saju means "four pillars": the year, month, day and hour you were born. Each one has two characters. Every character is wood, fire, earth, metal or water.',
  skip:'You skipped the hour, so we read six of the eight.',
  good:'What you were born good at',
  helpT:'What helps you most',
  kv:['Color','Place','Food','Best time'],
  card:'Make my saju card',
  share:'Ask a friend: what are you?',
  next:'What do you want next?',
  add:'Read a friend\'s saju',
  foot:'Saju is an old Korean way of reading birthdays. Please read it for fun. Pictures made with AI.',
  links:['What is saju?','Privacy','Terms'],
  eu:['May we count which pages you open?','It helps us write better readings. No name, no birthday.','Yes, that\'s fine','No, thanks'],
  ok:'Thank you.',
  noCnt:'Okay. We won\'t count anything.',
  set:'Settings',
  edit:'Change my birthday',
  tell:'Hear it from {n}',
  snd:['Turn sound off','Turn sound on'],
  rec:['Stop sharing usage counts','Share usage counts'],
  wipe:'Delete everything',
  sOn:'Sound is on.',
  sOff:'Sound is off.',
  rOff:'We stopped counting.',
  wipeT:'Delete everything?',
  wipeX:'Your charts on this phone will be gone.',
  wipeY:'Delete',
  keep:'Keep them',
  note:'Your name and birthday stay on this phone. We count which pages are opened, your age group and your birth country, without your name. Pictures made with AI. Town data from GeoNames (CC BY 4.0), map from Natural Earth. By Hankan Studio, Korea.',
  with:'Are you with someone?',
  back:'My chart',
  like:'Did this sound like you?',
  fb:['A lot','A little','Not much'],
  fbT:'Thank you for telling us.',
  cardT:'Your saju card',
  draw:'Drawing it now.',
  hold:'Or press and hold the picture.',
  hold2:'Press and hold the picture to save it.',
  send:'Send it to a friend',
  savePh:'Save to my photos',
  savePic:'Save the picture',
  saved:'Saved to your photos.',
  shot:'Take a screenshot to keep it.',
  noOpen:'It didn\'t open. Try once more.',
  im:'I\'m the {t}, 1 in {n} people. What are you?',
  copied:'Copied. Paste it to a friend.',
  nextX:'This reading isn\'t open yet. How much would you pay for it? Nothing is charged now.',
  price:['$2.99','$4.99','$9.99'],
  free0:'Only if free',
  noInt:'Not interested',
  got:'Got it. The most wanted reading opens first.',
  whose:'Whose chart?',
  addS:'Add someone',
  again:'Press back again to leave.',
  mapT:'Tap where you were born',
  mapO:'Opening the map',
  tap:['Tap close to your town','The map moves closer. Tap again to set the spot.'],
  here:'This is the place',
  tapF:'Tap the map first.',
  noMap:'The map didn\'t open. Type a big city near you.',
  sea:['That\'s the sea','Tap on land, close to your town.'],
  near:'Near {p}',
  clock:'Clock on your birthday: {u}',
  notQ:'Not quite? Tap again.',
  zin:'Zoom in',
  zout:'Zoom out'},
 web:{
  t:'Moonlit Saju: free Korean saju reading',
  d:'Read your Korean birth chart for free. Pick where you were born on the map, meet your title, and see when, where and who in love. No sign-up.'},
 about:{
  t:'What is saju?',
  s:[
   [
    '',
    'Saju is the Korean way of reading a birthday. The word means "four pillars". The four pillars are the year, the month, the day and the hour you were born.'],
   [
    'Eight characters',
    'Each pillar has two characters, so you have eight. Every character belongs to one of five elements: wood, fire, earth, metal or water. A reader looks at which elements you have a lot of, which ones are missing, and how they help each other. In Korea, people ask for a saju reading before a wedding, a new job or a new year.'],
   ['Which of the ten are you?','The top character of your day stands for you. There are ten of them.'],
   [
    'Does it work if I wasn\'t born in Korea?',
    'Yes. Saju uses the position of the sun at your birth, so what matters is the clock and the place, and your passport changes nothing. If you were born in Chicago, we use Chicago time, including summer time in that year. We also correct for how far your town is from the middle of its time zone.'],
   [
    'What if I don\'t know the hour?',
    'You can still read six of the eight characters. The hour adds more about your dreams and your later life. A birth certificate or a parent may know it.'],
   [
    'Is saju the same as a zodiac sign?',
    'No. The Chinese zodiac looks at the year only, so everyone born in the same year gets the same animal. Saju looks at the hour too. In our count of 333,096 birth charts, the most common title belongs to about 1 person in 40. The rare ones belong to fewer than 1 in 1,000.'],
   ['Can it tell the future?','Read it for fun and for a new way to look at yourself. It can\'t replace a doctor, a lawyer or your own judgment.']],
  ten:[
   'Grows straight up and leads.',
   'Bends, and never breaks.',
   'Warms up a room.',
   'Lights people up one at a time.',
   'Stays when others leave.',
   'Helps everything grow.',
   'Says it straight.',
   'Sees the small things.',
   'Thinks big and wide.',
   'Feels what others miss.'],
  go:'Read my saju, free'},
 store:{
  t:'Moonlit Saju: Korean Astrology',
  s:'Your Korean birth chart in plain words. See when, where and who in love.',
  f:[
   'In Korea, people read their saju before a wedding, a new job or a new year. Saju means "four pillars": the year, month, day and hour you were born. Moonlit Saju reads yours in plain words.',
   'MEET YOUR READER\nSowol is a royal stargazer. Eunho is a playful fortune teller. Pick one, and they will lay out your characters one by one.',
   'FIND YOUR TITLE\nSee your picture, your title and how rare it is. The rarest titles belong to fewer than 1 person in 1,000.',
   'YOUR EIGHT CHARACTERS\nSee your chart as wood, fire, earth, metal and water. Learn what you are, what you were born good at, and what color, place and food help you most.',
   'YOUR LOVE STORY\n- How you love, and what they will fall for\n- The years, months and days when love comes\n- What they will be like, and where you will meet\n- Your best-match animals\n- How to make up after a fight\nThere is a version for you if you are single, if you like someone, if you are together and if you are married.',
   'BORN ANYWHERE\nTap the place where you were born on a night map of the world, or search more than 31,000 towns. We use the clock of that town on your birthday, summer time included.',
   'SEND YOUR CARD\nMake a picture of your title and your characters, and ask your friends what they are.',
   'GOOD TO KNOW\n- Every reading you can open now is free. More readings, such as marriage, money and career, are on the way.\n- No sign-up. Your name and birthday stay on your phone.\n- Don\'t know your birth time? You can still read six of the eight characters.\n- For entertainment. The pictures were made with AI and finished by our studio.']}});

// 자동으로 만든 표(tools/gen_tables.py). 절기: 1919-12-01 00:00 UTC 부터 분. 음력: 설까지 날수.윤달.달 길이
const T_JIE="7y2 -132 -11w -qs -8h cf ua 140 12m qo 7l -d5 -u4 -131 -11v -qs -8h ce u8 13x 12j qm 7k -d7 -u3 -12z -11s -qp -8h ce u8 13y 12n qo 7m -d5 -u3 -132 -11v -qt -8j cb u7 13z 12p qs 7p -d4 -u4 -134 -11x -qv -8k cc u7 13y 12q qs 7q -d4 -u5 -135 -11x -qu -8j cf u9 140 12p qs 7q -d2 -u3 -133 -11x -qv -8n c9 u5 13v 12l qr 7s -cy -ty -12z -11w -qx -8p c6 u3 13w 12o qt 7t -cz -u0 -130 -11w -qw -8n c7 u5 13y 12q qu 7r -d2 -u1 -130 -11u -qu -8m c8 u2 13s 12k qq 7q -d1 -u0 -12y -11t -qr -8l c9 u2 13t 12k qq 7s -cy -ty -130 -11w -qw -8n c9 u3 13v 12m qr 7t -cy -tz -130 -11x -qx -8o c8 u4 13v 12n qq 7q -d1 -u1 -130 -11v -qv -8m cb u6 13y 12p qq 7q -d2 -u1 -130 -11t -qv -8n c6 u1 13u 12n qr 7s -cz -tz -130 -11u -qw -8p c5 u1 13v 12p qv 7v -cz -u2 -133 -11z -qx -8n c8 u6 13y 12s qx 7u -cy -u2 -133 -11z -qz -8o c9 u3 13u 12m qt 7v -cx -ty -130 -11x -qy -8q c5 u3 13v 12p qu 7w -cu -tv -12z -11z -r1 -8u c3 u2 13x 12s qy 7y -cu -tw -12y -11x -r1 -8u c0 tz 13v 12q qx 7w -cw -ty -12z -11v -qx -8q c4 u0 13v 12q qx 7x -cv -tx -12z -11u -qx -8q c2 tx 13q 12l qv 7z -cs -tt -12x -11w -qy -8t c1 tx 13r 12n qv 7y -cs -tv -12z -11x -r0 -8r c5 u2 13w 12q qw 7w -cv -tw -12z -11w -qy -8r c4 tz 13t 12l qs 7u -cw -tv -12x -11t -qw -8r c1 tz 13t 12o qu 7x -cv -tw -12z -11x -qz -8t c2 tz 13w 12s qz 7z -cu -tx -131 -11z -r1 -8u c2 tz 13u 12q qy 7y -cu -ty -132 -11z -r1 -8s c4 u1 13w 12q qy 80 -cs -tw -12z -11z -r3 -8w c0 tx 13t 12p qy 81 -cp -tr -12x -11y -r3 -8z bv tv 13s 12q r0 81 -cq -tu -12x -11y -r3 -8x by tx 13w 12t r2 81 -cr -tv -12z -11x -r1 -8u by tv 13q 12n qx 80 -cq -tt -12x -11v -qz -8v by tu 13p 12n qy 82 -cn -ts -12x -11z -r4 -8x by tw 13u 12r r1 83 -co -tr -12y -11z -r5 -8y by tx 13t 12p qy 80 -cr -tt -12x -11w -r2 -8w by ty 13u 12r qz 81 -cr -tt -12x -11w -r1 -8y bw tu 13s 12r r1 83 -co -tr -12x -11x -r2 -8z bv ts 13r 12r r3 85 -cp -tu -130 -120 -r4 -8x by tx 13v 12u r4 87 -co -tt -130 -122 -r4 -8y by tw 13s 12o r0 85 -cm -tp -12w -11z -r5 -90 bu tt 13r 12q r0 86 -ck -tn -12w -11z -r8 -93 bs tt 13v 12u r6 87 -cl -to -12w -11y -r6 -93 bs ts 13r 12r r2 85 -cn -tr -12w -11x -r2 -8z bu tr 13q 12r r2 86 -cl -tq -12x -11x -r4 -90 bt tr 13o 12p r2 88 -cj -tm -12v -11y -r6 -92 br tq 13o 12p r2 86 -cl -tp -12w -120 -r6 -92 bu tu 13u 12s r3 86 -cm -tq -12w -11z -r5 -91 bu ts 13s 12p r0 85 -cn -tp -12u -11x -r5 -91 br tp 13q 12q r3 87 -cl -tq -12x -121 -r7 -94 br ts 13t 12w r9 8c -cj -tq -12z -123 -r9 -94 br ts 13s 12s r6 8a -ck -tp -12z -122 -r8 -94 br ts 13r 12t r5 8b -cg -tn -12v -121 -ra -97 bo tp 13q 12t r7 8d -ce -ti -12s -120 -ra -9a bl tm 13o 12t r7 8c -cg -tm -12u -11z -r8 -97 bn to 13r 12u r9 8d -cg -tn -12v -11z -r6 -93 bp tn 13n 12p r5 8b -cf -tk -12t -11x -r6 -94 bp tl 13l 12o r3 8c -ce -tj -12t -121 -r9 -97 bo tp 13r 12t r8 8d -ce -tk -12u -121 -ra -96 bo tr 13r 12s r3 89 -ci -tm -12t -11z -r7 -95 bp tp 13q 12s r5 8a -cj -tm -12t -11z -r7 -97 bm tn 13q 12u r9 8d -cf -tl -12u -120 -ra -98 bm tm 13o 12u r9 8e -cg -tn -12y -123 -rb -98 bo tp 13r 12w rb 8g -ce -tn -12y -124 -rd -97 bo to 13q 12s r8 8f -cd -ti -12t -121 -rd -9b bk tk 13o 12s r8 8f -cb -th -12t -122 -rf -9f bh tk 13r 12x re 8j -cb -tj -12t -122 -rd -9d bi tk 13p 12u rb 8g -cd -tk -12t -120 -ra -99 bj ti 13l 12s r9 8g -ca -ti -12t -120 -rc -9b bh ti 13l 12t ra 8k -c8 -te -12r -121 -rd -9c bh ti 13m 12r r9 8h -ca -th -12s -122 -rd -9c bj tk 13p 12u ra 8g -cb -ti -12s -121 -rb -9b bk tk 13o 12t r9 8f -cb -th -12r -11y -ra -9b bh ti 13l 12s ra 8h -ca -ti -12u -122 -re -9d bh tj 13q 12y rg 8l -c8 -tj -12w -124 -rf -9d bj tm 13q 12w rc 8k -c9 -ti -12v -123 -rf -9d bi tl 13n 12u rc 8j -c7 -tf -12s -122 -rh -9h bd th 13o 12x rf 8n -c5 -tb -12q -121 -rg -9i bb tf 13n 12w rf 8l -c7 -tg -12r -122 -re -9g bd tg 13m 12w rf 8m -c7 -tg -12t -121 -re -9d bg tg 13k 12s rd 8m -c5 -td -12q -121 -rd -9f be tf 13i 12q rb 8l -c4 -td -12r -124 -rh -9i bd th 13n 12v rf 8o -c5 -td -12r -124 -rh -9i be tj 13o 12w rc 8j -c7 -tf -12r -121 -rf -9g be tg 13m 12t rd 8j -c8 -te -12r -121 -rf -9i ba td 13l 12x rh 8p -c3 -td -12s -123 -rh -9i ba te 13m 12w rh 8p -c4 -tf -12u -126 -ri -9i bc tg 13m 12w rh 8q -c3 -te -12t -125 -rj -9j bc tf 13l 12v rg 8p -c1 -t9 -12o -122 -rj -9l b9 tc 13k 12u rf 8o -c1 -t9 -12o -123 -rk -9n b6 tb 13m 12y rk 8s -c1 -tb -12q -123 -ri -9k b9 td 13m 12x rh 8q -c3 -tc -12q -122 -rf -9i bb tc 13j 12s rf 8p -c1 -ta -12q -122 -ri -9k b7 tb 13j 12u ri 8t -bx -t8 -12o -124 -rj -9m b9 tc 13l 12w ri 8q -c1 -tb -12q -123 -rj -9m ba td 13m 12x rh 8p -c2 -tc -12q -123 -ri -9l b9 td 13l 12w ri 8q -c1 -ta -12p -122 -rh -9k b7 tb 13k 12w ri 8s -c0 -tb -12s -126 -rl -9o b7 ta 13l 130 rn 8w -bz -tb -12t -128 -rn -9o b8 te 13n 12z rl 8u -by -ta -12r -125 -rm -9o b7 tc 13k 12w ri 8t -bx -t7 -12o -124 -ro -9t b1 t7 13j 12y rm 8x -bu -t4 -12m -124 -rn -9s b1 t6 13j 130 rn 8v -bx -t7 -12p -123 -rl -9q b3 t7 13h 12w rl 8w -bx -t8 -12p -124 -rk -9o b4 t6 13g 12t rk 8w -bu -t5 -12m -122 -rk -9o b3 t7 13g 12s ri 8v -bu -t5 -12n -125 -ro -9r b3 t7 13j 12w rl 8w -bw -t6 -12o -124 -ro -9q b4 tb 13l 12y rk 8t -by -t8 -12n -123 -rk -9o b4 ta 13j 12w rk 8t -bz -t8 -12o -123 -rm -9r b0 t5 13i 12z ro 90 -bu -t6 -12p -126 -ro -9s b2 t7 13k 132 rq 90 -bv -t8 -12r -128 -rq -9s b3 ta 13j 12z ro 90 -bt -t6 -12q -128 -rq -9t b0 t7 13i 12y ro 90 -bp -t2 -12l -124 -rq -9v ay t4 13i 12z rn 91 -br -t2 -12m -125 -rr -9x aw t3 13i 130 rr 92 -br -t3 -12n -125 -rp -9u ay t4 13i 12y rp 91 -br -t4 -12m -124 -rm -9s b1 t4 13g 12u rm 8z -bq -t2 -12m -124 -rp -9v ax t1 13e 12w ro 92 -bo -sz -12l -125 -rr -9w ay t4 13i 12y rp 91 -bs -t3 -12m -125 -rp -9v az t5 13j 12x rn 8z -bt -t5 -12n -123 -rp -9u ax t2 13g 12x ro 90 -br -t2 -12m -123 -ro -9u ax t3 13g 12y rq 92 -bq -t3 -12p -128 -rs -9w aw t3 13h 130 rs 95 -bp -t3 -12q -129 -ru -9y ay t5 13j 130 rr 94 -bp -t2 -12n -127 -rt -9w ax t4 13i 12z rp 92 -bo -sz -12l -126 -ru -a2 ar sz 13f 130 rt 96 -bm -sx -12k -126 -rt -a2 ar sz 13h 132 rv 97 -bn -t2 -12m -126 -rs -9x au t1 13f 12z rs 96 -bn -t1 -12n -126 -rs -9x at sy 13c 12w rr 96 -bj -sx -12k -125 -rs -9z au t0 13e 12y rr 96 -bj -sx -12l -127 -rv -a1 as t1 13g 12z rt 96 -bm -sy -12l -127 -ru -a1 as t2 13h 130 rs 95 -bn -sz -12l -124 -rq -9y au t1 13g 130 rs 94 -bn -sz -12k -126 -rt -a2 aq sx 13d 130 rw 99 -bi -sy -12m -128 -rv -a3 ar sz 13g 133 ry 9a -bj -sz -12o -12a -rw -a1 at t2 13h 130 rv 98 -bi -sy -12m -128 -rx -a3 ap sx 13d 12y rt 99 -bg -st -12h -125 -rw -a5 an sw 13e 130 rw 9a -bh -sv -12j -126 -rw -a5 am sw 13d 131 rx 9b -bi -sx -12l -127 -rv -a3 ao sw 13c 12z rv 9a -bi -sw -12k -126 -rt -a0 ar sx 13c 12y rt 98 -bh -su",T_JIE0=23,T_LUN="1e.0.42j 12.0.56z r.5.aq3 1a.0.4h5 z.0.5as n.4.at1 17.0.3p2 w.0.50b m.2.853 14.0.42f t.6.8t2 1b.0.5ze 10.0.61x p.5.90p 18.0.4ad y.0.3p2 n.3.a0e 15.0.4z2 u.7.bal 1d.0.5n9 12.0.5sa q.6.bpm 19.0.5ex z.0.48d p.4.7dn 17.0.3ml w.0.4z1 l.2.baj 14.0.591 s.7.bkl 1b.0.5e2 10.0.5ed q.5.8gl 18.0.44b y.0.3mj n.3.9xz 16.0.46j u.8.ai3 1d.0.4gl 12.0.4h6 r.6.alm 19.0.59x z.0.43a o.4.aem 17.0.57b w.0.46f l.3.8x2 13.0.5ud t.7.8yd 1b.0.48a 10.0.52l q.5.865 19.0.432 x.0.572 m.4.bil 15.0.5r9 u.8.bl5 1c.0.5ec 11.0.5t6 r.6.a1m 1a.0.50b z.0.42j o.4.ae3 17.0.56z w.a.aq3 1e.0.4h1 13.0.4ic s.6.at1 1c.0.3p2 10.0.50b q.5.853 19.0.42f y.0.4ej m.3.8y2 14.0.61x u.8.90p 1d.0.4a5 12.0.3p2 r.5.9ym 1a.0.4z2 z.0.5na n.4.byt 16.0.5sa v.0.5ut l.2.8k5 13.0.48c s.7.ajf 1c.0.3ml 11.0.4z1 p.5.baj 18.0.591 x.0.5e2 m.3.ax6 14.0.5ed u.9.8fp 1d.0.43e 12.0.57f r.5.8d3 1a.0.46j z.0.591 o.4.as5 16.0.4h6 v.0.5at l.2.8fp 14.0.43a s.6.aem 1b.0.57b 11.0.46f q.5.8x2 17.0.5ub x.0.4a2 m.3.aju 15.0.50t u.b.865 1d.0.432 12.0.571 r.6.bil 19.0.5r9 y.0.5si n.5.bpw 16.0.5ey v.0.50t l.2.863 14.0.42j t.7.adz 1b.0.56z 10.0.5d1 p.5.asl 18.0.4ic w.0.5ay",T_TZ=[[0,540],[14989860,600],[15139560,540],[15430500,600],[15662280,540],[15953220,600],[16186440,540],[16529220,600],[16710600,540],[18041220,510],[18631650,570],[18814470,510],[19180290,570],[19371750,510],[19684290,570],[19885830,510],[20208450,570],[20409990,510],[20732610,570],[20934150,510],[21256770,570],[21458310,510],[21927810,540],[35469660,600],[35691420,540],[35993820,600],[36215580,540]];

// 소리: Web Audio로 짧게 합성. 처음 누를 때 켜짐
const Snd = (function () {
  let ac = null, on = true, master = null;
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended' && !document.hidden) ac.resume();
    if (ac && musOn) musStart();
    return ac;
  }

  // ── 음악(데모 55, 12-23): 곳마다 다른 곡 열두 개. 모두 코드로 만든 소리(내려받은 것 없음)
  // 첫 두 마디는 어느 곡이든 골목 곡의 '솔미솔도' 를 그 곳 박자·음계로 바꿔 부름(한 게임의 곡으로 들리게)
  // 효과음과 따로 켜고 끔. 울림을 걸고 고음은 깎음
  let musOn = true, mus = null, musT = 0, musStep = 0, musTimer = null, musScene = 'menu', fev = 0;   // fev: 피버 중(12-21 손맛) 빠르고 밝게
  const BASE = 0.6;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const QL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m6: [0, 3, 7, 9], a9: [0, 4, 7, 14] };
  const NT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // 화음 이름 → [가운데 음들(솔3~파#4), 낮은 뿌리음]
  function chord(s) {
    const m = /^([A-G])([#b]?)(.*)$/.exec(s), r = NT[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const mid = QL[m[3]].map(i => { let x = 48 + r + i; while (x >= 67) x -= 12; while (x < 55) x += 12; return x; }).sort((a, b) => a - b);
    let b = 36 + r; while (b < 37) b += 12; while (b >= 49) b -= 12;
    return [mid, b, QL[m[3]]];
  }
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
  // 가락: 마디는 | 로 나누고 '계이름:길이'. ' 는 옥타브 위, , 는 아래, # b 는 반음, - 는 쉼
  function tune(str, key, sc) {
    return str.split('|').map(bar => { let p = 0; const o = [];
      for (const w of bar.trim().split(/\s+/)) { const [a, l] = w.split(':'), n = +l, m = /^([#b]?)([1-7])([',]*)$/.exec(a);
        if (m) o.push([p, n, key + sc[m[2] - 1] + (m[1] === '#' ? 1 : m[1] === 'b' ? -1 : 0) + 12 * [...m[3]].reduce((x, c) => x + (c === "'" ? 1 : -1), 0)]);
        p += n; }
      return o; });
  }
  // bpm = 4분음표, n = 한 마디 8분음 수, key = 으뜸음, ld = 가락 악기, cp = 반주, sw = 뒷박 늦추기, wet = 울림, g = 크기 맞춤
  const SONGS = {
    alley: { t: '골목의 첫 겨울', bpm: 76, n: 8, key: 65, sc: MAJ, ld: 'box', cp: 'soft', wet: 0.38, g: 1,
      a: ['F Dm Bb C F Am Bb C', "5:3 3:1 5:2 1':2|7:3 6:1 3:4|6:3 5:1 4:2 6:2|5:6 2:2|5:3 3:1 5:2 1':2|2':3 1':1 7:2 5:2|6:2 1':2 7:2 6:2|5:2 6:2 7:4"],
      a2: ['F Dm Bb C F Am Bb C', "5:3 3:1 5:2 1':2|7:3 6:1 3:4|6:3 5:1 4:2 6:2|5:6 2:2|5:3 3:1 5:2 1':2|3':3 2':1 1':2 7:2|6:2 1':2 3':2 2':2|2':6 7:2"],
      b: ['Dm Am Bb F Gm C F F', "1':2 7:2 6:3 3:1|5:2 7:2 3:4|4:2 6:2 1':3 7:1|5:8|6:2 4:2 2:2 4:2|5:3 6:1 7:2 2':2|1':3 7:1 5:4|3:8"],
      z: ['F Dm Bb C F Am Bb C', "5:3 3:1 5:2 1':2|7:3 6:1 3:4|6:3 5:1 4:2 6:2|5:6 2:2|5:3 3:1 5:2 1':2|2':3 1':1 7:2 5:2|6:3 5:1 4:4|4:3 3:1 2:4"], form: 'a a2 b z' },
    market: { t: '장터 한 바퀴', bpm: 112, n: 8, key: 62, sc: MAJ, ld: 'xylo', cp: 'oom', dr: 'mk', wet: 0.24, g: 1.42,
      a: ['D Bm7 G A7 D F#m G A7', "5:1 5:1 3:1 5:1 1':2 5:2|6:1 7:1 6:1 5:1 3:4|4:1 5:1 6:1 4:1 1':2 6:2|5:2 2:2 5:4|5:1 5:1 3:1 5:1 1':2 2':2|3':3 2':1 7:4|1':1 7:1 6:1 5:1 4:2 6:2|5:2 7:2 2':4"],
      z: ['D Bm7 G A7 D F#m A7 D', "5:1 5:1 3:1 5:1 1':2 5:2|6:1 7:1 6:1 5:1 3:4|4:1 5:1 6:1 4:1 1':2 6:2|5:2 2:2 5:4|5:1 5:1 3:1 5:1 1':2 2':2|3':3 2':1 7:4|5:1 6:1 5:1 4:1 2:2 7,:2|1:4 1':2 -:2"],
      b: ['G D A7 D G D E7 A7', "6:3 1':1 6:2 4:2|5:3 6:1 5:2 3:2|2:2 4:2 5:2 7:2|1':4 5:4|6:3 1':1 2':2 1':2|3':3 2':1 1':2 5:2|6:2 #4:2 6:2 1':2|7:4 2':2 -:2"], form: 'a z b z' },
    shop: { t: '창가 자리', bpm: 92, n: 8, key: 67, sc: MAJ, ld: 'vibe', cp: 'bossa', dr: 'shk', wet: 0.32, g: 1.14,
      a: ['GM7 Em7 Am7 D7 GM7 Bm7 Am7 D7', "5:3 3:1 5:2 1':2|7:3 6:1 3:4|6:2 5:2 4:2 6:2|5:4 -:2 2:2|5:3 3:1 5:2 1':2|2':3 7:1 5:4|1':2 6:2 4:2 3:2|2:6 -:2"],
      z: ['GM7 Em7 Am7 D7 GM7 Bm7 D7 GM7', "5:3 3:1 5:2 1':2|7:3 6:1 3:4|6:2 5:2 4:2 6:2|5:4 -:2 2:2|5:3 3:1 5:2 1':2|2':3 7:1 5:4|4:3 3:1 2:2 7,:2|1:6 -:2"],
      b: ['CM7 Bm7 Am7 GM7 CM7 Bm7 A7 D7', "3':3 2':1 1':2 7:2|2':3 1':1 7:2 5:2|1':3 7:1 6:2 4:2|7:4 5:4|6:2 1':2 3':4|2':4 7:2 5:2|6:2 1':2 2':2 3':2|2':6 -:2"], form: 'a z b z' },
    tokyo: { t: '도쿄의 밤길', bpm: 98, n: 8, key: 72, sc: MAJ, ld: 'vibe', cp: 'city', dr: 'bt', wet: 0.3, g: 1.15,
      a: ['FM7 G Em7 Am7 Dm7 G7 CM7 C7', "3:3 1:1 3:2 5:2|5:3 4:1 2:4|2:2 3:2 5:2 3:2|1:6 6,:2|6,:2 1:2 4:2 3:2|2:3 1:1 2:2 5:2|3:6 -:2|-:2 1:2 b7,:2 5,:2"],
      z: ['FM7 G Em7 Am7 Dm7 G7 CM7 CM7', "3:3 1:1 3:2 5:2|5:3 4:1 2:4|2:2 3:2 5:2 3:2|1:6 6,:2|6,:2 1:2 4:2 3:2|2:3 1:1 2:2 7,:2|1:8|-:4 5,:2 7,:2"],
      b: ['Am7 Em7 FM7 C Dm7 Em7 FM7 G7', "6:3 5:1 3:4|5:3 3:1 2:4|1:2 3:2 4:2 6:2|5:8|4:3 3:1 1:2 6,:2|2:2 3:2 5:4|6:4 5:2 3:2|2:6 -:2"], form: 'a z b z' },
    paris: { t: '파리의 세 박자', bpm: 126, n: 6, key: 69, sc: MIN, ld: 'acc', cp: 'waltz', wet: 0.28, g: 1.1,
      a: ['Am Am Dm Am E7 E7 Am E7', "5:3 3:1 5:2|1':4 7:2|6:3 5:1 4:2|3:4 1:2|2:3 3:1 4:2|5:4 2:2|3:3 2:1 1:2|#7,:4 2:2"],
      z: ['Am Am Dm Am E7 E7 Am Am', "5:3 3:1 5:2|1':4 7:2|6:3 5:1 4:2|3:4 1:2|2:3 3:1 4:2|5:2 4:2 2:2|1:6|1:4 -:2"],
      b: ['C G Dm Am F C E7 E7', "7:3 5:1 3:2|2:3 3:1 4:2|4:2 6:2 1':2|5:6|1':3 7:1 6:2|5:4 3:2|2:2 5:2 4:2|#7,:4 -:2"], form: 'a z b z b z' },
    ny: { t: '뉴욕 지하철 스윙', bpm: 108, n: 8, key: 70, sc: MAJ, ld: 'vibe', cp: 'walk', dr: 'br', sw: 0.3, wet: 0.22, g: 1.15,
      a: ['BbM7 Gm7 Cm7 F7 BbM7 Bb7 EbM7 F7', "5:3 3:1 5:2 1':2|6:2 5:1 3:5|6:3 5:1 4:2 2:2|5:3 6:1 5:2 2:2|3:3 2:1 3:2 5:2|b7:3 6:1 5:4|4:2 6:2 1':2 6:2|5:4 2:2 -:2"],
      z: ['BbM7 Gm7 Cm7 F7 BbM7 Bb7 F7 BbM7', "5:3 3:1 5:2 1':2|6:2 5:1 3:5|6:3 5:1 4:2 2:2|5:3 6:1 5:2 2:2|3:3 2:1 3:2 5:2|b7:3 6:1 5:4|4:2 3:2 2:2 7,:2|1:6 -:2"],
      b: ['EbM7 Dm7 Cm7 BbM7 EbM7 Dm7 C7 F7', "1':3 6:1 4:4|7:3 5:1 3:4|6:3 4:1 2:4|3:2 5:6|1':3 7:1 1':2 2':2|7:4 5:4|6:2 1':2 7:2 6:2|5:6 -:2"], form: 'a z b z' },
    sky: { t: '구름 위 비행선', bpm: 84, n: 8, key: 64, sc: MAJ, ld: 'flute', cp: 'harp', wet: 0.5, g: 0.64,
      a: ['Ea9 B A E C#m7 B A B', "5:3 3:1 5:2 1':2|2':4 7:4|1':3 7:1 6:4|5:8|3':3 2':1 1':4|2':3 1':1 7:4|6:2 1':2 3':4|2':8"],
      z: ['Ea9 B A E C#m7 B A Ea9', "5:3 3:1 5:2 1':2|2':4 7:4|1':3 7:1 6:4|5:8|3':3 2':1 1':4|2':3 1':1 7:4|6:2 7:2 1':2 2':2|1':8"],
      b: ['A B G#m7 C#m7 A E F#m7 B', "3':4 1':4|2':4 5':4|5':3 4':1 3':2 2':2|1':8|1':2 2':2 3':4|5':4 3':4|2':3 1':1 6:4|7:8"], form: 'a z b z' },
    sea: { t: '바닷속 물결', bpm: 66, n: 6, key: 63, sc: MAJ, ld: 'kal', cp: 'wave', wet: 0.62, g: 0.96,
      a: ['Eb Cm7 Ab Bb Eb Gm7 Ab Bb', "5:2 3:1 1':3|7:2 6:1 3:3|6:2 5:1 4:3|5:3 2:3|5:2 3:1 1':3|2':2 1':1 7:3|1':2 6:1 4:3|5:5 -:1"],
      z: ['Eb Cm7 Ab Bb Eb Gm7 Bb Eb', "5:2 3:1 1':3|7:2 6:1 3:3|6:2 5:1 4:3|5:3 2:3|5:2 3:1 1':3|2':2 1':1 7:3|4:2 3:1 2:3|1:6"],
      b: ['Cm7 Gm7 Ab Eb Fm7 Gm7 Ab Bb', "3':3 1':3|2':2 1':1 5:3|1':2 2':1 1':3|5:6|4:2 6:1 1':3|2':3 5:3|3':2 2':1 1':3|2':6"], form: 'a z b z' },
    volc: { t: '화산 섬 북소리', bpm: 108, n: 8, key: 62, sc: MIN, ld: 'mar', cp: 'tom', dr: 'tm', wet: 0.3, g: 1.36,
      a: ['Dm Dm Bb C Dm F Gm A7', "1':3 5:3 3:2|5:1 5:1 4:1 3:1 1:4|1':3 6:3 4:2|4:1 4:1 2:1 4:1 7:4|1':3 5:3 3:2|3':3 7:3 5:2|6:1 6:1 5:1 4:1 1':4|5:4 #7:4"],
      z: ['Dm Dm Bb C Dm F A7 Dm', "1':3 5:3 3:2|5:1 5:1 4:1 3:1 1:4|1':3 6:3 4:2|4:1 4:1 2:1 4:1 7:4|1':3 5:3 3:2|3':3 7:3 5:2|5:1 5:1 4:1 2:1 #7,:4|1:4 1':2 -:2"],
      b: ['Bb C Am Dm Bb C Gm A7', "3':3 1':3 6:2|2':3 7:3 4:2|7:3 5:3 2:2|3:2 5:2 1':4|3':1 3':1 2':1 1':1 6:4|2':1 2':1 1':1 7:1 4:4|4:2 6:2 1':2 4':2|2':4 #7:4"], form: 'a z b z' },
    moon: { t: '달의 낮잠', bpm: 62, n: 8, key: 72, sc: MAJ, ld: 'glass', cp: 'pad', wet: 0.7, g: 0.88,
      a: ['CM7 Em7 FM7 Fm6 CM7 Am7 FM7 G', "5,:3 3,:1 5,:2 1:2|7,:6 5,:2|3:4 1:4|1:4 b6,:4|5,:3 3,:1 5,:2 1:2|3:6 5:2|6:4 5:2 3:2|2:8"],
      z: ['CM7 Em7 FM7 Fm6 CM7 Am7 Dm7 CM7', "5,:3 3,:1 5,:2 1:2|7,:6 5,:2|3:4 1:4|1:4 b6,:4|5,:3 3,:1 5,:2 1:2|3:6 5:2|4:4 3:2 1:2|1:8"],
      b: ['FM7 Em7 Dm7 CM7 FM7 Em7 Ab G', "6:6 5:2|5:4 2:4|4:6 3:2|3:8|1':6 6:2|7:4 5:4|b6:4 b3:4|5:4 2:4"], form: 'a z b z' },
    space: { t: '별 사이 항해', bpm: 116, n: 8, key: 64, sc: MIN, ld: 'syn', cp: 'seq', dr: 'bt', wet: 0.4, g: 0.9,
      a: ['Em7 CM7 G D Em7 Am7 CM7 D', "5:3 3:1 5:2 1':2|3':4 1':4|7:3 5:1 3:4|2:4 4:2 7:2|5:3 3:1 5:2 1':2|3':3 1':1 4:4|6:2 1':2 3':2 5':2|4':4 2':4"],
      z: ['Em7 CM7 G D Em7 Am7 D Em7', "5:3 3:1 5:2 1':2|3':4 1':4|7:3 5:1 3:4|2:4 4:2 7:2|5:3 3:1 5:2 1':2|3':3 1':1 4:4|2':2 1':2 7:2 2':2|1':8"],
      b: ['CM7 D Bm7 Em7 CM7 D Am7 Bm7', "5':4 3':4|4':3 3':1 2':4|2':2 7:2 5:4|1':8|5':2 6':2 5':2 3':2|4':4 2':4|1':2 6:2 4:4|5:4 2':4"], form: 'a z b z' },
    gal: { t: '은하 나루 축제', bpm: 92, n: 8, key: 65, sc: MAJ, ld: 'duo', cp: 'grand', dr: 'shk', tw: 1, wet: 0.48, g: 0.52,
      a: ['F C Dm Am Bb F Gm7 C', "5:3 3:1 5:2 1':2|7:3 1':1 2':4|3':3 2':1 1':4|7:4 5:4|6:3 5:1 4:2 6:2|5:3 3:1 1':4|1':2 2':2 1':2 6:2|5:4 2':4"],
      z: ['F C Dm Am Bb F C F', "5:3 3:1 5:2 1':2|7:3 1':1 2':4|3':3 2':1 1':4|7:4 5:4|6:3 5:1 4:2 6:2|5:3 3:1 1':4|2':3 1':1 7:2 2':2|1':8"],
      b: ['Bb C Am7 Dm7 Bb C F C7', "4':3 3':1 1':4|2':3 3':1 5':4|5':3 3':1 2':4|3':4 1':4|4':2 3':2 1':2 6:2|7:2 1':2 2':4|3':4 5':4|4':3 2':1 7:4"], form: 'a z b z' },
  };
  // 곳 → 곡
  const SONGAT = { alley: 'alley', school: 'alley', station: 'alley', market: 'market', fest: 'market', rest: 'market', shop: 'shop', dept: 'shop', tokyo: 'tokyo', paris: 'paris', ny: 'ny', sky: 'sky', sea: 'sea', volc: 'volc', moon: 'moon', space: 'space', gal: 'gal' };
  for (const k in SONGS) { const s = SONGS[k]; s.id = k; s.bars = [];
    for (const f of s.form.split(' ')) { const [c, m] = s[f], cs = c.split(' '), ms = tune(m, s.key, s.sc); cs.forEach((x, i) => s.bars.push({ c: chord(x), m: ms[i], cn: x, sec: f, i })); } }
  let song = SONGS.alley, songNext = null, plc = 'alley', pick = '';
  function impulse(a, sec) {
    const n = Math.floor(a.sampleRate * sec), b = a.createBuffer(2, n, a.sampleRate);
    for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    return b;
  }
  function musInit() {
    if (mus || !ac) return;
    const g = ac.createGain(); g.gain.value = 0;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; lp.Q.value = 0.4;
    const bus = ac.createGain(), dry = ac.createGain(), wet = ac.createGain(), verb = ac.createConvolver();
    verb.buffer = impulse(ac, 2.6); dry.gain.value = 0.8; wet.gain.value = song.wet; bus.gain.value = song.g;
    bus.connect(dry); bus.connect(verb); verb.connect(wet); dry.connect(lp); wet.connect(lp); lp.connect(g); g.connect(ac.destination);
    mus = { g, bus, wet };
  }
  function v(type, f, t, vol, att, dur, filt) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + att + dur);
    if (filt) { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = filt; o.connect(lp); lp.connect(g); } else o.connect(g);
    g.connect(mus.bus); o.start(t); o.stop(t + att + dur + 0.05);
  }
  // 이어지는 소리(피리·아코디언·바탕음): 올라가 hold 동안 머물다 사라짐. vb = 떨림 깊이
  function vh(type, f, t, vol, att, hold, rel, filt, vb) {
    const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(), e = t + att + hold; o.type = type; o.frequency.value = f;
    if (vb) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * vb, t + att + 0.25); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(e + rel + 0.05); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.linearRampToValueAtTime(vol * 0.75, e); g.gain.exponentialRampToValueAtTime(0.0001, e + rel);
    lp.type = 'lowpass'; lp.frequency.value = filt || 2400; o.connect(lp); lp.connect(g); g.connect(mus.bus); o.start(t); o.stop(e + rel + 0.05);
  }
  const box = (m, t, vol, dur) => { const f = mtof(m); v('sine', f, t, vol, 0.006, dur); v('sine', f * 2, t, vol * 0.22, 0.004, dur * 0.45); v('sine', f * 3.01, t, vol * 0.06, 0.003, dur * 0.2); };
  const piano = (m, t, vol, dur) => v('triangle', mtof(m), t, vol, 0.025, dur, 1300);
  const bass = (m, t, vol, dur) => { const f = mtof(m); v('sine', f, t, vol, 0.03, dur); v('triangle', f * 2, t, vol * 0.25, 0.03, dur * 0.6, 900); };
  // 가락 악기: (음, 때, 길이 초)
  const LD = {
    box: (m, t, d) => box(m, t, 0.085, Math.max(0.7, d * 1.7)),
    xylo: (m, t, d) => { const f = mtof(m + 12); v('sine', f, t, 0.075, 0.003, 0.34); v('sine', f * 3, t, 0.02, 0.002, 0.09); v('sine', f / 2, t, 0.03, 0.004, 0.22); },
    vibe: (m, t, d) => { const f = mtof(m); v('sine', f, t, 0.085, 0.006, Math.max(0.6, d * 1.5)); v('sine', f * 4, t, 0.011, 0.003, 0.28); v('sine', f * 2, t, 0.012, 0.005, d); },
    acc: (m, t, d) => { const f = mtof(m), h = Math.max(0.04, d * 0.72); vh('triangle', f, t, 0.042, 0.05, h, 0.12, 2200, 0.003); vh('triangle', f * 1.007, t, 0.032, 0.06, h, 0.12, 2200); vh('sine', f * 2, t, 0.014, 0.06, h, 0.1, 3000); },
    flute: (m, t, d) => { const f = mtof(m), h = Math.max(0.05, d * 0.7); vh('sine', f, t, 0.07, 0.07, h, 0.3, 3000, 0.005); vh('triangle', f, t, 0.016, 0.09, h, 0.24, 1600, 0.005); },
    kal: (m, t, d) => { const f = mtof(m); v('sine', f, t, 0.09, 0.004, Math.max(0.8, d * 1.4)); v('sine', f * 2.9, t, 0.012, 0.002, 0.12); v('sine', f / 2, t, 0.025, 0.006, 0.5); },
    mar: (m, t, d) => { const f = mtof(m); v('sine', f, t, 0.11, 0.004, 0.42); v('sine', f * 4, t, 0.016, 0.002, 0.08); v('triangle', f / 2, t, 0.03, 0.005, 0.2, 700); },
    glass: (m, t, d) => { const f = mtof(m); v('sine', f, t, 0.075, 0.02, Math.max(1.6, d * 1.6)); v('sine', f * 1.003, t, 0.03, 0.05, Math.max(1.6, d * 1.6)); v('sine', f * 2.76, t, 0.007, 0.004, 0.9); },
    syn: (m, t, d) => { const f = mtof(m), h = Math.max(0.05, d * 0.66); vh('triangle', f, t, 0.055, 0.02, h, 0.22, 1900, 0.004); vh('sine', f / 2, t, 0.02, 0.03, h, 0.2, 1200); },
    duo: (m, t, d) => { box(m, t, 0.07, Math.max(0.7, d * 1.7)); LD.flute(m, t, d); },
  };
  // 두드리는 소리: 장사 중일 때만(화산 섬 북은 늘)
  let nz = null;
  function shk(t, vol, dur, f) {
    if (!nz || nz.a !== ac) { const b = ac.createBuffer(1, ac.sampleRate * 0.3 | 0, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; nz = { a: ac, b }; }
    const s = ac.createBufferSource(), g = ac.createGain(), bp = ac.createBiquadFilter(); s.buffer = nz.b; bp.type = 'bandpass'; bp.frequency.value = f || 3200; bp.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(bp); bp.connect(g); g.connect(mus.bus); s.start(t); s.stop(t + dur + 0.02);
  }
  function tom(t, vol, f) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(mus.bus); o.start(t); o.stop(t + 0.34);
  }
  const DR = {
    mk: (b, t, p) => { if (!p) return; if (b % 4 === 0) tom(t, 0.075, 74); if (b % 4 === 2) shk(t, 0.02, 0.07); },
    shk: (b, t, p) => { if (p) shk(t, b === 3 || b === 6 || b === 0 ? 0.016 : 0.008, 0.05); },
    bt: (b, t, p) => { if (!p) return; if (b % 4 === 0) tom(t, 0.075, 66); if (b % 4 === 2) shk(t, 0.018, 0.09, 2400); },
    br: (b, t, p) => { if (p && b % 2 === 0) shk(t, b % 4 === 2 ? 0.02 : 0.01, b % 4 === 2 ? 0.16 : 0.08, 2600); },
    tm: (b, t, p) => { const k = p ? 1 : 0.6; if (b === 0) tom(t, 0.12 * k, 70); if (b === 3) tom(t, 0.085 * k, 98); if (b === 6) tom(t, 0.095 * k, 84); if (p && b === 5) tom(t, 0.04, 120); },
  };
  // 반주: (마디 안 8분음 b, 때, 화음 음들, 뿌리음, 8분음 길이, 다음 뿌리음, 뒤 절인지)
  const CP = {
    soft: (b, t, c, r, e, nx, full) => { if (b === 0) { c.forEach((m, i) => piano(m, t + i * 0.018, 0.045, 2.6)); bass(r, t, 0.13, 2.4); } if (b === 4) { bass(r + 7, t, 0.07, 1.4); if (full) c.forEach((m, i) => piano(m, t + i * 0.02, 0.028, 1.6)); } if (full && b % 2 === 1) box(c[(b >> 1) % 3] + 12, t, 0.022, 0.6); },
    oom: (b, t, c, r, e) => { if (b === 0) bass(r, t, 0.15, 0.5); if (b === 4) bass(r + (r > 43 ? -5 : 7), t, 0.12, 0.45); if (b === 2 || b === 6) c.forEach(m => piano(m, t, 0.034, 0.3)); },
    bossa: (b, t, c, r, e, nx, full, bar) => { if (b === 0) bass(r, t, 0.13, e * 3); if (b === 3) bass(r + 7, t, 0.07, e); if (b === 4) bass(r + 7, t, 0.1, e * 3); if ((bar % 2 ? [1, 4, 6] : [0, 3, 6]).includes(b)) c.forEach((m, i) => piano(m, t + i * 0.008, 0.03, 0.75)); },
    city: (b, t, c, r, e) => { if (b === 0) bass(r, t, 0.13, e * 2.6); if (b === 3) bass(r, t, 0.09, e); if (b === 4) bass(r + 12, t, 0.07, e * 1.4); if (b === 6) bass(r + 7, t, 0.09, e * 1.8); if (b === 0 || b === 3 || b === 6) c.forEach((m, i) => piano(m, t + i * 0.006, b ? 0.026 : 0.034, b ? 0.6 : 1.0)); },
    waltz: (b, t, c, r, e) => { if (b === 0) bass(r, t, 0.14, e * 2.4); if (b === 2 || b === 4) c.forEach(m => piano(m, t, 0.032, 0.34)); },
    walk: (b, t, c, r, e, nx, full, bar, q) => { if (b % 2 === 0) bass(b === 0 ? r : b === 2 ? r + q[1] : b === 4 ? r + 7 : (nx > r ? nx - 1 : nx + 1), t, b === 0 ? 0.13 : 0.1, e * 1.9); if (b === 3 || (b === 7 && bar % 2)) c.forEach(m => piano(m, t, 0.032, 0.3)); },
    harp: (b, t, c, r, e) => { if (b === 0) { bass(r, t, 0.12, e * 7); c.forEach(m => vh('sine', mtof(m), t, 0.014, 0.5, e * 5, e * 2, 1600)); } const u = [0, 1, 2, 3, 4, 5, 4, 2][b], L = c.length; box(c[u % L] + 12 * (u / L | 0) , t, 0.03, 1.1); },
    wave: (b, t, c, r, e) => { if (b === 0) { bass(r, t, 0.13, e * 5); c.slice(0, 3).forEach(m => vh('sine', mtof(m), t, 0.016, 0.4, e * 3.4, e * 2, 1200)); } const u = [0, 1, 2, 3, 2, 1][b], L = c.length; v('sine', mtof(c[u % L] + 12 * (u / L | 0)), t, 0.034, 0.02, 0.9); },
    tom: (b, t, c, r, e) => { if (b === 0 || b === 3 || b === 6) { c.forEach(m => v('triangle', mtof(m), t, b ? 0.024 : 0.034, 0.006, 0.26, 1500)); bass(b === 6 ? r + 7 : r, t, b ? 0.08 : 0.13, 0.4); } },
    pad: (b, t, c, r, e) => { if (b === 0) { bass(r, t, 0.11, e * 7.5); c.forEach((m, i) => vh('sine', mtof(m), t + i * 0.05, 0.024, 0.9, e * 5, e * 3, 1400)); } if (b === 5) v('sine', mtof(c[c.length - 1] + 24), t, 0.012, 0.03, 1.8); },
    seq: (b, t, c, r, e) => { const L = c.length, u = [0, 2, 1, 3, 2, 4, 3, 1][b]; v('triangle', mtof(c[u % L] + 12 * (u / L | 0)), t, 0.042, 0.004, 0.24, 1500); if (b % 4 === 0) bass(r, t, 0.13, e * 3); if (b === 6) bass(r + 12, t, 0.05, e); if (b === 0) c.forEach(m => vh('sine', mtof(m), t, 0.012, 0.3, e * 5, e * 2, 1200)); },
    grand: (b, t, c, r, e) => { if (b === 0) { bass(r, t, 0.13, e * 4); c.forEach((m, i) => { piano(m, t + i * 0.015, 0.036, 2); vh('sine', mtof(m), t, 0.012, 0.4, e * 5, e * 2, 1500); }); } if (b === 4) bass(r + 7, t, 0.09, e * 3.4); const L = c.length, u = [0, 1, 2, 3, 4, 3, 2, 1][b]; box(c[u % L] + 12 * (u / L | 0), t, 0.02, 0.7); },
  };
  const e8 = () => 30 / song.bpm;
  function musBeat(step, t) {
    const N = song.n, bi = Math.floor(step / N) % song.bars.length, b = step % N, bar = song.bars[bi], [c, r, q] = bar.c, e = e8(), t0 = t;
    const nx = song.bars[(bi + 1) % song.bars.length].c[1], full = bi >= 8 && bi < 24;
    if (song.sw && b % 2) t += song.sw * e;   // 뒷박 늦추기(스윙)
    CP[song.cp](b, t, c, r, e, nx, full, bi, q);
    if (song.dr) DR[song.dr](b, t, musScene === 'play');
    for (const [st, len, m] of bar.m) if (st === b) LD[song.ld](m, t, len * e);
    if (((song.id === 'alley' && bar.sec === 'b') || song.tw) && (step * 7 + bi * 3) % 13 === 0) box([24, 28, 31, 19][(step >> 3) % 4] + song.key, t, 0.018, 1.0);
    // 피버: 8분음마다 화음을 두 옥타브 위에서 반짝반짝 오르내림 + 박마다 낮은 베이스
    if (fev) { box(c[[0, 1, 2, 1][b % 4]] + 24, t0, 0.034, 0.32); if (b % 2 === 0) bass(r + 12, t0, 0.05, 0.22); }
  }
  function musTick() {
    if (!ac || !mus || !musOn || ac.state !== 'running' || songNext) return;
    if (musT < ac.currentTime) musT = ac.currentTime + 0.05;
    while (musT < ac.currentTime + 0.45) { musBeat(musStep, musT); musStep++; musT += e8() / (fev ? 1.4 : 1); }
  }
  // 다른 곳으로 가면 앞 곡을 잦아들게 하고 새 곡을 처음부터
  function setSong(k) {
    const s = SONGS[k] || SONGS.alley; if ((songNext || song) === s) return;
    if (!mus || !ac || !musOn || ac.state !== 'running') { songNext = null; song = s; musStep = 0; if (mus) { mus.wet.gain.value = s.wet; mus.bus.gain.value = s.g; } return; }
    const wait = !songNext; songNext = s; if (!wait) return;
    mus.g.gain.setTargetAtTime(0, ac.currentTime, 0.18);
    setTimeout(() => { song = songNext || song; songNext = null; musStep = 0; musT = 0; if (mus) { mus.wet.gain.value = song.wet; mus.bus.gain.value = song.g; } musGain(); }, 900);
  }
  function musGain() { if (songNext) return; if (mus && ac) mus.g.gain.setTargetAtTime(musOn ? BASE * (musScene === 'play' ? (fev ? 0.9 : 0.6) : 1) : 0, ac.currentTime, fev ? 0.1 : 0.4); }
  function musStart() {
    if (!ac) return; musInit(); musGain();
    if (!musTimer) musTimer = setInterval(musTick, 120);
  }
  // 점검용: 음악 몇 초를 소리 없이 만들어 크기·밝기를 잼(봇·gate 가 씀). id = 곡, play = 장사 중 반주까지, from = 몇 번째 마디부터
  async function musRender(sec, sfx, id, play, from, raw) {
    const old = [ac, mus, song, musScene, nz], oc = new OfflineAudioContext(1, Math.floor(44100 * sec), 44100);
    ac = oc; mus = null; if (id) song = SONGS[id]; musScene = play ? 'play' : 'menu'; musInit(); mus.g.gain.value = BASE;
    if (sfx) { master = oc.createGain(); master.gain.value = 0.5; master.connect(oc.destination); const ob = on; on = true; P[sfx](); on = ob; }
    else { let t = 0, k = (from || 0) * song.n; while (t < sec) { musBeat(k++, t); t += e8(); } }
    const pr = oc.startRendering(); [ac, mus, song, musScene, nz] = old; const buf = await pr;
    const x = buf.getChannelData(0); let sq = 0, pk = 0, d = 0, dsq = 0;
    for (let i = 0; i < x.length; i++) { sq += x[i] * x[i]; pk = Math.max(pk, Math.abs(x[i])); if (i) { const e = x[i] - x[i - 1]; dsq += e * e; } }
    const rms = Math.sqrt(sq / x.length);
    // 밝기: 차분 에너지 비율 → 대략적인 중심 주파수
    const cen = 44100 / (2 * Math.PI) * Math.sqrt(dsq / Math.max(sq, 1e-9));
    return Object.assign({ rms: +rms.toFixed(4), peak: +pk.toFixed(3), hz: Math.round(cen) }, raw ? { x } : {});
  }
  // 다른 앱으로 가면 소리를 멈추고, 돌아오면 이어서
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });
  // ── 효과음: 귀엽게(12-17 사용자 "가장 중요한 건 효과음, 귀여워야 돼"). 네모·톱니파 없이 둥근 소리만
  // 사인·세모파 '뿅'·실로폰·작은 종·'뀨' 목소리·물방울. 높은 소리는 7kHz 아래로 깎고 작은 울림을 얹음
  let sfxBus = null;
  function bus() {
    const a = ctx(); if (!a) return null;
    if (!sfxBus || sfxBus.a !== a) {
      const inp = a.createGain(), lp = a.createBiquadFilter(), dry = a.createGain(), wet = a.createGain(), cv = a.createConvolver();
      lp.type = 'lowpass'; lp.frequency.value = 7000; lp.Q.value = 0.5; cv.buffer = impulse(a, 0.8); wet.gain.value = 0.14;
      inp.connect(dry); inp.connect(cv); cv.connect(wet); dry.connect(lp); wet.connect(lp); lp.connect(master);
      sfxBus = { a, inp };
    }
    return sfxBus.inp;
  }
  const rn = () => 1 + (Math.random() * 2 - 1) * 0.04;   // 같은 소리도 높낮이 ±4%
  // 둥근 소리 하나. 주파수 f0 → f1 로 미끄러짐
  function blip(f0, f1, d, vol, at, type, att) {
    const a = ctx(); if (!a || !on) return; const o = bus();
    const t = a.currentTime + (at || 0), os = a.createOscillator(), g = a.createGain();
    os.type = type || 'sine'; os.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) os.frequency.exponentialRampToValueAtTime(f1, t + d * 0.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (att || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    os.connect(g); g.connect(o); os.start(t); os.stop(t + d + 0.03);
  }
  // 실로폰: 기본음 + 빨리 사라지는 배음
  function mallet(f, d, vol, at) { blip(f, f, d, vol, at, 'sine', 0.003); blip(f * 2, f * 2, d * 0.4, vol * 0.12, at, 'sine', 0.003); blip(f * 4, f * 4, d * 0.16, vol * 0.16, at, 'sine', 0.002); }
  // 작은 종
  function bell(f, d, vol, at) { blip(f, f, d, vol, at, 'sine', 0.002); blip(f * 2.76, f * 2.76, d * 0.5, vol * 0.28, at, 'sine', 0.002); blip(f * 5.4, f * 5.4, d * 0.22, vol * 0.1, at, 'sine', 0.002); }
  // '뀨' 목소리: 위로 휘었다 내려옴 + 떨림. up < 1 이면 아래로(삐짐)
  function chirp(f, d, vol, at, up) {
    const a = ctx(); if (!a || !on) return; const o = bus();
    const t = a.currentTime + (at || 0), os = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain(), lp = a.createBiquadFilter();
    const k = up == null ? 1.35 : up;
    os.type = 'triangle'; os.frequency.setValueAtTime(f, t); os.frequency.exponentialRampToValueAtTime(f * k, t + d * 0.45); os.frequency.exponentialRampToValueAtTime(f * (k > 1 ? 1.08 : 0.82), t + d);
    lfo.frequency.value = 21; lg.gain.value = f * 0.03; lfo.connect(lg); lg.connect(os.frequency);
    lp.type = 'lowpass'; lp.frequency.value = f * 4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, t + d * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    os.connect(lp); lp.connect(g); g.connect(o); os.start(t); lfo.start(t); os.stop(t + d + 0.03); lfo.stop(t + d + 0.03);
  }
  // 바람·물 소리: 걸러 낸 잡음, 가운데 주파수 f0 → f1
  function swish(d, vol, f0, f1, at, q) {
    const a = ctx(); if (!a || !on) return; const o = bus();
    const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const sr = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + (at || 0);
    f.type = 'bandpass'; f.Q.value = q || 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1 || f0, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    sr.buffer = b; sr.connect(f); f.connect(g); g.connect(o); sr.start(t); sr.stop(t + d + 0.02);
  }
  // ── 녹음 소리(12-20 사용자 "무료 효과음 파일 받아"): Kenney·OpenGameArt CC0, 공개 저작물(snd/CREDITS.md)
  // 처음 누를 때 불러옴. 못 불러오면(파일 없음·옛 브라우저) 합성 소리만 남
  const SF = { coin: ['coin1'], cute: ['cute01', 'cute02', 'cute04', 'cute05', 'cute06', 'cute07', 'cute08', 'cute10'], eat: ['eat1', 'eat2'], thud: ['thud'], found: ['found'], good: ['good'] };
  const GAIN = { flip: 0.45, coin: 2.2, coins: 1.3, cute: 0.5, eat: 0.55, wipe: 1.4, thud: 0.35, found: 0.5, mission: 0.5, good: 0.5, dayend: 0.5, register: 0.4 };
  const BUF = {}; let loading = false;
  function loadAll() {
    if (loading || !ac) return; loading = true;
    // XHR: 웹(https)·앱(capacitor)·점검(file://) 어디서나 읽힘
    const get = u => window.PKB && window.PKB[u] ? Promise.resolve(window.PKB[u]) : new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'arraybuffer'; x.onload = () => (x.status === 200 || (x.status === 0 && x.response && x.response.byteLength)) ? res(x.response) : rej(x.status); x.onerror = rej; x.send(); });
    for (const k in SF) SF[k].forEach((n, i) => get('snd/' + n + '.ogg')
      .then(b => new Promise((res, rej) => ac.decodeAudioData(b, res, rej))).then(buf => { (BUF[k] = BUF[k] || [])[i] = buf; }).catch(() => {}));
  }
  const has = k => (BUF[k] || []).some(Boolean);
  function samp(k, vol, rate, at) {
    const a = ctx(); if (!a || !on || !has(k)) return false;
    const L = BUF[k].filter(Boolean), s = a.createBufferSource(), g = a.createGain();
    s.buffer = L[Math.random() * L.length | 0]; s.playbackRate.value = (rate || 1) * rn();
    g.gain.value = (vol == null ? 1 : vol) * (GAIN[k] || 1); s.connect(g); g.connect(master); s.start(a.currentTime + (at || 0)); return true;
  }
  // 굽는 소리: 판에 반죽이 있는 동안 치익 되풀이. 굽는 칸이 많을수록 조금 크게
  let sz = null;
  function sizzle(n) {
    if (!ac || !has('sizzle')) return;
    const want = on && n > 0 && !document.hidden ? Math.min(0.2, 0.07 + 0.022 * n) : 0;
    if (!sz) {
      if (!want) return;
      const s = ac.createBufferSource(), g = ac.createGain(), hp = ac.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 700; s.buffer = BUF.sizzle[0]; s.loop = true; g.gain.value = 0.0001;
      s.connect(hp); hp.connect(g); g.connect(master); s.start(); sz = { g, v: 0 };
    }
    if (Math.abs(sz.v - want) > 0.004) { sz.g.gain.setTargetAtTime(Math.max(0.0001, want), ac.currentTime, want > sz.v ? 0.12 : 0.3); sz.v = want; }
  }
  // 음 이름(다장조 5음): 도5 523 레 587 미 659 솔 784 라 880 / 도6 1047 미6 1319 솔6 1568 라6 1760 / 도7 2093
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];   // 도레미솔라 도레미솔라
  const P = {
    // 운세: 당길 때 빵 결 뜯기는 소리(살짝 → 크게), 갈라짐, 종이
    fiber: (v) => { const r = rn(); swish(0.07 + 0.05 * v, 0.05 + 0.06 * v, 1500 * r, 700 * r, 0, 1.1); blip((240 + 160 * v) * r, (200 + 90 * v) * r, 0.05, 0.05 + 0.05 * v, 0, 'triangle'); },
    crack: () => { for (let i = 0; i < 4; i++) swish(0.05, 0.12 - i * 0.02, 2600 - i * 350, 900, i * 0.028, 0.8); blip(300, 150, 0.09, 0.16, 0, 'triangle'); },
    tear: () => { for (let i = 0; i < 9; i++) swish(0.05 + Math.random() * 0.04, 0.15 - i * 0.012, 3000 - i * 180, 800, i * 0.024, 0.7); blip(420, 150, 0.16, 0.24, 0, 'triangle'); samp('thud', 1.1, 1.25, 0.02); blip(520, 1250, 0.13, 0.13, 0.13); mallet(1568, 0.2, 0.1, 0.2); },
    paper: () => { swish(0.34, 0.05, 1500, 4200, 0, 0.8); swish(0.2, 0.035, 3800, 2300, 0.3, 0.9); },
    gold: () => { [1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => mallet(f, 0.3, 0.11, i * 0.065)); bell(4186, 0.6, 0.05, 0.42); },
    tap: () => { const r = rn(); blip(1250 * r, 1000 * r, 0.07, 0.13, 0, 'sine', 0.003); },                                   // 톡
    teaDrip: k => { const v = Math.max(0, Math.min(1, k || 0)), r = rn(); blip((340 + 420 * v) * r, (520 + 640 * v) * r, 0.055, 0.075); },   // 찰수록 음이 올라가는 쪼르르
    teaNext: () => { mallet(880, 0.12, 0.14, 0); mallet(1175, 0.16, 0.13, 0.07); },
    teaOk: x => { bell(1047, 0.3, 0.12, 0); bell(1319, 0.34, 0.12, 0.07); if (x) bell(1760, 0.5, 0.12, 0.14); },
    pltDrop: (k, g) => { mallet([784, 988, 1175, 1319][k || 0] * (g >= 1 ? 1 : 0.94), 0.14, g >= 1 ? 0.16 : 0.12, 0.13); if (g >= 1) bell([1568, 1976, 2349, 2637][k || 0], 0.22, 0.06, 0.15); },   // 층이 오를수록 높은 음
    pltMiss: () => { blip(700, 300, 0.2, 0.12, 0.1); },
    teaSpill: () => { blip(620, 250, 0.16, 0.14); blip(420, 190, 0.18, 0.11, 0.09); },
    pour: () => { const r = rn(); blip(480 * r, 1050 * r, 0.07, 0.12); blip(620 * r, 1250 * r, 0.07, 0.1, 0.07); blip(760 * r, 1500 * r, 0.08, 0.09, 0.14); swish(0.26, 0.016, 900, 1700, 0, 2.2); },  // 쪼르르 물방울
    fill: () => { const r = rn(); blip(320 * r, 760 * r, 0.1, 0.22); },                                                       // 퐁
    flip: () => { const r = rn(); blip(430 * r, 1050 * r, 0.08, samp('flip', 1, 1.15) ? 0.1 : 0.17); mallet(1568 * r, 0.07, 0.05, 0.035); },   // 쇠틀 탁 + 뾱
    open: () => { mallet(784, 0.28, 0.1); mallet(1175, 0.32, 0.1, 0.08); },                                                 // 띠링(노릇)
    crisp: () => { bell(2637 * rn(), 0.22, 0.055); },                                                                       // 반짝(바삭)
    take: (n) => { const r = rn() * Math.pow(2, PENTA[Math.min(9, Math.max(0, (n | 0) - 1))] / 12); blip(700 * r, 1650 * r, 0.09, 0.17); mallet(2093 * r, 0.08, (n | 0) > 1 ? 0.07 : 0.045, 0.045); },   // 쏙(한 번 긋기에 여럿이면 도레미솔라로 올라감)
    perfect: (n) => { const k = Math.pow(2, PENTA[Math.min(9, Math.max(0, (n | 0) - 1))] / 12); blip(900, 2100, 0.06, 0.12); bell(2093 * k, 0.34, 0.09, 0.02); mallet(1568 * k, 0.18, 0.1, 0.02); mallet(3136 * k, 0.1, 0.035, 0.07); },   // 딱! 팅(이어서 딱이면 높아짐)
    multi: (n) => { [1047, 1319, 1568, 2093].forEach((f, i) => mallet(f, 0.18, 0.1, i * 0.045)); if (n >= 5) bell(4186, 0.3, 0.04, 0.2); },   // 한 번에 여럿: 도미솔도
    jackpot: () => { samp('coins', 1.1, 1); [1568, 2093, 2637, 3136].forEach((f, i) => mallet(f, 0.22, 0.09, 0.05 + i * 0.06)); bell(4186, 0.4, 0.04, 0.32); },   // 황금 붕어빵: 동전 와르르 + 또로로링
    tally: (n) => { samp('coins', 1, 1.05); [784, 988, 1175, 1568, 1976, 2349].slice(0, 3 + Math.min(3, n | 0)).forEach((f, i) => mallet(f, 0.2, 0.1, i * 0.07)); samp('coin', 0.9, 1.1, 0.45); },   // 피버 끝 정산: 동전 + 올라가는 음
    coin: () => { const s = samp('coin', 1, 1.05, 0.01); mallet(1319, 0.12, s ? 0.08 : 0.13); mallet(1760, 0.24, s ? 0.08 : 0.13, 0.07); bell(3520, 0.22, 0.03, 0.12); },   // 짤랑 + 또로링
    pay: () => { P.coin(); if (!samp('cute', 1, 1.05 + Math.random() * 0.25, 0.08)) chirp(880 * rn(), 0.2, 0.07, 0.05, 1.4); },   // 또로링 + 손님 목소리
    angry: () => { chirp(392, 0.3, 0.12, 0, 0.72); blip(262, 210, 0.14, 0.07, 0.24, 'triangle'); },                        // 흥!
    build: (k) => { samp('thud', 1.3, 0.9 + (k || 0) * 0.06, 0); mallet(523 + (k || 0) * 60, 0.16, 0.07, 0.03); },   // 12-22 공사 장면 뚝딱
    found: () => { if (samp('found')) return; [1047, 1319, 1568, 2093].forEach((f, i) => mallet(f, 0.3, 0.13, i * 0.08)); bell(4186, 0.4, 0.03, 0.34); chirp(1047, 0.22, 0.07, 0.4, 1.45); },
    burn: () => { swish(0.32, 0.05, 1900, 700, 0, 0.9); blip(660, 630, 0.12, 0.09, 0.06, 'triangle'); blip(523, 490, 0.2, 0.09, 0.19, 'triangle'); },  // 치익… 앗
    eat: () => { if (!samp('eat')) { blip(310, 180, 0.07, 0.15, 0, 'triangle'); blip(330, 190, 0.07, 0.15, 0.13, 'triangle'); } chirp(784, 0.18, 0.06, 0.28, 1.3); },  // 냠냠 뀨
    no: () => { blip(392, 310, 0.1, 0.11, 0, 'triangle'); blip(330, 262, 0.12, 0.09, 0.09, 'triangle'); },                  // 뿌웅
    star: (i) => { const f = [1047, 1319, 1568, 2093][(i | 0) % 4]; mallet(f, 0.36, 0.14); bell(f * 2, 0.3, 0.035, 0.02); },
    come: () => { bell(1760, 0.32, 0.06); bell(2349, 0.28, 0.045, 0.09); chirp(988 * rn(), 0.15, 0.04, 0.2, 1.3); },        // 딸랑 + 뀨?
    pick: () => { const r = rn(); blip(620 * r, 1250 * r, 0.07, 0.13); },                                                    // 뿅(들기)
    drop: () => { const r = rn(); blip(900 * r, 520 * r, 0.08, 0.1); },                                                     // 톡(내려놓기)
    trash: (n) => { swish(0.24, 0.06, 600, 1900, 0, 1.4); samp('thud', 1, 1, 0.26); blip(520, 230, 0.13, 0.2, 0.28); mallet(1568, 0.07, 0.05, 0.31); if (n > 2) blip(560, 250, 0.12, 0.14, 0.38); },  // 휙 퐁 딸깍
    wipe: () => { const r = rn(); if (!samp('wipe')) swish(0.22, 0.03, 2200, 3200, 0, 2); blip(1600 * r, 2300 * r, 0.06, 0.07, 0.02); blip(1800 * r, 2600 * r, 0.06, 0.06, 0.12); bell(3136, 0.18, 0.025, 0.22); },   // 행주 슥슥 반짝
    hurry: () => { for (const k of [0, 0.15]) { blip(784, 770, 0.1, 0.075, k, 'triangle'); blip(988, 970, 0.1, 0.06, k, 'triangle'); } },  // 빵빵(장난감 버스)
    mission: () => { if (samp('mission')) return; [784, 1047, 1319, 1568].forEach((f, i) => mallet(f, 0.26, 0.12, i * 0.07)); bell(3136, 0.35, 0.03, 0.28); },
    combo: (n) => { const k = Math.min(14, Math.max(0, (n | 0) - 1)), f = 784 * Math.pow(2, k / 7); mallet(f, 0.16, 0.09); if (n >= 3) bell(f * 2, 0.18, 0.03, 0.04); if (n >= 5 && n % 5 === 0) [1, 1.25, 1.5].forEach((m, i) => mallet(f * m, 0.2, 0.08, 0.06 + i * 0.06)); },   // 연속 n: 이어질수록 높아짐, 5·10명마다 화음
    dayend: () => { if (!samp('register')) P.coin(); samp('dayend', 1, 1, 0.9); },   // 장사 끝: 계산대 철컥 + 짧은 곡
  };
  return { play: (k, x) => { try { P[k] && P[k](x); } catch (e) {} }, unlock: () => { const a = ctx(); if (a) loadAll(); return a; }, sizzle: n => { try { sizzle(n); } catch (e) {} }, get loaded() { return Object.keys(SF).filter(has); }, get sizzleV() { return sz ? sz.v : 0; }, set: v => { on = v; }, get on() { return on; },
    // 곳 → 곡. pick(곡) 이면 그 곡만, pick('') 이면 다시 곳마다
    place: k => { plc = k; setSong(pick || SONGAT[k] || 'alley'); }, pick: id => { pick = SONGS[id] ? id : ''; setSong(pick || SONGAT[plc] || 'alley'); },
    songAt: k => SONGAT[k] || 'alley', get song() { return (songNext || song).id; }, get songs() { return Object.keys(SONGS).map(k => [k, SONGS[k].t]); }, songData: () => ({ SONGS, SONGAT }),
    music: v => { musOn = v; if (ac) { if (v) musStart(); musGain(); } }, get musicOn() { return musOn; },
    scene: k => { musScene = k; if (k !== 'play') fev = 0; musGain(); }, musRender, fever: v => { fev = v ? 1 : 0; musGain(); }, get feverOn() { return fev; },
    // 광고가 화면을 덮는 동안 소리 멈춤(12-19 앱 광고)
    hold: v => { try { if (ac) { if (v) ac.suspend(); else if (!document.hidden) ac.resume(); } } catch (e) {} } };
})();

// ── 만세력: 생년월일시 → 여덟 글자·대운. 표는 s0_tables.js(절기는 천문력, 음력은 우리나라 기준)
const EP=Date.UTC(1919,11,1)/6e4;                       // 분 단위 기준
const JIE=(()=>{let t=0,i=T_JIE0;return T_JIE.split(' ').map((s,k)=>{t+=parseInt(s,36)+(k?43829:0);const r={t,i:((i-3+24)%24)/2};i=(i+2)%24;return r;});})();   // i: 0 입춘(인월) … 11 소한(축월)
const LUN=T_LUN.split(' ').map(s=>{const[a,l,b]=s.split('.');return{ny:parseInt(a,36),leap:parseInt(l,16),len:parseInt(b,36).toString(2).slice(1)};});
const STEM='갑을병정무기경신임계',BR='자축인묘진사오미신유술해',STEM_H='甲乙丙丁戊己庚辛壬癸',BR_H='子丑寅卯辰巳午未申酉戌亥';
const EL=['목','화','토','금','수'],SE=s=>s>>1,BE=[4,2,0,0,2,1,1,2,3,3,2,4];       // 천간·지지 오행
const BYY=[1,0,1,0,1,0,1,0,1,0,1,0];                 // 지지 음양(자 양…) — 십신은 지장간 본기로 봄
const HID=[[[8,10],[9,20]],[[9,9],[7,3],[5,18]],[[4,7],[2,7],[0,16]],[[0,10],[1,20]],[[1,9],[9,3],[4,18]],[[4,7],[6,7],[2,16]],[[2,10],[5,9],[3,11]],[[3,9],[1,3],[5,18]],[[4,7],[8,7],[6,16]],[[6,10],[7,20]],[[7,9],[3,3],[4,18]],[[4,7],[0,7],[8,16]]];
const MAINH=b=>HID[b][HID[b].length-1][0];
function jdnOf(y,m,d){const a=Math.floor((14-m)/12),Y=y+4800-a,M=m+12*a-3;return d+Math.floor((153*M+2)/5)+365*Y+Math.floor(Y/4)-Math.floor(Y/100)+Math.floor(Y/400)-32045;}
const tzOff=t=>{let o=540;for(const[a,b]of T_TZ)if(t>=a)o=b;return o;};
// 음력 → 양력. 없는 날이면 null
function lunarToSolar(y,m,d,leap){const L=LUN[y-1920];if(!L)return null;if(leap&&L.leap!==m)return null;let k=m-1+(L.leap&&(m>L.leap||(m===L.leap&&leap))?1:0),n=L.ny;for(let i=0;i<k;i++)n+=L.len[i]==='1'?30:29;if(d>(L.len[k]==='1'?30:29))return null;const t=new Date(Date.UTC(y,0,1+n+d-1));return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()];}
function solarToLunar(y,m,d){const day=Date.UTC(y,m-1,d)/864e5;let Y=y;let s=Date.UTC(Y,0,1)/864e5+(LUN[Y-1920]?LUN[Y-1920].ny:0);if(day<s){Y--;if(!LUN[Y-1920])return null;s=Date.UTC(Y,0,1)/864e5+LUN[Y-1920].ny;}const L=LUN[Y-1920];if(!L)return null;let n=day-s;for(let i=0;i<L.len.length;i++){const w=L.len[i]==='1'?30:29;if(n<w){const lp=L.leap&&i>=L.leap;return{y:Y,m:i+1-(lp?1:0),d:n+1,leap:!!(L.leap&&i===L.leap)};}n-=w;}return null;}
const validDate=(y,m,d)=>{const t=new Date(Date.UTC(y,m-1,d));return t.getUTCFullYear()===y&&t.getUTCMonth()===m-1&&t.getUTCDate()===d;};
const CITY=[['서울·경기',127.0],['인천·서해',126.6],['강원 영서',127.7],['강릉·동해',128.9],['대전·충청',127.4],['전주·광주',126.9],['목포·남해 서쪽',126.4],['대구·경북',128.6],['부산·울산',129.1],['창원·진주',128.4],['제주',126.5],['모름',127.5]];

/* 사주 뽑기. b={y,m,d(양력),hh,mm,noTime,sex:'m'|'f',lon}
   opt.tz(고정 시차, 검증용) opt.raw(경도 보정 안 함) */
function pillars(b,opt){opt=opt||{};
 const wall=Date.UTC(b.y,b.m-1,b.d,b.noTime?12:b.hh,b.noTime?0:b.mm)/6e4-EP;
 let off=opt.tz!=null?opt.tz:tzOff(wall-540);if(opt.tz==null){const o2=tzOff(wall-off);off=o2;}
 const ut=wall-off,lon=b.lon||127.5,lmt=opt.raw?wall:ut+lon*4;       // 태어난 곳의 해 기준 시각
 // 절기
 let k=JIE.length-1;while(k>=0&&JIE[k].t>ut)k--;const J=JIE[k],Jn=JIE[k+1];
 // 해: 입춘부터. 절 번호 0(인월)이 시작
 let y=b.y;{const ip=JIE.filter(j=>j.i===0&&Math.abs(j.t-(Date.UTC(b.y,1,4)/6e4-EP))<14400)[0];if(ut<ip.t)y--;}
 const ys=((y-4)%10+10)%10,yb=((y-4)%12+12)%12,mb=(J.i+2)%12,ms=((ys%5)*2+2+J.i)%10;
 const L=new Date((lmt+EP)*6e4);let jd=jdnOf(L.getUTCFullYear(),L.getUTCMonth()+1,L.getUTCDate());const h=L.getUTCHours()+L.getUTCMinutes()/60;
 const late=!b.noTime&&h>=23;if(late&&!b.keepDay)jd++;
 const dg=(jd+49)%60,ds=dg%10,db=dg%12;let hs=null,hb=null;
 if(!b.noTime){hb=Math.floor((h+1)/2)%12;hs=((late&&b.keepDay?(ds+1)%10:ds)%5*2+hb)%10;}
 // 대운: 양남음녀 앞으로, 그 밖은 뒤로. 절기까지 사흘 = 한 해
 const fwd=(ys%2===0)===(b.sex==='m'),diff=(fwd?Jn.t-ut:ut-J.t)/1440,age=diff/3,m60=[...Array(60).keys()].find(n=>n%10===ms&&n%12===mb),big=[];
 for(let i=1;i<=9;i++){const g=((m60+(fwd?i:-i))%60+60)%60;big.push({s:g%10,b:g%12,age:age+(i-1)*10});}
 return{s:[ys,ms,ds,hs],b:[yb,mb,db,hb],y,dg,jie:J.i,jieT:J.t,ut,lmt,late,off,fwd,age,num:Math.max(1,Math.round(age)),big,birthY:b.y+(b.m-1)/12+(b.d-1)/365};
}
// 어느 날·달·해의 간지
const yearG=y=>[((y-4)%10+10)%10,((y-4)%12+12)%12];
function monthG(y,m){const t=Date.UTC(y,m-1,15)/6e4-EP;let k=JIE.length-1;while(JIE[k].t>t)k--;let Y=y;if(m===1||(m===2&&JIE[k].i>=11))Y--;const ys=yearG(Y)[0],i=JIE[k].i;return[((ys%5)*2+2+i)%10,(i+2)%12];}   // 그 달 15일 기준
const dayG=(y,m,d)=>{const g=(jdnOf(y,m,d)+49)%60;return[g%10,g%12];};

// ── 글자 사이
const sip=(me,x)=>{const a=SE(me),e=SE(x),p=(me%2)===(x%2);const r=(e-a+5)%5;return[[0,1],[2,3],[4,5],[6,7],[8,9]][r][p?0:1];};   // 0비견 1겁재 2식신 3상관 4편재 5정재 6편관 7정관 8편인 9정인
const SIP=['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
const UN=['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'],UN0=[11,6,2,9,2,9,5,0,8,3];
const un12=(s,b)=>s%2===0?(b-UN0[s]+12)%12:(UN0[s]-b+12)%12;
const PR=(L)=>(a,b)=>L.some(p=>(p[0]===a&&p[1]===b)||(p[1]===a&&p[0]===b));
const isHap6=PR([[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]]),isHae=PR([[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]]),isPa=PR([[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]]),isWon=PR([[0,7],[1,6],[2,9],[3,8],[4,11],[5,10]]),isGwi=PR([[0,9],[1,6],[2,7],[3,8],[4,11],[5,10]]);
const isChung=(a,b)=>a!==b&&(a-b+12)%12===6,isHyung=(a,b)=>PR([[2,5],[5,8],[2,8],[1,10],[10,7],[1,7],[0,3]])(a,b)||(a===b&&[4,6,9,11].includes(a));
const SAM=[[8,0,4,4],[11,3,7,0],[2,6,10,1],[5,9,1,3]],BANG=[[2,3,4,0],[5,6,7,1],[8,9,10,3],[11,0,1,4]];   // 끝은 오행
const ganHap=(a,b)=>a!==b&&(a-b+10)%5===0,HAPE=[2,3,4,0,1],ganChung=PR([[0,6],[1,7],[2,8],[3,9]]);
const samGroup=b=>SAM.find(g=>g.slice(0,3).includes(b));

const JOHU=[
 ['정경병','정경병','병계','경병정','경정임','계정경','계정경','계정경','정경임','정병경','경정계','경정병'],   // 갑: 자 축 인 묘 진 사 오 미 신 유 술 해
 ['병','병','병계','병계','계병무','계','계병','계병','병계기','계병정','계신','병무'],
 ['임무기','임갑','임경','임기','임갑','임경계','임경','임경','임무','임계','갑임','갑무경'],
 ['갑경','갑경','갑경','경갑','갑경','갑경','임경계','갑임경','갑경병','갑경병','갑경무','갑경'],
 ['병갑','병갑','병갑계','병갑계','갑병계','갑병계','임갑병','계병갑','병계갑','병계','갑병계','갑병'],
 ['병갑무','병갑무','병경갑','갑계병','병계갑','계병','계병','계병','병계','병계','갑병계','병갑무'],
 ['정갑병','병정갑','병갑정','정갑병','갑정임','임무병','임계','정갑','정갑','정갑병','갑임','정병'],
 ['병무임','병임무','기임경','임갑','임갑','임갑계','임기계','임경갑','임갑무','임갑','임갑','임병'],
 ['무병','병정갑','경병무','무신경','갑경','임신경','계경신','신갑계','무정','갑경','갑병','무병경'],
 ['병신','병정','신병','경신','병신갑','신','경신임','경신임','정','신병','신갑임','경신무']];
const GYEOK=[{help:[7,6,5,4],bad:[1]},{help:[6,7],bad:[5,1]},{help:[4,5],bad:[8]},{help:[9,4,5],bad:[7]},{help:[2,6],bad:[1,0]},{help:[2,7],bad:[1]},{help:[2,9,8],bad:[4]},{help:[5,9],bad:[3]},{help:[4,6],bad:[2]},{help:[7,3],bad:[5]}];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),soft=v=>v<64?Math.min(63,Math.round(64-(64-v)*.45)):v;
// ── 분석: 여덟 글자 → 강약·용신·격·별·흐름·여섯 집 풀이. 화면과 상관없음
const MID=64;const STRCUT=[0,.2,.345,.47,.63,1.01];           // 도와주는 몫(calib.js 로 나눔: 아주 약함·약함·가운데·강함·아주 강함)
const STRN=['아주 여린 편','여린 편','가운데','단단한 편','아주 단단한 편'];
const REL5=['나와 같은','내가 만드는','내가 다루는','나를 다스리는','나를 돕는'],REL5S=['비겁','식상','재성','관성','인성'];
const relE=(me,e)=>(e-SE(me)+5)%5;                // 0비겁 1식상 2재성 3관성 4인성
const PN=['해','달','날','시'],PNK=['초년과 집안','청년과 일터','나와 배우자','자녀와 말년'];
function analyze(b,opt){
 const p=pillars(b,opt),me=p.s[2],R={b,p,me},has=i=>p.s[i]!=null;
 // 오행 세기(보여 주는 배합: 천간 1, 지지 1, 월지 2)
 const mix=[0,0,0,0,0],Ws=[7,10,0,10],Wb=[8,32,15,13],W=[0,0,0,0,0];let tot=0;
 for(let i=0;i<4;i++){if(!has(i))continue;mix[SE(p.s[i])]+=1;W[SE(p.s[i])]+=Ws[i];tot+=Ws[i];const h=HID[p.b[i]];for(const[s,w]of h){mix[SE(s)]+=(i===1?2:1)*w/30;W[SE(s)]+=Wb[i]*w/30;}tot+=Wb[i];}
 // 세 글자가 다 모이면 그 오행이 세짐
 const bs=p.b.filter(x=>x!=null);R.sam=SAM.filter(g=>[0,1,2].every(k=>bs.includes(g[k])));R.bang=BANG.filter(g=>[0,1,2].every(k=>bs.includes(g[k])));
 for(const g of [...R.sam,...R.bang]){const e=g[3],add=.16*tot;for(let k=0;k<5;k++)W[k]*=(tot-add)/tot;W[e]+=add;mix[e]+=1.2;}
 const ms=mix.reduce((a,c)=>a+c,0);R.mix=mix.map(v=>v/ms);R.W=W.map(v=>v/tot);R.cnt=[0,0,0,0,0];for(let i=0;i<4;i++)if(has(i)){R.cnt[SE(p.s[i])]++;R.cnt[BE[p.b[i]]]++;}R.none=[0,1,2,3,4].filter(e=>mix[e]<.02);R.few=[0,1,2,3,4].filter(e=>R.mix[e]<.06);
 const r5=[0,0,0,0,0];for(let e=0;e<5;e++)r5[relE(me,e)]+=R.W[e];R.r5=r5;const sup=r5[0]+r5[4];R.sup=sup;
 R.str=STRCUT.findIndex((c,i)=>i&&sup<c)-1;
 // 뿌리: 지지 속에 같은 오행이 있나
 R.root=bs.reduce((n,x)=>n+(HID[x].some(([s])=>SE(s)===SE(me))?1:0),0);
 // 한쪽으로 다 쏠린 사주(종격)
 const foe=[1,2,3].map(k=>[r5[k],k]).sort((a,c)=>c[0]-a[0])[0];
 R.jong=sup<.075&&R.root===0?foe[1]:sup>.9?0:-1;
 // 기온·습기
 const ST=[.2,.1,1.6,1,.2,0,-.4,-.4,-1,-1],SM=[.1,.2,-.8,-.5,-.6,.3,-.3,-.1,1.3,1.3],BT=[-3,-2.4,-.8,.4,.8,2.2,3,2.3,.6,-.4,-.2,-2],BM=[2.2,1.5,-.4,.3,1.1,-1.2,-1.8,-1.5,.3,0,-1.4,1.8];
 let T=0,M=0,tw=0;for(let i=0;i<4;i++){if(!has(i))continue;const wb=[1,3,1,1.3][i];T+=ST[p.s[i]]*.7+BT[p.b[i]]*wb;M+=SM[p.s[i]]*.7+BM[p.b[i]]*wb;tw+=wb+.7;}
 R.temp=T/tw;R.wet=M/tw;R.season=[3,3,0,0,0,1,1,1,2,2,2,3][p.b[1]];   // 0봄 1여름 2가을 3겨울
 // 조후: 궁통보감 표
 const J=[...JOHU[me][p.b[1]]].map(c=>STEM.indexOf(c));R.johu=J.map(s=>({s,stem:p.s.includes(s),hid:bs.some(x=>HID[x].some(([k])=>k===s))}));
 // 용신: 오행마다 점수
 const fav=[0,0,0,0,0],cen=.41,w=clamp((cen-sup)/.3,-1,1),mx=[1,2,3].map(k=>[r5[k],k]).sort((a,c)=>c[0]-a[0])[0][1],bigIn=r5[4]>r5[0];
 for(let e=0;e<5;e++){const r=relE(me,e);let v=0;
  if(R.jong>=0){v=r===R.jong?1:r===(R.jong+4)%5&&r!==4&&r!==0?.7:(R.jong===0&&(r===4||r===1))?.6:-.8;if(R.jong>0&&(r===0||r===4))v=-1;}
  else{if(w>0)v=w*[.8,-.55,-.65,-.85,1][r]+(mx===3&&r===4?.35*w:0)+(mx===2&&r===0?.35*w:0)+(mx===1&&r===4?.3*w:0);
   else v=-w*[-.9,.85,.8,.75,-.8][r]+(bigIn&&r===2?-.4*w:0)+(!bigIn&&r===3?-.25*w:0)+(!bigIn&&r===1?-.25*w:0);
   const jw=[.45,.95,.45,.95][R.season];J.forEach((s,k)=>{if(SE(s)===e)v+=jw*[1,.55,.3,.15][k]*.75;});
   if(R.season===3&&e===4&&!J.some(s=>SE(s)===4))v-=.35;if(R.season===1&&e===1&&!J.some(s=>SE(s)===1))v-=.35;
   if(R.none.includes(e))v+=.15;}
  fav[e]=v;}
 const mxv=Math.max(...fav.map(Math.abs));R.fav=fav.map(v=>v/mxv);const od=[0,1,2,3,4].sort((a,c)=>fav[c]-fav[a]);R.yong=od[0];R.hee=od[1];R.gi=od[4];
 // 십신 자리
 R.sipS=p.s.map((s,i)=>i===2||s==null?null:sip(me,s));R.sipB=p.b.map(x=>x==null?null:sip(me,MAINH(x)));
 R.sipN=Array(10).fill(0);for(let i=0;i<4;i++){if(!has(i))continue;if(i!==2)R.sipN[R.sipS[i]]+=1;for(const[s,wt]of HID[p.b[i]])R.sipN[sip(me,s)]+=wt/30*(i===1?1.6:1);}
 R.un=p.b.map(x=>x==null?null:un12(me,x));
 // 격: 월지에서 하늘로 나온 글자
 const hb=HID[p.b[1]],ord=[hb[hb.length-1],...hb.slice(0,-1).reverse()].map(x=>x[0]),ups=[p.s[0],p.s[1],p.s[3]];let g=ord.find(s=>ups.includes(s)&&sip(me,s)>1);R.tou=g!=null;if(g==null)g=ord[0];
 R.gyeok=sip(me,g);R.gyS=g;const GY=GYEOK[R.gyeok];R.gyH=GY.help.filter(k=>R.sipN[k]>=.6);R.gyB=GY.bad.filter(k=>R.sipN[k]>=1);
 // 글자끼리
 R.inter=[];const lab=(i,j)=>[i,j];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){if(!has(i)||!has(j))continue;const a=p.b[i],c=p.b[j];if(isHap6(a,c))R.inter.push({k:'합',i,j});if(isChung(a,c))R.inter.push({k:'충',i,j});if(isHyung(a,c))R.inter.push({k:'형',i,j});if(isWon(a,c))R.inter.push({k:'원진',i,j});if(ganHap(p.s[i],p.s[j]))R.inter.push({k:'간합',i,j,e:HAPE[Math.min(p.s[i],p.s[j])]});if(ganChung(p.s[i],p.s[j]))R.inter.push({k:'간충',i,j});}
 for(const g3 of SAM)if(!R.sam.includes(g3)&&bs.includes(g3[1])&&(bs.includes(g3[0])||bs.includes(g3[2])))R.inter.push({k:'반합',e:g3[3]});
 // 별
 const S=[],yb=p.b[0],db=p.b[2],mb=p.b[1],at=(f)=>p.b.map((x,i)=>x!=null&&f(x)?i:-1).filter(i=>i>=0),add=(k,L)=>{if(L.length)S.push({k,at:L});};
 add('cheon',at(x=>[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[2,6],[5,3],[5,3]][me].includes(x)));add('mun',at(x=>x===[5,6,8,9,8,9,11,0,2,3][me]));add('rok',at(x=>x===[2,3,5,6,5,6,8,9,11,0][me]));
 if(me%2===0)add('yangin',at(x=>x===[3,,6,,6,,9,,0][me]));add('hongyeom',at(x=>x===[6,6,2,7,4,4,10,9,0,8][me]));
 const G1=samGroup(db),G2=samGroup(yb),ix=g3=>SAM.indexOf(g3);const DO=[9,0,3,6],YK=[2,5,8,11],HW=[4,7,10,1];
 for(const[k,Tt]of[['dohwa',DO],['yeokma',YK],['hwagae',HW]])add(k,p.b.map((x,i)=>x!=null&&((i!==2&&x===Tt[ix(G1)])||(i!==0&&x===Tt[ix(G2)]))?i:-1).filter(i=>i>=0));
 if([16,46,28,58,34].includes(p.dg))S.push({k:'goegang',at:[2]});if([40,31,22,13,4,58,49].includes(p.dg))S.push({k:'baekho',at:[2]});
 add('cheonui',at((x)=>x===(mb+11)%12));{const d=[8,,,,,,,,,][0];const wd={4:8,0:0,1:2,3:6}[samGroup(mb)[3]];if(p.s.includes(wd))S.push({k:'woldeok',at:[p.s.indexOf(wd)]});}
 {let q=false;for(let i=0;i<4;i++)if(i!==2&&has(i)&&isGwi(p.b[i],db))q=true;if(q)S.push({k:'gwimun',at:[2]});}
 {const s0=((p.dg-(p.dg%10))%12+10)%12;add('gongmang',at(x=>x!==db&&(x===s0||x===(s0+1)%12)));}
 R.sal=S;
 // 당사주
 const lu=solarToLunar(b.y,b.m,b.d);if(lu){const q=[((lu.y-4)%12+12)%12];q.push((q[0]+lu.m-1)%12);q.push((q[1]+lu.d-1)%12);if(!b.noTime)q.push((q[2]+p.b[3])%12);R.dang=q;R.lu=lu;}
 // 흐름
 R.flow=(s,x)=>{let f=.4*R.fav[SE(s)]+HID[x].reduce((a,[k,wt])=>a+.6*R.fav[SE(k)]*wt/30,0);if(isChung(x,db))f-=.16;if(isChung(x,mb))f-=.1;if(isHap6(x,db))f+=.08;if(S.length&&[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[2,6],[5,3],[5,3]][me].includes(x))f+=.08;return clamp(Math.round(58+f*36),18,97);};
 R.big=p.big.map(d=>({...d,r:R.flow(d.s,d.b),v:soft(R.flow(d.s,d.b)),from:Math.floor(p.birthY+d.age),sip:sip(me,d.s),sipB:sip(me,MAINH(d.b))}));
 R.bigAt=y=>{let r=null;for(const d of R.big)if(y>=p.birthY+d.age-.5)r=d;return r;};
 R.year=y=>{const[s,x]=yearG(y),d=R.bigAt(y),v=R.flow(s,x),r=Math.round(d?v*.62+d.r*.38:v);return{y,s,b:x,r,v:soft(r),sip:sip(me,s),sipB:sip(me,MAINH(x)),big:d,ch:isChung(x,db),cm:isChung(x,mb),hp:isHap6(x,db)};};
 R.month=(y,m)=>{const[s,x]=monthG(y,m);return{y,m,s,b:x,v:soft(Math.round(R.flow(s,x)*.75+R.year(y).r*.25)),sip:sip(me,s),sipB:sip(me,MAINH(x)),ch:isChung(x,db),hp:isHap6(x,db)};};
 R.day=(y,m,d)=>{const[s,x]=dayG(y,m,d);return{s,b:x,v:soft(R.flow(s,x)),sip:sip(me,s),sipB:sip(me,MAINH(x)),ch:isChung(x,db),hp:isHap6(x,db)};};
 return R;
}
// 지난 해 가운데 크게 움직였을 해: 맞혀 보기
function pastHits(R,nowY,n){const o=[];for(let y=nowY-14;y<nowY;y++){const age=y-R.b.y;if(age<13)continue;const Y=R.year(y),P=R.year(y-1);let v=0;const why=[];
  const nb=R.big.find(d=>Math.abs(R.p.birthY+d.age-y-.5)<=.5);if(nb){v+=3;why.push('십년');}
  if(Y.ch){v+=2.6;why.push('일지충');}if(Y.cm){v+=2.2;why.push('월지충');}if(Y.hp){v+=1.2;why.push('일지합');}
  const df=Math.abs(Y.r-P.r)/12;v+=df;if(Y.r-P.r>14)why.push('오름');if(P.r-Y.r>14)why.push('내림');
  const k=Y.sip>>1;if(R.r5[k]<.08){v+=1.1;why.push('드문');}o.push({y,age,v,why,Y});}
 return o.sort((a,c)=>c.v-a.v).slice(0,n||3).sort((a,c)=>a.y-c.y);}
function hitText(R,h){const a=h.age,Y=h.Y,sx=R.b.sex,kid=a<20,k=Y.sip>>1,w=h.why;
 if(w.includes('일지충'))return kid?'집이나 학교가 바뀌거나 마음이 크게 흔들린 해':'가까운 사람과의 사이나 사는 곳이 크게 바뀐 해';
 if(w.includes('월지충'))return kid?'환경이 바뀌고 새로 적응해야 했던 해':'일터나 하는 일이 바뀐 해';
 if(w.includes('일지합'))return kid?'오래갈 친구를 만난 해':'새 인연이 생기거나 사이가 깊어진 해';
 if(k===3)return kid?'시험이나 규칙 때문에 부담이 컸던 해':Y.v>=MID?'자리가 생기거나 인정받은 해':'일이 몰리고 책임이 무거웠던 해';
 if(k===2)return kid?'하고 싶은 게 많아지고 바빴던 해':Y.v>=MID?'수입이나 살림이 나아진 해':'돈이 크게 나갔던 해';
 if(k===4)return Y.v>=MID?'공부, 자격, 문서로 얻은 게 있는 해':'고민이 많고 잘 안 풀린다고 느낀 해';
 if(k===1)return Y.v>=MID?'새로 시작하거나 재주를 보인 해':'말 때문에 다투거나 오해가 있었던 해';
 return Y.v>=MID?'친구나 동료에게 도움을 받은 해':'사람 때문에 돈이나 마음을 많이 쓴 해';}
// 두 사람
function pairUp(A,B){let v=60;const L=[];const a=A.me,c=B.me;
 if(ganHap(a,c)){v+=14;L.push(['+','처음 만났을 때부터 말이 잘 통해요',`두 사람의 태어난 날 윗글자 ${STEM[a]}과 ${STEM[c]}가 서로 짝이에요. 천간합이라고 해요.`]);}else{const r=relE(a,SE(c));if(r===4||r===1){v+=7;L.push(['+',r===4?'상대가 나를 응원하고 챙겨 줘요':'내가 상대를 많이 챙겨 줘요',r===4?'상대의 글자가 내 글자를 살려 주는 순서예요. 상생이라고 해요.':'내 글자가 상대의 글자를 살려 주는 순서예요. 상생이라고 해요.']);}else if(r===0){v+=3;L.push(['=','생각이 비슷해서 편해요. 고집도 비슷하니까 번갈아 양보하세요','태어난 날의 윗글자가 같은 힘이에요.']);}else{v-=2;L.push(['-',r===3?'상대에게 배울 게 많아요. 서운한 건 돌려 말하지 말고 바로 말하세요':'내가 앞장서서 이끌게 돼요. 결정은 번갈아 하세요',r===3?'상대의 글자가 나를 잡아 주는 순서예요. 배울 게 많은 사이로 봐요.':'서로 다른 쪽을 보는 글자예요. 맞춰 가며 배우는 사이로 봐요.']);}}
 const x=A.p.b[2],y=B.p.b[2];if(isHap6(x,y)){v+=13;L.push(['+','같이 있으면 편해요. 함께 살아도 잘 맞아요','사랑을 보는 자리의 두 글자가 짝이에요. 육합이라고 해요.']);}else if(samGroup(x)===samGroup(y)&&x!==y){v+=9;L.push(['+','원하는 게 비슷해요. 같이 일을 하면 잘돼요','사랑을 보는 자리의 두 글자가 한편이에요. 삼합이라고 해요.']);}else if(isChung(x,y)){v-=11;L.push(['-','생활 습관이 달라요. 자고 일어나는 시간부터 맞춰 보세요','사랑을 보는 자리의 두 글자가 서로 반대쪽이에요. 충이라고 해요.']);}else if(isWon(x,y)){v-=6;L.push(['-','별일 아닌데 서운할 때가 있어요. 그날 안에 말하세요','사랑을 보는 자리의 두 글자가 조금 서먹해요. 원진이라고 해요.']);}
 const ga=B.mix[A.yong],gc=A.mix[B.yong];v+=clamp((ga-.18)*42,-7,10)+clamp((gc-.18)*42,-7,10);
 if(ga>.24)L.push(['+',`내게 부족한 ${josa(OHDB[A.yong].p,'을','를')} 상대가 채워 줘요`,'나를 편하게 하는 힘이 상대에게 많아요.']);if(gc>.24)L.push(['+',`상대에게 부족한 ${josa(OHDB[B.yong].p,'을','를')} 내가 채워 줘요`,'상대를 편하게 하는 힘이 나에게 많아요.']);if(ga<.08&&gc<.08)L.push(['=','둘이 부족한 부분이 비슷해요. 급한 결정은 다른 사람에게도 물어보세요','서로를 편하게 하는 힘이 둘 다 적어요.']);
 const u=A.p.b[0],w=B.p.b[0];if(isHap6(u,w)||samGroup(u)===samGroup(w)&&u!==w)v+=4;if(isChung(u,w)){v-=4;L.push(['-','자라 온 집 분위기가 달라요. 명절과 집안일은 미리 정하세요','두 사람의 띠가 서로 반대쪽이에요. 충이라고 해요.']);}
 return{v:soft(clamp(Math.round(v),38,99)),L,ga,gc};}

const CUT_T=[[618,573,545,523,505,490,477,465,454,444,435,426,418,411,404,397,390,384,378,373,367,362,356,351,346,341,336,332,327,322,318,314,310,306,302,298,295,291,287,283,280,276,272,269,265,262,258,255,251,248],[628,581,549,525,507,491,476,465,454,444,434,425,417,409,401,395,388,382,375,369,363,357,352,346,342,336,332,327,323,318,314,310,306,302,298,294,290,286,282,278,275,271,267,264,261,257,253,250,246,243],[835,773,736,708,684,665,646,630,618,605,592,582,572,562,554,545,537,528,520,514,506,500,493,485,480,472,465,461,455,448,443,438,431,425,419,414,408,402,396,392,388,382,377,371,366,361,354,351,346,341],[637,599,574,557,543,531,520,510,502,494,486,479,473,467,461,455,450,445,441,436,431,426,421,417,414,410,406,402,398,394,391,387,383,380,377,373,370,367,363,360,357,354,351,347,344,342,338,335,332,329],[686,627,597,579,561,547,534,522,511,501,494,486,477,470,463,457,451,445,440,434,429,423,418,413,408,403,398,394,393,387,384,379,375,371,367,362,358,354,350,347,343,338,335,331,327,323,320,316,312,308],[1014,941,886,842,813,785,761,742,726,710,695,679,663,647,633,620,609,597,586,575,566,558,547,539,530,521,513,505,498,492,486,479,474,465,460,453,445,438,431,421,413,404,396,389,383,378,371,365,359,352],[799,730,688,655,629,606,586,568,552,537,524,510,499,489,480,470,461,453,445,437,430,423,416,410,403,397,391,385,380,374,368,363,357,352,346,341,335,329,324,319,314,308,303,299,293,289,284,279,273,269],[660,642,629,620,612,605,599,594,588,583,579,574,570,566,563,559,555,552,549,545,542,539,536,533,530,527,524,521,519,516,513,511,508,505,502,500,497,494,492,489,486,484,481,478,476,473,470,468,465,462],[645,614,593,575,562,549,538,527,516,505,495,483,473,462,452,442,433,425,418,412,405,399,394,389,384,379,375,370,366,362,358,354,350,346,342,338,334,331,327,323,319,315,311,307,303,299,295,291,286,281],[689,651,627,609,594,582,571,561,552,544,536,529,522,516,510,504,499,493,488,483,479,474,469,465,461,457,452,448,444,441,437,433,429,426,422,419,415,412,408,405,402,398,395,392,389,385,382,379,376,373],[769,708,671,642,620,600,584,568,556,543,532,522,512,502,493,484,476,469,461,454,447,440,434,427,421,415,410,404,399,393,388,383,379,373,368,363,358,353,349,344,340,335,331,327,323,319,314,310,306,301],[790,730,694,661,635,616,597,582,567,555,543,531,523,510,501,492,483,474,467,459,452,442,437,431,422,417,411,405,399,393,389,383,376,371,369,362,355,351,345,342,338,332,326,321,316,311,308,303,296,291],[846,780,739,703,677,655,635,618,602,586,574,561,549,538,528,518,509,499,490,482,476,467,459,452,443,436,430,422,417,410,404,400,394,389,382,377,370,365,360,355,349,343,339,333,327,322,317,312,305,300],[858,781,728,686,654,628,605,585,569,548,533,520,508,496,481,470,459,449,440,430,421,412,404,396,388,381,375,369,363,357,350,344,338,331,325,320,315,309,304,299,293,288,281,274,268,261,256,250,244,238],[768,706,663,626,600,581,564,543,530,518,508,499,487,478,468,460,455,441,441,431,425,409,402,392,385,380,372,368,361,361,352,344,336,330,321,318,310,306,301,294,291,290,282,277,269,264,259,251,248,245],[1060,986,935,901,872,847,825,805,786,769,754,740,726,713,700,689,678,667,657,647,638,628,619,610,602,593,585,578,570,562,554,547,539,532,525,518,511,504,497,491,484,478,471,465,458,452,445,438,432,425],[816,741,702,669,644,623,605,586,569,557,541,529,517,505,495,485,476,466,456,449,442,434,425,418,411,403,397,389,384,377,373,369,362,357,349,343,337,333,329,321,317,313,305,301,297,291,286,281,276,269],[735,681,641,611,581,561,540,513,501,481,471,455,441,435,425,415,408,401,401,394,385,378,373,371,369,364,357,352,348,341,341,338,332,331,327,322,318,313,311,308,302,301,301,298,294,288,285,281,278,271],[592,547,520,500,483,469,457,446,437,428,420,412,405,399,392,386,381,375,370,365,360,355,351,346,342,338,334,330,326,322,318,314,311,307,304,300,297,294,291,288,284,281,278,275,272,269,266,263,260,257],[781,709,666,637,613,592,575,559,546,533,521,511,502,493,484,476,469,461,455,448,442,436,430,424,419,413,408,403,398,392,388,382,378,373,368,364,360,355,351,346,342,338,334,330,326,323,318,315,311,307],[864,844,829,817,808,799,791,783,776,770,764,758,752,747,742,738,733,728,724,720,716,712,708,704,700,697,693,689,686,682,679,675,671,668,664,661,657,654,651,647,644,640,637,633,630,627,623,620,616,613],[475,444,425,410,398,388,379,371,364,357,351,345,339,334,329,324,319,315,311,306,302,299,295,291,287,283,280,277,273,270,266,264,260,257,254,251,248,244,241,238,235,232,229,226,224,221,217,214,211,209],[777,739,714,694,677,663,651,638,628,618,609,599,591,583,576,568,561,554,548,541,535,529,523,517,511,506,500,495,489,484,479,474,469,464,459,454,450,445,440,435,431,426,422,417,413,408,404,399,395,390],[626,575,547,526,509,496,484,474,465,456,449,441,435,428,422,417,411,406,401,396,392,387,383,378,374,370,367,363,359,355,351,348,344,341,337,334,330,327,324,320,317,314,311,307,304,301,298,295,292,289],[591,555,533,516,503,492,482,473,465,458,450,444,438,432,426,421,416,411,406,401,396,392,388,384,380,375,371,368,364,360,356,353,349,346,342,339,335,332,329,325,322,319,316,313,310,306,303,300,297,293],[667,611,579,554,533,516,503,491,479,469,458,449,440,431,423,416,409,402,396,389,383,377,371,366,361,355,350,345,340,336,331,327,322,318,314,310,306,302,298,294,291,286,282,279,275,271,267,263,259,255],[857,843,833,825,817,810,805,800,795,790,785,783,778,775,773,770,767,765,763,758,755,753,750,747,745,743,740,737,735,733,730,727,725,725,723,720,717,715,713,713,710,707,705,703,703,700,697,695,693,693],[570,536,514,497,483,471,460,450,440,431,423,416,409,401,395,388,382,377,371,366,360,355,350,344,340,335,330,326,321,317,313,309,305,302,298,294,290,287,283,280,276,273,269,266,263,260,256,253,250,246]];
const TV={cut:{f:0,v:(R,n,m)=>m[3]*100+n[6]*6+n[0]*3},
go:{f:1,v:(R,n,m)=>m[0]*100+n[1]*5+n[4]*4},
say:{f:2,v:(R,n,m)=>(n[2]+n[3])*18+m[1]*45},
keep:{f:3,v:(R,n,m)=>m[2]*85+n[5]*10+n[7]*6},
see:{f:4,v:(R,n,m)=>m[4]*78+(n[8]+n[9])*11},
eye:{f:5,v:(R,n)=>n[4]*21+n[5]*18+R.r5[2]*40},
save:{f:5,v:(R,n,m)=>n[5]*24+m[2]*46+n[9]*6-n[1]*6},
earn:{f:6,v:(R)=>(R.r5[1]+R.r5[2])*80+R.str*7},
pop:{f:7,v:(R,n,m,h)=>h('dohwa')*24+h('hongyeom')*18+n[3]*7+m[1]*26+n[4]*4},
lead:{f:8,v:(R,n,m,h)=>n[6]*12+n[7]*13+R.sup*42+h('goegang')*12+h('yangin')*6},
duty:{f:9,v:(R,n,m)=>n[7]*22+n[5]*9+n[9]*6+m[2]*18},
learn:{f:10,v:(R,n,m,h)=>n[9]*22+n[8]*13+h('mun')*15},
idea:{f:11,v:(R,n,m,h)=>n[3]*26+n[8]*12+h('hwagae')*10},
make:{f:12,v:(R,n,m,h)=>n[2]*27+h('hwagae')*7+n[9]*3+m[3]*8},
luck:{f:13,v:(R,n,m,h)=>salC(R,['cheon']).length*22+h('woldeok')*14+n[9]*8+R.inter.filter(x=>x.k==='합').length*7},
self:{f:14,v:(R,n,m,h)=>(n[0]*1.2+n[1])*18+R.sup*30+h('rok')*8},
win:{f:15,v:(R,n,m,h)=>n[1]*24+n[6]*12+h('yangin')*14},
guts:{f:16,v:(R,n,m,h)=>h('goegang')*28+h('baekho')*17+R.str*7+n[6]*7+R.root*3},
fine:{f:17,v:(R,n,m)=>[0,8,0,10,0,3,0,14,0,8][R.me]+n[8]*13+n[7]*8+m[3]*22+m[4]*12},
flex:{f:18,v:(R,n,m,h)=>salC(R,['yeokma']).length*17+n[4]*12+n[3]*8+R.inter.length*2.5},
even:{f:19,v:(R,n,m)=>100-m.reduce((a,x)=>a+Math.abs(x-.2),0)*70-Math.abs(R.sup-.42)*34},
heal:{f:20,v:(R,n,m)=>R.r5[4]*60+m[R.yong]*70},
body:{f:21,v:(R,n,m,h)=>R.sup*62+R.root*6+h('rok')*8+h('yangin')*5},
no:{f:0,v:(R,n,m)=>(n[0]+n[1])*8+n[6]*9+m[3]*52-n[9]*5+R.str*2},
open:{f:2,v:(R,n,m)=>(n[2]+n[3])*9+n[4]*11+m[1]*42},
sense:{f:22,v:(R,n,m,h)=>n[8]*18+h('gwimun')*18+m[4]*28+n[6]*4},
late:{f:23,v:R=>{const L=R.big.filter(d=>d.from-R.b.y>=40&&d.from-R.b.y<78);return L.reduce((a,d)=>a+d.r,0)/L.length;}},
love:{f:24,v:(R,n,m)=>m[2]*36+(R.inter.some(x=>x.k==='합'&&(x.i===2||x.j===2))?16:0)-(R.inter.some(x=>x.k==='충'&&(x.i===2||x.j===2))?16:0)+n[5]*8+n[7]*8+n[2]*5}};
// en/cities.py 로 만듦. [이름, 나라, 경도, 시간대, 남반구]
const TZS=["America/New_York","America/Los_Angeles","America/Chicago","America/Phoenix","America/Indiana/Indianapolis","America/Denver","America/Detroit","America/Kentucky/Louisville","Pacific/Honolulu","America/Anchorage","America/Boise","America/Toronto","America/Vancouver","America/Edmonton","America/Winnipeg","America/Halifax","America/Regina","America/St_Johns","America/Mexico_City","America/Monterrey","America/Tijuana","America/Merida","America/Cancun","America/Chihuahua","America/Guatemala","America/El_Salvador","America/Tegucigalpa","America/Managua","America/Costa_Rica","America/Panama","America/Havana","America/Santo_Domingo","America/Puerto_Rico","America/Jamaica","America/Port_of_Spain","America/Port-au-Prince","America/Nassau","America/Barbados","America/Bogota","America/Caracas","America/Guayaquil","America/Lima","America/La_Paz","America/Santiago","America/Argentina/Buenos_Aires","America/Argentina/Cordoba","America/Argentina/Mendoza","America/Argentina/Salta","America/Montevideo","America/Asuncion","America/Sao_Paulo","America/Bahia","America/Fortaleza","America/Manaus","America/Recife","America/Belem","Europe/London","Europe/Dublin","Europe/Paris","Europe/Berlin","Europe/Madrid","Atlantic/Canary","Europe/Lisbon","Atlantic/Madeira","Europe/Rome","Europe/Amsterdam","Europe/Brussels","Europe/Luxembourg","Europe/Zurich","Europe/Vienna","Europe/Copenhagen","Europe/Stockholm","Europe/Oslo","Europe/Helsinki","Atlantic/Reykjavik","Europe/Warsaw","Europe/Prague","Europe/Bratislava","Europe/Budapest","Europe/Bucharest","Europe/Sofia","Europe/Athens","Europe/Belgrade","Europe/Zagreb","Europe/Ljubljana","Europe/Sarajevo","Europe/Skopje","Europe/Tirane","Europe/Kiev","Europe/Minsk","Europe/Vilnius","Europe/Riga","Europe/Tallinn","Europe/Chisinau","Europe/Moscow","Asia/Novosibirsk","Asia/Yekaterinburg","Asia/Vladivostok","Europe/Samara","Asia/Krasnoyarsk","Asia/Irkutsk","Europe/Istanbul","Asia/Tbilisi","Asia/Yerevan","Asia/Baku","Asia/Almaty","Asia/Tashkent","Asia/Jerusalem","Asia/Amman","Asia/Beirut","Asia/Damascus","Asia/Baghdad","Asia/Tehran","Asia/Riyadh","Asia/Dubai","Asia/Qatar","Asia/Kuwait","Asia/Bahrain","Asia/Muscat","Africa/Cairo","Africa/Casablanca","Africa/Algiers","Africa/Tunis","Africa/Lagos","Africa/Accra","Africa/Dakar","Africa/Abidjan","Africa/Douala","Africa/Nairobi","Africa/Addis_Ababa","Africa/Kampala","Africa/Dar_es_Salaam","Africa/Johannesburg","Africa/Harare","Africa/Lusaka","Africa/Luanda","Indian/Mauritius","Asia/Kolkata","Asia/Karachi","Asia/Dhaka","Asia/Colombo","Asia/Kathmandu","Indian/Maldives","Asia/Bangkok","Asia/Ho_Chi_Minh","Asia/Manila","Asia/Jakarta","Asia/Makassar","Asia/Kuala_Lumpur","Asia/Kuching","Asia/Singapore","Asia/Phnom_Penh","Asia/Vientiane","Asia/Yangon","Asia/Brunei","Asia/Shanghai","Asia/Hong_Kong","Asia/Macau","Asia/Taipei","Asia/Ulaanbaatar","Asia/Tokyo","Asia/Seoul","Australia/Sydney","Australia/Melbourne","Australia/Brisbane","Australia/Perth","Australia/Adelaide","Australia/Hobart","Australia/Darwin","Pacific/Auckland","Pacific/Fiji","Pacific/Port_Moresby","Pacific/Guam","Europe/Andorra","Asia/Kabul","America/Antigua","America/Anguilla","Pacific/Pago_Pago","America/Aruba","Europe/Mariehamn","Africa/Ouagadougou","Africa/Bujumbura","Africa/Porto-Novo","America/St_Barthelemy","Atlantic/Bermuda","America/Kralendijk","Asia/Thimphu","Africa/Gaborone","America/Belize","Indian/Cocos","Africa/Kinshasa","Africa/Lubumbashi","Africa/Bangui","Africa/Brazzaville","Pacific/Rarotonga","Atlantic/Cape_Verde","America/Curacao","Indian/Christmas","Asia/Nicosia","Asia/Famagusta","Africa/Djibouti","America/Dominica","Africa/El_Aaiun","Africa/Asmara","Atlantic/Stanley","Pacific/Chuuk","Pacific/Pohnpei","Pacific/Kosrae","Atlantic/Faroe","Africa/Libreville","America/Grenada","America/Cayenne","Europe/Guernsey","Europe/Gibraltar","America/Nuuk","America/Danmarkshavn","America/Scoresbysund","America/Thule","Africa/Banjul","Africa/Conakry","America/Guadeloupe","Africa/Malabo","Africa/Bissau","America/Guyana","Europe/Isle_of_Man","Europe/Jersey","Asia/Bishkek","Pacific/Tarawa","Pacific/Kanton","Pacific/Kiritimati","Indian/Comoro","America/St_Kitts","Asia/Pyongyang","America/Cayman","America/St_Lucia","Europe/Vaduz","Africa/Monrovia","Africa/Maseru","Africa/Tripoli","Europe/Monaco","Europe/Podgorica","America/Marigot","Indian/Antananarivo","Pacific/Majuro","Pacific/Kwajalein","Africa/Bamako","Pacific/Saipan","America/Martinique","Africa/Nouakchott","America/Montserrat","Europe/Malta","Africa/Blantyre","Africa/Maputo","Africa/Windhoek","Pacific/Noumea","Africa/Niamey","Pacific/Norfolk","Pacific/Nauru","Pacific/Niue","Pacific/Tahiti","Pacific/Marquesas","Pacific/Gambier","America/Miquelon","Pacific/Pitcairn","Asia/Gaza","Asia/Hebron","Pacific/Palau","Indian/Reunion","Africa/Kigali","Pacific/Guadalcanal","Indian/Mahe","Africa/Khartoum","Atlantic/St_Helena","Arctic/Longyearbyen","Africa/Freetown","Europe/San_Marino","Africa/Mogadishu","America/Paramaribo","Africa/Juba","Africa/Sao_Tome","America/Lower_Princes","Africa/Mbabane","America/Grand_Turk","Africa/Ndjamena","Africa/Lome","Asia/Dushanbe","Pacific/Fakaofo","Asia/Dili","Asia/Ashgabat","Pacific/Tongatapu","Pacific/Funafuti","Europe/Vatican","America/St_Vincent","America/Tortola","America/St_Thomas","Pacific/Efate","Pacific/Wallis","Pacific/Apia","Asia/Aden","Indian/Mayotte"],CITY_E=[["New York","US",-74.0,0,0],["Los Angeles","US",-118.2,1,0,"California"],["Chicago","US",-87.7,2,0,"Illinois"],["Houston","US",-95.4,2,0,"Texas"],["Phoenix","US",-112.1,3,0,"Arizona"],["Philadelphia","US",-75.2,0,0,"Pennsylvania"],["San Antonio","US",-98.5,2,0,"Texas"],["San Diego","US",-117.2,1,0,"California"],["Dallas","US",-96.8,2,0,"Texas"],["Austin","US",-97.7,2,0,"Texas"],["San Jose","US",-121.9,1,0,"California"],["Jacksonville","US",-81.7,0,0,"Florida"],["Fort Worth","US",-97.3,2,0,"Texas"],["Columbus","US",-83.0,0,0,"Ohio"],["Charlotte","US",-80.8,0,0,"North Carolina"],["Indianapolis","US",-86.2,4,0,"Indiana"],["San Francisco","US",-122.4,1,0,"California"],["Seattle","US",-122.3,1,0,"Washington"],["Denver","US",-105.0,5,0,"Colorado"],["Washington","US",-77.0,0,0,"Washington, D.C."],["Nashville","US",-86.8,2,0,"Tennessee"],["Oklahoma City","US",-97.5,2,0,"Oklahoma"],["El Paso","US",-106.5,5,0,"Texas"],["Boston","US",-71.1,0,0,"Massachusetts"],["Portland","US",-122.7,1,0,"Oregon"],["Las Vegas","US",-115.1,1,0,"Nevada"],["Detroit","US",-83.0,6,0,"Michigan"],["Memphis","US",-90.0,2,0,"Tennessee"],["Louisville","US",-85.8,7,0,"Kentucky"],["Baltimore","US",-76.6,0,0,"Maryland"],["Milwaukee","US",-87.9,2,0,"Wisconsin"],["Albuquerque","US",-106.7,5,0,"New Mexico"],["Tucson","US",-110.9,3,0,"Arizona"],["Fresno","US",-119.8,1,0,"California"],["Sacramento","US",-121.5,1,0,"California"],["Kansas City","US",-94.6,2,0,"Missouri"],["Atlanta","US",-84.4,0,0,"Georgia"],["Omaha","US",-95.9,2,0,"Nebraska"],["Raleigh","US",-78.6,0,0,"North Carolina"],["Miami","US",-80.2,0,0,"Florida"],["Minneapolis","US",-93.3,2,0,"Minnesota"],["Tulsa","US",-96.0,2,0,"Oklahoma"],["Tampa","US",-82.5,0,0,"Florida"],["New Orleans","US",-90.1,2,0,"Louisiana"],["Cleveland","US",-81.7,0,0,"Ohio"],["Honolulu","US",-157.9,8,0,"Hawaii"],["Orlando","US",-81.4,0,0,"Florida"],["St. Louis","US",-90.2,2,0,"Missouri"],["Pittsburgh","US",-80.0,0,0,"Pennsylvania"],["Cincinnati","US",-84.5,0,0,"Ohio"],["Anchorage","US",-149.9,9,0,"Alaska"],["Salt Lake City","US",-111.9,5,0,"Utah"],["Boise","US",-116.2,10,0,"Idaho"],["Buffalo","US",-78.9,0,0,"New York"],["Richmond","US",-77.4,0,0,"Virginia"],["Birmingham","US",-86.8,2,0,"Alabama"],["Des Moines","US",-93.6,2,0,"Iowa"],["Little Rock","US",-92.3,2,0,"Arkansas"],["Spokane","US",-117.4,1,0,"Washington"],["Hartford","US",-72.7,0,0,"Connecticut"],["Providence","US",-71.4,0,0,"Rhode Island"],["Knoxville","US",-83.9,0,0,"Tennessee"],["Newark","US",-74.2,0,0,"New Jersey"],["Riverside","US",-117.4,1,0,"California"],["Rochester","US",-77.6,0,0,"New York"],["Charleston","US",-79.9,0,0,"South Carolina"],["Savannah","US",-81.1,0,0,"Georgia"],["Madison","US",-89.4,2,0,"Wisconsin"],["Billings","US",-108.5,5,0,"Montana"],["Fargo","US",-96.8,2,0,"North Dakota"],["Sioux Falls","US",-96.7,2,0,"South Dakota"],["Burlington","US",-73.2,0,0,"Vermont"],["Cheyenne","US",-104.8,5,0,"Wyoming"],["Jackson","US",-90.2,2,0,"Mississippi"],["Portland","US",-70.3,0,0,"Maine"],["Manchester","US",-71.5,0,0,"New Hampshire"],["Wilmington","US",-75.5,0,0,"Delaware"],["Wichita","US",-97.3,2,0,"Kansas"],["Huntington","US",-82.4,0,0,"West Virginia"],["Grand Rapids","US",-85.7,6,0,"Michigan"],["Lubbock","US",-101.9,2,0,"Texas"],["Corpus Christi","US",-97.4,2,0,"Texas"],["Virginia Beach","US",-76.0,0,0,"Virginia"],["Tallahassee","US",-84.3,0,0,"Florida"],["Mobile","US",-88.0,2,0,"Alabama"],["Green Bay","US",-88.0,2,0,"Wisconsin"],["Eugene","US",-123.1,1,0,"Oregon"],["Reno","US",-119.8,1,0,"Nevada"],["Colorado Springs","US",-104.8,5,0,"Colorado"],["Santa Fe","US",-105.9,5,0,"New Mexico"],["Bakersfield","US",-119.0,1,0,"California"],["Syracuse","US",-76.1,0,0,"New York"],["Toledo","US",-83.6,0,0,"Ohio"],["Shreveport","US",-93.8,2,0,"Louisiana"],["Chattanooga","US",-85.3,0,0,"Tennessee"],["Lexington","US",-84.5,0,0,"Kentucky"],["Springfield","US",-89.7,2,0,"Illinois"],["Duluth","US",-92.1,2,0,"Minnesota"],["Missoula","US",-114.0,5,0,"Montana"],["Amarillo","US",-101.8,2,0,"Texas"],["Fairbanks","US",-147.7,9,0,"Alaska"],["Toronto","CA",-79.4,11,0,"Ontario"],["Montreal","CA",-73.6,11,0,"Quebec"],["Vancouver","CA",-123.1,12,0,"British Columbia"],["Calgary","CA",-114.1,13,0,"Alberta"],["Edmonton","CA",-113.5,13,0,"Alberta"],["Ottawa","CA",-75.7,11,0,"Ontario"],["Winnipeg","CA",-97.2,14,0,"Manitoba"],["Quebec","CA",-71.2,11,0],["Hamilton","CA",-79.9,11,0,"Ontario"],["Halifax","CA",-63.6,15,0,"Nova Scotia"],["Victoria","CA",-123.4,12,0,"British Columbia"],["Saskatoon","CA",-106.7,16,0,"Saskatchewan"],["Regina","CA",-104.6,16,0,"Saskatchewan"],["St. John's","CA",-52.7,17,0,"Newfoundland"],["Mexico City","MX",-99.1,18,0],["Guadalajara","MX",-103.3,18,0],["Monterrey","MX",-100.3,19,0],["Puebla","MX",-98.2,18,0],["Tijuana","MX",-117.0,20,0],["León","MX",-101.7,18,0],["Mérida","MX",-89.6,21,0],["Cancún","MX",-86.9,22,0],["Querétaro","MX",-100.4,18,0],["Oaxaca","MX",-96.7,18,0],["Veracruz","MX",-96.1,18,0],["Chihuahua","MX",-106.1,23,0],["Acapulco","MX",-99.9,18,0],["Guatemala City","GT",-90.5,24,0],["San Salvador","SV",-89.2,25,0],["Tegucigalpa","HN",-87.2,26,0],["Managua","NI",-86.3,27,0],["San José","CR",-84.1,28,0],["Panama City","PA",-79.5,29,0],["Havana","CU",-82.4,30,0],["Santo Domingo","DO",-69.9,31,0],["San Juan","PR",-66.1,32,0],["Kingston","JM",-76.8,33,0],["Port of Spain","TT",-61.5,34,0],["Port-au-Prince","HT",-72.3,35,0],["Nassau","BS",-77.3,36,0],["Bridgetown","BB",-59.6,37,0],["Bogotá","CO",-74.1,38,0],["Medellín","CO",-75.6,38,0],["Cali","CO",-76.5,38,0],["Barranquilla","CO",-74.8,38,0],["Cartagena","CO",-75.5,38,0],["Caracas","VE",-66.9,39,0],["Maracaibo","VE",-71.6,39,0],["Valencia","VE",-68.0,39,0],["Quito","EC",-78.5,40,1],["Guayaquil","EC",-79.9,40,1],["Lima","PE",-77.0,41,1],["Arequipa","PE",-71.5,41,1],["Cusco","PE",-72.0,41,1],["Trujillo","PE",-79.0,41,1],["La Paz","BO",-68.2,42,1],["Santa Cruz","BO",-63.2,42,1],["Santiago","CL",-70.7,43,1],["Valparaíso","CL",-71.6,43,1],["Concepción","CL",-73.0,43,1],["Antofagasta","CL",-70.4,43,1],["Buenos Aires","AR",-58.4,44,1],["Córdoba","AR",-64.2,45,1],["Rosario","AR",-60.7,45,1],["Mendoza","AR",-68.8,46,1],["Salta","AR",-65.4,47,1],["Montevideo","UY",-56.2,48,1],["Asunción","PY",-57.7,49,1],["São Paulo","BR",-46.6,50,1],["Rio de Janeiro","BR",-43.2,50,1],["Brasília","BR",-47.9,50,1],["Salvador","BR",-38.5,51,1],["Fortaleza","BR",-38.5,52,1],["Belo Horizonte","BR",-43.9,50,1],["Manaus","BR",-60.0,53,1],["Curitiba","BR",-49.3,50,1],["Recife","BR",-34.9,54,1],["Porto Alegre","BR",-51.2,50,1],["Belém","BR",-48.5,55,1],["Goiânia","BR",-49.3,50,1],["Florianópolis","BR",-48.5,50,1],["Natal","BR",-35.2,52,1],["Campinas","BR",-47.1,50,1],["Vitória","BR",-40.3,50,1],["London","GB",-0.1,56,0],["Manchester","GB",-2.2,56,0],["Birmingham","GB",-1.9,56,0],["Leeds","GB",-1.6,56,0],["Glasgow","GB",-4.2,56,0],["Edinburgh","GB",-3.2,56,0],["Liverpool","GB",-3.0,56,0],["Bristol","GB",-2.6,56,0],["Cardiff","GB",-3.2,56,0],["Belfast","GB",-5.9,56,0],["Newcastle","GB",-1.6,56,0],["Sheffield","GB",-1.5,56,0],["Nottingham","GB",-1.2,56,0],["Brighton","GB",-0.1,56,0],["Southampton","GB",-1.4,56,0],["Leicester","GB",-1.1,56,0],["Plymouth","GB",-4.1,56,0],["Aberdeen","GB",-2.1,56,0],["Dublin","IE",-6.2,57,0],["Cork","IE",-8.5,57,0],["Galway","IE",-9.1,57,0],["Limerick","IE",-8.6,57,0],["Paris","FR",2.3,58,0],["Marseille","FR",5.4,58,0],["Lyon","FR",4.8,58,0],["Toulouse","FR",1.4,58,0],["Nice","FR",7.2,58,0],["Nantes","FR",-1.6,58,0],["Strasbourg","FR",7.8,58,0],["Bordeaux","FR",-0.6,58,0],["Lille","FR",3.1,58,0],["Montpellier","FR",3.9,58,0],["Rennes","FR",-1.7,58,0],["Berlin","DE",13.4,59,0],["Hamburg","DE",10.0,59,0],["Munich","DE",11.6,59,0],["Cologne","DE",7.0,59,0],["Frankfurt","DE",8.7,59,0],["Stuttgart","DE",9.2,59,0],["Düsseldorf","DE",6.8,59,0],["Leipzig","DE",12.3,59,0],["Dresden","DE",13.8,59,0],["Hannover","DE",9.7,59,0],["Nuremberg","DE",11.1,59,0],["Bremen","DE",8.8,59,0],["Madrid","ES",-3.7,60,0],["Barcelona","ES",2.2,60,0],["Valencia","ES",-0.4,60,0],["Seville","ES",-6.0,60,0],["Zaragoza","ES",-0.9,60,0],["Málaga","ES",-4.4,60,0],["Bilbao","ES",-3.0,60,0],["Palma","ES",2.7,60,0],["Las Palmas","ES",-15.4,61,0],["Granada","ES",-3.6,60,0],["Alicante","ES",-0.5,60,0],["Lisbon","PT",-9.1,62,0],["Porto","PT",-8.6,62,0],["Faro","PT",-7.9,62,0],["Funchal","PT",-16.9,63,0],["Rome","IT",12.5,64,0],["Milan","IT",9.2,64,0],["Naples","IT",14.2,64,0],["Turin","IT",7.7,64,0],["Palermo","IT",13.4,64,0],["Florence","IT",11.2,64,0],["Bologna","IT",11.3,64,0],["Venice","IT",12.3,64,0],["Genoa","IT",8.9,64,0],["Bari","IT",16.9,64,0],["Catania","IT",15.1,64,0],["Verona","IT",11.0,64,0],["Amsterdam","NL",4.9,65,0],["Rotterdam","NL",4.5,65,0],["The Hague","NL",4.3,65,0],["Eindhoven","NL",5.5,65,0],["Groningen","NL",6.6,65,0],["Brussels","BE",4.3,66,0],["Antwerp","BE",4.4,66,0],["Liège","BE",5.6,66,0],["Luxembourg","LU",6.1,67,0],["Zurich","CH",8.6,68,0],["Geneva","CH",6.2,68,0],["Basel","CH",7.5,68,0],["Bern","CH",7.4,68,0],["Vienna","AT",16.4,69,0],["Graz","AT",15.4,69,0],["Salzburg","AT",13.0,69,0],["Innsbruck","AT",11.4,69,0],["Copenhagen","DK",12.6,70,0],["Aarhus","DK",10.2,70,0],["Stockholm","SE",18.1,71,0],["Gothenburg","SE",12.0,71,0],["Malmö","SE",13.0,71,0],["Oslo","NO",10.8,72,0],["Bergen","NO",5.2,72,0],["Trondheim","NO",10.4,72,0],["Helsinki","FI",24.9,73,0],["Tampere","FI",23.8,73,0],["Oulu","FI",25.5,73,0],["Reykjavík","IS",-21.9,74,0],["Warsaw","PL",21.0,75,0],["Kraków","PL",19.9,75,0],["Gdańsk","PL",18.7,75,0],["Wrocław","PL",17.0,75,0],["Poznań","PL",17.0,75,0],["Łódź","PL",19.5,75,0],["Prague","CZ",14.5,76,0],["Brno","CZ",16.6,76,0],["Bratislava","SK",17.1,77,0],["Budapest","HU",19.1,78,0],["Bucharest","RO",26.1,79,0],["Cluj-Napoca","RO",23.6,79,0],["Timișoara","RO",21.2,79,0],["Sofia","BG",23.3,80,0],["Varna","BG",27.9,80,0],["Athens","GR",23.7,81,0],["Thessaloniki","GR",22.9,81,0],["Belgrade","RS",20.5,82,0],["Zagreb","HR",16.0,83,0],["Split","HR",16.5,83,0],["Ljubljana","SI",14.5,84,0],["Sarajevo","BA",18.4,85,0],["Skopje","MK",21.4,86,0],["Tirana","AL",19.8,87,0],["Kyiv","UA",30.5,88,0],["Kharkiv","UA",36.2,88,0],["Odesa","UA",30.7,88,0],["Lviv","UA",24.0,88,0],["Minsk","BY",27.6,89,0],["Vilnius","LT",25.3,90,0],["Riga","LV",24.1,91,0],["Tallinn","EE",24.7,92,0],["Chișinău","MD",28.9,93,0],["Moscow","RU",37.6,94,0],["Saint Petersburg","RU",30.3,94,0],["Novosibirsk","RU",82.9,95,0],["Yekaterinburg","RU",60.6,96,0],["Kazan","RU",49.1,94,0],["Vladivostok","RU",131.9,97,0],["Sochi","RU",39.7,94,0],["Samara","RU",50.2,98,0],["Krasnoyarsk","RU",92.9,99,0],["Irkutsk","RU",104.3,100,0],["Istanbul","TR",29.0,101,0],["Ankara","TR",33.0,101,0],["İzmir","TR",27.1,101,0],["Antalya","TR",30.7,101,0],["Adana","TR",35.3,101,0],["Tbilisi","GE",44.8,102,0],["Yerevan","AM",44.5,103,0],["Baku","AZ",49.9,104,0],["Almaty","KZ",76.9,105,0],["Astana","KZ",71.4,105,0],["Tashkent","UZ",69.2,106,0],["Jerusalem","IL",35.2,107,0],["Tel Aviv","IL",34.8,107,0],["Haifa","IL",35.0,107,0],["Amman","JO",35.9,108,0],["Beirut","LB",35.5,109,0],["Damascus","SY",36.3,110,0],["Baghdad","IQ",44.4,111,0],["Tehran","IR",51.4,112,0],["Shiraz","IR",52.5,112,0],["Isfahan","IR",51.7,112,0],["Mashhad","IR",59.6,112,0],["Riyadh","SA",46.8,113,0],["Jeddah","SA",39.2,113,0],["Mecca","SA",39.8,113,0],["Dammam","SA",50.1,113,0],["Dubai","AE",55.3,114,0],["Abu Dhabi","AE",54.4,114,0],["Doha","QA",51.5,115,0],["Kuwait City","KW",48.0,116,0],["Manama","BH",50.6,117,0],["Muscat","OM",58.6,118,0],["Cairo","EG",31.2,119,0],["Alexandria","EG",29.9,119,0],["Casablanca","MA",-7.6,120,0],["Rabat","MA",-6.8,120,0],["Marrakesh","MA",-8.0,120,0],["Algiers","DZ",3.1,121,0],["Tunis","TN",10.2,122,0],["Lagos","NG",3.4,123,0],["Abuja","NG",7.3,123,0],["Kano","NG",8.5,123,0],["Accra","GH",-0.2,124,0],["Dakar","SN",-17.6,125,0],["Abidjan","CI",-4.0,126,0],["Douala","CM",9.7,127,0],["Nairobi","KE",36.8,128,1],["Mombasa","KE",39.7,128,1],["Addis Ababa","ET",38.7,129,0],["Kampala","UG",32.6,130,0],["Dar es Salaam","TZ",39.3,131,1],["Johannesburg","ZA",28.1,132,1],["Cape Town","ZA",18.4,132,1],["Durban","ZA",31.0,132,1],["Pretoria","ZA",28.2,132,1],["Harare","ZW",31.1,133,1],["Lusaka","ZM",28.3,134,1],["Luanda","AO",13.2,135,1],["Port Louis","MU",57.5,136,1],["Mumbai","IN",72.8,137,0],["Delhi","IN",77.2,137,0],["Bengaluru","IN",77.6,137,0],["Hyderabad","IN",78.5,137,0],["Chennai","IN",80.3,137,0],["Kolkata","IN",88.4,137,0],["Pune","IN",73.9,137,0],["Ahmedabad","IN",72.6,137,0],["Jaipur","IN",75.8,137,0],["Lucknow","IN",80.9,137,0],["Surat","IN",72.8,137,0],["Kochi","IN",76.3,137,0],["Goa","IN",73.8,137,0],["Chandigarh","IN",76.8,137,0],["Bhopal","IN",77.4,137,0],["Nagpur","IN",79.1,137,0],["Guwahati","IN",91.7,137,0],["Patna","IN",85.1,137,0],["Indore","IN",75.9,137,0],["Karachi","PK",67.0,138,0],["Lahore","PK",74.3,138,0],["Islamabad","PK",73.2,138,0],["Dhaka","BD",90.4,139,0],["Chittagong","BD",91.8,139,0],["Colombo","LK",79.8,140,0],["Kathmandu","NP",85.3,141,0],["Malé","MV",73.5,142,0],["Bangkok","TH",100.5,143,0],["Chiang Mai","TH",99.0,143,0],["Phuket","TH",98.4,143,0],["Pattaya","TH",100.9,143,0],["Khon Kaen","TH",102.8,143,0],["Hat Yai","TH",100.5,143,0],["Ho Chi Minh City","VN",106.7,144,0],["Hanoi","VN",105.8,143,0],["Da Nang","VN",108.2,144,0],["Hue","VN",107.6,144,0],["Can Tho","VN",105.8,144,0],["Haiphong","VN",106.7,143,0],["Nha Trang","VN",109.2,144,0],["Manila","PH",121.0,145,0],["Quezon City","PH",121.0,145,0],["Cebu","PH",123.9,145,0],["Davao","PH",125.6,145,0],["Iloilo","PH",122.6,145,0],["Baguio","PH",120.6,145,0],["Cagayan de Oro","PH",124.6,145,0],["Jakarta","ID",106.8,146,1],["Surabaya","ID",112.8,146,1],["Bandung","ID",107.6,146,1],["Medan","ID",98.7,146,0],["Denpasar","ID",115.2,147,1],["Yogyakarta","ID",110.4,146,1],["Semarang","ID",110.4,146,1],["Makassar","ID",119.4,147,1],["Palembang","ID",104.7,146,1],["Kuala Lumpur","MY",101.7,148,0],["Penang","MY",100.3,148,0],["Johor Bahru","MY",103.7,148,0],["Kuching","MY",110.3,149,0],["Kota Kinabalu","MY",116.1,149,0],["Ipoh","MY",101.1,148,0],["Singapore","SG",103.9,150,0],["Phnom Penh","KH",104.9,151,0],["Siem Reap","KH",103.9,151,0],["Vientiane","LA",102.6,152,0],["Yangon","MM",96.2,153,0],["Mandalay","MM",96.1,153,0],["Bandar Seri Begawan","BN",114.9,154,0],["Beijing","CN",116.4,155,0],["Shanghai","CN",121.5,155,0],["Guangzhou","CN",113.2,155,0],["Shenzhen","CN",114.1,155,0],["Chengdu","CN",104.1,155,0],["Chongqing","CN",106.6,155,0],["Wuhan","CN",114.3,155,0],["Hangzhou","CN",120.2,155,0],["Nanjing","CN",118.8,155,0],["Xi'an","CN",108.9,155,0],["Tianjin","CN",117.2,155,0],["Qingdao","CN",120.4,155,0],["Dalian","CN",121.6,155,0],["Harbin","CN",126.7,155,0],["Shenyang","CN",123.4,155,0],["Xiamen","CN",118.1,155,0],["Kunming","CN",102.7,155,0],["Hong Kong","HK",114.2,156,0],["Macau","MO",113.5,157,0],["Taipei","TW",121.5,158,0],["Kaohsiung","TW",120.3,158,0],["Taichung","TW",120.7,158,0],["Tainan","TW",120.2,158,0],["Ulaanbaatar","MN",106.9,159,0],["Tokyo","JP",139.8,160,0],["Osaka","JP",135.5,160,0],["Kyoto","JP",135.8,160,0],["Nagoya","JP",136.9,160,0],["Yokohama","JP",139.6,160,0],["Sapporo","JP",141.3,160,0],["Fukuoka","JP",130.4,160,0],["Kobe","JP",135.2,160,0],["Hiroshima","JP",132.5,160,0],["Sendai","JP",140.9,160,0],["Naha","JP",127.7,160,0],["Kanazawa","JP",136.7,160,0],["Kumamoto","JP",130.7,160,0],["Niigata","JP",139.1,160,0],["Seoul","KR",127.0,161,0],["Busan","KR",129.1,161,0],["Incheon","KR",126.7,161,0],["Daegu","KR",128.6,161,0],["Daejeon","KR",127.4,161,0],["Gwangju","KR",126.9,161,0],["Ulsan","KR",129.3,161,0],["Jeju","KR",126.5,161,0],["Suwon","KR",127.0,161,0],["Jeonju","KR",127.1,161,0],["Gangneung","KR",128.9,161,0],["Sydney","AU",151.2,162,1,"New South Wales"],["Melbourne","AU",145.0,163,1,"Victoria"],["Brisbane","AU",153.0,164,1,"Queensland"],["Perth","AU",115.9,165,1,"Western Australia"],["Adelaide","AU",138.6,166,1,"South Australia"],["Canberra","AU",149.2,162,1],["Gold Coast","AU",153.4,164,1,"Queensland"],["Hobart","AU",147.3,167,1,"Tasmania"],["Darwin","AU",130.8,168,1,"Northern Territory"],["Newcastle","AU",151.8,162,1,"New South Wales"],["Cairns","AU",145.8,164,1,"Queensland"],["Auckland","NZ",174.8,169,1],["Wellington","NZ",174.8,169,1],["Christchurch","NZ",172.6,169,1],["Dunedin","NZ",170.5,169,1],["Hamilton","NZ",175.3,169,1],["Suva","FJ",178.4,170,1],["Port Moresby","PG",147.2,171,1],["Hagåtña","GU",144.8,172,0],["Andorra","AD",1.5,173,0],["Kabul","AF",69.2,174,0],["Antigua","AG",-61.8,175,0],["Anguilla","AI",-63.1,176,0],["Pago Pago","AS",-170.7,177,1],["Aruba","AW",-70.0,178,0],["Mariehamn","AX",19.9,179,0],["Ouagadougou","BF",-1.5,180,0],["Bujumbura","BI",29.4,181,1],["Porto-Novo","BJ",2.6,182,0],["St Barthelemy","BL",-62.9,183,0],["Bermuda","BM",-64.8,184,0],["Bonaire","BQ",-68.3,185,0],["Thimphu","BT",89.7,186,0],["Gaborone","BW",25.9,187,1],["Belize","BZ",-88.2,188,0],["Cocos","CC",96.9,189,1],["Kinshasa","CD",15.3,190,1],["Lubumbashi","CD",27.5,191,1],["Bangui","CF",18.6,192,0],["Brazzaville","CG",15.3,193,1],["Rarotonga","CK",-159.8,194,1],["Cape Verde","CV",-23.5,195,0],["Willemstad","CW",-69.0,196,0],["Christmas","CX",105.7,197,1],["Nicosia","CY",33.4,198,0],["Famagusta","CY",34.0,199,0],["Djibouti","DJ",43.1,200,0],["Dominica","DM",-61.4,201,0],["Laayoune","EH",-13.2,202,0],["Asmara","ER",38.9,203,0],["Stanley","FK",-57.9,204,1],["Chuuk","FM",151.8,205,0],["Pohnpei","FM",158.2,206,0],["Kosrae","FM",163.0,207,0],["Faroe","FO",-6.8,208,0],["Libreville","GA",9.4,209,0],["Grenada","GD",-61.8,210,0],["Cayenne","GF",-52.3,211,0],["Guernsey","GG",-2.5,212,0],["Gibraltar","GI",-5.3,213,0],["Nuuk","GL",-51.7,214,0],["Danmarkshavn","GL",-18.7,215,0],["Scoresbysund","GL",-22.0,216,0],["Thule","GL",-68.8,217,0],["Banjul","GM",-16.6,218,0],["Conakry","GN",-13.7,219,0],["Guadeloupe","GP",-61.5,220,0],["Malabo","GQ",8.8,221,0],["Bissau","GW",-15.6,222,0],["Guyana","GY",-58.2,223,0],["Isle of Man","IM",-4.5,224,0],["Jersey","JE",-2.1,225,0],["Bishkek","KG",74.6,226,0],["Tarawa","KI",173.0,227,0],["Kanton","KI",-171.7,228,1],["Kiritimati","KI",-157.3,229,0],["Moroni","KM",43.3,230,1],["St Kitts","KN",-62.7,231,0],["Pyongyang","KP",125.8,232,0],["Cayman","KY",-81.4,233,0],["St Lucia","LC",-61.0,234,0],["Vaduz","LI",9.5,235,0],["Monrovia","LR",-10.8,236,0],["Maseru","LS",27.5,237,1],["Tripoli","LY",13.2,238,0],["Monaco","MC",7.4,239,0],["Podgorica","ME",19.3,240,0],["Marigot","MF",-63.1,241,0],["Antananarivo","MG",47.5,242,1],["Majuro","MH",171.2,243,0],["Kwajalein","MH",167.3,244,0],["Bamako","ML",-8.0,245,0],["Saipan","MP",145.8,246,0],["Martinique","MQ",-61.1,247,0],["Nouakchott","MR",-15.9,248,0],["Montserrat","MS",-62.2,249,0],["Malta","MT",14.5,250,0],["Blantyre","MW",35.0,251,1],["Maputo","MZ",32.6,252,1],["Windhoek","NA",17.1,253,1],["Nouméa","NC",166.4,254,1],["Niamey","NE",2.1,255,0],["Norfolk","NF",168.0,256,1],["Nauru","NR",166.9,257,1],["Niue","NU",-169.9,258,1],["Tahiti","PF",-149.6,259,1],["Marquesas","PF",-139.5,260,1],["Gambier","PF",-134.9,261,1],["Miquelon","PM",-56.3,262,0],["Pitcairn","PN",-130.1,263,1],["Gaza","PS",34.5,264,0],["Hebron","PS",35.1,265,0],["Palau","PW",134.5,266,0],["Saint-Denis","RE",55.5,267,1],["Kigali","RW",30.1,268,1],["Guadalcanal","SB",160.2,269,1],["Victoria","SC",55.5,270,1],["Khartoum","SD",32.5,271,0],["Jamestown","SH",-5.7,272,1],["Longyearbyen","SJ",16.0,273,0],["Freetown","SL",-13.2,274,0],["San Marino","SM",12.5,275,0],["Mogadishu","SO",45.4,276,0],["Paramaribo","SR",-55.2,277,0],["Juba","SS",31.6,278,0],["São Tomé","ST",6.7,279,0],["Philipsburg","SX",-63.0,280,0],["Mbabane","SZ",31.1,281,1],["Grand Turk","TC",-71.1,282,0],["Ndjamena","TD",15.1,283,0],["Lomé","TG",1.2,284,0],["Dushanbe","TJ",68.8,285,0],["Fakaofo","TK",-171.2,286,1],["Dili","TL",125.6,287,1],["Ashgabat","TM",58.4,288,0],["Nuku'alofa","TO",-175.2,289,1],["Funafuti","TV",179.2,290,1],["Vatican","VA",12.4,291,0],["St Vincent","VC",-61.2,292,0],["Tortola","VG",-64.6,293,0],["St Thomas","VI",-64.9,294,0],["Port Vila","VU",168.4,295,1],["Wallis","WF",-176.2,296,1],["Apia","WS",-171.7,297,1],["Aden","YE",45.2,298,0],["Mamoudzou","YT",45.2,299,1]];

// ── 외국어판 셈: 태어난 도시의 그날 시차(서머타임까지)로 여덟 글자를 뽑음. 규칙은 한국어판 s1_calc·s3_engine 그대로
// 그 도시 시계로 y-m-d hh:mm 일 때 세계시와의 차(분)
const TZF={};
function tzMin(tz,y,m,d,hh,mm,lon){try{const f=TZF[tz]||(TZF[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'})),w=Date.UTC(y,m-1,d,hh,mm);let o=0;for(let i=0;i<3;i++){const t=w-o*6e4,p={};for(const x of f.formatToParts(new Date(t)))p[x.type]=+x.value;o=Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour%24,p.minute)-t)/6e4);}return o;}catch(e){return Math.round((lon||0)/15)*60;}}
// P={y,m,d,hh,mm,noTime,sex,pl 태어난 곳(place.js)}. 점검용으로 ct(도시 번호)도 받음
function chart(b){const c=b.pl?[0,0,b.pl.lon,b.pl.tz,b.pl.lat<-23.4?1:0]:[0,0,CITY_E[b.ct][2],TZS[CITY_E[b.ct][3]],CITY_E[b.ct][4]],q={...b,lon:c[2]||.01},R=analyze(q,{tz:tzMin(c[3],b.y,b.m,b.d,b.noTime?12:b.hh,b.noTime?0:b.mm,c[2])});R.south=c[4];return R;}

// ── 도움말: 자리·글자
const cE=(R,e)=>{const o=[];for(let i=0;i<4;i++){if(R.p.s[i]!=null&&SE(R.p.s[i])===e)o.push(i);if(R.p.b[i]!=null&&BE[R.p.b[i]]===e)o.push(i+4);}return o;};
const cG=(R,g)=>{const o=[];for(let i=0;i<4;i++){if(R.sipS[i]!=null&&R.sipS[i]>>1===g)o.push(i);if(R.sipB[i]!=null&&R.sipB[i]>>1===g)o.push(i+4);}return o;};
const spG=R=>R.b.sex==='m'?2:3,spE=R=>[0,1,2,3,4].find(e=>relE(R.me,e)===spG(R)),topG=R=>[0,1,2,3,4].sort((a,b)=>R.r5[b]-R.r5[a])[0],talkN=R=>{const e=R.sipN[2]+R.sipN[3];return e<.6?0:e<2.1?1:2;};
const uq=L=>[...new Set(L)],salC=(R,K)=>uq(R.sal.filter(s=>K.includes(s.k)).flatMap(s=>s.at.map(i=>i+(s.k==='woldeok'?0:4))));
// 사랑 점수(한국어판 topicV 의 love 와 같음)
function loveV(R,Y){let v=Y.v;const sp=spG(R);for(const[x,c]of[[Y.sip,1],[Y.sipB,.7]]){const g=x>>1;v+=c*(g===sp?10:g===1?3:g===0?-4:0);}
 if(Y.hp)v+=8;if(Y.ch)v-=6;v=clamp(Math.round(v),20,98);return v<58?Math.round(58-(58-v)*.3):v;}

// ── 장점 스물여덟: 재는 식은 한국어판 TRAIT 에서 build.py 가 옮겨 옴(TV). 어느 쪽 사람이든 제일 높은 것부터
const TK=Object.keys(TV);
const CLASH_E={say:R=>R.sipN[2]+R.sipN[3]<.6,open:R=>R.sipN[2]+R.sipN[3]<.6,body:R=>R.str<2,love:R=>R.inter.some(x=>x.k==='충'&&(x.i===2||x.j===2)),flex:R=>R.me===4&&!salC(R,['yeokma']).length};
const rawT=R=>{const h=k=>R.sal.some(s=>s.k===k)?1:0;return TK.map(k=>Math.round(TV[k].v(R,R.sipN,R.mix,h)*10));},pctT=(j,v)=>{const c=CUT_T[j];for(let i=0;i<c.length;i++)if(v>=c[i])return i+1;return null;};
function best(R){if(R._bt)return R._bt;const v=rawT(R),L=TK.map((k,j)=>({k,f:TV[k].f,j,v:v[j],p:pctT(j,v[j])})).filter(x=>x.p!=null&&!(CLASH_E[x.k]&&CLASH_E[x.k](R))).sort((a,b)=>a.p-b.p||b.v/CUT_T[b.j][0]-a.v/CUT_T[a.j][0]),F=new Set(),o=[];for(const x of L)if(!F.has(x.f)){F.add(x.f);o.push(x);}return R._bt=o;}
const titleId=R=>{const b=best(R)[0];return(b?b.j:28)*10+R.gyeok;};
const sceneKey=R=>{const h=R.p.b[3];return`s${R.me}${R.season}${h==null?'d':h>=4&&h<=8?'d':[2,3,9].includes(h)?'e':'n'}`;};

// en/rare.js 로 만듦. 사주 333096개 가운데 10,000명당 수
const TIT_R=[19,14,14,17,13,7,54,27,13,15,18,93,37,23,93,27,28,27,32,18,14,12,89,89,2,8,20,20,9,10,20,28,5,8,16,81,10,37,7,4,10,16,12,8,22,9,14,13,74,69,12,3,6,8,176,100,18,18,14,13,11,8,23,13,11,161,18,8,15,36,10,3,66,73,47,85,0,0,9,15,29,38,31,117,53,44,36,36,44,39,29,54,11,9,12,11,137,118,40,41,11,8,14,24,20,36,13,208,8,22,5,5,36,12,18,9,24,9,39,144,15,4,19,221,10,14,21,31,39,19,19,18,252,5,21,16,55,36,25,21,7,14,17,47,22,52,33,21,23,74,61,42,14,10,11,8,12,13,11,12,10,103,23,43,27,37,76,44,20,30,52,55,44,35,47,41,121,33,86,72,2,0,3,2,2,4,2,16,27,1,26,13,58,31,130,19,75,24,60,23,32,11,90,79,84,81,98,79,100,93,2,1,10,14,8,22,24,18,97,96,50,51,23,7,15,11,16,14,107,83,36,58,11,16,15,13,84,11,41,5,9,13,81,56,126,7,26,14,9,9,9,7,28,25,18,18,37,32,154,6,29,34,41,29,55,41,41,21,48,82,20,19,49,42,20,87,25,100,21,14,0,0,0,0,0,0,0,0,0,0];

// ── 글을 고르는 작은 셈. 글 자체는 en/lang/*.js
const ELC=['#2f8a6c','#c2402f','#b8862f','#8d9aa1','#2f4f8e'],HELPC=ELC;
const sceneT=R=>{const h=R.p.b[3],s=T.sea[R.season*3+(R.p.b[1]+10)%12%3];return F(h==null?T.scene0:T.scene,{me:T.me[R.me],s,h:h==null?'':T.hr[h]});};
const TF={sw:{n:[.5,.4],t:[.5,.38],g:[.51,.36],w:[.53,.38],s:[.5,.37]},eh:{n:[.47,.34],t:[.47,.32],g:[.47,.31],w:[.47,.33],s:[.45,.32]}};
const titleE=R=>{const b=best(R)[0];return F(T.title,{a:b?T.tr[b.k][0]:T.adj0,n:T.noun[R.gyeok]});};
const rareN=R=>{const q=10000/Math.max(1,TIT_R[titleId(R)]);return NFM(q>=1000?Math.round(q/100)*100:q>=100?Math.round(q/10)*10:Math.round(q));};
const rareE=R=>F(T.rare,{n:rareN(R)}),topP=p=>F(T.top,{p});
const helpWhy=R=>{const y=R.yong,w=T.hw;if(R.season===1&&y===4)return w.hot;if(R.season===3&&y===1)return w.cold;return F(R.mix[y]<.1?w.low:w.r[relE(R.me,y)],{e:T.el[y]});};
const NXK=['marry','pair','again','money','job','ny'],nyY=()=>{const d=now();return d.getMonth()>=9?d.getFullYear()+1:d.getFullYear();},nxT=k=>F(T.next[k][0],{Y:Yr(nyY())});

// ── 사랑 풀이(무료 한 번): 물음 하나에 카드 하나. 글은 모두 언어 묶음(T)에 있음. 근거 한 줄 + 이야기 + 해 볼 일
const LST_E=['Single','I like someone','Together','Married'];
// ── 셈
const MATCH_A=b=>{const g=SAM.find(q=>q.slice(0,3).includes(b)).slice(0,3).filter(x=>x!==b),h=[...Array(12).keys()].find(x=>isHap6(x,b));return[h,...g.filter(x=>x!==h)];};
// 그 띠로 태어난 해: 나와 나이가 가까운 어른만
const aniY=(a,by,cy)=>{const o=[],w=cy-by<21?2:9;for(let y=by-w;y<=by+w;y++)if(((y-4)%12+12)%12===a&&(cy-y>=19||cy-by<19))o.push(y);return o;};
const whereP=R=>{const g=spG(R);for(const i of[1,2,3,0]){if(i!==2&&R.sipS[i]!=null&&R.sipS[i]>>1===g)return[i,[i]];if(R.sipB[i]!=null&&R.sipB[i]>>1===g)return[i,[i+4]];}return['x',[]];};
const yKey=(R,Y)=>Y.sip>>1===spG(R)||Y.sipB>>1===spG(R)?'sp':Y.hp?'hp':Y.ch?'ch':Y.sip>>1;
function loveYears(R,y0,two){const L=[...Array(10)].map((_,i)=>{const Y=R.year(y0+i);return{y:y0+i,Y,v:loveV(R,Y),k:yKey(R,Y)};}),od=q=>q.slice().sort((a,b)=>b.v-a.v||a.y-b.y);
 od(L.slice(0,3))[0].best=1;od(L.filter(x=>!x.best)).slice(0,2).forEach(x=>x.best=1);   // 앞으로 3년 안에서 제일 좋은 해 하나 + 나머지에서 둘
 const Q=T.yr[two?'b':'a'],u={};L.forEach(x=>{const g=x.best||x.v>=70?0:1,n=k=>(u[k+'_'+g]||0),K=[x.k,x.Y.sip>>1,x.Y.sipB>>1,x.Y.hp?'hp':x.k,0,1,2,3,4],k=K.find(q=>n(q)<2);x.t=Q[k][g][n(k)];u[k+'_'+g]=n(k)+1;});return L;}
function loveMonths(R,d0){const L=[];for(let i=1;i<=12;i++){const t=new Date(d0.getFullYear(),d0.getMonth()+i,1),y=t.getFullYear(),m=t.getMonth()+1;L.push({y,m,v:loveV(R,R.month(y,m)),M:R.month(y,m)});}L.slice().sort((a,b)=>b.v-a.v).slice(0,3).forEach(x=>x.best=1);const u={};L.filter(x=>x.best).forEach(x=>{let k=x.M.sip>>1;if((u[k]||0)>1)k=(k+2)%5;x.t=T.mon[k][u[k]||0];u[k]=(u[k]||0)+1;});return L;}
function loveDays(R,d0){const L=[],b=R.p.b[2],gp=x=>SAM.findIndex(q=>q.slice(0,3).includes(x));for(let i=1;i<=60;i++){const t=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i),y=t.getFullYear(),m=t.getMonth()+1,d=t.getDate(),w=t.getDay(),D=R.day(y,m,d);let s=0,k=4;
  if(D.sip>>1===spG(R)){s+=1;k=3;}if(gp(D.b)===gp(b)&&D.b!==b){s+=2;k=1;}if(ganHap(D.s,R.me)){s+=2;k=2;}if(isHap6(D.b,b)){s+=3;k=0;}if(isChung(D.b,b))s-=4;if(isWon(D.b,b))s-=2;if(w===0||w===6)s+=.5;L.push({i,m,d,w,s,k});}
 const g=[];for(const x of L.sort((a,b)=>b.s-a.s||a.i-b.i)){if(g.some(q=>Math.abs(q.i-x.i)<4))continue;g.push(x);if(g.length===3)break;}const u={};return g.sort((a,b)=>a.i-b.i).map(x=>{const n=u[x.k]||0;u[x.k]=n+1;return{...x,t:T.day[x.k][n]};});}

// ── 풀이 차례. {h 물음, a 답 제목, w 근거, z 켤 칸, t 글, x 더 붙일 그림}
function loveRead(R,b,st,d0){const cy=d0.getMonth()>=9?d0.getFullYear()+1:d0.getFullYear(),two=st>=2?1:0,db=R.p.b[2],se=spE(R),an=T.ani[db],yrs=loveYears(R,cy,two),bestY=yrs.filter(x=>x.best),[wi,wz]=whereP(R),tg=topG(R),yn=loveV(R,R.year(cy))>=64,nx=bestY.find(x=>x.y>cy)||{y:cy+1},M=MATCH_A(db),bad=(db+6)%12,e=SE(R.me),q=T.q,w=T.w;
 const now=T.now[st][yn?0:1],aY=a=>aniY(a,b.y,d0.getFullYear()).map(Yr).join(CM),hid=cE(R,se).length?0:1;
 const how={h:q.how,a:T.how[R.sipB[2]][0],z:[6],w:F(w.how,{c:BR_H[db],a:an}),t:T.how[R.sipB[2]][1]},
 nw={h:q.now,a:now[0],t:F(now[1],{Y:Yr(nx.y)}),msg:T.msg[st][talkN(R)]},
 yr={h:q.yr[two],a:bestY.map(x=>Yr(x.y)).join(' · '),first:bestY[0].y,w:w.yr,yrs,t:'',do:(u=>bestY.map(x=>{const k=x.Y.sip>>1;u[k]=(u[k]||0)+1;return[x.y,x.y-b.y,T.do[two?'b':'a'][k][Math.min(u[k],2)-1]];}))({})},
 who={h:q.who[two],a:T.who[se][0],z:cE(R,se),w:F(hid?w.who2:w.who,{e:T.el[se]}),t:T.who[se][1],ani:db},
 whr={h:q.whr,a:T.where[wi][0],z:wz,w:wi==='x'?w.whrx:w.whr[wi],t:`${T.where[wi][1]}${SP}${F(T.goodPl,{p:T.place[se]})}`},
 hit={h:q.hit[two],a:T.hit[tg][two],z:cG(R,tg),w:F(w.hit,{e:T.el[(e+tg)%5]}),t:T.hit[tg][2]+SP+T.hit[tg][3+two]},
 mee={h:q.me[two],a:T.lme[R.me][0],z:[2],w:F(w.me,{me:T.meIs[R.me],e:T.el[e]}),t:T.lme[R.me][1]},
 fit=two?{h:q.fit[1],a:T.fit2[R.yong][0],w:F(w.fit[1],{e:T.el[R.yong]}),t:T.fit2[R.yong][1]}:{h:q.fit[0],a:T.fit[R.yong][0],w:F(w.fit[0],{e:T.el[R.yong]}),t:T.fit[R.yong][1],match:M.map(a=>[a,aY(a)]),slow:[bad,T.slow[R.gi]]},
 stg={h:q.stg[two],a:T.sg[R.sipB[2]>>1],stg:T.stg[R.sipB[2]>>1],w:F(w.stg,{a:an}),t:''},
 mon={h:q.mon,mon:loveMonths(R,d0),t:''},
 day={h:q.day[two],a:T.lab.day3,days:loveDays(R,d0),t:''},
 fix={h:q.fix,a:T.fix[e][0],z:[2],w:F(w.fix,{e:T.el[e]}),t:T.fix[e][1]},
 todo={h:q.todo,todo:[T.help[R.yong].c,T.date[R.yong],T.help[R.yong].d].map((x,i)=>[T.lab.todo[i],x]),t:''};
 mon.a=mon.mon.filter(x=>x.best).map(x=>MONL[x.m-1]).join(' · ');
 return two?[how,nw,yr,who,mee,hit,mon,day,fit,stg,fix,todo]:[how,nw,yr,who,whr,hit,mee,fit,stg,mon,day,fix,todo];}

// ── 파는 풀이 여섯: 내년·궁합·결혼·헤어진 사람·돈·일. 글은 en/lang/more/*.js(NKM), 셈은 여기. 물음 하나에 카드 하나(love.js 와 같은 모양)
const MK={},NKM=(c,p)=>{MK[c]=p;};window.NKM=NKM;
let TM=null;
const GWI=[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[2,6],[5,3],[5,3]];
// 갈래 점수: 한국어판 topicV 의 money·job 과 같음. love 는 calc.js 의 loveV
function topV(R,k,Y){if(k==='love')return loveV(R,Y);let v=Y.v;const s=R.str;for(const[x,c]of[[Y.sip,1],[Y.sipB,.7]]){const g=x>>1;if(k==='money')v+=c*[s<=1?4:-7,5,s<=1?2:9,1,s<=1?4:-2][g];if(k==='job')v+=c*[-2,3,3,s<=1?3:9,6][g];}if(k==='job'&&Y.cm)v-=5;if(k==='money'&&Y.ch)v-=4;v=clamp(Math.round(v),20,98);return v<58?Math.round(58-(58-v)*.3):v;}
const samK=(x,y)=>x!==y&&SAM.findIndex(q=>q.slice(0,3).includes(x))===SAM.findIndex(q=>q.slice(0,3).includes(y)),seatK=(x,y)=>isHap6(x,y)?'hap':isChung(x,y)?'ch':samK(x,y)?'sam':isWon(x,y)?'won':'no';
const top2=R=>[0,1,2,3,4].sort((a,b)=>R.r5[b]-R.r5[a])[1],nowY0=d0=>d0.getMonth()>=9?d0.getFullYear()+1:d0.getFullYear();
// 줄 목록에서 겹치지 않게 고름. pool[열쇠] = [좋을 때, 보통 때]
function picker(pool){const u=new Set(),all=Object.keys(pool);return(keys,g)=>{for(const k of[...keys.map(String),...all]){const t=pool[k]&&pool[k][g];if(t&&!u.has(t)){u.add(t);return t;}}for(const k of all)for(const t of pool[k])if(!u.has(t)){u.add(t);return t;}return pool[keys[0]][g];};}
// 두 사람 점수: 한국어판 pairUp 의 셈만
function pairV(A,B){let v=60;const a=A.me,c=B.me,x=A.p.b[2],y=B.p.b[2],u=A.p.b[0],w=B.p.b[0];if(ganHap(a,c))v+=14;else v+=[3,7,-2,-2,7][relE(a,SE(c))];v+=isHap6(x,y)?13:samK(x,y)?9:isChung(x,y)?-11:isWon(x,y)?-6:0;v+=clamp((B.mix[A.yong]-.18)*42,-7,10)+clamp((A.mix[B.yong]-.18)*42,-7,10);if(isHap6(u,w)||samK(u,w))v+=4;if(isChung(u,w))v-=4;return v;}
const markB=(L,n)=>{L.slice().sort((a,b)=>b.v-a.v).slice(0,n).forEach(x=>x.best=1);return L;};
const grpP=o=>Object.fromEntries(o.map((x,i)=>[i,x]));
function moYears(R,k,y0,pool,byG){const L=markB([...Array(10)].map((_,i)=>{const Y=R.year(y0+i);return{y:y0+i,Y,v:topV(R,k,Y)};}),3),p=picker(pool);L.forEach(x=>x.t=p(byG?[x.Y.sip>>1,x.Y.sipB>>1]:[x.Y.sip,x.Y.sipB],x.best||x.v>=72?0:1));return L;}
// 다음 열두 달. 겹치는 글을 피하려고 제일 좋은 셋만 글을 씀
function moMonths(f,g,d0,pool){const L=[];for(let i=1;i<=12;i++){const t=new Date(d0.getFullYear(),d0.getMonth()+i,1),y=t.getFullYear(),m=t.getMonth()+1;L.push({y,m,v:f(y,m),g:g(y,m)});}markB(L,3);const p=picker(pool);L.filter(x=>x.best).forEach(x=>x.t=p([x.g],0));return L;}
function moDays(f,g,d0,pool){const L=[];for(let i=1;i<=60;i++){const t=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i),y=t.getFullYear(),m=t.getMonth()+1,d=t.getDate();L.push({i,m,d,w:t.getDay(),s:f(y,m,d),g:g(y,m,d)});}const o=[];for(const x of L.sort((a,b)=>b.s-a.s||a.i-b.i)){if(o.some(q=>Math.abs(q.i-x.i)<4))continue;o.push(x);if(o.length===3)break;}const u={};return o.sort((a,b)=>a.i-b.i).map(x=>{let g=x.g,n=u[g]||0;u[g]=n+1;return{...x,t:pool[g][n]};});}
// 열 해씩: 나이마다
function moAges(R,k,cy,pool){const L=R.big.filter(d=>d.from-R.b.y>=15&&d.from-R.b.y<=66).map(d=>({a:d.from-R.b.y,from:d.from,v:topV(R,k,{...d,cm:0,ch:0}),g:d.sip>>1,now:d.from<=cy&&d.from+9>=cy,past:d.from+9<cy}));const F=L.filter(x=>!x.past),b=(F.length?F:L).slice().sort((a,c)=>c.v-a.v||a.a-c.a)[0];if(b)b.best=1;const p=picker(pool);L.forEach(x=>x.t=p([x.g],x.best||x.v>=70?0:1));return L;}
const aniL=(L,R,d0)=>L.map(a=>[a,aniY(a,R.b.y,d0.getFullYear()).map(Yr).join(CM)]);

const MORE={
 ny(R,d0){const y=nowY0(d0),Y=R.year(y),N=TM.ny,q=N.q,w=N.w,o={Y:Yr(y)},g=Y.sip>>1,gb=Y.sipB>>1,ch=STEM_H[Y.s]+BR_H[Y.b],h=k=>F(q[k],o),k=Y.hp?'hp':Y.ch?'ch':samK(Y.b,R.p.b[2])?'sam':'no',c=(k,[a,t],x)=>({h:h(k),a,t,...x});
  const M=[...Array(12)].map((_,i)=>{const m=R.month(y,i+1);return{y,m:i+1,v:m.v,M:m};});markB(M,3);const md=M.map(x=>x.v).sort((a,b)=>b-a)[5],p=picker(grpP(N.mon));M.forEach(x=>x.t=p([x.M.sip,x.M.sipB],x.v>=md?0:1));
  return[c('y',N.y[Y.sip],{w:F(w.y,{...o,c:ch,e:T.el[SE(Y.s)]})}),c('an',N.an[k],{w:F(w.an,{...o,a:T.ani[Y.b]}),z:[6]}),{h:h('mon'),a:M.filter(x=>x.best).map(x=>MONL[x.m-1]).join(' · '),w:w.mon,mon:M,all:1,t:''},
   c('love',N.love[gb]),c('money',N.money[g]),c('work',N.work[(g+1)%5===gb?gb:g]),c('body',N.body[R.yong]),{h:h('help'),a:GWI[R.me].map(a=>T.ani[a]).join(' · '),w:w.help,t:N.help,ani2:aniL(GWI[R.me],R,d0)},
   {h:h('go'),todo:[[N.lab[0],N.go[R.yong]],[N.lab[1],N.stop[topG(R)]]],t:''},{h:h('day'),a:T.lab.day3,days:moDays((a,b,c)=>R.day(a,b,c).v,(a,b,c)=>R.day(a,b,c).sip>>1,d0,TM.job.day),t:''},{h:h('one'),a:QT(N.one[Y.sip]),t:''}];},
 pair(A,d0,B){const N=TM.pair,q=N.q,w=N.w,r=relE(A.me,SE(B.me)),s=relE(B.me,SE(A.me)),P=pairV(A,B),t=P<58?0:P<72?1:2,k=seatK(A.p.b[2],B.p.b[2]),eb=SE(B.me),ld=B.str>A.str?0:B.str===A.str?1:2,c=(k,[a,t],x)=>({h:q[k],a,t,...x}),ab={a:T.st[A.me],b:T.st[B.me]},cy=nowY0(d0);
  const gi=A.mix[B.yong]>.15?B.yong:SE(A.me),ge=B.mix[A.yong]>.15?A.yong:eb,mx=[0,1,2,3,4].sort((a,b)=>A.mix[a]+B.mix[a]-A.mix[b]-B.mix[b])[0];
  const Yl=markB([...Array(10)].map((_,i)=>{const a=A.year(cy+i),b=B.year(cy+i);return{y:cy+i,Y:a,v:Math.round((loveV(A,a)+loveV(B,b))/2),k:a.hp||b.hp?'hp':yKey(A,a)};}),3),u={},bT=T.yr.b;Yl.forEach(x=>{const g=x.best||x.v>=68?0:1,n=k=>u[k+g]||0,k=[x.k,x.Y.sip>>1,x.Y.sipB>>1,0,1,2,3,4,'sp','hp'].find(k=>n(k)<2);x.t=bT[k][g][n(k)];u[k+g]=n(k)+1;});
  const D=(a,b,c)=>{const x=A.day(a,b,c),y=B.day(a,b,c),f=(D,R)=>{const z=R.p.b[2];return(D.sip>>1===spG(R)?1:0)+(isHap6(D.b,z)?3:0)+(samK(D.b,z)?2:0)+(ganHap(D.s,R.me)?2:0)-(isChung(D.b,z)?4:0)-(isWon(D.b,z)?2:0);};return f(x,A)+f(y,B)+((w=>w===0||w===6?.5:0)(new Date(a,b-1,c).getDay()));},Dg=(a,b,c)=>{const x=A.day(a,b,c),z=A.p.b[2];return isHap6(x.b,z)?0:samK(x.b,z)?1:ganHap(x.s,A.me)?2:x.sip>>1===spG(A)?3:4;};
  return[{h:q.all,two:[A,B],a:N.tier[t][0],t:N.tier[t][1],w:w.all,more:[N.all[r]]},c('pull',N.pull[r],{w:F(w.pull,ab)}),c('see',N.see[s]),c('he',N.he[B.me],{w:F(w.he,ab)}),c('seat',N.seat[k],{w:w.seat}),c('lead',N.lead[ld]),{h:q.give,a:N.give[gi][0],t:N.give[gi][1],w:F(w.give,{e:T.el[A.yong],f:T.el[B.yong]}),more:[N.get[ge]]},
   c('mad',N.mad[eb]),{h:q.say,a:N.sayT[eb],t:'',msg:N.say[eb]},{h:q.gift,a:'',t:N.gift[B.yong]},{h:q.yr,a:Yl.filter(x=>x.best).map(x=>Yr(x.y)).join(' · '),yrs:Yl,t:''},{h:q.day,a:T.lab.day3,days:moDays(D,Dg,d0,T.day),t:''},c('last',N.last[t]),{h:q.do,a:T.fit2[mx][0],t:T.fit2[mx][1]}];},
 marry(R,d0,_,st){const N=TM.marry,q=N.q,w=N.w,m=st===3?1:0,cy=nowY0(d0),se=spE(R),[wi,wz]=whereP(R),tg=topG(R),t2=top2(R),b=R.p.b[2],an=T.ani[b],kd=(R.sipB[3]!=null?R.sipB[3]:R.sipB[1])>>1,c=(k,[a,t],x)=>({h:Array.isArray(q[k])?q[k][m]:q[k],a,t,...x});
  const fk=seatK(b,R.p.b[1]),y0=Math.max(cy,R.b.y+19),g=spG(R);
  const Yl=markB([...Array(10)].map((_,i)=>{const Y=R.year(y0+i);let s=0;if(Y.sip>>1===g)s+=Y.sip%2?3:1.5;if(Y.sipB>>1===g)s+=Y.sipB%2?2.5:1;if(Y.hp)s+=3;else if(samK(Y.b,b))s+=2;if(ganHap(Y.s,R.me))s+=1.5;if(Y.ch)s-=2;if(isWon(Y.b,b))s-=1;s+=(Y.v-62)/14;return{y:y0+i,Y,s,k:yKey(R,Y)};}).map((x,_,L)=>{const S=L.map(z=>z.s),lo=Math.min(...S),hi=Math.max(...S);x.v=Math.round(48+(x.s-lo)/((hi-lo)||1)*44);return x;}),3);
  if(m){const u={};Yl.forEach(x=>{const g=x.best?0:1,n=k=>u[k+g]||0,k=[x.k,x.Y.sip>>1,x.Y.sipB>>1,0,1,2,3,4,'sp','hp'].find(k=>n(k)<2);x.t=T.yr.b[k][g][n(k)];u[k+g]=n(k)+1;});}else{const p=picker(N.yr);Yl.forEach(x=>x.t=p([x.k,x.Y.sip>>1,x.Y.sipB>>1],x.best?0:1));}
  const when=c('when',N.when[wi===0?0:wi===1?1:2],{w:w.when,z:wz}),yr={h:q.yr[m],a:Yl.filter(x=>x.best).map(x=>Yr(x.y)).join(' · '),w:w.yr,yrs:Yl,t:''},who=c('who',N.who[se],{w:F(w.who,{e:T.el[se]}),z:cE(R,se)}),meet=c('meet',N.meet[wi==='x'?'x':wi]),sign=c('sign',N.sign[R.yong]),life=c('life',N.life[R.sipB[2]],{w:F(w.life,{a:an}),z:[6]}),home=c('home',N.home[tg],{w:F(w.home,{e:T.el[(SE(R.me)+tg)%5]}),z:cG(R,tg)}),cash=c('cash',N.cash[t2]),fam=c('fam',N.fam[fk==='won'?'no':fk]),kid=c('kid',N.kid[kd]),wed=c('wed',N.wed[R.yong],{w:F(w.wed,{e:T.el[R.yong]})}),
  first={h:q.first[m],a:'',ln:N.lab.map((l,i)=>[l,N.first[R.sipB[2]>>1][i]]),t:''},mo=loveMonths(R,d0),mon={h:q.mon,a:mo.filter(x=>x.best).map(x=>MONL[x.m-1]).join(' · '),mon:mo,t:''},prep=c('prep',N.prep[R.yong]),day={h:T.q.day[1],a:T.lab.day3,days:loveDays(R,d0),t:''},fix={h:T.q.fix,a:T.fix[SE(R.me)][0],t:T.fix[SE(R.me)][1]};
  return m?[life,yr,home,cash,first,kid,fam,mon,day,fix]:[when,yr,who,meet,sign,life,home,cash,fam,kid,wed,first,mon,prep];},
 again(A,d0,B){const N=TM.again,q=N.q,w=N.w,cy=nowY0(d0),ya=A.year(cy),yb=B.year(cy),k=seatK(A.p.b[2],B.p.b[2]),t=((loveV(A,ya)+loveV(B,yb))/2>=66?1:0)+(k==='hap'||k==='sam'||ya.hp||yb.hp?1:0),r=relE(A.me,SE(B.me)),s=relE(B.me,SE(A.me)),eb=SE(B.me),se=spE(A),c=(k,[a,t],x)=>({h:q[k],a,t,...x});
  const mo=moMonths((y,m)=>Math.round((loveV(A,A.month(y,m))+loveV(B,B.month(y,m)))/2),(y,m)=>B.month(y,m).sip>>1,d0,grpP(N.when));
  return[c('door',N.door[t],{w:w.door,two:[A,B]}),c('why',N.why[k],{w:w.why}),c('mem',N.mem[s],{w:w.mem}),c('now',N.now[yb.sip>>1],{w:w.now}),c('hold',N.hold[SE(A.me)]),{h:q.when,a:mo.filter(x=>x.best).map(x=>MONL[x.m-1]).join(' · '),w:w.when,mon:mo,t:''},c('how',N.how[eb],{msg:N.msg[eb]}),c('keep',N.keep[r]),c('rest',N.rest[A.yong]),c('one',N.one[se],{w:F(w.one,{e:T.el[se]})}),{h:q.ask,a:'',ln:N.ask.map((x,i)=>[i+1,x]),t:''}];},
 money(R,d0){const N=TM.money,q=N.q,w=N.w,cy=nowY0(d0),tg=topG(R),c=(k,[a,t],x)=>({h:q[k],a,t,...x}),Yl=moYears(R,'money',cy,grpP(N.yr)),Ag=moAges(R,'money',cy,grpP(N.age)),mo=moMonths((y,m)=>topV(R,'money',R.month(y,m)),(y,m)=>R.month(y,m).sip>>1,d0,grpP(N.mon));
  return[c('type',N.type[R.gyeok],{w:w.type,z:[5]}),{h:q.year,a:Yl.filter(x=>x.best).map(x=>Yr(x.y)).join(' · '),w:w.year,yrs:Yl,t:''},{h:q.age,ages:Ag,w:w.age,t:''},{h:q.mon,a:mo.filter(x=>x.best).map(x=>MONL[x.m-1]).join(' · '),mon:mo,t:''},c('leak',N.leak[tg],{w:F(w.leak,{e:T.el[(SE(R.me)+tg)%5]}),z:cG(R,tg)}),c('save',N.save[R.me],{w:F(w.save,{a:T.st[R.me]}),z:[2]}),c('side',N.side[R.me]),{h:q.who,a:GWI[R.me].map(a=>T.ani[a]).join(' · '),w:w.who,t:N.who,ani2:aniL(GWI[R.me],R,d0)},{h:q.ask,a:'',t:'',msg:N.ask[SE(R.me)],nol:1},{h:q.day,a:T.lab.day3,days:moDays((a,b,c)=>topV(R,'money',R.day(a,b,c)),(a,b,c)=>R.day(a,b,c).sip>>1,d0,N.day),t:''},c('luck',N.luck[R.yong],{w:F(w.luck,{e:T.el[R.yong]})})];},
 job(R,d0){const N=TM.job,q=N.q,w=N.w,cy=nowY0(d0),Y=R.year(cy),tg=topG(R),t2=top2(R),c=(k,[a,t],x)=>({h:q[k],a,t,...x}),Yl=moYears(R,'job',cy,grpP(N.yr)),Ag=moAges(R,'job',cy,grpP(N.age)),mo=moMonths((y,m)=>topV(R,'job',R.month(y,m)),(y,m)=>R.month(y,m).sip>>1,d0,grpP(N.mon)),mv=Y.cm?0:topV(R,'job',Y)>=66?1:2;
  return[c('good',N.good[R.gyeok],{w:w.good,z:[5]}),{h:q.field,a:'',chips:N.field[R.yong].split(FSEP),w:F(w.field,{e:T.el[R.yong]}),t:''},c('how',N.how[tg],{w:F(w.how,{e:T.el[(SE(R.me)+tg)%5]}),z:cG(R,tg)}),c('team',N.team[t2]),c('boss',N.boss[relE(R.me,R.yong)]),c('co',N.co[R.str<=1?0:R.str===2?1:2],{w:F(w.co,{n:Math.round(R.sup*100)})}),{h:q.year,a:Yl.filter(x=>x.best).map(x=>Yr(x.y)).join(' · '),w:w.year,yrs:Yl,t:''},{h:q.age,ages:Ag,w:w.age,t:''},c('move',N.move[mv],{w:F(w.move,{Y:Yr(cy)})}),{h:q.iv,a:'',t:'',w:F(w.iv,{a:T.st[R.me]}),z:[2],msg:N.iv[R.me],nol:1},{h:q.mon,a:mo.filter(x=>x.best).map(x=>MONL[x.m-1]).join(' · '),mon:mo,t:''},{h:q.day,a:T.lab.day3,days:moDays((a,b,c)=>topV(R,'job',R.day(a,b,c)),(a,b,c)=>R.day(a,b,c).sip>>1,d0,N.day),t:''},c('rest',N.rest[tg])];}
};
// 직업 목록 나누는 표시(쉼표가 말마다 다름)
const FSEP=/\s*[,،、，]\s*/;

// ── 태어난 곳: 이름으로 찾기(places.js 3만 곳) + 지도에서 찍기(map.js). 사람마다 b.pl={n 이름, s 뒷말, lat, lon, tz, near}
// 두 자료는 생일 화면을 열 때 받음. 못 받으면 t_city.js 의 큰 도시로만 찾음
const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/đ/g,'d').replace(/ø/g,'o').replace(/ı/g,'i').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
const ALIAS={nyc:'new york',la:'los angeles',sf:'san francisco',dc:'washington',saigon:'ho chi minh city',bombay:'mumbai',madras:'chennai',calcutta:'kolkata',bangalore:'bengaluru',kiev:'kyiv',peking:'beijing',rangoon:'yangon',usa:'united states',us:'united states',america:'united states',uk:'united kingdom',britain:'united kingdom',england:'united kingdom',holland:'netherlands',korea:'south korea',bali:'denpasar',petersburg:'saint petersburg','st petersburg':'saint petersburg',wien:'vienna',roma:'rome',koln:'cologne',munchen:'munich',praha:'prague',lisboa:'lisbon',firenze:'florence',milano:'milan',napoli:'naples',torino:'turin',venezia:'venice',warszawa:'warsaw',moskva:'moscow',cdmx:'mexico city',hcmc:'ho chi minh city',jogja:'yogyakarta',uae:'united arab emirates',persia:'iran',burma:'myanmar'};
const US_AB={al:'alabama',ak:'alaska',az:'arizona',ar:'arkansas',ca:'california',co:'colorado',ct:'connecticut',de:'delaware',fl:'florida',ga:'georgia',hi:'hawaii',id:'idaho',il:'illinois',in:'indiana',ia:'iowa',ks:'kansas',ky:'kentucky',la:'louisiana',me:'maine',md:'maryland',ma:'massachusetts',mi:'michigan',mn:'minnesota',ms:'mississippi',mo:'missouri',mt:'montana',ne:'nebraska',nv:'nevada',nh:'new hampshire',nj:'new jersey',nm:'new mexico',ny:'new york',nc:'north carolina',nd:'north dakota',oh:'ohio',ok:'oklahoma',or:'oregon',pa:'pennsylvania',ri:'rhode island',sc:'south carolina',sd:'south dakota',tn:'tennessee',tx:'texas',ut:'utah',vt:'vermont',va:'virginia',wa:'washington',wv:'west virginia',wi:'wisconsin',wy:'wyoming',on:'ontario',qc:'quebec',bc:'british columbia',ab:'alberta',nsw:'new south wales',qld:'queensland'};
const subN=(n,r,cc)=>{const c=cc==='US'&&LG==='en'?'USA':ccN(cc)||cc;return[r&&!r.includes(n)?r:'',c===n?'':c].filter(Boolean).join(CM);};
let PL=null;
async function plLoad(){if(PL)return PL;await loadJ('places');const q=window.NK_PL;if(!q)return null;if(PL)return PL;const n=q.n.split('|'),N=n.length,z=q.z.split('|'),r=q.r.split('|'),la=new Float32Array(N),lo=new Float32Array(N),zi=new Uint16Array(N),ri=new Uint16Array(N),cc=Array(N),c=q.c,ck={};
 for(let i=0,p=0;i<N;i++,p+=13){cc[i]=c.slice(p,p+2);la[i]=parseInt(c.slice(p+2,p+5),36)/20-90;lo[i]=parseInt(c.slice(p+5,p+8),36)/20-180;zi[i]=parseInt(c.slice(p+8,p+10),36);ri[i]=parseInt(c.slice(p+10,p+13),36);if(!(cc[i] in ck))ck[cc[i]]=nz(ccE(cc[i])||'');}
 const al={};for(const i in q.a)al[i]=nz(q.a[i]);PL={n,k:n.map(nz),z,r,rk:r.map(nz),la,lo,zi,ri,cc,ck,al,N};await plNames();return PL;}
// 그 나라 글자로 된 이름(nm/xx.js: 번호→이름들). 라틴 글자를 쓰는 말은 lat 하나를 같이 씀(Londres, Varsovia 같은 이름)
let NM=null,NML='',CKL={},CTN={};const NMF={ko:'ko',ja:'ja','zh-Hans':'zhs','zh-Hant':'zht',ru:'ru',uk:'uk',ar:'ar',ur:'ur',hi:'hi',bn:'bn',th:'th',el:'el',he:'he',en:''};
const nq=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\-·.,'’ʼ]/g,''),isLat=s=>!/[^\u0000-\u024f\u1e00-\u1eff\u2010-\u201f\u0300-\u036f]/.test(s);
async function plNames(){const f=LG in NMF?NMF[LG]:'lat',L=LG;if(!PL||NML===LG)return;let m=null;if(f&&await loadJ('nm/'+f)&&window.NK_NM&&NK_NM[f]){m={};const o=NK_NM[f];for(const i in o){const a=o[i].split('/');m[i]=[a,a.map(f==='lat'?nz:nq)];}}if(L!==LG)return;const ct={};if(T.city){m=m||{};const at={};for(let i=PL.N-1;i>=0;i--)if(PL.n[i]in T.city)at[PL.n[i]]=i;for(const n in at){const i=at[n],x=T.city[n],o=m[i]||[[],[]],kx=(f==='lat'?nz:nq)(x);ct[i]=x;m[i]=[[x,...o[0].filter(y=>y!==x)],[kx,...o[1].filter((y,j)=>o[0][j]!==x)]];}}CTN=ct;NM=m;NML=LG;CKL={};for(const c in PL.ck){const x=ccN(c);CKL[c]=isLat(x)?nz(x):nq(x);}}
const plNat=i=>NML!==LG?'':CTN[i]||(NM&&NMF[LG]&&NM[i]?NM[i][0][0]:'');
const plObj=(i,nm,rg)=>{const n=nm||plNat(i)||PL.n[i],nat=!isLat(n)||CTN[i];return({n,s:subN(n,nat&&!rg?'':PL.r[PL.ri[i]],PL.cc[i]),cc:PL.cc[i],lat:+PL.la[i].toFixed(2),lon:+PL.lo[i].toFixed(2),tz:PL.z[PL.zi[i]]});};
const ctObj=i=>{const c=CITY_E[i];return{n:c[0],s:subN(c[0],c[5]||'',c[1]),cc:c[1],lat:c[4]?-1:1,lon:c[2],tz:TZS[c[3]]};};
const plN=p=>`${p.near?F(T.ui.near,{p:p.n}):p.n}${p.s?CM+p.s:''}`;
// 이름 찾기: 'dayton', 'dayton ohio', 'dayton oh', 'texas', 'brazil'. 큰 곳부터
function plFind(q0,lim){const lat=isLat(q0);let q=nz(q0);if(!lat&&PL)return plFindN(nq(q0),lim);if(!q)return[];const LM=PL&&NML===LG&&NM&&!NMF[LG]?NM:null;if(!LM||!Object.values(LM).some(x=>x[1].includes(q)))q=ALIAS[q]||q;if(!PL){const L=[];CITY_E.forEach((c,i)=>{const n=nz(c[0]),r=nz(c[5]||''),k=nz(ccN(c[1])||''),s=n===q?0:n.startsWith(q)?1:r===q||k===q?2:q.length>2&&(r.startsWith(q)||k.startsWith(q))?3:9;if(s<9)L.push([s*1000+i,i]);});return L.sort((a,b)=>a[0]-b[0]).slice(0,lim).map(x=>ctObj(x[1]));}
 const w=q.split(' '),SP=[];for(let i=w.length-1;i>0;i--){const b=w.slice(i).join(' ');SP.push([w.slice(0,i).join(' '),US_AB[b]||ALIAS[b]||b]);}const L=[],{k,rk,ri,cc,ck,al,N}=PL,HN={};
 for(let i=0;i<N;i++){const n=k[i],a=al[i],cl=CKL[cc[i]];let s=-1;if(LM&&LM[i]&&n!==q){const j=LM[i][1].indexOf(q),h=j<0&&q.length>2?LM[i][1].findIndex(x=>x.startsWith(q)):j;if(h>=0&&!n.startsWith(q)){HN[i]=LM[i][0][h];s=j>=0?i/8:i+.5;}}if(s>=0);else if(n===q||a===q)s=i/8;else if(n.startsWith(q)||a&&a.startsWith(q))s=i;else{const r=rk[ri[i]],c=ck[cc[i]];for(const[x,y]of SP)if((n.startsWith(x)||a&&a.startsWith(x))&&(r.startsWith(y)||c.startsWith(y)||cl&&cl.startsWith(y))){s=n===x?i/8:i;break;}if(s<0){if(r===q||c===q||cl===q)s=i/4;else if(q.length>3&&(r.startsWith(q)||c.startsWith(q)||cl&&cl.startsWith(q)))s=8e4+i;}}if(s>=0)L.push([s,i]);}
 const seen={},o=[];for(const[,i]of L.sort((a,b)=>a[0]-b[0])){const p=plObj(i,HN[i]),t=p.n+p.s;if(seen[t])continue;seen[t]=1;o.push(p);if(o.length>=lim)break;}return o;}
// 한글·한자·키릴처럼 그 나라 글자로 찾기: 도시 이름, 나라 이름
const SUFN=/(특별자치시|특별시|광역시|자치시|시|군|市|都|府|県|縣|县|区|區|町|村)$/,hk=s=>s.replace(/[\u3041-\u3096]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
function plFindN(q,lim){q=hk(q);const L=plFindM(q,lim),b=q.replace(SUFN,'');return L.length||b===q||b.length<2?L:plFindM(b,lim);}
function plFindM(q,lim){if(!q)return[];const L=[],{cc}=PL;for(const j in NM||{}){const i=+j,K=NM[j][1],e=K.indexOf(q),h=e>=0?e:K.findIndex(x=>x.startsWith(q));if(h>=0)L.push([e>=0?i/8:i,i,h]);}
 const C=Object.keys(CKL).filter(c=>CKL[c]===q||q.length>1&&CKL[c].startsWith(q));if(C.length)for(let i=0,n=0;i<PL.N&&n<lim;i++)if(C.includes(cc[i])){L.push([i/6,i,0]);n++;}
 const seen={},o=[];for(const[,i,h]of L.sort((a,b)=>a[0]-b[0])){const nm=NM&&NM[i]?(NM[i][1][0].startsWith(q)?NM[i][0][0]:NM[i][0][h]):'';let p=plObj(i,nm),t=p.n+p.s;if(seen[t]){p=plObj(i,nm,1);t=p.n+p.s;if(seen[t])continue;}seen[t]=1;o.push(p);if(o.length>=lim)break;}return o;}
const plNear=()=>{let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch(e){}if(PL){const k=PL.z.indexOf(z),o=[];if(k>=0)for(let i=0;i<PL.N&&o.length<3;i++)if(PL.zi[i]===k)o.push(plObj(i));if(o.length)return o;}const k=TZS.indexOf(z),L=[];CITY_E.forEach((c,i)=>{if(L.length<3&&(k<0||c[3]===k))L.push(ctObj(i));});return L;};
// 찍은 자리에서 제일 가까운 곳(km)
function plAt(lat,lon){let b=1e9,j=-1;const c=Math.cos(lat*Math.PI/180);for(let i=0;i<PL.N;i++){let x=Math.abs(PL.lo[i]-lon);if(x>180)x=360-x;x*=c;const y=PL.la[i]-lat,d=x*x+y*y;if(d<b){b=d;j=i;}}return[j,Math.sqrt(b)*111];}
const utcT=(tz,b,lon)=>{const o=tzMin(tz,b.y,b.m,b.d,b.hh,b.mm,lon),a=Math.abs(o);return`UTC${o<0?'\u2212':'+'}${Math.floor(a/60)}${a%60?':'+String(a%60).padStart(2,'0'):''}`;};

// ── 지도: 밤하늘 색 바다, 도시는 불빛. 한 번 누르면 가까이, 한 번 더 누르면 그 자리
const a0=(n,c)=>{let x=c&&ccN(c);if(x&&x.length>24)try{x=REGS.of(c)||x;}catch(e){}return x&&x.length<27?x:LG==='en'?n.replace('United States of America','United States'):n;};
let MP=null;const mY=la=>-Math.log(Math.tan(Math.PI/4+clamp(la,-84,84)*Math.PI/360))*180/Math.PI,mLa=y=>(Math.atan(Math.exp(-y*Math.PI/180))*2-Math.PI/2)*180/Math.PI;
let MPT=null;function mapPath(){if(MPT)return MPT;const M=window.NK_MAP,land=new Path2D(),bo=new Path2D(),run=(P,R,close)=>{let x=0,y=0;for(let i=0;i<R.length;i+=2){x+=R[i];y+=R[i+1];const X=x/20,Y=mY(y/20);i?P.lineTo(X,Y):P.moveTo(X,Y);}close&&P.closePath();};M.l.forEach(r=>run(land,r,1));M.b.forEach(r=>run(bo,r));return MPT={land,bo,t:M.t.map(([n,x,y,a,c])=>[n,x,mY(y),a,c])};}
async function mapOpen(){log('map','open');const o=el(`<div class="sheet mp"><div class="sh"><button class="ibt" data-a="mclose" aria-label="${T.ui.close}">${ic('x')}</button><h2>${T.ui.mapT}</h2></div><div class="mw"><canvas aria-label="${T.ui.mapT}"></canvas><p class="ml">${T.ui.mapO}</p><div class="mz"><button data-a="mz" data-v="1" aria-label="${T.ui.zin}">+</button><button data-a="mz" data-v="-1" aria-label="${T.ui.zout}">\u2212</button></div></div><div class="mb"><p><b>${T.ui.tap[0]}</b><small>${T.ui.tap[1]}</small></p><button class="cta off" data-a="mok">${T.ui.here}</button></div></div>`);app.appendChild(o);
 const[a,b]=await Promise.all([plLoad(),loadJ('map')]);if(!o.isConnected)return;if(!a||!b||!window.NK_MAP){o.remove();toast(T.ui.noMap);return;}$('.ml',o).remove();
 const c=$('canvas',o),g=c.getContext('2d'),W=c.clientWidth,H=c.clientHeight,D=Math.min(devicePixelRatio||1,2.5),P=mapPath(),k0=W/368,n0=plNear()[0];c.width=W*D;c.height=H*D;
 const V={x:n0?n0.lon:10,y:20*-1,k:Math.max(k0,H/210)};if(n0&&n0.lon>170)V.x=170;MP={V,pin:null,o};
 const fix=()=>{V.k=clamp(V.k,k0,110);const w=W/2/V.k,h=H/2/V.k;V.x=w>=184?6:clamp(V.x,-180+w,192-w);const T0=-140,B=72;V.y=h*2>=B-T0?(T0+B)/2:clamp(V.y,T0+h,B-h);};
 const X=x=>W/2+(x-V.x)*V.k,Y=y=>H/2+(y-V.y)*V.k;let rq=0,idle=0,lastD=0;const Vb={...V};
 const draw=()=>{clearTimeout(idle);const k=V.k;Object.assign(Vb,V);c.style.transform='';lastD=performance.now();g.setTransform(D,0,0,D,0,0);const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#10142b');q.addColorStop(1,'#1a2145');g.fillStyle=q;g.fillRect(0,0,W,H);g.setTransform(D*k,0,0,D*k,D*(W/2-V.x*k),D*(H/2-V.y*k));g.fillStyle='#2d3763';g.fill(P.land,'evenodd');g.lineWidth=.9/k;g.strokeStyle='#56639f';g.stroke(P.land);g.lineWidth=(k>6?1:.6)/k;g.strokeStyle='#4a568e';g.stroke(P.bo);g.setTransform(D,0,0,D,0,0);
  const x0=V.x-W/2/k,x1=V.x+W/2/k,y0=V.y-H/2/k,y1=V.y+H/2/k,Mx=k<3?5000:k<7?14000:PL.N,la1=mLa(y0),la0=mLa(y1),vis=[],B=[new Path2D(),new Path2D(),new Path2D()];
  for(let i=Mx-1;i>=0;i--){const la=PL.la[i];if(la<la0||la>la1)continue;let lo=PL.lo[i];if(lo<x0&&lo+360<x1)lo+=360;if(lo<x0||lo>x1)continue;const s=i<300?2.2:i<3000?1.5:1,z=s*(k>20?1.7:k>7?1.35:1),px=X(lo),py=Y(mY(la));const q=B[i<300?2:i<3000?1:0];if(z>1.4){q.moveTo(px+z,py);q.arc(px,py,z,0,6.3);}else q.rect(px-z*.88,py-z*.88,z*1.76,z*1.76);if(vis.length<4000)vis.push([i,px,py]);}
  g.fillStyle='rgba(255,204,120,.42)';g.fill(B[0]);g.fillStyle='rgba(255,212,128,.75)';g.fill(B[1]);g.fillStyle='rgba(255,226,150,.95)';g.fill(B[2]);
  g.textAlign='center';g.textBaseline='middle';const box=[],hit=(x,y,w,h)=>{if(x-w/2<3||x+w/2>W-3||y-h/2<3||y+h/2>H-20)return 1;for(const b of box)if(Math.abs(b[0]-x)<(b[2]+w)/2+5&&Math.abs(b[1]-y)<(b[3]+h)/2+2)return 1;box.push([x,y,w,h]);return 0;},tx=(t,x,y,f,c)=>{g.font=f;const w=g.measureText(t).width,h=15;if(hit(x,y,w,h))return;g.lineWidth=3.5;g.strokeStyle='rgba(16,20,43,.9)';g.lineJoin='round';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);};
  if(MP.pin)box.push([X(MP.pin.x),Y(MP.pin.y)-16,30,40]);box.push([W-30,H-62,52,108]);
  if(k<26)for(const[n,x,y,a,cc]of P.t){if(a*k*k<900)continue;tx(a0(n,cc),X(x>180&&x>x1?x-360:x),Y(y),'600 13.5px "Hanken Grotesk",sans-serif','#c3cbf0');}
  if(k>=4.5){vis.reverse();let n=0;for(const[i,x,y]of vis){if(k<14&&i>1500||k<30&&i>9000)continue;const b=box.length;tx(plNat(i)||PL.n[i],x,y-11,`${i<300?700:400} 13px "Hanken Grotesk",sans-serif`,'#fff');if(box.length>b&&++n>26)break;}}
  if(MP.pin){const x=X(MP.pin.x),y=Y(MP.pin.y);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x,y+1,7,3,0,0,6.3);g.fill();g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-4,y-9,x-13,y-13,x-13,y-23);g.arc(x,y-23,13,Math.PI,0);g.bezierCurveTo(x+13,y-13,x+4,y-9,x,y);g.fillStyle='#e8452f';g.fill();g.lineWidth=2;g.strokeStyle='#fff';g.stroke();g.beginPath();g.arc(x,y-23,4.600,0,6.3);g.fillStyle='#fff';g.fill();}};
 // 움직이는 동안은 이미 그린 그림을 밀고 키우기만 함. 멈추거나 많이 벗어나면 다시 그림
 const slide=()=>{rq=0;const q=V.k/Vb.k,x=(Vb.x-V.x)*V.k,y=(Vb.y-V.y)*V.k;c.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${q.toFixed(4)})`;clearTimeout(idle);const out=q>2.6||q<.62||Math.abs(x)>W*.45||Math.abs(y)>H*.45;if(out&&performance.now()-lastD>350)draw();else idle=setTimeout(draw,pt.size?400:110);};
 const go=now=>{fix();if(now===1)return draw();if(!rq)rq=requestAnimationFrame(slide);};let an=0;MP.zoom=(x,y,k)=>{cancelAnimationFrame(an);const A={...V},t0=performance.now(),off=matchMedia('(prefers-reduced-motion:reduce)').matches,st=t=>{const u=off?1:clamp((t-t0)/420,0,1),e=1-Math.pow(1-u,3);V.k=A.k*Math.pow(k/A.k,e);const f=k===A.k?e:(1/A.k-1/V.k)/(1/A.k-1/k);V.x=A.x+(x-A.x)*f;V.y=A.y+(y-A.y)*f;go();if(u<1)an=requestAnimationFrame(st);};an=requestAnimationFrame(st);};
 const TB=$('.mb p',o),pick=(px,py)=>{const x=V.x+(px-W/2)/V.k,y=V.y+(py-H/2)/V.k,lat=mLa(y),lon=x>180?x-360:x,[i,km]=plAt(lat,lon),land=g.isPointInPath?(()=>{g.setTransform(1,0,0,1,0,0);return g.isPointInPath(P.land,x,y,'evenodd');})():true;play('tap');
  if(!land&&km>Math.max(45,14/V.k*111)){TB.innerHTML=`<b>${T.ui.sea[0]}</b><small>${T.ui.sea[1]}</small>`;$('.mb .cta',o).classList.add('off');MP.pin=null;MP.p=null;go(1);return;}
  let la=lat,lo=lon;const sn=Math.hypot(X(PL.lo[i]+(PL.lo[i]<x-180?360:0))-px,Y(mY(PL.la[i]))-py)<16&&V.k>=10||!land;if(sn){la=PL.la[i];lo=PL.lo[i];}
  const p=plObj(i);if(!sn&&km>12)p.near=1;p.lat=+la.toFixed(2);p.lon=+lo.toFixed(2);MP.p=p;const gx=lo<V.x-180?lo+360:lo;MP.pin={x:gx,y:mY(la)};go(1);const bb=dOK()?{y:F0.y,m:F0.m,d:F0.d,hh:12,mm:0}:null;
  TB.innerHTML=`<b>${esc(p.near?F(T.ui.near,{p:p.n}):p.n)}</b><small>${esc(p.s)}${bb?'<br>'+F(T.ui.clock,{u:'<bdi dir=ltr>'+utcT(p.tz,bb,p.lon)+'</bdi>'}):V.k<10?'<br>'+T.ui.notQ:''}</small>`;$('.mb .cta',o).classList.remove('off');MP.zoom(gx,mY(la),V.k<10?12:V.k<30?34:V.k);};
 const pt=new Map();let m0=null,mv=0;const at=e=>{const r=c.parentNode.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
 c.addEventListener('pointerdown',e=>{cancelAnimationFrame(an);try{c.setPointerCapture(e.pointerId);}catch(x){}pt.set(e.pointerId,at(e));if(pt.size===1){mv=0;m0=[...at(e),V.x,V.y];}else{mv=99;const[a,b]=[...pt.values()];m0=[Math.hypot(a[0]-b[0],a[1]-b[1]),V.k,V.x+((a[0]+b[0])/2-W/2)/V.k,V.y+((a[1]+b[1])/2-H/2)/V.k];}});
 c.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;pt.set(e.pointerId,at(e));if(pt.size===1&&m0.length===4&&mv<99){const[x,y]=at(e);mv=Math.max(mv,Math.hypot(x-m0[0],y-m0[1]));if(mv>8){V.x=m0[2]-(x-m0[0])/V.k;V.y=m0[3]-(y-m0[1])/V.k;go();}}else if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);V.k=clamp(m0[1]*d/m0[0],k0,110);V.x=m0[2]-((a[0]+b[0])/2-W/2)/V.k;V.y=m0[3]-((a[1]+b[1])/2-H/2)/V.k;go();}});
 const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);if(e.type==='pointerup'&&!pt.size&&mv<=8)pick(...at(e));if(pt.size===1)mv=99;};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('wheel',e=>{e.preventDefault();V.k*=e.deltaY<0?1.2:1/1.2;go();},{passive:false});
 MP.at=(la,lo)=>[X(lo),Y(mY(la))];MP.pick=pick;MP.draw=()=>go(1);go(1);document.fonts&&document.fonts.ready.then(()=>go(1));}

// ── 외국어판 화면: 첫 화면 → 생일·도시 → 글자 놓기 → 내 사주 → 사랑 풀이(끝까지 무료)
const VER='en4',KEY='saju_en_1',$=(q,e)=>(e||document).querySelector(q),$$=(q,e)=>[...(e||document).querySelectorAll(q)];
const el=h=>{const t=document.createElement('template');t.innerHTML=gx(h).trim();return t.content.firstChild;},esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),wait=ms=>new Promise(r=>setTimeout(r,ms));
const app=$('#app');let S=null;const fresh=()=>({uid:Math.random().toString(36).slice(2,10),snd:1,rec:window.NK_EU?0:1,who:'sw',people:[],cur:0,st:{},fb:{},pr:{}});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};(()=>{try{S=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){}S=Object.assign(fresh(),S||{});})();SEXF=()=>(S.people[S.cur]&&S.people[S.cur].b.sex)||'f';
const play=(k,x)=>{if(S.snd)try{Snd.play(k,x);}catch(e){}},now=()=>window.NK_NOW?new Date(NK_NOW):new Date();
// 기록: 어디까지 보는지. 이름·생일은 안 남김
let DB=null;const RUN={id:'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),t0:Date.now(),log:[],dirty:false};
const log=(a,v)=>{RUN.log.push([Math.round((Date.now()-RUN.t0)/100)/10,a,v==null?'':v]);RUN.dirty=true;if(window.NK_LOG&&S.rec)try{NK_LOG(a,v);}catch(e){}};
(async()=>{try{DB=window.NK_DB||(window.claude&&claude.use?await claude.use('db'):null);}catch(e){}})();
const flush=()=>{if(!DB||!RUN.dirty||!S.rec)return;RUN.dirty=false;try{DB.doc('runs/'+RUN.id).set({ver:VER,uid:S.uid,t:Date.now(),sec:Math.round((Date.now()-RUN.t0)/1000),lang:navigator.language||'',ui:LG,w:innerWidth,h:innerHeight,log:JSON.stringify(RUN.log.slice(-160))}).catch(()=>{});}catch(e){}};
setInterval(flush,8000);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});addEventListener('error',e=>log('err',String(e.message).slice(0,140)+' '+e.lineno));

const AN={},A=i=>{const P=S.people[i];return AN[P.id]||(AN[P.id]=chart(P.b));},cur=()=>S.people[S.cur],ME=()=>TF[S.who]?S.who:'sw',WH=()=>T.tell[ME()],face=(m,w)=>`img/${w||ME()}_${m}.webp`;
const LD={},loadI=n=>LD[n]||(LD[n]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='img/'+n+'.webp';}));
const avs=m=>{const k=ME(),c=TF[k][m],z=2.5;return`background-image:url(img/${k}_${m}.webp);background-size:${z*100}%;background-position:${((c[0]*z-.5)/(z-1)*100).toFixed(1)}% ${((c[1]*z-.5)/(z-1)*100).toFixed(1)}%`;};
const say=(m,t)=>`<div class="s1"><span class="av" style="${avs(m)}"></span><div><b>${WH().n}</b><p>${t}</p></div></div>`;
const IC={back:'M15 5l-7 7 7 7',x:'M6 6l12 12M18 6L6 18',set:'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500v5M8 14.500v5',ok:'M5 13l4 4L19 7'},ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const toast=t=>{const o=$('.toast');o&&o.remove();const e=el(`<div class="toast" role="status">${t}</div>`);app.appendChild(e);setTimeout(()=>e.remove(),2600);},closePop=()=>{const p=$('.dim');p&&p.remove();},popup=h=>{closePop();const p=el(`<div class="dim" data-a="dim"><div class="pop" role="dialog">${h}</div></div>`);app.appendChild(p);return p;};

// ── 첫 화면
const GLOBE='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM3.500 9.500h17M3.500 14.500h17M12 3c-5 5.500-5 12.500 0 18M12 3c5 5.500 5 12.500 0 18"/></svg>';
function intro(){const U=T.ui;['room','sw_n','eh_n'].forEach(loadI);app.innerHTML=`<div class="intro"><img class="rm" src="img/room.webp" alt=""><div class="shade"></div><button class="lgb" data-a="lang" aria-label="${U.lang}">${GLOBE}<b>${T.name}</b></button><div class="it"><h1>Moonlit Saju</h1><p>${U.sub}</p></div>${['eh','sw'].map(k=>`<img class="ch ${k}" src="${face('n',k)}" alt="" data-a="pick" data-v="${k}">`).join('')}<div class="ib"><h2>${U.ask}</h2><div class="wh2">${['sw','eh'].map(k=>`<button data-a="pick" data-v="${k}"><b>${T.tell[k].n}</b><small>${T.tell[k].r}</small></button>`).join('')}</div><p>${U.free}</p></div></div>`;}

// ── 생일과 태어난 도시
let F0=null,TWO='',TWOC=0;const YSF=y=>dtf({year:'numeric'}).format(new Date(y,5,1)),plB=(p,i)=>`<button data-a="city" data-i="${i}"><b>${esc(p.n)}</b><small>${esc(p.s)}</small></button>`;let PLS=[];
function form(ed){const U=T.ui,P=ed!=null?S.people[ed]:null,cy=now().getFullYear(),nw=S.people.length&&ed==null,AG0=16;F0=P?{ed,name:P.name,...P.b}:{ed:null,name:'',sex:'',y:'',m:'',d:'',h12:'',mm:0,pm:'',noTime:false,pl:null};if(P&&!P.b.noTime){F0.h12=H24?P.b.hh:P.b.hh%12||12;F0.pm=H24?0:P.b.hh>11?1:0;}else if(P)F0.h12='';if(H24)F0.pm=0;
 const op=(v,t)=>`<option value="${v}">${t}</option>`,ORDS={month:`<select id="fmo" aria-label="${U.month}">${op('',U.month)}${MONS.map((m,i)=>op(i+1,m)).join('')}</select>`,day:`<select id="fd" aria-label="${U.day}">${op('',U.day)}${DAYN.map((d,i)=>op(i+1,d)).join('')}</select>`,year:`<select id="fy" aria-label="${U.year}">${op('',U.year)}${[...Array(cy-AG0-1929)].map((_,i)=>{const y=cy-AG0-i;return op(y,LG==='th'?y+543:YSF(y));}).join('')}</select>`},
 HR=`<select id="fh" aria-label="${U.hour}">${op('',U.hour)}${[...Array(H24?24:12)].map((_,i)=>H24?op(i,String(i).padStart(2,'0')):op(i+1,i+1)).join('')}</select>`,MI=`<select id="fmi" aria-label="${U.min}">${[...Array(60)].map((_,i)=>op(i,String(i).padStart(2,'0'))).join('')}</select>`,AP=H24?'':`<select id="fap" aria-label="${U.ap}">${op('',U.ap)}${op(0,U.am)}${op(1,U.pm)}</select>`;
 const o=el(`<div class="sheet"><div class="sh"><button class="ibt" data-a="fclose" aria-label="${U.close}">${ic('x')}</button><h2>${nw?U.fWho:U.fMe}</h2></div>${say('n',WH().form)}<div class="fm">
 <div class="rw"><label for="fn">${U.name}</label><input id="fn" maxlength="14" placeholder="${esc(U.nameP)}" autocomplete="off" value="${esc(F0.name)}"></div>
 <div class="rw"><span>${nw?U.they:U.iam}</span><div class="seg"><button data-a="sex" data-v="f">${U.woman}</button><button data-a="sex" data-v="m">${U.man}</button></div></div>
 <div class="rw"><span>${U.on}</span><div class="d3 ${ORD.map(x=>x[0]).join('')}">${ORD.map(x=>ORDS[x]).join('')}</div></div>
 <div class="rw"><span>${U.time}</span><div class="t3${H24?' h24':APF?' apf':''}">${APF?AP+HR+MI:HR+MI+AP}</div></div>
 <div class="rw" style="margin-top:-6px"><span></span><button class="ck1" data-a="nt"><i>${ic('ok')}</i>${U.noTime}</button></div>
 <div class="rw"><label for="fc">${U.in}</label><input id="fc" placeholder="${esc(U.city)}" autocomplete="off" autocapitalize="words" spellcheck="false" value="${F0.pl?esc(plN(F0.pl)):''}"><div class="ctl" id="cl"></div></div><button class="mpb" data-a="map"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c-4-5-6.500-8-6.500-11.500a6.500 6.500 0 0 1 13 0C18.500 13 16 16 12 21z M12 11.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>${U.map}</button></div>
 <div class="sb"><button class="cta off" data-a="go" id="fgo">${ed!=null?U.save:U.read}</button></div></div>`);
 app.appendChild(o);{const L=$$('.fm .rw>label,.fm .rw>span',o),X=document.createElement('canvas').getContext('2d'),c=getComputedStyle(L[0]);X.font=`700 ${c.fontSize} ${c.fontFamily}`;const w=Math.max(...L.flatMap(e=>e.textContent.split(' ')).map(t=>X.measureText(t).width));$('.fm',o).style.setProperty('--lw',clamp(Math.ceil(w)+2,innerWidth<380?60:72,112)+'px');}const set=(q,v)=>$(q)&&($(q).value=v===''||v==null?'':String(v));set('#fmo',F0.m);set('#fd',F0.d);set('#fy',F0.y);set('#fh',F0.h12);set('#fmi',F0.mm);set('#fap',F0.pm);fmark();log('form',ed!=null?'edit':'');
 $('#fn').addEventListener('input',e=>F0.name=e.target.value.trim());for(const[q,k]of[['#fmo','m'],['#fd','d'],['#fy','y'],['#fh','h12'],['#fmi','mm'],['#fap','pm']])$(q)&&$(q).addEventListener('change',e=>{F0[k]=e.target.value===''?'':+e.target.value;fmark();});
 const fc=$('#fc'),show=()=>{const q=fc.value.trim();PLS=F0.pl?[]:q?plFind(q,4):plNear();$('#cl').innerHTML=F0.pl?'':PLS.length?PLS.map(plB).join(''):q?`<p>${U.noTown}</p>`:'';const s=$('.sheet');$('.fm').style.marginBottom=F0.pl?'':'56vh';if(!F0.pl)s.scrollTop=fc.closest('.rw').offsetTop-64;};
 fc.addEventListener('focus',()=>{if(F0.pl)fc.select();else show();});fc.addEventListener('input',()=>{F0.pl=null;show();fmark();});plLoad().then(()=>{loadJ('map');if(document.activeElement===fc&&!F0.pl)show();});}
const pickPl=p=>{F0.pl=p;$('#fc').value=plN(p);$('#cl').innerHTML='';$('.fm').style.marginBottom='';$('.sheet').scrollTop=0;document.activeElement&&document.activeElement.blur();play('tap');fmark();};
const dOK=()=>F0.y&&F0.m&&F0.d&&validDate(F0.y,F0.m,F0.d),fNeed=()=>!F0.sex?'sex':!(F0.y&&F0.m&&F0.d)?'bd':!dOK()?'bad':!F0.noTime&&F0.h12===''?'time':!F0.noTime&&F0.pm===''?'ap':!F0.pl?'pl':'';
function fmark(){$$('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.v===F0.sex));$('.ck1').classList.toggle('on',F0.noTime);$('.t3').classList.toggle('dis',F0.noTime);$$('.fm select').forEach(s=>s.classList.toggle('em',s.value===''));$('#fgo').classList.toggle('off',!!fNeed());}
function submit(){const q=fNeed();if(q){play('no');toast(T.ui.need[q]);log('need',q);return;}const b={y:F0.y,m:F0.m,d:F0.d,hh:F0.noTime?12:H24?+F0.h12:(F0.h12%12)+(F0.pm?12:0),mm:F0.noTime?0:F0.mm,noTime:F0.noTime,sex:F0.sex,pl:F0.pl};let i=F0.ed;const id=i!=null?S.people[i].id:'p'+Date.now().toString(36),P={id,name:F0.name||(S.people.length&&i==null?T.ui.guest:T.ui.you),b};
 if(i!=null){delete AN[id];S.people[i]=P;}else{S.people.push(P);i=S.people.length-1;}S.cur=i;save();log('person',`${Math.floor((now().getFullYear()-b.y)/10)*10}s ${b.sex} ${b.pl.cc}${b.noTime?' notime':''}${b.pl.near?' map':''}`);document.activeElement&&document.activeElement.blur();$('.sheet').remove();if(TWO){const k=TWO;TWO='';S.cur=TWOC;S.two=S.two||{};S.two[k+cur().id]=id;save();pageMore(k);return;}reveal();}

// ── 글자 놓기
function reveal(){const R=A(S.cur),W=WH(),p=R.p;['t','g','w','s'].forEach(m=>loadI(ME()+'_'+m));loadI(sceneKey(R));loadI('cv_love');const L4=[];for(let i=0;i<4;i++)if(p.s[i]!=null)L4.push([i,0,STEM_H[p.s[i]],SE(p.s[i]),F(T.ui.rv[i],{x:T.st[p.s[i]],e:T.el[SE(p.s[i])]})],[i,1,BR_H[p.b[i]],BE[p.b[i]],F(i===2?T.ui.rvb2:T.ui.rvb,{x:T.ani[p.b[i]],e:T.el[BE[p.b[i]]]})]);
 const v=el(`<div class="rv" data-a="rv"><img class="rm" src="img/room.webp" alt=""><div class="shade"></div><img class="chr" src="${face('n')}" alt=""><div class="dsk"><div class="hand">${[0,1,2,3].filter(i=>p.s[i]!=null).map(g=>`<div><span>${[0,1].map(k=>`<i class="tile" data-p="${g}${k}"></i>`).join('')}</span><small>${T.pil[g]}</small></div>`).join('')}</div><div class="bx"><b>${W.n}</b><p></p></div></div></div>`);app.appendChild(v);let fin=false;const P=$('.bx p',v),put=(t,k)=>{const e=$(`[data-p="${t[0]}${t[1]}"]`,v);if(e.classList.contains('dn'))return;e.style.setProperty('--c',ELC[t[3]]);e.textContent=t[2];e.classList.add('dn');play('build',k||0);};
 const end=()=>{if(fin)return;fin=true;L4.forEach(t=>put(t));$('.chr',v).src=face('g');P.innerHTML=gx(esc(F(W.done,{s:sceneT(R)})));$('.bx',v).appendChild(el(`<button class="cta" data-a="rvgo">${T.ui.see}</button>`));play('found');log('revealed','');};
 window.__rv=()=>fin?null:end();log('reveal',ME());(async()=>{P.textContent=gx(W.start);await wait(1100);$('.chr',v).src=face('t');for(let k=0;k<L4.length;k++){if(fin||!v.isConnected)return;put(L4[k],k);P.innerHTML=gx(L4[k][4]);await wait(520);}await wait(300);end();})();}

// ── 내 사주
const shell=()=>{app.innerHTML=`<header id="top"><button class="who" data-a="folks"><b></b><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button><button class="ibt" data-a="set" aria-label="${T.ui.set}">${ic('set')}</button></header><main id="view"></main>`;};
// 제일 긴 낱말이 칸보다 길면 그만큼만 글자를 줄임(82%까지)
const FWX=document.createElement('canvas').getContext('2d'),fitW=e=>{const c=getComputedStyle(e),f=parseFloat(c.fontSize),w=e.clientWidth;if(!w||SP==='')return;FWX.font=`${c.fontWeight} ${f}px ${c.fontFamily}`;const m=Math.max(...e.textContent.split(/[ \-\u00ad]/).map(t=>FWX.measureText(t).width+(t?1:0)));if(m>w)e.style.fontSize=Math.max(f*.82,f*w/m-.2).toFixed(1)+'px';};
let MY=0,PG='';const view=(h,top)=>{if(!$('#view'))shell();$('#top .who b').textContent=cur().name;const g=$('.prg');g&&g.remove();const v=$('#view');v.onscroll=null;v.innerHTML=gx(h);$$('.cvr b,.hero h1,.cvh h1,.ch h3,.big,.tl h3,.c>h2',v).forEach(fitW);v.scrollTop=top||0;return v;};
const cell=(c,e,n)=>`<span style="--c:${ELC[e]}">${c}<i>${n}</i></span>`;
const table8=R=>{const p=R.p;return`<div class="t8">${[0,1,2,3].map(i=>`<div class="${i===2?'me':''}"><small>${T.pil[i]}</small>${p.s[i]==null?'<span class="q">?</span><span class="q">?</span>':cell(STEM_H[p.s[i]],SE(p.s[i]),T.st[p.s[i]])+cell(BR_H[p.b[i]],BE[p.b[i]],T.ani[p.b[i]])}${i===2?`<em>${T.ui.me}</em>`:''}</div>`).join('')}</div>`;};
const elBars=R=>{const mx=Math.max(...R.mix);return`<div class="els">${[0,1,2,3,4].map(e=>`<div><b>${T.el[e]}</b><u><i style="width:${Math.max(3,R.mix[e]/mx*100).toFixed(0)}%;background:${ELC[e]}"></i></u><span>${Math.round(R.mix[e]*100)}%</span></div>`).join('')}</div>`;};
const southN=R=>R.south?`<p class="note dv">${F(T.south.t,{a:T.south.a[(R.season+2)%4],b:T.south.a[R.season]})}</p>`:'';
const nextMenu=x=>`<h2 class="h2o">${T.ui.next}</h2><div class="cv3">${NXK.filter(k=>k!==x).concat(x?['love']:[]).map(k=>`<button class="cvr" data-a="${k==='love'?'love':'next'}" data-k="${k}"><img src="img/cv_${k}.webp" alt="">${k!=='love'&&own(k)?`<u>${ic('ok')}</u>`:''}<b>${k==='love'?T.ui.loveT:nxT(k)}</b></button>`).join('')}</div>`;
const lkU=f=>NK_URL+(LG==='en'?'':LG+'/')+f+'.html',lks=()=>window.NK_URL?['what-is-saju','privacy','terms'].map((f,i)=>`<a href="${lkU(f)}">${T.ui.links[i]}</a>`).join(' · '):'',foot=()=>`<p class="ft">${T.ui.foot}${window.NK_URL?'<br>'+lks():''}</p>`;
// 유럽은 먼저 물어보고, 허락한 뒤에만 셈
const euAsk=()=>window.NK_EU&&S.eu==null?`<section class="c eu"><p class="tx"><b>${T.ui.eu[0]}</b> ${T.ui.eu[1]}</p><div class="fb" style="grid-template-columns:1fr 1fr"><button data-a="eu" data-v="1">${T.ui.eu[2]}</button><button data-a="eu" data-v="0">${T.ui.eu[3]}</button></div></section>`:'';
const shBtn=()=>window.NK_URL?`<button class="cta line" data-a="share" style="background:var(--card)">${T.ui.share}</button>`:'';
function pageMine(top){PG='mine';const P=cur(),R=A(S.cur),n=R.p.s[3]==null?6:8,b=best(R).slice(0,3),y=R.yong,H=T.help[y],m=T.meT[R.me],U=T.ui;
 const v=view(`<div class="pg"><section class="hero"><img src="img/${sceneKey(R)}.webp" alt=""><div><small>${sceneT(R)}</small><h1>${titleE(R)}</h1><em>${rareE(R)}</em></div></section>
 ${say('g',F(WH().hero,{n:rareN(R)}))}
 <button class="free" data-a="love"><img src="img/cv_love.webp" alt=""><span><b>${U.loveT}</b><small>${U.loveS}<br>${F(U.loveC,{n:loveN()})}</small><u>${U.loveF}</u></span></button>
 <section class="c"><h2>${n===6?U.c6:U.c8}</h2>${table8(R)}<p class="tx dv">${U.what}</p>${n===6?`<p class="note" style="margin-top:8px">${U.skip}</p>`:''}${elBars(R)}</section>
 <section class="c"><p class="eb">${T.meIs[R.me]}</p><h3 class="big">${m[0]}</h3><p class="tx">${m[1]}</p><p class="tx dv">${T.seaT[R.me][R.season]}</p>${southN(R)}</section>
 <section class="c"><h2>${U.good}</h2><div class="tl">${b.map(x=>{const t=T.tr[x.k];return`<div><div class="n"><b>${t[1]}</b><i>${topP(x.p)}</i></div><h3>${t[2]}</h3><p class="tx">${t[3]}</p><span class="qt">${QT(t[4])}</span></div>`;}).join('')}</div></section>
 <section class="c"><p class="eb">${U.helpT}</p><h3 class="big">${T.more[y]}</h3><p class="tx">${helpWhy(R)}</p><dl class="kv"><dt>${U.kv[0]}</dt><dd><i style="background:${HELPC[y]}"></i>${H.c}</dd><dt>${U.kv[1]}</dt><dd>${H.p}</dd><dt>${U.kv[2]}</dt><dd>${H.f}</dd><dt>${U.kv[3]}</dt><dd>${H.h}</dd></dl></section>
 <button class="cta line" data-a="card" style="background:var(--card)">${U.card}</button>${shBtn()}${euAsk()}
 ${nextMenu()}
 <button class="cta line" data-a="add" style="background:var(--card);margin-top:6px">${T.ui.add}</button>${foot()}</div>`,top);
 let mx=0;v.onscroll=()=>{MY=v.scrollTop;const q=Math.floor((v.scrollTop+v.clientHeight)/v.scrollHeight*4)*25;if(q>mx){mx=q;log('mine',q);}};if(!top)log('mine',0);}

// ── 사랑 풀이
const m8=(R,z)=>{const p=R.p;return`<div class="m8" aria-hidden="true">${[0,1,2,3,4,5,6,7].map(i=>{const s=i<4,x=s?p.s[i]:p.b[i-4],on=z.includes(i)&&x!=null;return`<i class="${on?'on':''}" style="--c:${x==null?'#aaa':ELC[s?SE(x):BE[x]]}">${x==null?'?':(s?STEM_H:BR_H)[x]}</i>`;}).join('')}</div>`;};
function curve(L){const W=312,x=i=>20+i*(W-40)/(L.length-1),V=L.map(d=>d.v),hi=Math.max(...V),lo=Math.min(...V),y=v=>100-(v-lo)/Math.max(hi-lo,14)*68,P=L.map((d,i)=>[x(i),y(d.v)]);let d=`M${P[0].map(n=>n.toFixed(1))}`;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,e]=P[i],m=(a+c)/2;d+=`C${m.toFixed(1)},${b.toFixed(1)} ${m.toFixed(1)},${e.toFixed(1)} ${c.toFixed(1)},${e.toFixed(1)}`;}
 return`<svg class="cv" viewBox="0 0 ${W} 136" aria-hidden="true"><path d="${d}L${P[P.length-1][0]},114L${P[0][0]},114Z" class="c0"/><path d="${d}" class="c1"/>${L.map((q,i)=>q.best?`<circle cx="${P[i][0].toFixed(1)}" cy="${P[i][1].toFixed(1)}" r="5.500" class="cs"/><text x="${(P[i][0]+(L.length>10&&L[i+1]&&L[i+1].best?-6:L.length>10&&L[i-1]&&L[i-1].best?6:0)).toFixed(1)}" y="${(P[i][1]-13-(L.length>10&&L[i-1]&&L[i-1].best&&Math.abs(P[i][1]-P[i-1][1])<9?13:0)).toFixed(1)}" class="cb">${q.s}</text>`:'').join('')}${L.map((q,i)=>i===0||i===L.length-1?`<text x="${clamp(P[i][0],20,W-20).toFixed(1)}" y="131">${q.n}</text>`:'').join('')}</svg>`;}
const bar=v=>`<u><i style="width:${clamp(Math.round((v-34)/60*100),8,100)}%"></i></u>`;
function chap(x,R,i){let h='';
 if(x.yrs)h+=curve(x.yrs.map(q=>({v:q.v,best:q.best,s:"'"+String(Yr(q.y)).slice(2),n:Yr(q.y)})))+`<div class="yl">${x.yrs.map(q=>`<div class="${q.best?'best':''}"><b>${Yr(q.y)}</b><span>${q.t}</span>${bar(q.v)}</div>`).join('')}</div>`+(x.do?`<p class="h4">${T.lab.tryY}</p><div class="ln" style="margin-top:2px">${x.do.map(([y,a,t])=>`<div><b>${Yr(y)}<small>${F(T.lab.age,{n:a})}</small></b><span>${t}</span></div>`).join('')}</div>`:'');
 if(x.more)h+=x.more.map(([a,t])=>`<h3 class="m3">${a}</h3><p class="tx">${t}</p>`).join('');if(x.ages)h+=`<div class="yl ag">${x.ages.map(q=>`<div class="${q.best?'best':''}"><b>${F(T.lab.age,{n:q.a})}</b><span>${q.t}</span>${bar(q.v)}</div>`).join('')}</div>`;if(x.ani2)h+=`<div class="an a2">${x.ani2.map(([a,y])=>`<div><i>${BR_H[a]}</i><b>${T.ani[a]}</b><small>${y?F(T.lab.born,{y}):''}</small></div>`).join('')}</div>`;if(x.ln)h+=`<div class="ln">${x.ln.map(([a,t])=>`<div><b>${a}</b><span>${t}</span></div>`).join('')}</div>`;if(x.chips)h+=`<p class="chp">${x.chips.map(c=>`<span>${c}</span>`).join('')}</p>`;
 if(x.mon)h+=curve(x.mon.map(q=>({v:q.v,best:q.best,s:MONS[q.m-1],n:MONS[q.m-1]})))+(x.all?`<div class="yl">${x.mon.map(q=>`<div class="${q.best?'best':''}"><b>${MONS[q.m-1]}</b><span>${q.t}</span>${bar(q.v)}</div>`).join('')}</div>`:'')+`<div class="ln"${x.all?' hidden':''}>${x.mon.filter(q=>q.best).map(q=>`<div><b>${MONL[q.m-1]}<small>${Yr(q.y)}</small></b><span>${q.t}</span></div>`).join('')}</div>`;
 if(x.days)h+=`<div class="dys">${x.days.map(d=>`<div><time><small>${MONS[d.m-1]}</small><b>${d.d}</b></time><p>${d.t}<small>${DAYL[d.w]}</small></p></div>`).join('')}</div>`;
 if(x.stg)h+=`<div class="ln">${T.lab.wk.map((n,k)=>`<div><b>${n}</b><span>${x.stg[k]}</span></div>`).join('')}</div>`;
 if(x.ani!=null)h+=`<p class="tx">${F(T.lab.ani,{a:T.ani[x.ani]})}${SP}${T.lani[x.ani]}</p>`;
 if(x.match)h+=`<p class="h4">${T.lab.an}</p><div class="an">${x.match.map(([a,y])=>`<div><i>${BR_H[a]}</i><b>${T.ani[a]}</b><small>${y?F(T.lab.born,{y}):''}</small></div>`).join('')}</div><p class="tx">${x.slow[1]}${SP}${F(T.opp,{a:T.ani[x.slow[0]]})}</p>`;
 if(x.msg)h+=`<div class="msg">${x.nol?'':`<small>${T.lab.msg}</small>`}<p>${x.msg}</p></div>`;
 if(x.todo)h+=`<div class="ln" style="margin-top:4px">${x.todo.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
 return`<section class="c ch" data-ch="${i}"><p class="q1">${x.h}</p>${x.a?`<h3>${x.a}</h3>`:''}${x.two?twoC(x.two):''}${x.w?`<div class="why">${x.z?m8(R,x.z):''}<p>${x.w}</p></div>`:''}${x.t?`<p class="tx">${x.t}</p>`:''}${h}</section>`;}
const cutin=i=>`<section class="cut"><p><b>${WH().n}</b>${WH().cut[i]}</p><img src="${face(['n','w','g'][i])}" alt=""></section>`,loveN=()=>(S.st[cur().id]||0)>=2?12:13;
function pageLove(top){PG='love';const P=cur(),R=A(S.cur),st=S.st[P.id]||0,B=loveRead(R,P.b,st,now()),at={3:0,6:1,[B.length-3]:2};if(!top)log('love',LST_E[st]);
 const v=view(`<div class="pg"><section class="cvh"><img src="img/cv_love.webp" alt=""><button class="bk" data-a="mine">${ic('back')}${T.ui.back}</button><div><h1>${T.ui.loveT}</h1><p>${WH().love}</p></div></section>
 <section class="c"><h2>${T.ui.with}</h2><div class="st4">${T.lst.map((n,i)=>`<button data-a="st" data-v="${i}" class="${i===st?'on':''}">${n}</button>`).join('')}</div></section>
 ${B.map((x,i)=>(at[i]!=null?cutin(at[i]):'')+chap(x,R,i)).join('')}
 ${say('s',WH().end)}
 <section class="c" data-ch="end"><h2 style="margin:0">${T.ui.like}</h2><div class="fb">${T.ui.fb.map((t,i)=>`<button data-a="fb" data-v="${i}" class="${S.fb[P.id]===i?'on':''}">${t}</button>`).join('')}</div></section>
 <button class="cta" data-a="card">${T.ui.card}</button>${shBtn()}
 ${nextMenu()}<button class="cta line" data-a="add" style="background:var(--card);margin-top:6px">${T.ui.add}</button>${foot()}</div>`,top);
 $('#app').insertBefore(el('<div class="prg" style="top:calc(50px + env(safe-area-inset-top,0px))"><i></i></div>'),null);
 const seen={},C=$$('[data-ch]',v),pr=$('.prg i');const chk=()=>{const y=v.scrollTop+v.clientHeight*.62;let k=0;C.forEach((c,i)=>{if(c.offsetTop<y){k=i+1;const n=c.dataset.ch;if(!seen[n]&&v.scrollTop>0){seen[n]=1;log('ch',n==='end'?'end':+n+1);}}});pr.style.width=Math.round(k/C.length*100)+'%';};v.onscroll=chk;}

// ── 파는 풀이: 첫 장은 그냥 보고, 나머지는 한 번 사면 계속. 값과 결제는 앱 껍데기(NK_BILL)가 구글에서 받아 옴
const twoC=([a,b])=>{const n=R=>{const p=S.people.find(q=>AN[q.id]===R);return p?esc(p.name):'';},c=R=>`<div><span style="--c:${ELC[SE(R.me)]}">${STEM_H[R.me]}</span><span style="--c:${ELC[BE[R.p.b[2]]]}">${BR_H[R.p.b[2]]}</span><b>${n(R)}</b><small>${T.st[R.me]} · ${T.ani[R.p.b[2]]}</small></div>`;return`<div class="two">${c(a)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15 3 11.500 3 8.500A4.600 4.600 0 0 1 12 6.800 4.600 4.600 0 0 1 21 8.500c0 3-2 6.500-9 12z"/></svg>${c(b)}</div>`;};
const SKU={ny:'read_ny2027',pair:'read_pair',marry:'read_marry',again:'read_again',money:'read_money',job:'read_job',all:'read_all6'},PRX={},own=k=>!!(S.own&&(S.own[k]||S.own.all)),canSell=()=>!!(window.NK_BILL||window.NK_TRY||window.NK_STORE),price=k=>PRX[SKU[k]]||(window.NK_TRY?(k==='all'?'$9.99':'$2.99'):'');
async function loadM(){if(TM&&TM._l===LG)return true;await loadJ('m/en');if(LG!=='en')await loadJ('m/'+LG);if(!MK.en)return false;TM=LG==='en'?{...MK.en}:mgE(MK.en,MK[LG]);TM._l=LG;return true;}
const setOwn=ids=>{S.own=S.own||{};for(const k in SKU)if(ids.includes(SKU[k]))S.own[k]=1;save();};
async function billInit(){if(!window.NK_BILL)return;try{Object.assign(PRX,await NK_BILL.products(Object.values(SKU)));const o=await NK_BILL.owned();S.own={};setOwn(o);if(PG==='more')pageMore(MK_,$('#view').scrollTop);}catch(e){log('err','bill '+String(e&&e.message).slice(0,60));}}
let MK_='';const mTitle=(k,st)=>F(Array.isArray(TM.t[k])?TM.t[k][st===3?1:0]:TM.t[k],{Y:Yr(nyY())}),mSub=(k,st)=>Array.isArray(TM.s[k])?TM.s[k][st===3?1:0]:TM.s[k];
async function pageMore(k,top){if(!await loadM()){toast(T.ui.noMap&&T.ui.noOpen);return;}PG='more';MK_=k;const P=cur(),R=A(S.cur),st=S.st[P.id]||0,U=TM.ui,need=k==='pair'||k==='again';S.two=S.two||{};const bi=need?S.people.findIndex(p=>p.id===S.two[k+P.id]&&p.id!==P.id):-1;
 const cover=`<section class="cvh"><img src="img/cv_${k}.webp" alt=""><button class="bk" data-a="mine">${ic('back')}${T.ui.back}</button><div><h1>${mTitle(k,st)}</h1><p>${mSub(k,st)}</p></div></section>`;
 if(need&&bi<0){const L=S.people.map((p,i)=>[p,i]).filter(x=>x[1]!==S.cur);view(`<div class="pg">${cover}<section class="c"><h2>${U.who}</h2><div class="li2">${L.map(([p,i])=>`<button class="cta line" data-a="two" data-i="${i}">${esc(p.name)}</button>`).join('')}<button class="cta" data-a="addtwo">${U.add}</button></div></section></div>`,top);log('more',k+' who');return;}
 const B=MORE[k](R,now(),bi>=0?A(bi):null,st),ok=own(k),n=B.length;if(!top)log('more',k+(ok?' own':''));
 const at=ok?{[Math.round(n*.3)]:0,[n-2]:2}:{};if(ok&&(k==='pair'||k==='marry'||k==='again'))at[Math.round(n*.6)]=1;
 const pk=price(k),pa=price('all'),sell=window.NK_BILL||window.NK_TRY;
 const lock=ok?'':`<section class="c lock" data-ch="lock"><h2>${F(U.left,{n:n-1})}</h2><ul>${B.slice(1).map(x=>`<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5.500 11h13v9.500h-13z"/></svg>${x.h}</li>`).join('')}</ul>${sell?`<button class="cta" data-a="buy" data-k="${k}"><span>${F(U.buy,{p:`<bdi>${pk||'…'}</bdi>`})}</span></button><button class="cta line" data-a="buy" data-k="all"><span>${F(U.all,{p:`<bdi>${pa||'…'}</bdi>`})}</span></button><p class="note">${U.once}</p><button class="txb" data-a="restore">${U.back}</button>`:`<p class="tx">${U.app}</p><a class="cta" href="${window.NK_STORE}" data-a="store">${U.get}</a>`}</section>`;
 const v=view(`<div class="pg">${cover}${ok?'':`<p class="fr1">${U.free1}</p>`}${(ok?B:B.slice(0,1)).map((x,i)=>(at[i]!=null?cutin(at[i]):'')+chap(x,R,i)).join('')}${lock}${ok?`${say('s',WH().end)}<button class="cta" data-a="card">${T.ui.card}</button>`:''}${nextMenu(k)}${foot()}</div>`,top);
 if(ok)$('#app').appendChild(el('<div class="prg" style="top:calc(50px + env(safe-area-inset-top,0px))"><i></i></div>'));const seen={},C=$$('[data-ch]',v),pr=$('.prg i');v.onscroll=()=>{const y=v.scrollTop+v.clientHeight*.62;let q=0;C.forEach((c,i)=>{if(c.offsetTop<y){q=i+1;const m=c.dataset.ch;if(!seen[m]&&v.scrollTop>0){seen[m]=1;log('mch',k+' '+(m==='lock'?m:+m+1));}}});if(pr)pr.style.width=Math.round(q/C.length*100)+'%';};}

// ── 사주 카드(그림 한 장)
const S1=t=>(t.match(/^.*?[.。।؟۔!?]/)||[t.split(' ')[0]])[0];
const shU=()=>window.NK_URL?NK_URL+(LG==='en'?'':LG+'/'):'',imE=R=>gx(F(T.ui.im,{t:titleE(R),n:rareN(R)}));
// 긴 글은 칸에 맞게 두 줄까지(띄어쓰기가 없는 말은 글자를 줄임)
function fit(g,t,wt,fam,fs,mn,mx){for(let f=fs;f>=mn;f-=3){g.font=`${wt} ${f}px ${fam}`;if(g.measureText(t).width<=mx)return[f,[t]];}
 for(let f=Math.round(fs*.86);f>28;f-=3){g.font=`${wt} ${f}px ${fam}`;const w=t.split(' ');if(w.length>1){let best=null;for(let i=1;i<w.length;i++){const L=[w.slice(0,i).join(' '),w.slice(i).join(' ')],m=Math.max(...L.map(x=>g.measureText(x).width));if(!best||m<best[0])best=[m,L];}if(best[0]<=mx)return[f,best[1]];}else if(g.measureText(t).width<=mx)return[f,[t]];}return[28,[t]];}
async function card(){const U=T.ui,R=A(S.cur),P=cur(),c=document.createElement('canvas'),g=c.getContext('2d'),BD='"Hanken Grotesk",system-ui,sans-serif',HD=HDC;c.width=1080;c.height=1350;log('card','');popup(`<h3>${U.cardT}</h3><p class="sub">${U.draw}</p>`);const TT=gx(titleE(R));try{await Promise.all([document.fonts.load('400 80px '+HD.split(',')[0],TT),document.fonts.load('400 80px Marcellus'),document.fonts.load('700 40px "Hanken Grotesk"'),document.fonts.load('700 60px "Noto Serif KR"',STEM_H+BR_H)]);}catch(e){}const im=await loadI(sceneKey(R));
 g.fillStyle='#14101f';g.fillRect(0,0,1080,1350);if(im){const h=880,s=Math.max(1080/im.width,h/im.height);g.save();g.beginPath();g.rect(0,0,1080,h);g.clip();g.drawImage(im,(1080-im.width*s)/2,(h-im.height*s)/2,im.width*s,im.height*s);g.restore();}
 let q=g.createLinearGradient(0,400,0,890);q.addColorStop(0,'rgba(20,16,31,0)');q.addColorStop(1,'#14101f');g.fillStyle=q;g.fillRect(0,400,1080,500);g.textAlign='center';try{g.direction=document.documentElement.dir||'ltr';}catch(e){}g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=18;
 const[f1,L1]=fit(g,gx(sceneT(R)),600,BD,42,34,960),[f2,L2]=fit(g,TT,400,HD,96,60,960);let y=L2.length>1?930-f2*1.06:860;g.font=`600 ${f1}px ${BD}`;g.fillStyle='#fff';L1.forEach((t,i)=>g.fillText(t,540,y-f2*1.12-(L1.length-1-i)*f1*1.25));
 g.font=`400 ${f2}px ${HD}`;g.fillStyle='#fff3d6';L2.forEach((t,i)=>g.fillText(t,540,y+i*f2*1.06));g.shadowBlur=0;
 g.font=`700 40px ${BD}`;g.fillStyle='#f0cd7c';g.fillText(gx(rareE(R)),540,L2.length>1?1000:935);const p=R.p,L=(document.documentElement.dir==='rtl'?[3,2,1,0]:[0,1,2,3]).filter(i=>p.s[i]!=null),w=96,y0=1040,gap=26,X=540-(L.length*(w*2+6)+(L.length-1)*gap)/2;
 L.forEach((i,n)=>{[[STEM_H[p.s[i]],SE(p.s[i])],[BR_H[p.b[i]],BE[p.b[i]]]].forEach(([t,e],j)=>{const x=X+n*(w*2+6+gap)+j*(w+6);g.fillStyle='#2f8a6c';rr(g,x,y0+10,w,118,14);g.fillStyle='#fdf8ea';rr(g,x,y0,w,118,14);g.fillStyle=ELC[e];g.font='700 62px "Noto Serif KR","Noto Serif CJK KR",serif';g.fillText(t,x+w/2,y0+82);});});
 const tt=gx(best(R).slice(0,3).map(x=>T.tr[x.k][1]).join('  ·  ')),[f3,L3]=fit(g,tt,400,BD,40,28,1000);g.fillStyle='#d8cfe0';g.font=`400 ${f3}px ${BD}`;L3.forEach((t,i)=>g.fillText(t,540,1232-(L3.length-1-i)*f3*1.15));g.fillStyle='#fff';g.font='400 50px Marcellus,serif';g.fillText('Moonlit Saju',540,window.NK_URL?1290:1310);if(window.NK_URL){g.fillStyle='#b9b0c8';g.font=`400 27px ${BD}`;g.fillText(NK_URL.replace(/^https:\/\/|\/$/g,''),540,1331);}
 const url=c.toDataURL('image/jpeg',.9),blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));const pp=popup(`<h3>${U.cardT}</h3><img class="cd" src="${url}" alt=""><p class="note" style="margin-top:10px;text-align:center">${U.hold}</p><div class="li">${window.NK_SEND?`<button class="cta" data-k="w">${U.send}</button><button class="cta line" data-k="s">${U.savePh}</button>`:`<button class="cta" data-k="s">${U.savePic}</button><button class="cta line" data-a="pop">${U.close}</button>`}</div>`);const wb=$('[data-k=w]',pp);if(wb){$('.note',pp).remove();wb.onclick=()=>{log('card','send');NK_SEND(`${imE(R)} ${shU()}`,blob).catch(()=>toast(U.noOpen));};}
 $('[data-k=s]',pp).onclick=async()=>{log('card','save');const nm='moonlit-saju.jpg';if(window.NK_SAVE){try{await NK_SAVE(blob);toast(U.saved);}catch(e){toast(U.shot);}return;}try{if(window.claude&&claude.use){const d=await claude.use('downloads');if(d){await d.save({filename:nm,data:blob});return;}}const f=new File([blob],nm,{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Moonlit Saju'});return;}if(!window.claude){const a=el(`<a href="${url}" download="${nm}"></a>`);a.click();return;}toast(U.hold2);}catch(e){if(e&&e.name!=='AbortError')toast(U.hold2);}};}
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill();};

// ── 누르기
const ACT={dim(b,e){if(e.target===b)closePop();},pop:closePop,pick(b){S.who=b.dataset.v;save();play('tap');log('pick',S.who);form();},fclose(){TWO='';$('.sheet').remove();if(!S.people.length)return;},sex(b){F0.sex=b.dataset.v;play('tap');fmark();},nt(){F0.noTime=!F0.noTime;play('tap');fmark();},
 city(b){pickPl(PLS[+b.dataset.i]);},map(){play('tap');$('#fc').blur();mapOpen();},mclose(){$('.mp').remove();},mz(b){if(MP&&MP.zoom)MP.zoom(MP.pin?MP.pin.x:MP.V.x,MP.pin?MP.pin.y:MP.V.y,clamp(MP.V.k*(b.dataset.v>0?2.2:1/2.2),.5,110));},mok(){if(!MP||!MP.p){toast(T.ui.tapF);return;}log('map',MP.p.cc);const p=MP.p;$('.mp').remove();pickPl(p);},go:submit,rv(){window.__rv&&__rv();},rvgo(){play('tap');$('.rv').remove();MY=0;pageMine();},
 love(){play('tap');pageLove();},mine(){play('tap');pageMine(MY);},st(b){S.st[cur().id]=+b.dataset.v;save();play('tap');log('st',LST_E[+b.dataset.v]);pageLove($('#view').scrollTop);},
 fb(b){S.fb[cur().id]=+b.dataset.v;save();play('good');log('fb',['A lot','A little','Not much'][+b.dataset.v]);$$('.fb button').forEach(x=>x.classList.toggle('on',x===b));toast(T.ui.fbT);},
 card(){play('tap');card();},eu(b){S.eu=+b.dataset.v;S.rec=S.eu;save();play('tap');RUN.dirty=true;$('.eu').remove();toast(S.eu?T.ui.ok:T.ui.noCnt);},async share(){play('tap');log('share','');const t=imE(A(S.cur)),u=shU();if(window.NK_SEND){NK_SEND(t+' '+u).catch(()=>{});return;}if(navigator.share){try{await navigator.share({title:'Moonlit Saju',text:t,url:u});}catch(e){}return;}try{await navigator.clipboard.writeText(t+' '+u);toast(T.ui.copied);}catch(e){toast(u);}},add(){play('tap');log('add','');closePop();form();},
 next(b){const k=b.dataset.k,U=T.ui;play('tap');log('next',k);if(canSell())return pageMore(k);popup(`<img class="top" src="img/cv_${k}.webp" alt=""><h3>${T.next[k][1]}</h3><p class="tx">${S1(U.nextX)}</p><div class="li"><button class="cta" data-a="pop">${U.close}</button></div>`);},
 two(b){S.two=S.two||{};S.two[MK_+cur().id]=S.people[+b.dataset.i].id;save();play('tap');pageMore(MK_);},addtwo(){play('tap');TWO=MK_;TWOC=S.cur;form();},
 async buy(b){const k=b.dataset.k;play('tap');log('buy',k+' tap');if(window.NK_TRY){setOwn([SKU[k]]);play('good');toast(TM.ui.open);pageMore(MK_,$('#view').scrollTop);return;}if(!price(k)){toast(TM.ui.busy);billInit();return;}b.classList.add('off');try{const r=await NK_BILL.buy(SKU[k]);log('buy',k+' '+r);if(r==='ok'){setOwn([SKU[k]]);play('good');toast(TM.ui.open);pageMore(MK_,$('#view').scrollTop);return;}if(r==='pending')toast(TM.ui.wait);}catch(e){log('buy',k+' err '+String(e&&e.message).slice(0,40));toast(TM.ui.fail);}b.classList.remove('off');},
 async restore(){play('tap');if(!window.NK_BILL){toast(TM.ui.backNo);return;}try{const o=await NK_BILL.owned();setOwn(o);toast(o.length?TM.ui.backOk:TM.ui.backNo);if(o.length)pageMore(MK_,$('#view').scrollTop);}catch(e){toast(TM.ui.busy);}},store(){log('store',MK_);},
 folks(){play('tap');popup(`<h3>${T.ui.whose}</h3><div class="li">${S.people.map((p,i)=>`<button class="cta line" data-a="sw" data-i="${i}" ${i===S.cur?'style="box-shadow:inset 0 0 0 2px var(--ink)"':''}>${esc(p.name)}</button>`).join('')}<button class="cta" data-a="add">${T.ui.addS}</button></div>`);},sw(b){S.cur=+b.dataset.i;save();closePop();MY=0;pageMine();},
 set(){const U=T.ui;play('tap');popup(`<h3>${U.set}</h3><div class="li"><button class="cta line" data-a="lang">${GLOBE}${LG==='en'?U.lang:U.lang+' · Language'}</button><button class="cta line" data-a="edit">${U.edit}</button><button class="cta line" data-a="tell">${F(U.tell,{n:T.tell[ME()==='sw'?'eh':'sw'].n})}</button><button class="cta line" data-a="snd">${U.snd[S.snd?0:1]}</button><button class="cta line" data-a="rec">${U.rec[S.rec?0:1]}</button><button class="cta line" data-a="wipe">${U.wipe}</button><button class="cta" data-a="pop">${U.close}</button></div><p class="note" style="margin-top:14px">${U.note}</p>${window.NK_URL?`<p class="note" style="margin-top:8px">${lks()}<br>hankanstudiohelp@gmail.com</p>`:''}`);},
 lang(){play('tap');const p=popup(`<h3>${T.ui.lang}</h3><div class="lgs">${LANGS.map(([c,n])=>`<button data-a="lg" data-v="${c}" lang="${c}" class="${c===LG?'on':''}">${n}</button>`).join('')}</div>`);const o=$('.on',p);o&&(o.closest('.pop').scrollTop=o.offsetTop-160);},
 async lg(b){const c=b.dataset.v;play('tap');b.classList.add('on');await setL(c);if(LG!==c){toast('This language didn\'t open. Check your connection.');return;}S.lang=c;save();log('lang',c);closePop();const v=$('#view'),y=v?v.scrollTop:0;if(v)v.remove(),app.innerHTML='';if(!S.people.length)intro();else PG==='love'?pageLove(y):PG==='more'?pageMore(MK_,y):pageMine(y);plNames();},
 edit(){closePop();form(S.cur);},tell(){S.who=ME()==='sw'?'eh':'sw';save();closePop();log('tell',S.who);PG==='love'?pageLove($('#view').scrollTop):PG==='more'?pageMore(MK_,$('#view').scrollTop):pageMine($('#view').scrollTop);},snd(){S.snd=S.snd?0:1;save();closePop();toast(S.snd?T.ui.sOn:T.ui.sOff);},rec(){S.rec=S.rec?0:1;S.eu=S.rec;save();closePop();toast(S.rec?T.ui.ok:T.ui.rOff);},
 wipe(){popup(`<h3>${T.ui.wipeT}</h3><p class="tx">${T.ui.wipeX}</p><div class="li"><button class="cta" data-a="wipe2">${T.ui.wipeY}</button><button class="cta line" data-a="pop">${T.ui.keep}</button></div>`);},wipe2(){try{localStorage.removeItem(KEY);}catch(e){}for(const k in AN)delete AN[k];S=fresh();S.lang=LG;save();closePop();intro();}};
// 폰의 뒤로 단추: 창 → 생일 → 풀이 → 내 사주 → 한 번 더 누르면 나감
let gd=0,skip=0;const bk1=()=>{if($('.dim')){closePop();return 1;}if($('.sheet')){$$('.sheet').pop().remove();return 1;}if($('.rv'))return 1;if((PG==='love'||PG==='more')&&S.people.length){pageMine(MY);return 1;}return 0;};
document.addEventListener('click',()=>{if(gd<4&&!window.NK_APP)try{history.pushState({g:1},'');gd++;}catch(e){}},true);addEventListener('popstate',()=>{if(skip){skip=0;return;}gd=Math.max(0,gd-1);if(bk1()){log('back','');return;}if(gd>0){const n=gd;gd=0;skip=1;toast(T.ui.again);history.go(-n);}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&ACT[b.dataset.a])ACT[b.dataset.a](b,e);});
S.people=S.people.filter(p=>p&&p.b&&p.b.pl&&p.b.pl.tz);if(S.cur>=S.people.length)S.cur=0;(async()=>{await setL(S.lang||window.NK_L0||pickL());if(S.people.length)pageMine();else intro();log('intro',LG);billInit();})();

