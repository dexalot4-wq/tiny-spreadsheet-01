// tiny-sheet-eval: original evaluator for make.fun tiny-spreadsheet-01, from SPEC.md v1.
import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=e=>({e}),Q=e=>e&&e.e,th=e=>{throw e};
const fin=x=>isFinite(x)?x:th(E('#NUM!'));
const R=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const n=v=>typeof v=='number'?v:v===null?0:Q(v)?th(v):typeof v=='boolean'?v?1:0:(m=>m?m[2]?m[1]/100:+m[1]:th(E('#VALUE!')))(R.exec(v));
const t=v=>typeof v=='string'?v:v===null?'':Q(v)?th(v):typeof v=='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const b=v=>typeof v=='boolean'?v:Q(v)?th(v):v===null?false:typeof v=='number'?v!=0:(u=>u=='TRUE'?true:u=='FALSE'?false:th(E('#VALUE!')))(v.toUpperCase());
const k=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const z=(a,c)=>a===null?[0,'',false][k(c)]:a;
const o=(a,c)=>{a=z(a,c);c=z(c,a);const x=k(a),y=k(c);if(x!=y)return x-y;if(x==1){a=a.toLowerCase();c=c.toLowerCase()}return(a>c)-(a<c)};
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const P=Date.UTC(1899,11,30);
const X=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
let G;
function A(s){
 const q=[...s.matchAll(X)];let i=0;G=[];
 const is=v=>q[i]&&v.includes(q[i][5]);
 const B=(u,p)=>()=>{let a=u();while(q[i]&&p.includes(q[i][5])){const w=q[i++][5];a=[5,w,a,u()]}return a};
 const Y=()=>{
  const m=q[i++];
  if(!m)throw 0;
  if(m[1]!==undefined)return[0,+m[1]];
  if(m[2]!==undefined)return[0,m[2].slice(1,-1).replaceAll('""','"')];
  if(m[3]!==undefined){const p=m[3].replaceAll('$','').split(':'),a=at(p[0]);let e=[1,...a];if(p[1]){const w=at(p[1]);e=[2,Math.min(a[0],w[0]),Math.min(a[1],w[1]),Math.max(a[0],w[0]),Math.max(a[1],w[1])]}G.push(e);return e}
  if(m[4]!==undefined){
   const w=m[4].toUpperCase();
   if(is('(')){i++;const a=[];for(;!is(')');){a.push(j());if(!is(','))break;i++}if(!is(')'))throw 0;i++;return[6,w,a]}
   if(w=='TRUE')return[0,true];
   if(w=='FALSE')return[0,false];
   return[7,w];
  }
  if(m[5]=='('){const e=j();if(!is(')'))throw 0;i++;return e}
  throw 0;
 };
 const U=()=>is('+-')?[3,q[i++][5],U()]:Y();
 const V=()=>{let a=U();while(is('%')){i++;a=[4,a]}return a};
 const W=B(V,'^'),Z=B(W,'*/'),S=B(Z,'+-'),H=B(S,'&'),j=B(H,'=<><><=>=');
 const a=j();
 if(i<q.length)throw 0;
 return a;
}
function wb(z){
 const M=new Map(),L=[];
 for(const ln of z.split('\n')){
  if(!ln)continue;
  const tb=ln.indexOf('\t'),rf=ln.slice(0,tb),s=ln.slice(tb+1),[c,r]=at(rf),x={c,r,f:s[0]=='='};
  if(x.f){x.a=A(s.slice(1));x.g=G;L.push(rf)}else x.v=s[0]=="'"?s.slice(1):({TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s));
  M.set(r*32+c,x);
 }
 const S=[...M.values()].filter(x=>x.f);
 for(const x of S){
  const o=new Set();
  for(const u of x.g){
   if(u[0]==1){const g=M.get(u[2]*32+u[1]);if(g&&g.f)o.add(g)}
   else for(const g of S)if(g.c>=u[1]&&g.c<=u[3]&&g.r>=u[2]&&g.r<=u[4])o.add(g);
  }
  x.d=o;
 }
 const Rc=(x,s)=>{for(const y of x.d)if(!s.has(y)){s.add(y);Rc(y,s)}};
 for(const x of S){const s=new Set();Rc(x,s);if(s.has(x))x.y=1}
 const v=(c,r)=>{
  const x=M.get(r*32+c);
  if(!x)return null;
  if(!x.f)return x.v;
  if(x.y)return E('#CIRC!');
  if(x.v===undefined){try{x.v=ev(x.a)}catch(e){x.v=Q(e)?e:E('#VALUE!')}if(x.v===null)x.v=0}
  return x.v;
 };
 const rc=u=>u[0]==2?u:u[0]==1?[2,u[1],u[2],u[1],u[2]]:null;
 const co=q=>{const a=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)a.push(v(c,r));return a};
 const nm=a=>{const o=[];for(const u of a){const q=rc(u);if(q){for(const w of co(q)){if(Q(w))throw w;if(typeof w=='number')o.push(w)}}else o.push(n(ev(u)))}return o};
 const sm=(a,u)=>{const x=nm(a);if(u&&!x.length)throw E('#DIV/0!');return fin(x.reduce((s,y)=>s+y,0)/(u?x.length:1))};
 const ex=(a,h)=>{const x=nm(a);let w=x.length?x[0]:0;for(const y of x)if(h?y>w:y<w)w=y;return w};
 const lk=(u,w,p)=>{let f=-1;for(let q=0;q<w.length;q++){const y=w[q];if(y===null||u===null||Q(y)||Q(u)||k(y)!=k(u))continue;const z=o(y,u);if(p==0?z==0:z*p<=0){if(p)f=q;else return q}else if(p)break}return f};
 const ia=a=>Math.trunc(n(ev(a)));
 const sd=(a,l)=>{ac(a,1,2);const u=t(ev(a[0]));const p=a.length==2?ia(a[1]):1;if(p<0)throw E('#VALUE!');return l?u.slice(0,p):p==0?'':u.slice(-p)};
 const pt=(a,q)=>{ac(a,1,1);const u=Math.floor(n(ev(a[0])));if(u<61||u>2958465)throw E('#NUM!');const d=new Date(P+u*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][q]};
 const ac=(a,x,y)=>{if(a.length<x||a.length>y)throw E('#VALUE!')};
 const vq=(a,x,y)=>{ac(a,x,y);const u=ev(a[0]);if(Q(u))throw u;if(u===null)throw E('#N/A');const q=rc(a[1]);if(!q)throw E('#VALUE!');return[u,q]};
 const K={__proto__:null,
  SUM:a=>sm(a,0),
  AVERAGE:a=>sm(a,1),
  MIN:a=>ex(a,0),
  MAX:a=>ex(a,1),
  COUNT:a=>{let p=0;for(const x of a){const q=rc(x);if(q){for(const u of co(q))if(typeof u=='number')p++}else{let u;try{u=ev(x)}catch(e){continue}if(u!==null&&!Q(u)&&(typeof u!='string'||R.test(u)))p++}}return p},
  IF:a=>{ac(a,2,3);const c=b(ev(a[0]));return c?ev(a[1]):a.length==3?ev(a[2]):false},
  VLOOKUP:a=>{const[u,q]=vq(a,3,4);const c=ia(a[2]);const p=a.length==4?b(ev(a[3])):true;if(c<1)throw E('#VALUE!');if(c>q[3]-q[1]+1)throw E('#REF!');const w=lk(u,co([2,q[1],q[2],q[1],q[4]]),p?1:0);if(w<0)throw E('#N/A');return v(q[1]+c-1,q[2]+w)},
  INDEX:a=>{ac(a,2,3);const q=rc(a[0]);if(!q)throw E('#VALUE!');let r=ia(a[1]),c=a.length==3?ia(a[2]):1;if(a.length==2&&q[2]==q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)throw E('#VALUE!');if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)throw E('#REF!');return v(q[1]+c-1,q[2]+r-1)},
  MATCH:a=>{const[u,q]=vq(a,2,3);let p=1;if(a.length==3)p=Math.sign(ia(a[2]));if(q[2]!=q[4]&&q[1]!=q[3])throw E('#N/A');const w=lk(u,co(q),p);if(w<0)throw E('#N/A');return w+1},
  CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const u of q?co(q):[ev(x)])s+=t(u)}return s},
  LEFT:a=>sd(a,1),
  RIGHT:a=>sd(a,0),
  LEN:a=>{ac(a,1,1);return t(ev(a[0])).length},
  DATE:a=>{ac(a,3,3);const[y,q,z]=a.map(ia);if(y<1900||y>9999)throw E('#NUM!');const s=(Date.UTC(y,q-1,1)+(z-1)*864e5-P)/864e5;if(!(s>=61)||s>2958465)throw E('#NUM!');return s},
  YEAR:a=>pt(a,0),
  MONTH:a=>pt(a,1),
  DAY:a=>pt(a,2),
 };
 function bn(q,a,c){
  if(q=='&')return t(a)+t(c);
  if(!'+-*/^&'.includes(q[0])){if(Q(a))throw a;if(Q(c))throw c;const w=o(a,c);return q=='='?w==0:q=='<>'?w!=0:q=='<'?w<0:q=='>'?w>0:q=='<='?w<=0:w>=0}
  const x=n(a),z=n(c);
  if(q=='+')return fin(x+z);
  if(q=='-')return fin(x-z);
  if(q=='*')return fin(x*z);
  if(q=='/')return z==0?th(E('#DIV/0!')):fin(x/z);
  if(x==0)return z==0?th(E('#NUM!')):z<0?th(E('#DIV/0!')):0;
  const w=Math.pow(x,z);
  return w!=w?th(E('#NUM!')):fin(w);
 }
 function ev(u){
  switch(u[0]){
   case 0:return u[1];
   case 1:return v(u[1],u[2]);
   case 2:throw E('#VALUE!');
   case 7:throw E('#NAME?');
   case 3:{const a=ev(u[2]);if(u[1]=='+')return a;const w=n(a);return w==0?0:-w}
   case 4:return n(ev(u[1]))/100;
   case 6:return K[u[1]]?K[u[1]](u[2]):th(E('#NAME?'));
   case 5:{const a=ev(u[2]);if(Q(a))throw a;return bn(u[1],a,ev(u[3]))}
  }
 }
 const fm=u=>Q(u)?u.e:typeof u=='boolean'?(u?'TRUE':'FALSE'):typeof u=='string'?JSON.stringify(u):''+u;
 return L.map(r=>r+'\t'+fm(v(...at(r)))+'\n').join('');
}
for(const id of readdirSync(I)){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
