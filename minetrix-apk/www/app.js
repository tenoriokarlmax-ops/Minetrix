/* ===== TUNING: particle counts & speed ===== */
const BURST_COUNT=8, RING_COUNT=20, AMBIENT_COUNT=30, BURST_DIST=60, BURST_TIME=.7, DUST_COUNT=3;
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== ENGINE (ported 1:1) ===== */
const fmt=n=>{const s=String(+n.toFixed(6));return (s==='-0'?'0':s).replace('-','−')};
const par=n=>n<0?`(${fmt(n)})`:fmt(n);
const dim=M=>`${M.length}×${M[0].length}`;
function combine(A,B,sign){
  const word=sign==='+'?'add':'subtract';
  if(A.length!==B.length||A[0].length!==B[0].length)return{error:`Can't ${word} a ${dim(A)} matrix and a ${dim(B)} matrix. Both matrices must have the same number of rows and columns.`};
  const result=[],steps=[];
  A.forEach((row,i)=>{result.push([]);row.forEach((a,j)=>{const b=B[i][j],v=sign==='+'?a+b:a-b;result[i].push(v);
    steps.push(`C(${i+1},${j+1}) = ${fmt(a)} ${sign==='+'?'+':'−'} ${par(b)} = ${fmt(v)}`)})});
  return{result,steps,intro:[`Size check: A is ${dim(A)} and B is ${dim(B)}. The sizes match, so the answer is ${dim(A)}.`,`Rule: ${word} the blocks in the same position.`]};
}
function scale(k,A){
  const result=[],steps=[];
  A.forEach((row,i)=>{result.push([]);row.forEach((a,j)=>{const v=k*a;result[i].push(v);steps.push(`C(${i+1},${j+1}) = ${par(k)} × ${par(a)} = ${fmt(v)}`)})});
  return{result,steps,intro:[`Rule: multiply every block of A by k = ${fmt(k)}. The size stays ${dim(A)}.`]};
}
function multiply(A,B){
  const n=A[0].length;
  if(n!==B.length)return{error:`Can't multiply a ${dim(A)} matrix by a ${dim(B)} matrix. A has ${n} column${n>1?'s':''} but B has ${B.length} row${B.length>1?'s':''}. The columns of A must equal the rows of B.`};
  const result=[],steps=[];
  for(let i=0;i<A.length;i++){result.push([]);
    for(let j=0;j<B[0].length;j++){let v=0;const terms=[],prods=[];
      for(let m=0;m<n;m++){const x=A[i][m]*B[m][j];v+=x;terms.push(`${par(A[i][m])}×${par(B[m][j])}`);prods.push(fmt(x))}
      result[i].push(v);
      steps.push(`C(${i+1},${j+1}) = ${terms.join(' + ')}${n>1?` = ${prods.join(' + ')}`:''} = ${fmt(v)}`)}}
  return{result,steps,intro:[`Size check: A is ${dim(A)} and B is ${dim(B)}. The columns of A (${n}) equal the rows of B (${B.length}), so AB is ${A.length}×${B[0].length}.`,'Rule: each block is a row of A times a column of B. Multiply the pairs, then add them.']};
}
const MAXN=6;
const blank=(r,c)=>Array.from({length:r},()=>Array(c).fill(''));
const resizeM=(M,r,c)=>Array.from({length:r},(_,i)=>Array.from({length:c},(_,j)=>(M[i]&&M[i][j])||''));
const toStr=M=>M.map(r=>r.map(String));
const readM=(M,name)=>{const out=[];
  for(let i=0;i<M.length;i++){out.push([]);
    for(let j=0;j<M[0].length;j++){const t=String(M[i][j]).trim();
      if(t===''||isNaN(+t))return{error:`Matrix ${name}, row ${i+1}, column ${j+1} is empty or not a number. Fill every block with a number.`,at:[i,j]};
      out[i].push(+t)}}
  return{M:out}};

