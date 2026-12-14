function e(e,{steuer:t,ruhig:n}){let r=document.createElement(`canvas`);r.setAttribute(`aria-hidden`,`true`),r.className=`verlauf`;let i=r.getContext(`webgl`,{antialias:!1,alpha:!1,preserveDrawingBuffer:!1,powerPreference:`low-power`});if(!i){e.classList.add(`ohne-webgl`);return}e.prepend(r);let a=(e,t)=>{let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n},o=i.createProgram();if(i.attachShader(o,a(i.VERTEX_SHADER,`attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`)),i.attachShader(o,a(i.FRAGMENT_SHADER,`
precision mediump float;
uniform vec2 aufl;
uniform float zeit;
uniform float schmal;

float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float rausch(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), u.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), u.x), u.y);
}
float schichten(vec2 p){
  float s = 0.0, a = 0.55;
  for (int k = 0; k < 3; k++) { s += a * rausch(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return s;
}

void main(){
  vec2 uv = gl_FragCoord.xy / aufl;
  vec2 p = vec2(uv.x * aufl.x / aufl.y, uv.y) * 1.6;
  float t = zeit * 0.045;
  vec2 q = vec2(schichten(p + vec2(0.0, t)), schichten(p + vec2(5.2, -t * 1.3)));
  vec2 r = vec2(schichten(p + 3.2 * q + vec2(1.7, 9.2) + t * 0.7), schichten(p + 3.2 * q + vec2(8.3, 2.8) - t * 0.5));
  float f = schichten(p + 2.6 * r);

  vec3 papier = vec3(0.973, 0.976, 0.988);
  vec3 eis    = vec3(0.780, 0.843, 1.000);
  vec3 kobalt = vec3(0.560, 0.660, 1.000); // helles Kobalt (#8FA8FF)
  vec3 tief   = vec3(0.420, 0.545, 1.000); // #6B8BFF
  vec3 warm   = vec3(1.000, 0.835, 0.640);

  // Kräftig rechts und oben, hell links unten hinter dem Text (Lesbarkeit)
  // Handy: Text steht oben, also Farbe nach unten hinter den Grundriss
  float mitte = 1.0 - smoothstep(0.0, 0.42, length((uv - vec2(0.5, 0.62)) * vec2(1.0, 1.4)));
  float rechts = mix(clamp(0.9 - mitte, 0.0, 1.0), smoothstep(0.3, 0.62, 1.0 - uv.y), schmal);
  vec3 c = mix(papier, eis, smoothstep(0.25, 0.75, f));
  c = mix(c, kobalt, smoothstep(0.5, 0.9, f * (0.6 + 0.7 * rechts)) * 0.7);
  c = mix(c, tief, smoothstep(0.72, 0.98, r.y * rechts) * 0.35);
  c = mix(c, warm, smoothstep(0.62, 0.92, q.x) * (1.0 - rechts) * 0.55);
  // sehr feines, festes Korn gegen Banding (nicht bewegt, damit nichts flimmert)
  c += (h(floor(gl_FragCoord.xy)) - 0.5) * 0.008;
  gl_FragColor = vec4(c, 1.0);
}`)),i.linkProgram(o),!i.getProgramParameter(o,i.LINK_STATUS)){r.remove(),e.classList.add(`ohne-webgl`);return}i.useProgram(o);let s=i.createBuffer();i.bindBuffer(i.ARRAY_BUFFER,s),i.bufferData(i.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),i.STATIC_DRAW);let c=i.getAttribLocation(o,`p`);i.enableVertexAttribArray(c),i.vertexAttribPointer(c,2,i.FLOAT,!1,0,0);let l=i.getUniformLocation(o,`aufl`),u=i.getUniformLocation(o,`zeit`),d=i.getUniformLocation(o,`schmal`),f=e.clientWidth>860?.5:.6,p=()=>{let t=Math.max(1,Math.round(e.clientWidth*f)),n=Math.max(1,Math.round(e.clientHeight*f));(r.width!==t||r.height!==n)&&(r.width=t,r.height=n,i.viewport(0,0,t,n),i.uniform2f(l,t,n),i.uniform1f(d,+(e.clientWidth<861)))},m=performance.now()-2e4,h=()=>{i.uniform1f(u,(performance.now()-m)/1e3),i.drawArrays(i.TRIANGLES,0,3)},g=0,_=!0,v=0,y=!1,b=[],x=performance.now()+7e3,S=0,C=0,w=e=>{if(performance.now()<x){C=0;return}if(C&&b.push(e-C),C=e,b.length<90)return;let t=b.sort((e,t)=>e-t),n=t[t.length>>1];b.length=0,S=n>26?S+1:0,S>=2&&(y=!0)},T=()=>!n&&!y&&_&&!document.hidden&&!t.classList.contains(`ist-angehalten`)&&parseFloat(e.style.opacity||`1`)>=.01,E=e=>{T()?(g=requestAnimationFrame(E),w(e),e-v<33||(document.documentElement.classList.contains(`baut-3d`)?C=0:(v=e,h()))):(g=0,C=0)},D=()=>{!g&&T()&&(g=requestAnimationFrame(E))};p(),h(),r.classList.add(`ist-da`),new ResizeObserver(()=>{p(),h()}).observe(e),new IntersectionObserver(([e])=>{_=e.isIntersecting,D()}).observe(e),document.addEventListener(`visibilitychange`,D),t.addEventListener(`held:bewegung`,D),r.addEventListener(`webglcontextlost`,t=>{t.preventDefault(),r.remove(),e.classList.add(`ohne-webgl`)}),D()}var t=.62,n=.35,r=3.4;function i(e,{colors:i,crests:a=!1,steuer:o,ruhig:s}){let c=document.createElement(`canvas`);c.setAttribute(`aria-hidden`,`true`),c.style.cssText=`position:absolute;inset:0;width:100%;height:100%;display:block`,e.prepend(c);let l=c.getContext(`2d`);if(!l)return;let u=s,d=!matchMedia(`(hover: hover) and (pointer: fine)`).matches,f=Math.min(devicePixelRatio,2),p=e=>{let t=parseInt(e.slice(1),16);return`${t>>16&255},${t>>8&255},${t&255}`},m=p(i[1]),h=p(i[2]),g=0,_=0,v=0,y=0,b=0,x=0,S=!0,C=0,w=!0,T=0,E=performance.now(),D={x:0,z:1.4,s:0,tx:0,tz:1.4,ts:0},O=[],k=()=>{let t=e.clientWidth,n=e.clientHeight;(t!==g||n!==_)&&(g=t,_=n,c.width=Math.round(g*f),c.height=Math.round(_*f),l.setTransform(f,0,0,f,0,0),b=Math.max(g,_*1.2)*.55,x=_*.3,v=Math.round(Math.min(112,Math.max(56,g/11))),y=Math.round(Math.min(66,Math.max(44,_/11))))},A=()=>g/2/b*r*1.05,j=(e,t,n)=>{let r=.085*Math.sin(e*2.2+n*.7)+.07*Math.sin(t*2.9-n*.9+e*.8)+.03*Math.sin((e+t)*6.1+n*1.6);if(D.s>.01){let n=(e-D.x)**2+(t-D.z)**2;r+=.24*D.s*Math.exp(-n/.07)}for(let i of O){let a=n-i.t,o=Math.hypot(e-i.x,t-i.z),s=a*1.15;r+=.2*Math.exp(-((o-s)**2)/.014)*Math.exp(-a*.75)}return r},M=e=>{for(l.clearRect(0,0,g,_),D.x+=(D.tx-D.x)*.1,D.z+=(D.tz-D.z)*.1,D.s+=(D.ts-D.s)*.06;O.length&&e-O[0].t>5;)O.shift();let i=A(),o=[];for(let s=0;s<y;s++){let c=r*(n/r)**(s/(y-1)),u=(1-(c-n)/3.05)**1.25,d=Math.max(.8,Math.min(3.2,2.3/c));l.fillStyle=`rgba(${m},${(.12+u*.85).toFixed(3)})`;for(let n=0;n<v;n++){let r=-i+n/(v-1)*i*2,s=j(r,c,e),f=g/2+r/c*b;if(f<-4||f>g+4)continue;let p=x+(t-s)/c*b;a&&s>.12?o.push(f,p,d,u):l.fillRect(f-d/2,p-d/2,d,d)}}for(let e=0;e<o.length;e+=4){l.fillStyle=`rgba(${h},${(.2+o[e+3]*.8).toFixed(3)})`;let t=o[e+2]*1.15;l.fillRect(o[e]-t/2,o[e+1]-t/2,t,t)}},N=()=>(performance.now()-E)/1e3,P=t=>{!w||document.hidden||o.classList.contains(`ist-angehalten`)||parseFloat(e.closest(`[data-raster]`)?.style.opacity||e.style.opacity||`1`)<.99?C=0:(C=requestAnimationFrame(P),t-T<30||document.documentElement.classList.contains(`baut-3d`)||(T=t,S&&(S=!1,k()),M(N())))},F=()=>{u||C||!w||document.hidden||o.classList.contains(`ist-angehalten`)||(C=requestAnimationFrame(P))},I=i=>{let a=e.getBoundingClientRect(),o=i.clientX-a.left,s=i.clientY-a.top;if(o<0||s<0||o>a.width||s>a.height||s<=x+4)return null;let c=Math.min(r,Math.max(n,t*b/(s-x)));return{x:(o-g/2)*c/b,z:c}};k(),M(u?3:0),new IntersectionObserver(([e])=>{w=e.isIntersecting,F()}).observe(e),new ResizeObserver(()=>{S=!0,u&&(k(),M(3))}).observe(e),document.addEventListener(`visibilitychange`,F),u||(F(),d||window.addEventListener(`pointermove`,e=>{let t=I(e);t&&(D.tx=t.x,D.tz=t.z,D.s<.05&&(D.x=t.x,D.z=t.z)),D.ts=+!!t},{passive:!0}),window.addEventListener(`pointerdown`,e=>{let t=I(e);t&&O.push({x:t.x,z:t.z,t:N()})},{passive:!0})),o.addEventListener(`held:bewegung`,F)}export{e as n,i as t};