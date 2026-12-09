// ================== utilidades ==================
const $=s=>document.querySelector(s);
const fmt=n=>{n=Math.floor(n);return n>=1e9?(n/1e9).toFixed(2)+'B':n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?(n/1e3).toFixed(1)+'K':String(n)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const okN=v=>typeof v==='number'&&isFinite(v);
const rnd=(a,b)=>a+Math.random()*(b-a);
function hsh(s){let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h}
function lerpAng(a,b,k){const d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*k}

// ================== dados do jogo ==================
const WORLDS=[
{n:'Vila dos Ninjas',an:'anime de ninjas',sky:'#7fcfff',fog:'#cfeede',gr:'#4f9a52',gr2:'#3a7442',d:'folha',lt:1,pc:0xc8ff9a,ec:0x9a6a3a,e:['🐸','🥷','🗡️','👤'],en:['Sapo Filhote','Bandido Ninja','Ninja Renegado','Mercenário das Sombras'],mini:['Sapo Gigante','Marionete Assassina'],miniE:['🐸','🎎'],boss:'🦊',bossN:'Raposa Furiosa',
 roster:{C:[['Aprendiz Ninja','🥷'],['Genin Veloz','🏃']],R:[['Ninja do Vento','🌪️']],E:[['Mestre dos Sapos','🐸']],L:[['Raposa de Nove Caudas','🦊']],M:[['Lenda da Folha','🍃']]}},
{n:'Planeta Esfera',an:'anime de lutadores espaciais',sky:'#ffa95e',fog:'#ffd6a0',gr:'#c9a35a',gr2:'#9f7f3c',d:'esfera',lt:1,pc:0xfff0b0,ec:0x7a5cff,e:['🤖','👽','🌱','💪'],en:['Robô Sucata','Soldado Alienígena','Brotinho Guerreiro','Elite Espacial'],mini:['Ciborgue Lendário','Gigante de Força'],miniE:['🦾','🦍'],boss:'🐲',bossN:'Tirano Espacial',
 roster:{C:[['Terráqueo Lutador','🥋'],['Soldado Espacial','👽']],R:[['Guerreiro Z','💥']],E:[['Príncipe Guerreiro','👑']],L:[['Lutador Dourado','⭐']],M:[['Deus Ancestral','🌌']]}},
{n:'Sociedade das Almas',an:'anime de ceifadores',sky:'#1c1c3a',fog:'#34345a',gr:'#6a6a82',gr2:'#46465c',d:'almas',lt:.75,pc:0xbfd4ff,ec:0xe6e6f0,e:['👻','💀','🦴','🎭'],en:['Alma Perdida','Hollow Menor','Hollow Caçador','Hollow Mascarado'],mini:['Menos Gigante','Ceifador Traidor'],miniE:['🌑','⚔️'],boss:'👹',bossN:'Rei dos Hollows',
 roster:{C:[['Aprendiz de Ceifador','🗡️'],['Alma Perdida','👻']],R:[['Ceifador Espadachim','🌙']],E:[['Capitão do Gelo','❄️']],L:[['Rei Hollow','💀']],M:[['Soberano das Almas','🌠']]}}];
const RAR={C:{n:'Comum',p:1},R:{n:'Raro',p:4},E:{n:'Épico',p:16},L:{n:'Lendário',p:70},M:{n:'Mítico',p:400}};
const RC={C:0xb9c2d6,R:0x4dabff,E:0xc26bff,L:0xffc94a,M:0xff5c6c};
const rcol=k=>'#'+RC[k].toString(16).padStart(6,'0');
const STAR={n:'Estrela do Mundo',w:{C:75,R:19,E:5,L:.9,M:.1}};
const SLOTS=5;
const COLORS=[['Rosa','#ff5c9a'],['Azul','#4dabff'],['Verde','#4cd97a'],['Laranja','#ff9a3a'],['Roxo','#a66bff'],['Vermelho','#ff4a4a'],['Amarelo','#ffd23a'],['Branco','#e8e8f0']];
const DEF_CFG={name:'Jogador'+(100+Math.random()*900|0),color:'#ff5c9a',q:'alta',sens:1,zs:1,dmg:true,names:true,cap:60,fps:false};
const fresh=cfg=>({wv:2,coins:150,world:0,unl:0,inv:[],team:[],uid:1,cfg});
let S=fresh({...DEF_CFG});
try{const x=JSON.parse(localStorage.getItem('afs3')||localStorage.getItem('afs2')||'null');if(x&&typeof x==='object'){S=Object.assign(S,x);S.cfg=Object.assign({...DEF_CFG},x.cfg||{})}}catch(e){}
if(!S.wv){const mp=[0,1,3,2,4],m=i=>okN(i)&&mp[i]!=null?mp[i]:0;const u=okN(S.unl)?S.unl:0;S.world=m(S.world);S.unl=Math.max(...mp.slice(0,Math.min(u,4)+1));if(Array.isArray(S.inv))for(const f of S.inv)f.w=m(f.w);S.wv=2}
if(!(S.world>=0&&S.world<WORLDS.length))S.world=WORLDS.length-1;S.unl=Math.min(okN(S.unl)?S.unl:0,WORLDS.length-1);
S.unl=Math.max(S.unl||0,S.world);S.inv=Array.isArray(S.inv)?S.inv:[];S.play=okN(S.play)?S.play:0;S.stars=okN(S.stars)?S.stars:S.inv.length;
S.team=(Array.isArray(S.team)?S.team:[]).filter(id=>S.inv.some(f=>f.id===id)).slice(0,SLOTS);
const lvBase=w=>w===0?1:w*10;
const pwOf=f=>Math.round(RAR[f.k].p*1.14**(f.lv-1)*(f.q||1)*10)/10;
const xpNeed=f=>4+(f.lv-lvBase(f.w|0))*2;
const MAXLV=30;
for(const f of S.inv){if(!okN(f.lv)){f.lv=lvBase(Math.min(f.w|0,2));f.q=1;f.xp=0}f.ml=MAXLV;f.lv=Math.min(f.lv,MAXLV);f.xp=okN(f.xp)?f.xp:0;f.pw=pwOf(f)}
const save=()=>{try{localStorage.setItem('afs3',JSON.stringify(S))}catch(e){}};
const byId=id=>S.inv.find(f=>f.id===id);
const teamF=()=>S.team.map(byId).filter(Boolean);
const teamPow=()=>teamF().reduce((a,f)=>a+f.pw,0);
const starCost=()=>Math.floor(100*3.5**S.world);
const portalCost=to=>to>S.unl?Math.floor(800*3.5**(to-1)):0;
const validColor=c=>COLORS.some(x=>x[1]===c)?c:'#cccccc';
const cleanName=n=>(typeof n==='string'?n.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'').trim().slice(0,16):'')||'Jogador';

// ================== HUD ==================
const host=$('#cv');
host.insertAdjacentHTML('beforeend',`<div class="hud">
<div class="top"><div class="tl"><span class="pill wp" title="Mundo atual">🌍 <span id="hW"></span></span><span class="pill wp" title="Poder do time">⚔️ <span id="hP">0</span></span></div>
</div><div class="tr"><span class="pill cp" title="Moedas">🪙 <span id="hC">0</span></span><button class="hb" id="bLb" title="Ranking global (L)">🏆 Ranking</button><button class="hb" id="bInv" title="Inventário (I)">🎒 Inventário</button><button class="hb" id="bCfg" title="Configurações" >⚙️ Configurações</button></div>
<div class="pl" id="plist"></div>
<div class="box" id="spn" hidden></div>
<div class="chat" id="chat"></div>
<input id="chatIn" maxlength="120" placeholder="Mensagem (Enter envia, Esc fecha)" hidden>
<div class="bc" id="bc"></div><div id="joy" hidden aria-label="Controle de movimento"><div id="joyK"></div></div>
<div id="reveal" hidden></div><div id="fpsc" hidden></div><div id="modal" hidden><div class="win" id="win" role="dialog" aria-modal="true"></div></div>
<button class="sv" id="svTag" hidden title="Clique para mostrar ou esconder a senha"></button>
<div id="start"><div class="win" role="dialog" aria-modal="true" aria-labelledby="stTitle">
<h2 id="stTitle" style="font-size:26px">Anime Fighters Simulator 3D</h2><p class="sm">Invoque monstros de anime, suba o nível deles e explore cinco mundos, sozinho ou com amigos.</p>
<h3>Seu personagem</h3>
<label class="fld">Nome <input type="text" id="stName" maxlength="16"></label>
<label class="fld">Cor <select id="stColor">${COLORS.map(([n,v])=>`<option value="${v}">${n}</option>`).join('')}</select></label>
<div class="row"><button id="stSolo">▶ Jogar sozinho</button><span id="stApp" hidden><button id="stInstall" class="hb"></button></span></div>
<div class="cols"><div><h3>Criar servidor</h3><p class="sm">Você recebe um ID para passar ao seu amigo junto com a senha.</p><label class="fld">Senha <input type="password" id="stPw" maxlength="20" autocomplete="new-password"></label><button id="stCreate" class="alt">Criar servidor</button></div>
<div><h3>Entrar em um servidor</h3><label class="fld">ID <input type="text" id="stId" maxlength="6" placeholder="ABC123" autocomplete="off" style="text-transform:uppercase;width:110px"></label><label class="fld">Senha <input type="password" id="stPw2" maxlength="20" autocomplete="off"></label><button id="stJoin" class="alt">Entrar</button></div></div>
<p class="sm" id="stNet"></p><p id="stMsg" style="color:#ff9a9a;min-height:1.2em;margin:4px 0 0"></p><p class="sm" style="margin-bottom:0">Controles: WASD ou o controle na tela (celular) para andar · clique no inimigo ou Espaço para atacar · botão direito ou arrastar o dedo para girar a câmera · roda do mouse ou pinça para zoom · E invoca na estrela · I inventário · L ranking · Enter chat</p></div></div>
</div>`);

// ================== three.js base ==================
const R=new THREE.WebGLRenderer({antialias:true});
host.insertBefore(R.domElement,host.firstChild);
R.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1.6,.1,900);
const hemi=new THREE.HemisphereLight(0xffffff,0x554477,.6);sc.add(hemi);
const sun=new THREE.DirectionalLight(0xfff2dc,.85);sun.castShadow=true;
{const c=sun.shadow.camera;c.left=c.bottom=-42;c.right=c.top=42;c.near=1;c.far=140;sun.shadow.bias=-.0006}
sc.add(sun,sun.target);
function fit(){const w=host.clientWidth||innerWidth||600,h=host.clientHeight||innerHeight||400;R.setSize(w,h,false);R.domElement.style.height=h+'px';cam.aspect=w/h;const hf=Math.tan(36*Math.PI/180);cam.fov=w>=h?60:Math.min(100,2*Math.atan(hf/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix()}
addEventListener('resize',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(host);

const mc={};
const keepM=m=>{m.userData.keep=true;return m};
const M=c=>{const k=(c&&c.isColor)?c.getHex():new THREE.Color(c).getHex();return mc[k]||(mc[k]=keepM(new THREE.MeshLambertMaterial({color:k})))};
const MF=c=>{const h=(c&&c.isColor)?c.getHex():new THREE.Color(c).getHex(),k='f'+h;return mc[k]||(mc[k]=keepM(new THREE.MeshPhongMaterial({color:h,flatShading:true,shininess:4})))};
const ME=(c,e)=>{const k='e'+c+'_'+e;return mc[k]||(mc[k]=keepM(new THREE.MeshLambertMaterial({color:c,emissive:e})))};
const MB=c=>{const k='b'+c;return mc[k]||(mc[k]=keepM(new THREE.MeshBasicMaterial({color:c})))};
function mesh(geo,mat,x=0,y=0,z=0,parent){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;if(parent)parent.add(m);return m}
const kept=x=>!!(x&&x.userData&&x.userData.keep);
function disposeTree(o){o.traverse(n=>{if(n.geometry&&!n.isSprite&&!kept(n.geometry))n.geometry.dispose();const ms=n.material?(Array.isArray(n.material)?n.material:[n.material]):[];for(const m of ms){if(kept(m))continue;if(m.map&&!kept(m.map))m.map.dispose();m.dispose()}})}
function applyQuality(){const q=S.cfg.q;const dpr=devicePixelRatio||1;R.setPixelRatio(q==='alta'?Math.min(dpr,1.5):q==='media'?1:.8);R.shadowMap.enabled=q!=='baixa';const ms=q==='alta'?2048:1024;if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}sun.shadow.mapSize.set(ms,ms);sc.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});fit()}

