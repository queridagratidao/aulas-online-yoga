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
    h=`<div class="card"><h2>O que você mais quer melhorar?</h2><p class="sub">Escolha até 2.</p><div class="opts">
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
    if(el.dataset.m==='1'){const a=S[k];const i=a.indexOf(v);if(i>=0)a.splice(i,1);else{if(a.length>=2)a.shift();a.push(v)}}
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
function foco(){ // módulo extra de acordo com o objetivo
  const o=S.obj;
  if(o.includes('sono')||o.includes('relacoes'))return 'yn';
  if(o.includes('ansiedade'))return 'pr';
  if(o.includes('corpo')||o.includes('dores'))return 'as';
  return 'pr';
}
function ordenar(itens){ // manhã começa com respiração/postura; noite termina com yoga nidra
  const pesoNoite={pr:1,as:2,cc:2,cl:2,yn:3};
  const pesoManha={pr:1,as:2,cc:2,cl:2,yn:3};
  const p=S.periodo==='manha'?pesoManha:pesoNoite;
  return itens.slice().sort((a,b)=>(p[a.m]||2)-(p[b.m]||2));
}
function perfil(){ // dores/corpo: só postura; ansiedade/sono: respiração + meditação; senão: as três
  const o=S.obj;
  if(o.includes('relacoes')&&(o.includes('corpo')||o.includes('dores')))return 'misto';
  if(o.includes('dores')||(o.includes('corpo')&&!o.includes('ansiedade')&&!o.includes('sono')&&!o.includes('relacoes')))return 'corpo';
  if(o.includes('ansiedade')||o.includes('sono')||o.includes('relacoes'))return 'mente';
  return 'misto';
}
function separadas(min){
  const pf=perfil();
  if(pf==='corpo'){
    const n=min<=15?'duas ou três aulas curtas de postura':min<=25?'três ou quatro aulas curtas de postura':'aulas de postura em sequência, seguindo a ordem do módulo';
    return [{m:'as',min,txt:n}];
  }
  if(pf==='mente'){
    const yn=Math.round(min*0.6/5)*5||5, pr=min-yn;
    return [{m:'pr',min:pr,txt:pr>5?'uma ou duas aulas de respiração':'1 aula de respiração'},{m:'yn',min:yn,txt:yn>5?'uma ou duas aulas de meditação e relaxamento':'1 aula de meditação e relaxamento'}];
  }
  if(min<=15)return [{m:'pr',min:5},{m:'as',min:5},{m:'yn',min:5}];
  if(min<=25)return [{m:'pr',min:5},{m:'as',min:10,txt:'duas aulas curtas de postura'},{m:'yn',min:min-15}];
  if(min<=30)return [{m:'pr',min:5},{m:'as',min:15,txt:'duas ou três aulas de postura'},{m:'yn',min:10,txt:'uma ou duas aulas de meditação e relaxamento'}];
  return [{m:'pr',min:10,txt:'uma ou duas aulas de respiração'},{m:'as',min:20,txt:'aulas de postura em sequência'},{m:'yn',min:15,txt:'uma ou duas aulas de meditação e relaxamento'}];
}
function diaPlano(min,completa,semana){
  if(!min)return null;
  if(completa){ // uma aula completa por semana, alternando longa e curta
    if(min>=20&&semana%2)return [{m:'cl',min:Math.min(min,45),txt:'uma aula completa longa (a da semana)'}];
    return [{m:'cc',min:10,txt:'uma aula completa curta (a da semana)'}];
  }
  let it;
  if(min<=5){
    const m=perfil()==='corpo'?'as':(S.periodo==='noite'||foco()==='yn')?'yn':'pr';
    it=[{m,min:5}];
  }else it=separadas(min);
  if(S.med==='dificil')it=it.map(x=>x.m==='yn'&&x.min>5?{m:'yn',min:5,txt:'1 meditação curta'}:x);
  return ordenar(it);
}
// dia da aula completa: o de mais tempo livre
function diaCompleta(t){
  const mins=t.dias.map(v=>PRATICA[v]),max=Math.max(...mins);
  return max>=10?mins.indexOf(max):-1;
}
function tema(){
  const o=S.obj;
  if(o.includes('relacoes'))return 'paciência, impermanência ou como lidar com desafios';
  if(o.includes('ansiedade'))return 'ansiedade';
  if(o.includes('sono'))return 'relaxar';
  if(o.includes('foco'))return 'foco';
  if(S.periodo==='manha')return 'começar bem o dia';
  return 'relaxar';
}
function dica(m){
  const ini=S.exp!=='frequente';
  if(m==='pr'||m==='as')if(m==='pr')return 'escolha uma aula e repita o mês todo, para aprender bem a técnica';
    return ini?'siga a ordem do módulo: as primeiras aulas são as mais fáceis':'siga a ordem do módulo e avance para as posturas mais complexas';
  if(m==='yn')return S.med==='dificil'?'escolha uma meditação curta, de até 5 minutos':`escolha pela temática, por exemplo: ${tema()}`;
  return 'numa semana a longa, na outra a curta';
}
function linha(x){
  const qtd=x.txt||({pr:'1 aula de respiração',as:'1 aula de postura',yn:'1 aula de meditação e relaxamento',cc:'1 aula completa curta',cl:'1 aula completa longa'})[x.m];
  return `<li><span class="chk"></span><b>${esc(M[x.m])}</b>: ${esc(qtd)} (${x.min} min)<br><small style="color:var(--muted)">${esc(dica(x.m))}${x.nota?'. '+esc(x.nota):''}</small></li>`;
}
function semanaHtml(t,i,titulo){
  let tot=0,dias=0;const dc=diaCompleta(t);
  const rows=DIAS.map((d,j)=>{
    const livre=t.dias[j],min=PRATICA[livre],p=diaPlano(min,j===dc,1);
    if(!p)return `<div class="dayp"><div class="dn">${d}<span>descanso</span></div><div class="off">Dia livre. Se sentir vontade, faça 1 aula de 5 minutos de ${esc(M.yn)}.</div></div>`;
    const soma=p.reduce((a,x)=>a+x.min,0);tot+=soma;dias++;
    return `<div class="dayp"><div class="dn">${d}<span>até ${soma} min de prática</span></div><ul>${p.map(linha).join('')}</ul></div>`;
  }).join('');
  return `<div class="wkblock"><h3>${titulo}</h3><div class="meta">${dias} dias de prática · cerca de ${tot} minutos na semana</div>${rows}</div>`;
}
function plano(){
  const nome=S.nome?`, ${esc(S.nome)}`:'';
  let blocos='';
  if(S.rotina==='varia'){
    const mapa=[1,2,3,4].map(w=>`${w}ª semana: <b>Semana ${S.semanas[w]}</b>`).join(' · ');
    blocos=`<div class="month"><b>O seu mês:</b><br>${mapa}</div>`+S.tipos.slice(0,S.ntipos).map((t,i)=>semanaHtml(t,i,`Semana ${letra(i)}`)).join('');
  }else blocos=semanaHtml(S.tipos[0],0,'A sua semana de prática');
  const inicio=S.exp==='nunca'||S.exp==='pouco'?`<li>Antes da primeira prática, assista ao módulo <b>${M.comece}</b> e a pelo menos uma aula do módulo <b>${M.teoria}</b>.</li>`:'';
  const relacoes=S.obj.includes('relacoes')?'<li><b>Relacionamentos e desafios:</b> escolha meditações sobre paciência, impermanência e como lidar com desafios.</li>':'';
  return `<div id="plano">
  <div class="hero ph"><h1>Aqui está o seu plano${nome}! 🤍</h1><p>Este é o planejamento${S.rotina==='varia'?' do seu mês':' da sua semana'}. O seu planner de ${DUR[S.dur]} já sai preenchido com ele, e ainda deixa uma folga para o resto do seu dia.</p>
  <div class="actions noprint"><button type="button" class="btn" id="pdf">Baixar meu planner em PDF</button></div></div>
  <div class="how"><h3>Como usar o seu plano</h3><ul>
  ${inicio}
  <li><b>Pranayama:</b> escolha uma aula e faça a mesma o mês todo.</li>
  <li><b>Asanas:</b> as aulas estão em ordem de dificuldade. Avance no seu ritmo, variando por semana ou por dia.</li>
  <li><b>Yoga Nidra:</b> varie a meditação por semana ou por dia, pela temática e pelo tempo. ${S.med==='dificil'?'Como meditar ainda é um desafio para você, comece pelas meditações de até 5 minutos.':''}</li>
  ${relacoes}
  <li><b>Aulas completas:</b> uma por semana, curta ou longa, alternando. Nesse dia, ela é a sua prática.</li>
  <li><b>Anote no planner</b> o módulo e o número da aula. Ex.: Asanas, aula 5.</li>
  <li><b>Ouça o seu corpo:</b> com dor ou tensão, prefira posturas. Com ansiedade, priorize respiração e meditação.</li>
  <li>Perdeu um dia? Está tudo certo, faça no outro.</li>
  </ul></div>
  ${blocos}
  <div class="actions noprint"><button type="button" class="btn pri" id="pdf2">Baixar meu planner em PDF</button><a class="btn sec lnk" href="${limpo()}" download>Baixar o planner para preencher à mão ou no computador</a><button type="button" class="btn sec" id="refazer">Refazer as respostas</button></div>
  </div>`;
}
function limpo(){return new URL(`Planner-Acessivel-Yoga-${S.dur}-meses.pdf`,PASTA).href}
const CURTO={pr:'Pranayama',as:'Asanas',yn:'Nidra',cc:'Completa curta',cl:'Completa longa'};
function textoDia(p){
  if(!p)return 'Descanso';
  return p.map(x=>`${CURTO[x.m]} ${x.min}`).join(' + ')+' min';
}
// valores de cada campo do PDF
function campos(){
  const texto={},marcar=[];
  const marca=(prefixo,lista,v)=>{const i=lista.indexOf(v);if(i>=0)marcar.push(prefixo+i)};
  S.obj.forEach(o=>marca('obj',['ansiedade','sono','corpo','dores','foco','relacoes'],o));
  marca('exp',['nunca','pouco','frequente'],S.exp);
  marca('per',['manha','tarde','noite','varia'],S.periodo);
  marca('med',['dificil','medio','facil'],S.med);
  const tipos=S.rotina==='varia'?S.tipos.slice(0,S.ntipos):[S.tipos[0]];
  const curto={0:'não vou',15:'15 min',30:'30 min',45:'45 min',60:'1 h',90:'mais de 1 h'};
  tipos.forEach((t,j)=>t.dias.forEach((v,i)=>texto[`t${j}_${i}`]=curto[v]));
  for(let w=1;w<=4;w++){
    const t=tipos[S.rotina==='varia'?'ABC'.indexOf(S.semanas[w]):0],dc=diaCompleta(t);
    t.dias.forEach((v,i)=>{
      const s=textoDia(diaPlano(PRATICA[v],i===dc,w));
      for(let m=1;m<=S.dur;m++)texto[`m${m}s${w-1}d${i}`]=s;
    });
  }
  return {texto,marcar};
}
async function gerarPdf(){
  const {PDFDocument,PDFName}=window.PDFLib;
  const ler=async nome=>{const r=await fetch(new URL(nome,PASTA));if(!r.ok)throw new Error(nome+' '+r.status);return r.arrayBuffer()};
  const doc=await PDFDocument.load(await ler(`Planner-Acessivel-Yoga-${S.dur}-meses.pdf`));
  const capaIA=await PDFDocument.load(await ler(`capa-ia-${S.dur}.pdf`));
  const form=doc.getForm();
  // troca a capa limpa pela capa personalizada
  form.removeField(form.getTextField('nome'));
  const [capa]=await doc.copyPages(capaIA,[0]);
  capa.node.delete(PDFName.of('Annots'));
  doc.removePage(0);doc.insertPage(0,capa);
  const nome=S.nome.replace(/[^\x20-\x7E\u00A0-\u00FF]/g,'').slice(0,40);
  const mm=72/25.4;
  if(nome)capa.drawText(nome,{x:80*mm,y:capa.getHeight()-259.5*mm,size:13});
  const {texto,marcar}=campos();
  for(const [k,v] of Object.entries(texto)){const f=form.getTextField(k);f.setFontSize(7.5);f.setText(v)}
  marcar.forEach(k=>form.getCheckBox(k).check());
  return doc.save();
}
async function baixarPdf(ev){
  const botoes=[$('pdf'),$('pdf2')].filter(Boolean);
  botoes.forEach(b=>{b.disabled=true;b.textContent='Preparando o seu planner...'});
  try{
    const url=URL.createObjectURL(new Blob([await gerarPdf()],{type:'application/pdf'}));
    const a=document.createElement('a');a.href=url;a.download='meu-planner-acessivel-yoga.pdf';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }catch(e){
    console.error(e);
    alert('Não foi possível montar o PDF agora. Confira a sua internet e tente de novo.');
  }
  botoes.forEach(b=>{b.disabled=false;b.textContent='Baixar meu planner em PDF'});
}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='pdf2')baixarPdf()});
render();
}