/* ===== CONTENT (verbatim) ===== */
const LESSONS=[
{t:'What is a matrix?',op:null,p:['A matrix is a rectangle of numbers arranged in rows (going across) and columns (going down). In Minetrix, every number sits in its own block.','The size of a matrix is written rows × columns. A matrix with 2 rows and 3 columns is a 2×3 matrix.','The block in row i and column j is written a(i,j). In [[1, 2, 3], [4, 5, 6]], the block in row 2, column 3 is 6.'],rule:'Size = rows × columns. Always count rows first.',ex:['[[1, 2, 3], [4, 5, 6]] is a 2×3 matrix.','Row 1 is [1, 2, 3]. Column 2 is [2, 5]. a(2,3) = 6.'],warn:'A 2×3 matrix and a 3×2 matrix are different sizes, even though they hold the same number of blocks.'},
{t:'Matrix addition',op:'add',p:['To add two matrices, add the blocks that sit in the same position. This only works when both matrices have exactly the same size, because every block needs a partner.','Addition is commutative: A + B gives the same result as B + A.'],rule:'Same size required. c(i,j) = a(i,j) + b(i,j).',ex:['A = [[1, 2], [3, 4]] and B = [[5, 6], [7, 8]]','Block (1,1): 1 + 5 = 6','Block (1,2): 2 + 6 = 8','Block (2,1): 3 + 7 = 10','Block (2,2): 4 + 8 = 12','A + B = [[6, 8], [10, 12]]'],warn:'A 2×3 matrix and a 3×2 matrix cannot be added. The sizes must match.'},
{t:'Matrix subtraction',op:'sub',p:['Subtraction works like addition: use matching blocks and the same size rule. Subtract each block of B from the block of A in the same position.','You can also think of A − B as adding the negative of B.'],rule:'Same size required. c(i,j) = a(i,j) − b(i,j).',ex:['A = [[1, 2], [3, 4]] and B = [[5, 6], [7, 8]]','Block (1,1): 1 − 5 = −4','Block (1,2): 2 − 6 = −4','Block (2,1): 3 − 7 = −4','Block (2,2): 4 − 8 = −4','A − B = [[−4, −4], [−4, −4]]'],warn:'Order matters. B − A = [[4, 4], [4, 4]], which is the negative of A − B.'},
{t:'Scalar multiplication',op:'scalar',p:['A scalar is just a single number. To multiply a matrix by a scalar k, multiply every block of the matrix by k.','The size does not change. Multiplying by 0 gives a zero matrix, and a negative k flips the sign of every block.'],rule:'Any size works. c(i,j) = k × a(i,j).',ex:['k = 3 and A = [[1, 2], [3, 4]]','Block (1,1): 3 × 1 = 3','Block (1,2): 3 × 2 = 6','Block (2,1): 3 × 3 = 9','Block (2,2): 3 × 4 = 12','3A = [[3, 6], [9, 12]]'],warn:'Multiply every block, not only the first one.'},
{t:'Matrix multiplication',op:'mul',p:['Multiplying two matrices is different from the other operations. To find block (i,j) of the answer, take row i of A and column j of B, multiply the pairs in order, and add the products.','For this to work, the number of columns of A must equal the number of rows of B. If A is m×n and B is n×p, the answer AB is m×p.'],rule:'Columns of A = rows of B. Result size = rows of A × columns of B.',ex:['A = [[1, 2, 3], [4, 5, 6]] (2×3) and B = [[7, 8], [9, 10], [11, 12]] (3×2)','Columns of A (3) = rows of B (3), so AB is 2×2.','Block (1,1): 1×7 + 2×9 + 3×11 = 7 + 18 + 33 = 58','Block (1,2): 1×8 + 2×10 + 3×12 = 8 + 20 + 36 = 64','Block (2,1): 4×7 + 5×9 + 6×11 = 28 + 45 + 66 = 139','Block (2,2): 4×8 + 5×10 + 6×12 = 32 + 50 + 72 = 154','AB = [[58, 64], [139, 154]]'],warn:'Do not multiply matching blocks like in addition. Also, AB is usually not equal to BA, and BA may not even exist.'}];
const OPS=[
{key:'add',label:'ADD +',title:'Matrix Addition (A + B)',rule:'Both matrices must have the same size.',two:true},
{key:'sub',label:'SUB −',title:'Matrix Subtraction (A − B)',rule:'Both matrices must have the same size. Order matters.',two:true},
{key:'scalar',label:'SCALAR ×',title:'Scalar Multiplication (k × A)',rule:'Every block of A is multiplied by k.',two:false},
{key:'mul',label:'MULT ×',title:'Matrix Multiplication (A × B)',rule:'Columns of A must equal rows of B.',two:true}];
const EXAMPLES={add:{A:[[1,2],[3,4]],B:[[5,6],[7,8]]},sub:{A:[[1,2],[3,4]],B:[[5,6],[7,8]]},scalar:{A:[[1,2],[3,4]],k:'3'},mul:{A:[[1,2,3],[4,5,6]],B:[[7,8],[9,10],[11,12]]}};