// sprites de texto e emoji
const texC={};
const maxAniso=R.capabilities.getMaxAnisotropy?R.capabilities.getMaxAnisotropy():1;
function smoothTex(t){t.anisotropy=Math.min(8,maxAniso);t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;return t}
function etex(t){if(texC[t])return texC[t];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='96px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,64,70);const tx=smoothTex(new THREE.CanvasTexture(c));tx.userData={keep:true};return texC[t]=tx}
function emoji(t,s){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:etex(t),depthTest:false,transparent:true}));sp.scale.set(s,s,1);sp.renderOrder=5;return sp}
function textSprite(t,c,h=1.25){const cv=document.createElement('canvas');cv.width=512;cv.height=64;const x=cv.getContext('2d');x.font='800 40px Nunito,sans-serif';const wd=x.measureText(t).width;if(wd>490)x.font='800 '+Math.floor(40*490/wd)+'px Nunito,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='#000';x.strokeText(t,256,34);x.fillStyle=c;x.fillText(t,256,34);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smoothTex(new THREE.CanvasTexture(cv)),depthTest:false,transparent:true}));sp.scale.set(h*8,h,1);sp.renderOrder=9;return sp}
function disposeSprite(s){if(s.material.map&&!kept(s.material.map))s.material.map.dispose();if(!kept(s.material))s.material.dispose()}

// ================== modelos ==================
// junta peças paradas que usam o mesmo material em uma só malha (menos chamadas de desenho)
function mergeGroup(g){const by=new Map();
for(const m of [...g.children]){if(!m.isMesh||m.material.transparent||Array.isArray(m.material)||!m.geometry.attributes.normal)continue;const k=m.material.uuid;if(!by.has(k))by.set(k,{mat:m.material,list:[],cs:false,rs:false});const b=by.get(k);b.list.push(m);b.cs=b.cs||m.castShadow;b.rs=b.rs||m.receiveShadow}
for(const {mat,list,cs,rs} of by.values()){if(list.length<2)continue;const P=[],N=[],I=[];let off=0;
 for(const m of list){m.updateMatrix();const gg=m.geometry.clone();gg.applyMatrix4(m.matrix);const pa=gg.attributes.position,na=gg.attributes.normal;
  for(let i=0;i<pa.count*3;i++){P.push(pa.array[i]);N.push(na.array[i])}
  if(gg.index){const ia=gg.index.array;for(let i=0;i<ia.length;i++)I.push(ia[i]+off)}else for(let i=0;i<pa.count;i++)I.push(i+off);
  off+=pa.count;gg.dispose();g.remove(m);if(!kept(m.geometry))m.geometry.dispose()}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setIndex(I);
 const mm=new THREE.Mesh(geo,mat);mm.castShadow=cs;mm.receiveShadow=rs;g.add(mm)}
return g}
function hero(col){const g=new THREE.Group(),c=new THREE.Color(col),hair=c.clone().offsetHSL(.5,0,.08),dark=c.clone().multiplyScalar(.55),sk=0xffdcb8;
const B=(geo,m,x,y,z,p)=>mesh(geo,(typeof m==='number'||m.isColor)?M(m):m,x,y,z,p||g);
const piv=(x,y,z=0)=>{const q=new THREE.Group();q.position.set(x,y,z);g.add(q);return q};
const legL=piv(-.17,.6),legR=piv(.17,.6);
for(const l of[legL,legR]){B(new THREE.CylinderGeometry(.13,.11,.5,10),0x2b2f55,0,-.25,0,l);B(new THREE.BoxGeometry(.28,.18,.42),0x3b2a1a,0,-.53,.06,l);B(new THREE.BoxGeometry(.29,.05,.43),0xf2f2f2,0,-.61,.06,l)}
B(new THREE.CylinderGeometry(.3,.36,.72,12),c,0,1,0);
B(new THREE.CircleGeometry(.11,16),0xffffff,0,1.1,.33);B(new THREE.CircleGeometry(.06,12),dark,0,1.1,.335);
const belt=B(new THREE.TorusGeometry(.35,.06,6,18),0x222244,0,.7,0);belt.rotation.x=Math.PI/2;B(new THREE.BoxGeometry(.16,.12,.06),0xffc94a,0,.7,.36);
for(const sx of[-1,1]){const sp=B(new THREE.SphereGeometry(.17,10,8),dark,sx*.38,1.32,0);sp.scale.set(1,.6,1)}
const armL=piv(-.42,1.25),armR=piv(.42,1.25);
for(const a of[armL,armR]){B(new THREE.CylinderGeometry(.09,.08,.5,8),c,0,-.25,0,a);B(new THREE.CylinderGeometry(.1,.1,.08,8),0xffffff,0,-.46,0,a);B(new THREE.SphereGeometry(.11,8,6),0x222244,0,-.56,0,a)}
const sf=B(new THREE.TorusGeometry(.27,.09,6,14),hair,0,1.37,0);sf.rotation.x=Math.PI/2;
const tail=piv(0,1.35,-.28);B(new THREE.BoxGeometry(.2,.6,.05),hair,0,-.3,0,tail);
B(new THREE.SphereGeometry(.4,18,14),sk,0,1.74,0);
for(const sx of[-1,1]){B(new THREE.SphereGeometry(.09,10,8),0xffffff,sx*.15,1.76,.32);B(new THREE.SphereGeometry(.056,8,6),hair,sx*.15,1.76,.39);B(new THREE.SphereGeometry(.02,6,4),0xffffff,sx*.15+.02,1.785,.44);
 const br=B(new THREE.BoxGeometry(.14,.03,.02),0x222244,sx*.15,1.88,.36);br.rotation.z=-sx*.25;
 const bl=B(new THREE.SphereGeometry(.06,8,6),0xffa8a8,sx*.25,1.65,.3);bl.scale.set(1,.5,.3)}
B(new THREE.BoxGeometry(.1,.025,.02),0xaa4455,0,1.58,.385);
for(let i=0;i<9;i++){const a=i/9*6.283,cn=B(new THREE.ConeGeometry(.14,.55,6),hair,Math.cos(a)*.25,2.05,Math.sin(a)*.25);cn.rotation.set(Math.sin(a)*.75,0,-Math.cos(a)*.75)}
B(new THREE.ConeGeometry(.17,.7,6),hair,0,2.22,0);
for(const sx of[-1,0,1]){const bg=B(new THREE.ConeGeometry(.1,.34,5),hair,sx*.15,1.98,.32);bg.rotation.x=2.5}
const hb=B(new THREE.TorusGeometry(.355,.04,6,20),0xe0334c,0,1.9,0);hb.rotation.x=Math.PI/2;B(new THREE.BoxGeometry(.24,.13,.04),0xcfd6e6,0,1.9,.365);
const sw=piv(0,1.05,-.4);sw.rotation.z=.7;B(new THREE.BoxGeometry(.1,1.15,.03),0xdfe6f5,0,.22,0,sw);B(new THREE.BoxGeometry(.32,.06,.07),0xffc94a,0,-.38,0,sw);B(new THREE.CylinderGeometry(.045,.045,.32,6),0x5a2a1a,0,-.58,0,sw);
g.userData={legL,legR,armL,armR,tail};g.scale.setScalar(1.25);mergeGroup(g);return g}

function monster(nm,k,colOv,boss){const h=hsh(nm),ri={C:0,R:1,E:2,L:3,M:4}[k]||0,g=new THREE.Group();
const col=colOv!=null?new THREE.Color(colOv).offsetHSL(((h%30)-15)/360,0,((h>>3)%10-5)/100):new THREE.Color().setHSL((h%360)/360,.62,.5);
const dk=col.clone().multiplyScalar(.6),lt=col.clone().offsetHSL(0,-.1,.25);
const B=(geo,c,x,y,z)=>mesh(geo,M(c),x,y,z,g);
const type=h%3;
const bd=B(new THREE.SphereGeometry(.6,16,12),col,0,.8,0);bd.scale.set(type===2?1.2:1,type===1?1.15:.9,1.05);
const bl=B(new THREE.SphereGeometry(.45,12,10),lt,0,.75,.3);bl.scale.set(1,.9,.6);
const hy=type===1?1.62:1.5;
B(new THREE.SphereGeometry(.5,16,12),col,0,hy,.05);
for(const sx of[-1,1]){B(new THREE.SphereGeometry(.16,10,8),0xffffff,sx*.2,hy+.08,.44);
 mesh(new THREE.SphereGeometry(.08,8,6),(ri>=2||boss)?ME(0xff2244,0xaa0011):M(0x111111),sx*.2,hy+.08,.57,g);
 const ar=B(new THREE.CylinderGeometry(.1,.08,.5,8),col,sx*.66,.95,.1);ar.rotation.z=sx*.5;B(new THREE.SphereGeometry(.15,8,6),dk,sx*.88,.72,.1);
 for(let j=-1;j<=1;j++){const cl=B(new THREE.ConeGeometry(.035,.13,4),0xfff0c0,sx*.9+j*.06,.6,.2);cl.rotation.x=Math.PI}
 B(new THREE.CylinderGeometry(.16,.18,.35,8),dk,sx*.28,.2,0);const ft=B(new THREE.SphereGeometry(.22,8,6),dk,sx*.28,.07,.1);ft.scale.set(1,.5,1.3)}
B(new THREE.BoxGeometry(.3,.06,.04),0x3a0a14,0,hy-.18,.46);
if(h%2||ri>=2||boss)for(const sx of[-1,1]){const fg=B(new THREE.ConeGeometry(.05,.17,5),0xffffff,sx*.1,hy-.25,.46);fg.rotation.x=Math.PI}
const hn=boss?4:ri===0?(h%2)*2:ri>=3?4:2;
for(let i=0;i<hn;i++){const sx=i%2?1:-1,big=i<2?1:.6,c=B(new THREE.ConeGeometry(.11*big,(.3+.1*ri+(boss?.3:0))*big,6),0xfff0c0,sx*(.26+(i>1?.14:0)),hy+.45-(i>1?.1:0),0);c.rotation.z=-sx*(.35+(i>1?.45:0))}
if(h%3===0)for(const sx of[-1,1]){const e=B(new THREE.ConeGeometry(.13,.4,5),col,sx*.5,hy+.25,0);e.rotation.z=-sx*1.1}
for(let i=0;i<3;i++)B(new THREE.SphereGeometry(.2-i*.05,8,6),col,0,.45+i*.1,-.6-i*.22);
for(let i=0;i<3;i++){const a=((h>>(i*3))%12)/12*6.283,s=B(new THREE.SphereGeometry(.12,8,6),dk,Math.cos(a)*.45,.85+i*.14,-.25+Math.sin(a)*.15);s.scale.set(1,1,.5)}
if(ri>=2||boss){B(new THREE.ConeGeometry(.12,.35,5),0xfff0c0,0,.7,-1.25).rotation.x=-1.9;
 for(let i=0;i<3;i++){const c=B(new THREE.ConeGeometry(.12,.35,5),dk,0,hy-.25-i*.28,-.5-i*.04);c.rotation.x=-1.2}}
let wings=null;
if(ri>=3){wings=[];for(const sx of[-1,1]){const wg=new THREE.Group();wg.position.set(sx*.3,1.2,-.4);g.add(wg);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1),new THREE.MeshLambertMaterial({color:dk,side:THREE.DoubleSide}));m.position.x=sx*.75;m.castShadow=true;wg.add(m);wings.push(wg)}}
if(ri===4){mesh(new THREE.TorusGeometry(.35,.05,6,20),ME(0xffd86b,0x886600),0,hy+.9,0,g).rotation.x=Math.PI/2;
 const au=new THREE.Mesh(new THREE.SphereGeometry(1.4,16,12),new THREE.MeshBasicMaterial({color:0xff5c6c,transparent:true,opacity:.13,depthWrite:false}));au.position.y=1;g.add(au)}
if(boss){const cr=new THREE.Group();cr.position.set(0,hy+.48,0);g.add(cr);mesh(new THREE.CylinderGeometry(.3,.3,.15,12,1,true),ME(0xffc94a,0x664400),0,0,0,cr);for(let i=0;i<5;i++){const a=i/5*6.283;mesh(new THREE.ConeGeometry(.07,.22,4),ME(0xffc94a,0x664400),Math.cos(a)*.3,.17,Math.sin(a)*.3,cr)}}
g.userData.wings=wings;mergeGroup(g);return g}

