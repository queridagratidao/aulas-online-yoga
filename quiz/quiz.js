{
// pasta dos PDFs, relativa a este arquivo (vale para quiz/ e quiz/ay3/ etc.)
const PASTA=new URL('../planner/',document.currentScript.src);
const DUR={3:'3 meses',6:'6 meses',12:'1 ano'};
const PLANO=window.PLANO||+new URLSearchParams(location.search).get('plano')||0;
const DIAS=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
const M={
  comece:'Comece Aqui',
  teoria:'Aulas Teóricas',
  pr:'Pranayama (técnicas respiratórias)',
  as:'Asanas (posturas)',
  yn:'Yoga Nidra (meditação e relaxamento)',
  cc:'Aulas completas curtas (até 10 min)',
  cl:'Aulas completas longas (acima de 10 min)',
  bonus:'Bônus'
};
const TEMPOS=[
  {v:0,t:'Não vou praticar'},
  {v:15,t:'Até 15 minutos'},
  {v:30,t:'Até 30 minutos'},
  {v:45,t:'Até 45 minutos'},
  {v:60,t:'Até 1 hora'},
  {v:90,t:'Mais de 1 hora'}
];
// tempo livre -> tempo de prática (sempre com folga de pelo menos 15 min, exceto até 15)
const PRATICA={0:0,15:5,30:15,45:25,60:30,90:50};

const S={step:0,dur:DUR[PLANO]?PLANO:0,nome:'',exp:'',obj:[],med:'',periodo:'',rotina:'',ntipos:2,tipos:[],semanas:{}};
// tipos: [{dias:[0..6 tempos]}], semanas: {1:'A',2:'B',...}

function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function letra(i){return 'ABC'[i]}

function steps(){
  const st=['intro',...(DUR[PLANO]?[]:['dur']),'nome','exp','obj','med','periodo','rotina'];
  if(S.rotina==='varia'){st.push('ntipos');for(let i=0;i<S.ntipos;i++)st.push('dias'+i);st.push('mes')}
  else st.push('dias0');
  st.push('plano');
  return st;
}
function go(d){const st=steps();S.step=Math.max(0,Math.min(st.length-1,S.step+d));render();window.scrollTo(0,0)}

function opt(key,val,label,sub,multi){
  const on=multi?S[key].includes(val):S[key]===val;
  return `<button type="button" class="opt${on?' on':''}" data-k="${key}" data-v="${val}" data-m="${multi?1:0}"><span class="chk" style="${on?'background:var(--caramelo)':''}"></span><span><b>${label}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;
}
function navHtml(ok,label){return `<div class="nav"><button type="button" class="btn sec" id="back">Voltar</button><button type="button" class="btn pri" id="next" ${ok?'':'disabled'}>${label||'Continuar'}</button></div>`}

function render(){
  const st=steps(),k=st[S.step],app=$('app');
  const total=st.length-2;
  $('prog').style.width=(k==='intro'?0:k==='plano'?100:Math.round(S.step/(st.length-1)*100))+'%';
  $('cnt').textContent=(k==='intro'||k==='plano')?'':`${S.step} de ${total}`;
  let h='';
  if(k==='intro'){
    h=`<div class="hero"><h1>Monte o seu plano de yoga para a sua rotina</h1><p>Responda algumas perguntas rápidas e receba, no final, o seu planner${S.dur?' de '+DUR[S.dur]:''} já preenchido com a sua semana de aulas do Acessível Yoga, pronto para baixar em PDF.</p><button type="button" class="btn" id="next">Começar</button></div>
    <ul class="steps"><li>Leva menos de 2 minutos.</li><li>O plano respeita o tempo que você realmente tem, com uma folga para o resto do seu dia.</li><li>Se a sua rotina mudar, é só voltar aqui e refazer.</li></ul>`;
  }else if(k==='dur'){
    h=`<div class="card"><h2>Qual é o seu plano do Acessível Yoga?</h2><p class="sub">O seu planner tem a mesma duração do seu acesso.</p><div class="opts">
    ${opt('dur',3,'Trimestral','3 meses')}
    ${opt('dur',6,'Semestral','6 meses')}
    ${opt('dur',12,'Anual','1 ano')}
    </div>${navHtml(!!S.dur)}</div>`;
  }else if(k==='nome'){
    h=`<div class="card"><h2>Como você quer ser chamada?</h2><p class="sub">Vamos colocar o seu nome no seu planner. Se preferir, pode deixar em branco.</p><input type="text" id="nome" placeholder="Seu nome" value="${esc(S.nome)}" autocomplete="given-name">${navHtml(true)}</div>`;
  }else if(k==='exp'){
    h=`<div class="card"><h2>Qual é a sua experiência com yoga?</h2><p class="sub">Assim o plano começa do jeito certo para você.</p><div class="opts">
    ${opt('exp','nunca','Nunca pratiquei','Vou começar agora')}
    ${opt('exp','pouco','Já pratiquei um pouco','Fiz algumas aulas ou pratiquei há um tempo')}
    ${opt('exp','frequente','Pratico com frequência','Já tenho o hábito')}
    </div>${navHtml(!!S.exp)}</div>`;
  }else if(k==='obj'){
    h=`<div class="card"><h2>O que você mais quer melhorar?</h2><p class="sub">Marque quantas quiser. O plano vai cuidando um pouquinho de cada uma ao longo das semanas.</p><div class="opts">
    ${opt('obj','ansiedade','Reduzir a ansiedade e o estresse','',1)}
    ${opt('obj','sono','Dormir melhor','',1)}
    ${opt('obj','corpo','Ganhar flexibilidade e força','',1)}
    ${opt('obj','dores','Aliviar dores e tensões no corpo','',1)}
    ${opt('obj','foco','Ter mais foco e autoconhecimento','',1)}
    ${opt('obj','relacoes','Melhorar a relação comigo e com os outros','',1)}
    </div>${navHtml(S.obj.length>0)}</div>`;
  }else if(k==='med'){
    h=`<div class="card"><h2>Como é meditar para você hoje?</h2><p class="sub">Assim sugerimos meditações do tamanho certo para você.</p><div class="opts">
    ${opt('med','dificil','Tenho dificuldade','Minha mente não para, fico ansiosa ou inquieta')}
    ${opt('med','medio','Consigo, com algum esforço','')}
    ${opt('med','facil','Tenho facilidade','Consigo ficar em silêncio e relaxar')}
    </div>${navHtml(!!S.med)}</div>`;
  }else if(k==='periodo'){
    h=`<div class="card"><h2>Em que período você costuma ter tempo para praticar?</h2><p class="sub">Isso ajuda a sugerir o tema da meditação: de manhã, para começar bem o dia; à noite, para relaxar.</p><div class="opts">
    ${opt('periodo','manha','De manhã')}
    ${opt('periodo','tarde','À tarde')}
    ${opt('periodo','noite','À noite')}
    ${opt('periodo','varia','Varia bastante')}
    </div>${navHtml(!!S.periodo)}</div>`;
  }else if(k==='rotina'){
    h=`<div class="card"><h2>A sua rotina é igual todas as semanas?</h2><p class="sub">Pense nos seus horários de trabalho, estudos, filhos e compromissos.</p><div class="opts">
    ${opt('rotina','fixa','Sim, é praticamente fixa','Toda semana é parecida')}
    ${opt('rotina','varia','Não, muda de uma semana para outra','Por exemplo: duas semanas do mês são de um jeito e as outras de outro')}
    </div>${navHtml(!!S.rotina)}</div>`;
  }else if(k==='ntipos'){
    h=`<div class="card"><h2>Quantos tipos de semana diferentes você tem no mês?</h2><p class="sub">Vamos montar um plano para cada tipo.</p><div class="opts">
    ${opt('ntipos',2,'2 tipos de semana','Ex.: semanas de plantão e semanas normais')}
    ${opt('ntipos',3,'3 tipos de semana','')}
    </div>${navHtml(true)}</div>`;
  }else if(k.startsWith('dias')){
    const i=+k.slice(4);
    if(!S.tipos[i])S.tipos[i]={dias:[30,30,30,30,30,0,0]};
    const titulo=S.rotina==='varia'?`Semana ${letra(i)}: quanto tempo livre você tem em cada dia?`:'Quanto tempo livre você tem em cada dia da semana?';
    h=`<div class="card"><h2>${titulo}</h2><p class="sub">Coloque o tempo total que sobra no dia para você. Nós já deixamos uma folga de pelo menos 15 minutos para você se organizar, ir trabalhar ou cuidar dos filhos.</p><div class="days">
    ${DIAS.map((d,j)=>`<div class="day"><label for="d${i}_${j}">${d}</label><select id="d${i}_${j}" data-t="${i}" data-d="${j}">${TEMPOS.map(o=>`<option value="${o.v}" ${S.tipos[i].dias[j]===o.v?'selected':''}>${o.t}</option>`).join('')}</select></div>`).join('')}
    </div><div class="tip">Exemplo: se você tem até 30 minutos livres, vamos sugerir práticas de até 15 minutos.</div>${navHtml(true)}</div>`;
  }else if(k==='mes'){
    for(let w=1;w<=4;w++)if(!S.semanas[w]||'ABC'.indexOf(S.semanas[w])>=S.ntipos)S.semanas[w]=w%2?'A':'B';
    h=`<div class="card"><h2>Em quais semanas do mês acontece cada tipo?</h2><p class="sub">Toque para escolher a semana correspondente.</p>
    ${[1,2,3,4].map(w=>`<div style="margin-bottom:14px"><b>${w}ª semana</b><div class="weeks" style="margin-top:6px">${Array.from({length:S.ntipos},(_,i)=>`<button type="button" class="wk${S.semanas[w]===letra(i)?' on':''}" data-w="${w}" data-l="${letra(i)}">Semana ${letra(i)}</button>`).join('')}</div></div>`).join('')}
    ${navHtml(true,'Ver meu plano')}</div>`;
  }else if(k==='plano'){
    h=plano();
  }
  app.innerHTML=h;
  bind();
}

function bind(){
  const n=$('next'),b=$('back');
  if(n)n.onclick=()=>{const ni=$('nome');if(ni)S.nome=ni.value.trim();go(1)};
  if(b)b.onclick=()=>go(-1);
  document.querySelectorAll('.opt').forEach(el=>el.onclick=()=>{
    const k=el.dataset.k;let v=el.dataset.v;if(k==='ntipos'||k==='dur')v=+v;
    if(el.dataset.m==='1'){const a=S[k];const i=a.indexOf(v);if(i>=0)a.splice(i,1);else a.push(v)}
    else S[k]=v;
    render();
  });
  document.querySelectorAll('select[data-t]').forEach(el=>el.onchange=()=>{S.tipos[+el.dataset.t].dias[+el.dataset.d]=+el.value});
  document.querySelectorAll('.wk').forEach(el=>el.onclick=()=>{S.semanas[+el.dataset.w]=el.dataset.l;render()});
  const p=$('pdf');if(p)p.onclick=baixarPdf;
  const r=$('refazer');if(r)r.onclick=()=>{S.step=1;render();window.scrollTo(0,0)};
  const im=$('imprimir');if(im)im.onclick=()=>{try{window.print()}catch(e){}};
}

// ---------- motor do plano ----------
const OBJ={
  ansiedade:{tipo:'mente',curto:'Menos ansiedade',sentir:'Quero sentir mais calma e menos ansiedade.',aprender:'Quero aprender a acalmar a mente com a respiração.'},
  sono:{tipo:'mente',curto:'Dormir melhor',sentir:'Quero ter um sono tranquilo, que descansa de verdade.',aprender:'Quero criar o meu momento de relaxar antes de dormir.'},
  corpo:{tipo:'corpo',curto:'Flexibilidade e força',sentir:'Quero sentir o meu corpo mais flexível e forte.',aprender:'Quero evoluir nas posturas, no meu ritmo.'},
  dores:{tipo:'corpo',curto:'Aliviar dores',sentir:'Quero sentir alívio das dores e das tensões.',aprender:'Quero aprender posturas que soltam o meu corpo.'},
  foco:{tipo:'mente',curto:'Mais foco',sentir:'Quero ter mais foco e me conhecer melhor.',aprender:'Quero meditar com constância e presença.'},
  relacoes:{tipo:'mente',curto:'Boas relações',sentir:'Quero ter mais paciência comigo e com os outros.',aprender:'Quero me posicionar e ouvir com mais calma.'}
};
// objetivos em destaque na semana: dois por vez, passando por todos
function focos(semana){
  const o=Object.keys(OBJ).filter(k=>S.obj.includes(k));
  if(o.length<=2)return o;
  return [o[(semana*2)%o.length],o[(semana*2+1)%o.length]];
}
// ordem das combinações nos dias sem aula completa (P respiração, A postura, N meditação)
const CICLO={
  mente:['PN','AN','PN','PA','AN','PN'],
  corpo:['AN','PA','AN','PN','AN','PA'],
  misto:['PN','AN','PA','AN','PN','AN']
};
function enfase(semana){
  const t=[...new Set(focos(semana).map(k=>OBJ[k].tipo))];
  return t.length===1?t[0]:'misto';
}
function mistura(min,combo,tipo){
  const dif=S.med==='dificil';
  const med=v=>dif?5:v;
  if(min<=5){
    const m=combo.includes('N')?'yn':combo.includes('P')?'pr':'as';
    return [{m,min:5}];
  }
  if(min>=30){ // tem tempo: as três
    const pr=min>=45?10:5,yn=med(tipo==='mente'?Math.round(min*.4/5)*5:10);
    return [{m:'pr',min:pr},{m:'as',min:min-pr-yn},{m:'yn',min:yn}];
  }
  const yn=med(min>=25?10:tipo==='corpo'?5:10);
  if(combo==='PN'){const pr=Math.min(10,min-yn);return [{m:'pr',min:pr},{m:'yn',min:dif?yn:min-pr}];}
  if(combo==='AN')return [{m:'as',min:min-yn},{m:'yn',min:yn}];
  return [{m:'pr',min:5},{m:'as',min:min-5}];
}
// dia da aula completa: o de mais tempo livre
function diaCompleta(t){
  const mins=t.dias.map(v=>PRATICA[v]),max=Math.max(...mins);
  return max>=10?mins.indexOf(max):-1;
}
// os 7 dias de uma semana (semana = 0, 1, 2... contando desde o começo)
function semanaPlano(t,semana){
  const dc=diaCompleta(t),tipo=enfase(semana),ciclo=CICLO[tipo];
  let n=semana;
  return t.dias.map((v,i)=>{
    const min=PRATICA[v];
    if(!min)return null;
    if(i===dc){
      if(min>=20&&semana%2===0)return [{m:'cl',min:Math.min(min,45)}];
      return [{m:'cc',min:10}];
    }
    return mistura(min,ciclo[n++%ciclo.length],tipo);
  });
}
function tipoDaSemana(w){ // w = 0 a 3
  return S.rotina==='varia'?'ABC'.indexOf(S.semanas[w+1]):0;
}
function tema(){
  const o=S.obj,t=[];
  if(o.includes('ansiedade'))t.push('ansiedade');
  if(o.includes('sono'))t.push('relaxar');
  if(o.includes('foco'))t.push('foco');
  if(o.includes('relacoes'))t.push('paciência, impermanência e desafios');
  if(!t.length)t.push(S.periodo==='manha'?'começar bem o dia':'relaxar');
  return t.join(', ');
}
const NOME_DIA={pr:'Pranayama',as:'Asanas',yn:'Meditação',cc:'Completa curta',cl:'Completa longa'};
// "aula de 5 min"; acima de 10 minutos pode ser mais de uma aula
function atividade(x){
  const nome=NOME_DIA[x.m];
  if(x.m==='cc'||x.m==='cl')return `Aula ${nome.toLowerCase()} de ${x.min} min`;
  return x.min>10?`${nome}: ${x.min} min de aulas`:`${nome}: aula de ${x.min} min`;
}
// no PDF, uma atividade por linha (com três, as duas primeiras dividem a linha)
function textoDia(p){
  if(!p)return 'Descanso';
  const a=p.map(atividade);
  if(a.length===3)return `${a[0]}  +  ${a[1]}\n+ ${a[2]}`;
  return a.join('\n+ ');
}
function semanaHtml(w){
  const i=tipoDaSemana(w),t=S.tipos[i];
  const dias=semanaPlano(t,w);
  const total=dias.reduce((a,p)=>a+(p?p.reduce((b,x)=>b+x.min,0):0),0);
  const rows=DIAS.map((d,j)=>{
    const p=dias[j];
    const itens=p?p.map(x=>`<span class="tag ${x.m}">${atividade(x)}</span>`).join(''):'<span class="off">Descanso</span>';
    return `<div class="dayp"><div class="dn">${d}</div><div class="tags">${itens}</div></div>`;
  }).join('');
  const letraSemana=S.rotina==='varia'?` · rotina ${letra(i)}`:'';
  return `<div class="wkblock c${w}"><h3>${w+1}ª semana${letraSemana}</h3><div class="meta">Em destaque: ${focos(w).map(k=>OBJ[k].curto.toLowerCase()).join(' e ')} · cerca de ${total} minutos</div>${rows}</div>`;
}
function plano(){
  const nome=S.nome?`, ${esc(S.nome)}`:'';
  const inicio=S.exp==='nunca'||S.exp==='pouco'?`<li>Antes da primeira prática, assista ao módulo <b>${M.comece}</b> e a pelo menos uma aula do módulo <b>${M.teoria}</b>.</li>`:'';
  return `<div id="plano">
  <div class="hero ph"><h1>Aqui está o seu plano${nome}! 🤍</h1><p>O seu Planner IA de ${DUR[S.dur]} já está preenchido. Baixe o PDF para ver todas as semanas.</p>
  <div class="actions noprint"><button type="button" class="btn" id="pdf">Baixar meu Planner IA em PDF</button></div></div>
  <div class="how"><h3>Como usar o seu plano</h3><ul>
  ${inicio}
  <li><b>Pranayama:</b> escolha uma aula e faça a mesma o mês todo. A ordem do módulo vai da mais fácil à mais complexa.</li>
  <li><b>Meditação (Yoga Nidra):</b> varie por semana ou por dia. Temas para você: ${esc(tema())}.</li>
  <li><b>Asanas:</b> siga a ordem do módulo, no seu ritmo.</li>
  <li><b>Aulas completas:</b> uma por semana, curta ou longa. Nesse dia, ela é a sua prática.</li>
  <li><b>Anote no planner</b> o módulo e o número da aula. Ex.: Asanas, aula 5.</li>
  <li><b>Ouça o seu corpo</b> e troque os dias se precisar. Perdeu um dia? Está tudo certo, faça no outro.</li>
  </ul></div>
  <h2 class="previa">Uma prévia do seu 1º mês</h2>
  ${[0,1,2,3].map(semanaHtml).join('')}
  <div class="actions noprint"><button type="button" class="btn pri" id="pdf2">Baixar meu Planner IA em PDF</button><a class="btn sec lnk" href="${limpo()}" download>Baixar o planner para preencher à mão ou no computador</a><button type="button" class="btn sec" id="refazer">Refazer as respostas</button></div>
  </div>`;
}
function limpo(){return new URL(`Planner-Acessivel-Yoga-${S.dur}-meses.pdf`,PASTA).href}
// valores de cada campo do PDF
function campos(){
  const texto={},marcar=[];
  const marca=(prefixo,lista,v)=>{const i=lista.indexOf(v);if(i>=0)marcar.push(prefixo+i)};
  S.obj.forEach(o=>marca('obj',Object.keys(OBJ),o));
  marca('exp',['nunca','pouco','frequente'],S.exp);
  marca('per',['manha','tarde','noite','varia'],S.periodo);
  marca('med',['dificil','medio','facil'],S.med);
  const tipos=S.rotina==='varia'?S.tipos.slice(0,S.ntipos):[S.tipos[0]];
  const curto={0:'não vou',15:'15 min',30:'30 min',45:'45 min',60:'1 h',90:'mais de 1 h'};
  tipos.forEach((t,j)=>t.dias.forEach((v,i)=>texto[`t${j}_${i}`]=curto[v]));
  // intenção do período
  const escolhidos=Object.keys(OBJ).filter(k=>S.obj.includes(k));
  escolhidos.forEach((k,l)=>{texto[`int0_${l}`]=OBJ[k].sentir;texto[`int1_${l}`]=OBJ[k].aprender});
  const n=tipos[0].dias.filter(v=>v).length;
  const quando={manha:' de manhã',tarde:' à tarde',noite:' à noite',varia:''}[S.periodo];
  [`Vou praticar ${n} ${n===1?'dia':'dias'} por semana${quando}.`,'Com uma aula completa por semana e práticas curtas nos outros dias.','Se eu perder um dia, faço no outro, sem culpa.'].forEach((s,l)=>texto[`int2_${l}`]=s);
  // meses e semanas
  for(let m=1;m<=S.dur;m++){
    const doMes=new Set();
    for(let w=0;w<4;w++){
      const semana=(m-1)*4+w,f=focos(semana);
      f.forEach(k=>doMes.add(k));
      texto[`m${m}s${w}int`]=f.map(k=>OBJ[k].curto).join(' + ');
      semanaPlano(tipos[tipoDaSemana(w)],semana).forEach((p,i)=>texto[`m${m}s${w}d${i}`]=textoDia(p));
    }
    texto[`m${m}int`]='Cuidar de: '+[...doMes].map(k=>OBJ[k].curto.toLowerCase()).join(', ')+'.';
  }
  return {texto,marcar};
}
async function gerarPdf(){
  const {PDFDocument}=window.PDFLib;
  const nomeArq=`Planner-IA-Acessivel-Yoga-${S.dur}-meses.pdf`;
  const r=await fetch(new URL(nomeArq+'?v=4',PASTA));
  if(!r.ok)throw new Error(nomeArq+' '+r.status);
  const doc=await PDFDocument.load(await r.arrayBuffer());
  const form=doc.getForm();
  const {texto,marcar}=campos();
  texto.nome=S.nome.replace(/[^\x20-\x7E\u00A0-\u00FF]/g,'').trim().slice(0,40);
  for(const [k,v] of Object.entries(texto)){
    const f=form.getTextField(k);
    if(v.includes('\n'))f.enableMultiline();
    f.setFontSize(k==='nome'?12:v.includes('\n')?(v.split('\n')[0].length>55?5.8:6.6):7.5);
    f.setText(v);
  }
  marcar.forEach(k=>form.getCheckBox(k).check());
  return doc.save();
}
async function baixarPdf(ev){
  const botoes=[$('pdf'),$('pdf2')].filter(Boolean);
  botoes.forEach(b=>{b.disabled=true;b.textContent='Preparando o seu planner...'});
  try{
    const url=URL.createObjectURL(new Blob([await gerarPdf()],{type:'application/pdf'}));
    const a=document.createElement('a');a.href=url;a.download='meu-planner-ia-acessivel-yoga.pdf';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }catch(e){
    console.error(e);
    alert('Não foi possível montar o PDF agora. Confira a sua internet e tente de novo.');
  }
  botoes.forEach(b=>{b.disabled=false;b.textContent='Baixar meu Planner IA em PDF'});
}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='pdf2')baixarPdf()});
render();
}