/* ===== SPARKLE SYSTEM ===== */
function spawnSparkles(x,y,color,n=BURST_COUNT,dist=BURST_DIST){
  for(let i=0;i<n;i++){
    const d=document.createElement('div'),a=Math.random()*Math.PI*2,r=dist*(.4+Math.random()*.8);
    d.className='sp';
    d.style.cssText=`--x:${x-4}px;--y:${y-4}px;--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r}px;--t:${BURST_TIME*(.7+Math.random()*.6)}s;`+(color?`--c:${color};`:'')+(i%3?'':'width:5px;height:5px;');
    d.addEventListener('animationend',()=>d.remove());
    document.body.appendChild(d);
  }
}
const at=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const sparkEl=(el,c)=>{if(!REDUCED||1){const[x,y]=at(el);spawnSparkles(x,y,c)}};
function ring(el){const r=el.getBoundingClientRect();
  for(let i=0;i<RING_COUNT;i++){const t=i/RING_COUNT*Math.PI*2;
    spawnSparkles(r.left+r.width/2+Math.cos(t)*r.width/2,r.top+r.height/2+Math.sin(t)*r.height/2,i%2?'#F2C94C':null,1,50)}}
function ambient(){
  if(REDUCED)return;
  for(let i=0;i<AMBIENT_COUNT;i++){const s=document.createElement('span');s.className='amb';s.textContent=i%2?'✦':'+';
    s.style.cssText=`left:${Math.random()*100}vw;top:${20+Math.random()*80}vh;font-size:${10+Math.random()*12}px;--d:${10+Math.random()*14}s;--w:${-Math.random()*20}s;--mx:${Math.random()*60-30}px`;
    document.body.appendChild(s)}}
function dust(e){const r=e.currentTarget.getBoundingClientRect();
  for(let i=0;i<DUST_COUNT;i++)spawnSparkles(r.left+Math.random()*r.width,r.top,'#ddd',1,18)}
function hoverDust(root){root.querySelectorAll('.blk').forEach(b=>{if(!b._d){b._d=1;if(!REDUCED)b.addEventListener('mouseenter',dust)}})}

/* ===== STATE & UI ===== */
const $=id=>document.getElementById(id);
let op='add',A=blank(2,2),B=blank(2,2),lesson=0;

function stepper(label,val,cb){
  const w=document.createElement('div');w.className='stepper';
  w.innerHTML=`<span>${label}</span><button class="sb" aria-label="Fewer ${label}">−</button><span class="plaq">${val}</span><button class="sb" aria-label="More ${label}">+</button>`;
  const[b1,b2]=w.querySelectorAll('button');
  b1.onclick=e=>{cb(Math.max(1,val-1));sparkEl(e.currentTarget,'#9a9a9a')};
  b2.onclick=e=>{cb(Math.min(MAXN,val+1));sparkEl(e.currentTarget,'#9a9a9a')};
  return w}

function panel(id,name,M,set){
  const p=$(id),r=M.length,c=M[0].length;
  p.innerHTML=`<h3>▦ Matrix ${name} (${r}×${c})</h3><div class="row"></div><div class="grid" role="group" aria-label="Matrix ${name}"></div>`;
  const row=p.querySelector('.row'),g=p.querySelector('.grid');
  row.append(stepper('Rows',r,n=>{set(resizeM(M,n,c));renderPanels();spark(id)}),stepper('Cols',c,n=>{set(resizeM(M,r,n));renderPanels();spark(id)}));
  M.forEach((rw,i)=>{const gr=document.createElement('div');gr.className='gr';
    rw.forEach((v,j)=>{const inp=document.createElement('input');
      inp.className='cell';inp.value=v;inp.placeholder='0';inp.inputMode='decimal';inp.autocomplete='off';
      inp.dataset.m=name;inp.dataset.r=i;inp.dataset.c=j;
      inp.setAttribute('aria-label',`Matrix ${name} row ${i+1} column ${j+1}`);
      inp.oninput=()=>{M[i][j]=inp.value;inp.classList.remove('bad');sparkEl(inp,'#fff')};
      inp.onkeydown=e=>{
        if(e.key==='Enter'){compute();return}
        const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
        if(d){const n=p.querySelector(`[data-r="${i+d[0]}"][data-c="${j+d[1]}"]`);if(n){e.preventDefault();n.focus();n.select()}}};
      gr.appendChild(inp)});
    g.appendChild(gr)})}
function spark(id){const el=$(id);if(el){const r=el.getBoundingClientRect();spawnSparkles(r.left+r.width/2,r.top+40,'#F2C94C')}}

function renderPanels(){
  const o=OPS.find(x=>x.key===op);
  panel('pA','A',A,m=>A=m);
  if(o.two)panel('pB','B',B,m=>B=m);
  $('pB').classList.toggle('hide',!o.two);
  $('pK').classList.toggle('hide',op!=='scalar');
  hoverDust(document)}

function renderChips(){
  const c=$('chips');c.innerHTML='';
  OPS.forEach(o=>{const b=document.createElement('button');b.className='chip';b.textContent=o.label;b.setAttribute('aria-pressed',o.key===op);
    b.onclick=()=>{op=o.key;$('out').innerHTML='';renderChips();renderPanels();sparkEl(b)};c.appendChild(b)});
  const o=OPS.find(x=>x.key===op);$('opinfo').innerHTML=`<b style="color:var(--gold)">${o.title}</b> — ${o.rule}`}