// ================== mundo / cenário ==================
const env=new THREE.Group();sc.add(env);
let portals=[],star=null,anims=[],pts=null;
function skyTex(top,bot){const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,top);gr.addColorStop(.6,bot);gr.addColorStop(1,bot);x.fillStyle=gr;x.fillRect(0,0,4,256);return new THREE.CanvasTexture(c)}
function free(x,z,pad){return FIX.every(f=>Math.hypot(x-f.x,z-f.z)>6.5+pad)&&Math.hypot(x,z-18)>7+pad&&!(Math.abs(x)<2.6+pad&&z>-46&&z<12)&&Math.hypot(x,z+42)>5+pad&&Math.hypot(x+42,z-8)>5+pad&&!(z<0&&Math.abs(x)<2.6+pad)}
function place(n,r0,r1,fn,pad=1){let i=0,t=0;while(i<n&&t++<n*40){const a=Math.random()*6.283,r=rnd(r0,r1),x=Math.cos(a)*r,z=Math.sin(a)*r;if(r<54&&!free(x,z,pad))continue;const o=mergeGroup(fn(x,z));o.traverse(m=>{if(m.isMesh&&r>54)m.castShadow=false});o.position.x=x;o.position.z=z;env.add(o);i++}}
const faceIn=(o,x,z)=>{o.rotation.y=Math.atan2(-x,-z);return o};
const G=()=>new THREE.Group();
function pine(s=1,c=0x2f7a3a){const g=G();mesh(new THREE.CylinderGeometry(.25*s,.35*s,1.6*s,7),M(0x6b4423),0,.8*s,0,g);for(let i=0;i<3;i++)mesh(new THREE.ConeGeometry((1.8-i*.45)*s,(2-i*.3)*s,8),MF(new THREE.Color(c).offsetHSL(0,0,i*.04)),0,(1.9+i*1.05)*s,0,g);return g}
function roundTree(s=1,c=0x3f9a4a){const g=G();mesh(new THREE.CylinderGeometry(.25*s,.38*s,2*s,7),M(0x6b4423),0,s,0,g);for(let i=0;i<4;i++){const a=i/4*6.283;mesh(new THREE.DodecahedronGeometry((1.1+Math.random()*.3)*s),MF(new THREE.Color(c).offsetHSL(0,0,(Math.random()-.5)*.08)),Math.cos(a)*.7*s,(2.6+Math.random()*.6)*s,Math.sin(a)*.7*s,g)}mesh(new THREE.DodecahedronGeometry(1.2*s),MF(c),0,3.4*s,0,g);return g}
function house(wall,roof){const g=G(),w=rnd(3.5,5),d=rnd(3.5,4.5),h=rnd(2.6,3.4);mesh(new THREE.BoxGeometry(w,h,d),M(wall),0,h/2,0,g);const r=mesh(new THREE.ConeGeometry(Math.max(w,d)*.78,1.9,4),MF(roof),0,h+.95,0,g);r.rotation.y=Math.PI/4;mesh(new THREE.BoxGeometry(.9,1.5,.1),M(0x5a3a22),0,.75,d/2+.01,g);for(const sx of[-1,1])mesh(new THREE.BoxGeometry(.7,.6,.1),ME(0xffe8a0,0x553a00),sx*w*.3,h*.62,d/2+.01,g);return g}
function rock(s=1,c=0x8a8a92){const g=G(),m=mesh(new THREE.DodecahedronGeometry(s),MF(c),0,s*.35,0,g);m.rotation.set(Math.random()*3,Math.random()*3,0);m.scale.y=rnd(.6,1);return g}
function tuft(c){const g=G();for(let i=0;i<3;i++){const b=mesh(new THREE.ConeGeometry(.08,rnd(.4,.7),4),M(c),rnd(-.15,.15),.25,rnd(-.15,.15),g);b.rotation.z=rnd(-.3,.3);b.castShadow=false}return g}
function flower(c){const g=G();mesh(new THREE.CylinderGeometry(.03,.03,.5,4),M(0x3f8f3f),0,.25,0,g).castShadow=false;g.userData.noShadow=1;mesh(new THREE.SphereGeometry(.14,8,6),M(c),0,.52,0,g);mesh(new THREE.SphereGeometry(.07,6,4),M(0xffe066),0,.56,.08,g);return g}
function palm(){const g=G();let y=0,x=0;const lean=rnd(.1,.25);for(let i=0;i<6;i++){mesh(new THREE.CylinderGeometry(.28-i*.025,.32-i*.025,.9,7),MF(0x8a6a3a),x,y+.45,0,g);y+=.85;x+=lean*i*.25}for(let i=0;i<7;i++){const a=i/7*6.283,l=new THREE.Group();l.position.set(x,y+.1,0);l.rotation.y=a;g.add(l);const lf=mesh(new THREE.BoxGeometry(.5,.06,2.4),MF(0x2f9a45),0,0,1.2,l);lf.rotation.x=.45}for(let i=0;i<3;i++)mesh(new THREE.SphereGeometry(.2,8,6),M(0x6b4a2a),x+Math.cos(i*2)*.25,y-.15,Math.sin(i*2)*.25,g);return g}
function barrel(){const g=G();mesh(new THREE.CylinderGeometry(.5,.5,1.1,12),M(0x8a5a2a),0,.55,0,g);for(const y of[.2,.9]){const r=mesh(new THREE.TorusGeometry(.51,.04,4,16),M(0x444444),0,y,0,g);r.rotation.x=Math.PI/2}return g}
function crate(){const g=G(),s=rnd(.8,1.1);mesh(new THREE.BoxGeometry(s,s,s),M(0xa87a42),0,s/2,0,g).rotation.y=Math.random();return g}
function ship(){const g=G();mesh(new THREE.BoxGeometry(4,1.8,11),MF(0x6b3f1f),0,.6,0,g);mesh(new THREE.BoxGeometry(4.2,.3,11.2),MF(0x4a2a12),0,1.55,0,g);mesh(new THREE.CylinderGeometry(.18,.22,9,8),M(0x5a3a1a),0,6,0,g);const sl=mesh(new THREE.PlaneGeometry(5,4),new THREE.MeshLambertMaterial({color:0xf4efe0,side:THREE.DoubleSide}),0,6.5,.3,g);sl.rotation.y=Math.PI/2;mesh(new THREE.BoxGeometry(.05,.9,1.4),M(0x111111),0,10.6,.7,g);mesh(new THREE.SphereGeometry(.2,8,6),M(0xffffff),.04,10.7,.7,g);return g}
function dome(){const g=G(),r=rnd(2.2,3.2);mesh(new THREE.SphereGeometry(r,20,12,0,6.283,0,Math.PI/2),M(0xf4f0e8),0,0,0,g);mesh(new THREE.CylinderGeometry(r*1.02,r*1.02,.25,20),M(0xd9c9a8),0,.12,0,g);mesh(new THREE.CircleGeometry(.45,14),ME(0x8fd8ff,0x224466),0,r*.55,r*.84,g).rotation.x=-.5;mesh(new THREE.BoxGeometry(1,1.4,.2),M(0x6a6a7a),0,.7,r-.05,g);return g}
function crystal(c,s=1){const g=G();for(let i=0;i<3;i++){const m=mesh(new THREE.OctahedronGeometry((.5+Math.random()*.4)*s),ME(c,new THREE.Color(c).multiplyScalar(.45).getHex()),rnd(-.4,.4)*s,(.6+i*.2)*s,rnd(-.4,.4)*s,g);m.scale.y=2;m.rotation.z=rnd(-.4,.4)}return g}
function grave(){const g=G(),c=0x9a9aa8;mesh(new THREE.BoxGeometry(.9,1.2,.25),MF(c),0,.6,0,g);mesh(new THREE.CylinderGeometry(.45,.45,.25,12,1,false,0,Math.PI),MF(c),0,1.2,0,g).rotation.set(Math.PI/2,0,Math.PI/2);mesh(new THREE.BoxGeometry(1.2,.15,1.5),M(0x4a4a58),0,.07,.5,g);g.rotation.z=rnd(-.1,.1);return g}
function lantern(c=0xffd27a){const g=G();mesh(new THREE.CylinderGeometry(.08,.1,2.4,6),M(0x2a2a2a),0,1.2,0,g);mesh(new THREE.BoxGeometry(.5,.6,.5),ME(c,new THREE.Color(c).multiplyScalar(.7).getHex()),0,2.6,0,g);mesh(new THREE.ConeGeometry(.45,.35,4),M(0x2a2a2a),0,3.05,0,g).rotation.y=Math.PI/4;return g}
function deadTree(c=0x3a3036){const g=G();mesh(new THREE.CylinderGeometry(.2,.4,3.6,6),MF(c),0,1.8,0,g);for(let i=0;i<4;i++){const b=mesh(new THREE.CylinderGeometry(.06,.13,1.6,5),MF(c),0,0,0,g);const a=i/4*6.283+Math.random();b.position.set(Math.cos(a)*.6,2.4+i*.35,Math.sin(a)*.6);b.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9)}return g}
function torii(){const g=G(),r=0xd8323a;for(const sx of[-1,1])mesh(new THREE.CylinderGeometry(.28,.32,5,10),M(r),sx*2.2,2.5,0,g);mesh(new THREE.BoxGeometry(6.4,.45,.6),M(0x222222),0,5.2,0,g);mesh(new THREE.BoxGeometry(5.2,.3,.4),M(r),0,4.2,0,g);mesh(new THREE.BoxGeometry(.3,1,.35),M(r),0,4.7,0,g);return g}
function flame(c){const g=G();mesh(new THREE.CylinderGeometry(.5,.6,.6,8),M(0x2a2a30),0,.3,0,g);const f=new THREE.Mesh(new THREE.ConeGeometry(.4,1.2,8),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85}));f.position.y=1.15;g.add(f);const f2=new THREE.Mesh(new THREE.ConeGeometry(.22,.8,8),MB(0xffffff));f2.position.y=1;g.add(f2);const ph=Math.random()*6;anims.push(t=>{const s=1+Math.sin(t*12+ph)*.12;f.scale.set(s,1+Math.sin(t*9+ph)*.2,s)});return g}

function build(){
for(const c of [...env.children]){env.remove(c);disposeTree(c)}
portals=[];anims=[];pts=null;star=null;
const W=WORLDS[S.world],q=S.cfg.q,dens=q==='baixa'?.5:1;
const sky=new THREE.Mesh(new THREE.SphereGeometry(450,24,16),new THREE.MeshBasicMaterial({map:skyTex(W.sky,W.fog),side:THREE.BackSide,fog:false,depthWrite:false}));env.add(sky);
sc.background=new THREE.Color(W.fog);sc.fog=new THREE.Fog(W.fog,90,300);
hemi.intensity=.58*W.lt;sun.intensity=.78*W.lt;hemi.groundColor=new THREE.Color(W.gr2);
// chão principal com variação de cor
const gg=new THREE.RingGeometry(.01,53,72,22),pos=gg.attributes.position,cols=[],base=new THREE.Color(W.gr);
for(let i=0;i<pos.count;i++){const c=base.clone().offsetHSL(0,0,(Math.random()-.5)*.06);cols.push(c.r,c.g,c.b)}
gg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
const gm=new THREE.Mesh(gg,new THREE.MeshLambertMaterial({vertexColors:true}));gm.rotation.x=-Math.PI/2;gm.receiveShadow=true;env.add(gm);
// chão de fora (água no mundo dos piratas)
const isSea=W.d==='mar';
const outer=new THREE.Mesh(new THREE.RingGeometry(53,420,72,3),isSea?new THREE.MeshLambertMaterial({color:W.gr2,transparent:true,opacity:.92}):new THREE.MeshLambertMaterial({color:W.gr2}));
outer.rotation.x=-Math.PI/2;outer.position.y=isSea?-.25:-.02;outer.receiveShadow=true;env.add(outer);
if(isSea){anims.push(t=>{outer.position.y=-.3+Math.sin(t*.8)*.08});const foam=new THREE.Mesh(new THREE.RingGeometry(52.5,54,72),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}));foam.rotation.x=-Math.PI/2;foam.position.y=.02;env.add(foam);anims.push(t=>{foam.material.opacity=.35+Math.sin(t*1.5)*.25})}
// praça da estrela e caminho
const plaza=mesh(new THREE.CylinderGeometry(6.5,6.8,.16,40),M(new THREE.Color(W.gr).lerp(new THREE.Color(0xbfb6a8),.6)),0,.08,18,env);plaza.castShadow=false;
const pr=mesh(new THREE.TorusGeometry(6.6,.18,6,48),M(0xffc94a),0,.17,18,env);pr.rotation.x=Math.PI/2;pr.castShadow=false;
for(let z=-38;z<=11;z+=2.3){if(Math.abs(z-18)<7.5)continue;const s=mesh(new THREE.CylinderGeometry(rnd(.8,1.1),rnd(.9,1.2),.12,7),MF(new THREE.Color(W.gr).lerp(new THREE.Color(0xbfb6a8),.55)),rnd(-.4,.4),.06,z,env);s.castShadow=false}
// borda da arena
for(let i=0;i<48;i++){const a=i/48*6.283;if(Math.abs(Math.cos(a))<.08)continue;const r=rock(rnd(.7,1.1),new THREE.Color(W.gr2).lerp(new THREE.Color(0x8a8a92),.6));r.position.set(Math.cos(a)*53,0,Math.sin(a)*53);env.add(r)}
// montanhas / ilhas ao longe
for(let i=0;i<(isSea?10:30);i++){const a=Math.random()*6.283,r=rnd(isSea?110:85,isSea?220:150),h=isSea?rnd(4,10):rnd(12,34),m=mesh(new THREE.ConeGeometry(rnd(isSea?8:9,isSea?16:20),h,7),MF(isSea?new THREE.Color(0x3f9a55):new THREE.Color(W.gr2).offsetHSL(0,0,rnd(-.08,.06))),Math.cos(a)*r,h/2-1,Math.sin(a)*r,env);m.castShadow=false;if(!isSea&&h>24){const cap=mesh(new THREE.ConeGeometry(m.geometry.parameters.radius*.33,h*.33,7),MF(W.d==='almas'||W.d==='feitico'?0x8a7aa0:0xffffff),m.position.x,h-1-h*.165,m.position.z,env);cap.castShadow=false}}
// decoração temática
const D=W.d,n=k=>Math.round(k*dens);
if(D==='folha'){
 place(n(18),42,51,()=>pine(rnd(1,1.5)),2);place(n(10),42,51,()=>roundTree(rnd(.9,1.2)),2);
 place(8,58,72,(x,z)=>faceIn(house(0xe8d8b8,0x8a3a2a),x,z),3);place(n(14),56,80,()=>pine(rnd(1.3,2)),2);
 place(n(60),3,50,()=>tuft(0x3f8f45),.5);place(n(34),3,50,()=>flower([0xff6b9a,0xffffff,0xffd23a,0xa66bff][Math.random()*4|0]),.5);place(n(8),10,48,()=>rock(rnd(.5,1)),1);
}else if(D==='esfera'){
 place(8,58,74,(x,z)=>faceIn(dome(),x,z),4);place(n(16),40,51,()=>rock(rnd(1.2,2.4),0xb98a4a),2);
 place(n(14),10,50,()=>crystal(0x6fd8ff),1);place(n(40),3,50,()=>tuft(0xa8963a),.5);place(n(10),56,90,()=>roundTree(rnd(1,1.4),0x6fbf5a),2);
 for(let i=0;i<n(8);i++){const r=rock(rnd(1.5,3),0xb98a4a),a=Math.random()*6.283,d=rnd(20,60);r.position.set(Math.cos(a)*d,rnd(14,26),Math.sin(a)*d);env.add(r);const ph=Math.random()*6,y0=r.position.y;anims.push(t=>{r.position.y=y0+Math.sin(t*.7+ph)*.8;r.rotation.y=t*.1+ph})}
}else if(D==='mar'){
 place(n(18),43,51,()=>palm(),2);place(n(10),12,48,()=>barrel(),1);place(n(10),12,48,()=>crate(),1);place(n(12),4,50,()=>rock(rnd(.3,.6),0xf0e6d0),.5);
 for(let i=0;i<2;i++){const s=ship(),a=i?2.2:-1,d=rnd(78,95);s.position.set(Math.cos(a)*d,-.3,Math.sin(a)*d);s.rotation.y=a;env.add(s);anims.push(t=>{s.rotation.z=Math.sin(t*.9+i)*.05;s.position.y=-.3+Math.sin(t*.8+i)*.15})}
}else if(D==='almas'){
 place(n(14),42,51,()=>deadTree(),2);place(n(22),14,49,(x,z)=>faceIn(grave(),x,z),1);place(n(12),12,50,()=>lantern(0x9fd0ff),1);place(n(30),3,50,()=>tuft(0x5a6a5a),.5);
 for(let i=0;i<40;i++){const a=i/40*6.283,w=mesh(new THREE.BoxGeometry(9,6,1.5),M(0xeae6dc),Math.cos(a)*64,3,Math.sin(a)*64,env);w.rotation.y=-a+Math.PI/2;const rf=mesh(new THREE.BoxGeometry(9.4,.5,2.2),M(0x3a3a4a),w.position.x,6.2,w.position.z,env);rf.rotation.y=w.rotation.y}
 const moon=new THREE.Mesh(new THREE.SphereGeometry(14,24,16),new THREE.MeshBasicMaterial({color:0xf4f2e0,fog:false}));moon.position.set(-120,140,-260);env.add(moon);
}else if(D==='feitico'){
 place(6,44,50,(x,z)=>faceIn(torii(),x,z),4);place(n(16),12,50,()=>crystal(0xc65cff,rnd(.8,1.4)),1);place(n(10),12,50,()=>flame(0xb04aff),1);
 place(n(12),42,51,()=>deadTree(0x2a1e30),2);place(n(10),58,76,(x,z)=>faceIn(house(0x3a2a44,0x1e1428),x,z),3);place(n(30),3,50,()=>tuft(0x6a4a7a),.5);
}
// nuvens
if(D!=='almas'){const cr=G();env.add(cr);for(let i=0;i<n(10);i++){const c=G(),a=Math.random()*6.283,d=rnd(30,140);for(let j=0;j<4;j++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(2,3.6)),MF(0xffffff));m.position.set(j*2.4-3.6,rnd(-.5,.8),rnd(-1,1));c.add(m)}c.position.set(Math.cos(a)*d,rnd(34,48),Math.sin(a)*d);c.rotation.y=Math.random()*6;cr.add(c)}anims.push((t,dt)=>{cr.rotation.y+=dt*.008})}
// partículas no ar
{const cnt=n(240),geo=new THREE.BufferGeometry(),p=new Float32Array(cnt*3);for(let i=0;i<cnt;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*55;p[i*3]=Math.cos(a)*r;p[i*3+1]=rnd(.5,22);p[i*3+2]=Math.sin(a)*r}geo.setAttribute('position',new THREE.BufferAttribute(p,3));
 pts=new THREE.Points(geo,new THREE.PointsMaterial({color:W.pc,size:.3,transparent:true,opacity:.85,depthWrite:false}));env.add(pts);
 const vy=D==='folha'?-.7:D==='mar'?.2:.6;anims.push((t,dt)=>{const a=pts.geometry.attributes.position;for(let i=0;i<cnt;i++){let y=a.array[i*3+1]+vy*dt;if(y>22)y=.5;if(y<.3)y=22;a.array[i*3+1]=y;a.array[i*3]+=Math.sin(t+i)*dt*.3}a.needsUpdate=true})}
