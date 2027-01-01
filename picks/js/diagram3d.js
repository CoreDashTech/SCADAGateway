/* แผนภาพระบบ 3 มิติ เคลื่อนไหว  spec = {nodes:[{id,l,cat,item,c,r}], links:[[from,to,kind]], grid:bool}
   kind: power ไฟฟ้า · water น้ำ · data ข้อมูล · radio คลื่นวิทยุ */
(function(){
var UID=0,W=140,H=88,LB=26,TH=H+LB,GX=64,GY=66,M=30;
var KIND={power:["#f59e0b","ไฟฟ้า|Power"],water:["#0ea5e9","น้ำ|Water"],data:["#8b5cf6","ข้อมูลควบคุม|Control data"],radio:["#14b8a6","คลื่นวิทยุ|Radio"]};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
window.__pkDiagram=function(c,spec,onNode){
 var t=c.t,el=c.el,id=++UID,N=spec.nodes;
 var chain=N.every(function(n){return n.c==null});
 var vert=chain&&window.innerWidth<700;
 var pos=N.map(function(n,i){return vert?[0,i]:(chain?[i,0]:[n.c,n.r])});
 var X=function(q){return M+q[0]*(W+GX)},Y=function(q){return M+q[1]*(TH+GY)};
 var vw=0,vh=0;pos.forEach(function(q){vw=Math.max(vw,X(q)+W+M);vh=Math.max(vh,Y(q)+TH+14+M)});
 var s='<svg class="d3" viewBox="0 0 '+vw+' '+vh+'" role="img" aria-label="'+esc(t("แผนภาพระบบ 3 มิติ|3D system diagram"))+'" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="cp'+id+'"><rect width="'+W+'" height="'+TH+'" rx="16"/></clipPath><filter id="sh'+id+'" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>';
 var used={};
 /* ---- links ---- */
 spec.links.forEach(function(L,li){var a=L[0],b=L[1],k=L[2]||"data",col=KIND[k][0];used[k]=1;
  var pa=pos[a],pb=pos[b],dc=pb[0]-pa[0],dr=pb[1]-pa[1],xa=X(pa),ya=Y(pa),xb=X(pb),yb=Y(pb),x1,y1,x2,y2,c1x,c1y,c2x,c2y;
  if(dr===0&&Math.abs(dc)>1){x1=xa+W/2;y1=ya+TH+6;x2=xb+W/2;y2=yb+TH+6;c1x=x1;c1y=y1+58;c2x=x2;c2y=y2+58}
  else if(dc===0){var dn=dr>0;x1=xa+W/2;x2=xb+W/2;y1=dn?ya+TH+6:ya-2;y2=dn?yb-4:yb+TH+6;var dy=Math.max(24,Math.abs(y2-y1)/2)*(dn?1:-1);c1x=x1;c1y=y1+dy;c2x=x2;c2y=y2-dy}
  else{var fw=dc>0;x1=fw?xa+W+2:xa-2;y1=ya+H/2;x2=fw?xb-4:xb+W+4;y2=yb+H/2;var dx=Math.max(30,Math.abs(x2-x1)/2)*(fw?1:-1);c1x=x1+dx;c1y=y1;c2x=x2-dx;c2y=y2}
  var d="M"+x1+" "+y1+" C"+c1x+" "+c1y+" "+c2x+" "+c2y+" "+x2+" "+y2;
  var pipe=(k==="power"||k==="water");
  s+='<path d="'+d+'" fill="none" stroke="#0f172a" stroke-opacity=".14" stroke-width="'+(pipe?14:8)+'" stroke-linecap="round" transform="translate(0,4)"/>';
  if(pipe){s+='<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="8" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round" transform="translate(0,-1.5)"/><path class="fl" d="'+d+'" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 16"/>';
   for(var q=0;q<3;q++)s+='<circle r="4" fill="#fff" stroke="'+col+'" stroke-width="2"><animateMotion dur="2.6s" begin="-'+(q*0.87).toFixed(2)+'s" repeatCount="indefinite" path="'+d+'"/></circle>'}
  else{s+='<path class="fl2" d="'+d+'" fill="none" stroke="'+col+'" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 7"/>';
   for(var q2=0;q2<2;q2++)s+='<rect x="-4.5" y="-4.5" width="9" height="9" rx="2" fill="'+col+'" stroke="#fff" stroke-width="1.5"><animateMotion dur="2.2s" begin="-'+(q2*1.1).toFixed(2)+'s" repeatCount="indefinite" path="'+d+'"/></rect>'}
  if(k==="radio"){var mx=(x1+3*c1x+3*c2x+x2)/8,my=(y1+3*c1y+3*c2y+y2)/8;s+='<circle cx="'+mx+'" cy="'+my+'" r="6" fill="none" stroke="'+col+'" stroke-width="2.5"><animate attributeName="r" values="6;28" dur="1.9s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.9s" repeatCount="indefinite"/></circle><circle cx="'+mx+'" cy="'+my+'" r="6" fill="none" stroke="'+col+'" stroke-width="2.5"><animate attributeName="r" values="6;28" dur="1.9s" begin="-.95s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.9s" begin="-.95s" repeatCount="indefinite"/></circle>'}
  var ang=Math.atan2(y2-c2y,x2-c2x),ca=Math.cos(ang),sa=Math.sin(ang);
  s+='<polygon fill="'+col+'" stroke="#fff" stroke-width="1.2" points="'+(x2+ca*3)+','+(y2+sa*3)+' '+(x2-ca*11-sa*7)+','+(y2-sa*11+ca*7)+' '+(x2-ca*11+sa*7)+','+(y2-sa*11-ca*7)+'"/>'});
 /* ---- nodes ---- */
 N.forEach(function(n,i){var q=pos[i],x=X(q),y=Y(q),art=(window.pickArt?window.pickArt(n.id,n.cat||"iot"):"").replace('<svg class="art" ','<svg x="0" y="0" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice" ');
  var lab=t(n.l),fs=lab.length>15?11:12.5;
  s+='<g transform="translate('+x+','+y+')"><g class="bob" style="animation-delay:'+(-i*0.55).toFixed(2)+'s"><g class="n3'+(n.item?' clk':'')+'" data-i="'+i+'"'+(n.item?' tabindex="0" role="button"':'')+'>'+
   '<ellipse cx="'+(W/2)+'" cy="'+(TH+14)+'" rx="'+(W*0.46)+'" ry="8" fill="#0f172a" opacity=".22" filter="url(#sh'+id+')"/>'+
   '<rect x="0" y="10" width="'+W+'" height="'+TH+'" rx="16" fill="#7a91c2"/>'+
   '<g clip-path="url(#cp'+id+')">'+art+'<rect y="'+H+'" width="'+W+'" height="'+LB+'" fill="#0A2463"/>'+
   '<text x="'+(W/2)+'" y="'+(H+17)+'" text-anchor="middle" font-size="'+fs+'" font-weight="600" fill="#fff" font-family="Prompt,sans-serif">'+esc(lab)+'</text></g>'+
   '<rect x="0" y="0" width="'+W+'" height="'+TH+'" rx="16" fill="none" stroke="#fff" stroke-width="3"/>'+
   (spec.hl&&spec.hl.indexOf(i)>-1?'<rect class="hlr" x="-5" y="-5" width="'+(W+10)+'" height="'+(TH+10)+'" rx="20" fill="none" stroke="#f5a623" stroke-width="5"/>':'')+
   '<circle cx="14" cy="14" r="11" fill="#f5a623" stroke="#fff" stroke-width="2"/><text x="14" y="18.5" text-anchor="middle" font-size="12" font-weight="700" fill="#1c1300" font-family="Prompt,sans-serif">'+(i+1)+'</text>'+
   (n.item?'<title>'+esc(lab)+'</title>':'')+'</g></g></g>'});
 s+='</svg>';
 /* ---- DOM ---- */
 var wrap=el("div","d3wrap"),stage=el("div","stage3d"+(chain?"":" wide")),plane=el("div","plane3d");plane.innerHTML=s;stage.appendChild(plane);wrap.appendChild(stage);
 var bar=el("div","d3bar"),lg=el("div","d3lg");Object.keys(KIND).forEach(function(k){if(!used[k])return;var i=el("span","d3k");var sw=el("i");sw.style.background=KIND[k][0];i.appendChild(sw);i.appendChild(document.createTextNode(t(KIND[k][1])));lg.appendChild(i)});bar.appendChild(lg);
 var svg=plane.querySelector("svg"),pb=el("button","btn2 sm",t("❚❚ หยุดเคลื่อนไหว|❚❚ Pause")),paused=false;
 function setP(p){paused=p;stage.classList.toggle("paused",p);try{p?svg.pauseAnimations():svg.unpauseAnimations()}catch(e){}pb.textContent=p?t("▶ เล่นต่อ|▶ Play"):t("❚❚ หยุดเคลื่อนไหว|❚❚ Pause")}
 pb.onclick=function(){setP(!paused)};bar.appendChild(pb);wrap.appendChild(bar);
 try{if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)setTimeout(function(){setP(true)},0)}catch(e){}
 stage.addEventListener("pointermove",function(e){var r=stage.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;plane.style.transform="rotateX("+(22-py*16).toFixed(1)+"deg) rotateY("+(px*18).toFixed(1)+"deg)"});
 stage.addEventListener("pointerleave",function(){plane.style.transform=""});
 [].forEach.call(plane.querySelectorAll(".n3.clk"),function(g){var n=N[+g.getAttribute("data-i")];g.onclick=function(){onNode&&onNode(n)};g.onkeydown=function(e){if(e.key==="Enter")onNode&&onNode(n)}});
 return wrap};
})();