function renderLesson(){
  const L=LESSONS[lesson];
  $('lt').textContent=`${lesson+1}/${LESSONS.length} ${L.t}`;
  $('lp').innerHTML=L.p.map(t=>`<p>${t}</p>`).join('');
  $('lr').textContent=L.rule;$('lex').textContent=L.ex.join('\n');$('lw').textContent='⚠ '+L.warn;
  $('ltry').classList.toggle('hide',!L.op)}

function fill(){
  const e=EXAMPLES[op];A=toStr(e.A);B=e.B?toStr(e.B):blank(2,2);$('k').value=e.k||'';
  $('out').innerHTML='';renderPanels()}

function compute(){
  document.querySelectorAll('.bad').forEach(x=>x.classList.remove('bad'));
  const o=OPS.find(x=>x.key===op),out=$('out');
  const showErr=(msg,cell)=>{out.innerHTML='';const d=document.createElement('div');d.className='err';d.setAttribute('role','alert');d.textContent=msg;out.appendChild(d);
    if(cell){cell.classList.add('bad');cell.focus()}
    const[x,y]=at(d);spawnSparkles(x,y,'#C0392B',10,80);d.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'})};
  const ra=readM(A,'A');
  if(ra.error)return showErr(ra.error,document.querySelector(`#pA [data-r="${ra.at[0]}"][data-c="${ra.at[1]}"]`));
  let rb;
  if(o.two){rb=readM(B,'B');if(rb.error)return showErr(rb.error,document.querySelector(`#pB [data-r="${rb.at[0]}"][data-c="${rb.at[1]}"]`))}
  let res;
  if(op==='scalar'){const t=$('k').value.trim();
    if(t===''||isNaN(+t)){$('k').classList.add('bad');return showErr('Scalar k is empty or not a number. Type a number such as 3, −2 or 0.5.',$('k'))}
    res=scale(+t,ra.M)}
  else if(op==='mul')res=multiply(ra.M,rb.M);
  else res=combine(ra.M,rb.M,op==='add'?'+':'-');
  if(res.error)return showErr(res.error);
  out.innerHTML=`<section class="panel" id="res"><h2>◆ Result</h2><div class="grid"></div><div class="steps" tabindex="0" aria-label="Step by step"></div></section>`;
  const g=out.querySelector('.grid');
  res.result.forEach(r=>{const gr=document.createElement('div');gr.className='gr';
    r.forEach((v,j)=>{const c=document.createElement('div');c.className='cell out';c.textContent=fmt(v);c.style.animationDelay=(j*.15)+'s';gr.appendChild(c)});g.appendChild(gr)});
  out.querySelector('.steps').innerHTML=res.intro.map(t=>`<div class="in">${t}</div>`).join('')+res.steps.map(t=>`<div>${t}</div>`).join('');
  const R=$('res');R.classList.add('reveal');
  R.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'start'});
  setTimeout(()=>ring(R),250)}

$('compute').onclick=e=>{compute();sparkEl(e.currentTarget,'#5BA52E')};
$('clear').onclick=e=>{A=blank(A.length,A[0].length);B=blank(B.length,B[0].length);$('k').value='';$('out').innerHTML='';renderPanels();sparkEl(e.currentTarget)};
$('example').onclick=e=>{fill();sparkEl(e.currentTarget,'#F2C94C')};
$('k').oninput=e=>{e.target.classList.remove('bad');sparkEl(e.target,'#fff')};
$('k').onkeydown=e=>{if(e.key==='Enter')compute()};
$('ltoggle').onclick=e=>{const h=$('lbody').classList.toggle('hide');e.currentTarget.setAttribute('aria-expanded',!h);sparkEl(e.currentTarget)};
$('lprev').onclick=e=>{lesson=(lesson+LESSONS.length-1)%LESSONS.length;renderLesson();sparkEl(e.currentTarget)};
$('lnext').onclick=e=>{lesson=(lesson+1)%LESSONS.length;renderLesson();sparkEl(e.currentTarget)};
$('ltry').onclick=e=>{op=LESSONS[lesson].op;renderChips();fill();sparkEl(e.currentTarget,'#F2C94C');$('pA').scrollIntoView({behavior:'smooth'})};
$('theme').onclick=e=>{const r=document.documentElement,day=r.dataset.theme!=='day';r.dataset.theme=day?'day':'night';e.currentTarget.textContent=day?'☾':'☀';sparkEl(e.currentTarget,'#F2C94C')};

if(!matchMedia('(max-width:600px)').matches){$('lbody').classList.remove('hide');$('ltoggle').setAttribute('aria-expanded','true')}
renderLesson();renderChips();renderPanels();ambient();hoverDust(document);