// estrela e portais
mkStar(0,18);mkPortal(1,0,-42);mkPortal(-1,-42,8);mkZones();
}

function mkZones(){const W=WORLDS[S.world];
CAMPS.forEach(c=>{const T=TIERS[c.r],col=hexN(T.c),g=G();
 if(c.r<4){return }else{const R=c.r===5?7:5.5;
  for(let i=0;i<8;i++){const a=i/8*6.283;mesh(new THREE.ConeGeometry(.35,c.r===5?2.4:1.6,6),MF(0x3a3040),Math.cos(a)*(R+.8),c.r===5?1.2:.8,Math.sin(a)*(R+.8),g)}
  if(c.r===5)for(const sx of[-1,1]){const fl=flame(0xff5a2a);fl.position.set(sx*(R+1.8),0,0);g.add(fl)}
  const lb=textSprite(c.r===5?'☠️ Arena do Boss':'⚠️ Mini boss',T.c,.9);lb.position.set(0,.8,R+1.2);g.add(lb)}
 mergeGroup(g);g.position.set(c.x,0,c.z);env.add(g)})}
function mkStar(x,z){const g=G(),sh=new THREE.Shape();
for(let i=0;i<10;i++){const r=i%2?.9:2,a=Math.PI/2+i*Math.PI/5,px=Math.cos(a)*r,py=Math.sin(a)*r;if(i)sh.lineTo(px,py);else sh.moveTo(px,py)}
const geo=new THREE.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:1});geo.translate(0,0,-.3);
const st=mesh(geo,new THREE.MeshLambertMaterial({color:0xffc94a,emissive:0x664400}),0,3.6,0,g);
const base=mesh(new THREE.CylinderGeometry(2.2,2.6,.5,24),M(0xffd86b),0,.4,0,g);
const glow=new THREE.Mesh(new THREE.RingGeometry(2.8,3.4,40),new THREE.MeshBasicMaterial({color:0xffc94a,transparent:true,opacity:.5,side:THREE.DoubleSide}));glow.rotation.x=-Math.PI/2;glow.position.y=.2;g.add(glow);
const sp=G();g.add(sp);for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.18),MB(0xfff3b0));const a=i/8*6.283;m.position.set(Math.cos(a)*2.8,3+Math.sin(i)*.8,Math.sin(a)*2.8);sp.add(m)}
const lb=textSprite('⭐ '+STAR.n+' · '+fmt(starCost())+' 🪙','#ffe9a8',1.1);lb.position.y=7;g.add(lb);
g.position.set(x,0,z);env.add(g);star={x,z,st,base,g};
anims.push((t,dt)=>{starBoost=Math.max(0,starBoost-dt);st.userData.ry=(st.userData.ry||0)+dt*(1.5+starBoost*14);st.rotation.y=st.userData.ry;st.position.y=3.6+Math.sin(t*2.5)*.25;sp.rotation.y=-t*.8;glow.material.opacity=.35+Math.sin(t*3)*.2})}

function mkPortal(dir,x,z){const to=S.world+dir;if(to<0||to>=WORLDS.length)return;
const w=WORLDS[to],g=G(),col=new THREE.Color(w.sky),cost=portalCost(to);
const ring=mesh(new THREE.TorusGeometry(3.2,.42,10,40),new THREE.MeshLambertMaterial({color:col,emissive:col.clone().multiplyScalar(.4)}),0,3.7,0,g);
const disc=new THREE.Mesh(new THREE.CircleGeometry(3,40),new THREE.MeshBasicMaterial({color:new THREE.Color(w.gr),transparent:true,opacity:.75,side:THREE.DoubleSide}));disc.position.y=3.7;g.add(disc);
const sw=new THREE.Mesh(new THREE.RingGeometry(1,2.6,32,1,0,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,side:THREE.DoubleSide}));sw.position.set(0,3.7,.02);g.add(sw);
mesh(new THREE.CylinderGeometry(3.6,3.9,.35,32),M(0x8a8a9a),0,.17,0,g);
for(const sx of[-1,1]){mesh(new THREE.BoxGeometry(.7,7.6,.7),MF(0x6a6a7a),sx*3.9,3.8,0,g);mesh(new THREE.OctahedronGeometry(.5),ME(col.getHex(),col.clone().multiplyScalar(.5).getHex()),sx*3.9,8,0,g)}
const t1=(dir>0?'➜ ':'⬅ ')+w.n,lb=textSprite(t1,'#ffffff',1.1);lb.position.y=9.3;g.add(lb);
const lb2=textSprite(cost?'🔒 '+fmt(cost)+' 🪙':(dir>0?'Liberado':'Voltar'),cost?'#ffc94a':'#8affb0',1);lb2.position.y=8.2;g.add(lb2);
g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-z);env.add(g);portals.push({x,z,to,cost});
anims.push(t=>{ring.rotation.z=t;sw.rotation.z=-t*2;disc.material.opacity=.6+Math.sin(t*3)*.15})}

// ================== jogador ==================
const P=G();sc.add(P);let HB=hero(S.cfg.color);P.add(HB);let myLb=null;
function setMyLabel(){if(myLb){P.remove(myLb);disposeSprite(myLb)}myLb=textSprite(S.cfg.name,S.cfg.color,.75);myLb.position.y=3.4/1;myLb.visible=S.cfg.names;P.add(myLb)}
function setMyColor(){P.remove(HB);disposeTree(HB);HB=hero(S.cfg.color);P.add(HB);setMyLabel()}
setMyLabel();
const me={x:0,z:30,tx:0,tz:30};P.rotation.y=Math.PI;
let camYaw=0,camPitch=.95,camDist=26,camDistT=26;const camT={x:0,z:30};

// ================== inimigos ==================
const eRoot=G();sc.add(eRoot);
const enemies=new Map(),done=new Set();
const barBg=keepM(new THREE.SpriteMaterial({color:0x000000,opacity:.6,transparent:true,depthTest:false}));
let killCount=0,spawnT=.3;
const TIERS=[{n:'Muito fácil',m:1,s:1.15,c:'#a8ffc0',xp:1,rr:'C'},{n:'Fácil',m:3,s:1.35,c:'#4cd97a',xp:2,rr:'C'},{n:'Médio',m:8,s:1.6,c:'#ffd23a',xp:3,rr:'R'},{n:'Difícil',m:20,s:1.9,c:'#ff8a3a',xp:5,rr:'E'},{n:'Mini boss',m:80,s:2.6,c:'#ff5cd6',xp:15,rr:'L'},{n:'Boss',m:300,s:3.5,c:'#ff4a4a',xp:40,rr:'M'}];
const CAMPS=[{r:0,x:12,z:20,n:3},{r:1,x:-24,z:10,n:3},{r:2,x:17,z:-6,n:3},{r:3,x:-10,z:-24,n:3},
 {r:4,x:-36,z:-12,n:1,k:0},{r:4,x:36,z:-12,n:1,k:1},{r:5,x:-24,z:-38,n:1,k:0}];
let slotT={};
const FIX=CAMPS;
const enemyHp=r=>Math.floor(40*3.8**S.world*TIERS[r].m*(1+Math.random()*.25));
const newId=()=>Math.random().toString(36).slice(2,8);
const hexN=c=>parseInt(c.slice(1),16);
function addEnemy(e){const W=WORLDS[S.world],r=Math.max(0,Math.min(5,e.r|0)),T=TIERS[r],g=G(),s=T.s,big=r>=4,k=Math.abs(e.k|0)%2;
const nm=r===5?W.bossN:r===4?W.mini[k]:W.en[r],em=r===5?W.boss:r===4?W.miniE[k]:W.e[r];
const body=monster(nm,T.rr,W.ec,big);body.scale.setScalar(s);body.rotation.y=Math.random()*6;g.add(body);
const bw=r===5?6.5:r===4?5:3,by=2.75*s+.3;
const lb=textSprite((r===5?'👑 ':'')+em+' '+nm+' · '+T.n,T.c,big?.85:.6);lb.position.y=by+.75;g.add(lb);
const bg=new THREE.Sprite(barBg),fg=new THREE.Sprite(new THREE.SpriteMaterial({color:hexN(T.c),depthTest:false}));
bg.center.set(0,.5);fg.center.set(0,.5);bg.scale.set(bw+.12,.42,1);bg.position.set(-bw/2-.06,by,0);fg.scale.set(bw,.3,1);fg.position.set(-bw/2,by,0);bg.renderOrder=6;fg.renderOrder=7;g.add(bg,fg);
g.position.set(e.x,0,e.z);eRoot.add(g);burst(e.x,1.2*s,e.z,hexN(T.c),big?22:10);
Object.assign(e,{r,k,b:big?1:0,max:Math.max(1,e.max||e.hp),o:g,body,fg,bw,s,ph:Math.random()*6,fl:0,hit:{},dead:false});g.userData.en=e;enemies.set(e.id,e);return e}
function removeEnemy(id){const e=enemies.get(id);if(!e)return;enemies.delete(id);eRoot.remove(e.o);disposeTree(e.o)}
const live=()=>{let n=0;for(const e of enemies.values())if(!e.dead)n++;return n};
function hostCamps(dt){CAMPS.forEach((c,ci)=>{for(let i=0;i<c.n;i++){const key=ci*10+i;let has=false;for(const e of enemies.values())if(e.slot===key){has=true;break}if(has)continue;
 if(slotT[key]==null)slotT[key]=c.r===5?8:c.r===4?3:.2+i*.25;slotT[key]-=dt;if(slotT[key]>0)continue;slotT[key]=c.r===5?45:c.r===4?20:4;
 const a=i/c.n*6.283+ci*1.3,rad=c.n>1?3.3:0,x=+(c.x+Math.cos(a)*rad).toFixed(1),z=+(c.z+Math.sin(a)*rad).toFixed(1),hp=enemyHp(c.r);
 const e=addEnemy({id:newId(),x,z,hp,max:hp,r:c.r,k:c.k||0});e.slot=key;
 if(c.r>=4&&!quiet&&!startOpen)toast(c.r===5?`👑 O boss ${WORLDS[S.world].bossN} apareceu na arena do fundo do mapa!`:'⚠️ Um mini boss apareceu!')}})}

// ================== efeitos ==================
const fx=[],coins=[],pops=[];
const sparkGeo=new THREE.BoxGeometry(.2,.2,.2);sparkGeo.userData={keep:true};
const coinGeo=new THREE.CylinderGeometry(.28,.28,.08,14);coinGeo.userData={keep:true};
let quiet=false;
function burst(x,y,z,col,n){if(quiet)return;for(let i=0;i<n;i++){const m=new THREE.Mesh(sparkGeo,MB(col));m.position.set(x,y,z);const a=Math.random()*6.283,u=rnd(2,7);m.userData={vx:Math.cos(a)*u,vy:rnd(3,9),vz:Math.sin(a)*u,l:rnd(.35,.8)};sc.add(m);fx.push(m)}}
function coinFly(x,z,n){if(quiet)return;for(let i=0;i<n;i++){const m=new THREE.Mesh(coinGeo,ME(0xffc94a,0x775500));m.position.set(x,1,z);m.rotation.x=Math.PI/2;m.userData={sx:x+rnd(-1.5,1.5),sz:z+rnd(-1.5,1.5),t:-i*.06};sc.add(m);coins.push(m)}}
function pop(x,y,z,t,c,h=.9){if(quiet)return;if(pops.length>40){const o=pops.shift();sc.remove(o.s);disposeSprite(o.s)}const s=textSprite(t,c,h);s.position.set(x,y,z);sc.add(s);pops.push({s,l:.9})}
let toastMsg='',toastT=0;
function toast(m){toastMsg=m;toastT=2.2}

