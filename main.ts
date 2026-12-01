import fs from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR||'/input',O=e.MAKEFUN_OUTPUT_DIR||'/output';
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const E=c=>({e:c}),isE=v=>v&&typeof v=='object'&&v.e,at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const parse=src=>{
const ts=[];let m,i=0;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
const op=v=>ts[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replace(/""/g,'"')];
if(t[3]){const[p,q=p]=t[3].replace(/\$/g,'').split(':').map(at);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p===q]}
if(t[4]){const w=t[4].toUpperCase();if(op('(')){const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}return['l',w==='TRUE'?true:w==='FALSE'?false:E('#NAME?')]}
const e=cmp();i++;return e};
const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:prim();
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'* /'),'+-'),'&'),'=<><><=>=');
return cmp()};
const days=(y,m,d)=>{y-=m<=2?1:0;const e=~~(y/400),o=y-e*400;return e*146097+o*365+~~(o/4)-~~(o/100)+~~((153*(m+(m>2?-3:9))+2)/5)+d-1-719468};
const civil=z=>{z+=719468;const e=~~(z/146097),d=z-e*146097,o=~~((d-~~(d/1460)+~~(d/36524)-~~(d/146096))/365),y=d-(365*o+~~(o/4)-~~(o/100)),p=~~((5*y+2)/153),m=p+(p<10?3:-9);return[o+e*400+(m<=2?1:0),m,y-~~((153*p+2)/5)+1]};
const workbook=text=>{
const cells={},order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r};
if(s[0]==='=')(x.ast=parse(s.slice(1))),order.push([c,r,ref]);
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+\.?\d*$/.test(s)?+s:s;
cells[r*32+c]=x}
const rs=n=>{const o=[];const w=x=>{if(Array.isArray(x)){if(x[0]*1===x[0])o.push(x);else for(const y of x)w(y)}};w(n);return o};
const forms=Object.values(cells).filter(x=>x.ast);
for(const f of forms)f.rs=rs(f.ast);
for(const f of forms)f.ds=forms.filter(g=>f.rs.some(q=>g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3]));
const circ=new Set();
for(const f of forms){const s=new Set(),st=[...f.ds];let h=false;while(st.length){const g=st.pop();if(g===f){h=true;break}if(s.has(g))continue;s.add(g);st.push(...g.ds)}if(h)circ.add(f)}
const get=(c,r)=>{const x=cells[r*32+c];return!x?null:'v' in x?x.v:circ.has(x)?E('#CIRC!'):(x.v=ev(x.ast)??0)};
const toNum=v=>{if(typeof v!=='string')return typeof v==='number'?v:v===null?0:isE(v)?v:v?1:0;const m=/^\s*(\d+)\s*(%?)\s*$/.exec(v);return m?m[2]?+m[1]/100:+m[1]:E('#VALUE!')};
const toText=v=>typeof v==='string'?v:v===null?'':isE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
const toBool=v=>typeof v==='boolean'?v:isE(v)?v:v===null?false:typeof v==='number'?v!==0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:E('#VALUE!');
const rank=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const z=v=>typeof v==='number'?0:typeof v==='string'?'':false;
const ord=(a,b)=>{a=a??z(b);b=b??z(a);const x=rank(a),y=rank(b);return x!==y?x<y?-1:1:x===1?(a=a.toLowerCase(),b=b.toLowerCase(),a<b?-1:a>b?1:0):a<b?-1:a>b?1:0};
const rect=n=>n[0]==='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const n of a){const q=rect(n);if(q){for(const v of all(q)){if(isE(v))return v;if(typeof v==='number')o.push(v)}}else o.push(toNum(ev(n)))}return o};
const lookup=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rank(x)!==rank(v))continue;const o=ord(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const evn=x=>{const v=toNum(ev(x));return isE(v)?v:Math.trunc(v)};
const sm=x=>x.reduce((s,v)=>s+v,0);
const ex=(a,h)=>{const x=nums(a);return isE(x)?x:x.length?Math[h?'max':'min'](...x):0};
const side=(a,L)=>{
const t=toText(ev(a[0]));if(isE(t))return t;
const n=a.length===2?evn(a[1]):1;
return L?t.slice(0,n):t.slice(-n)};
const part=(a,k)=>civil(evn(a[0])-25569)[k];
const F={
SUM:a=>{const x=nums(a);return isE(x)?x:sm(x)},
AVERAGE:a=>{const x=nums(a);return isE(x)?x:x.length?sm(x)/x.length:E('#DIV/0!')},
MIN:a=>ex(a,0),MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))if(typeof v==='number')n++;continue}const v=ev(x);if(typeof v==='number')n++;else if(typeof v==='boolean'||typeof v==='string'&&!isE(toNum(v)))n++}return n},
IF:a=>{const c=toBool(ev(a[0]));if(isE(c))return c;if(c)return ev(a[1]);return a.length===3?ev(a[2]):false},
VLOOKUP:a=>{const v=ev(a[0]);const q=rect(a[1]);const col=evn(a[2]);const ap=a.length===4?ev(a[3]):true;if(col>q[2]-q[0]+1)return E('#REF!');const k=lookup(v,all([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)return E('#N/A');return get(q[0]+col-1,q[1]+k)},
INDEX:a=>{const q=rect(a[0]);let row=evn(a[1]);if(isE(row))return row;let col=1;if(a.length===3)col=evn(a[2]);if(row<1)return E('#VALUE!');if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return E('#REF!');return get(q[0]+col-1,q[1]+row-1)},
MATCH:a=>{const v=ev(a[0]);const q=rect(a[1]);const t=a.length===3?evn(a[2]):1;const k=lookup(v,all(q),t);return k<0?E('#N/A'):k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)]){const t=toText(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{const t=toText(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{const[y,m,d]=[evn(a[0]),evn(a[1]),evn(a[2])];if(y<1900||y>9999)return E('#NUM!');const mo=y*12+m-1,yy=~~(mo/12);return days(yy,mo-yy*12+1,1)+d+25568},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
const bin=(op,a,b)=>{
if(op==='&'){const s=toText(a);if(isE(s))return s;const t=toText(b);return isE(t)?t:s+t}
if('=<><><=>='.includes(op)){if(isE(a))return a;if(isE(b))return b;const o=ord(a,b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
const x=toNum(a);if(isE(x))return x;
const y=toNum(b);if(isE(y))return y;
if(op==='/')return y?x/y:E('#DIV/0!');
if(op==='^'){if(x===0)return y===0?E('#NUM!'):y<0?E('#DIV/0!'):0;const p=Math.pow(x,y);return Number.isNaN(p)?E('#NUM!'):p}
return{'+':x+y,'-':x-y,'*':x*y}[op]};
const ev=n=>{
const[k,a,b,c]=n;
if(k==='l')return a;
if(k==='g')return b?get(a[0],a[1]):E('#VALUE!');
if(k==='n'){const v=ev(b);if(a==='+')return v;const x=toNum(v);return isE(x)?x:-x||0}
if(k==='p'){const x=toNum(ev(a));return isE(x)?x:x/100}
if(k==='f')return Object.hasOwn(F,a)?F[a](b):E('#NAME?');
return bin(a,ev(b),ev(c))};
const fmt=v=>isE(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):''+(v||0);
return order.map(q=>q[2]+'\t'+fmt(get(q[0],q[1]))+'\n').join('')};
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
