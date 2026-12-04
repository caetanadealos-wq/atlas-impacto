(async function(){
  try{const r=await fetch("/api/visitas?dias=1",{credentials:"same-origin",cache:"no-store"});
    if(r.status===401||r.status===403){location.replace("/admin/#/");return}
    if(!r.ok)throw 0;}catch(e){document.body.innerHTML='<p style="padding:40px;font-family:sans-serif">No se ha podido comprobar la sesión. <a href="/admin/#/">Entra en el panel</a>.</p>';document.documentElement.classList.remove("locked");return}
  document.documentElement.classList.remove("locked");
(function(){
const $=s=>document.querySelector(s);
const AREAS={empleo:"Empleo",coste_vida:"Coste de la vida",vivienda:"Vivienda",familia:"Familia",desigualdad:"Pobreza y renta",crecimiento:"Crecimiento",empresas:"Empresas",gasto_deuda:"Deuda pública",energia:"Energía",fiscalidad:"Impuestos",pensiones:"Pensiones",sanidad:"Sanidad",cuidados:"Dependencia",sectores:"Agua"};
const ESTADOS={prometida:"Prometida",anunciada:"Anunciada",en_tramite:"En trámite",aprobada:"Aprobada",en_vigor:"En vigor",descartada:"Descartada"};
const MESES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const fmtP=p=>{if(!p)return"";if(/^\d{4}$/.test(p))return p;let m=p.match(/^(\d{4})T(\d)$/);if(m)return`${m[2]}.º trim. ${m[1]}`;m=p.match(/^(\d{4})-(\d{2})$/);return m?`${MESES[+m[2]-1]} ${m[1]}`:p};
const nf=(v,d)=>v==null||isNaN(v)?"–":v.toLocaleString("es-ES",{maximumFractionDigits:d,minimumFractionDigits:d});
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let A,TOPO,ind,modo="nivel",per,selId=null,ZC=null,VB=null,CUR=null,PATH=null,FEATS=null,LBL=null;
const state=()=>{try{return JSON.parse(localStorage.getItem("atlas-ui")||"{}")}catch(e){return{}}};
const save=()=>{try{localStorage.setItem("atlas-ui",JSON.stringify({ind:ind&&ind.id,modo}))}catch(e){}};

function prevYear(p){let m=p.match(/^(\d{4})(.*)$/);return m?(+m[1]-1)+m[2]:null}
function decs(i){const vs=Object.values(i.valores).flatMap(o=>Object.values(o));const mx=d3.max(vs,Math.abs)||0;return mx>=1000?0:mx>=100?1:i.unidad&&i.unidad.includes("%")?1:2}
function val(i,cod,p){const o=i.valores[cod];return o?o[p]:undefined}
function metric(i,cod,p){
  const v=val(i,cod,p); if(v==null) return null;
  if(modo==="nivel") return v;
  const base = modo==="anual"? val(i,cod,prevYear(p)) : val(i,cod,i.punto_partida);
  if(base==null) return null;
  return isPct(i)? v-base : (base? (v-base)/Math.abs(base)*100 : null);
}
function isPct(i){return (i.unidad||"").includes("%")}
function unitM(i){return modo==="nivel"?(i.unidad||""):(isPct(i)?"puntos":"%")}
function level(i){return i.nivel==="provincia"?"P":i.nivel==="ccaa"?"C":"N"}

async function init(){
  const [a,t]=await Promise.all([fetch("https://caetanadealos-wq.github.io/atlas-impacto/data/atlas.json",{cache:"no-cache"}).then(r=>r.json()),fetch("https://caetanadealos-wq.github.io/atlas-impacto/data/es-provincias.json").then(r=>r.json())]);
  A=a;TOPO=t;
  const g=A.gobierno||{};
  $("#status").innerHTML=`<b>Punto de partida:</b> ${esc(fmtP(String(g.punto_partida)))}<br>${esc(g.estado||"")}`;
  $("#gen").textContent=`Datos actualizados el ${new Date(A.generado).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})}.`;
  const sel=$("#ind");
  const byArea=d3.group(A.indicadores,d=>d.area);
  for(const [ar,list] of byArea){const og=document.createElement("optgroup");og.label=AREAS[ar]||ar;for(const i of list){const o=document.createElement("option");o.value=i.id;o.textContent=i.nombre+(i.nivel==="nacional"?" (España y UE)":"");og.appendChild(o)}sel.appendChild(og)}
  const st=state(); const hash=location.hash.slice(1);
  ind=A.indicadores.find(i=>i.id===hash)||A.indicadores.find(i=>i.id===st.ind)||A.indicadores[0];
  if(st.modo) modo=st.modo;
  sel.value=ind.id;
  sel.onchange=()=>{ind=A.indicadores.find(i=>i.id===sel.value);history.replaceState(null,"","#"+ind.id);setPeriods();draw()};
  document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{if(b.disabled)return;modo=b.dataset.m;draw()});
  $("#per").onchange=()=>{per=$("#per").value;draw()};
  setPeriods(); draw(); tables();
}
function setPeriods(){ZC=null;
  const ps=[...ind.periodos].reverse(); const s=$("#per"); s.innerHTML="";
  for(const p of ps){const o=document.createElement("option");o.value=p;o.textContent=fmtP(p);s.appendChild(o)}
  per=ps[0]; s.value=per; selId=null;
}
function draw(){
  save();
  const gobOk = ind.punto_partida && per>ind.punto_partida;
  document.querySelectorAll(".seg button").forEach(b=>{
    if(b.dataset.m==="gob"){b.disabled=!gobOk;b.title=gobOk?"":"Aún no hay datos posteriores al punto de partida"}
    if(b.dataset.m==="anual"){b.disabled=!ind.periodos.includes(prevYear(per))}
  });
  if(document.querySelector(`.seg button[data-m="${modo}"]`).disabled) modo="nivel";
  document.querySelectorAll(".seg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===modo));
  info(); mapa(); ranking();
}
function info(){
  const comp=(ind.medidas||[]).map(id=>A.compromisos.find(c=>c.id===id)).filter(Boolean);
  const f=A.fuentes[ind.fuente]||{};
  $("#info").innerHTML=`<p class="q">${esc(ind.pregunta||"")}</p>
   <p class="meta">${esc(ind.operacion||f.nombre||"")} · ${esc(ind.frecuencia)} · por ${ind.nivel==="ccaa"?"comunidad":ind.nivel}<br>
   Último dato: ${esc(fmtP(ind.ultimo))} · Punto de partida: ${esc(fmtP(ind.punto_partida)||"–")}<br>
   <a href="${esc(ind.url)}">Datos en origen</a> · <a href="${esc(f.web||"#")}">${esc(f.nombre||ind.fuente)}</a></p>
   ${comp.length?`<div class="lbl">Sirve para evaluar</div><div class="chips">${comp.map(c=>`<a class="chip" href="#c-${c.id}" title="${esc(c.titulo)}">${esc(c.partido)} · ${esc(c.titulo.length>38?c.titulo.slice(0,36)+"…":c.titulo)}</a>`).join("")}</div>`:""}`;
}
function colorScale(vals){
  const ext=d3.extent(vals);
  if(modo==="nivel"){
    const q=d3.scaleQuantile().domain(vals).range(["--s0","--s1","--s2","--s3","--s4","--s5"].map(v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()));
    return {f:q,kind:"seq",q};
  }
  const m=d3.max(vals,Math.abs)||1;
  const cs=getComputedStyle(document.documentElement);
  const good=cs.getPropertyValue("--pos").trim(), bad=cs.getPropertyValue("--neg").trim(), mid=cs.getPropertyValue("--empty").trim();
  let lo=good,hi=bad; if(ind.mejor==="alto"){lo=bad;hi=good} if(ind.mejor==="neutro"){lo=cs.getPropertyValue("--s1").trim();hi=cs.getPropertyValue("--s4").trim()}
  const f=d3.scaleLinear().domain([-m,0,m]).range([lo,mid,hi]).interpolate(d3.interpolateLab);
  return {f,kind:"div",m};
}
function mapa(){
  const svg=d3.select("#map"); svg.selectAll("*").remove(); svg.attr("viewBox","0 0 960 600");
  const L=level(ind), d=decs(ind);
  const ttl={nivel:ind.nombre,anual:`${ind.nombre}: cambio en un año`,gob:`${ind.nombre}: cambio desde el inicio`}[modo];
  $("#mt").textContent=`${ttl} · ${fmtP(per)}`;
  const nat=metric(ind,"ES",per);
  $("#mn").textContent=nat==null?"":`España: ${nf(nat,d)} ${unitM(ind)}`+(ind.valores.UE&&modo==="nivel"&&val(ind,"UE",per)!=null?` · UE: ${nf(val(ind,"UE",per),d)}`:"");
  if(L==="N"){ national(svg,d); $("#legend").innerHTML=""; return; }
  const obj=L==="P"?TOPO.objects.provinces:TOPO.objects.autonomous_regions;
  const feats=topojson.feature(TOPO,obj).features.filter(f=>!/Gibraltar/.test(f.properties.name));
  const proj=d3.geoConicConformalSpain().fitSize([960,600],topojson.feature(TOPO,TOPO.objects.provinces));
  const path=d3.geoPath(proj);
  const code=f=>L+f.id;
  const vals=feats.map(f=>metric(ind,code(f),per)).filter(v=>v!=null);
  if(!vals.length){svg.append("text").attr("x",480).attr("y",300).attr("text-anchor","middle").attr("fill","currentColor").text("Sin datos para este periodo");$("#legend").innerHTML="";return}
  const sc=colorScale(vals); const empty=getComputedStyle(document.documentElement).getPropertyValue("--empty").trim();
  const tip=$("#tip"), box=$("#mapbox");
  svg.append("g").selectAll("path").data(feats).join("path").attr("class",f=>"t"+(code(f)===selId?" on":"")).attr("d",path)
    .attr("fill",f=>{const v=metric(ind,code(f),per);return v==null?empty:sc.f(v)})
    .attr("tabindex",0).attr("aria-label",f=>`${f.properties.name}: ${nf(metric(ind,code(f),per),d)} ${unitM(ind)}`)
    .on("mousemove",(e,f)=>{const r=box.getBoundingClientRect();tip.style.opacity=1;tip.style.left=Math.min(e.clientX-r.left+12,r.width-250)+"px";tip.style.top=(e.clientY-r.top+12)+"px";
      const v=metric(ind,code(f),per);tip.innerHTML=`<b>${esc(f.properties.name)}</b><br>${nf(v,d)} ${esc(unitM(ind))}`})
    .on("mouseleave",()=>tip.style.opacity=0)
    .on("click",(e,f)=>{tip.style.opacity=0;const cc=ccOf(code(f));if(cc&&cc!==ZC){zoom(cc);return}selId=code(f);detalle(f.properties.name);d3.selectAll("path.t").classed("on",x=>code(x)===selId);ranking()})
    .on("keydown",(e,f)=>{if(e.key==="Enter"){selId=code(f);detalle(f.properties.name);ranking()}});
  if(L==="P") svg.append("path").attr("class","ca").attr("d",path(topojson.mesh(TOPO,TOPO.objects.autonomous_regions,(a,b)=>a!==b)));
  svg.append("path").attr("class","box").attr("d",proj.getCompositionBorders());
  LBL=svg.append("g");
  const bb=svg.node().getBBox(); VB=[bb.x-6,bb.y-6,bb.width+12,bb.height+12];PATH=path;FEATS=feats;
  LBL.fmt=f=>{const v=metric(ind,code(f),per);return v==null?"–":nf(v,d)};
  svg.attr("viewBox",VB.join(" "));CUR=VB.slice();
  if(ZC)zoom(ZC,true);
  legend(sc,d);
}
function ccOf(k){return k[0]==="C"?k:(A.prov_ccaa||{})[k]}
function zoom(cc,instant){
  const svg=d3.select("#map");ZC=cc;
  let to=VB.slice();
  if(cc){const fs=FEATS.filter(f=>ccOf(level(ind)+f.id)===cc);if(fs.length){const [[x0,y0],[x1,y1]]=PATH.bounds({type:"FeatureCollection",features:fs});let w=x1-x0,h=y1-y0;const pad=Math.max(w,h)*.14+8;w+=2*pad;h+=2*pad;let x=x0-pad,y=y0-pad;const ar=VB[2]/VB[3];if(w/h>ar){const nh=w/ar;y-=(nh-h)/2;h=nh}else{const nw=h*ar;x-=(nw-w)/2;w=nw}to=[x,y,w,h]}}
  const from=CUR||VB;CUR=to;
  svg.classed("zoomed",!!cc);$("#mapbox").classList.toggle("zoomed",!!cc);
  svg.selectAll("path.t").classed("dim",f=>!!cc&&ccOf(level(ind)+f.id)!==cc);
  LBL.selectAll("*").remove();
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(instant||reduce)svg.attr("viewBox",to.join(" "));
  else svg.transition().duration(850).ease(d3.easeCubicInOut).attrTween("viewBox",()=>{const i=d3.interpolateArray(from,to);return t=>i(t).join(" ")});
  if(cc)setTimeout(()=>{if(ZC!==cc)return;const fs=FEATS.filter(f=>ccOf(level(ind)+f.id)===cc);const fz=to[2]/52;
    const t=LBL.selectAll("text").data(fs).join("text").attr("class","lb").attr("font-size",fz).attr("stroke-width",fz/6).attr("x",f=>PATH.centroid(f)[0]).attr("y",f=>PATH.centroid(f)[1]);
    t.append("tspan").attr("x",f=>PATH.centroid(f)[0]).attr("dy","-.15em").text(f=>f.properties.name.replace(/\/.*$/,""));
    t.append("tspan").attr("class","v").attr("x",f=>PATH.centroid(f)[0]).attr("dy","1.15em").attr("font-size",fz*.9).text(f=>LBL.fmt(f))},instant||reduce?0:700);
}
function legend(sc,d){
  const el=$("#legend");
  if(sc.kind==="seq"){const q=sc.q.quantiles(),r=sc.q.range();
    el.innerHTML=`<span>${nf(d3.min(sc.q.domain()),d)}</span><span class="sw">${r.map(c=>`<span style="background:${c}"></span>`).join("")}</span><span>${nf(d3.max(sc.q.domain()),d)} ${esc(unitM(ind))}</span>`;
  }else{const cs=[-1,-.5,0,.5,1].map(t=>sc.f(t*sc.m));
    const lab=ind.mejor==="neutro"?["menos","más"]:ind.mejor==="alto"?["empeora","mejora"]:["mejora","empeora"];
    el.innerHTML=`<span>${lab[0]} (${nf(-sc.m,d)})</span><span class="sw">${cs.map(c=>`<span style="background:${c}"></span>`).join("")}</span><span>${lab[1]} (+${nf(sc.m,d)} ${esc(unitM(ind))})</span>`;}
}
function national(svg,d){
  // serie de España (y UE si existe) como línea
  const W=960,H=600,m={l:60,r:30,t:30,b:50};
  const ps=ind.periodos, keys=["ES","UE"].filter(k=>ind.valores[k]);
  const x=d3.scalePoint().domain(ps).range([m.l,W-m.r]);
  const all=keys.flatMap(k=>ps.map(p=>val(ind,k,p))).filter(v=>v!=null);
  const y=d3.scaleLinear().domain(d3.extent(all)).nice().range([H-m.b,m.t]);
  const g=svg.append("g");
  g.append("g").attr("transform",`translate(0,${H-m.b})`).call(d3.axisBottom(x).tickValues(ps.filter((p,i)=>i%Math.ceil(ps.length/8)===0)).tickFormat(fmtP)).attr("font-size",13);
  g.append("g").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6)).attr("font-size",13);
  const cs=getComputedStyle(document.documentElement);
  keys.forEach((k,j)=>{const c=j?cs.getPropertyValue("--faint"):cs.getPropertyValue("--accent");
    const pts=ps.map(p=>[p,val(ind,k,p)]).filter(q=>q[1]!=null);
    g.append("path").attr("fill","none").attr("stroke",c).attr("stroke-width",2.5).attr("d",d3.line().x(q=>x(q[0])).y(q=>y(q[1]))(pts));
    const l=pts[pts.length-1]; g.append("text").attr("x",x(l[0])-4).attr("y",y(l[1])-10).attr("text-anchor","end").attr("fill",c).attr("font-size",14).text(k==="ES"?"España":"UE-27");});
  if(ind.punto_partida&&ps.includes(ind.punto_partida)){g.append("line").attr("x1",x(ind.punto_partida)).attr("x2",x(ind.punto_partida)).attr("y1",m.t).attr("y2",H-m.b).attr("stroke",cs.getPropertyValue("--muted")).attr("stroke-dasharray","4 4");
    g.append("text").attr("x",x(ind.punto_partida)+6).attr("y",m.t+12).attr("font-size",12).attr("fill",cs.getPropertyValue("--muted")).text("Punto de partida");}
}
function names(){
  const L=level(ind); const obj=L==="P"?TOPO.objects.provinces:TOPO.objects.autonomous_regions;
  return new Map(obj.geometries.map(g=>[L+g.id,g.properties.name]));
}
function ranking(){
  const t=$("#rank"), d=decs(ind);
  if(level(ind)==="N"){
    const ps=[...ind.periodos].reverse().slice(0,24);
    t.innerHTML=`<thead><tr><th>Periodo</th><th class="num">España</th>${ind.valores.UE?'<th class="num">UE-27</th>':""}</tr></thead><tbody>${ps.map(p=>`<tr><td>${fmtP(p)}</td><td class="num">${nf(val(ind,"ES",p),d)}</td>${ind.valores.UE?`<td class="num">${nf(val(ind,"UE",p),d)}</td>`:""}</tr>`).join("")}</tbody>`;return;
  }
  const N=names();
  const rows=[...N].map(([c,n])=>({c,n,v:metric(ind,c,per),raw:val(ind,c,per)})).filter(r=>r.v!=null).sort((a,b)=>b.v-a.v);
  t.innerHTML=`<caption class="meta" style="text-align:left;padding:8px">${rows.length} ${level(ind)==="P"?"provincias":"comunidades"} ordenadas de mayor a menor</caption><thead><tr><th>#</th><th>${level(ind)==="P"?"Provincia":"Comunidad"}</th><th class="num">${modo==="nivel"?esc(ind.unidad||"Valor"):"Cambio ("+esc(unitM(ind))+")"}</th>${modo!=="nivel"?`<th class="num hide">Valor</th>`:""}</tr></thead>
   <tbody>${rows.map((r,i)=>`<tr class="${r.c===selId?"on":""}" data-c="${r.c}"><td class="num">${i+1}</td><td>${esc(r.n)}</td><td class="num">${modo!=="nivel"&&r.v>0?"+":""}${nf(r.v,d)}</td>${modo!=="nivel"?`<td class="num hide">${nf(r.raw,d)}</td>`:""}</tr>`).join("")}</tbody>`;
  t.querySelectorAll("tbody tr").forEach(tr=>tr.onclick=()=>{selId=tr.dataset.c;detalle(N.get(selId));d3.selectAll("path.t").classed("on",x=>(level(ind)+x.id)===selId);ranking()});
}
function detalle(nombre){
  const d=decs(ind), ps=ind.periodos.filter(p=>val(ind,selId,p)!=null);
  if(!ps.length){$("#detalle").innerHTML=`<p class="meta">${esc(nombre)}: sin datos</p>`;return}
  const W=260,H=80,x=d3.scalePoint().domain(ps).range([4,W-4]);
  const vs=ps.map(p=>val(ind,selId,p)), ns=ps.map(p=>val(ind,"ES",p)).filter(v=>v!=null);
  const y=d3.scaleLinear().domain(d3.extent([...vs,...ns])).nice().range([H-6,6]);
  const line=d3.line().defined(q=>q[1]!=null).x(q=>x(q[0])).y(q=>y(q[1]));
  const last=vs[vs.length-1], base=ind.punto_partida?val(ind,selId,ind.punto_partida):null;
  $("#detalle").innerHTML=`<div class="lbl">${esc(nombre)}</div>
   <p style="font-family:var(--f-mono);font-weight:500;font-size:26px;line-height:1.1">${nf(last,d)} <span class="meta">${esc(ind.unidad||"")} · ${esc(fmtP(ps[ps.length-1]))}</span></p>
   <svg class="spark" viewBox="0 0 ${W} ${H}" width="100%" aria-label="Evolución en ${esc(nombre)}">
     <path d="${line(ps.map(p=>[p,val(ind,"ES",p)]))||""}" fill="none" stroke="var(--faint)" stroke-width="1.5" stroke-dasharray="3 3"/>
     <path d="${line(ps.map((p,i)=>[p,vs[i]]))}" fill="none" stroke="var(--accent)" stroke-width="2.2"/></svg>
   <p class="meta">De ${esc(fmtP(ps[0]))} a ${esc(fmtP(ps[ps.length-1]))}. Línea discontinua: España.${base!=null?` Punto de partida: ${nf(base,d)}.`:""}</p>`;
}
function tables(){
  const IND=new Map([...A.indicadores,...A.pendientes].map(i=>[i.id,i]));
  $("#tcomp").innerHTML=`<thead><tr><th>Medida</th><th>Partido</th><th>Estado</th><th class="hide">Meta</th><th>Se medirá con</th></tr></thead><tbody>${A.compromisos.map(c=>`<tr id="c-${c.id}">
    <td><a target="_blank" rel="noopener" href="https://cuenta-pendiente.es/#/compromiso/${esc(c.id)}">${esc(c.titulo)}</a>${c.coincide?' <span class="chip">PP y Vox coinciden</span>':''}</td><td>${esc(c.partido)}</td>
    <td><span class="st st-${esc(c.estado)}">${esc(ESTADOS[c.estado]||c.estado)}</span>${c.norma?`<br><a class="meta" href="${esc(c.norma)}">Norma</a>`:""}</td>
    <td class="hide">${esc(c.meta||"–")}</td>
    <td><div class="chips">${(c.indicadores||[]).map(id=>{const i=IND.get(id);if(!i)return"";const auto=A.indicadores.some(x=>x.id===id);return auto?`<a class="chip" href="#${id}" data-ind="${id}">${esc(i.nombre)}</a>`:`<span class="chip" title="Pendiente de incorporar">${esc(i.nombre)} ·</span>`}).join("")}</div></td></tr>`).join("")}</tbody>`;
  $("#tcomp").onclick=e=>{const a=e.target.closest("[data-ind]");if(!a)return;e.preventDefault();$("#ind").value=a.dataset.ind;$("#ind").onchange();window.scrollTo({top:0,behavior:"smooth"})};
  $("#tpend").innerHTML=`<thead><tr><th>Dato</th><th>Fuente</th><th class="hide">Frecuencia</th><th class="hide">Detalle</th><th>Para medir</th></tr></thead><tbody>${A.pendientes.map(p=>{const f=A.fuentes[p.fuente]||{};return`<tr><td>${esc(p.nombre)}</td><td><a href="${esc(f.web||"#")}">${esc(f.nombre||p.fuente)}</a></td><td class="hide">${esc(p.frecuencia)}</td><td class="hide">${esc(p.nivel)}</td><td class="meta">${esc(p.pregunta)}</td></tr>`}).join("")}</tbody>`;
}
$("#theme").onclick=()=>{const r=document.documentElement;const dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("atlas-theme",r.dataset.theme)}catch(e){};draw()};
try{const t=localStorage.getItem("atlas-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}
document.getElementById("zback").onclick=()=>zoom(null);
addEventListener("keydown",e=>{if(e.key==="Escape"&&ZC)zoom(null)});
init().catch(e=>{$("#status").textContent="No se pudieron cargar los datos.";console.error(e)});
})();

})();