// ================== ações ==================
function summon(){const c=starCost();if(S.coins<c)return null;S.coins-=c;
let t=0;for(const k in STAR.w)t+=STAR.w[k];let r=Math.random()*t,k='C';for(const q in STAR.w){if((r-=STAR.w[q])<=0){k=q;break}}
const W=WORLDS[S.world],l=W.roster[k][Math.random()*W.roster[k].length|0];
const b=lvBase(S.world),rr=Math.random(),lv=b+(rr<.6?0:rr<.9?1:2);
const f={id:S.uid++,k,nm:l[0],em:l[1],w:S.world,lv,ml:MAXLV,xp:0,q:Math.round((.9+Math.random()*.2)*100)/100};f.pw=pwOf(f);
S.inv.push(f);S.stars++;save();hud();return f}
let want=false;
let revealing=false,revT=null,starBoost=0;
function playReveal(f,isNew){revealing=true;starBoost=1.4;const el=$('#reveal'),rc=rcol(f.k);el.style.setProperty('--rc',rc);
 el.innerHTML='<div class="rv-rays"></div><div class="rv-star">⭐</div><p class="rv-tip">Abrindo estrela...</p>';el.hidden=false;
 const show=()=>{if(!revealing)return;el.innerHTML=`<div class="rv-rays on"></div><div class="rv-flash"></div><div class="rv-card"><div class="rv-em">${esc(f.em)}</div>${isNew?'<div class="rv-new">Novo!</div>':''}<div class="rv-nm" style="color:${rc}">${esc(f.nm)}</div><div class="rv-meta">${RAR[f.k].n} · Nv ${f.lv} · ⚔️ ${fmt(f.pw)}</div><p class="rv-tip">Clique para continuar</p></div>`;
  burst(star.x,4,star.z,RC[f.k],f.k==='C'?10:26);revT=setTimeout(endReveal,f.k==='C'||f.k==='R'?2200:3200)};
 revT=setTimeout(show,matchMedia('(prefers-reduced-motion: reduce)').matches?150:1400);el.onclick=()=>{clearTimeout(revT);if(el.querySelector('.rv-card'))endReveal();else show()}}
function endReveal(){clearTimeout(revT);revealing=false;$('#reveal').hidden=true;$('#reveal').innerHTML=''}
function doSummon(){if(!star||revealing)return;const owned=new Set(S.inv.map(q=>q.nm));const f=summon();
if(!f){pop(star.x,9,star.z,'Faltam '+fmt(starCost()-S.coins)+' 🪙','#ff8a8a');return}
if(!quiet&&!document.hidden)playReveal(f,!owned.has(f.nm));else{pop(star.x,9.2,star.z,f.em+' '+f.nm+' Nv '+f.lv,rcol(f.k),1.1)}
if(f.k!=='C'&&f.k!=='R')addChat('','',`Você tirou ${f.nm} (${RAR[f.k].n})!`,true);
toast(`${f.em} ${f.nm} (Nv ${f.lv}) foi para o inventário`)}
function tryPortal(p){const cost=p.to>S.unl?portalCost(p.to):0;
if(S.coins>=cost){S.coins-=cost;if(p.to>S.unl){S.unl=p.to;addChat('','',`Mundo liberado: ${WORLDS[p.to].n}!`,true)}enterWorld(p.to,p.to>S.world?1:-1)}
else{toast(`Portal bloqueado: faltam ${fmt(cost-S.coins)} 🪙`);const dd=Math.hypot(p.x,p.z)||1;me.x-=p.x/dd*5;me.z-=p.z/dd*5;me.tx=me.x;me.tz=me.z}}
function enterWorld(to,dir){S.world=to;for(const id of [...enemies.keys()])removeEnemy(id);done.clear();selId=null;want=false;pend={};lastEn=null;killCount=0;spawnT=.3;slotT={};
me.x=me.tx=0;me.z=me.tz=dir<0?-31:30;camT.x=me.x;camT.z=me.z;P.rotation.y=Math.PI;camYaw=0;
for(const o of others.values())disposeOther(o);others.clear();
fs.forEach(o=>o.g.position.set(me.x,0,me.z));since=Date.now();build();save();hud()}
let selId=null;
function nearestEnemy(r){let best=null,bd=r;for(const e of enemies.values()){if(e.dead)continue;const d=Math.hypot(e.o.position.x-me.x,e.o.position.z-me.z);if(d<bd){bd=d;best=e}}return best}
function targetNearest(){let best=null,bd=40;for(const e of enemies.values()){if(e.dead)continue;const d=Math.hypot(e.o.position.x-me.x,e.o.position.z-me.z);if(d<bd){bd=d;best=e}}if(best)selId=best.id;else toast('Nenhum inimigo por perto')}

// ================== multijogador ==================
let room=null,myPeer=null,since=Date.now(),lastEn=null,pend={},curHost={me:true},netWarn=false;
const myLabel=()=>myPeer||'me';
const others=new Map(),known=new Map(),miss=new Map();
function worldPeers(){if(!room)return[];return room.peers().filter(p=>okPeer(p)&&p.presence.w===S.world&&okN(p.presence.x)&&okN(p.presence.z))}
function hostInfo(){const os=worldPeers();if(!os.length)return{me:true};let best={s:since,p:myPeer||'',me:true};
for(const p of os){const s=okN(p.presence.since)?p.presence.since:0;if(s<best.s||(s===best.s&&p.peer<best.p))best={s,p:p.peer,me:false,peer:p}}return best}
function syncFromHost(list){if(!Array.isArray(list))return;const ids=new Set();
for(const it of list.slice(0,32)){if(!Array.isArray(it))continue;const[id,x,z,hp,max,r,k]=it;
 if(typeof id!=='string'||id.length>12||!okN(x)||!okN(z)||!okN(hp)||!okN(max)||Math.abs(x)>60||Math.abs(z)>60)continue;
 ids.add(id);if(done.has(id))continue;const e=enemies.get(id);
 if(!e)addEnemy({id,x,z,hp,max:Math.max(1,max),r:okN(r)?r:0,k:okN(k)?k:0});else{e.hp=hp;e.x=x;e.z=z}}
for(const id of [...enemies.keys()])if(!ids.has(id))removeEnemy(id)}
function applyDamage(id,dmg,who){const e=enemies.get(id);if(!e||e.dead)return;e.hp-=dmg;e.fl=.15;e.hit[who]=1;
if(e.hp<=0){e.dead=true;e.hp=0;e.deadT=1.5;killCount++;const d={w:S.world,id,x:e.x,z:e.z,max:e.max,r:e.r,by:Object.keys(e.hit).slice(0,16)};e.kd=d;
 if(room&&room.connected()&&worldPeers().length)room.emit('kill',d).catch(()=>handleKill(d,true));else handleKill(d,true)}}
function giveXp(n){for(const f of teamF()){if(f.lv>=f.ml)continue;f.xp+=n;let up=false;while(f.lv<f.ml&&f.xp>=xpNeed(f)){f.xp-=xpNeed(f);f.lv++;up=true}if(f.lv>=f.ml)f.xp=0;
 if(up){f.pw=pwOf(f);const o=fs.find(q=>q.f===f);if(o){pop(o.g.position.x,3.6,o.g.position.z,'⬆ Nv '+f.lv,'#7dff9a',.9);burst(o.g.position.x,1.5,o.g.position.z,0x7dff9a,12)}
 if(f.lv>=f.ml)addChat('','',`${f.nm} chegou ao nível máximo (${f.ml})!`,true)}}}
function handleKill(d,local){if(!d||d.w!==S.world||typeof d.id!=='string'||done.has(d.id))return;done.add(d.id);if(done.size>400)done.clear();
const e=enemies.get(d.id),x=e?e.o.position.x:(okN(d.x)?d.x:0),z=e?e.o.position.z:(okN(d.z)?d.z:0),max=e?e.max:(okN(d.max)?Math.min(d.max,1e13):0),r=e?e.r:(okN(d.r)?Math.max(0,Math.min(5,d.r|0)):0),b=r>=4;
if(e)removeEnemy(d.id);burst(x,b?3:1.5,z,WORLDS[S.world].ec,b?34:16);burst(x,b?3:1.5,z,0xffffff,b?12:6);
const by=Array.isArray(d.by)?d.by:[];const mine=by.includes(myLabel())||(local&&by.includes('me'));
if(mine&&max>0){const rw=Math.ceil(max*.3);S.coins+=rw;giveXp(TIERS[r].xp);pop(x,b?9:5,z,'+'+fmt(rw)+' 🪙','#ffc94a');coinFly(x,z,b?12:5);save();hud();if(b&&!quiet)addChat('','',`${TIERS[r].n} derrotado! +${fmt(rw)} 🪙`,true)}
if(selId===d.id)selId=null}
function flushHits(){const ks=Object.keys(pend);if(!ks.length||!room)return;const h=pend;pend={};
room.emit('hit',{w:S.world,h}).catch(err=>{if(err&&err.code==='not_permitted'&&!netWarn){netWarn=true;addChat('','','Sem permissão para atacar junto. Peça ao dono do jogo acesso para interagir.',true)}})}
function mkOther(col){const g=G(),h=hero(col);g.add(h);sc.add(g);const fg=G();sc.add(fg);return{g,h,fg,col,x:0,z:0,ry:0,nm:'',lb:null,fs:[],sig:'',tg:null,mv:0,tx:0,tz:0}}
function disposeOther(o){sc.remove(o.g);sc.remove(o.fg);disposeTree(o.g);disposeTree(o.fg)}
function findRoster(nm){for(const W of WORLDS)for(const k in W.roster)for(const c of W.roster[k])if(c[0]===nm)return c[1];return '❔'}
function syncOthers(dt,t){if(!room)return;const seen=new Set();
for(const p of room.peers()){if(!okPeer(p))continue;const pr=p.presence||{};if(pr.w!==S.world||!okN(pr.x)||!okN(pr.z))continue;seen.add(p.peer);
 const col=validColor(pr.c),nm=cleanName(pr.n);let o=others.get(p.peer);
 if(!o||o.col!==col){const ox=o?o.x:pr.x,oz=o?o.z:pr.z;if(o)disposeOther(o);o=mkOther(col);o.x=ox;o.z=oz;others.set(p.peer,o)}
 if(o.nm!==nm){if(o.lb){o.g.remove(o.lb);disposeSprite(o.lb)}o.lb=textSprite(nm,col,.75);o.lb.position.y=3.4;o.g.add(o.lb);o.nm=nm}
 o.lb.visible=S.cfg.names;
 const tm=Array.isArray(pr.tm)?pr.tm.slice(0,SLOTS).filter(a=>Array.isArray(a)&&typeof a[0]==='string'&&a[0].length<40&&RAR[a[1]]):[];const tlv=a=>okN(a[2])?Math.max(1,Math.min(99,a[2]|0)):1;const sig=tm.map(a=>a[0]+a[1]+tlv(a)).join('|');
 if(sig!==o.sig){o.sig=sig;for(const f of o.fs){o.fg.remove(f.g);disposeTree(f.g)}o.fs=tm.map(a=>{const m=mkFighterMesh({nm:a[0],k:a[1],em:findRoster(a[0]),lv:tlv(a)});m.g.position.set(o.x,0,o.z);o.fg.add(m.g);return{...m,cd:Math.random(),lg:0}})}
 o.tx=Math.max(-55,Math.min(55,pr.x));o.tz=Math.max(-55,Math.min(55,pr.z));o.ry=okN(pr.ry)?pr.ry:0;o.mv=pr.mv?1:0;o.tg=typeof pr.tg==='string'?pr.tg:null}
for(const[k,o]of others)if(!seen.has(k)){disposeOther(o);others.delete(k)}
for(const o of others.values()){o.x+=(o.tx-o.x)*Math.min(1,dt*10);o.z+=(o.tz-o.z)*Math.min(1,dt*10);o.g.position.set(o.x,o.mv?Math.abs(Math.sin(t*9))*.25:0,o.z);o.g.rotation.y=lerpAng(o.g.rotation.y,o.ry,Math.min(1,dt*10));
 const u=o.h.userData,w=o.mv?Math.sin(t*9)*.8:0;u.legL.rotation.x=w;u.legR.rotation.x=-w;u.armL.rotation.x=-w;u.armR.rotation.x=w;
 const tg=o.tg?enemies.get(o.tg):null;moveFighters(o.fs,tg&&!tg.dead?tg:null,o.x,o.z,o.g.rotation.y,dt,t,false)}}
