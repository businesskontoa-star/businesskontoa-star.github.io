import{a as e,i as t,n}from"./grundriss.CIP4GqH8.js";import{n as r,t as i}from"./wavemesh.Ck9ta-Yl.js";var a=`attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`,o=`
precision mediump float;
uniform vec2 aufl;
uniform float zeit;
uniform float stimme;   // 0 still, 1 spricht
uniform vec2 zeiger;    // -1..1, Licht folgt leicht der Maus

float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float rausch(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), u.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), u.x), u.y);
}
float schichten(vec2 p){
  float s = 0.0, a = 0.55;
  for (int k = 0; k < 3; k++) { s += a * rausch(p); p = p * 2.07 + vec2(3.1, 7.7); a *= 0.5; }
  return s;
}

void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * aufl) / (0.5 * min(aufl.x, aufl.y)); // -1..1
  float r = length(p);
  float wink = atan(p.y, p.x);
  float t = zeit;

  // Rand atmet; beim Sprechen bewegt er sich wie eine Stimme
  float R = 0.6 + 0.012 * sin(t * 0.9)
          + stimme * (0.018 * sin(wink * 5.0 + t * 5.0) + 0.012 * sin(wink * 9.0 - t * 7.3));

  vec3 kobalt = vec3(0.290, 0.440, 1.000);  // #4A70FF
  vec3 tief   = vec3(0.180, 0.357, 1.000);  // #2E5BFF
  vec3 eis    = vec3(0.780, 0.843, 1.000);
  vec3 weiss  = vec3(1.0);
  vec3 warm   = vec3(1.000, 0.835, 0.640);

  vec4 aus = vec4(0.0);

  // Schein und Schallringe außen (vormultipliziertes Alpha)
  if (r > R - 0.01) {
    float d = r - R;
    float schein = exp(-d * 7.0) * (0.30 + 0.25 * stimme);
    vec3 c = mix(kobalt, eis, 0.35);
    float ringe = 0.0;
    for (int k = 0; k < 3; k++) {
      float ph = fract(t * 0.42 + float(k) / 3.0);
      float rr = R + ph * 0.38;
      ringe += smoothstep(0.012, 0.0, abs(r - rr)) * (1.0 - ph) * (0.25 + 0.75 * stimme);
    }
    float a = clamp(schein + ringe * 0.55, 0.0, 1.0);
    aus = vec4(c * a, a);
  }

  if (r < R) {
    vec2 q = p / R;
    float z = sqrt(max(0.0, 1.0 - dot(q, q)));
    vec3 n = vec3(q, z);
    // Inneres: verzerrtes Rauschen auf der Kugel, dreht sich langsam
    vec2 s = q / (1.0 + z) * 1.9;
    float tt = t * (0.16 + 0.22 * stimme);
    vec2 w = vec2(schichten(s * 1.4 + vec2(tt, -tt * 0.6)), schichten(s * 1.4 + vec2(4.0 - tt * 0.8, 1.3 + tt)));
    float f = schichten(s * 1.2 + 2.4 * w + vec2(tt * 0.5, 0.0));
    // hell und perlmuttartig: Kobalt nur in den Strömen, sonst Eisblau und Weiß
    vec3 c = mix(eis, kobalt, smoothstep(0.32, 0.7, f) * 0.85);
    c = mix(c, tief, smoothstep(0.62, 0.86, f) * 0.55);
    c = mix(c, weiss, smoothstep(0.5, 0.82, w.y) * 0.45);
    c = mix(c, warm, smoothstep(0.7, 0.95, w.x) * 0.28);
    // Tiefe: zum Rand etwas kräftiger, Mitte heller
    c = mix(c, kobalt, (1.0 - z) * 0.35);
    // Glas: Fresnel-Saum und Glanzpunkt
    vec3 L = normalize(vec3(-0.45 + zeiger.x * 0.35, 0.6 + zeiger.y * 0.3, 0.75));
    float fres = pow(1.0 - z, 2.4);
    c = mix(c, vec3(0.93, 0.95, 1.0), fres * 0.8);
    float glanz = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 40.0);
    c += weiss * glanz * 0.7;
    c += weiss * pow(max(dot(n, L), 0.0), 3.0) * 0.08;
    // weiche Kante gegen Treppen
    float kante = smoothstep(R, R - 0.012, r);
    aus = mix(aus, vec4(c, 1.0), kante);
  }
  gl_FragColor = aus;
}`;function s(e,{steuer:t,ruhig:n,saetze:r,textEl:i}){let s=document.createElement(`canvas`);s.setAttribute(`aria-hidden`,`true`),s.className=`assistent__kugel`;let c=s.getContext(`webgl`,{antialias:!1,alpha:!0,premultipliedAlpha:!0,preserveDrawingBuffer:!1,powerPreference:`low-power`});if(!c){e.classList.add(`ohne-webgl`);return}let l=(e,t)=>{let n=c.createShader(e);return c.shaderSource(n,t),c.compileShader(n),n},u=c.createProgram();if(c.attachShader(u,l(c.VERTEX_SHADER,a)),c.attachShader(u,l(c.FRAGMENT_SHADER,o)),c.linkProgram(u),!c.getProgramParameter(u,c.LINK_STATUS)){e.classList.add(`ohne-webgl`);return}(e.querySelector(`.assistent__buehne`)??e).prepend(s),c.useProgram(u),c.clearColor(0,0,0,0);let d=c.createBuffer();c.bindBuffer(c.ARRAY_BUFFER,d),c.bufferData(c.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),c.STATIC_DRAW);let f=c.getAttribLocation(u,`p`);c.enableVertexAttribArray(f),c.vertexAttribPointer(f,2,c.FLOAT,!1,0,0);let p=c.getUniformLocation(u,`aufl`),m=c.getUniformLocation(u,`zeit`),h=c.getUniformLocation(u,`stimme`),g=c.getUniformLocation(u,`zeiger`),_=()=>{let e=Math.min(devicePixelRatio||1,innerWidth<861?.75:1.25),t=Math.max(1,Math.round(s.clientWidth*e));s.width!==t&&(s.width=t,s.height=t,c.viewport(0,0,t,t),c.uniform2f(p,t,t))},v=0,y=0,b=0,x=0,S=0,C=0,w=performance.now()-8e3,T=(e=performance.now())=>{v+=(y-v)*.12,b+=(S-b)*.06,x+=(C-x)*.06,c.uniform1f(m,(e-w)/1e3),c.uniform1f(h,v),c.uniform2f(g,b,x),c.clear(c.COLOR_BUFFER_BIT),c.drawArrays(c.TRIANGLES,0,3)},E=0,D=!0,O=0,k=!1,A=[],j=performance.now()+7e3,M=0,N=0,P=e=>{if(performance.now()<j){N=0;return}if(N&&A.push(e-N),N=e,A.length<90)return;let t=A.sort((e,t)=>e-t),n=t[t.length>>1];A.length=0,M=n>26?M+1:0,M>=2&&(k=!0)},F=()=>t.classList.contains(`ist-angehalten`),I=()=>parseFloat(e.style.opacity||`1`)<.01,L=()=>!n&&D&&!document.hidden&&!F()&&!I(),R=()=>L()&&!k,z=e=>{R()?(E=requestAnimationFrame(z),P(e),e-O<33||(O=e,T(e))):(E=0,N=0)},B=()=>{!E&&R()&&(E=requestAnimationFrame(z))},V=0,H=0,U=0,W=t=>{clearTimeout(H),i.textContent=`· `,e.classList.add(`spricht`),y=1;let n=0,r=()=>{F()||!D?(i.textContent=`· ${t}`,y=0,e.classList.remove(`spricht`)):(n=Math.min(t.length,n+2),i.textContent=`· ${t.slice(0,n)}`,n<t.length?H=window.setTimeout(r,34):(y=0,e.classList.remove(`spricht`),G()))};r()},G=()=>{clearTimeout(U),n||r.length<2||(U=window.setTimeout(()=>{U=0,L()&&(V=(V+1)%r.length,W(r[V]))},4200))},K=()=>{L()?(B(),!U&&!e.classList.contains(`spricht`)&&G()):(clearTimeout(U),U=0,y=0,v=0,T())};!n&&matchMedia(`(pointer: fine)`).matches&&addEventListener(`pointermove`,e=>{let t=s.getBoundingClientRect();S=Math.max(-1,Math.min(1,(e.clientX-(t.left+t.width/2))/(t.width*1.5))),C=Math.max(-1,Math.min(1,-(e.clientY-(t.top+t.height/2))/(t.height*1.5)))},{passive:!0}),_(),T(),e.classList.add(`ist-da`),new ResizeObserver(()=>{_(),T()}).observe(s),new IntersectionObserver(([e])=>{D=e.isIntersecting,K()}).observe(e),document.addEventListener(`visibilitychange`,K),t.addEventListener(`held:bewegung`,K),s.addEventListener(`webglcontextlost`,t=>{t.preventDefault(),s.remove(),e.classList.add(`ohne-webgl`)}),B(),G()}function c(){let e=/[?&]uhr=(\d{1,2})(?::|%3A)?(\d{2})?/.exec(location.search),t=new Date;return e?+e[1]+(e[2]||0)/60:t.getHours()+t.getMinutes()/60}var l=[[0,`Inbound: nimmt Anrufe an, auch nach Praxisschluss und in der Mittagspause.`],[7,`Outbound: erinnert an Termine und meldet sich zum Recall.`],[8.5,`Neue Mitarbeitende fragen die App und sind schneller eingearbeitet.`],[12,`Inbound: nimmt Anrufe an, auch nach Praxisschluss und in der Mittagspause.`],[14,`Freie Termine gehen an Patienten auf der Warteliste.`],[17,`Per Link oder QR-Code: Sie geben die passende Seite beim Termin einfach mit.`],[19,`Inbound: nimmt Anrufe an, auch nach Praxisschluss und in der Mittagspause.`]],u=`http://www.w3.org/2000/svg`,d=e=>String(e).padStart(2,`0`);function f(t){return t<6.2||t>19.2?`#9db3ff`:e(t).elev<.55?`#ffc46b`:`#ffe2a8`}function p(){let a=document.documentElement,o=document.querySelector(`[data-held]`),p=o?.querySelector(`[data-plan]`),m=o?.querySelector(`[data-licht]`);if(!o||!p||!m)return;o.querySelector(`[data-jetzt]`);let h=o.querySelector(`[data-jetzt-zeit]`),g=o.querySelector(`[data-jetzt-text]`),_=``,v=!1,y=()=>{let r=c(),i=Math.floor(r),a=Math.floor((r-i)*60);h.textContent=`Jetzt ${d(i)}:${d(a)}`;let o=l[0][1];for(let[e,t]of l)r>=e&&(o=t);_=o,v||(g.textContent=`· ${o}`);let s=e(r),p=f(r);m.replaceChildren();let y=document.createElementNS(u,`rect`);if(y.setAttribute(`x`,String(n.x)),y.setAttribute(`y`,String(n.z)),y.setAttribute(`width`,String(n.w)),y.setAttribute(`height`,String(n.d)),y.setAttribute(`fill`,p),y.setAttribute(`fill-opacity`,s.tag?`0.05`:`0.07`),m.append(y),!s.tag)return;let b=Math.min(4.2,Math.max(.9,1.25/Math.tan(s.elev))),x=-s.x*b,S=-s.z*b,C=0;for(let e of t){if(!(Math.abs(e.fest)>5))continue;let t=e.laengsX?[0,Math.sign(e.fest)]:[Math.sign(e.fest),0];if(!(t[0]*s.x+t[1]*s.z<.08))for(let[t,n,r]of e.oeff??[]){if(r!==`fenster`)continue;let[i,a,o,s]=e.laengsX?[t,e.fest,n,e.fest]:[e.fest,t,e.fest,n],c=`licht-${C++}`,l=document.createElementNS(u,`linearGradient`);l.id=c,l.setAttribute(`gradientUnits`,`userSpaceOnUse`);let d=(i+o)/2,f=(a+s)/2;l.setAttribute(`x1`,String(d)),l.setAttribute(`y1`,String(f)),l.setAttribute(`x2`,String(d+x)),l.setAttribute(`y2`,String(f+S)),l.innerHTML=`<stop offset="0" stop-color="${p}" stop-opacity="0.55"/><stop offset="1" stop-color="${p}" stop-opacity="0"/>`;let h=document.createElementNS(u,`path`);h.setAttribute(`d`,`M${i} ${a}L${o} ${s}L${o+x} ${s+S}L${i+x} ${a+S}Z`),h.setAttribute(`fill`,`url(#${c})`),m.append(l),h.setAttribute(`class`,`plan__fleck`),m.append(h)}}};y(),setTimeout(()=>{y(),setInterval(y,6e4)},6e4-Date.now()%6e4);let b=()=>{let e=p.getScreenCTM();if(!e||!e.a)return;let t=3/e.a;p.querySelectorAll(`.plan__punkt`).forEach(e=>e.setAttribute(`r`,t.toFixed(4)))};b(),new ResizeObserver(b).observe(p);let x=o.querySelector(`[data-pause]`),S=o.querySelector(`[data-pause-text]`),C=sessionStorage.getItem(`held-pause`)===`1`,w=!0,T=getComputedStyle(p.parentElement||p).visibility===`hidden`,E=a.classList.contains(`aufnahme`);E&&p.setCurrentTime(9.2);let D=()=>{let e=C||E||!w||document.hidden;T&&p.pauseAnimations(),e?p.pauseAnimations():p.unpauseAnimations(),o.classList.toggle(`ist-angehalten`,e),x.classList.toggle(`ist-an`,C),x.setAttribute(`aria-pressed`,String(C)),S.textContent=C?`Bewegung fortsetzen`:`Bewegung anhalten`,o.dispatchEvent(new Event(`held:bewegung`))};x.addEventListener(`click`,()=>{C=!C;try{sessionStorage.setItem(`held-pause`,C?`1`:`0`)}catch{}D()}),new IntersectionObserver(([e])=>{w=e.isIntersecting,D()}).observe(p),document.addEventListener(`visibilitychange`,D),a.classList.contains(`bewegt`)||(C=!0),D();let O=o.querySelector(`[data-raster]`),k=o.querySelector(`[data-welle]`);if(O&&k){let e=!a.classList.contains(`bewegt`)||E,t=()=>{r(O,{steuer:o,ruhig:e}),i(k,{colors:[`#f8f9fc`,`#16181a`,`#2e5bff`],crests:!0,steuer:o,ruhig:e});let t=o.querySelector(`[data-assistent]`);if(t){let n=[...new Set(l.map(([,e])=>e))],r=Math.max(0,n.indexOf(_)),i=[...n.slice(r),...n.slice(0,r)];v=!e,s(t,{steuer:o,ruhig:e,saetze:i,textEl:g})}},n=()=>`requestIdleCallback`in window?requestIdleCallback(t,{timeout:600}):setTimeout(t,100);document.readyState===`complete`?n():addEventListener(`load`,n,{once:!0})}}p();