function renderPlayers(){const el=$('#plist');if(!room){el.textContent='';return}
const ps=room.peers().filter(okPeer);
const now=new Map();for(const p of ps){const pr=p.presence||{};if(pr.n===undefined)continue;now.set(p.peer,cleanName(pr.n))}
for(const[k,n]of now){if(!known.has(k))addChat('','',`${n} entrou no jogo`,true);known.set(k,n);miss.delete(k)}
for(const[k,n]of [...known])if(!now.has(k)){const c=(miss.get(k)||0)+1;if(c>=6){addChat('','',`${n} saiu do jogo`,true);known.delete(k);miss.delete(k)}else miss.set(k,c)}
el.textContent='';if(!now.size)return;
const line=(t,c)=>{const s=document.createElement('span');s.textContent=t;s.style.color=c;el.append(s)};
line(`★ ${S.cfg.name} (você) · ${WORLDS[S.world].n}`,S.cfg.color);
for(const p of ps){const pr=p.presence||{};if(pr.n===undefined)continue;const w=WORLDS[pr.w]?WORLDS[pr.w].n:'?';line(`● ${cleanName(pr.n)}${p.guest?' (convidado)':''} · ${w}`,validColor(pr.c))}}
function addChat(name,col,text,sys){const d=document.createElement('div');d.className='cl';
if(sys){d.textContent=text;d.style.color='#ffd77a'}else{const b=document.createElement('b');b.textContent=name+': ';b.style.color=col;d.append(b,document.createTextNode(text))}
const c=$('#chat');c.append(d);while(c.children.length>6)c.firstChild.remove();setTimeout(()=>d.classList.add('old'),10000)}
function openChat(){const i=$('#chatIn');i.hidden=false;i.focus()}
$('#chatIn').addEventListener('keydown',e=>{e.stopPropagation();const i=e.target;
if(e.key==='Enter'){const t=i.value.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,120);i.value='';i.hidden=true;i.blur();if(!t)return;
 addChat(S.cfg.name,S.cfg.color,t);
 if(room&&room.connected())room.emit('chat',{n:S.cfg.name,c:S.cfg.color,t}).catch(()=>addChat('','','Mensagem não enviada.',true));
 else addChat('','','Ninguém online para receber a mensagem.',true)}
else if(e.key==='Escape'){i.value='';i.hidden=true;i.blur()}});
let lobby=null,lobbyReady=false,srv=null;
const okPeer=p=>!!srv&&p.kind==='viewer'&&!p.sameTab&&!!p.presence&&p.presence.ph===srv.ph;
function peerOk(label){if(!room)return false;const p=room.peers().find(q=>q.peer===label);return !!p&&(p.sameTab||okPeer(p))}
function setupRoom(r){
r.onPeers(ch=>{const m=ch.peers.find(p=>p.sameTab);if(m)myPeer=m.peer},()=>{});
r.on('hit',m=>{if(r!==room||!peerOk(m.peer))return;const d=m.data;if(!d||d.w!==S.world||!curHost.me||typeof d.h!=='object'||!d.h)return;
 for(const[id,v]of Object.entries(d.h).slice(0,12))if(okN(v)&&v>0)applyDamage(id,Math.min(v,1e13),m.peer)},()=>{});
r.on('kill',m=>{if(r!==room)return;const self=m.isMe&&m.sameTab;if(!self&&!peerOk(m.peer))return;handleKill(m.data,self)},()=>{});
r.on('chat',m=>{if(r!==room||m.sameTab||!peerOk(m.peer))return;const d=m.data||{};if(typeof d.t!=='string')return;addChat(cleanName(d.n),validColor(d.c),d.t.slice(0,120))},()=>{})}
async function joinServer(id,pw,create){if(!lobby)return 'Multijogador indisponível.';leaveServer();
 const ph=await phash(id,pw);let r;
 try{r=await lobby.join('afs-'+id)}catch(e){return e&&e.code==='not_permitted'?'Você não tem permissão para usar servidores aqui. Peça ao dono do jogo acesso para interagir.':'Não foi possível conectar. Tente de novo.'}
 await new Promise(res=>setTimeout(res,create?1200:3000));
 const ps=r.peers().filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence&&typeof p.presence.ph==='string');
 if(create&&ps.length){r.leave().catch(()=>{});return 'in_use'}
 if(!create){if(!ps.length){r.leave().catch(()=>{});return 'Servidor não encontrado. Confira o ID e se o seu amigo está com o jogo aberto.'}
  const jt=p=>okN(p.presence.j)?p.presence.j:9e15,old=ps.reduce((a,b)=>jt(b)<jt(a)?b:a);
  if(old.presence.ph!==ph){r.leave().catch(()=>{});return 'Senha incorreta.'}}
 srv={id,pw,ph,j:Date.now()};room=r;myPeer=null;setupRoom(r);return ''}
(async()=>{try{if(window.claude&&claude.use)lobby=await claude.use('room')}catch(e){lobby=null}lobbyReady=true;setTimeout(()=>updateStart(),0)})();

// ================== lutadores ==================
const fRoot=G();sc.add(fRoot);let fs=[];
function mkFighterMesh(f){const sz=f.k==='M'?1.5:f.k==='L'?1.3:f.k==='E'?1.12:1,g=G(),ch=monster(f.nm,f.k,null,false);ch.scale.setScalar(.85*sz);g.add(ch);
const ring=mesh(new THREE.TorusGeometry(.75*sz,.06,6,24),MB(RC[f.k]),0,.05,0,g);ring.rotation.x=Math.PI/2;ring.castShadow=false;
const ic=emoji(f.em,1.05);ic.position.y=2.5*sz;g.add(ic);const lt=textSprite('Nv '+(f.lv||1),rcol(f.k),.5);lt.position.y=2.5*sz+.85;g.add(lt);return{g,ch,sz,lvs:f.lv}}
function syncTeam(team){const kp={};fs=fs.filter(o=>{if(team.includes(o.f)&&o.lvs===o.f.lv)return true;kp[o.f.id]=[o.g.position.x,o.g.position.z,o.g.rotation.y];fRoot.remove(o.g);disposeTree(o.g);return false});
team.forEach(f=>{if(fs.some(q=>q.f===f))return;const m=mkFighterMesh(f),q=kp[f.id];if(q){m.g.position.set(q[0],0,q[1]);m.g.rotation.y=q[2]}else m.g.position.set(me.x,0,me.z);fRoot.add(m.g);fs.push({f,...m,cd:Math.random()*.5,lg:0})});
fs.sort((a,b)=>team.indexOf(a.f)-team.indexOf(b.f))}
function moveFighters(list,tg,px,pz,pry,dt,t,mine){const n=list.length;
list.forEach((o,i)=>{let hx,hz,face=null;
 if(tg){const ang=i/n*6.283+t*.4,rad=tg.s*1.15+1.6;hx=tg.o.position.x+Math.cos(ang)*rad;hz=tg.o.position.z+Math.sin(ang)*rad;face=Math.atan2(tg.o.position.x-o.g.position.x,tg.o.position.z-o.g.position.z)}
 else{const ang=pry+Math.PI+(i-(n-1)/2)*.55,rad=2.9+(i%2)*.7;hx=px+Math.sin(ang)*rad;hz=pz+Math.cos(ang)*rad}
 const dx=hx-o.g.position.x,dz=hz-o.g.position.z,dd=Math.hypot(dx,dz);
 if(dd>.05){const st=Math.min(dd,Math.max(10,dd*3)*dt);o.g.position.x+=dx/dd*st;o.g.position.z+=dz/dd*st;if(face===null&&dd>.3)face=Math.atan2(dx,dz)}
 if(face!==null)o.g.rotation.y=lerpAng(o.g.rotation.y,face,Math.min(1,dt*10));
 o.lg=Math.max(0,o.lg-dt);const lp=o.lg>0?Math.sin(o.lg/.2*Math.PI):0;
 o.g.position.y=(dd>.3?Math.abs(Math.sin(t*10+i))*.25:Math.sin(t*2+i)*.06)+lp*.7;o.ch.position.z=lp*.6;
 const wg=o.ch.userData.wings;if(wg){const a=Math.sin(t*8+i)*.4;wg[0].rotation.y=-(.6+a);wg[1].rotation.y=.6+a}
 o.cd-=dt;
 if(tg&&o.cd<=0&&Math.hypot(tg.o.position.x-o.g.position.x,tg.o.position.z-o.g.position.z)<tg.s*1.15+3){o.cd=.6+Math.random()*.1;o.lg=.2;if(mine)dealHit(tg,o.f)}})}
function dealHit(e,f){const crit=Math.random()<.1,dmg=Math.max(1,Math.round(f.pw*(.9+Math.random()*.2)*(crit?2:1)));
e.fl=.15;burst(e.o.position.x+rnd(-.5,.5),e.s*1.1,e.o.position.z+rnd(-.5,.5),crit?0xffd23a:0xffffff,crit?7:3);
if(S.cfg.dmg)pop(e.o.position.x+rnd(-1,1),(e.b?5.5:3)+Math.random(),e.o.position.z,(crit?'CRÍTICO ':'')+fmt(dmg),crit?'#ffd23a':'#ffffff',crit?1:.8);
if(curHost.me)applyDamage(e.id,dmg,myLabel());else pend[e.id]=(pend[e.id]||0)+dmg}

// ================== interface ==================
let modal=null,resetArm=false;
function hud(){$('#hC').textContent=fmt(S.coins);$('#hW').textContent=WORLDS[S.world].n;$('#hP').textContent=fmt(teamPow());if(pn)renderStar();if(modal==='inv')renderInv()}
function renderStar(){const W=WORLDS[S.world],t=Object.values(STAR.w).reduce((a,b)=>a+b,0),own=new Set(S.inv.map(f=>f.nm));
$('#spn').innerHTML=`<div style="font-weight:800;font-size:14px;color:#ffc94a">⭐ ${STAR.n} · ${fmt(starCost())} 🪙</div><div style="margin:2px 0 6px;color:#cfc8ff">Clique na estrela ou aperte E<br>Níveis ${lvBase(S.world)} a ${lvBase(S.world)+2} (sobem até ${MAXLV} lutando)</div>`+
Object.keys(RAR).flatMap(k=>W.roster[k].map(c=>{const p=STAR.w[k]/t*100/W.roster[k].length,o=own.has(c[0]);return `<div style="display:flex;align-items:center;gap:6px;padding:3px 0;border-top:1px solid #3a3377"><span style="font-size:22px;${o?'':'filter:brightness(0) invert(.55)'}">${esc(c[1])}</span><span style="flex:1;color:${o?rcol(k):'#9a93c8'}">${o?esc(c[0]):'???'}</span><b>${p<1?p.toFixed(2):p.toFixed(1)}%</b></div>`})).join('')}
function openModal(k){modal=k;resetArm=false;$('#modal').hidden=false;renderModal()}
function closeModal(){modal=null;$('#modal').hidden=true}
function renderModal(){if(modal==='inv')renderInv();else if(modal==='cfg')renderCfg();else if(modal==='lb')renderLb()}
// ================== ranking global ==================
let db=null,myUid=null,dbTried=false,lbSig='',lbWriteErr=false,lbTab='coins',lbRows=null,lbState='',lbReq=0;
const LB_TABS=[['coins','🪙 Moedas'],['time','⏱️ Tempo jogado'],['stars','⭐ Estrelas abertas']];
(async()=>{try{if(window.claude&&claude.use){const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(d&&u){const id=await u.id();if(id){db=d;myUid=id}}}}catch(e){db=null}dbTried=true;pushScore(true);if(modal==='lb')loadLb()})();
const fmtTime=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}h ${m}min`:m?`${m}min`:`${s}s`};
function pushScore(force){if(!db||!myUid||startOpen&&!force)return;
 const rec={n:S.cfg.name,c:S.cfg.color,coins:Math.floor(S.coins),time:Math.floor(S.play),stars:S.stars|0,w:S.world,t:Date.now()};
 const sig=JSON.stringify([rec.n,rec.c,rec.coins,Math.floor(rec.time/60),rec.stars,rec.w]);if(sig===lbSig&&!force)return;lbSig=sig;
 db.collection('scores').doc(myUid).set(rec).then(()=>{lbWriteErr=false},()=>{lbWriteErr=true;lbSig=''})}
setInterval(()=>pushScore(false),30000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pushScore(false)});
function loadLb(){if(!db){lbState=dbTried?'off':'wait';renderLb();return}
 const req=++lbReq,field=lbTab;lbRows=null;lbState='load';renderLb();
 const to=setTimeout(()=>{if(req===lbReq&&lbState==='load'){lbState='err';renderLb()}},10000);
 db.collection('scores').orderBy(field,'desc').limit(100).get().then(snap=>{clearTimeout(to);if(req!==lbReq)return;
  lbRows=snap.docs.map(d=>{const v=d.data()||{};return{me:d.id===myUid,n:cleanName(v.n),c:validColor(v.c),v:okN(v[field])?Math.max(0,v[field]):0,w:okN(v.w)&&WORLDS[v.w]?WORLDS[v.w].n:''}});lbState='ok';renderLb()},
  ()=>{clearTimeout(to);if(req===lbReq){lbState='err';renderLb()}})}
function renderLb(){const W=$('#win');
 let body='';
 if(lbState==='off')body='<p class="sm">O ranking global funciona quando o jogo é aberto no claude.ai com uma conta conectada. Aqui ele não está disponível.</p>';
 else if(lbState==='wait'||lbState==='load')body='<p class="sm">Carregando ranking...</p>';
 else if(lbState==='err')body='<p class="sm">Não foi possível carregar o ranking. Tente de novo.</p>';
 else if(lbRows){const meIn=lbRows.some(r=>r.me);
  body=lbRows.length?`<div class="lb">${lbRows.map((r,i)=>`<div class="lbr${r.me?' me':''}"><span class="rk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="nm" style="color:${r.c}">${esc(r.n)}${r.me?' (você)':''}<small>${esc(r.w)}</small></span><b>${lbTab==='time'?fmtTime(r.v):fmt(r.v)}</b></div>`).join('')}</div>`:'<p class="sm">Ninguém no ranking ainda. Jogue um pouco e volte aqui.</p>';
  if(lbRows.length&&!meIn)body+=`<p class="sm">Você está fora do top 100 nesta lista. Seu total: <b>${lbTab==='coins'?fmt(S.coins):lbTab==='time'?fmtTime(S.play):S.stars}</b></p>`}
 if(lbWriteErr)body+='<p class="sm" style="color:#ff9a9a">Seu placar não pôde ser salvo. Para entrar no ranking, peça ao dono do jogo acesso para interagir.</p>';
 W.innerHTML=`<div class="wh"><h2>Ranking global</h2><button class="hb" data-x aria-label="Fechar">✕</button></div>
<div class="row" style="margin:0 0 8px" role="tablist">${LB_TABS.map(([k,n])=>`<button class="hb${lbTab===k?' on':''}" data-lb="${k}" role="tab" aria-selected="${lbTab===k}">${n}</button>`).join('')}<button class="hb" data-lbr title="Atualizar">↻</button></div>
${body}<p class="sm">Top 100 entre todos que jogam este jogo. O placar é atualizado a cada 30 segundos enquanto você joga.</p>`}
function chipH(f,act){return `<div class="chip ${f.k}" data-${act}="${f.id}" role="button" tabindex="0"><b>${esc(f.em)}</b>${esc(f.nm)}<br>Nv ${f.lv}${f.lv>=f.ml?' (máx)':'/'+f.ml} · ${RAR[f.k].n}<br>⚔️ ${fmt(f.pw)}${f.lv<f.ml?`<span style="display:block;height:4px;background:#3a3377;border-radius:2px;margin:3px 0" title="XP ${f.xp}/${xpNeed(f)}"><span style="display:block;height:100%;width:${Math.round(f.xp/xpNeed(f)*100)}%;background:#4cd97a;border-radius:2px"></span></span>`:'<br>'}<span style="color:#a79fd6">${esc(WORLDS[f.w]?WORLDS[f.w].n:'')}</span></div>`}
function renderInv(){const team=teamF(),rest=S.inv.filter(f=>!S.team.includes(f.id)).sort((a,b)=>b.pw-a.pw),sell=rest.filter(f=>f.k==='C').reduce((a,f)=>a+Math.ceil(f.pw*8),0);
let slots='';for(let i=0;i<SLOTS;i++)slots+=team[i]?chipH(team[i],'un'):'<div class="chip empty"><b>＋</b>Vaga livre<br>&nbsp;<br>&nbsp;</div>';
$('#win').innerHTML=`<div class="wh"><h2>Inventário</h2><button class="hb" data-x aria-label="Fechar">✕</button></div>
<h3>Seu time (${team.length}/${SLOTS}) · ⚔️ ${fmt(teamPow())}</h3><p class="sm">Clique em um lutador do time para tirar.</p><div class="chips">${slots}</div>
<h3>Lutadores guardados (${rest.length})</h3><p class="sm">${team.length<SLOTS?'Clique em um lutador para colocar no time.':'Time cheio. Tire alguém para colocar outro.'}</p>
<div class="chips">${rest.length?rest.map(f=>chipH(f,'eq')).join(''):'<span class="sm">Nenhum lutador guardado. Invoque mais na estrela do mundo.</span>'}</div>
<div class="row"><button data-a="best">Equipar os melhores</button><button class="alt" data-a="sell" ${sell?'':'disabled'}>Vender comuns guardados (+${fmt(sell)} 🪙)</button></div>`}
function renderCfg(){const c=S.cfg,others=room?room.peers().filter(okPeer).length:0;
const st=!room?'Você está jogando sozinho. Para jogar com um amigo, volte ao menu inicial e crie ou entre em um servidor.':(room.connected()?`Servidor ${srv.id.toUpperCase()}: `+(others?`${others} outro(s) jogador(es) online.`:'nenhum outro jogador online agora.'):'Conectando ao servidor...');
$('#win').innerHTML=`<div class="wh"><h2>Configurações</h2><button class="hb" data-x aria-label="Fechar">✕</button></div>
<h3>Jogador</h3>
<label class="fld">Nome <input type="text" id="cfName" maxlength="16" value="${esc(c.name)}"></label>
<label class="fld">Cor <select id="cfColor">${COLORS.map(([n,v])=>`<option value="${v}" ${v===c.color?'selected':''}>${n}</option>`).join('')}</select></label>
<h3>Gráficos e câmera</h3>
<label class="fld">Limite de FPS <select id="cfCap">${[30,60,120].map(v=>`<option value="${v}" ${v===(c.cap||60)?'selected':''}>${v} FPS</option>`).join('')}</select></label>
<label class="fld"><input type="checkbox" id="cfFps" ${c.fps?'checked':''}> Mostrar FPS na tela</label>
<label class="fld">Qualidade <select id="cfQ">${[['alta','Alta'],['media','Média'],['baixa','Baixa']].map(([v,n])=>`<option value="${v}" ${v===c.q?'selected':''}>${n}</option>`).join('')}</select></label>
<label class="fld">Sensibilidade da câmera <input type="range" id="cfSens" min="0.3" max="2" step="0.1" value="${c.sens}"></label>
<label class="fld">Velocidade do zoom <input type="range" id="cfZs" min="0.3" max="2" step="0.1" value="${c.zs}"></label>
<label class="fld"><input type="checkbox" id="cfDmg" ${c.dmg?'checked':''}> Mostrar números de dano</label>
<label class="fld"><input type="checkbox" id="cfNames" ${c.names?'checked':''}> Mostrar nomes dos jogadores</label>
<h3>Multijogador</h3><p class="sm">${esc(st)} Seu amigo precisa ter acesso a este jogo (compartilhe com permissão para interagir) e entrar com o ID e a senha do servidor. Vocês se veem quando estão no mesmo mundo e lutam contra os mesmos inimigos.</p>
<h3>Controles</h3><p class="sm">WASD ou controle na tela: andar · Clique no inimigo ou Espaço: atacar · Botão direito + arrastar ou arrastar o dedo: girar câmera · Roda do mouse ou pinça com dois dedos: zoom · E: invocar na estrela · I: inventário · L: ranking · Enter: chat · Esc: fechar janelas</p>
<h3>Progresso</h3><div class="row" style="margin-top:0"><button data-a="menu">Voltar ao menu inicial</button><button class="dn" data-a="reset">${resetArm?'Clique de novo para apagar tudo':'Apagar progresso'}</button></div>`}
$('#win').addEventListener('click',e=>{const t=e.target.closest('[data-x],[data-a],[data-eq],[data-un],[data-lb],[data-lbr]');if(!t)return;
if(t.dataset.lb){lbTab=t.dataset.lb;loadLb();return}
if(t.hasAttribute('data-lbr')){pushScore(true);loadLb();return}
if(t.hasAttribute('data-x'))return closeModal();
if(t.dataset.un){S.team=S.team.filter(id=>id!==+t.dataset.un)}
else if(t.dataset.eq){if(S.team.length<SLOTS)S.team.push(+t.dataset.eq);else{toast('Time cheio');return}}
else if(t.dataset.a==='best'){S.team=[...S.inv].sort((a,b)=>b.pw-a.pw).slice(0,SLOTS).map(f=>f.id)}
else if(t.dataset.a==='sell'){let g=0;S.inv=S.inv.filter(f=>{if(f.k==='C'&&!S.team.includes(f.id)){g+=Math.ceil(f.pw*8);return false}return true});S.coins+=g;toast(`Vendido por ${fmt(g)} 🪙`)}
else if(t.dataset.a==='menu'){leaveServer();closeModal();showStart();return}
else if(t.dataset.a==='reset'){if(!resetArm){resetArm=true;renderCfg();return}resetArm=false;S=fresh(S.cfg);save();enterWorld(0,0);closeModal();toast('Progresso apagado');return}
save();hud();renderModal()});
$('#win').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('chip')){e.preventDefault();e.target.click()}});
$('#win').addEventListener('input',e=>{const id=e.target.id,c=S.cfg;
if(id==='cfName'){c.name=cleanName(e.target.value);setMyLabel()}
else if(id==='cfSens')c.sens=+e.target.value;else if(id==='cfZs')c.zs=+e.target.value;save()});
$('#win').addEventListener('change',e=>{const id=e.target.id,c=S.cfg;
if(id==='cfColor'){c.color=validColor(e.target.value);setMyColor()}
else if(id==='cfQ'){c.q=e.target.value;applyQuality();build()}
else if(id==='cfCap'){c.cap=[30,60,120].includes(+e.target.value)?+e.target.value:60;pfT=0;pfN=0}
else if(id==='cfFps'){c.fps=e.target.checked;$('#fpsc').hidden=!c.fps}
else if(id==='cfDmg')c.dmg=e.target.checked;
else if(id==='cfNames'){c.names=e.target.checked;if(myLb)myLb.visible=c.names}
save()});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
$('#bInv').onclick=()=>modal==='inv'?closeModal():openModal('inv');
$('#bCfg').onclick=()=>modal==='cfg'?closeModal():openModal('cfg');
function toggleLb(){if(modal==='lb')return closeModal();openModal('lb');pushScore(true);loadLb()}
$('#bLb').onclick=toggleLb;

// ================== controles ==================
let keys={};
addEventListener('keydown',e=>{const tag=document.activeElement&&document.activeElement.tagName;if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')return;if(startOpen)return;const k=e.key.toLowerCase();
if(k==='escape'){if(modal)closeModal();return}
if(k==='i'){modal==='inv'?closeModal():openModal('inv');return}
if(k==='l'&&!e.repeat){toggleLb();return}
if(modal)return;
if(k===' '){e.preventDefault();if(!e.repeat)targetNearest();return}
if(k==='enter'){e.preventDefault();openChat();return}
if(k==='e'&&!e.repeat){if(star&&Math.hypot(me.x-star.x,me.z-star.z)<8)doSummon();return}
if(k.startsWith('arrow'))e.preventDefault();
keys[k]=1});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
addEventListener('blur',()=>{keys={}});
const cvs=R.domElement,rc=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),v3=new THREE.Vector3();let orb=null;
cvs.addEventListener('contextmenu',e=>e.preventDefault());
cvs.addEventListener('wheel',e=>{e.preventDefault();camDistT=Math.max(12,Math.min(75,camDistT*Math.exp(e.deltaY*.001*S.cfg.zs)))},{passive:false});
cvs.addEventListener('pointerdown',e=>{
if(e.pointerType==='touch'){touchDown(e);return}
if(e.button===2){orb={x:e.clientX,y:e.clientY};try{cvs.setPointerCapture(e.pointerId)}catch(_){}try{const r=cvs.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(_){}return}
if(e.button!==0)return;tapAt(e.clientX,e.clientY)});
const joy={x:0,y:0,id:null};let isTouch=matchMedia('(pointer:coarse)').matches;
function showJoy(){$('#joy').hidden=!isTouch||startOpen;document.body.classList.toggle('touch',isTouch)}
addEventListener('touchstart',()=>{if(!isTouch){isTouch=true;showJoy()}},{passive:true,once:true});
{const J=$('#joy'),K=$('#joyK'),R0=48;
 const setK=(x,y)=>{K.style.transform=`translate(${x}px,${y}px)`};
 const upd=e=>{const r=J.getBoundingClientRect();let x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);const d=Math.hypot(x,y);if(d>R0){x*=R0/d;y*=R0/d}setK(x,y);joy.x=x/R0;joy.y=y/R0};
 J.addEventListener('pointerdown',e=>{e.preventDefault();joy.id=e.pointerId;try{J.setPointerCapture(e.pointerId)}catch(_){}upd(e)});
 J.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)upd(e)});
 const end=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;setK(0,0)};
 J.addEventListener('pointerup',end);J.addEventListener('pointercancel',end)}
function tapAt(cx,cy){const r=cvs.getBoundingClientRect();
rc.setFromCamera({x:(cx-r.left)/r.width*2-1,y:-(cy-r.top)/r.height*2+1},cam);
const hit=rc.intersectObjects(eRoot.children,true)[0];
if(hit){let p=hit.object;while(p&&!p.userData.en)p=p.parent;if(p&&!p.userData.en.dead){if(!S.team.length)toast('Coloque lutadores no time pelo inventário (I)');selId=p.userData.en.id;return}}
if(star&&rc.intersectObjects([star.st,star.base])[0]){if(Math.hypot(me.x-star.x,me.z-star.z)<8)doSummon();else toast('Chegue mais perto da estrela para abrir');return}}
// gestos de toque: tocar = andar/atacar, arrastar 1 dedo = girar câmera, pinça = zoom
const touches=new Map();let tStart=null,pinchD0=0,pinchZ0=0;
const zClamp=v=>Math.max(12,Math.min(75,v));
function touchDown(e){touches.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cvs.setPointerCapture(e.pointerId)}catch(_){}
 if(touches.size===1)tStart={x:e.clientX,y:e.clientY,moved:false};
 else{tStart=null;const[a,b]=[...touches.values()];pinchD0=Math.hypot(a.x-b.x,a.y-b.y);pinchZ0=camDistT}}
cvs.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'||!touches.has(e.pointerId))return;const p=touches.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(touches.size===1&&tStart){if(!tStart.moved&&Math.hypot(e.clientX-tStart.x,e.clientY-tStart.y)>12)tStart.moved=true;if(tStart.moved)turnCam(dx*1.3,dy*1.3)}
 else if(touches.size>=2){const[a,b]=[...touches.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinchD0>20&&d>20)camDistT=zClamp(pinchZ0*pinchD0/d);turnCam(dx*.5,dy*.5)}});
function touchUp(e){if(e.pointerType!=='touch'||!touches.has(e.pointerId))return;touches.delete(e.pointerId);
 if(e.type==='pointerup'&&tStart&&!tStart.moved&&!touches.size)tapAt(e.clientX,e.clientY);
 if(!touches.size)tStart=null;else if(touches.size===1){tStart={x:0,y:0,moved:true}}}
cvs.addEventListener('pointerup',touchUp);cvs.addEventListener('pointercancel',touchUp);
function turnCam(dx,dy){camYaw-=dx*.006*S.cfg.sens;camPitch=Math.max(.5,Math.min(1.45,camPitch+dy*.005*S.cfg.sens))}
const locked=()=>document.pointerLockElement===cvs;
function endOrbit(){orb=null;if(locked())try{document.exitPointerLock()}catch(_){}}
document.addEventListener('mousemove',e=>{if(orb&&locked())turnCam(e.movementX||0,e.movementY||0)});
cvs.addEventListener('pointermove',e=>{if(!orb||locked())return;turnCam(e.clientX-orb.x,e.clientY-orb.y);orb={x:e.clientX,y:e.clientY}});
document.addEventListener('mouseup',e=>{if(e.button===2&&orb)endOrbit()});
document.addEventListener('pointerlockchange',()=>{if(!locked())orb=null});
cvs.addEventListener('pointerup',e=>{if(e.button===2)endOrbit()});cvs.addEventListener('pointercancel',()=>endOrbit());addEventListener('blur',()=>endOrbit());

// ================== tela inicial ==================
let startOpen=true,startBusy=false,svReveal=false;
const ID_CH='abcdefghjkmnpqrstuvwxyz23456789';
const genId=()=>Array.from({length:6},()=>ID_CH[Math.random()*ID_CH.length|0]).join('');
async function phash(id,pw){const t='afs3|'+id+'|'+pw;try{const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(h)].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('')}catch(e){return 'h'+hsh(t)}}
function updateStart(msg){const ok=lobbyReady&&!!lobby;
 $('#stCreate').disabled=!ok||startBusy;$('#stJoin').disabled=!ok||startBusy;$('#stSolo').disabled=startBusy;
 $('#stNet').textContent=!lobbyReady?'Conectando ao multijogador...':lobby?'':'Multijogador indisponível aqui. Ele funciona quando o jogo é aberto no claude.ai por quem tem acesso a ele. Você ainda pode jogar sozinho.';
 if(msg!==undefined)$('#stMsg').textContent=msg}
function showStart(){startOpen=true;$('#start').hidden=false;$('#joy').hidden=true;$('#stName').value=S.cfg.name;$('#stColor').value=S.cfg.color;updateStart('')}
function applyStartProfile(){S.cfg.name=cleanName($('#stName').value);S.cfg.color=validColor($('#stColor').value);setMyColor();save()}
function paintSv(){if(srv)$('#svTag').textContent=`ID ${srv.id.toUpperCase()} · senha ${svReveal?srv.pw:'••••'}`}
function showSv(){const b=$('#svTag');if(!srv){b.hidden=true;return}b.hidden=false;svReveal=false;paintSv()}
function enterGame(){startOpen=false;$('#start').hidden=true;showJoy();keys={};since=Date.now();showSv();hud()}
function leaveServer(){if(room){const r=room;room=null;r.leave().catch(()=>{})}srv=null;for(const o of others.values())disposeOther(o);others.clear();known.clear();miss.clear();pend={};$('#plist').textContent='';showSv()}
$('#svTag').onclick=()=>{svReveal=!svReveal;paintSv()};
$('#stSolo').onclick=()=>{applyStartProfile();leaveServer();enterGame()};
$('#stCreate').onclick=async()=>{const pw=$('#stPw').value.trim();if(pw.length<3)return updateStart('A senha precisa ter pelo menos 3 caracteres.');
 applyStartProfile();startBusy=true;updateStart('Criando servidor...');let err='';
 for(let i=0;i<3;i++){err=await joinServer(genId(),pw,true);if(err!=='in_use')break}
 startBusy=false;if(err)return updateStart(err==='in_use'?'Não foi possível criar agora. Tente de novo.':err);
 updateStart('');enterGame();addChat('','',`Servidor criado. Passe o ID ${srv.id.toUpperCase()} e a senha para o seu amigo.`,true)};
$('#stJoin').onclick=async()=>{const id=$('#stId').value.toLowerCase().replace(/[^a-z0-9]/g,''),pw=$('#stPw2').value.trim();
 if(id.length!==6)return updateStart('O ID tem 6 letras ou números.');if(!pw)return updateStart('Digite a senha do servidor.');
 applyStartProfile();startBusy=true;updateStart('Procurando o servidor...');const err=await joinServer(id,pw,false);startBusy=false;
 if(err)return updateStart(err);updateStart('');enterGame();addChat('','',`Você entrou no servidor ${id.toUpperCase()}.`,true)};
for(const[i,b]of[['stPw','stCreate'],['stPw2','stJoin'],['stId','stJoin'],['stName','stSolo']])$('#'+i).addEventListener('keydown',e=>{if(e.key==='Enter'&&!$('#'+b).disabled)$('#'+b).click()});
showStart();
(async()=>{let d=null;try{if(window.claude&&claude.use)d=await claude.use('desktop')}catch(e){d=null}
 const inst=d&&d.install;if(!inst||Object.keys(d).length>1)return;
 const b=$('#stInstall');
 async function offer(){let st='unavailable';try{st=await inst.state()}catch(e){}
  if(st==='available'){b.textContent='💻 Instalar como app';b.dataset.m='request'}
  else if(st==='installed'&&inst.open){b.textContent='💻 Abrir o app';b.dataset.m='open'}
  else{$('#stApp').hidden=true;return}
  $('#stApp').hidden=false}
 b.onclick=()=>{const m=b.dataset.m;if(inst[m])inst[m]().then(r=>{if(r==='failed')updateStart('Não foi possível instalar agora. Tente de novo.');offer()},()=>offer())};
 offer()})();

// ================== laço principal ==================
const selRing=new THREE.Mesh(new THREE.TorusGeometry(1,.1,6,36),MB(0xff5c9a));selRing.rotation.x=Math.PI/2;selRing.visible=false;sc.add(selRing);
let last=performance.now(),simT=last/1000,pn=false,presT=0,hitT=0,plT=0,hintShown=null,awayAt=0,awayCoins=0;
function tick(now){let gap=Math.min(180,Math.max(0,(now-last)/1000));last=now;quiet=document.hidden||gap>.5;
 while(gap>1e-4){const d=Math.min(.05,gap);gap-=d;simT+=d;step(d,simT)}quiet=false}
let pfT=0,pfN=0,pfDone=0;
function perfCheck(now){if(startOpen||document.hidden||pfDone>=2)return;const d=now-(perfCheck.l||now);perfCheck.l=now;if(d>500)return;pfT+=d;pfN++;
 if(pfT>5000){const fps=pfN*1000/pfT;pfT=0;pfN=0;if(fps<Math.min(40,(S.cfg.cap||60)*.66)&&S.cfg.q!=='baixa'){S.cfg.q=S.cfg.q==='alta'?'media':'baixa';pfDone++;applyQuality();build();save();toast(`O jogo estava lento, então a qualidade mudou para ${S.cfg.q==='media'?'Média':'Baixa'}. Dá para mudar em ⚙️`)}else pfDone=2}}
let lastDraw=0,fpsN=0,fpsT=0;
function loop(now){requestAnimationFrame(loop);const cap=S.cfg.cap||60;if(now-lastDraw<1000/cap-2)return;lastDraw=now;
 tick(now);perfCheck(now);R.render(sc,cam);
 fpsN++;if(now-fpsT>=500){if(S.cfg.fps){const el=$('#fpsc');el.hidden=false;el.textContent=Math.round(fpsN*1000/(now-fpsT))+' FPS'}fpsN=0;fpsT=now}}
setInterval(()=>{const now=performance.now();if(now-last>300)tick(now)},250);
document.addEventListener('visibilitychange',()=>{if(document.hidden){awayAt=Date.now();awayCoins=S.coins}else if(awayAt){const gain=S.coins-awayCoins,min=Math.round((Date.now()-awayAt)/60000);if(gain>0&&!startOpen)addChat('','',`Enquanto você estava fora${min?` (${min} min)`:''}, seu time ganhou ${fmt(gain)} 🪙`,true);awayAt=0;save()}});
function step(dt,t){

// quem controla os inimigos
curHost=hostInfo();
if(!startOpen)S.play+=dt;
if(curHost.me){lastEn=null;hostCamps(dt);
 for(const e of enemies.values())if(e.dead){e.deadT-=dt;if(e.deadT<=0&&e.kd)handleKill(e.kd,true)}}
else if(curHost.peer&&curHost.peer.presence.en!==lastEn){lastEn=curHost.peer.presence.en;syncFromHost(lastEn)}
// movimento
let dx=0,dz=0;if(!modal&&!startOpen&&!(document.activeElement&&document.activeElement.tagName==='INPUT')){dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;dz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joy.y}
if(Math.hypot(dx,dz)<.15){dx=0;dz=0}
if(dx||dz){want=false;const c=Math.cos(camYaw),s=Math.sin(camYaw),l=Math.hypot(dx,dz);me.tx=me.x+(c*dx+s*dz)/l*3;me.tz=me.z+(-s*dx+c*dz)/l*3}
const d=Math.hypot(me.tx-me.x,me.tz-me.z);let mv=false;
if(d>.1){const st=Math.min(d,12*dt);me.x+=(me.tx-me.x)/d*st;me.z+=(me.tz-me.z)/d*st;P.rotation.y=lerpAng(P.rotation.y,Math.atan2(me.tx-me.x,me.tz-me.z),Math.min(1,dt*12));mv=true}
const rr=Math.hypot(me.x,me.z);if(rr>50){me.x*=50/rr;me.z*=50/rr;me.tx=me.x;me.tz=me.z}
P.position.set(me.x,mv?Math.abs(Math.sin(t*9))*.25:0,me.z);
{const u=HB.userData,w=mv?Math.sin(t*9)*.8:0;u.legL.rotation.x=w;u.legR.rotation.x=-w;u.armL.rotation.x=-w;u.armR.rotation.x=w;u.tail.rotation.x=.3+(mv?.45+Math.sin(t*11)*.15:Math.sin(t*2)*.05)}
if(want&&star&&Math.hypot(me.x-star.x,me.z-star.z)<6){want=false;doSummon()}
for(const p of portals)if(Math.hypot(me.x-p.x,me.z-p.z)<3){tryPortal(p);break}
// painel da estrela
{const nr=!!star&&Math.hypot(me.x-star.x,me.z-star.z)<10;if(nr!==pn){pn=nr;$('#spn').hidden=!nr;if(nr)renderStar()}}
// lutadores
const team=teamF();syncTeam(team);
if(selId){const e=enemies.get(selId);if(!e||e.dead)selId=null}
const tg=selId?enemies.get(selId):null;
moveFighters(fs,tg,me.x,me.z,P.rotation.y,dt,t,true);
// inimigos
for(const e of enemies.values()){const o=e.o;o.position.x+=(e.x-o.position.x)*Math.min(1,dt*6);o.position.z+=(e.z-o.position.z)*Math.min(1,dt*6);e.fl=Math.max(0,e.fl-dt);
 o.position.y=e.dead?-1:Math.abs(Math.sin(t*2+e.ph))*.2;const sq=e.fl*1.6;e.body.scale.set(e.s*(1+sq),e.s*(1-sq*.6),e.s*(1+sq));
 e.body.rotation.y=lerpAng(e.body.rotation.y,Math.atan2(me.x-o.position.x,me.z-o.position.z),Math.min(1,dt*2));
 const wg=e.body.userData.wings;if(wg){const a=Math.sin(t*6)*.4;wg[0].rotation.y=-(.6+a);wg[1].rotation.y=.6+a}
 e.fg.scale.x=e.bw*Math.max(0,Math.min(1,e.hp/e.max))}
selRing.visible=!!tg;if(tg){selRing.position.set(tg.o.position.x,.12,tg.o.position.z);selRing.scale.setScalar(tg.s*1.3*(1+Math.sin(t*6)*.06))}
// outros jogadores e rede
syncOthers(dt,t);
if(room){presT-=dt;if(presT<=0){presT=.1;const en=curHost.me&&worldPeers().length?[...enemies.values()].filter(e=>!e.dead).slice(0,30).map(e=>[e.id,e.x,e.z,Math.max(0,Math.round(e.hp)),e.max,e.r,e.k]):null;
 room.presence({n:S.cfg.name,c:S.cfg.color,w:S.world,x:+me.x.toFixed(2),z:+me.z.toFixed(2),ry:+P.rotation.y.toFixed(2),mv:mv?1:0,tm:team.map(f=>[f.nm,f.k,f.lv]),ph:srv.ph,j:srv.j,tg:selId,since,en}).catch(()=>{})}
 hitT-=dt;if(hitT<=0){hitT=.15;if(!curHost.me)flushHits();else pend={}}
 plT-=dt;if(plT<=0){plT=.5;renderPlayers()}}
// efeitos
for(let i=fx.length-1;i>=0;i--){const m=fx[i],u=m.userData;u.vy-=20*dt;m.position.x+=u.vx*dt;m.position.y=Math.max(.1,m.position.y+u.vy*dt);m.position.z+=u.vz*dt;u.l-=dt;m.scale.setScalar(Math.max(.01,u.l*1.5));if(u.l<=0){sc.remove(m);fx.splice(i,1)}}
for(let i=coins.length-1;i>=0;i--){const m=coins[i],u=m.userData;u.t+=dt*1.6;if(u.t<0)continue;const k=Math.min(1,u.t);m.position.set(u.sx+(me.x-u.sx)*k,1+Math.sin(k*Math.PI)*4+k*1.5,u.sz+(me.z-u.sz)*k);m.rotation.z+=dt*10;if(k>=1){sc.remove(m);coins.splice(i,1)}}
for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.l-=dt;p.s.position.y+=2.2*dt;p.s.material.opacity=Math.min(1,p.l*2);if(p.l<=0){sc.remove(p.s);disposeSprite(p.s);pops.splice(i,1)}}
for(const a of anims)a(t,dt);
// dica na parte de baixo
toastT-=dt;const hint=toastT>0?toastMsg:!S.inv.length?'Vá até a estrela ⭐ para invocar seu primeiro lutador':!S.team.length?'Abra o inventário (I) e coloque lutadores no time':!selId?'Clique em um inimigo (ou aperte Espaço) para atacar':'';
if(hint!==hintShown){hintShown=hint;$('#bc').textContent=hint}
// câmera e sol
camT.x+=(me.x-camT.x)*Math.min(1,dt*6);camT.z+=(me.z-camT.z)*Math.min(1,dt*6);camDist+=(camDistT-camDist)*Math.min(1,dt*8);
cam.position.set(camT.x+Math.sin(camYaw)*Math.cos(camPitch)*camDist,Math.sin(camPitch)*camDist,camT.z+Math.cos(camYaw)*Math.cos(camPitch)*camDist);cam.lookAt(camT.x,1.5,camT.z);
sun.position.set(me.x+20,40,me.z+15);sun.target.position.set(me.x,0,me.z);
}
applyQuality();build();hud();setInterval(save,5000);requestAnimationFrame(loop);
