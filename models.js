const PCOL = ['#c8262b', '#3f7fd6', '#d9a021', '#7d52c9', '#2f9e4f', '#e0559f'], PNAME = ['red', 'blue', 'gold', 'violet', 'green', 'pink']; /* seats 5 and 6 (six-seat hall): green and pink */
const M = {};
{
const T = THREE, geo = { b: (x, y, z) => new T.BoxGeometry(x, y, z), c: (a, b, h, n = 7) => new T.CylinderGeometry(a, b, h, n), s: (r, d = 1) => new T.IcosahedronGeometry(r, d), k: (r, h, n = 6) => new T.ConeGeometry(r, h, n), t: (r, w, a = 6.3) => new T.TorusGeometry(r, w, 5, 14, a), h: (r, t = 1.571) => new T.SphereGeometry(r, 10, 5, 0, 6.283, 0, t) };
M.bake = (parts, glow) => {
  const P = [], N = [], C = [], A3 = [], c = new T.Color(), o = new T.Object3D();
  for (const [g, a, col, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]] of parts) {
    /* round things get many more segments and keep their smooth normals. Square and six-sided stonework stays crisp */
    const round = !glow && ((g === 'c' && (a[3] || 7) >= 7) || (g === 'k' && (a[2] || 6) >= 7) || g === 's' || g === 't' || g === 'h');
    const b = g === 'c' && round ? [a[0], a[1], a[2], 32] : g === 'k' && round ? [a[0], a[1], 28] : g === 's' ? [a[0], (a[1] ?? 1) + 2] : a;
    let q = g === 't' ? new T.TorusGeometry(a[0], a[1], 12, 40, a[2] || 6.3) : g === 'h' && round ? new T.SphereGeometry(a[0], 26, 13, 0, 6.283, 0, a[1] ?? 1.571) : geo[g](...b); if (q.index) q = q.toNonIndexed(); if (!round && g !== 'b') q.computeVertexNormals(); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.updateMatrix(); q.applyMatrix4(o.matrix); c.set(col).convertSRGBToLinear();
    const A = q.attributes.position.array; for (let i = 0; i < A.length; i += 3) { P.push(A[i], A[i + 1], A[i + 2]); const n = q.attributes.normal.array; N.push(n[i], n[i + 1], n[i + 2]); const v = glow ? 1 : .9 + ((i / 9 | 0) * 37 % 17) / 85; C.push(c.r * v, c.g * v, c.b * v); A3.push(...(METAL[col] || [0, .85, 0])) }
  }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setAttribute('aM', new T.Float32BufferAttribute(A3, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return G;
};

const METAL = { '#6d7178': [.9, .4, 0], '#c9983c': [.95, .4, 0], '#7d5a24': [.95, .42, 0], '#2b2a30': [.8, .45, 0] };
const NOISE = `float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ff(vec3 p){return nn(p)*.5+nn(p*2.1)*.3+nn(p*4.7)*.2;}
vec3 bump(vec3 N,float h){vec3 a=dFdx(vViewPosition),b=dFdy(vViewPosition),q1=cross(b,N),q2=cross(N,a);float d=dot(a,q1);vec3 g=sign(d)*(dFdx(h)*q1+dFdy(h)*q2);return normalize(abs(d)*N+g);}`;
M.time = { value: 0 }; M.pre = { value: 0 };
/* pose: arm pivots per kind [shoulder x, hand x, lowest arm y, shoulder y, hip y, forward z, forward y] */
const LP = [.2, .29, .82, 1.44, 1, 9, 0], PK = { lord: LP, dlord: LP, blord: LP, mlord: LP, exec: [.3, .4, .1, 1.44, 1, 9, 0], acolyte: [.17, .23, .9, 1.34, .95, .24, .75], necro: [.17, .31, .04, 1.46, 1, 9, 0], golem: [.38, .46, .1, 1.55, 1, 9, 0], hound: [9, 9, 9, 9, .3, 9, 0], harpy: [.12, .19, .84, 1.26, .84, .2, .8], minotaur: [.4, .47, .12, 1.68, 1.1, 9, 0], sword: [.18, .25, .86, 1.34, .95, .25, .7], gunner: [9, 9, 9, 9, .95, 9, 0], knight: [.3, .37, .1, 1.38, .98, .3, .1], imp: [.14, .27, .52, .84, .52, .27, .2], gargoyle: [.25, .32, .66, 1.12, .7, .33, .3], wolf: [.26, .36, .42, 1.4, .92, 9, 0], vampire: [.16, .2, 1.05, 1.46, .98, .18, 1], banshee: [.12, .2, .74, 1.42, 1, .2, 1.1], baron: [.4, .47, .12, 1.68, 1.1, 9, 0], lev: [9, 9, 9, 9, .7, 9, 0], hlord: LP, alord: LP, mlord: LP, h_sup: LP, h_mid: LP, h_carry: LP, h_tank: [.3, .4, .5, 1.44, 1, 9, 0], m_sup: LP, m_mid: LP, m_carry: LP, d_sup: LP, d_carry: LP, a_sup: LP, a_carry: LP, h_jung: [9, 9, 9, 1.44, 1, 9, 0], a_mid: [9, 9, 9, 1.44, 1, 9, 0], a_jung: [9, 9, 9, 1.44, .6, 9, 0], m_jung: [9, 9, 9, 1.44, 1, 9, 0], a_tank: [.36, .5, .3, 1.5, 1, 9, 0], d_mid: [.36, .45, .5, 1.3, .7, 9, 0] };
const POSE = `uniform vec4 uP,uK;uniform vec4 uQ;uniform vec2 uF;uniform float uS;
vec3 rx(vec3 p,float a,float y,float z){float s=sin(a),k=cos(a);p.y-=y;p.z-=z;p.yz=vec2(k*p.y-s*p.z,s*p.y+k*p.z);p.y+=y;p.z+=z;return p;}
vec3 posed(vec3 p,vec3 o,float n){if(uS>0.){float ph=modelMatrix[3].x*1.7+modelMatrix[3].z*2.3,t=uT+ph,sx=sign(o.x),fw=smoothstep(.26,.33,abs(o.x)),py=o.y>.85?1.1:.5,fa=sin(t*3.+(o.y>.85?0.:1.6))*.42*sx*fw,fs=sin(fa),fk=cos(fa);vec2 c=vec2(.25*sx,py);p.xy-=c*fw;p.xy=mix(p.xy,vec2(fk*p.x-fs*p.y,fs*p.x+fk*p.y),fw);p.xy+=c*fw;float jw=smoothstep(.42,.5,o.z)*step(o.y,1.79)*step(1.45,o.y)*(1.-fw),ja=(sin(t*1.3)*.5+.5)*.22*jw;p=rx(p,ja,1.77*n,.4*n);p.x+=n*sin(o.y*2.6-t*2.2)*(.05+.12*(1.-smoothstep(0.,.9,o.y)));p.z+=n*sin(o.y*2.-t*2.2)*.03;p.y+=n*sin(t*1.4)*.05;}float ax=abs(o.x),T=mix(uK.y,uK.x,smoothstep(uK.z+.1,uK.w,o.y)),w=smoothstep(T,T+.09,ax)*smoothstep(uK.z-.12,uK.z,o.y)*smoothstep(-.17,-.05,o.z);
w=max(w,smoothstep(uQ.z,uQ.z+.08,o.z)*smoothstep(.09,.16,ax)*smoothstep(uQ.w-.1,uQ.w,o.y));w=max(w,uQ.y);float wg=uF.y*step(o.z,-.1)*smoothstep(.1,.34,ax)*step(.45,o.y);w*=1.-step(.01,wg);
p=rx(p,-w*(o.x<0.?uP.x:uP.y),uK.w*n,0.);if(wg>0.){float a=uF.x*sign(o.x)*wg,s=sin(a),k=cos(a);vec2 c=vec2(.1*sign(o.x),1.12)*n;p.xy-=c;p.xy=vec2(k*p.x-s*p.y,s*p.x+k*p.y)+c;}
float h=max(max(smoothstep(uQ.x-.08,uQ.x+.4,o.y),w),wg);float a=uP.w*h,s=sin(a),k=cos(a);p.xz=vec2(k*p.x+s*p.z,-s*p.x+k*p.z);return rx(p,uP.z*h,uQ.x*n,0.);}`;
const unis = (k, all, p) => { const K = PK[k] || PK.lev; return { uP: p.P, uF: p.F, uK: { value: new T.Vector4(K[0], K[1], K[2], K[3]) }, uQ: { value: new T.Vector4(K[4], all, K[5], K[6]) }, uS: { value: K[7] || 0 } } };
const newPose = k => ({ k, P: { value: new T.Vector4(0, 0, 0, 0) }, F: { value: new T.Vector2(0, k === 'gargoyle' || k === 'harpy' ? 1 : 0) } }), ZERO = unis('lev', 0, newPose('lev'));
const inject = (m, team, ground, P) => { m.extensions = { derivatives: true }; m.onBeforeCompile = s => {
  s.uniforms.uT = M.time; s.uniforms.uPre = M.pre; if (!ground) Object.assign(s.uniforms, P || ZERO); s.uniforms.uTeam = { value: new T.Color(team).convertSRGBToLinear() };
  s.vertexShader = 'attribute vec3 aM;varying vec3 vM,vO,vW;uniform float uT;\n' + (ground ? '' : POSE + '\n') + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + (ground ? '' : '\nobjectNormal=posed(objectNormal,position,0.);')).replace('#include <begin_vertex>', `#include <begin_vertex>
vM=aM;vO=position;${ground ? '' : 'transformed=posed(transformed,position,1.);'}vW=(modelMatrix*vec4(position,1.)).xyz;${ground ? '' : 'float ph=modelMatrix[3].x*1.7+modelMatrix[3].z*2.3,yy=max(position.y,0.);transformed.x+=sin(uT*1.1+ph)*.0022*yy*yy;transformed.z+=sin(uT*1.6+ph)*.0018*yy*yy;transformed+=objectNormal*(sin(uT*1.6+ph)*.5+.5)*.008*smoothstep(1.,1.35,yy)*(1.-smoothstep(1.45,1.6,yy));if(aM.z>.5)transformed.z-=sin(uT*2.1+position.x*7.+position.y*4.+ph)*.035*max(0.,1.1-yy);'}`);
  s.fragmentShader = 'varying vec3 vM,vO,vW;uniform vec3 uTeam;uniform float uPre;\n' + s.fragmentShader.replace('#include <common>', '#include <common>\n#define FL ' + (ground ? 1 : 0)).replace('void main() {', NOISE + '\nvoid main() {')
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + (ground ? `float up=smoothstep(.35,.6,vW.y)*step(vW.y,.47);float g1=ff(vW*1.3),g2=ff(vW*5.),cr=abs(nn(vW*3.2+nn(vW*7.)*.6)-.5);diffuseColor.rgb*=.45+g2*1.1;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.018,.007)*(1.+g2),up*smoothstep(.5,.66,g1));diffuseColor.rgb*=mix(1.,smoothstep(0.,.05,cr)*.75+.25,up);float bl=up*smoothstep(.68,.74,ff(vW*.9+31.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.002,.001),bl*(1.-uPre));float ms=smoothstep(.38,.62,ff(vW*.55+7.))*up;diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*vec3(.62,.92,.5),vec3(.05,.13,.035)*(.6+g2*.8),ms*.85+bl*.6),uPre);` : 'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(uTeam+.03)*2.3,vM.z);diffuseColor.rgb*=.4+.6*ff(vO*30.);'))
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vM.y+.06+(ff(vO*27.)-.5)*.25' + (ground ? '-bl*.55' : '') + ',.2,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.x;')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bump(normal,' + (ground ? '(ff(vW*4.5)*(1.-smoothstep(.2,.9,length(fwidth(vW))*4.5))+ff(vW*13.)*.35*(1.-smoothstep(.15,.6,length(fwidth(vW))*13.)))*.075*(1.-vM.x*.75)' : '(ff(vO*48.)*.0045*(1.-smoothstep(.15,.6,length(fwidth(vO))*48.))+ff(vO*15.)*.008*(1.-smoothstep(.2,.8,length(fwidth(vO))*15.)))') + ');')
    .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', (ground ? '' : 'float rm=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=mix(vec3(.09,.13,.2),vec3(.3,.05,.02),smoothstep(-.4,.6,normal.x))*rm*.28;') + 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );')
}; m.customProgramCacheKey = () => ground ? 'g' : 'u'; return m };
M.team = [...PCOL, '#888888'].map(c => inject(new T.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .55 }), c)); M.mat = M.team[PCOL.length]; /* the grey one, after the seat colours */ M.ground = inject(new T.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .25 }), '#888', 1);
 M.lit = new T.MeshBasicMaterial({ vertexColors: true });
const IRON = '#6d7178', DARK = '#2b2a30', BONE = '#d9ccb0', GOLD = '#c9983c', WOOD = '#5d3d25', FIRE = '#ffb03a', RED = '#ff3a22';
const STONE = '#5a5560', ROCK = '#3b3640', MOSS = '#4c5a3a', HAY = '#c49a3e';
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 6.283, i));
const flag = (c, x, y, z) => [['c', [.02, .02, .5, 5], WOOD, [x, y, z]], ['b', [.26, .15, .02], c, [x + .14, y + .17, z]]];
const tower = glow => c => [[['c', [.44, .52, .18, 8], STONE, [0, .09, 0]], ['c', [.24, .3, 1.0, 8], '#5a5560', [0, .68, 0]], ['c', [.34, .3, .14, 8], STONE, [0, 1.22, 0]], ...ring(6, a => ['b', [.1, .14, .1], STONE, [Math.cos(a) * .28, 1.36, Math.sin(a) * .28], [0, -a, 0]]), ['c', [.31, .31, .06, 8], c, [0, .4, 0]], ['c', [.36, .36, .05, 8], c, [0, 1.3, 0]], ['b', [.1, .18, .04], '#120b09', [0, .75, .27]]], [['s', [.11, 0], glow, [0, 1.5, 0]], ['b', [.08, .1, .02], glow, [0, .95, .255]]]];
const PROC = {};
const BODY = {
  b_tw_h: tower('#ffd27a'), b_tw_d: tower('#ff4a1a'), b_tw_a: tower('#6fe86a'), b_tw_m: tower('#7ab0ff'),
  b_core: c => [[['c', [.56, .66, .18, 8], STONE, [0, .09, 0]], ['c', [.42, .5, .16, 8], ROCK, [0, .25, 0]], ...ring(4, a => ['k', [.11, .85, 5], DARK, [Math.cos(a + .785) * .44, .55, Math.sin(a + .785) * .44], [Math.sin(a + .785) * .28, 0, -Math.cos(a + .785) * .28]]), ['t', [.3, .045], GOLD, [0, .42, 0], [1.57, 0, 0]], ['c', [.585, .585, .05, 8], c, [0, .19, 0]]], [['s', [.27, 0], c, [0, 1, 0], [0, .5, 0], [1, 1.75, 1]], ['s', [.08, 0], '#ffffff', [0, 1.05, 0], [0, 0, 0], [1, 1.6, 1]], ...ring(3, a => ['s', [.07, 0], c, [Math.cos(a) * .38, .9, Math.sin(a) * .38], [0, a, 0], [1, 1.8, 1]])]],
  b_barr: c => [[['b', [.9, .08, .8], ROCK, [0, .04, 0]], ['k', [.55, .68, 4], '#6b4a33', [0, .42, -.05], [0, .785, 0]], ['k', [.57, .2, 4], c, [0, .66, -.05], [0, .785, 0]], ['b', [.2, .34, .04], '#120b09', [0, .24, .34], [-.5, 0, 0]], ...flag(c, -.4, .4, .3), ['b', [.05, .46, .03], IRON, [.38, .34, .3], [0, 0, .35]], ['b', [.05, .46, .03], IRON, [.38, .34, .3], [0, 0, -.35]], ['b', [.16, .04, .05], GOLD, [.38, .22, .3]]], [['s', [.06, 0], FIRE, [-.3, .14, .38]]]],
  b_farm: c => [[['b', [.95, .07, .85], '#4a3524', [0, .035, 0]], ...[-.3, -.15, 0, .15, .3].flatMap(z => [.12, .24, .36].map(x => ['k', [.045, .28, 4], HAY, [x, .2, z]])), ['c', [.24, .26, .46, 8], '#7a5334', [-.2, .3, -.08]], ['k', [.32, .3, 8], '#8a6a2c', [-.2, .68, -.08]], ['c', [.265, .265, .05, 8], c, [-.2, .42, -.08]], ['b', [.12, .2, .04], '#120b09', [-.2, .17, .18]]], []],
  b_power: c => [[['c', [.46, .54, .14, 6], ROCK, [0, .07, 0]], ['c', [.26, .34, .55, 8], '#4a4650', [0, .4, 0]], ['t', [.29, .04], IRON, [0, .6, 0], [1.57, 0, 0]], ...ring(3, a => ['c', [.045, .06, .55, 6], DARK, [Math.cos(a) * .36, .38, Math.sin(a) * .36], [Math.sin(a) * .35, 0, -Math.cos(a) * .35]]), ['c', [.355, .355, .05, 8], c, [0, .2, 0]]], [['s', [.17, 0], '#66e6ff', [0, .88, 0], [0, .4, 0], [1, 1.3, 1]], ['c', [.21, .21, .03, 8], '#2aa8d8', [0, .69, 0]], ['b', [.16, .14, .02], FIRE, [0, .3, .32]]]],
  b_dragon: c => [[['c', [.46, .56, .2, 8], STONE, [0, .1, 0]], ['c', [.28, .34, .75, 8], '#6a6370', [0, .55, 0]], ...ring(8, a => ['b', [.11, .14, .11], STONE, [Math.cos(a) * .3, .98, Math.sin(a) * .3], [0, -a, 0]]), ['c', [.355, .355, .06, 8], c, [0, .82, 0]], ['b', [.12, .2, .04], '#120b09', [0, .3, .34]], ['s', [.21, 1], '#8f1f18', [0, 1.14, -.04], [0, 0, 0], [1, .85, 1.3]], ['c', [.07, .11, .34, 6], '#8f1f18', [0, 1.36, .14], [.6, 0, 0]], ['b', [.15, .13, .28], '#a8281c', [0, 1.52, .32]], ['b', [.12, .04, .2], BONE, [0, 1.43, .36], [.25, 0, 0]], ...[-1, 1].flatMap(d => [['k', [.03, .2, 5], BONE, [d * .06, 1.66, .22], [-.7, 0, -d * .2]], ['k', [.34, .66, 3], '#5e1210', [d * .42, 1.4, -.14], [0, 0, -d * 1.05], [1, 1, .12]], ['c', [.02, .03, .66, 5], BONE, [d * .4, 1.5, -.12], [0, 0, -d * 1.05]]]), ['c', [.02, .09, .5, 6], '#8f1f18', [0, 1.02, -.36], [1.15, 0, 0]]], [['s', [.03, 0], FIRE, [-.07, 1.57, .44]], ['s', [.03, 0], FIRE, [.07, 1.57, .44]], ['s', [.06, 0], FIRE, [0, 1.47, .5]]]],
  b_dark: c => [[['c', [.56, .64, .14, 8], '#1b171e', [0, .07, 0]], ['b', [.46, .24, .36], DARK, [0, .26, 0]], ['b', [.5, 1.05, .12], '#17131a', [0, .82, -.18]], ['k', [.13, .48, 4], '#17131a', [0, 1.56, -.18]], ...[-1, 1].flatMap(d => [['b', [.1, .2, .38], DARK, [d * .26, .46, 0]], ['k', [.08, .72, 4], '#221b28', [d * .34, 1.22, -.18], [0, 0, -d * .35]], ['k', [.07, .55, 4], '#221b28', [d * .5, .42, .28], [0, 0, -d * .25]]]), ['s', [.11, 0], BONE, [0, 1.12, -.08], [0, 0, 0], [1, 1.15, .8]], ['b', [.44, .05, .02], c, [0, .26, .19]], ['b', [.14, .5, .02], c, [0, .7, -.11]]], [['s', [.028, 0], '#c04cff', [-.045, 1.14, .02]], ['s', [.028, 0], '#c04cff', [.045, 1.14, .02]], ['s', [.1, 0], '#8a2ad8', [0, .55, .06]], ...ring(5, a => ['s', [.045, 0], '#6a1ab0', [Math.cos(a) * .58, .2, Math.sin(a) * .58]])]],
  b_den: c => [[['s', [.5, 0], '#4d463f', [0, .2, -.12], [.3, .4, 0], [1.15, .95, 1]], ['s', [.28, 0], '#5b544b', [-.4, .12, .1], [0, .8, .2]], ['s', [.3, 0], '#453f39', [.4, .14, .02], [.5, 0, 0]], ['s', [.2, 0], MOSS, [.1, .66, -.16], [0, 0, 0], [1.4, .5, 1.2]], ['s', [.24, 1], '#0b0706', [0, .17, .3], [0, 0, 0], [1, 1.05, .5]], ['t', [.28, .05, 3.14], BONE, [0, .2, .38]], ...[-.16, -.05, .06, .17].map(x => ['k', [.028, .12, 4], BONE, [x, .4, .42], [3.14, 0, 0]]), ...[-1, 1].map(d => ['k', [.05, .36, 5], BONE, [d * .36, .46, .26], [0, 0, -d * .7]]), ...flag(c, -.16, .82, -.2)], [['s', [.03, 0], '#ffd21a', [-.07, .2, .43]], ['s', [.03, 0], '#ffd21a', [.07, .2, .43]]]],
  b_spire: c => [[['c', [.44, .54, .16, 6], '#2c3150', [0, .08, 0]], ['c', [.14, .28, 1.05, 6], '#3d4470', [0, .66, 0]], ['t', [.22, .03], GOLD, [0, .7, 0], [1.57, 0, 0]], ['t', [.32, .025], GOLD, [0, 1.42, 0], [1.2, .3, 0]], ...ring(3, a => ['k', [.08, .5, 4], '#2c3150', [Math.cos(a) * .34, .38, Math.sin(a) * .34], [Math.sin(a) * .3, 0, -Math.cos(a) * .3]]), ['c', [.245, .245, .06, 6], c, [0, .42, 0]]], [['s', [.19, 1], '#7fb8ff', [0, 1.42, 0]], ['s', [.07, 0], '#ffffff', [0, 1.42, 0]], ...ring(3, (a, i) => ['s', [.045, 0], '#b08cff', [Math.cos(a) * .4, 1.2 + i * .12, Math.sin(a) * .4]])]],
  boat: () => [[['b', [.62, .1, 1.1], WOOD, [0, -.02, 0]], ['b', [.08, .28, 1.2], '#70492c', [-.33, .12, 0], [0, 0, .2]], ['b', [.08, .28, 1.2], '#70492c', [.33, .12, 0], [0, 0, -.2]], ['k', [.36, .5, 4], '#70492c', [0, .1, .78], [1.57, .78, 0], [1, 1, .5]], ['b', [.6, .3, .08], '#70492c', [0, .12, -.6]], ['c', [.03, .04, .8], DARK, [0, .4, .85], [.25, 0, 0]], ['s', [.08, 0], IRON, [0, .82, .95]]], [['s', [.06, 0], FIRE, [0, .72, .98]]]],
  mail: () => [[['c', [.34, .28, .7, 8], '#4a4d57', [0, .5, 0], [0, 0, 0], [1, 1, .7]], ['s', [.17, 1], IRON, [-.38, .78, 0]], ['s', [.17, 1], IRON, [.38, .78, 0]], ['b', [.08, .6, .06], GOLD, [0, .52, .24]], ['b', [.5, .07, .4], GOLD, [0, .2, 0]]], []],
  bridge: () => [[...[-1, 1].map(d => ['b', [.09, .09, 1.7], WOOD, [d * .4, .1, 0]]), ...[-3, -2, -1, 0, 1, 2, 3].map(i => ['b', [.95, .07, .16], i % 2 ? '#7a5334' : '#69452b', [0, .17, i * .24]])], []],
  bomb: () => [[['c', [.3, .3, .75, 10], WOOD, [0, .4, 0]], ['c', [.33, .33, .08, 10], IRON, [0, .2, 0]], ['c', [.33, .33, .08, 10], IRON, [0, .62, 0]], ['c', [.02, .02, .3], BONE, [.08, .88, 0], [0, 0, -.4]]], [['s', [.08, 0], FIRE, [.15, 1.04, 0]]]],
  potion: () => [[['c', [.09, .09, .3], '#9fb0b5', [0, .82, 0]], ['c', [.1, .1, .1], WOOD, [0, 1, 0]], ['t', [.12, .03], GOLD, [0, .68, 0], [1.57, 0, 0]]], [['s', [.32, 1], '#b3121c', [0, .38, 0]]]],
  /* relics (Patch 3.2) */
  gate: () => [[['c', [.13, .13, .9, 10], '#d8c79a', [0, .55, 0], [0, 0, 1.57]], ['c', [.16, .16, .1, 10], WOOD, [.48, .55, 0], [0, 0, 1.57]], ['c', [.16, .16, .1, 10], WOOD, [-.48, .55, 0], [0, 0, 1.57]], ['b', [.5, .02, .3], '#cbb889', [0, .44, .16], [.5, 0, 0]], ['t', [.14, .025], GOLD, [0, .55, 0], [0, 1.57, 0]]], [['t', [.22, .035], '#ff2a3a', [0, .55, .2]]]],
  raid: () => [[['c', [.13, .05, .7, 10], IRON, [0, .55, 0], [0, 0, 1.57]], ['k', [.13, .2, 10], IRON, [.45, .55, 0], [0, 0, -1.57]], ['b', [.05, .02, .9], '#5a5f6a', [-.05, .6, 0]], ['b', [.05, .22, .3], '#5a5f6a', [-.32, .66, 0]], ['b', [.07, .03, .3], '#5a5f6a', [-.32, .55, 0]]], [['s', [.07, 0], FIRE, [-.4, .55, 0]]]],
  feather: () => [[['c', [.015, .02, .95], GOLD, [0, .55, 0], [0, 0, .35]], ...[0, 1, 2, 3, 4, 5].map(i => ['b', [.32 - i * .04, .05, .03], i % 2 ? '#ff7a1a' : '#ffb02a', [.05 - i * .07 * .35, .78 - i * .09, 0], [0, 0, .35 - .5]])], [['s', [.06, 0], '#ffd36a', [-.17, .98, 0]]]],
  dawn: () => [[['c', [.36, .36, .08, 16], GOLD, [0, .55, 0], [1.57, 0, 0]], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ['k', [.07, .22, 4], '#f2c14e', [Math.cos(i * .785) * .5, .55 + Math.sin(i * .785) * .5, 0], [0, 0, i * .785 - 1.57]])], [['s', [.26, 1], '#ffe7a0', [0, .55, .03]]]],
  chest: () => [[['b', [.6, .3, .4], WOOD, [0, .16, 0]], ['c', [.2, .2, .6, 8], '#70492c', [0, .32, 0], [0, 0, 1.57]], ...[-.24, 0, .24].map(x => ['b', [.06, .4, .44], GOLD, [x, .2, 0]])], [['s', [.05, 0], '#ffe28a', [0, .3, .23]]]],
};

/* human Lord: a scarred black swordsman. jagged black plate, a bandaged sword arm, an iron fist, a slab of a greatsword and a torn red cape. c is the owner's colour, worn as an arm band and a sash */
const HK = '#1b1a1f', HK2 = '#2c2a31', HSK = '#b8794c', HHR = '#0d0c0f', HLE = '#6b3a1e', HLE2 = '#8f5c32', HCP = '#9c1510', HCP2 = '#6e0c0a', HBD = '#d6cbb0', HSL = '#b9bcc2', HSW = '#6c6e74', HCL = '#141216';
Object.assign(METAL, { [HK]: [.85, .32, 0], [HK2]: [.8, .38, 0], [HSL]: [.95, .3, 0], [HSW]: [.92, .42, 0] });
PROC.hlord = 1;
BODY.hlord = c => [[
  /* legs in black greaves, spiked knees */
  ...sym(d => [['c', [.095, .08, .42, 8], HK, [d * .11, .61, 0]], ['s', [.088, 1], HK2, [d * .11, .41, .03], [0, 0, 0], [1, .8, 1]], ['k', [.04, .13, 4], HK2, [d * .11, .43, .11], [1.25, 0, 0]], ['c', [.08, .07, .34, 8], HK, [d * .11, .22, 0]],
    ...[0, 1].map(i => ['t', [.082, .012], HK2, [d * .11, .3 - i * .12, 0], [1.57, 0, 0]]), ['b', [.13, .08, .26], HK2, [d * .11, .04, .04]], ['b', [.13, .28, .19], HK, [d * .16, .69, 0], [0, 0, d * .16]]]),
  /* fur loin cloth, leather belt, pouch, iron rings */
  ['b', [.2, .4, .025], '#5a2416', [0, .6, .13], [.06, 0, 0]], ['b', [.24, .3, .02], '#4a1c12', [0, .63, -.13], [-.08, 0, 0]],
  ['t', [.175, .038], HLE, [0, .84, 0], [1.57, 0, 0], [1, .76, 1]], ['t', [.17, .02], HLE2, [0, .78, 0], [1.57, 0, -.12], [1, .76, 1]], ['b', [.13, .13, .08], HLE2, [.21, .79, .05], [0, .5, 0]], ['b', [.05, .05, .09], HSL, [0, .84, .14]],
  ['t', [.035, .009], HSL, [-.05, .76, .14]], ['t', [.03, .008], HSL, [.04, .74, .14], [0, 0, .7]],
  /* black breastplate, plate ridges, leather straps with steel tips, a chain from the belt to the shoulder */
  ['s', [.2, 1], HK, [0, 1.14, 0], [0, 0, 0], [1, 1.45, .74]], ...[0, 1, 2].map(i => ['s', [.2, 1], HK2, [0, 1.0 + i * .13, .005], [0, 0, 0], [1.04 - Math.abs(i - 1) * .12, .1, .76]]),
  ...[0, 1].flatMap(i => [['b', [.17, .04, .02], HLE2, [.04, 1.05 + i * .1, .15]], ['k', [.022, .06, 4], HSL, [-.06, 1.05 + i * .1, .158], [0, 0, 1.57]]]), ...chain([.19, .82, .1], [.06, 1.38, .15], 10),
  ['c', [.075, .1, .12, 8], HK2, [0, 1.47, 0]],
  /* head: scarred, grinning, wild black spikes */
  ['s', [.1, 1], HSK, [0, 1.6, .01], [0, 0, 0], [.9, 1.06, .95]], ['b', [.075, .014, .012], '#efe6d4', [0, 1.548, .093]], ['b', [.09, .006, .01], '#3a1a10', [0, 1.539, .09]],
  ...sym(d => [['b', [.055, .016, .02], HHR, [d * .035, 1.637, .086], [0, 0, -d * .32]], ['s', [.022, 1], HSK, [d * .09, 1.6, 0], [0, 0, 0], [.5, 1, .8]]]), ['b', [.075, .008, .006], '#6e2c1c', [-.005, 1.612, .1], [0, 0, .45]],
  ['s', [.106, 1], HHR, [0, 1.665, -.03], [0, 0, 0], [.98, .78, 1]],
  ...ring(11, a => ['k', [.036, .15, 4], HHR, [Math.cos(a) * .075, 1.69, -.03 + Math.sin(a) * .075], [Math.sin(a) * .85, 0, -Math.cos(a) * .85]]),
  ...ring(5, a => ['k', [.035, .15, 4], HHR, [Math.cos(a) * .035, 1.74, -.03 + Math.sin(a) * .035], [Math.sin(a) * .3, 0, -Math.cos(a) * .3]]),
  ...[-.055, -.02, .02, .055].map(x => ['k', [.024, .09, 4], HHR, [x, 1.672, .07], [2.35, 0, x * 4]]),
  /* black hooded mantle over the shoulders, then the long torn red cape */
  ['s', [.24, 1], HCL, [0, 1.38, -.07], [0, 0, 0], [1.14, .48, 1]], ...tatter(HCL, 0, 1.42, -.21, .52, .5, .12),
  ...tatter(HCP, 0, 1.3, -.26, .7, 1.25, .18), ...tatter(HCP2, .06, 1.22, -.3, .58, 1.05, .24, .12), ['s', [.32, 1], HCP, [.3, .62, -.34], [0, .5, .35], [.45, 1.5, .05]], ['s', [.26, 1], HCP2, [-.26, .55, -.36], [0, -.4, -.3], [.4, 1.4, .05]],
  /* right: sword arm, black plate shoulder, bandaged forearm */
  ['s', [.13, 1], HK, [-.3, 1.42, 0], [0, 0, .3], [1.1, .85, 1]], ['s', [.11, 1], HK2, [-.32, 1.33, .01], [0, 0, .35], [1.05, .6, 1]], ['k', [.03, .1, 4], HK2, [-.36, 1.52, -.02], [0, 0, .7]],
  ['c', [.062, .056, .24, 8], HK, [-.34, 1.2, .02]], ['s', [.062, 1], HK2, [-.35, 1.08, .03]], ['c', [.054, .05, .2, 8], HBD, [-.43, 1.02, .06], [.25, 0, .5]],
  ...[0, 1, 2].map(i => ['t', [.056, .011], HBD, [-.4 - i * .03, 1.06 - i * .045, .05 + i * .012], [1.4, 0, .5]]), ['s', [.058, 1], HSK, [-.52, 1.0, .08], [0, 0, 0], [1, .9, 1.1]],
  /* left: iron arm, layered plate, bandage at the wrist, a heavy fist */
  ['s', [.15, 1], HK, [.31, 1.43, 0], [0, 0, -.3], [1.1, .85, 1.05]], ['s', [.12, 1], HK2, [.33, 1.32, .01], [0, 0, -.35], [1.05, .6, 1]], ...[0, 1].map(i => ['k', [.03, .11, 4], HK2, [.33 + i * .06, 1.53 - i * .04, -.02], [0, 0, -.6 - i * .3]]),
  ...[0, 1, 2].map(i => ['c', [.078, .072, .085, 8], i % 2 ? HK2 : HK, [.355, 1.25 - i * .08, .02]]), ['t', [.08, .018], c, [.355, 1.17, .02], [1.57, 0, 0]], ['s', [.078, 1], HK, [.36, 1.0, .03]], ['k', [.03, .09, 4], HK2, [.4, .99, -.03], [-.6, 0, -.8]],
  ['c', [.078, .088, .22, 8], HK, [.37, .97, .14], [1.25, 0, 0]], ...[0, 1].map(i => ['t', [.085, .016], HBD, [.37, .975 - i * .01, .17 + i * .06]]), ['s', [.075, 1], HK2, [.37, .95, .28], [0, 0, 0], [1, .9, 1.1]],
  /* a sash in the owner's colour */
  ...tatter(c, -.12, .82, .13, .1, .26, .05),
  /* the greatsword: too big to be called a sword. a slab of iron, notched, riveted, held upright */
  ['s', [.045, 0], HSW, [-0.55, 0.90, .08]], ['c', [.028, .028, .22, 8], HLE, [-0.55, 1.02, .08]], ...[0, 1, 2].map(i => ['t', [.032, .008], HBD, [-.55, .96 + i * .05, .08], [1.57, 0, 0]]), ['b', [.36, .06, .1], HK2, [-0.55, 1.14, .08]],
  ['b', [.3, 1.4, .05], HSW, [-0.55, 1.86, .08]], ['b', [.3, .22, .05], HSW, [-0.55, 2.59, .08], [0, 0, 0], [1, 1, 1]], ['b', [.22, .2, .05], HSW, [-0.59, 2.68, .08], [0, 0, .62]],
  ...sym(d => [['b', [.02, 1.4, .055], '#9a9ca2', [-.55 + d * .14, 1.86, .08]]]), ['b', [.05, 1.2, .056], '#3e4045', [-0.55, 1.78, .08]], ['b', [.24, .5, .052], '#5a3a2e', [-0.55, 2.26, .08], [0, 0, .1], [1, 1, .5]],
  ...[1.22, 1.38].map(y => ['t', [.035, .011], '#2e2e33', [-.55, y + .06, .11]]), ...[[.14, 1.5], [-.14, 1.9], [.14, 2.15], [-.14, 2.38], [.14, 1.2]].map(([x, y]) => ['b', [.045, .05, .057], '#1e1d22', [-.55 + x, y + .06, .08], [0, 0, .7]]), ['s', [.017, 1], '#ffffff', [.036, 1.616, .09]], ['s', [.011, 1], '#f2e6d0', [-.036, 1.616, .09]]], []];

/* alien Lord: the Alien King. crouched low on long clawed hands, a long eyeless head thrust forward with a dripping mouth of teeth, a crown of curling horns and tendrils, bare ribs, pipes on its back and a huge spined tail curling high behind. c is the owner's colour, as wrist bands and a ring at the tail */
const XA = '#12161d', XA2 = '#1e252e', XA3 = '#2e3944', XA4 = '#3c4a54', XT = '#cfc8b2', XG = '#3a1a22';
Object.assign(METAL, { [XA]: [.55, .22, 0], [XA2]: [.5, .28, 0], [XA3]: [.6, .16, 0], [XA4]: [.6, .2, 0] });
PROC.alord = 1; PK.alord = [9, 9, 9, 1.44, .7, 9, 0];
const xcrv = (f, n, r0, r1, c0, c1) => { const P = []; for (let i = 0; i < n; i++) { const a = f(i / n), b = f((i + 1) / n), r = r0 + (r1 - r0) * i / n, col = i % 2 ? c1 : c0; P.push(bone(a, b, r, col), ['s', [r * .95, 1], col, b]) } return P };
BODY.alord = c => { const L = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), P = [];
  /* crouched hind legs: thigh forward to a high knee, shin back to the hock, long toes forward */
  for (const d of [-1, 1]) { const hip = [d * .15, .72, -.26], kn = [d * .25, .66, .06], hk = [d * .22, .22, -.26], ft = [d * .22, .05, -.02];
    P.push(['s', [.12, 1], XA2, L(hip, kn, .4), [0, 0, 0], [.9, .9, 1.5]], bone(hip, kn, .11, XA), ['s', [.06, 1], XA3, kn], bone(kn, hk, .07, XA2), ['s', [.045, 1], XA3, hk], bone(hk, ft, .05, XA),
      ...[-1, 0, 1].flatMap(t => [bone(ft, [ft[0] + t * .07, .03, ft[2] + .16], .02, XA2), ['k', [.014, .09, 4], XT, [ft[0] + t * .085, .03, ft[2] + .21], [1.5, 0, t * .3]]]), ['k', [.02, .14, 4], XA3, [hk[0], hk[1] + .02, hk[2] - .05], [-2.2, 0, 0]]) }
  /* pelvis and a spine climbing forward to the shoulders; bare ribs wrapping the chest */
  const sp = t => L([0, .74, -.3], [0, 1.18, .12], t); P.push(['s', [.15, 1], XA2, [0, .74, -.32], [0, 0, 0], [1, .7, .9]], ['s', [.2, 1], XA, [0, .98, -.06], [.75, 0, 0], [1, 1.5, .8]]);
  for (let i = 0; i < 9; i++) { const q = sp(i / 8); P.push(['t', [.04 + Math.sin(i / 8 * 3.14) * .02, .014], XA3, [q[0], q[1] + .06, q[2] - .03], [.75 - 1.57 + 1.57, 0, 0]], ['k', [.02, .09, 4], XA3, [q[0], q[1] + .1, q[2] - .06], [-.8, 0, 0]]) }
  for (let i = 0; i < 6; i++) { const q = sp(.25 + i * .12), y = q[1] + .02, z = q[2] - .02; for (const d of [-1, 1]) P.push(...xcrv(t => [d * .21 * Math.sin(t * 2.6), y - t * .16, z + .05 + t * .16 + .05 * Math.sin(t * 3.1)], 4, .016, .01, XA3, XA4)) }
  
  /* back pipes rising off the shoulders */
  for (const [d, l, s] of [[-1, .46, .5], [1, .46, .5], [-1, .38, 1], [1, .38, 1]]) { const a = [d * .09, 1.16, .02], b = [d * (.12 + s * .22), 1.16 + l * .8, a[2] - l * .55]; P.push(bone(a, b, .03, XA2), ['s', [.036, 1], XA3, b], ['t', [.034, .008], XA3, L(a, b, .3), [-.6, 0, 0]]) }
  /* long arms reaching down, the hands splayed on the floor */
  for (const d of [-1, 1]) { const sh = [d * .21, 1.1, .08], el = [d * .36, .7, .14], wr = [d * .28, .24, .4], hd = [d * .29, .07, .5];
    P.push(['s', [.075, 1], XA2, sh], ['s', [.07, 1], XA, L(sh, el, .45), [0, 0, 0], [.9, 1.5, .9]], bone(sh, el, .075, XA), ['s', [.045, 1], XA3, el], bone(el, wr, .058, XA2), ['s', [.06, 1], XA, L(el, wr, .3), [0, 0, 0], [.9, 1.6, .9]], ['t', [.042, .01], c, L(el, wr, .78), [.9, 0, 0]], bone(wr, hd, .035, XA), ['s', [.04, 1], XA2, hd],
      ...[-1.5, -.5, .5, 1.5].flatMap(t => { const tip = [hd[0] + t * .05 + d * .02, .02, hd[2] + .2 - Math.abs(t) * .03]; return [bone(hd, tip, .016, XA2), ['k', [.012, .12, 4], XT, [tip[0] + t * .015, .02, tip[2] + .05], [1.5, 0, t * .2]]] })) }
  /* neck and the long head, nose down; the jaw hangs open over strings of drool */
  P.push(bone([0, 1.14, .14], [0, 1.16, .34], .07, XA), ...[0, 1, 2].map(i => ['t', [.07, .012], XA3, [0, 1.15, .18 + i * .06], [0, 0, 0]].map((x, j) => j === 4 ? [1.57, 0, 0] : x)),
    ['s', [.15, 1], XA3, [0, 1.13, .5], [.55, 0, 0], [.8, .75, 2.1]], ['s', [.085, 1], XA2, [0, .99, .64], [.4, 0, 0], [.85, .7, 1.4]], ['s', [.05, 1], XA, [0, .92, .74]],
    ['b', [.11, .03, .13], XG, [0, .9, .7], [.3, 0, 0]], ...[-.04, -.026, -.013, 0, .013, .026, .04].flatMap(x => [['k', [.008, .05, 4], XT, [x, .9, .77 - Math.abs(x) * .9], [3.14, 0, 0]], ['k', [.008, .045, 4], XT, [x, .835, .74 - Math.abs(x) * .9]]]),
    ['b', [.09, .025, .14], XA, [0, .81, .69], [-.35, 0, 0]], ...[[.02, .17], [-.025, .12], [.0, .2]].map(([x, l]) => ['c', [.004, .002, l * .6, 4], '#d8dccf', [x, .8 - l * .3 + .03, .76]]));
  /* the crown: a broad crest behind the head, two great horns curling up and in, two more sweeping back, and tendrils hanging behind */
  P.push(['s', [.17, 1], XA2, [0, 1.32, .33], [-.7, 0, 0], [1.05, .42, 1.6]], ...[0, 1, 2, 3, 4].map(i => ['t', [.07 - i * .008, .01], XA4, [0, 1.3 + i * .015, .4 - i * .05], [.9, 0, 0]]));
  for (const d of [-1, 1]) { P.push(...xcrv(t => [d * (.06 + .22 * Math.sin(t * 2.2) - .06 * t), 1.32 + t * .62, .38 - .2 * t + .1 * Math.sin(t * 3)], 12, .06, .01, XA2, XA3),
      ...xcrv(t => [d * (.05 + .14 * t), 1.34 + .5 * Math.sin(t * 2.4), .24 - .5 * t], 10, .045, .008, XA3, XA2),
      ...xcrv(t => [d * (.04 + .06 * t), 1.3 + .3 * Math.sin(t * 2.8), .44 + .1 * t], 6, .02, .005, XA3, XA4));
    for (const [k, s] of [[.5, .12], [.9, .2]]) P.push(...xcrv(t => [d * (.08 + s * t), 1.26 - t * .45 + .15 * t * t, .2 - t * .35], 8, .022, .006, XA2, XA)) }
  /* the tail: thick at the root, rising high behind, spined on top, a blade at the tip */
  const tl = t => [.18 * Math.sin(t * 4.5), .74 + 1.25 * Math.sin(t * 2.4) * (1 - t * .25), -.42 - 1.15 * t + .35 * t * t * t];
  for (let i = 0; i < 36; i++) { const t = i / 35, q = tl(t), r = .1 - t * .085; P.push(['s', [r, 1], i % 3 ? XA2 : XA3, q]); if (i % 3 === 0 && i > 2) P.push(['k', [r * .45, r * 1.4, 4], XA3, [q[0], q[1] + r * 1.1, q[2]], [-.4, 0, 0]]) }
  const te = tl(1); P.push(['t', [.08, .016], c, tl(.06), [.5, 0, 0]], ['k', [.06, .32, 4], XT, [te[0], te[1] - .1, te[2] + .1], [2.4, 0, 0], [1, 1, .2]]);
  return [P, [['s', [.012, 0], '#7cff9a', [.028, .88, .78]], ['s', [.012, 0], '#7cff9a', [-.028, .88, .78]]]] };
/* face hugger: a ribbed tan carapace, two swollen sacs, eight long knuckled fingers and a long ringed tail. stand=1 for the walking Skitterling, 0 for the one clinging to a face */
const HG = '#b08a3e', HG2 = '#8f6a2c', HG3 = '#a07436', HGD = '#5e4220', YV3 = new T.Vector3(0, 1, 0);
const bone = (a, b, r, col) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(YV3, d.normalize())); return ['c', [r * .85, r, l, 6], col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e.x, e.y, e.z]] };
const hug = (stand, c) => { const y0 = stand ? .26 : 0, P = [];
  /* ribbed back plates, front to back */
  for (let i = 0; i < 8; i++) { const z = .14 - i * .05, w = .1 - Math.abs(i - 2) * .008; P.push(['s', [w, 1], i % 2 ? HG2 : HG, [0, y0 + .02, z], [0, 0, 0], [1, .45, .5]], ['t', [w * .9, .008], HGD, [0, y0 + .03, z - .02], [1.57, 0, 0], [1, .5, 1]]) }
  P.push(['s', [.07, 1], HG3, [0, y0 + .03, .2], [0, 0, 0], [1, .5, .8]]);
  /* the two swollen sacs */
  P.push(...sym(d => [['s', [.1, 1], HG3, [d * .13, y0, -.1], [0, d * .3, 0], [1, .55, 1.35]], ['t', [.07, .006], HGD, [d * .13, y0 + .03, -.1], [1.57, 0, 0], [1, 1.3, 1]]]));
  /* eight fingers: out from the front of the body, three knuckled segments each */
  for (const d of [-1, 1]) for (const [k, a] of [.2, .6, 1.05, 1.5].entries()) { const ca = Math.cos(a), sa = Math.sin(a) * d, o = [d * .05, y0 + .02, .16 - k * .04];
    const p1 = [o[0] + sa * .16, o[1] + (stand ? .1 : .015), o[2] + ca * .16], p2 = [p1[0] + sa * .15, stand ? .12 : o[1], p1[2] + ca * .15], p3 = [p2[0] + sa * .09, stand ? 0 : o[1] - .02, p2[2] + ca * .09 - (stand ? 0 : .03)];
    P.push(bone(o, p1, .02, HG), ['s', [.024, 1], HG2, p1], bone(p1, p2, .017, HG), ['s', [.02, 1], HG2, p2], bone(p2, p3, .013, HG3), ['k', [.012, .05, 4], HGD, p3, [stand ? 3.14 : 1.57, 0, 0]]) }
  /* the tail: long rings, curling */
  const T0 = [0, y0, -.22]; for (let i = 0; i < 44; i++) { const t = i / 43, a = t * (stand ? 5.2 : 1.2), r = .42 * (1 - t * .55);
    P.push(['s', [.042 - t * .026, 1], i % 2 ? HG2 : HG, stand ? [Math.sin(a) * r * .9, y0 * (1 - t) + .04 + Math.sin(t * 3.14) * .12, T0[2] - .1 - (1 - Math.cos(a)) * r * .6 - t * .2] : [Math.sin(a) * .1, 0, T0[2] - t * .75], [0, 0, 0], [1, .8, 1.2]]) }
  if (c) P.push(['b', [.03, .012, .3], c, [0, y0 + .065, -.02]]);
  return P };
BODY.hugger = () => [hug(0), []];
PROC.a_jung = 1; BODY.a_jung = c => [hug(1, c), []];
/* the pod Brood Fall drops: leathery, veined, four lips at the top */
BODY.egg = () => [[['s', [.25, 1], '#7f7f56', [0, .32, 0], [0, 0, 0], [1, 1.3, 1]], ['s', [.22, 1], '#6a6a44', [0, .3, .03], [0, 0, 0], [1.05, 1.2, 1]], ['c', [.3, .34, .08, 12], '#16161a', [0, .03, 0]],
  ...ring(4, a => ['s', [.16, 1], '#7a3a48', [Math.cos(a) * .1, .66, Math.sin(a) * .1], [Math.sin(a) * .7, 0, -Math.cos(a) * .7], [1, .25, .7]]), ...[0, 1, 2].map(i => ['t', [.25 - Math.abs(i - 1) * .04, .012], '#4e4e32', [0, .2 + i * .14, 0], [1.57, 0, 0]])], [['s', [.07, 1], '#b8ff6a', [0, .7, 0]]]];

/* Nexus walls, one look per race. each piece runs along x for one hex edge to the next (1.8 long), faces out along +z. c is the owner's colour */
const L2 = .9, span = (n, f) => Array.from({ length: n }, (_, i) => f(-L2 + (i + .5) * 2 * L2 / n, i));
Object.assign(BODY, {
  b_wall_human: c => [[['b', [1.85, .12, .5], ROCK, [0, .06, 0]], ['b', [1.8, .78, .36], STONE, [0, .5, 0]], ...span(6, (x, i) => ['b', [.2, .07, .37], i % 2 ? ROCK : '#4e4954', [x, .3 + (i % 3) * .14, 0]]),
    ...span(5, x => ['b', [.22, .2, .4], STONE, [x, .98, 0]]), ['b', [1.82, .06, .42], ROCK, [0, .88, 0]], ['b', [.36, .5, .02], c, [0, .55, .19]], ['b', [.4, .05, .04], GOLD, [0, .81, .19]], ...[-.6, .6].map(x => ['b', [.06, .14, .03], '#120b09', [x, .62, .185]])], []],
  b_wall_demon: c => [[['b', [1.85, .12, .5], '#1b171e', [0, .06, 0]], ['b', [1.78, .72, .32], DARK, [0, .46, 0], [0, 0, 0]], ...span(7, (x, i) => ['k', [.08, .55 + (i % 2) * .25, 4], '#221b28', [x, .95 + (i % 2) * .12, 0]]),
    ...span(4, x => ['k', [.05, .32, 4], BONE, [x, .55, .25], [1.25, 0, 0]]), ['s', [.11, 1], BONE, [0, .55, .17], [0, 0, 0], [1, 1.1, .8]], ['b', [1.8, .05, .02], c, [0, .2, .17]], ['b', [1.8, .03, .34], '#3a0a06', [0, .8, 0]]],
    [...span(5, x => ['b', [.02, .4, .01], '#ff4a1a', [x + .1, .45, .165], [0, 0, .35]]), ...[-1, 1].map(d => ['s', [.02, 0], '#ff3a1a', [d * .035, .58, .26]])]],
  b_wall_beast: c => [[['s', [.32, 1], '#141a1c', [0, .1, 0], [0, 0, 0], [3, .4, .9]], ...span(9, (x, i) => ['c', [.07, .09, .85 + (i % 3) * .18, 8], i % 2 ? '#1e252e' : '#12161d', [x, .45, (i % 2) * .05 - .02], [0, 0, (i % 2 ? .12 : -.12)]]),
    ...span(4, x => ['t', [.2, .04, 3.14], '#2e3944', [x, .55, .05], [0, 0, 0], [1, 1.3, 1]]), ['b', [1.7, .1, .28], '#1a2026', [0, .92, 0], [0, 0, 0]], ...span(3, x => ['s', [.12, 1], '#6a6a44', [x, .3, .2], [0, 0, 0], [1, 1.2, 1]]), ['b', [1.8, .04, .02], c, [0, .14, .25]]],
    span(3, x => ['s', [.035, 0], '#8aff4a', [x, .42, .3]])],
  b_wall_mage: c => [[['b', [1.85, .12, .5], '#2c3150', [0, .06, 0]], ['b', [1.75, .55, .3], '#3d4470', [0, .38, 0]], ...[-.82, 0, .82].map(x => ['c', [.13, .16, 1.05, 6], '#2c3150', [x, .52, 0]]), ...[-.82, 0, .82].map(x => ['k', [.13, .24, 6], GOLD, [x, 1.17, 0]]),
    ['t', [.35, .025], GOLD, [-.41, .66, .16], [0, 0, 0], [1, .6, 1]], ['t', [.35, .025], GOLD, [.41, .66, .16], [0, 0, 0], [1, .6, 1]], ['b', [1.75, .05, .02], c, [0, .2, .16]]],
    [...[-.41, .41].map(x => ['s', [.07, 1], '#7fb8ff', [x, .66, .17]]), ...[-.82, 0, .82].map(x => ['s', [.05, 0], '#b08cff', [x, 1.36, 0]]), ['b', [1.6, .025, .01], '#7ab0ff', [0, .5, .155]]]],
  b_wall_dino: c => [[['b', [1.85, .1, .5], '#3b3a2c', [0, .05, 0]], ...span(9, (x, i) => ['c', [.06, .075, .95 + (i % 3) * .22, 6], i % 2 ? WOOD : '#4a3220', [x, .5 + (i % 3) * .11, 0], [(i % 2 ? .08 : -.06), 0, 0]]), ...span(9, (x, i) => ['k', [.065, .16, 6], BONE, [x, 1.05 + (i % 3) * .22, 0]]),
    ...[-.5, .5].map(x => ['t', [.4, .045, 3.14], BN, [x, .1, .12], [0, 0, 0], [1, 1.6, 1]]), ['b', [1.8, .05, .05], '#6a4a2a', [0, .45, .09]], ['b', [1.8, .05, .05], '#6a4a2a', [0, .8, .09]], ['b', [.3, .25, .02], c, [0, .62, .12]]], []],
  b_wall_fish: c => [[['s', [.3, 1], '#3a4a4c', [0, .1, 0], [0, 0, 0], [3.1, .45, .9]], ...span(7, (x, i) => ['s', [.2 + (i % 2) * .05, 1], i % 3 === 0 ? '#8a3a3a' : i % 3 === 1 ? '#c46a5a' : '#6a4a5a', [x, .35 + (i % 2) * .12, 0], [0, i, 0], [.8, 1.6, .7]]),
    ...span(6, (x, i) => ['k', [.04, .4 + (i % 2) * .2, 5], '#d88a7a', [x + .1, .75 + (i % 2) * .1, .03], [0, 0, (i % 2 ? .4 : -.4)]]), ...span(4, x => ['t', [.08, .03, 3.14], '#e8d8c0', [x, .45, .2], [0, 0, 0]]), ['b', [1.8, .04, .02], c, [0, .16, .26]]],
    span(4, x => ['s', [.03, 0], '#5ad8ff', [x - .1, .6, .22]])],
  b_wall_fairy: c => [[['s', [.3, 1], '#262418', [0, .1, 0], [0, 0, 0], [3.1, .4, .9]], ...span(10, (x, i) => ['c', [.025, .04, .9 + (i % 3) * .2, 5], i % 2 ? '#3a3020' : '#2a2618', [x, .45, (i % 3 - 1) * .08], [(i % 2 ? .35 : -.35), 0, (i % 3 - 1) * .3]]),
    ...span(14, (x, i) => ['k', [.02, .12, 4], '#4a4030', [x, .3 + (i % 4) * .18, .1], [1.3, 0, i]]), ...span(5, (x, i) => ['s', [.16, 1], '#2a3a20', [x, .55 + (i % 2) * .15, -.02], [0, 0, 0], [1.2, .8, .9]]),
    ...span(3, x => ['c', [.02, .03, .14, 6], '#d8ccb0', [x + .12, .15, .2]]), ...span(3, x => ['s', [.07, 1], '#8a2a4a', [x + .12, .24, .2], [0, 0, 0], [1, .5, 1]]), ['b', [1.8, .04, .02], c, [0, .1, .27]]],
    [...span(5, (x, i) => ['s', [.025, 0], i % 2 ? '#ff9be8' : '#c04cff', [x, .7 + (i % 3) * .12, .2]])]],
});
/* Patch 4.0: Nexus walls for the newer races, each with its own look (team colour comes from c) */
Object.assign(BODY, {
  /* Ashwyrms, Basalt Wall: stacked cooled-lava blocks, gold rivets, molten seams */
  b_wall_wyrm: c => [[['b', [1.85, .12, .5], '#17120f', [0, .06, 0]], ...span(5, (x, i) => ['b', [.34, .42 + (i % 2) * .12, .36], i % 2 ? '#26201c' : '#1d1815', [x, .33 + (i % 2) * .06, 0], [0, (i % 3 - 1) * .08, 0]]),
    ...span(4, (x, i) => ['b', [.42, .3, .32], '#2a221d', [x, .78 + (i % 2) * .05, 0], [0, 0, (i % 2 ? .06 : -.06)]]), ...span(5, x => ['k', [.09, .22, 5], '#1d1815', [x, 1.05, 0]]),
    ...span(8, (x, i) => ['s', [.03, 1], GOLD, [x, .3 + (i % 2) * .35, .19]]), ['b', [1.8, .05, .02], c, [0, .16, .19]]],
    [...span(4, (x, i) => ['b', [.02, .5, .01], '#ff6a1a', [x + .22, .45, .185], [0, 0, (i % 2 ? .3 : -.3)]]), ['b', [1.7, .02, .01], '#ff8a2a', [0, .6, .185]], ...span(5, x => ['s', [.025, 0], '#ffb03a', [x, 1.16, 0]])]],
  /* Kilnforged, Riveted Bulwark: boiler plates, rivet rows, a pipe run and glowing furnace vents */
  b_wall_mech: c => [[['b', [1.85, .12, .5], '#24201d', [0, .06, 0]], ...span(3, (x, i) => ['b', [.58, .82, .3], i % 2 ? '#4a4038' : '#3e3630', [x, .5, 0]]),
    ...span(3, x => ['b', [.6, .06, .34], '#6a4a2a', [x, .93, 0]]), ...span(12, (x, i) => ['s', [.022, 1], '#8a7a6a', [x, i % 2 ? .25 : .78, .16]]),
    ['c', [.05, .05, 1.8, 8], '#7a5a3a', [0, .66, .2], [0, 0, 1.57]], ...[-.6, .6].map(x => ['c', [.07, .07, .16, 8], '#5a4a3a', [x, .66, .2], [0, 0, 1.57]]),
    ...[-.9, .9].map(x => ['c', [.06, .08, .5, 8], '#3a3430', [x, 1.15, 0]]), ['b', [1.8, .05, .02], c, [0, .15, .17]]],
    [...span(3, x => ['b', [.22, .07, .01], '#ff7a2a', [x, .42, .155]]), ...[-.9, .9].map(x => ['s', [.04, 0], '#ffa040', [x, 1.42, 0]])]],
  /* Eclipse Elves, Blackwood Wall: dark timber posts bound by roots, a dimmed sun disc on the front */
  b_wall_elf: c => [[['s', [.3, 1], '#14121a', [0, .1, 0], [0, 0, 0], [3.1, .4, .9]], ...span(7, (x, i) => ['c', [.07, .09, 1 + (i % 3) * .18, 7], i % 2 ? '#1e1a24' : '#16131c', [x, .55 + (i % 3) * .09, 0]]),
    ...span(7, (x, i) => ['k', [.08, .22, 7], '#16131c', [x, 1.15 + (i % 3) * .18, 0]]), ...[.35, .75].map(y => ['t', [.95, .025, 3.14], '#2a2418', [0, y, -.85], [0, 0, 0], [1, .4, 1]]),
    ...span(4, (x, i) => ['c', [.02, .035, .5, 5], '#2a2418', [x + .1, .3, .12], [.3, 0, (i % 2 ? .5 : -.5)]]), ['t', [.2, .03], '#3a3448', [0, .7, .13]], ['s', [.16, 1], '#0a0810', [0, .7, .12], [0, 0, 0], [1, 1, .3]], ['b', [1.8, .04, .02], c, [0, .12, .2]]],
    [['t', [.18, .012], '#c8a8ff', [0, .7, .15]], ...span(3, x => ['s', [.025, 0], '#9a7aff', [x, 1.0, .1]])]],
  /* Ashen Reapers, Ossuary Wall: grave-iron frame packed with stacked skulls and long bones */
  b_wall_reaper: c => [[['b', [1.85, .12, .5], '#1a1a1c', [0, .06, 0]], ['b', [1.78, .7, .26], '#2a2a2e', [0, .45, 0]],
    ...span(6, (x, i) => ['s', [.11, 1], BONE, [x, .32, .12], [0, 0, 0], [1, .9, .8]]), ...span(5, x => ['s', [.11, 1], '#c8c0a8', [x, .58, .12], [0, 0, 0], [1, .9, .8]]),
    ...span(4, x => ['c', [.03, .03, .4, 6], BONE, [x, .78, .13], [0, 0, 1.57]]), ...[-.9, -.3, .3, .9].map(x => ['c', [.035, .035, 1.1, 6], '#3a3a40', [x, .6, .16]]),
    ...[-.9, -.3, .3, .9].map(x => ['k', [.05, .16, 4], '#3a3a40', [x, 1.22, .16]]), ['b', [1.8, .04, .05], '#3a3a40', [0, .9, .16]], ['b', [1.8, .05, .02], c, [0, .15, .17]]],
    span(6, x => ['s', [.018, 0], '#9aff9a', [x, .33, .21]])],
  /* Threadbound, Stage Fence: painted theatre flats on struts, crimson cord swags and brass pegs */
  b_wall_puppet: c => [[['b', [1.85, .12, .5], '#2a1a14', [0, .06, 0]], ...span(3, (x, i) => ['b', [.56, .9 - (i % 2) * .12, .06], i % 2 ? '#c8b088' : '#a88a60', [x, .55 - (i % 2) * .06, .05]]),
    ...span(3, (x, i) => ['b', [.5, .2, .065], i % 2 ? '#5a2a3a' : '#2a3a5a', [x, .35, .055]]), ...span(3, (x, i) => ['k', [.12, .2, 3], i % 2 ? '#a88a60' : '#c8b088', [x, 1.05 - (i % 2) * .12, .05]]),
    ...[-.88, -.3, .3, .88].map(x => ['b', [.05, .8, .05], WOOD, [x, .5, -.08], [.25, 0, 0]]), ...[-.6, 0, .6].map(x => ['t', [.28, .018, 3.14], '#a01a2a', [x, .9, .12], [3.14, 0, 0], [1, .5, 1]]),
    ...[-.88, -.3, .3, .88].map(x => ['s', [.035, 1], GOLD, [x, .9, .12]]), ['b', [1.8, .05, .02], c, [0, .15, .12]]], []],
  /* Night Phantoms, Spirit Fence: lashed bamboo stakes, three-colour cloth tied to the posts, small lanterns */
  b_wall_ghost: c => [[['b', [1.85, .08, .5], '#22261c', [0, .04, 0]], ...span(11, (x, i) => ['c', [.035, .04, .85 + (i % 3) * .15, 6], i % 2 ? '#8a8a4a' : '#9a9a5a', [x, .45 + (i % 3) * .07, 0]]),
    ...[.3, .7].map(y => ['b', [1.8, .03, .03], '#6a6a3a', [0, y, .05]]), ...[-.6, 0, .6].flatMap(x => ['#c8a8d8', '#e8d870', '#d86a7a'].map((col, j) => ['b', [.05, .3, .015], col, [x + (j - 1) * .055, .62, .06], [0, 0, (j - 1) * .12]])),
    ...[-.85, .85].map(x => ['c', [.06, .06, .12, 8], '#2a1a14', [x, 1.02, .08]]), ['b', [1.8, .04, .02], c, [0, .1, .07]]],
    [...[-.85, .85].map(x => ['s', [.045, 0], '#ffc870', [x, 1.02, .08]]), ...span(3, x => ['s', [.02, 0], '#b8e8ff', [x + .3, .9, .1]])]],
});

/* demon Lord: a horned devil. tall ridged horns, a snarling face with burning eyes and pointed ears, a hugely muscled red body cracked with fire, goat legs on hooves, a black loincloth, a trident in the right hand and a long tail coiled at its feet. c is the owner's colour, as a sash and a stone in the belt */
const DR = '#5a1009', DR2 = '#74180d', DR3 = '#2c0605', DH = '#221a1c', DH2 = '#45373a', DCL = '#141012', DLC = '#18120f', DFI = '#ff6a10', DK = '#191416', DK2 = '#2a2226', DHN = '#d8b48a';
Object.assign(METAL, { [DCL]: [.7, .3, 0], [DH]: [.3, .35, 0], [DH2]: [.3, .4, 0] });
const crv = (f, n, r0, r1, c0, c1 = c0) => { const P = []; for (let i = 0; i < n; i++) { const a = f(i / n), b = f((i + 1) / n), r = r0 + (r1 - r0) * i / n, col = i % 2 ? c1 : c0; P.push(bone(a, b, r, col), ['s', [r * .95, 1], col, b]) } return P };
PROC.dlord = 1;
BODY.dlord = c => [[
  /* goat legs: heavy thighs, a backward hock, black hooves under tufts of dark fur */
  ...sym(d => [['s', [.13, 1], DR, [d * .14, .8, .02], [0, 0, d * .1], [.85, 1.35, .95]], ['s', [.08, 1], DR2, [d * .15, .62, .09]], bone([d * .15, .58, .08], [d * .15, .3, -.09], .072, DR), ['s', [.075, 1], DR2, [d * .15, .46, -.04], [0, 0, 0], [.8, 1.3, .8]],
    ['s', [.052, 1], DR3, [d * .15, .29, -.09]], bone([d * .15, .29, -.09], [d * .15, .09, .01], .045, DR3), ['s', [.07, 1], '#2a0c0a', [d * .15, .12, -.01], [0, 0, 0], [1, .8, 1]], ['c', [.055, .072, .09, 8], DCL, [d * .15, .045, .03]], ['b', [.012, .09, .13], DCL, [d * .15, .045, .05]]]),
  /* pelvis, belt, black loincloth and a sash in the owner's colour */
  ['s', [.16, 1], DR3, [0, .96, 0], [0, 0, 0], [1, .7, .8]], ['t', [.165, .03], '#2a1c14', [0, .95, 0], [1.57, 0, 0], [1, .78, 1]], ['s', [.04, 1], DHN, [0, .95, .14], [0, 0, 0], [1, 1, .6]], ['s', [.018, 1], c, [0, .95, .165]],
  ...tatter(DLC, 0, .93, .15, .3, .46), ...tatter(DLC, 0, .93, -.15, .3, .4, 0, 3.14), ...tatter(c, .12, .92, .1, .1, .32, 0, .6),
  /* torso: a V of muscle. abs, obliques, a broad chest, traps rising to the neck */
  ['c', [.155, .135, .26, 10], DR, [0, 1.1, 0], [0, 0, 0], [1, 1, .72]], ...[0, 1, 2].flatMap(i => sym(d => [['s', [.044, 1], DR2, [d * .048, 1.02 + i * .07, .1], [0, 0, 0], [1, .78, .5]]])), ['b', [.008, .22, .02], DR3, [0, 1.1, .118]],
  ...sym(d => [['s', [.06, 1], DR, [d * .12, 1.08, .05], [0, 0, d * .3], [.7, 1.4, .6]], ...[0, 1, 2].map(i => ['s', [.024, 1], DR2, [d * .15, 1.17 + i * .045, .07], [0, 0, d * .5], [1.3, .6, .6]])]),
  ['s', [.19, 1], DR, [0, 1.32, -.01], [0, 0, 0], [1, .8, .72]], ...sym(d => [['s', [.095, 1], DR2, [d * .085, 1.33, .075], [0, 0, d * .25], [1.05, .72, .62]], ['s', [.08, 1], DR, [d * .1, 1.47, -.02], [0, 0, -d * .5], [1.15, .6, .8]]]),
  /* a ridge of black spines down the back */
  ...[0, 1, 2, 3, 4, 5].map(i => ['k', [.026, .13 - i * .01, 4], DH, [0, 1.48 - i * .1, -.13 + i * .008], [-1.95, 0, 0]]),
  /* arms: round shoulders, thick biceps and forearms, black claws */
  ...sym(d => [['s', [.1, 1], DR, [d * .3, 1.42, 0], [0, 0, d * .3], [1.05, .82, .9]], ['k', [.02, .09, 4], DH, [d * .27, 1.5, .03], [0, 0, -d * .3]], ['k', [.026, .12, 4], DH, [d * .33, 1.52, -.03], [0, 0, -d * .5]], ['s', [.07, 1], DR2, [d * .33, 1.26, .03], [0, 0, 0], [.9, 1.7, .95]], ['s', [.055, 1], DR3, [d * .35, 1.1, .02]],
    bone([d * .35, 1.1, .02], [d * .4, .88, .09], .068, DR), ['s', [.065, 1], DR2, [d * .37, 1.03, .05], [0, 0, 0], [.9, 1.4, .9]], ['t', [.06, .012], DCL, [d * .395, .95, .07], [1.57, 0, 0]],
    ['s', [.062, 1], DR3, [d * .41, .83, .11], [0, 0, 0], [1, 1.1, .9]], ...[-1.5, -.5, .5, 1.5].map(t => ['k', [.012, .11, 4], DCL, [d * .41 + t * .022, .76, .15], [2.6, 0, t * .15]])]),
  /* the trident, upright in the right hand */
  ['c', [.019, .019, 1.5, 6], '#1a1416', [-.41, 1.6, .12]], ...[.86, .8, .92].map(y => ['t', [.026, .009], DH2, [-.41, y, .12], [1.57, 0, 0]]), ['k', [.03, .1, 4], DH2, [-.41, .81, .12], [3.14, 0, 0]],
  ['s', [.04, 1], DH2, [-.41, 2.33, .12]], ['b', [.28, .035, .035], DCL, [-.41, 2.37, .12]], ...sym(d => [...crv(t => [-.41 + d * (.14 - .04 * t * t), 2.37 + t * .26, .12], 3, .02, .014, DCL), ['k', [.03, .12, 4], DCL, [-.41 + d * .1, 2.68, .12]], ['k', [.016, .07, 3], DCL, [-.41 + d * .16, 2.53, .12], [0, 0, d * 2.4]]]),
  ['c', [.018, .02, .3, 6], DCL, [-.41, 2.52, .12]], ['k', [.035, .15, 4], DCL, [-.41, 2.74, .12]], ...sym(d => [['k', [.014, .06, 3], DCL, [-.41 + d * .03, 2.6, .12], [0, 0, d * 2.4]]]),
  /* neck, then the head: brow drawn into a scowl, a mouth of fangs, a beard spike, pointed ears */
  ['c', [.07, .09, .14, 8], DR, [0, 1.54, .01]], ['s', [.095, 1], DR, [0, 1.67, 0], [0, 0, 0], [.92, 1, 1]], ['s', [.068, 1], DR2, [0, 1.61, .065], [0, 0, 0], [.95, 1, .9]],
  ...sym(d => [['b', [.08, .034, .05], DR3, [d * .043, 1.688, .09], [.25, 0, -d * .45]], ['s', [.03, 1], '#0c0202', [d * .036, 1.668, .095], [0, 0, 0], [1.3, .6, .6]], ['s', [.028, 1], DR2, [d * .058, 1.635, .085]], ['k', [.024, .15, 4], DR, [d * .1, 1.69, -.01], [0, 0, -d * 1.2], [1, 1, .4]]]),
  ['k', [.02, .05, 4], DR3, [0, 1.645, .135], [1.4, 0, 0]], ['b', [.085, .04, .035], '#120202', [0, 1.57, .115]], ['b', [.09, .02, .05], DR3, [0, 1.545, .1]], ...[-.03, -.015, 0, .015, .03].flatMap(x => [['k', [.006, .022, 3], '#e8dcc4', [x, 1.584, .13], [3.14, 0, 0]], ['k', [.006, .02, 3], '#e8dcc4', [x, 1.566, .13]]]),
  ...sym(d => [['k', [.009, .045, 3], '#f0e6d0', [d * .033, 1.575, .13], [3.14, 0, 0]]]), ['k', [.022, .11, 4], '#2a0c0a', [0, 1.49, .1], [2.95, 0, 0]],
  /* horns: tall and ridged, rising from the temples and curling in at the tips; a crest of spikes between them */
  ...sym(d => crv(t => [d * (.06 + .11 * Math.sin(t * 2.6) - .02 * t), 1.72 + t * .72, -.02 - .1 * Math.sin(t * 3.1) + .05 * t * t], 14, .05, .007, DH, DH2)),
  ...[0, 1, 2, 3].map(i => ['k', [.016, .07 - i * .01, 4], DH, [0, 1.77 - i * .02, .04 - i * .04], [-.4 - i * .3, 0, 0]])],
  [...sym(d => [['b', [.034, .009, .004], '#ffb020', [d * .036, 1.668, .112], [0, 0, -d * .3]], ['s', [.006, 0], '#fff2a0', [d * .036, 1.668, .114]]]), ...[[-.05, 1.3, .14, .35], [.06, 1.25, .14, -.3], [0, 1.08, .12, 0], [-.1, 1.15, .1, .6], [.1, 1.36, .12, -.5]].map(([x, y, z, r]) => ['b', [.01, .1, .004], DFI, [x, y, z], [0, 0, r]])]];
/* the wings a demon Lord grows at three stacks: arm bones, four fingers, torn membrane, hooked claws */
BODY.dwing = () => { const P = []; for (const d of [-1, 1]) { const sh = [d * .18, 1.5, -.18], wr = [d * 1.05, 2.25, -.45]; P.push(bone(sh, wr, .05, DR3), ['s', [.07, 1], DR3, wr], ['k', [.04, .22, 4], DHN, [wr[0] + d * .05, wr[1] + .12, wr[2]], [0, 0, -d * .6]]);
    const tips = [[d * 1.7, 1.7, -.5], [d * 1.75, 1.15, -.45], [d * 1.45, .7, -.4], [d * .95, .55, -.33]]; let prev = sh;
    for (const t of tips) { P.push(bone(wr, t, .022, DR3), ['k', [.025, .16, 4], DHN, t, [0, 0, d * 2.5]]); const a = [wr[0], wr[1], wr[2]], dv = new T.Vector3(t[0] - a[0], t[1] - a[1], t[2] - a[2]), gap = new T.Vector3(prev[0] - t[0], prev[1] - t[1], prev[2] - t[2]).length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(YV3, dv.clone().normalize())), pn = new T.Vector3(prev[0] - t[0], prev[1] - t[1], 0).normalize();
      for (const [f, o] of [[.62, '#4a1010'], [.4, '#5e1612']]) P.push(['b', [gap * f, dv.length() * .96, .012], o === '#4a1010' ? '#3a0c0a' : '#4e120e', [a[0] + dv.x / 2 + pn.x * gap * f / 2.2, a[1] + dv.y / 2 + pn.y * gap * f / 2.2, a[2] + dv.z / 2 - .01], [e.x, e.y, e.z]]); prev = t } } return [P, []] };
/* Horned Skull: a buffalo skull on a black pillar, purple fire in the eyes */
BODY.b_skull = c => [[['c', [.36, .44, .2, 8], '#1b171e', [0, .1, 0]], ['c', [.2, .26, .8, 8], DK, [0, .6, 0]], ['c', [.27, .27, .06, 8], c, [0, .3, 0]], ['s', [.22, 1], '#d6c8aa', [0, 1.18, .05], [0, 0, 0], [.95, .85, 1.15]], ['b', [.16, .2, .2], '#c9b993', [0, 1.02, .22]],
  ...sym(d => [['s', [.05, 1], '#140810', [d * .08, 1.2, .25]], bone([d * .14, 1.26, .05], [d * .42, 1.22, .04], .065, '#cdb48a'), ['s', [.06, 1], '#cdb48a', [d * .42, 1.22, .04]], bone([d * .42, 1.22, .04], [d * .62, 1.42, .03], .05, '#d8c49c'), ['s', [.045, 1], '#d8c49c', [d * .62, 1.42, .03]], ['k', [.045, .3, 6], '#e8d8b8', [d * .64, 1.56, .03], [0, 0, -d * .15]]])],
  [...sym(d => [['s', [.035, 0], '#c04cff', [d * .08, 1.2, .29]]]), ['s', [.05, 0], '#9a3aff', [0, .7, .26]]]];
MESH.a_spawn = MESH.alord; PK.a_spawn = LP;

/* three newer races are built from primitives like the buildings, in a grim weathered style. c is the owner's colour, worn as war paint, tattered cloth or a banner */
const sym = f => [-1, 1].flatMap(f), PI = Math.PI, BN = '#a39478', BN2 = '#7d7058', RUST = '#6a3a22', GORE = '#4a1210', BRZ = '#7d5a24', CL = '#1c1a1e';
/* Fiend Shrine (original design): a stepped plinth heaped with horned skulls, red lacquer posts, a gate shaped like a fanged maw around a teal glow,
   a two-tier dark-teal roof with upturned red eaves, a fanged skull on the ridge and great curved horns sweeping up from the roof. c: the owner's band */
BODY.b_fane = c => { const FS = '#221b20', FS2 = '#31272d', LAC = '#9e1c18', LAC2 = '#6e1210', TIL = '#1b3438', TIL2 = '#24464a', BNW = '#d9ceb4', FANG = '#ece3cc', HRN = '#4c5963', HRN2 = '#6b7883', GUM = '#4a0a12';
  const skulls = [[-.42, .26, .34], [-.2, .24, .44], [.2, .24, .44], [.42, .26, .34], [-.5, .24, -.1], [.5, .24, -.1], [-.3, .36, .4], [.32, .36, .38], [0, .22, .5]].flatMap(([x, y, z], i) => [['s', [.085, 1], i % 2 ? BNW : '#c9bd9f', [x, y, z], [0, 0, 0], [1, .85, 1.1]], ['k', [.025, .14, 5], '#bfb293', [x + (x > 0 ? .08 : -.08), y + .06, z], [0, 0, x > 0 ? -1.1 : 1.1]]]);
  const fangs = [...[-.2, -.12, -.04, .04, .12, .2].map((x, i) => ['k', [.035, .13 + (i % 2) * .04, 5], FANG, [x, .93, .16], [PI, 0, 0]]), ...[-.18, -.09, 0, .09, .18].map((x, i) => ['k', [.035, .12 + (i % 2) * .04, 5], FANG, [x, .34, .16]]),
    ...sym(d => [['k', [.03, .12, 5], FANG, [d * .25, .5, .16], [0, 0, d * 1.57]], ['k', [.03, .12, 5], FANG, [d * .25, .76, .16], [0, 0, d * 1.57]]])];
  const HP = [[.34, 1.4], [.58, 1.52], [.76, 1.74], [.8, 1.98], [.7, 2.18], [.54, 2.3]], horn = (d, z, s) => HP.slice(1).map((p, i) => bone([d * HP[i][0] * s, 1.4 + (HP[i][1] - 1.4) * s, z - i * .03], [d * p[0] * s, 1.4 + (p[1] - 1.4) * s, z - (i + 1) * .03]));
  return [[
    ['b', [1.24, .1, 1.1], FS, [0, .05, 0]], ['b', [1.08, .1, .96], FS2, [0, .15, 0]], ['b', [.92, .06, .8], FS, [0, .23, 0]], ['b', [1.1, .02, .98], c, [0, .105, 0]], ...skulls,
    ...sym(d => [['c', [.06, .07, .92, 8], LAC, [d * .34, .72, .16]], ['c', [.09, .09, .06, 8], '#c9983c', [d * .34, .3, .16]], ['c', [.08, .08, .06, 8], '#c9983c', [d * .34, 1.15, .16]], ['c', [.05, .06, .9, 8], LAC2, [d * .3, .72, -.26]]]),
    ['b', [.52, .9, .34], '#140d12', [0, .7, -.14]], ['t', [.29, .055, 8, 20], GUM, [0, .635, .14], [0, 0, 0], [1, 1.22, 1]], ...fangs,
    ['b', [.86, .08, .1], LAC, [0, 1.18, .16]], ['b', [.8, .03, .11], '#c9983c', [0, 1.13, .16]], ['b', [.86, .07, .1], LAC2, [0, 1.18, -.26]],
    ['b', [1.12, .05, .86], LAC, [0, 1.25, -.05]], ['k', [.74, .3, 4], TIL, [0, 1.42, -.05], [0, .785, 0], [1.2, 1, .95]], ['b', [.7, .04, .54], LAC2, [0, 1.56, -.05]], ['k', [.46, .26, 4], TIL2, [0, 1.7, -.05], [0, .785, 0], [1.15, 1, .95]],
    ...sym(d => [['k', [.05, .2, 5], LAC, [d * .6, 1.3, .38], [.5, 0, d * -1.1]], ['k', [.05, .2, 5], LAC, [d * .6, 1.3, -.48], [-.5, 0, d * -1.1]], ['k', [.035, .15, 5], LAC, [d * .37, 1.6, .22], [.4, 0, d * -1.1]]]),
    ['c', [.03, .03, .26, 6], '#c9983c', [0, 1.9, -.05]], ['s', [.11, 1], BNW, [0, 1.52, .36], [0, 0, 0], [1.1, .95, 1]], ['b', [.12, .05, .06], FANG, [0, 1.44, .42]], ...sym(d => [['k', [.02, .07, 4], FANG, [d * .04, 1.41, .44], [PI, 0, 0]]]),
    ...sym(d => horn(d, -.02, 1).flatMap((b, i) => (b[2] = i % 2 ? HRN2 : HRN, b[1][0] = .052 - i * .008, b[1][1] = .058 - i * .008, [b, ['s', [b[1][1], 1], b[2], b[3]]]))), ...sym(d => [['k', [.022, .12, 6], HRN2, [d * .49, 2.34, -.17], [0, 0, d * 1.1]]]),
    ...sym(d => horn(d, -.34, .72).map((b, i) => (b[2] = HRN, b[1][0] = .036 - i * .006, b[1][1] = .04 - i * .006, b)))
  ], [
    ['s', [.24, 0], '#46f0ff', [0, .64, .07], [0, 0, 0], [1, 1.25, .25]], ['s', [.14, 0], '#c8fcff', [0, .64, .11], [0, 0, 0], [1, 1.2, .25]],
    ...sym(d => [['s', [.025, 0], '#46f0ff', [d * .045, 1.55, .45]]])
  ]] };
/* hanging cloth in four ragged strips, top edge at y */
const tatter = (col, x, y, z, w, h, rx = 0, ry = 0) => [0, 1, 2, 3].map(i => { const l = h * [1, .72, .9, .6][i]; return ['b', [w / 4 * .9, l, .02], col, [x + (i - 1.5) * w / 4 * Math.cos(ry), y - l / 2, z - (i - 1.5) * w / 4 * Math.sin(ry)], [rx, ry, (i - 1.5) * .05]] });
const chain = (a, b, n) => Array.from({ length: n }, (_, i) => { const t = (i + .5) / n; return ['t', [.028, .009], IRON, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * .06, a[2] + (b[2] - a[2]) * t], [i % 2 ? 0 : 1.57, i % 2 ? 1.57 : 0, 0]] });
const claws = (x, y, z, n = 3, s = 1, col = BN) => Array.from({ length: n }, (_, i) => ['k', [.025 * s, .1 * s, 4], col, [x + (i - (n - 1) / 2) * .055 * s, y, z], [1.57, 0, 0]]);
const spiral = (n, [x, y, z], R, S, k, st, col, ax, roll = 0) => Array.from({ length: n }, (_, i) => { const r = R * k ** i, a = i * st, u = Math.cos(a) * r, v = Math.sin(a) * r; return ['s', [S * k ** i, 0], col(i), ax === 'x' ? [x - v * Math.sin(roll), y + v * Math.cos(roll), z + u] : [x + u, y + v, z], [0, 0, roll], ax === 'x' ? [.6, 1, 1] : [1, 1, .6]] });
/* a flat triangle standing up behind the body: wing or fin. tip points along (dx, dy) */
const blade = (col, x, y, z, len, wid, dx, dy, tilt = 1.35) => ['k', [1, .02, 3], col, [x, y, z], [tilt, Math.atan2(dx, -dy), 0], [wid, 1, len]];
/* dinosaurs: dark hide, weathered bone, rust and war paint */
const ZH = '#3d4230', ZH2 = '#4b4c36', ZD = '#24281c', ZBL = '#6e6448', ZE = '#ff6a1a';
/* abyssal sea beasts: murky teal, black-blue, pale dead belly */
const AB = '#24434a', AB2 = '#2f5559', AD = '#131f26', ABL = '#66796e', ACR = '#6e3028', AE = '#3fd4e0';
/* dark fae: gaunt grey-violet skin, black-violet cloth, dusky moth wings, thorns */
const YK = '#6a5f72', YC = '#1f1826', YC2 = '#2e2236', YW = '#4a3c4e', YW2 = '#3a3040', YT = '#262418', YE = '#ff9be8', YV = '#c04cff';
const moth = (x, y, z, s = 1, a = YW, b = YW2) => sym(d => [['s', [.3 * s, 1], a, [d * (x + .28 * s), y + .2 * s, z], [0, d * .35, -d * .6], [1, 1.2, .03]], ['s', [.21 * s, 1], b, [d * (x + .19 * s), y - .17 * s, z + .02], [0, d * .35, d * .75], [1, 1.25, .03]],
  blade(CL, d * (x + .5 * s), y + .46 * s, z - .02, .16 * s, .05 * s, d * .6, .8), blade(CL, d * (x + .58 * s), y + .3 * s, z - .02, .14 * s, .05 * s, d * .95, .2), blade(CL, d * (x + .32 * s), y - .38 * s, z, .14 * s, .05 * s, d * .5, -.9), ['c', [.008 * s, .008 * s, .5 * s, 3], CL, [d * (x + .28 * s), y + .2 * s, z + .015], [0, d * .35, -d * .6 + d * 1.0]]]);
const mothEyes = (x, y, z, s = 1, g = YE) => sym(d => [['s', [.055 * s, 0], g, [d * (x + .42 * s), y + .36 * s, z + .02], [0, 0, 0], [1, 1, .3]], ['s', [.03 * s, 0], g, [d * (x + .3 * s), y - .26 * s, z + .02], [0, 0, 0], [1, 1, .3]]]);
const fae = (sk, dr, hr, s = 1) => [['k', [.3 * s, .95 * s, 12], dr, [0, .5 * s, 0]], ...ring(9, a => ['k', [.06 * s, .22 * s, 3], dr, [Math.cos(a) * .27 * s, .08 * s, Math.sin(a) * .27 * s], [3.14, 0, 0]]), ['c', [.085 * s, .12 * s, .38 * s, 10], dr, [0, 1.1 * s, 0]], ['s', [.12 * s, 1], sk, [0, 1.43 * s, .02], [0, 0, 0], [.85, 1.1, 1]], ['s', [.135 * s, 1], hr, [0, 1.47 * s, -.04]], ['k', [.11 * s, .55 * s, 6], hr, [0, 1.2 * s, -.13 * s], [-.2, 0, 0]],
  ...sym(d => [['c', [.03 * s, .022 * s, .46 * s], sk, [d * .16 * s, 1.0 * s, .04], [.25, 0, d * .35]], ...claws(d * .22 * s, .78 * s, .12, 3, .5 * s, sk), ['k', [.022 * s, .12 * s, 4], sk, [d * .13 * s, 1.52 * s, -.02], [0, 0, -d * .9]]])];
const faeEyes = (y, z, s = 1, g = YE) => sym(d => [['s', [.022 * s, 0], g, [d * .045 * s, y, z]]]);
const thornCrown = (y, z, r, n, col = YT) => ring(n, a => ['k', [.02, .16, 4], col, [Math.cos(a) * r, y, z + Math.sin(a) * r], [Math.sin(a) * .5, 0, -Math.cos(a) * .5]]);
Object.assign(BODY, {
  zlord: c => [[
    ...sym(d => [['b', [.24, .1, .36], ZD, [d * .23, .05, .1]], ...claws(d * .23, .06, .31), ['c', [.09, .11, .48], ZH, [d * .23, .3, -.03], [-.3, 0, 0]], ['s', [.22, 1], ZH2, [d * .22, .72, -.1], [.2, 0, 0], [.85, 1.35, 1.1]], ['b', [.05, .28, .02], c, [d * .3, .78, .06], [0, d * .4, d * .2]],
      ['c', [.045, .055, .26], ZH, [d * .22, 1.44, .34], [1.1, 0, d * .2]], ...claws(d * .22, 1.36, .48, 2, .7), ['s', [.17, 1], BN, [d * .34, 1.68, .02], [0, 0, -d * .35], [1, .62, 1.05]], ['k', [.05, .32, 5], BN2, [d * .44, 1.86, -.02], [-.3, 0, -d * .6]], ['k', [.04, .2, 4], BN2, [d * .38, 1.7, .16], [.8, 0, -d * .9]],
      ['k', [.04, .26, 5], BN, [d * .16, 2.28, .3], [-.6, 0, -d * .5]], ['b', [.02, .16, .2], GORE, [d * .19, 2.02, .48], [0, 0, 0]]]),
    ['k', [.26, 1.25, 9], ZH, [0, .74, -.82], [-2.02, 0, 0]], ...[0, 1, 2, 3, 4].map(i => ['k', [.07, .26 - i * .03, 4], BN2, [0, 1.62 - i * .24, -.3 - i * .22], [-.7, 0, 0]]),
    ['s', [.44, 1], ZH, [0, 1.22, -.04], [.38, 0, 0], [1, 1.3, 1]], ['s', [.34, 1], ZBL, [0, 1.15, .13], [.38, 0, 0], [.86, 1.2, .8]],
    ...[0, 1, 2].map(i => ['t', [.28 - i * .02, .03, 3.14], BN, [0, 1.42 - i * .15, .1 + i * .02], [1.57, 0, 0], [1, 1, .9]]), ...sym(d => [0, 1].map(i => ['b', [.04, .4, .02], c, [d * (.3 + i * .06), 1.2, .2 - i * .08], [.3, 0, d * .35]])),
    ['c', [.19, .27, .5], ZH, [0, 1.76, .14], [.45, 0, 0]], ['s', [.25, 1], ZH2, [0, 2.06, .3], [0, 0, 0], [1, .85, 1.45]], ['b', [.32, .17, .38], ZH2, [0, 2.0, .6]], ['b', [.29, .09, .4], ZD, [0, 1.83, .54], [.32, 0, 0]], ['b', [.34, .07, .2], ZD, [0, 2.18, .44], [.25, 0, 0]],
    ...[-.12, -.04, .04, .12].map(x => ['k', [.025, .09, 4], BN, [x, 1.88, .78], [3.14, 0, 0]]), ...[-.1, 0, .1].map(x => ['k', [.02, .07, 4], BN, [x, 1.88, .7]]),
    ...ring(6, a => ['k', [.035, .24, 4], BN2, [Math.cos(a) * .13, 2.27, .22 + Math.sin(a) * .13], [Math.sin(a) * .4, 0, -Math.cos(a) * .4]]), ['t', [.16, .03], BRZ, [0, 2.18, .24], [1.57, 0, 0]],
    ...chain([-.2, 1.68, .22], [.2, 1.68, .22], 7), ['c', [.4, .44, .14, 10], RUST, [0, .92, -.02], [.1, 0, 0]], ...tatter(c, 0, .95, .32, .4, .42, .15),
    ['c', [.024, .024, 1.2, 5], WOOD, [-.06, 2.0, -.42], [-.12, 0, 0]], ...tatter(c, -.25, 2.5, -.47, .36, .6, -.12), ['s', [.07, 0], BN, [-.06, 2.62, -.45]], ...sym(d => [['k', [.02, .12, 4], BN, [-.06 + d * .05, 2.7, -.45], [0, 0, -d * .6]]])],
    [...sym(d => [['s', [.04, 0], ZE, [d * .14, 2.13, .47]]]), ...[0, 1, 2].map(i => ['b', [.06, .02, .01], ZE, [0, 1.42 - i * .15, .43 + i * .02], [0, 0, i % 2 ? .6 : -.6]])]],
  z_sup: c => [[
    ...sym(d => [['b', [.13, .05, .2], ZD, [d * .13, .025, .06]], ...claws(d * .13, .03, .17, 3, .6), ['c', [.05, .06, .36], ZH, [d * .13, .22, 0], [-.2, 0, 0]], ['s', [.13, 1], ZH2, [d * .13, .5, -.05], [0, 0, 0], [.8, 1.2, 1]], ['c', [.035, .04, .24], ZH2, [d * .14, .9, .22], [1.1, 0, 0]], ...claws(d * .14, .84, .33, 2, .5)]),
    ['k', [.15, .8, 8], ZH, [0, .46, -.55], [-2.05, 0, 0]], ['s', [.26, 1], ZH2, [0, .82, -.04], [.55, 0, 0], [1, 1.3, 1]], ['s', [.2, 1], ZBL, [0, .78, .08], [.55, 0, 0], [.85, 1.1, .7]],
    ['c', [.09, .12, .34], ZH2, [0, 1.12, .16], [.6, 0, 0]], ['s', [.13, 1], ZH2, [0, 1.28, .28], [0, 0, 0], [.9, .85, 1.25]], ['b', [.15, .08, .22], ZH, [0, 1.22, .42]], ['b', [.17, .03, .08], BN2, [0, 1.19, .53]],
    ['c', [.035, .05, .4], ZD, [0, 1.42, .14], [-1.1, 0, 0]], ['k', [.045, .14, 6], BN, [0, 1.5, -.03], [-1.6, 0, 0]],
    ...ring(10, (a, i) => ['k', [.07, .42, 3], i % 3 ? '#2a2620' : '#3a2e24', [Math.sin(a) * .22, .95, Math.cos(a) * .19 - .04], [3.14 + Math.cos(a) * .45, 0, Math.sin(a) * -.45], [1, 1, .2]]), ...[-.15, 0, .15].map(x => ['k', [.05, .38, 3], c, [x, 1.05, -.24], [-2.4, 0, -x * 2], [1, 1, .2]]),
    ...[-.12, -.04, .04, .12].map((x, i) => ['s', [.03, 0], BN, [x, 1.04 - Math.abs(x) * .5, .26]]), ['s', [.05, 0], BN, [0, .98, .27], [0, 0, 0], [1, .8, 1]],
    ['c', [.024, .03, 1.3, 5], WOOD, [.32, .66, .26]], ['s', [.07, 1], BN, [.32, 1.36, .27], [0, 0, 0], [.9, .8, 1.2]], ...sym(d => [['k', [.02, .14, 4], BN, [.32 + d * .05, 1.45, .25], [-.3, 0, -d * .5]]]), ...tatter(c, .32, 1.28, .28, .1, .25)],
    [...sym(d => [['s', [.022, 0], ZE, [d * .085, 1.32, .38]]]), ['s', [.06, 0], '#ff8a2a', [.32, 1.38, .33]]]],
  z_mid: c => [[
    ['s', [.16, 1], '#3e3428', [0, 1.05, 0], [-.2, 0, 0], [1, .9, 1.9]], ['s', [.12, 1], ZBL, [0, 1.0, .06], [-.2, 0, 0], [.85, .7, 1.6]],
    ['c', [.05, .08, .32], '#3e3428', [0, 1.2, .33], [1.0, 0, 0]], ['s', [.09, 1], '#4a3c2e', [0, 1.3, .48], [0, 0, 0], [.9, .9, 1.4]],
    ['k', [.06, .6, 6], BN2, [0, 1.26, .84], [1.6, 0, 0], [1, 1, .6]], ['k', [.13, .55, 3], '#2a2420', [0, 1.44, .26], [-1.25, 0, 0], [.2, 1, 1]], ['k', [.06, .2, 3], c, [0, 1.6, .04], [-1.6, 0, 0], [.3, 1, 1]],
    ...sym(d => [['k', [.34, .1, 4], '#3a2a22', [d * .64, 1.17, -.06], [0, 0, d * .17], [2.05, 1, 1]], ['k', [.32, .06, 4], '#221a16', [d * .64, 1.15, -.06], [3.14, 0, -d * .17], [2.05, 1, 1]], ['c', [.025, .035, 1.36, 6], BN2, [d * .66, 1.24, .1], [0, d * .2, -d * 1.4]],
      ...[.3, .6, .9].map(x => ['k', [.05, .12, 3], CL, [d * x, 1.12, -.34], [3.14, 0, 0], [1, 1, .2]]), ['b', [.3, .02, .05], c, [d * .9, 1.2, .0], [0, d * .2, d * .17]], ...claws(d * .5, 1.12, .24, 3, .6),
      ['c', [.025, .03, .3], '#3e3428', [d * .07, .78, -.18], [-.5, 0, 0]], ...claws(d * .07, .63, -.12, 2, .6)]),
    ['k', [.05, .3, 5], '#3e3428', [0, .98, -.4], [-1.9, 0, 0]], ...[-.05, 0, .05].map(x => ['k', [.012, .05, 3], BN, [x, 1.2, .62], [3.14, 0, 0]])],
    sym(d => [['s', [.024, 0], ZE, [d * .07, 1.34, .58]]])],
  z_carry: c => [[
    ...sym(d => [['b', [.14, .05, .24], ZD, [d * .14, .025, .08]], ...claws(d * .14, .03, .22, 3, .8), ['c', [.04, .05, .44], ZH, [d * .14, .27, -.04], [-.35, 0, 0]], ['s', [.13, 1], ZH2, [d * .14, .64, -.08], [.2, 0, 0], [.8, 1.3, 1.05]],
      ['c', [.03, .035, .22], ZH2, [d * .14, 1.02, .2], [1.1, 0, 0]], ...claws(d * .14, .96, .31, 2, .55), ['k', [.04, .28, 3], BN2, [d * .05, 1.76, .14], [.3, 0, d * .12], [.25, 1, 1]], ['b', [.03, .3, .02], c, [d * .19, .92, .1], [.55, 0, d * .3]]]),
    ['k', [.16, 1.15, 8], ZH, [0, .68, -.72], [-2.0, 0, 0]], ...[0, 1, 2, 3, 4].map(i => ['k', [.04, .14, 4], BN2, [0, 1.06 - i * .12, -.25 - i * .2], [-.6, 0, 0]]),
    ['s', [.25, 1], ZH2, [0, .92, -.04], [.55, 0, 0], [1, 1.35, 1]], ['s', [.19, 1], ZBL, [0, .88, .06], [.55, 0, 0], [.85, 1.2, .75]],
    ['c', [.07, .12, .55], ZH2, [0, 1.3, .08], [.2, 0, 0]], ['s', [.12, 1], ZH2, [0, 1.6, .18], [0, 0, 0], [.9, .85, 1.45]], ['b', [.13, .06, .2], ZH, [0, 1.52, .3], [.15, 0, 0]], ...[-.04, .04].map(x => ['k', [.012, .05, 3], BN, [x, 1.5, .38], [3.14, 0, 0]]),
    ['c', [.3, .3, .03, 14], c, [0, 1.47, .1], [1.25, 0, 0]], ['c', [.36, .36, .02, 14], '#2a2a1e', [0, 1.465, .08], [1.25, 0, 0]], ...ring(12, a => ['k', [.03, .18, 4], BN, [Math.cos(a) * .37, 1.47 + Math.sin(a) * .34 * .3, .08 - Math.sin(a) * .34 * .95], [-.32, 0, -Math.cos(a) * 1.4]])],
    [...sym(d => [['s', [.024, 0], '#b8ff2a', [d * .075, 1.65, .28]], ...[0, 1].map(i => ['s', [.03, 0], '#9adf2a', [d * (.12 + i * .1), 1.52 + i * .04, .02 - i * .03]])]), ['s', [.05, 0], '#b8ff2a', [0, 1.5, .4]], ['s', [.03, 0], '#b8ff2a', [0, 1.45, .47]]]],
  z_tank: c => [[
    ...sym(d => [[1, .35], [-1, -.4]].flatMap(([f, z]) => [['c', [.1, .12, .32], ZD, [d * .36, .16, z]], ['b', [.2, .05, .22], CL, [d * .37, .025, z + .04]], ...claws(d * .37, .03, z + .17, 3, .7)])),
    ['s', [.5, 1], '#3a3a2c', [0, .48, -.02], [0, 0, 0], [1.25, .62, 1.6]], ['s', [.42, 1], ZD, [0, .42, -.02], [0, 0, 0], [1.4, .42, 1.7]],
    ...[-.5, -.2, .1, .4].map((z, j) => ['b', [.9 - Math.abs(z) * .5, .07, .2], j % 2 ? RUST : DARK, [0, .78 - Math.abs(z) * .15, z], [0, 0, 0], [1, 1, 1]]),
    ...[-.45, -.15, .15, .45].flatMap(z => [-.32, 0, .32].map((x, i) => ['k', [.06, .2 + (i === 1 ? .1 : 0), 5], i === 1 ? BN : BN2, [x * (1 - Math.abs(z) * .3), .84 - Math.abs(z) * .12 - Math.abs(x) * .35, z], [Math.abs(z) > .3 ? Math.sign(z) * .25 : 0, 0, -x * 1.3]])),
    ...sym(d => [-.55, -.2, .15, .48].map(z => ['k', [.06, .34, 5], BN, [d * .62, .42, z], [0, 0, -d * 1.4]])), ...sym(d => [['b', [.04, .02, 1.2], c, [d * .38, .68, -.02], [0, 0, -d * .5]]]),
    ['s', [.17, 1], '#3a3a2c', [0, .36, .78], [0, 0, 0], [1.2, .85, 1.2]], ['b', [.26, .1, .18], ZD, [0, .3, .93]], ...sym(d => [['k', [.05, .2, 4], BN, [d * .16, .5, .72], [-.4, 0, -d * 1.0]]]), ['b', [.22, .04, .12], c, [0, .5, .8], [.2, 0, 0]],
    ['k', [.14, .7, 8], ZD, [0, .4, -1.1], [-1.67, 0, 0]], ['s', [.18, 1], BN2, [0, .38, -1.47], [0, 0, 0], [1.5, .9, 1.1]], ...ring(6, a => ['k', [.04, .16, 4], IRON, [Math.cos(a) * .25, .38 + Math.sin(a) * .15, -1.47], [0, 0, a - 1.57]])],
    sym(d => [['s', [.025, 0], ZE, [d * .1, .42, .92]]])],
  z_jung: c => [[
    ...sym(d => [['b', [.1, .04, .2], CL, [d * .1, .02, .07]], ['k', [.03, .16, 4], BN, [d * .1, .12, .2], [.6, 0, 0]], ['c', [.03, .04, .36], '#3a3428', [d * .1, .2, -.04], [-.4, 0, 0]], ['s', [.1, 1], '#48402e', [d * .11, .48, -.08], [.4, 0, 0], [.8, 1.3, 1]],
      ['c', [.025, .03, .26], '#48402e', [d * .12, .66, .3], [1.3, 0, 0]], ['k', [.06, .26, 3], CL, [d * .14, .66, .22], [-1.8, 0, 0], [.2, 1, 1]], ...claws(d * .12, .63, .45, 3, .6)]),
    ['s', [.18, 1], '#48402e', [0, .72, 0], [1.3, 0, 0], [.85, 1.6, .9]], ['s', [.13, 1], ZBL, [0, .66, .06], [1.3, 0, 0], [.8, 1.4, .7]], ...[0, 1, 2].map(i => ['b', [.3, .025, .03], c, [0, .78, .15 - i * .14], [0, 0, 0]]),
    ['k', [.1, 1.0, 7], '#3a3428', [0, .74, -.72], [-1.62, 0, 0]], ...[0, 1, 2, 3].map(i => ['k', [.035, .22, 3], CL, [0, .82, -.3 - i * .2], [-1.3, 0, 0], [.3, 1, 1]]),
    ['c', [.055, .08, .3], '#48402e', [0, .9, .3], [.9, 0, 0]], ['s', [.09, 1], '#48402e', [0, 1.0, .44], [0, 0, 0], [.85, .8, 1.6]], ['b', [.09, .04, .18], '#2e281e', [0, .94, .55], [.15, 0, 0]], ...[-.03, .03].map(x => ['k', [.01, .045, 3], BN, [x, .93, .6], [3.14, 0, 0]]),
    ...[0, 1, 2].map(i => ['k', [.03, .22, 3], i === 1 ? c : CL, [0, 1.08, .36 - i * .07], [-1.0 - i * .25, 0, 0], [.3, 1, 1]]), ['b', [.02, .1, .12], GORE, [.07, .95, .3], [0, 0, .3]]],
    sym(d => [['s', [.02, 0], '#ff3a1a', [d * .05, 1.03, .55]]])],
  /* abyssal sea beasts */
  flord: c => [[
    ['k', [.26, 1.3, 9], AB, [0, .22, -.75], [-1.75, 0, 0]], ['k', [.25, .45, 3], AD, [0, .32, -1.45], [-.4, 0, 0], [.12, 1, 1.2]], ...sym(d => [['s', [.25, 1], AD, [d * .28, .06, .15], [0, d * .4, 0], [.6, .15, 1.2]], ...claws(d * .28, .04, .44, 3, .7)]),
    ['s', [.33, 1], AB, [0, .55, -.05]], ['s', [.37, 1], AB, [0, 1.2, .02], [.2, 0, 0], [1, 1.45, .85]], ['s', [.3, 1], ABL, [0, 1.15, .13], [.2, 0, 0], [.85, 1.4, .7]],
    ['c', [.17, .24, .45], AB, [0, 1.8, .14], [.4, 0, 0]], ['s', [.21, 1], AB2, [0, 2.05, .3], [0, 0, 0], [.85, .72, 1.5]], ['k', [.15, .75, 8], AB2, [0, 2.02, .8], [1.57, 0, 0], [1, 1, .55]], ['k', [.13, .65, 8], ABL, [0, 1.86, .72], [1.8, 0, 0], [1, 1, .45]], ['b', [.17, .08, .5], GORE, [0, 1.94, .72], [.12, 0, 0]],
    ...sym(d => [0, 1, 2, 3].flatMap(t => [['k', [.018, .08, 4], BN, [d * (.1 - t * .015), 1.97, .52 + t * .13], [3.14, 0, 0]], ['k', [.016, .07, 4], BN, [d * (.09 - t * .015), 1.87, .5 + t * .12], [-.25, 0, 0]]])),
    ...[0, 1, 2, 3, 4].map(i => ['k', [.05, .22 - i * .02, 4], AD, [0, 1.9 - i * .25, -.12 - Math.min(i, 2) * .08], [-.7, 0, 0]]),
    ['c', [.15, .17, .09, 10], BRZ, [0, 2.2, .2]], ...ring(6, a => ['k', [.025, .18, 4], BRZ, [Math.cos(a) * .15, 2.32, .2 + Math.sin(a) * .15], [Math.sin(a) * .3, 0, -Math.cos(a) * .3]]),
    ...sym(d => [['c', [.07, .06, .42], AB, [d * .4, 1.42, .05], [0, 0, d * .6]], ['s', [.18, 1], AD, [d * .53, 1.05, .15], [.3, 0, d * .2], [.35, 1.3, .7]], ['s', [.16, 1], BN2, [d * .33, 1.64, 0], [0, 0, -d * .3], [1, .55, 1]], ['k', [.04, .26, 5], BN, [d * .42, 1.78, -.02], [0, 0, -d * .7]]]),
    ['c', [.026, .026, 2.4, 6], BN2, [.56, 1.15, .22]], ['b', [.28, .045, .045], BRZ, [.56, 2.32, .22]], ...[-.12, 0, .12].map(x => ['k', [.03, x ? .22 : .3, 4], BRZ, [.56 + x, 2.45 + (x ? 0 : .04), .22]]), ...chain([.56, 2.2, .22], [.56, 1.6, .26], 6),
    ...tatter(c, 0, 1.75, -.34, .64, 1.15, .14), ['c', [.34, .37, .1, 10], c, [0, .84, 0]], ...chain([-.33, 1.62, .15], [.33, 1.62, .15], 8)],
    [...sym(d => [['s', [.042, 0], AE, [d * .14, 2.12, .44]]]), ['s', [.05, 0], AE, [0, 2.32, .38]], ['s', [.04, 0], AE, [.56, 2.32, .26]], ...[0, 1, 2].map(i => ['b', [.05, .02, .01], AE, [0, 1.35 - i * .16, .4 - i * .01], [0, 0, i % 2 ? .7 : -.7]])]],
  f_sup: c => [[
    ...[[-1, -.18], [0, -.32], [1, -.18]].map(([d, z]) => ['s', [.22, 1], AD, [d * .16, .05, z], [0, d * .7, 0], [.45, .12, 1]]), ['c', [.12, .2, .4], '#22344e', [0, .26, -.04]], ['s', [.1, 1], AD, [0, .05, -.5], [0, 0, 0], [.5, .1, 1.2]],
    ['s', [.3, 1], '#22344e', [0, .92, 0], [-.12, 0, 0], [.92, 1.6, .82]], ['s', [.24, 1], '#4a5a66', [0, .88, .1], [-.12, 0, 0], [.8, 1.4, .65]],
    ...ring(10, (a, i) => ['s', [.032, 0], '#8a9a98', [Math.sin(a) * .26, .6 + (i % 5) * .15, Math.cos(a) * .22 - .02], [0, 0, 0], [1, .7, 1]]),
    ['s', [.21, 1], '#22344e', [0, 1.46, .06], [0, 0, 0], [.92, .85, 1.2]], ['b', [.24, .03, .05], CL, [0, 1.38, .29], [.1, 0, 0]], ...sym(d => [['s', [.06, 1], BN2, [d * .13, 1.53, .18], [0, 0, 0], [1, 1, .6]]]),
    ...sym(d => [['c', [.05, .04, .3], '#22344e', [d * .28, 1.0, .08], [.3, 0, d * .9]], ['s', [.15, 1], AD, [d * .43, .88, .17], [.4, 0, d * .4], [.4, 1.1, .25]], ['s', [.11, 1], AD, [d * .24, .45, .1], [0, 0, d * .6], [.4, 1, .25]]]),
    ['k', [.16, .34, 3], AD, [0, 1.22, -.27], [-.6, 0, 0], [.12, 1, 1]], ['k', [.12, .26, 3], AD, [0, .7, -.28], [-1.0, 0, 0], [.12, 1, 1]],
    ...ring(5, a => ['k', [.025, .26, 4], BN, [Math.cos(a) * .12, 1.68, .02 + Math.sin(a) * .12], [Math.sin(a) * .4, 0, -Math.cos(a) * .4]]),
    ['c', [.27, .32, .14, 10], c, [0, 1.22, .01]], ...tatter(c, 0, 1.18, .24, .3, .35, .1), ...ring(7, a => ['s', [.03, 0], BN, [Math.cos(a) * .27, 1.12 - Math.abs(Math.sin(a)) * .03, Math.sin(a) * .25 + .02]]),
    ['c', [.024, .032, 1.5, 6], WOOD, [.46, .76, .26], [0, 0, -.05]], ['t', [.09, .018, 4.6], BN, [.5, 1.6, .26], [0, 0, 1.0]], ...chain([.5, 1.5, .26], [.5, 1.15, .27], 4)],
    [...sym(d => [['s', [.035, 0], AE, [d * .13, 1.53, .21]]]), ['s', [.075, 1], '#bff6ff', [.5, 1.6, .26]], ...[0, 1, 2].map(i => ['b', [.04, .015, .01], AE, [0, 1.0 + i * .12, .33], [0, 0, i % 2 ? .6 : -.6]])]],
  f_mid: c => [[
    ...spiral(26, [0, 1.12, -.14], .46, .21, .945, .42, i => i % 4 === 1 ? c : i % 2 ? '#5a5244' : '#463e32', 'x', .55), ...spiral(14, [0, 1.12, -.14], .43, .07, .92, .48, () => BN2, 'x', .55).map(p => (p[3][0] += .1, p[3][1] += .07, p)),
    ['s', [.21, 1], AB, [0, 1.06, .32], [0, 0, 0], [1, .9, .75]], ['s', [.18, 1], AD, [0, 1.2, .36], [-.4, 0, 0], [1.1, .45, .8]], ...sym(d => [['t', [.05, .015], BN2, [d * .15, 1.12, .44], [0, d * 1.2, 0]]]),
    ...ring(8, (a, i) => ['k', [.045, .7 + (i % 3) * .12, 6], i % 2 ? AB2 : AD, [Math.cos(a) * .12, .7 - (i % 3) * .06, .44 + Math.sin(a) * .1], [3.14 - .3 + Math.sin(a) * .2, 0, -Math.cos(a) * .15]]),
    ...sym(d => [['c', [.02, .03, .6, 5], AB2, [d * .09, .78, .6], [2.2, 0, 0]], ['k', [.05, .14, 4], ACR, [d * .09, .5, .97], [2.2, 0, 0]]])],
    [...sym(d => [['s', [.042, 0], AE, [d * .15, 1.12, .47]], ['s', [.025, 0], '#8ff8ff', [d * .09, .44, 1.03]]]), ...ring(8, (a, i) => ['s', [.018, 0], '#8ff8ff', [Math.cos(a) * .2, .38 - (i % 3) * .1, .5 + Math.sin(a) * .17]])]],
  f_carry: c => [[
    ['s', [.4, 1], AB, [0, .5, -.2], [0, 0, 0], [1, .7, 1.5]], ['s', [.36, 1], ABL, [0, .42, -.18], [0, 0, 0], [.95, .55, 1.4]], ...[0, 1, 2, 3].map(i => ['k', [.045, .14, 4], AD, [0, .8 - Math.abs(i - 1.5) * .02, .2 - i * .22], [-.6, 0, 0]]),
    ...sym(d => [['s', [.3, 1], AB2, [d * .52, .3, .12], [0, d * .5, -d * .35], [1.25, .16, .45]], ['s', [.25, 1], AB2, [d * .44, .28, -.58], [0, d * .7, -d * .3], [1.2, .16, .45]], ['s', [.12, 1], AB, [d * .3, .42, .1], [0, 0, 0], [1, .8, 1]], ...[0, 1, 2].map(i => ['b', [.018, .02, .2], '#5a9aa0', [d * .3, .66 - i * .05, -.05 - i * .14], [0, 0, -d * .7]])]),
    ['k', [.18, .75, 8], AB, [0, .45, -1.1], [-1.7, 0, 0]], ['k', [.12, .25, 3], AD, [0, .55, -1.38], [-.6, 0, 0], [.12, 1, 1]],
    ...Array.from({ length: 9 }, (_, i) => { const t = i / 8; return ['s', [.16 - t * .07, 1], AB, [0, .62 + t * 1.0, .3 + Math.sin(t * 1.9) * .45], [0, 0, 0], [1, 1.25, 1]] }),
    ['s', [.11, 1], AB2, [0, 1.66, .86], [0, 0, 0], [.85, .72, 1.4]], ['k', [.075, .28, 6], AB2, [0, 1.63, 1.07], [1.57, 0, 0], [1, 1, .55]], ['b', [.1, .03, .22], GORE, [0, 1.6, 1.0]], ...sym(d => [0, 1, 2].map(t => ['k', [.012, .07, 3], BN, [d * .045, 1.6, .94 + t * .06], [3.14 - d * .3, 0, 0]])),
    ...sym(d => [['k', [.02, .14, 4], BN2, [d * .05, 1.75, .78], [-1.2, 0, 0]]]), ['t', [.36, .04], c, [0, .5, -.12], [0, 0, 0], [1, .72, 1]], ['t', [.13, .035], c, [0, 1.0, .58], [.9, 0, 0]], ...tatter(c, 0, .82, -.3, .3, .3, -1.2)],
    [...sym(d => [['s', [.025, 0], AE, [d * .085, 1.7, .95]]]), ['s', [.055, 1], '#8ff8ff', [0, 1.58, 1.24]]]],
  f_tank: c => [[
    ['s', [.45, 1], '#2a3a40', [0, .75, -.2], [0, 0, 0], [1, .95, 2.0]], ['s', [.4, 1], '#55605a', [0, .6, -.15], [0, 0, 0], [.9, .7, 1.8]],
    ['s', [.42, 1], '#34322c', [0, .86, .52], [.15, 0, 0], [1, .82, 1.15]], ['b', [.6, .1, .55], '#46423a', [0, 1.14, .5], [.22, 0, 0]], ['b', [.06, .12, .6], BN2, [0, 1.22, .48], [.22, 0, 0]], ...sym(d => [['b', [.1, .45, .55], '#46423a', [d * .38, .84, .55], [.1, d * .25, d * .12]], ['b', [.08, .32, .3], DARK, [d * .43, .88, .18], [0, d * .2, 0]], ...[0, 1].map(i => ['k', [.04, .16, 4], BN2, [d * .3, 1.24, .25 + i * .3], [0, 0, -d * .5]])]),
    ['k', [.3, .34, 4], BN2, [0, .66, 1.0], [1.75, .785, 0], [1, 1, .35]], ['s', [.3, 1], '#34322c', [0, .38, .78], [-.25, 0, 0], [1, .35, 1.1]], ['s', [.24, 1], GORE, [0, .52, .86], [0, 0, 0], [1, .45, .7]],
    ...sym(d => [['k', [.07, .26, 4], BN, [d * .13, .5, 1.06], [2.85, 0, 0]], ['k', [.065, .22, 4], BN, [d * .14, .44, 1.02], [.35, 0, 0]], ['t', [.08, .02], BN2, [d * .32, 1.0, .78], [0, d * 1.3, 0]], ['s', [.3, 1], AD, [d * .5, .25, .25], [0, 0, d * .9], [.25, 1, .6]], ['s', [.18, 1], AD, [d * .3, .22, -.75], [0, 0, d * .9], [.25, 1, .6]]]),
    ['k', [.25, .8, 8], '#2a3a40', [0, .8, -1.38], [-1.57, 0, 0]], ['k', [.36, .65, 3], AD, [0, 1.1, -1.78], [-.6, 0, 0], [.12, 1, 1.2]], ['k', [.28, .5, 3], AD, [0, .55, -1.76], [-2.5, 0, 0], [.12, 1, 1.2]], ['k', [.25, .5, 3], AD, [0, 1.36, -.35], [-.55, 0, 0], [.12, 1, 1.2]],
    ['t', [.42, .05], c, [0, .76, .15], [0, 0, 0], [1, .98, 1]], ...tatter(c, 0, .62, .19, .36, .26), ...chain([-.4, .9, .18], [.4, .9, .18], 9)],
    sym(d => [['s', [.05, 0], AE, [d * .33, 1.0, .78]]])],
  f_jung: c => [[
    ['s', [.38, 1], '#36444e', [0, .72, -.1], [0, 0, 0], [.9, .85, 2.2]], ['s', [.33, 1], '#7a807a', [0, .6, -.02], [0, 0, 0], [.8, .55, 2.0]],
    ['k', [.3, .42, 10], '#36444e', [0, .8, .9], [1.65, 0, 0], [1, 1, .75]], ['s', [.26, 1], GORE, [0, .56, .74], [0, 0, 0], [1, .55, .65]], ['s', [.27, 1], '#7a807a', [0, .4, .62], [.3, 0, 0], [1, .35, 1]],
    ...[-.2, -.12, -.04, .04, .12, .2].flatMap(x => [['k', [.028, .11, 3], BN, [x, .69, .86 - Math.abs(x) * .7], [3.14, 0, 0]], ['k', [.026, .1, 3], BN, [x * .9, .46, .82 - Math.abs(x) * .7]]]),
    ['k', [.36, .65, 3], '#2a343c', [0, 1.3, -.15], [-.45, 0, 0], [.12, 1, 1.2]], ['k', [.2, .7, 8], '#36444e', [0, .8, -1.27], [-1.45, 0, 0]], ['k', [.3, .5, 3], '#2a343c', [0, 1.08, -1.62], [-.55, 0, 0], [.12, 1, 1.2]], ['k', [.2, .35, 3], '#2a343c', [0, .55, -1.6], [-2.5, 0, 0], [.12, 1, 1.2]],
    ...sym(d => [['s', [.32, 1], '#2a343c', [d * .44, .26, .2], [0, d * .3, d * 1.0], [.22, 1, .55]], ...[0, 1, 2].map(i => ['b', [.012, .14, .03], CL, [d * .3, .78, .38 - i * .08], [0, 0, -d * .2]]), ['b', [.015, .02, .3], '#5a6670', [d * .3, .9, -.3], [0, d * .4, 0]]]),
    ['t', [.33, .04], c, [0, .72, .2], [0, 0, 0], [1, .9, 1]], ...tatter(c, .0, .58, .22, .3, .22)],
    sym(d => [['s', [.03, 0], '#ffe04a', [d * .17, .9, .62]]])],
  /* dark fae */
  ylord: c => [[...moth(.04, 1.42, -.18, 1.45), ...fae(YK, YC, '#1a1420', 1.12),
    ...tatter(c, 0, 1.12, -.2, .5, 1.05, -.12), ['b', [.36, .05, .04], c, [0, .98, .13], [0, 0, .7]], ['c', [.13, .14, .06, 12], CL, [0, 1.04, 0]],
    ...thornCrown(1.76, -.01, .11, 7), ['k', [.025, .3, 4], YT, [0, 1.88, -.01]], ...sym(d => [['k', [.03, .34, 4], YT, [d * .12, 1.78, -.06], [-.3, 0, -d * .5]]]),
    ['c', [.016, .02, 1.55, 5], YT, [.3, .95, .2], [.1, 0, 0]], ['k', [.04, .5, 3], '#3a3444', [.12, 1.66, .26], [0, 0, 1.3], [1, 1, .2]], ...[0, 1, 2].map(i => ['k', [.015, .08, 3], YT, [.3, .5 + i * .35, .22], [0, 0, -1.4]])],
    [...mothEyes(.04, 1.42, -.18, 1.45), ['s', [.04, 0], YV, [0, 1.75, .12]], ...faeEyes(1.6, .14, 1.12), ['s', [.05, 0], YV, [.3, 1.74, .22]]]],
  y_sup: c => [[...ring(8, a => ['k', [.15, .6, 4], a % 1.57 < .8 ? '#3a1424' : '#2a0e1a', [Math.cos(a) * .2, .3, Math.sin(a) * .2], [3.14 - Math.sin(a) * .5, 0, Math.cos(a) * .5], [1, 1, .3]]),
    ['c', [.08, .12, .55, 8], '#2a2a1c', [0, .75, 0]], ...[0, 1, 2].map(i => ['k', [.02, .08, 4], YT, [Math.cos(i * 2) * .09, .62 + i * .14, Math.sin(i * 2) * .09], [Math.sin(i * 2) * 1.3, 0, -Math.cos(i * 2) * 1.3]]),
    ['s', [.11, 1], YK, [0, 1.12, .03], [0, 0, 0], [.85, 1.1, 1]], ...ring(6, (a, i) => ['s', [.14, 1], i % 2 ? '#4a1428' : '#5a1a30', [Math.cos(a) * .16, 1.22 - Math.abs(Math.sin(a)) * .06, Math.sin(a) * .16 - .02], [0, -a, -.5], [1.1, .25, .6]]), ...ring(5, a => ['s', [.02, 0], c, [Math.cos(a) * .3, 1.18, Math.sin(a) * .3 - .02]]),
    ...sym(d => [['c', [.022, .015, .5, 4], '#2a2a1c', [d * .2, .88, .06], [.3, 0, d * 1.0]], ...claws(d * .4, .78, .14, 3, .5, '#2a2a1c'), ['k', [.07, .26, 3], '#22281a', [d * .13, .98, -.12], [-.5, 0, d * .5], [1, 1, .2]]]),
    ['t', [.1, .025], c, [0, .62, 0], [1.57, 0, 0]], ...tatter(c, 0, .62, .1, .16, .22)],
    [...faeEyes(1.14, .12, 1.1, '#b8ff6a'), ['s', [.06, 1], '#a8ff4a', [0, 1.26, -.02]], ...ring(5, (a, i) => ['s', [.03, 0], i % 2 ? '#a8ff4a' : YV, [Math.cos(a) * .42, .8 + i * .12, Math.sin(a) * .42]])]],
  y_mid: c => [[...sym(d => [blade('#3a3a54', d * .38, 1.58, -.15, .7, .14, d * .9, .35), blade('#30304a', d * .34, 1.32, -.14, .6, .12, d * .9, -.2)]),
    ['k', [.26, 1.0, 10], '#1a1a30', [0, .78, 0]], ...ring(8, a => ['k', [.05, .25, 3], '#1a1a30', [Math.cos(a) * .2, .2, Math.sin(a) * .2], [3.14, 0, 0]]), ...tatter(c, 0, 1.2, -.18, .3, .8, -.15),
    ['c', [.08, .11, .32, 10], '#1a1a30', [0, 1.33, 0]], ['s', [.11, 1], '#8a8698', [0, 1.62, .01], [0, 0, 0], [.85, 1.1, 1]], ['h', [.15, 1.9], '#14142a', [0, 1.64, -.02], [-1.4, 0, 0]], ['k', [.13, .5, 8], '#14142a', [0, 1.4, -.14], [-.2, 0, 0]],
    ...sym(d => [['c', [.026, .02, .38], '#8a8698', [d * .14, 1.22, .13], [.9, 0, d * .4]]]), ['b', [.3, .05, .04], c, [0, 1.2, .1], [0, 0, .6]]],
    [['t', [.28, .06, 3.7], '#dfe6ff', [0, 2.02, -.06], [-.3, 0, -.3]], ['t', [.3, .02, 3.7], '#7a8aff', [0, 2.02, -.08], [-.3, 0, -.3]], ['s', [.08, 1], '#c8d6ff', [0, 1.2, .3]], ...faeEyes(1.63, .12, 1, '#c8e0ff'), ...ring(4, a => ['s', [.022, 0], '#b8c4ff', [Math.cos(a) * .4, 1.0 + Math.sin(a * 2) * .3, Math.sin(a) * .3]])]],
  y_carry: c => [[...moth(.02, 1.3, -.17, 1.0, '#4a3e30', '#3a3026'), ...fae(YK, '#26281c', '#1a1612', 1.0),
    ['h', [.16, 1.9], '#1e2018', [0, 1.45, 0], [-1.4, 0, 0]], ['k', [.13, .4, 8], '#1e2018', [0, 1.62, -.12], [-.9, 0, 0]], ['b', [.4, .05, .04], c, [0, 1.02, .12], [0, 0, .7]], ...tatter(c, 0, .5, .2, .3, .3, .1),
    ['t', [.5, .024, 2.5], YT, [-.3, 1.0, -.05], [0, -1.57, -1.25]], ...[-.6, -.2, .2, .6].map(a => ['k', [.015, .08, 3], YT, [-.3, 1.0 + Math.sin(a) * .5, -.05 + Math.cos(a) * .5], [1.57, 0, 0]]), ['c', [.005, .005, .92, 3], '#b8b0a0', [-.3, 1.0, .11]], ['c', [.01, .01, .6, 4], YT, [-.22, 1.02, .25], [1.57, 0, 0]],
    ['c', [.06, .06, .42, 8], '#3a2a1e', [.1, 1.12, -.16], [0, 0, -.5]], ...[-.03, 0, .03].map(o => ['k', [.02, .1, 3], YT, [.2 + o, 1.35, -.16], [0, 0, -.5]])],
    [...mothEyes(.02, 1.3, -.17, 1.0, '#ffb04a'), ...faeEyes(1.43, .14, 1, '#ffb04a'), ['k', [.022, .08, 4], YV, [-.22, 1.02, .58], [1.57, 0, 0]]]],
  y_tank: c => [[
    ...sym(d => [['c', [.12, .18, .45, 7], '#2a2018', [d * .2, .22, 0]], ...[-1, 0, 1].map(i => ['k', [.05, .38, 5], '#221a14', [d * .26 + i * .09, .05, .1 + i * .03], [1.4, 0, -i * .45], [1, 1, .6]])]),
    ['c', [.3, .36, 1.05, 9], '#2e241a', [0, .9, 0], [.12, 0, 0]], ['c', [.22, .3, .45, 9], '#352a1e', [0, 1.55, .06], [.3, 0, 0]],
    ['s', [.12, 1], CL, [0, 1.08, .3], [0, 0, 0], [1.3, .7, .5]], ...[-.08, 0, .08].map(x => ['k', [.02, .08, 3], BN2, [x, 1.13, .34], [3.14, 0, 0]]), ...sym(d => [['s', [.06, 0], CL, [d * .1, 1.36, .3], [0, 0, 0], [1, .7, .5]]]),
    ...sym(d => [['c', [.06, .09, .62, 6], '#2e241a', [d * .48, 1.25, .1], [.3, 0, d * 1.0]], ['c', [.04, .06, .5, 6], '#2e241a', [d * .62, .88, .24], [.6, 0, -d * .2]], ...[-1, 0, 1].map(i => ['k', [.025, .26, 4], '#221a14', [d * .64 + i * .05, .6, .38], [2.6, 0, i * .4]]),
      ['c', [.04, .06, .6, 6], '#2e241a', [d * .25, 2.0, -.05], [0, 0, -d * .55]], ['c', [.025, .04, .45, 5], '#2e241a', [d * .45, 2.3, -.1], [-.3, 0, -d * .9]], ['k', [.025, .2, 4], '#221a14', [d * .1, 2.15, .05], [.2, 0, -d * .2]]]),
    ...ring(9, (a, i) => ['k', [.03, .16, 4], '#1e1812', [Math.cos(a) * .32, .6 + (i % 4) * .3, Math.sin(a) * .3], [Math.sin(a) * 1.4, 0, -Math.cos(a) * 1.4]]),
    ...ring(5, a => ['s', [.17, 1], '#22281a', [Math.cos(a) * .3, 1.95, Math.sin(a) * .25 - .05], [0, 0, 0], [1, .5, 1]]),
    ['c', [.33, .37, .1, 9], c, [0, .65, 0], [.1, 0, 0]], ...tatter(c, .14, .62, .34, .22, .35, .1), ...chain([-.34, 1.3, .2], [.34, .95, .3], 8)],
    [...sym(d => [['s', [.035, 0], '#ff8a2a', [d * .1, 1.36, .33]]]), ['s', [.05, 0], '#ff6a1a', [0, 1.08, .33], [0, 0, 0], [1.4, .5, .4]], ...ring(4, a => ['s', [.03, 0], YV, [Math.cos(a) * .35, 2.05, Math.sin(a) * .3]])]],
  y_jung: c => [[...moth(.02, .98, -.12, 1.05, '#3e3046', '#2e2434'), ['k', [.13, .5, 10], YC2, [0, .55, 0]], ...ring(6, a => ['k', [.04, .16, 3], YC2, [Math.cos(a) * .12, .3, Math.sin(a) * .12], [3.14, 0, 0]]), ['s', [.15, 1], YK, [0, 1.0, .02], [0, 0, 0], [.85, 1.1, 1]],
    ...ring(7, a => ['k', [.04, .26, 4], '#1a1420', [Math.cos(a) * .1, 1.12 + Math.sin(a) * .04, -.04 + Math.sin(a) * .08], [Math.sin(a) * .6 - .4, 0, -Math.cos(a) * 1.0]]),
    ...sym(d => [['k', [.035, .18, 4], YK, [d * .15, 1.06, -.0], [0, 0, -d * 1.1]], ['c', [.022, .016, .32], YK, [d * .13, .66, .05], [.3, 0, d * .5]], ...claws(d * .2, .5, .12, 3, .45, YK)]),
    ['b', [.24, .04, .04], c, [0, .66, .1], [0, 0, .6]], ...tatter(c, 0, .38, .12, .14, .16)],
    [...mothEyes(.02, .98, -.12, 1.05, YV), ...sym(d => [['s', [.035, 0], YE, [d * .06, 1.02, .14]]]), ...[0, 1, 2].map(i => ['s', [.022 - i * .004, 0], YV, [.25 + i * .08, .72 - i * .12, .1 - i * .1]])]],
  /* signature buildings */
  b_nest: c => [[['c', [.6, .66, .12, 10], '#2a241c', [0, .06, 0]], ['t', [.42, .13], '#3a2e20', [0, .22, 0], [1.57, 0, 0], [1, 1, .9]], ['t', [.32, .1], '#463624', [0, .3, 0], [1.57, 0, 0]],
    ...ring(10, (a, i) => ['c', [.018, .018, .7, 4], i % 3 ? '#3a2a18' : BN2, [Math.cos(a) * .42, .26, Math.sin(a) * .42], [.4 * Math.cos(a * 3), a * 1.3, 1.57 + .3 * Math.sin(a * 2)]]),
    ['c', [.3, .3, .1, 10], '#22180f', [0, .2, 0]], ...[[0, -.1], [.15, .08], [-.15, .08]].map(([x, z], i) => ['s', [.12, 1], '#5a5040', [x, .38, z], [.2 * i, 0, .3 * (i - 1.5)], [1, 1.3, 1]]),
    ...[[.08, .52, -.06], [-.12, .5, .02], [.18, .48, .16], [-.05, .45, -.18]].map(p => ['s', [.025, 0], GORE, p]), ...ring(5, a => ['k', [.025, .3, 4], BN, [Math.cos(a) * .5, .3, Math.sin(a) * .5], [Math.sin(a) * .6, 0, -Math.cos(a) * .6]]),
    ['c', [.05, .065, 1.3, 6], BN2, [-.45, .64, -.38]], ['s', [.15, 1], BN, [-.45, 1.32, -.34], [0, 0, 0], [.9, .8, 1.35]], ['b', [.13, .06, .24], BN, [-.45, 1.24, -.18]], ...[-.48, -.42].map(x => ['k', [.012, .05, 3], BN2, [x, 1.2, -.08], [3.14, 0, 0]]),
    ...sym(d => [['k', [.035, .32, 4], BN2, [-.45 + d * .1, 1.5, -.36], [-.5, 0, -d * .5]], ['k', [.05, .34, 5], BN, [-.45 + d * .12, .9, -.38], [0, 0, -d * 1.2]]]),
    ...tatter(c, -.25, 1.08, -.42, .3, .45, 0, .3), ...chain([-.4, 1.0, -.36], [-.1, .45, -.1], 7), ['c', [.02, .02, .6, 5], WOOD, [.5, .38, .3]], ...tatter(c, .64, .66, .3, .24, .3)],
    [...sym(d => [['s', [.026, 0], ZE, [-.45 + d * .055, 1.34, -.21]]]), ['s', [.115, 1], ZE, [.02, .4, .14], [.6, 0, 0], [1, 1.3, 1]], ['b', [.015, .14, .02], '#ffd080', [.03, .43, .26], [0, 0, .4]], ...[0, 1, 2].map(i => ['b', [.05, .015, .01], ZE, [-.45, .75 + i * .14, -.315], [0, 0, i % 2 ? .6 : -.6]])]],
  b_reef: c => [[['c', [.58, .64, .14, 9], '#1e262a', [0, .07, 0]], ['c', [.44, .52, .14, 9], '#2a363a', [0, .2, 0]], ['c', [.465, .465, .05, 9], c, [0, .24, 0]],
    ...spiral(20, [0, .72, .08], .34, .15, .93, .5, i => i % 3 ? BN2 : '#5a5040', 'z'), ['c', [.12, .2, .28, 8], '#2a363a', [0, .32, .08]],
    ...[-.32, -.16, 0].map((z, i) => ['t', [.52 - i * .06, .04, 2.6], BN, [0, .24, z - .2], [0, 0, .27]]), ...sym(d => [['k', [.06, .7, 6], BN, [d * .5, .55, -.28], [0, 0, d * .3]]]),
    ...sym(d => [0, 1].map(i => ['c', [.025, .05, .4 - i * .1], ACR, [d * (.36 + i * .1), .42, .3 - i * .1], [0, 0, -d * (.3 + i * .4)]])), ...sym(d => [['k', [.12, .22, 7], '#4a4438', [d * .3, .32, .34], [-.6, 0, -d * .4], [1, 1, .6]]]),
    ...tatter(c, 0, 1.08, -.4, .34, .5)],
    [['s', [.17, 1], AE, [0, 1.3, .05]], ['s', [.07, 1], '#e8ffff', [0, 1.32, .1]], ['t', [.25, .015], '#8ff0ff', [0, 1.3, .05], [1.2, .4, 0]], ...[0, 1, 2, 3].map(i => ['b', [.05, .015, .01], AE, [-.2 + i * .13, .2, .5], [0, 0, i % 2 ? .6 : -.6]]), ['s', [.035, 0], AE, [0, .72, .18]]]],
  b_well: c => [[['c', [.6, .64, .08, 12], '#1e1c22', [0, .04, 0]], ...ring(12, (a, i) => ['b', [.2, .26 - (i % 3) * .04, .14], i % 2 ? '#3a3640' : '#2e2a34', [Math.cos(a) * .38, .2, Math.sin(a) * .38], [0, -a + 1.57, (i % 4 - 1.5) * .05]]), ['t', [.39, .035], '#46424e', [0, .32, 0], [1.57, 0, 0]], ['t', [.39, .03], c, [0, .2, 0], [1.57, 0, 0], [1.04, 1.04, 1]],
    ...sym(d => [['c', [.035, .05, 1.1, 5], '#1e1812', [d * .42, .75, 0], [0, 0, d * .08]], ['c', [.025, .035, .45, 5], '#1e1812', [d * .3, 1.38, 0], [0, 0, d * 1.0]], ['k', [.02, .14, 4], YT, [d * .44, 1.0, .05], [0, 0, -d * 1.3]]]), ...chain([-.1, 1.4, 0], [0, .75, 0], 8),
    ...ring(10, (a, i) => ['k', [.025, .2, 4], YT, [Math.cos(a) * .52, .1, Math.sin(a) * .52], [Math.sin(a) * .8, 0, -Math.cos(a) * .8]]), ...ring(6, a => ['c', [.015, .02, .5, 4], '#22281a', [Math.cos(a) * .44, .45, Math.sin(a) * .44], [0, 0, .25 * Math.cos(a * 2)]]),
    ...tatter(c, .42, 1.3, .06, .2, .45)],
    [['c', [.31, .31, .03, 12], '#9a6aff', [0, .28, 0]], ['s', [.1, 1], '#e0c8ff', [0, .6, 0]], ['t', [.17, .035, 3.6], '#d8c8ff', [0, 1.62, 0], [0, 0, -.4]], ...ring(4, a => ['s', [.025, 0], YE, [Math.cos(a) * .2, .45 + Math.sin(a * 2) * .06, Math.sin(a) * .2]]), ...[0, 1, 2].map(i => ['b', [.05, .015, .01], YV, [-.13 + i * .13, .22, .45], [0, 0, i % 2 ? .6 : -.6]])]],
});
/* dinosaur Lord: a tyrannosaur. a massive head with a heavy brow, small fierce eyes and a mouth of thick teeth, a deep chest, tiny two-clawed arms, great legs on three-toed feet and a long tail held out behind. c is the owner's colour, as stripes down the back */
const TB = '#5e4a34', TB2 = '#45362a', TBL = '#8f7c5c', TBD = '#2e231a', TTH = '#efe6cc', TCL = '#2a2018';
PROC.zlord = 1; PK.zlord = [9, 9, 9, 1.44, 1.1, 9, 0];
BODY.zlord = c => { const P = [], L = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  /* tail: a long taper from the hips, dipping then lifting at the tip, banded */
  const tl = t => [.55 * t * t, 1.16 - .18 * t + .4 * t * t * t, -.25 - 1.75 * t + .3 * t * t];
  for (let i = 0; i <= 44; i++) { const t = i / 44, q = tl(t), r = .25 * Math.pow(1 - t, 1.05) + .02; P.push(['s', [r, 1], i % 5 ? TB : TB2, q], ['s', [r * .8, 1], TBL, [q[0], q[1] - r * .35, q[2]]]); if (i % 4 === 1 && i < 38) P.push(['s', [r * .38, 1], TBD, [q[0], q[1] + r * .9, q[2]]]); if (i % 7 === 3) P.push(['t', [r * .98, r * .07, 2.4], c, [q[0], q[1] + r * .05, q[2]], [0, 0, .37], [1, 1, 1]].map((x, j) => j === 4 ? [0, 1.57 + Math.atan2(.5 * 2 * t, -1.35), 0] : x)) }
  /* body: hips, a deep chest, a pale belly, bumps down the spine */
  P.push(['s', [.3, 1], TB, [0, 1.17, -.2], [0, 0, 0], [.95, 1, 1.15]], ['s', [.34, 1], TB, [0, 1.22, .12], [-.2, 0, 0], [.9, 1.05, 1.3]], ['s', [.27, 1], TBL, [0, 1.05, .2], [-.25, 0, 0], [.85, .9, 1.2]]);
  for (let i = 0; i < 8; i++) P.push(['s', [.05, 1], TBD, [0, 1.5 - Math.abs(i - 3) * .03, -.35 + i * .12]]);
  /* neck rising in an S, thick with muscle */
  P.push(bone([0, 1.36, .38], [0, 1.62, .6], .2, TB), ['s', [.2, 1], TB, [0, 1.62, .6]], ['s', [.16, 1], TBL, [0, 1.42, .52], [0, 0, 0], [1, 1.2, .9]]);
  /* head: skull and brow, upper jaw, the lower jaw a little open, the mouth, teeth, eyes and nostrils */
  P.push(['s', [.22, 1], TB, [0, 1.84, .78], [.1, 0, 0], [.95, .9, 1.4]], ['s', [.18, 1], TB, [0, 1.8, 1.06], [.05, 0, 0], [.75, .62, 1.3]], ['s', [.15, 1], TB2, [0, 1.62, .98], [.28, 0, 0], [.72, .38, 1.35]],
    ['s', [.13, 1], '#6a2620', [0, 1.7, 1.0], [.15, 0, 0], [.6, .3, 1.2]], ...[-1, 1].flatMap(d => [['s', [.045, 1], TB2, [d * .15, 1.955, .86], [0, 0, 0], [.9, .5, 1.5]], ['s', [.026, 1], '#d89a2a', [d * .16, 1.92, .88]], ['s', [.012, 1], '#0c0804', [d * .172, 1.92, .9]], ['s', [.018, 1], TBD, [d * .06, 1.86, 1.27]], ['s', [.05, 1], TB2, [d * .16, 1.75, .7], [0, 0, 0], [.6, 1, 1.2]]]));
  for (let i = 0; i < 8; i++) { const z = .82 + i * .055, w = .14 - i * .007; for (const d of [-1, 1]) P.push(['k', [.017, .085 - i * .003, 4], TTH, [d * w, 1.7, z], [3.14, 0, 0]], ['k', [.015, .065 - i * .003, 4], TTH, [d * (w - .015), 1.62 + i * .004, z - .02], [-.15, 0, 0]]) }
  /* tiny arms with two claws */
  for (const d of [-1, 1]) P.push(bone([d * .2, 1.22, .45], [d * .26, 1.06, .58], .045, TB), bone([d * .26, 1.06, .58], [d * .24, 1.0, .7], .035, TB), ...[0, 1].map(i => ['k', [.012, .07, 4], TCL, [d * (.22 + i * .03), .98, .75], [1.9, 0, 0]]));
  /* legs: heavy thighs, a backward ankle, long feet with three clawed toes and a dewclaw */
  for (const d of [-1, 1]) { const hp = [d * .22, 1.08, -.12], kn = [d * .25, .64, .08], an = [d * .25, .27, -.2], ft = [d * .25, .06, .04];
    P.push(['s', [.26, 1], TB, L(hp, kn, .35), [.35, 0, 0], [.7, 1.35, 1]], bone(hp, kn, .17, TB), ['s', [.14, 1], TB2, kn], bone(kn, an, .11, TB), ['s', [.1, 1], TB2, L(kn, an, .3), [0, 0, 0], [1, 1.5, 1]], ['s', [.075, 1], TBD, an], bone(an, ft, .07, TB2), ['s', [.08, 1], TB2, ft, [0, 0, 0], [1.1, .6, 1.3]],
      ...[-1, 0, 1].flatMap(t => { const tip = [ft[0] + t * .09, .035, ft[2] + .26 - Math.abs(t) * .06]; return [bone(ft, tip, .04, TB2), ['k', [.028, .11, 4], TCL, [tip[0] + t * .01, .03, tip[2] + .05], [1.5, 0, t * .2]]] }), ['k', [.02, .07, 4], TCL, [ft[0] - d * .07, .12, ft[2] - .1], [-1.2, 0, 0]]) }
  return [P, []] };
/* Leviathan Lord: a mosasaur rearing out of the deep. a long scaled body curling down to a finned tail, four long paddles, a crocodile head thrown back with the jaws wide over rows of teeth. it never stops swimming: the body sways, the paddles beat, the jaw works. c is the owner's colour, as stripes along the back */
const MB = '#3a4852', MB2 = '#2a343c', ML = '#8d9a94', MM = '#6a2a26', MT = '#e8e0c8';
PROC.flord = 1; PK.flord = [9, 9, 9, 1.44, 1, 9, 0, 1];
const fin = (a, b, w, col) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(YV3, d.normalize())); return ['s', [1, 1], col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e.x, e.y, e.z], [w, l / 2, .028]] };
BODY.flord = c => { const P = [], sp = t => [.32 * Math.sin(t * 3.5) * (1 - t), .1 + 1.55 * Math.pow(t, 1.6), -1.3 + 1.6 * t - .2 * Math.sin(t * 3)], rd = t => t < .75 ? .035 + .25 * Math.pow(t / .75, 1.2) : .285 - (t - .75) * .42;
  /* the body: a chain of scaled rings, pale underneath, a dorsal ridge, stripes in the owner's colour */
  for (let i = 0; i <= 44; i++) { const t = i / 44, q = sp(t), r = rd(t); P.push(['s', [r, 1], i % 4 ? MB : MB2, q], ['s', [r * .82, 1], ML, [q[0], q[1] - r * .12 * (1 - t), q[2] + r * .3]]);
    if (i % 3 === 0 && i > 3) P.push(['k', [r * .22, r * .5, 4], MB2, [q[0], q[1] + r * .2 * (1 - t), q[2] - r * .92], [-1.9 + t * .6, 0, 0]]); if (i % 9 === 4) P.push(['t', [r * .9, r * .06, 2.2], c, [q[0], q[1], q[2] - r * .1], [1.57 - t * 1.2, 0, 3.14]]) }
  /* the tail fluke, bent down like a shark's */
  const tt = sp(0); P.push(fin(tt, [tt[0] + .05, tt[1] + .02, tt[2] - .42], .1, MB2), fin(tt, [tt[0] + .02, tt[1] + .32, tt[2] - .28], .07, MB2));
  /* four long paddles */
  const fr = sp(.77), hd = sp(.42), pad = (b0, len, w, dx, dy, dz) => { const t1 = [b0[0] + dx * len * .55, b0[1] + dy * len * .55, b0[2] + dz * len * .55], t2 = [b0[0] + dx * len, b0[1] + dy * len, b0[2] + dz * len]; return [['s', [.075, 1], MB, b0, [0, 0, 0], [1.2, 1, 1.1]], fin(b0, t1, w, MB), fin(t1, t2, w * .6, MB2), fin([b0[0], b0[1] - .02, b0[2] + .02], t1, w * .7, ML)] };
  for (const d of [-1, 1]) P.push(...pad([fr[0] + d * .24, fr[1] - .02, fr[2] + .1], .78, .11, d * .55, -.8, .2), ...pad([hd[0] + d * .17, hd[1], hd[2] + .06], .62, .09, d * .6, -.72, .3));
  /* the head: skull, brow, eyes; the upper jaw thrown up, the lower jaw hanging open, a red mouth and a tongue, rows of teeth */
  const H = [0, 1.77, .4], up = [0, .447, .894], dn = [0, -.24, .97], at = (o, v, k) => o.map((x, i) => x + v[i] * k);
  P.push(['s', [.2, 1], MB, [0, 1.72, .28], [-.46, 0, 0], [1, .9, 1.25]], ['k', [.14, .74, 10], MB, at(H, up, .37), [1.107, 0, 0], [1.25, 1, .72]], ['k', [.12, .66, 10], ML, at(H, dn, .33), [1.81, 0, 0], [1.2, 1, .55]],
    ['s', [1, 1], MM, [0, 1.8, .56], [-.2, 0, 0], [.1, .07, .22]], ['s', [1, 1], '#b8666a', [0, 1.73, .6], [.15, 0, 0], [.07, .028, .2]],
    ...[-1, 1].flatMap(d => [['s', [.045, 1], MB2, [d * .12, 1.88, .38], [0, 0, 0], [1, .6, 1.3]], ['s', [.03, 1], '#140e08', [d * .14, 1.84, .43]], ['k', [.03, .12, 4], MB2, [d * .1, 1.9, .3], [-1.9, 0, 0]]]));
  for (let i = 0; i < 9; i++) { const u = .08 + i * .075, ru = .14 * (1 - u / .8), a = at(H, up, u), b = at(H, dn, u * .95), rl = .12 * (1 - u / .75);
    for (const d of [-1, 1]) P.push(['k', [.014, .07 - i * .004, 4], MT, [d * ru * .95, a[1] - ru * .55, a[2] + ru * .28], [2.6, 0, 0]], ['k', [.013, .06 - i * .004, 4], MT, [d * rl * .9, b[1] + rl * .45, b[2] + rl * .1], [.35, 0, 0]]) }
  P.push(...[-1, 1].map(d => ['s', [.018, 1], '#f0c040', [d * .145, 1.845, .44]]));
  return [P, []] };
/* fairy Lord: an angel. a halo, broad teal feathered wings, a blunt blonde bob with a round curl at each cheek, wide green eyes, a chunky cream knit turtleneck pulled up to the chin and two hands held out cupped. c is the owner's colour, as a ribbon and cuffs */
const AS = '#f2cfb4', AS2 = '#e3b096', AH = '#e6c36a', AH2 = '#c9a24a', AW = '#ece0c8', AW2 = '#d8c8a8', AF = '#6f9a92', AF2 = '#9dbfb5', AF3 = '#4d7670';
PROC.ylord = 1; PK.ylord = [9, 9, 9, 1.44, 1, 9, 0];
BODY.ylord = c => { const L = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), P = [];
  /* legs in dark stockings, small brown shoes */
  P.push(...sym(d => [['c', [.045, .04, .46, 8], '#3a3036', [d * .07, .3, 0]], ['s', [.05, 1], '#5a3a26', [d * .07, .05, .03], [0, 0, 0], [1, .6, 1.5]]]));
  /* the sweater, worn long like a dress: a cabled knit body, a ribbed hem */
  P.push(['c', [.2, .25, .42, 14], AW, [0, .74, 0], [0, 0, 0], [1, 1, .85]], ['t', [.245, .03], AW2, [0, .54, 0], [1.57, 0, 0], [1, .85, 1]], ['s', [.23, 1], AW, [0, 1.1, 0], [0, 0, 0], [1, 1.12, .78]]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = Math.sin(a), z = Math.cos(a); P.push(['b', [.018, .5, .02], i % 2 ? AW2 : AW, [x * .2, .98, z * .165], [0, a, 0]], ['b', [.016, .38, .016], AW2, [x * .222, .75, z * .2], [0, a, 0]]) }
  /* rolled turtleneck up to the chin */
  P.push(...[0, 1, 2].map(i => ['t', [.12 - i * .012, .05], i % 2 ? AW2 : AW, [0, 1.33 + i * .045, .01], [1.57, 0, 0], [1, .9, 1]]), ['s', [.03, 1], c, [.13, 1.3, .12]]);
  /* bulky sleeves bent at the elbow, the hands held out cupped in front of the chest */
  for (const d of [-1, 1]) { const sh = [d * .2, 1.27, 0], el = [d * .21, 1.0, .12], wr = [d * .08, 1.2, .26];
    P.push(['s', [.09, 1], AW, sh], bone(sh, el, .08, AW), ['s', [.075, 1], AW2, el], bone(el, wr, .07, AW), ['t', [.05, .02], c, wr, [.5, d * .6, 0]], ['t', [.055, .025], AW2, L(el, wr, .85), [.5, d * .6, 0]],
      ['s', [.045, 1], AS, [d * .05, 1.24, .3], [.5, 0, d * .4], [1, .5, 1.3]], ...[0, 1, 2, 3].map(i => ['c', [.009, .011, .07, 5], AS, [d * (.02 + i * .016), 1.29, .34 - i * .004], [-.3, 0, d * .15]]), ['c', [.011, .012, .05, 5], AS, [d * .09, 1.26, .3], [0, 0, d * .9]]) }
  /* head: a round face, wide green eyes, a small mouth, pink cheeks */
  P.push(['s', [.135, 1], AS, [0, 1.56, .02], [0, 0, 0], [1, 1.05, .95]], ['s', [.012, 1], AS2, [0, 1.535, .155]], ['b', [.034, .008, .01], '#c86e6c', [0, 1.485, .14]],
    ...sym(d => [['s', [.028, 1], '#f4f0ea', [d * .05, 1.57, .132], [0, 0, 0], [1, 1.1, .5]], ['s', [.019, 1], '#3aa07e', [d * .05, 1.568, .143], [0, 0, 0], [1, 1.1, .5]], ['s', [.008, 1], '#0c1a14', [d * .05, 1.568, .151]], ['s', [.004, 0], '#ffffff', [d * .045, 1.578, .155]],
      ['b', [.04, .005, .006], AH2, [d * .05, 1.61, .14], [0, 0, -d * .08]], ['s', [.022, 1], '#eba0a0', [d * .085, 1.51, .12], [0, 0, 0], [1.2, .6, .4]]]));
  /* hair: a smooth crown, blunt straight bangs, sides to the jaw and a big round curl at each cheek */
  P.push(['s', [.155, 1], AH, [0, 1.61, -.025], [0, 0, 0], [1, .98, 1]], ...[-2, -1, 0, 1, 2].map(i => ['s', [1, 1], i % 2 ? AH2 : AH, [i * .052, 1.66, .125 - Math.abs(i) * .024], [0, -i * .32, 0], [.036, .045, .03]]));
  P.push(...sym(d => [['s', [1, 1], AH, [d * .132, 1.54, .01], [0, 0, 0], [.04, .1, .08]], ['t', [.045, .032], AH, [d * .14, 1.43, .05], [0, 1.57, 0]], ['s', [.04, 1], AH2, [d * .14, 1.43, .05]], ['t', [.03, .02], AH2, [d * .16, 1.43, .05], [0, 1.57, 0]]]), ['s', [1, 1], AH, [0, 1.52, -.07], [0, 0, 0], [.14, .12, .1]]);
  /* wings: two layers of long teal feathers spread from the shoulder blades */
  for (const d of [-1, 1]) { const root = [d * .1, 1.3, -.17], tip = [d * .95, 1.78, -.38];
    for (let i = 0; i <= 9; i++) { const t = i / 9, q = L(root, tip, t), arc = Math.sin(t * 3.1) * .12, l = .28 + .55 * t * t;
      P.push(['s', [1, 1], i % 2 ? AF : AF3, [q[0], q[1] + arc - l / 2, q[2] - .02], [0, 0, d * (.15 + t * .35)], [.065, l / 2, .014]], ['s', [1, 1], AF2, [q[0], q[1] + arc - l * .2, q[2] + .005], [0, 0, d * (.1 + t * .3)], [.055, l * .24, .014]]) }
    P.push(...[0, 1, 2, 3, 4].map(i => ['s', [1, 1], AF2, [...L(root, tip, i / 5).slice(0, 1), L(root, tip, i / 5)[1] + Math.sin(i / 5 * 3.1) * .12 + .01, L(root, tip, i / 5)[2] + .01], [0, 0, d * 1.3], [.07, .03, .02]])) }
  return [P, [['t', [.15, .011], '#ffe9a0', [0, 1.86, -.03], [1.35, 0, 0]]]] };
/* race towers: the shared tower with a crown that tells whose it is */
const tw2 = (glow, top) => c => { const [a, b] = tower(glow)(c), [p, q] = top(c); return [[...a, ...p], [...b, ...q]] };
Object.assign(BODY, {
  b_tw_z: tw2(ZE, c => [[...ring(6, a => ['k', [.05, .4, 4], BN2, [Math.cos(a) * .3, 1.6, Math.sin(a) * .3], [Math.sin(a) * .6, 0, -Math.cos(a) * .6]]), ['s', [.13, 1], BN, [0, 1.48, .2], [0, 0, 0], [.9, .8, 1.3]], ...sym(d => [['k', [.03, .2, 4], BN2, [d * .08, 1.62, .16], [-.4, 0, -d * .4]]]), ...tatter(c, 0, 1.16, .33, .2, .35)], [...sym(d => [['s', [.02, 0], ZE, [d * .05, 1.5, .33]]])]]),
  b_tw_f: tw2(AE, c => [[...spiral(14, [0, 1.72, .0], .2, .09, .92, .5, i => i % 3 ? BN2 : '#5a5040', 'z'), ...ring(4, a => ['k', [.04, .45, 5], BN, [Math.cos(a + .785) * .3, 1.5, Math.sin(a + .785) * .3], [Math.sin(a + .785) * .5, 0, -Math.cos(a + .785) * .5]]), ...sym(d => [['k', [.08, .2, 7], '#4a4438', [d * .3, .25, .22], [-.5, 0, -d * .3], [1, 1, .6]]]), ...tatter(c, 0, 1.16, .33, .2, .35)], [['s', [.03, 0], AE, [0, 1.72, .06]]]]),
  b_tw_y: tw2(YV, c => [[['k', [.42, .55, 8], '#1e1826', [0, 1.62, 0]], ...ring(6, a => ['k', [.025, .3, 4], YT, [Math.cos(a) * .36, 1.48, Math.sin(a) * .36], [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2]]),
    ...ring(5, a => ['c', [.015, .02, .9, 4], '#22281a', [Math.cos(a) * .3, .75, Math.sin(a) * .3], [Math.sin(a) * .1, 0, .15 * Math.cos(a * 3)]]), ...ring(5, (a, i) => ['k', [.02, .1, 4], YT, [Math.cos(a + .3) * .33, .55 + i * .15, Math.sin(a + .3) * .33], [Math.sin(a + .3) * 1.3, 0, -Math.cos(a + .3) * 1.3]]), ...tatter(c, 0, 1.16, .33, .2, .35)], [['k', [.03, .14, 4], YV, [0, 1.95, 0]], ...ring(3, a => ['s', [.025, 0], YE, [Math.cos(a) * .3, 1.55, Math.sin(a) * .3]])]]),
});
/* === RACE: wyrm === */
/* Ashwyrms: basalt-scaled drakes with lava in the cracks and raw gold worn as trophies. c is the owner's colour, worn as banners and war paint */
const WB = '#1C1718', WB2 = '#2b2224', WBR = '#4A3525', WASH = '#7A706E', WL = '#E85D1A', WY = '#F2B705', WM = '#2e1f1c';
const wQ = new T.Quaternion(), wE = new T.Euler(), wUp = new T.Vector3(0, 1, 0), wV = new T.Vector3();
/* length, middle and rotation that stand a y-axis primitive from point a to point b */
const wAim = (a, b) => { wV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = wV.length(); wQ.setFromUnitVectors(wUp, wV.normalize()); wE.setFromQuaternion(wQ); return [l, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [wE.x, wE.y, wE.z]] };
const wSeg = (col, a, b, r1, r2 = r1, n = 6) => { const [l, p, r] = wAim(a, b); return ['c', [r2, r1, l, n], col, p, r] };
const wHorn = (col, a, b, r, n = 5) => { const [l, p, r2] = wAim(a, b); return ['k', [r, l, n], col, p, r2] };
const wFin = (col, a, b, w, f = .07) => { const [l, p, r] = wAim(a, b); return ['k', [w, l, 3], col, p, r, [1, 1, f]] };
const wMid = (a, b, t = .5) => a.map((x, i) => x + (b[i] - x) * t);
/* a bat-like wing: arm to an elbow, fingers fanning to the tips, ragged membrane between them, lava seams along the bones. returns [solid, glow] */
const wWing = (d, root, elbow, tips, s = 1, mem = WM, bone = WB2) => {
  const A = [], B = [], P = p => [d * p[0], p[1], p[2]], R = P(root), E = P(elbow), T2 = tips.map(P);
  A.push(wSeg(bone, R, E, .05 * s, .04 * s), ...T2.map(t => wSeg(bone, E, t, .03 * s, .012 * s)), wFin(mem, R, wMid(E, T2[T2.length - 1], .7), .2 * s));
  for (let i = 0; i < T2.length - 1; i++) { const m = wMid(T2[i], T2[i + 1]), w = Math.hypot(T2[i][0] - T2[i + 1][0], T2[i][1] - T2[i + 1][1]) * .5; A.push(wFin(mem, E, m, w * 1.7)); A.push(wFin(WB, wMid(T2[i], T2[i + 1], .45), wMid(E, m, .78), .05 * s, .05)) }
  B.push(wSeg(WL, wMid(E, T2[0], .15), wMid(E, T2[0], .8), .008 * s), wSeg(WL, wMid(E, T2[1], .2), wMid(E, T2[1], .7), .007 * s), wSeg(WL, wMid(R, E, .2), wMid(R, E, .9), .009 * s));
  return [A, B];
};
/* thick tail of tapering segments with igneous spikes on top; glow seams on the spikes */
const wTail = (pts, r0, sp = 1) => { const A = [], B = []; for (let i = 0; i < pts.length - 1; i++) { const r = r0 * (1 - i / pts.length), q = r0 * (1 - (i + 1) / pts.length); A.push(wSeg(WB2, pts[i], pts[i + 1], r, q, 7)); const m = wMid(pts[i], pts[i + 1]); A.push(wHorn(WB, [m[0], m[1] + r * .6, m[2]], [m[0], m[1] + r * .6 + .22 * sp * (1 - i / pts.length) + .06, m[2] - .12], .06 * sp * (1 - i / pts.length) + .02, 4)); B.push(['s', [r * .35, 0], WL, [m[0], m[1] + r * .55, m[2] + .02], [0, 0, 0], [1, .4, 1.6]]) } return [A, B] };
const wJoin = (...L) => [L.flatMap(x => x[0]), L.flatMap(x => x[1])];
const wBody = c => {
  const S = [
    ...sym(d => [['b', [.27, .1, .4], WB, [d * .27, .05, .14]], ...claws(d * .27, .06, .36, 3, 1.2, WASH), wSeg(WB2, [d * .27, .1, .02], [d * .3, .58, -.16], .1, .13), ['s', [.25, 1], WB2, [d * .31, .82, -.06], [.2, 0, 0], [.9, 1.3, 1.15]],
      wSeg(WB2, [d * .33, 1.52, .22], [d * .38, 1.22, .4], .07, .05), ...claws(d * .38, 1.16, .46, 3, .8, WASH), ['b', [.05, .3, .02], c, [d * .34, .9, .2], [0, d * .4, d * .2]]]),
    ['s', [.46, 1], WB2, [0, 1.24, 0], [.42, 0, 0], [.9, 1.4, .95]], ['s', [.34, 1], WBR, [0, 1.16, .12], [.42, 0, 0], [.75, 1.25, .78]],
    ...[0, 1, 2, 3].map(i => ['b', [.34 - i * .03, .07, .1], WBR, [0, .96 + i * .17, .4 + i * .015], [.42, 0, 0]]),
    wSeg(WB2, [0, 1.6, .1], [0, 1.98, .34], .22, .15, 8), ...[0, 1, 2, 3].map(i => wHorn(WB, [0, 1.72 + i * .1, .1 + i * .06 - .14], [0, 1.86 + i * .1, -.14 + i * .06 - .14], .05, 4)),
    ['s', [.2, 1], WB2, [0, 2.1, .42], [0, 0, 0], [1.05, .8, 1.3]], ['b', [.22, .12, .34], WB, [0, 2.06, .68]], ['b', [.2, .06, .3], WB, [0, 1.94, .62], [.28, 0, 0]],
    ...sym(d => [['b', [.08, .05, .2], WB, [d * .09, 2.17, .54], [.2, 0, d * .25]], ...[0, 1, 2].map(i => ['k', [.015, .06, 3], WASH, [d * .07, 1.99, .6 + i * .08], [3.14, 0, 0]]),
      wHorn(WASH, [d * .1, 2.2, .38], [d * .26, 2.42, -.08], .055, 6), wHorn(WASH, [d * .15, 2.12, .32], [d * .36, 2.17, -.1], .04, 6), ['t', [.05, .014], GOLD, [d * .15, 2.27, .23], [.9, 0, 0]]]),
    ['t', [.2, .03], GOLD, [0, 1.76, .2], [1.1, 0, 0]], ['s', [.05, 1], GOLD, [0, 1.62, .36]], ...tatter(c, 0, 1.02, .44, .34, .34, .25), ['b', [.5, .05, .1], c, [0, 1.02, .32], [.2, 0, 0]],
  ];
  const G = [...sym(d => [['s', [.03, 0], WY, [d * .1, 2.16, .6]]]), ['s', [.07, 0], WL, [0, 1.86, .32], [0, 0, 0], [1, 1.6, .6]], ...[0, 1, 2].map(i => ['b', [.18 - i * .03, .015, .01], WL, [0, 1.06 + i * .2, .48 + i * .02], [.42, 0, i % 2 ? .5 : -.5]]), ['s', [.04, 0], WY, [0, 1.62, .41]]];
  return [S, G];
};
Object.assign(BODY, {
  wlord: c => wJoin(wBody(c), wTail([[0, .95, -.35], [0, .72, -.85], [0, .5, -1.3], [0, .34, -1.72], [0, .26, -2.05]], .28, 1.2),
    wWing(1, [.28, 1.62, -.16], [.66, 2.28, -.34], [[1.12, 2.92, -.5], [1.34, 2.25, -.46], [1.22, 1.52, -.4], [.88, 1.06, -.32]], 1.2), wWing(-1, [.28, 1.62, -.16], [.66, 2.28, -.34], [[1.12, 2.92, -.5], [1.34, 2.25, -.46], [1.22, 1.52, -.4], [.88, 1.06, -.32]], 1.2)),
  /* Hearthkeeper Priest: a robed drake-kin carrying a brazier staff */
  w_sup: c => [[['k', [.3, .78, 9], WBR, [0, .4, 0]], ...ring(8, a => ['k', [.07, .2, 3], WM, [Math.cos(a) * .27, .07, Math.sin(a) * .27], [3.14, 0, 0]]), ['c', [.11, .15, .3, 8], WB2, [0, .92, 0]],
    ['b', [.34, .05, .05], c, [0, .78, .14], [0, 0, .55]], ...tatter(c, 0, .74, .2, .18, .26), ['t', [.13, .025], GOLD, [0, .84, 0], [1.57, 0, 0]],
    ['s', [.13, 1], WB2, [0, 1.17, .04], [0, 0, 0], [.9, .85, 1.2]], ['b', [.11, .07, .18], WB, [0, 1.13, .17]], ['s', [.17, 1], WBR, [0, 1.2, -.04], [-.4, 0, 0], [1, 1, 1.1]],
    ...sym(d => [wHorn(WASH, [d * .06, 1.27, 0], [d * .16, 1.38, -.18], .025, 5), wSeg(WBR, [d * .14, 1.0, 0], [d * .2, .74, .12], .05, .04), ...claws(d * .2, .7, .16, 3, .5, WASH)]),
    wSeg(WB, [.24, .08, .14], [.24, 1.5, .14], .018, .022), ['c', [.07, .05, .1, 6], WB, [.24, 1.52, .14]], ...ring(4, a => wHorn(GOLD, [.24 + Math.cos(a) * .06, 1.55, .14 + Math.sin(a) * .06], [.24 + Math.cos(a) * .1, 1.65, .14 + Math.sin(a) * .1], .012, 4))],
    [...sym(d => [['s', [.018, 0], WY, [d * .05, 1.19, .18]]]), ['s', [.07, 1], WL, [.24, 1.62, .14]], ['s', [.04, 0], WY, [.24, 1.6, .14]], ['s', [.03, 0], WL, [0, 1.05, .14]]]],
  /* Pyre Wyvern: a lean flier, wings spread flat, fire in the throat */
  w_mid: c => wJoin([[['s', [.17, 1], WB2, [0, 1.05, 0], [-.15, 0, 0], [1, .85, 1.8]], ['s', [.12, 1], WBR, [0, 1.0, .05], [-.15, 0, 0], [.8, .6, 1.6]], wSeg(WB2, [0, 1.1, .25], [0, 1.24, .5], .08, .06),
    ['s', [.1, 1], WB2, [0, 1.28, .58], [0, 0, 0], [.9, .8, 1.4]], ['b', [.09, .06, .2], WB, [0, 1.24, .72]], ['b', [.08, .03, .16], WB, [0, 1.19, .7], [.3, 0, 0]],
    ...sym(d => [wHorn(WASH, [d * .05, 1.33, .52], [d * .12, 1.42, .3], .025, 5), wSeg(WB2, [d * .07, .95, -.05], [d * .09, .72, -.12], .035, .03), ...claws(d * .09, .68, -.08, 3, .55, WASH)]),
    ['b', [.04, .02, .4], c, [0, 1.15, -.05]], ...tatter(c, 0, 1.0, -.2, .12, .2, 0)], []],
    wTail([[0, 1.02, -.28], [0, .98, -.6], [0, .92, -.9], [0, .9, -1.15]], .09, .5),
    wWing(1, [.12, 1.1, -.02], [.42, 1.26, -.05], [[.95, 1.36, .06], [1.02, 1.12, -.12], [.74, 1.0, -.28], [.36, 1.0, -.3]], .8), wWing(-1, [.12, 1.1, -.02], [.42, 1.26, -.05], [[.95, 1.36, .06], [1.02, 1.12, -.12], [.74, 1.0, -.28], [.36, 1.0, -.3]], .8),
    [[], [...sym(d => [['s', [.02, 0], WY, [d * .05, 1.31, .68]]]), ['s', [.05, 0], WL, [0, 1.2, .8]], ['s', [.035, 0], WY, [0, 1.2, .84]]]]),
  /* Ashscale Lancer: an armoured drake-kin with a long lance and a gold-rimmed shield */
  w_carry: c => [[...sym(d => [['b', [.13, .05, .22], WB, [d * .12, .025, .06]], ...claws(d * .12, .03, .18, 3, .6, WASH), wSeg(WB2, [d * .12, .05, 0], [d * .13, .48, -.06], .07, .085), ['s', [.11, 1], WB2, [d * .13, .6, -.04], [0, 0, 0], [.9, 1.3, 1]]]),
    ['c', [.18, .2, .38, 8], WB2, [0, .9, 0]], ...wTail([[0, .66, -.1], [0, .5, -.4], [0, .32, -.66]], .1, .4)[0], ['c', [.2, .19, .12, 8], WBR, [0, .74, 0]], ...[0, 1, 2].map(i => ['b', [.26, .05, .05], WBR, [0, .8 + i * .1, .17]]), ['c', [.21, .21, .04, 8], c, [0, 1.07, 0]],
    ...sym(d => [['s', [.1, 1], WB, [d * .22, 1.12, 0], [0, 0, 0], [1, .8, 1]], wHorn(WB, [d * .25, 1.17, 0], [d * .36, 1.3, -.04], .04, 4)]),
    wSeg(WB2, [0, 1.12, .03], [0, 1.26, .08], .08, .07), ['s', [.12, 1], WB2, [0, 1.36, .1], [0, 0, 0], [.9, .85, 1.3]], ['b', [.1, .07, .18], WB, [0, 1.32, .24]], ['h', [.13], WB, [0, 1.39, .08], [-.2, 0, 0], [1, .9, 1.25]],
    ...sym(d => [wHorn(WASH, [d * .08, 1.44, .04], [d * .2, 1.58, -.18], .03, 5)]),
    wSeg(WB2, [.22, 1.08, 0], [.26, .86, .16], .05, .045), wSeg(WB, [.26, .55, -.4], [.26, 1.25, .95], .02, .03), wHorn(WASH, [.26, 1.25, .95], [.26, 1.36, 1.17], .05, 4), ['k', [.07, .14, 6], GOLD, [.26, 1.2, .85], [1.1, 0, 0]], ...tatter(c, .26, 1.24, .9, .1, .2, 0, 1.57),
    wSeg(WB2, [-.22, 1.08, 0], [-.27, .9, .14], .05, .045), ['c', [.22, .22, .04, 12], WBR, [-.3, .9, .2], [1.45, 0, .2]], ['t', [.22, .02], GOLD, [-.3, .9, .21], [-.12, .2, 0]], ['c', [.13, .13, .045, 6], c, [-.3, .9, .22], [1.45, 0, .2]]],
    [...sym(d => [['s', [.018, 0], WY, [d * .045, 1.37, .25]]]), ['s', [.025, 0], WL, [-.3, .9, .26]], ...[0, 1].map(i => ['b', [.1, .012, .01], WL, [0, .86 + i * .1, .2], [0, 0, i ? .5 : -.5]])]],
  /* Magma Drake: a low, heavy, plated beast with lava showing through the seams */
  w_tank: c => [[...sym(d => [[1, .38], [-1, -.42]].flatMap(([f, z]) => [wSeg(WB2, [d * .38, .02, z], [d * .4, .36, z], .12, .14), ['b', [.22, .06, .26], WB, [d * .39, .03, z + .04]], ...claws(d * .39, .04, z + .19, 3, .8, WASH)])),
    ['s', [.5, 1], WB2, [0, .52, -.02], [0, 0, 0], [1.2, .7, 1.65]], ['s', [.42, 1], WBR, [0, .44, -.02], [0, 0, 0], [1.3, .45, 1.6]],
    ...[-.5, -.22, .06, .34].flatMap(z => [-.3, 0, .3].map(x => ['b', [.26, .1, .24], WB, [x * (1 - Math.abs(z) * .3), .9 - Math.abs(z) * .16 - Math.abs(x) * .35, z], [Math.sign(z) * .15, 0, -x * 1.1]])),
    ...[-.45, -.12, .2].map(z => wHorn(WB, [0, .96 - Math.abs(z) * .1, z], [0, 1.24 - Math.abs(z) * .1, z - .12], .07, 4)), ...sym(d => [['b', [.04, .02, 1.1], c, [d * .42, .74, -.04], [0, 0, -d * .55]]]),
    wSeg(WB2, [0, .62, .62], [0, .58, .86], .2, .16, 8), ['s', [.18, 1], WB2, [0, .56, .98], [0, 0, 0], [1.15, .85, 1.2]], ['b', [.24, .11, .24], WB, [0, .5, 1.14]], ['b', [.22, .05, .2], WB, [0, .4, 1.1], [.2, 0, 0]],
    ...sym(d => [wHorn(WASH, [d * .12, .66, .98], [d * .32, .74, .76], .055, 5), wHorn(WASH, [d * .1, .48, 1.2], [d * .13, .58, 1.3], .025, 4)]), ['b', [.24, .04, .1], c, [0, .66, .9], [.2, 0, 0]], ['t', [.1, .02], GOLD, [0, .62, .76], [.2, 0, 0]],
    ...wTail([[0, .55, -.75], [0, .4, -1.15], [0, .3, -1.45]], .22, .7)[0]],
    [...sym(d => [['s', [.028, 0], WY, [d * .1, .6, 1.12]]]), ['s', [.06, 0], WL, [0, .44, 1.24], [0, 0, 0], [1.5, .5, .6]], ...[-.36, -.08, .2].flatMap(z => [-.15, .15].map(x => ['b', [.02, .015, .2], WL, [x, .93 - Math.abs(z) * .16, z], [0, 0, 0]])), ...wTail([[0, .55, -.75], [0, .4, -1.15], [0, .3, -1.45]], .22, .7)[1]]],
  /* Cinder Wyvernling: a small quick drake with hooked claws */
  w_jung: c => wJoin([[...sym(d => [['b', [.09, .04, .16], WB, [d * .1, .02, .06]], ...claws(d * .1, .03, .16, 3, .55, WASH), wSeg(WB2, [d * .1, .04, 0], [d * .11, .34, -.08], .03, .045), ['s', [.08, 1], WB2, [d * .11, .4, -.08], [0, 0, 0], [.8, 1.2, 1]],
    wSeg(WB2, [d * .1, .58, .16], [d * .13, .44, .3], .025, .02), wHorn(WASH, [d * .13, .44, .3], [d * .14, .36, .42], .03, 4)]),
    ['s', [.15, 1], WB2, [0, .56, 0], [.9, 0, 0], [.85, 1.5, .9]], ['s', [.11, 1], WBR, [0, .52, .05], [.9, 0, 0], [.8, 1.3, .7]], ['b', [.24, .025, .03], c, [0, .66, .04]], ...tatter(c, 0, .64, .1, .12, .14),
    wSeg(WB2, [0, .66, .16], [0, .8, .3], .06, .045), ['s', [.08, 1], WB2, [0, .84, .36], [0, 0, 0], [.85, .8, 1.5]], ['b', [.07, .04, .14], WB, [0, .8, .46]], ...sym(d => [wHorn(WASH, [d * .04, .88, .32], [d * .1, .94, .18], .02, 4)])], []],
    wTail([[0, .56, -.12], [0, .5, -.45], [0, .42, -.75]], .07, .4), wWing(1, [.08, .66, -.02], [.24, .82, -.08], [[.5, .92, -.12], [.52, .7, -.18], [.32, .56, -.18]], .5), wWing(-1, [.08, .66, -.02], [.24, .82, -.08], [[.5, .92, -.12], [.52, .7, -.18], [.32, .56, -.18]], .5),
    [[], sym(d => [['s', [.016, 0], WY, [d * .035, .86, .47]]])]),
  /* Vault of Ash: a basalt treasury half-buried in gold, guarded by a drake skull */
  b_hoard: c => [[['c', [.6, .66, .12, 8], WB, [0, .06, 0]], ['b', [.8, .5, .56], WB2, [0, .37, -.12]], ['b', [.86, .08, .62], WB, [0, .64, -.12]], ['k', [.5, .34, 4], WB, [0, .85, -.12], [0, .785, 0], [1.25, 1, .9]],
    ['b', [.32, .4, .04], '#120b09', [0, .3, .17]], ...sym(d => [['b', [.1, .56, .1], WBR, [d * .2, .34, .18]], wHorn(WASH, [d * .2, .62, .2], [d * .32, .86, .08], .045, 5)]), ['t', [.16, .03, 3.14], GOLD, [0, .5, .19]],
    ['s', [.13, 1], WASH, [0, .82, .2], [0, 0, 0], [1, .8, 1.3]], ['b', [.12, .05, .16], WASH, [0, .76, .32]], ...sym(d => [wHorn(WASH, [d * .06, .86, .2], [d * .16, .94, .02], .025, 4)]),
    ...[[.3, .32], [-.32, .3], [.05, .4], [.42, .05], [-.42, .02], [.22, .46], [-.18, .44]].map(([x, z], i) => ['s', [.1 + (i % 3) * .03, 0], i % 2 ? GOLD : '#b8862c', [x, .06, z], [0, i, 0], [1.3, .45, 1.1]]),
    ...[[.34, .38], [-.3, .36], [.14, .44]].map(([x, z]) => ['c', [.05, .05, .02, 8], GOLD, [x, .14, z], [.3, 0, .4]]), ['c', [.02, .02, .7, 5], WOOD, [.46, .5, -.3]], ...tatter(c, .58, 1.0, -.3, .22, .36), ['c', [.62, .62, .04, 8], c, [0, .13, 0]]],
    [...sym(d => [['s', [.022, 0], WY, [d * .045, .84, .3]]]), ['b', [.26, .3, .02], WL, [0, .28, .16]], ...[0, 1, 2].map(i => ['b', [.06, .015, .01], WL, [-.2 + i * .2, .45, -.39 - .01], [0, 0, i % 2 ? .6 : -.6]]), ['s', [.06, 0], WY, [0, 1.1, -.12]]]],
  /* Obsidian Fang Spire: the shared tower crowned with a ring of black fangs and a burning eye */
  b_tw_w: tw2(WL, c => [[...ring(7, a => wHorn(WB, [Math.cos(a) * .3, 1.4, Math.sin(a) * .3], [Math.cos(a) * .42, 1.92, Math.sin(a) * .42], .07, 4)), ['k', [.18, .4, 6], WB, [0, 1.62, 0]], ...sym(d => [wHorn(WASH, [d * .12, 1.7, .1], [d * .3, 1.86, -.1], .03, 4)]), ...tatter(c, 0, 1.16, .33, .2, .35)], [['s', [.07, 1], WL, [0, 1.62, .14]], ['s', [.035, 0], WY, [0, 1.62, .19]]]]),
});
/* === END RACE: wyrm === */
/* === RACE: elf === */
/* eclipse elves: tall and slender, night-blue silk, blackwood armour polished like jet, moon-silver edges, a silver-stitched blindfold,
   crescent pauldrons, and glaives and bows longer than they are tall. c is the owner's colour: cloak, sash and banner */
const ELN = '#141829', ELV = '#3b2854', ELS = '#c9d6ea', ELR = '#8c1d32', ELW = '#221e24', ELK = '#9aa3ba', ELH = '#d9dde8', ELG = '#b8c8ff', ELM = '#9a7cff', ELB = '#2a2228';
/* one elf, feet at 0, head at about 1.55 x s. robe: skirt colour, long: skirt to the ground */
const elfMan = (s, c, robe = ELN, long = false) => [
  ...sym(d => [['c', [.045 * s, .032 * s, .78 * s, 6], ELW, [d * .075 * s, .4 * s, 0]], ['b', [.07 * s, .05 * s, .16 * s], ELB, [d * .075 * s, .025 * s, .03 * s]], ['k', [.04 * s, .12 * s, 4], ELS, [d * .075 * s, .7 * s, .04 * s], [.3, 0, 0]]]),
  ['k', [(long ? .3 : .22) * s, (long ? 1.0 : .62) * s, 10], robe, [0, (long ? .52 : .78) * s, 0]], ...ring(8, a => ['k', [.04 * s, .16 * s, 3], robe, [Math.cos(a) * (long ? .27 : .2) * s, (long ? .06 : .5) * s, Math.sin(a) * (long ? .27 : .2) * s], [3.14, 0, 0]]),
  ['c', [.13 * s, .095 * s, .46 * s, 10], ELW, [0, 1.12 * s, 0]], ['c', [.135 * s, .135 * s, .05 * s, 10], c, [0, .9 * s, 0]], ['b', [.03 * s, .3 * s, .02 * s], ELS, [0, 1.13 * s, .11 * s]],
  ...sym(d => [['t', [.11 * s, .028 * s, 3.4], ELS, [d * .16 * s, 1.32 * s, 0], [0, 1.57, d * -.4]], blade(ELS, d * .26 * s, 1.36 * s, 0, .26 * s, .05 * s, d * .9, .55),
    ['c', [.032 * s, .024 * s, .46 * s, 6], ELW, [d * .2 * s, 1.08 * s, .02], [.15, 0, d * .22]], ['s', [.035 * s, 0], ELK, [d * .25 * s, .84 * s, .05 * s]]]),
  ['c', [.04 * s, .05 * s, .12 * s, 8], ELK, [0, 1.38 * s, 0]], ['s', [.1 * s, 1], ELK, [0, 1.52 * s, .01 * s], [0, 0, 0], [.8, 1.12, .95]],
  ...sym(d => [['k', [.024 * s, .24 * s, 4], ELK, [d * .1 * s, 1.55 * s, -.02 * s], [0, 0, -d * 1.2]]]),
  ['s', [.11 * s, 1], ELH, [0, 1.56 * s, -.03 * s], [0, 0, 0], [.85, 1, 1]], ['k', [.1 * s, .7 * s, 8], ELH, [0, 1.25 * s, -.1 * s], [-.12, 0, 0], [1, 1, .55]],
  ['t', [.088 * s, .02 * s], ELN, [0, 1.52 * s, .015 * s], [1.57, 0, 0], [1, 1.08, 1]], ...tatter(c, 0, 1.36 * s, -.13 * s, .34 * s, (long ? 1.25 : 1.05) * s, -.1)];
/* the silver stitch on the blindfold: two crescents where the eyes would be */
const elfEyes = (s, g = ELG) => sym(d => [['t', [.022 * s, .006 * s, 3.1], g, [d * .035 * s, 1.52 * s, .092 * s], [0, 0, d > 0 ? 0 : 3.14]]]);
/* a crescent blade on a shaft: top at (x, y, z) */
const glaive = (x, y, z, len, r, col = ELS) => [['c', [.016, .016, len, 5], ELW, [x, y - len / 2, z]], ['t', [r, .028, 3.6], col, [x + r * .55, y + r * .2, z], [0, 1.57, 2.2]], ['k', [.02, .14, 4], col, [x, y + .05, z]]];
const elfMoon = (x, y, z, r) => [['t', [r, .02], ELG, [x, y, z]], ['c', [r * .92, r * .92, .01, 16], '#05060a', [x, y, z - .005], [1.57, 0, 0]]];
Object.assign(BODY, {
  elord: c => [[...elfMan(1.12, c, ELV), ...glaive(.34, 2.35, .16, 2.2, .26), ...ring(7, a => ['k', [.014, .2, 4], ELS, [Math.cos(a) * .1, 1.84 + Math.sin(a * 2) * .01, -.03 + Math.sin(a) * .09], [Math.sin(a) * .3, 0, -Math.cos(a) * .3]]),
    ...sym(d => [blade(ELV, d * .2, 1.55, -.2, .55, .12, d * .55, -.85, 1.2)]), ['t', [.12, .03], c, [0, 1.5, -.12], [1.4, 0, 0]], ['c', [.03, .03, .5, 5], ELW, [-.3, .95, .12], [.2, 0, .4]], ['k', [.05, .2, 4], ELS, [-.4, .72, .17], [.2, 0, .4]]],
    [...elfEyes(1.12), ...elfMoon(0, 1.86, -.24, .3), ['t', [.26, .012, 3.6], '#e8eeff', [.34 + .143, 2.35 + .052, .16], [0, 1.57, 2.2]], ['s', [.035, 0], ELM, [0, 1.27, .13]]]],
  e_sup: c => [[...elfMan(.98, c, '#232a44', true), ['h', [.14, 1.6], '#2c3456', [0, 1.5, -.02], [-.35, 0, 0], [1, 1.15, 1.1]], ...tatter('#8a96b8', 0, 1.5, .1, .22, .3, .1),
    ['c', [.014, .014, 1.6, 5], ELW, [.3, .85, .14]], ['t', [.08, .014], ELS, [.3, 1.7, .14], [0, 1.57, 0]], ...ring(3, a => ['c', [.004, .004, .3, 3], ELS, [.3 + Math.cos(a) * .06, 1.5, .14 + Math.sin(a) * .06]])],
    [...elfEyes(.98, '#d8c8ff'), ['s', [.06, 1], '#cdbaff', [.3, 1.7, .14]], ...ring(5, (a, i) => ['s', [.02, 0], i % 2 ? '#e8e0ff' : ELM, [Math.cos(a) * .4, .5 + i * .18, Math.sin(a) * .4]])]],
  e_mid: c => [[...elfMan(1.0, c, '#2a1622', true), ['h', [.14, 1.5], '#3a1a26', [0, 1.5, -.03], [-.35, 0, 0], [1, 1.15, 1.1]],
    ...Array.from({ length: 14 }, (_, i) => { const a = i * .9, y = .15 + i * .085; return ['k', [.025, .14, 4], ELR, [Math.cos(a) * (.3 - i * .01), y, Math.sin(a) * (.3 - i * .01)], [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2]] }),
    ...Array.from({ length: 10 }, (_, i) => ['t', [.27 - i * .012, .012, 1.4], '#4a1420', [0, .2 + i * .11, 0], [1.57, 0, i * .8]]),
    ['c', [.016, .02, 1.55, 5], '#3a1a20', [-.3, .82, .16]], ...[0, 1, 2, 3].map(i => ['k', [.018, .12, 4], ELR, [-.3 + (i % 2 ? .04 : -.04), 1.2 + i * .14, .16], [0, 0, i % 2 ? -1.2 : 1.2]])],
    [...elfEyes(1.0, '#ff6a7a'), ['s', [.07, 1], '#ff3a52', [-.3, 1.66, .16]], ...ring(4, a => ['s', [.022, 0], '#ff5a6a', [Math.cos(a) * .32, .6 + Math.sin(a * 2) * .2, Math.sin(a) * .32]])]],
  e_carry: c => [[...elfMan(1.02, c, ELN), ['h', [.13, 1.5], '#1a2036', [0, 1.52, -.03], [-.4, 0, 0], [1, 1.12, 1.1]],
    ['t', [.85, .026, 2.7], ELW, [-.28, 1.05, .08], [0, 1.57, 1.57 + .21]], ['t', [.85, .01, 2.7], ELS, [-.28, 1.05, .1], [0, 1.57, 1.57 + .21]], ['c', [.004, .004, 1.65, 3], '#d8dce8', [-.31, 1.05, .14]],
    ['c', [.055, .05, .5, 8], ELB, [.12, 1.15, -.17], [0, 0, -.35]], ...[-.03, 0, .03].map(o => ['k', [.018, .12, 3], ELS, [.21 + o, 1.43, -.17], [0, 0, -.35]])],
    [...elfEyes(1.02), ['k', [.02, .1, 4], ELG, [-.31, 1.95, .14]], ['k', [.02, .1, 4], ELG, [-.31, .15, .14], [3.14, 0, 0]]]],
  e_tank: c => [[...elfMan(1.12, c, ELB), ...sym(d => [['b', [.16, .24, .2], '#2e2620', [d * .2, 1.25, 0], [0, 0, d * .25]], ['b', [.1, .3, .16], '#2e2620', [d * .09, .5, .06]], ...[0, 1, 2].map(i => ['k', [.025, .14, 4], '#4a3a2c', [d * (.24 + i * .04), 1.4 - i * .06, -.05 + i * .05], [0, 0, -d * 1.1]])]),
    ['b', [.3, .36, .08], '#2e2620', [0, 1.12, .12]], ...[0, 1, 2, 3].map(i => ['b', [.26, .02, .09], i % 2 ? '#3a2e24' : ELS, [0, .98 + i * .09, .13]]), ['h', [.13, 1.7], '#2e2620', [0, 1.55, 0], [-.2, 0, 0]],
    ...glaive(.42, 2.25, .2, 2.1, .34), ['b', [.06, .4, .03], ELS, [.42 + .19, 2.0, .2], [0, 0, .2]]],
    [...elfEyes(1.12, '#9ad8ff'), ['b', [.2, .015, .01], '#9ad8ff', [0, 1.12, .165]]]],
  e_jung: c => [[['s', [.3, 1], '#15131c', [0, .55, -.05], [0, 0, 0], [.75, .72, 1.6]], ['s', [.18, 1], '#1a1822', [0, .72, .42], [0, 0, 0], [.95, .9, 1.1]], ['b', [.12, .08, .16], '#1a1822', [0, .66, .58]],
    ...sym(d => [['k', [.04, .12, 4], '#1a1822', [d * .1, .9, .4], [-.2, 0, -d * .3]], ['c', [.045, .035, .5, 6], '#15131c', [d * .13, .25, .28]], ['c', [.05, .035, .5, 6], '#15131c', [d * .14, .25, -.38], [.2, 0, 0]], ...claws(d * .13, .02, .36, 3, .5, ELS)]),
    ...Array.from({ length: 6 }, (_, i) => ['c', [.04 - i * .004, .036 - i * .004, .2, 5], '#15131c', [0, .6 + Math.sin(i * .6) * .25, -.5 - i * .14], [-.8 + i * .3, 0, 0]]),
    ['t', [.2, .025], c, [0, .62, .25], [1.4, 0, 0]], ...tatter(c, 0, .62, .28, .12, .14)],
    [...sym(d => [['s', [.028, 0], ELG, [d * .07, .76, .55]]]), ['t', [.05, .01, 3.4], '#e8eeff', [0, .84, .5], [-.3, 0, 0]]]],
  b_grove: c => [[['c', [.6, .66, .1, 10], '#1a161c', [0, .05, 0]], ...ring(7, a => ['c', [.04, .09, .7, 5], ELW, [Math.cos(a) * .42, .16, Math.sin(a) * .42], [Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25]]),
    ...Array.from({ length: 6 }, (_, i) => ['c', [.17 - i * .02, .2 - i * .02, .32, 7], ELW, [Math.sin(i * .9) * .05, .2 + i * .3, Math.cos(i * .9) * .05], [Math.sin(i) * .12, i * .6, Math.cos(i) * .12]]),
    ...ring(5, (a, i) => ['c', [.025, .06, .9, 5], ELW, [Math.cos(a) * .3, 1.95 + (i % 2) * .15, Math.sin(a) * .3], [Math.sin(a) * .9, 0, -Math.cos(a) * .9]]), ...ring(5, (a, i) => ['c', [.012, .025, .5, 4], ELW, [Math.cos(a + .4) * .62, 2.35, Math.sin(a + .4) * .62], [Math.sin(a + .4) * 1.4, 0, -Math.cos(a + .4) * 1.4]]),
    ...ring(6, a => ['k', [.018, .12, 4], ELR, [Math.cos(a) * .2, .8 + Math.sin(a * 3) * .3, Math.sin(a) * .2], [Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3]]), ...tatter(c, .2, 1.4, .18, .22, .5, .1), ['c', [.62, .62, .03, 10], c, [0, .1, 0]],
    /* the canopy: dusk-violet leaf clusters so the tree reads from the board camera */
    ...ring(6, (a, i) => ['s', [.34 + (i % 2) * .06, 0], i % 2 ? ELV : '#2a1f40', [Math.cos(a) * .62, 2.15 + (i % 3) * .1, Math.sin(a) * .62], [a, a * 2, 0], [1, .55, 1]]), ['s', [.42, 0], ELV, [0, 2.55, 0], [0, .4, 0], [1, .5, 1]]],
    [...elfMoon(0, 2.95, 0, .34), ...ring(6, a => ['s', [.05, 0], ELG, [Math.cos(a + .5) * .78, 1.85, Math.sin(a + .5) * .78]]), ...ring(6, a => ['s', [.025, 0], ELG, [Math.cos(a) * .5, .12, Math.sin(a) * .5]]), ['s', [.06, 1], ELM, [0, 1.1, .17]]]],
});
Object.assign(BODY, {
  b_tw_e: tw2('#8fa8ff', c => [[...ring(3, a => ['c', [.04, .05, 1.0, 5], ELW, [Math.cos(a) * .34, .8, Math.sin(a) * .34], [Math.sin(a) * .25, 0, -Math.cos(a) * .25]]),
    ...ring(6, a => ['c', [.012, .02, .42, 4], ELW, [Math.cos(a) * .32, 1.6, Math.sin(a) * .32], [Math.sin(a) * .8, 0, -Math.cos(a) * .8]]), ['t', [.25, .03, 3.6], ELS, [0, 1.68, 0], [0, 0, 2.3]], ['c', [.008, .008, .7, 3], ELS, [0, 1.78, 0], [0, 0, 1.57]], ...tatter(c, 0, 1.16, .33, .2, .35)],
    [['k', [.02, .1, 4], ELG, [.36, 1.78, 0], [0, 0, -1.57]], ...elfMoon(0, 2.05, -.05, .16)]]),
});
/* === END RACE: elf === */
/* === RACE: reaper === Ashen Reapers: hooded skeletal judges. Grave slate, bleached bone, verdigris bronze, pale soul-fire green, ash-black linen.
   c (the owner's colour) is worn as a sash, hood band or banner */
const RS = '#1b2026', RB = '#d8d3c5', RB2 = '#b5ae9c', RV = '#4e6b66', RV2 = '#3a524e', RG = '#5ce0b8', RA = '#101214', RA2 = '#1a1d21', RW = '#2a221c';
/* a deep hood with a black face and two soul-fire eyes. s scales, y is the brow */
const rHood = (y, z, s = 1, col = RA) => [['k', [.2 * s, .5 * s, 9], col, [0, y + .12 * s, z - .03 * s], [-.12, 0, 0]], ['s', [.16 * s, 1], col, [0, y - .02 * s, z - .02 * s], [0, 0, 0], [1, 1.08, 1.02]], ['s', [.12 * s, 1], '#040506', [0, y - .03 * s, z + .05 * s], [0, 0, 0], [.92, 1.05, .7]],
  ['t', [.155 * s, .022 * s, 3.8], col, [0, y - .02 * s, z + .04 * s], [0, 0, -1.9 + PI / 2], [1, 1.12, 1]]];
const rEyes = (y, z, s = 1, g = RG) => sym(d => [['s', [.024 * s, 0], g, [d * .045 * s, y, z + .12 * s]]]);
/* a ribcage of bone hoops across the chest */
const rRibs = (y, z, s = 1, n = 4) => [['c', [.025 * s, .025 * s, .36 * s, 5], RB, [0, y - .12 * s, z + .1 * s]], ...Array.from({ length: n }, (_, i) => ['t', [(.17 - i * .015) * s, .02 * s, 3.2], RB, [0, y - i * .075 * s, z + .02 * s], [PI / 2, 0, -.05], [1, 1, .85]])];
/* the great crescent scythe: staff from (x, y0) up h, blade hooking out to -x. glow edge returned separately */
const rScythe = (x, y0, z, h, s = 1, tilt = .06) => { const tx = x - Math.sin(tilt) * h, ty = y0 + Math.cos(tilt) * h, r = .55 * s;
  return [[['c', [.024 * s, .03 * s, h, 6], RW, [x - Math.sin(tilt) * h / 2, y0 + h / 2, z], [0, 0, tilt]], ['c', [.045 * s, .045 * s, .1 * s, 6], RV, [tx, ty - .05, z], [0, 0, tilt]], ['s', [.05 * s, 0], RB, [tx, ty + .04, z]],
    ['t', [r, .05 * s, 1.95], '#8f979c', [tx, ty - r, z], [0, 0, PI / 2], [1, 1, .28]], ['t', [r * .93, .035 * s, 1.7], '#5d6469', [tx, ty - r, z], [0, 0, PI / 2 + .1], [1, 1, .4]], ['c', [.03 * s, .03 * s, .2 * s, 5], RV, [x - Math.sin(tilt) * h * .45, y0 + h * .45, z], [0, 0, tilt]]],
   [['t', [r * 1.03, .012 * s, 1.85], RG, [tx, ty - r, z], [0, 0, PI / 2 + .05]]]] };
/* an iron lantern cage with a soul flame inside */
const rLantern = (x, y, z, s = 1) => [[['k', [.08 * s, .1 * s, 6], IRON, [x, y + .12 * s, z]], ['c', [.07 * s, .06 * s, .02 * s, 6], IRON, [x, y - .08 * s, z]], ...ring(4, a => ['c', [.008 * s, .008 * s, .18 * s, 3], IRON, [x + Math.cos(a) * .065 * s, y + .01, z + Math.sin(a) * .065 * s]]), ['t', [.03 * s, .008 * s], IRON, [x, y + .2 * s, z], [0, 0, 0]]],
  [['s', [.05 * s, 1], RG, [x, y + .01, z]], ['s', [.025 * s, 0], '#e8fff6', [x, y + .01, z]]]];
/* a set of scales: beam, chains and two pans */
const rScales = (x, y, z, s = 1) => [['c', [.008 * s, .008 * s, .3 * s, 4], RV, [x, y, z], [0, 0, PI / 2]], ['k', [.02 * s, .05 * s, 4], RV, [x, y + .03 * s, z]], ...sym(d => [['c', [.004 * s, .004 * s, .12 * s, 3], IRON, [x + d * .14 * s, y - .06 * s, z]], ['c', [.05 * s, .02 * s, .015 * s, 8], RV, [x + d * .14 * s, y - .12 * s, z]]])];
const rz = (a, b) => [[...a[0], ...b[0]], [...a[1], ...b[1]]];
Object.assign(BODY, {
  rlord: c => { const sc = rScythe(-.46, .05, .2, 2.95, 1.25), ln = rLantern(.42, .78, .26, 1.15); return rz([[
    /* robe, hem in tatters, a slate tabard */
    ['k', [.44, 1.62, 11], RA, [0, .8, 0]], ...ring(11, (a, i) => ['k', [.07, .3 + (i % 3) * .08, 3], i % 2 ? RA : RA2, [Math.cos(a) * .4, .1, Math.sin(a) * .4], [PI, 0, 0], [1, 1, .4]]),
    ['b', [.26, .9, .04], RS, [0, .82, .27], [-.17, 0, 0]], ['b', [.2, .06, .05], RV, [0, 1.16, .26], [-.17, 0, 0]], ...tatter(c, 0, 1.1, .29, .3, .55, -.17),
    /* chest: ribs under a ragged mantle, ribbed bone pauldrons */
    ['c', [.2, .3, .5, 9], RA2, [0, 1.48, 0]], ...rRibs(1.66, .06, 1.05), ['t', [.22, .03], RV, [0, 1.3, 0], [PI / 2, 0, 0]], ...rScales(.17, 1.22, .24, .9),
    ...sym(d => [['s', [.15, 1], RB2, [d * .3, 1.72, -.02], [0, 0, -d * .3], [1.05, .5, .95]], ...[0, 1, 2].map(i => ['t', [.14 - i * .02, .02, 3.1], RB2, [d * (.3 + i * .03), 1.66 - i * .07, -.02], [PI / 2, 0, -d * .4]]), ['k', [.035, .3, 4], RB, [d * .4, 1.88, -.06], [-.3, 0, -d * .7]], ['k', [.025, .2, 4], RB2, [d * .3, 1.9, -.1], [-.5, 0, -d * .4]],
      ['c', [.04, .03, .55, 6], RA2, [d * .34, 1.4, .06], [.35, 0, d * .3]], ['c', [.025, .022, .38], RB, [d * .4, 1.08, .17], [.7, 0, d * .15]], ...claws(d * .41, .96, .3, 3, .7, RB)]),
    /* hood, a band of the owner's colour */
    ...rHood(1.98, .02, 1.25), ['t', [.2, .025, 6.3], c, [0, 1.92, .0], [PI / 2 - .12, 0, 0], [1, 1.1, 1]], ['k', [.06, .34, 5], RA, [0, 1.55, -.3], [-.5, 0, 0]],
    ...chain([.4, 1.02, .2], [.42, .94, .26], 3)], [...rEyes(1.97, .02, 1.25), ['s', [.03, 0], RG, [0, 1.3, .25]]]], rz(sc, ln)) },
  r_shade: c => { const sc = rScythe(-.28, .5, .12, 1.4, .7, .25); return rz([[
    ['k', [.3, 1.1, 9], RA, [0, .95, 0], [PI, 0, 0]], ...ring(7, (a, i) => ['k', [.06, .35 + (i % 2) * .15, 3], RA2, [Math.cos(a) * .18, .38, Math.sin(a) * .18], [PI + Math.cos(a) * .3, 0, Math.sin(a) * .3], [1, 1, .4]]),
    ['c', [.16, .22, .4, 8], RA2, [0, 1.42, 0]], ...rRibs(1.5, .04, .8, 3), ...rHood(1.78, .02, 1.05), ...tatter(c, 0, 1.5, .2, .22, .4),
    ...sym(d => [['c', [.025, .02, .5], RB, [d * .22, 1.3, .12], [.9, 0, d * .5]], ...claws(d * .3, 1.12, .38, 3, .6, RB)])], [...rEyes(1.77, .02, 1.05), ['s', [.12, 1], '#2f7a68', [0, .5, 0], [0, 0, 0], [1, 1.6, 1]]]], sc) },
  r_tank: c => [[
    /* squat bronze-plated executioner, chain-wrapped, a heavy cleaver and shackles */
    ...sym(d => [['c', [.11, .13, .5, 7], RV2, [d * .2, .25, 0]], ['b', [.2, .1, .3], RS, [d * .2, .05, .05]], ['s', [.12, 1], RV, [d * .2, .52, .06], [0, 0, 0], [1, .7, 1]]]),
    ['c', [.38, .3, .7, 9], RV, [0, .92, 0]], ['c', [.4, .4, .14, 9], RV2, [0, .62, 0]], ['b', [.5, .5, .06], RS, [0, .95, .3]], ...tatter(c, 0, .66, .34, .34, .4),
    ...Array.from({ length: 3 }, (_, i) => ['t', [.36 - i * .02, .03, 6.3], IRON, [0, .78 + i * .14, 0], [PI / 2, 0, .3 - i * .25]]),
    ...sym(d => [['s', [.2, 1], RV, [d * .44, 1.3, 0], [0, 0, -d * .2], [1.1, .8, 1]], ['k', [.05, .3, 4], RB, [d * .52, 1.5, 0], [0, 0, -d * .8]], ['c', [.08, .07, .55], RV2, [d * .52, .98, .1], [.3, 0, d * .15]], ['t', [.09, .03], IRON, [d * .54, .74, .18], [PI / 2, 0, 0]]]),
    ['k', [.24, .5, 7], RA, [0, 1.48, 0]], ['s', [.14, 1], RA, [0, 1.38, .06]], ['b', [.16, .05, .02], '#040506', [0, 1.4, .19]],
    /* cleaver in the right hand, a dragging chain and open shackle in the left */
    ['c', [.03, .03, .5, 6], RW, [.56, .7, .28]], ['b', [.04, .52, .34], '#7a8086', [.56, .32, .44]], ['b', [.045, .1, .34], RV, [.56, .58, .44]],
    ...chain([-.54, .72, .2], [-.6, .05, .5], 8), ['t', [.08, .025, 4.5], IRON, [-.6, .06, .56], [PI / 2, 0, 0]]],
    [...sym(d => [['s', [.022, 0], RG, [d * .05, 1.41, .2]]]), ['b', [.3, .02, .01], RG, [0, 1.02, .34]]]],
  r_jung: c => [[
    /* skeletal soulhound: ribs, spine, a long skull, ghost-fire tail */
    ...sym(d => [[.18, .05], [-.22, -.02]].flatMap(([z, s]) => [['c', [.022, .018, .32, 5], RB, [d * .1, .17, z], [s, 0, 0]], ['s', [.03, 0], RB2, [d * .1, .33, z]], ['c', [.03, .022, .2, 5], RB, [d * .1, .42, z - .02], [-.4, 0, 0]]])),
    ['c', [.025, .025, .55, 5], RB, [0, .5, -.02], [PI / 2, 0, 0]], ...[0, 1, 2, 3].map(i => ['t', [.12 - i * .012, .015, 3.4], RB, [0, .43, .14 - i * .08], [0, 0, -1.7 + PI / 2], [1, 1.1, 1]]),
    ['s', [.1, 1], RB, [0, .6, .32], [0, 0, 0], [.85, .8, 1.2]], ['b', [.09, .06, .2], RB, [0, .55, .46]], ['b', [.08, .03, .18], RB2, [0, .5, .45], [.15, 0, 0]], ...[-.03, .03].map(x => ['k', [.012, .05, 3], RB, [x, .49, .54], [PI, 0, 0]]),
    ...sym(d => [['k', [.03, .14, 4], RB2, [d * .06, .72, .26], [-.4, 0, -d * .3]]]), ['b', [.16, .05, .05], c, [0, .5, .22]], ...tatter(c, 0, .5, .24, .12, .14)],
    [...sym(d => [['s', [.02, 0], RG, [d * .045, .62, .41]]]), ...[0, 1, 2, 3].map(i => ['s', [.05 - i * .009, 0], RG, [0, .52 + i * .07, -.3 - i * .06]]), ['s', [.06, 1], '#2f7a68', [0, .4, .1], [0, 0, 0], [1, .6, 2]]]],
  r_mid: c => { const L = rScythe(-.32, .5, .26, .85, .55, -.6), R2 = rScythe(.32, .5, .26, .85, .55, .6); R2[0] = R2[0].map(p => p[0] === 't' ? [p[0], p[1], p[2], p[3], [0, PI, p[4][2]], p[5]] : p); R2[1] = R2[1].map(p => [p[0], p[1], p[2], p[3], [0, PI, p[4][2]]]);
    return rz(rz([[['k', [.32, 1.2, 9], RA, [0, .6, 0]], ...ring(9, (a, i) => ['k', [.05, .22, 3], RA2, [Math.cos(a) * .29, .08, Math.sin(a) * .29], [PI, 0, 0], [1, 1, .4]]), ['c', [.15, .22, .4, 8], RA2, [0, 1.25, 0]], ...rRibs(1.38, .04, .85, 3),
      ...sym(d => [['s', [.1, 1], RB, [d * .2, 1.42, 0], [0, 0, 0], [1, .7, 1]], ['c', [.025, .02, .42], RB, [d * .25, 1.18, .12], [.8, 0, d * .5]]]), ...rHood(1.66, .02, 1), ['b', [.06, .5, .02], c, [.08, 1.0, .22], [-.15, 0, .15]], ['b', [.06, .4, .02], c, [-.08, 1.05, .22], [-.15, 0, -.1]]],
      [...rEyes(1.65, .02, 1)]], L), R2) },
  r_carry: c => { const ln = rLantern(.32, 2.02, .1, 1.35); return rz([[
    /* a robed judge in a tall mitre, a lantern staff and a ledger chain */
    ['k', [.36, 1.4, 10], RA, [0, .7, 0]], ['b', [.2, .8, .04], '#d8d3c5', [0, .75, .22], [-.15, 0, 0]], ['b', [.14, .7, .045], c, [0, .76, .23], [-.15, 0, 0]], ...ring(10, (a, i) => ['k', [.05, .24, 3], RA2, [Math.cos(a) * .33, .08, Math.sin(a) * .33], [PI, 0, 0], [1, 1, .4]]),
    ['c', [.16, .24, .42, 8], RA2, [0, 1.4, 0]], ['t', [.17, .025], RV, [0, 1.6, .0], [PI / 2, 0, 0]], ...rHood(1.78, .02, 1.05), ['k', [.13, .42, 6], RB, [0, 2.12, -.02], [-.05, 0, 0]], ['b', [.03, .3, .02], RV, [0, 2.05, .1], [-.05, 0, 0]],
    ...sym(d => [['s', [.1, 1], RV, [d * .22, 1.58, 0], [0, 0, 0], [1, .6, 1]], ['c', [.028, .022, .45], RB, [d * .26, 1.32, .1], [.5, 0, d * .3]]]),
    ['c', [.022, .026, 2.0, 6], RW, [.32, 1.0, .1]], ['c', [.04, .04, .06, 6], RV, [.32, 1.88, .1]], ['b', [.18, .22, .05], '#3a2e22', [-.26, 1.05, .22], [-.2, .3, 0]], ...chain([-.2, 1.2, .2], [.05, 1.32, .2], 5)],
    [...rEyes(1.77, .02, 1.05)]], ln) },
  r_sup: c => [[
    /* a hunched deacon carrying a great hourglass on his back, a bone censer swinging */
    ['k', [.36, 1.25, 10], RS, [0, .62, 0]], ...ring(10, (a, i) => ['k', [.05, .22, 3], RA2, [Math.cos(a) * .33, .08, Math.sin(a) * .33], [PI, 0, 0], [1, 1, .4]]), ...tatter(c, 0, 1.12, .25, .28, .5, -.2),
    ['c', [.16, .23, .38, 8], RA2, [0, 1.25, 0], [.2, 0, 0]], ...rHood(1.5, .1, 1), ...sym(d => [['c', [.026, .02, .44], RB, [d * .22, 1.1, .16], [.7, 0, d * .35]], ['s', [.09, 1], RB2, [d * .2, 1.36, .04], [0, 0, 0], [1, .6, 1]]]),
    ['c', [.2, .2, .04, 8], RV, [0, 1.92, -.3]], ['c', [.2, .2, .04, 8], RV, [0, 1.18, -.3]], ...ring(3, a => ['c', [.015, .015, .74, 4], RV2, [Math.cos(a) * .18, 1.55, -.3 + Math.sin(a) * .18]]),
    ...chain([.3, 1.0, .25], [.36, .7, .3], 4), ['s', [.06, 1], RB, [.37, .62, .3]]],
    [...rEyes(1.49, .1, 1), ['k', [.14, .32, 8], '#8ff0d4', [0, 1.38, -.3]], ['k', [.14, .32, 8], '#8ff0d4', [0, 1.72, -.3], [PI, 0, 0]], ['c', [.01, .01, .3, 3], '#e8fff6', [0, 1.55, -.3]], ['s', [.03, 0], RG, [.37, .58, .3]]]],
  b_bell: c => [[
    /* a stepped slate plinth, four bone-white pillars, a verdigris bell under a pointed roof, skulls on the corners */
    ['c', [.62, .68, .14, 6], RS, [0, .07, 0]], ['c', [.5, .56, .16, 6], '#262b31', [0, .21, 0]], ['c', [.53, .53, .05, 6], c, [0, .3, 0]],
    ...ring(4, a => ['b', [.1, 1.2, .1], RB2, [Math.cos(a + .785) * .36, .9, Math.sin(a + .785) * .36]]), ['c', [.5, .5, .1, 4], RS, [0, 1.55, 0], [0, .785, 0]], ['k', [.5, .7, 4], RA2, [0, 1.95, 0], [0, .785, 0]],
    ['c', [.03, .03, .2, 5], IRON, [0, 1.4, 0]], ['k', [.24, .44, 12], RV, [0, 1.12, 0]], ['c', [.25, .25, .05, 12], RV2, [0, .92, 0]], ['s', [.05, 0], IRON, [0, .86, 0]],
    ...ring(4, a => ['s', [.07, 1], RB, [Math.cos(a + .785) * .44, 1.66, Math.sin(a + .785) * .44], [0, -a, 0], [1, .9, 1.1]]), ['k', [.03, .3, 4], RB, [0, 2.4, 0]], ...tatter(c, 0, 1.48, .37, .3, .4)],
    [['s', [.1, 1], RG, [0, 1.05, 0]], ...ring(4, a => ['s', [.016, 0], RG, [Math.cos(a + .785) * .47, 1.67, Math.sin(a + .785) * .47 + .0]]), ['b', [.3, .015, .01], RG, [0, .3, .5]]]],
});
Object.assign(BODY, {
  b_tw_r: tw2(RG, c => [[['b', [.16, .55, .16], '#3a3f45', [0, 1.7, 0]], ['k', [.13, .3, 4], '#3a3f45', [0, 2.12, 0], [0, .785, 0]], ['b', [.5, .05, .06], RW, [0, 1.85, 0]],
    ...sym(d => [['t', [.22, .03, 1.6], '#8f979c', [d * .28, 1.72, 0], [0, 0, d > 0 ? -.2 : PI + .2], [1, 1, .3]], ...chain([d * .22, 1.84, 0], [d * .22, 1.6, 0], 3)]), ...tatter(c, 0, 1.16, .33, .2, .35)],
    [['s', [.045, 0], RG, [.22, 1.55, 0]], ['s', [.045, 0], RG, [-.22, 1.55, 0]], ['s', [.03, 0], RG, [0, 1.95, .09]]]]),
});
/* === END RACE: reaper === */
/* === RACE: puppet === */
/* the Threadbound: cracked ivory porcelain, crimson silk thread (glowing), black-violet theatre velvet, dull brass joints, black wood.
   c is the owner's colour, worn as a sash or ribbon. Ball joints show at every limb; each doll hangs from a control bar */
const PP = '#ede8df', PP2 = '#cfc6b8', PRD = '#d91e36', PVL = '#291528', PVL2 = '#3a1f38', PBR = '#6e5a3a', PWD = '#141115', PCK = '#5a4e46';
/* a thin cylinder from a to b: the strings, needles and limbs */
const strand = (a, b, col, w = .008, n = 4) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1e-3; return ['c', [w, w, L, n], col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [0, Math.atan2(d[2] / L, -d[0] / L), Math.acos(d[1] / L)]] };
const limb = (a, b, col, w) => strand(a, b, col, w, 7);
/* a porcelain doll head: tilted, painted crimson lips, crack lines, hollow eyes (glowing pupils go in the lit list) */
const dollHead = (x, y, z, r, tilt = .22) => [['s', [r, 2], PP, [x, y, z], [0, 0, tilt], [.92, 1.05, .95]], ['b', [r * .5, r * .07, r * .05], PRD, [x + Math.sin(-tilt) * r * .3, y - r * .45, z + r * .9], [0, 0, tilt]],
  ...sym(d => [['s', [r * .22, 1], PWD, [x + d * r * .36 - Math.sin(tilt) * r * .1, y + r * .1 + d * Math.sin(tilt) * r * .3, z + r * .82], [0, 0, 0], [1, .75, .4]]]),
  ['b', [r * .03, r * .7, r * .02], PCK, [x + r * .3, y + r * .35, z + r * .86], [0, 0, .5]], ['b', [r * .02, r * .4, r * .02], PCK, [x + r * .42, y + r * .1, z + r * .8], [0, 0, -.4]]];
const dollEyes = (x, y, z, r, tilt = .22) => sym(d => [['s', [r * .08, 0], '#ff2a3a', [x + d * r * .36 - Math.sin(tilt) * r * .1, y + r * .1 + d * Math.sin(tilt) * r * .3, z + r * .9]]]);
const joint = (p, r = .05) => ['s', [r, 1], PBR, p];
/* the cross-shaped control bar that floats over a doll, with strings to the given points */
const cbar = (y, w, pts, z = 0) => ({ solid: [['b', [w, .045, .045], PWD, [0, y, z]], ['b', [.045, .045, w * .7], PWD, [0, y, z]], ...[[-w / 2, 0], [w / 2, 0], [0, -w * .35], [0, w * .35]].map(([x, q]) => ['s', [.03, 0], PBR, [x, y, z + q]])],
  lit: pts.map((p, i) => strand([[-w / 2, y, z], [w / 2, y, z], [0, y, z - w * .35], [0, y, z + w * .35]][i % 4], p, PRD, .007)) });
Object.assign(BODY, {
  plord: c => { const L = [-.62, 2.12, .1], R = [.6, 2.2, .1], bar = cbar(2.78, 1.05, [L, R, [0, 1.6, -.2], [.05, 2.05, .12]]);
    return [[
      ['k', [.46, 1.25, 14], PVL, [0, .62, 0]], ['k', [.5, .5, 14], PVL2, [0, .25, -.02], [0, .4, 0]], ['t', [.44, .035], PRD, [0, .05, 0], [1.57, 0, 0]], ...ring(9, a => ['b', [.05, .5, .02], PVL2, [Math.cos(a) * .36, .3, Math.sin(a) * .36], [Math.sin(a) * .2, -a, 0]]),
      ['c', [.17, .22, .52, 10], PVL2, [0, 1.38, 0]], ['c', [.23, .23, .05, 10], c, [0, 1.16, 0]], ...[0, 1, 2].map(i => ['s', [.022, 0], PBR, [0, 1.25 + i * .12, .2]]),
      ...ring(12, a => ['k', [.055, .16, 4], PP, [Math.cos(a) * .2, 1.66, Math.sin(a) * .2], [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1]]), ['c', [.07, .08, .1, 8], PP2, [0, 1.72, 0]],
      ...dollHead(.03, 1.9, .02, .16), ['c', [.105, .115, .3, 10], PWD, [.07, 2.17, 0], [0, 0, .22]], ['c', [.21, .21, .02, 14], PWD, [.03, 2.03, 0], [0, 0, .22]], ['c', [.11, .118, .045, 10], PRD, [.055, 2.07, 0], [0, 0, .22]],
      ...sym(d => { const sh = [d * .27, 1.55, 0], el = [d * .48, 1.8, .06], hd = d < 0 ? L : R; return [joint(sh, .07), limb(sh, el, PP, .045), joint(el, .05), limb(el, hd, PP, .038), ['s', [.05, 1], PP2, hd], ...[0, 1, 2].map(i => strand(hd, [hd[0] + d * (.05 + i * .03), hd[1] + .1, hd[2] + .03 - i * .03], PP2, .012))] }),
      ['b', [.06, 1.1, .5], PVL, [-.18, 1.0, -.26], [.12, 0, .06]], ['b', [.06, 1.1, .5], PVL, [.18, 1.0, -.26], [.12, 0, -.06]], ...tatter(c, 0, 1.45, -.27, .46, .9, .12),
      ...bar.solid],
      [...dollEyes(.03, 1.9, .02, .16), ...bar.lit, ['s', [.045, 1], '#ff4a5a', L], ['s', [.045, 1], '#ff4a5a', R]]] },
  p_tank: c => { const bar = cbar(2.05, .8, [[-.5, 1.1, .1], [.5, 1.1, .1], [0, 1.5, 0], [0, 1.2, .3]]);
    return [[
      ...sym(d => [['c', [.12, .14, .46, 8], PWD, [d * .2, .25, 0]], joint([d * .2, .5, 0], .1), ['b', [.22, .1, .3], PWD, [d * .2, .05, .05]]]),
      ['s', [.42, 1], '#2a2630', [0, .92, 0], [0, 0, 0], [1.1, 1, .9]], ['c', [.44, .4, .12, 10], PBR, [0, .62, 0]], ...[-.15, .05, .25].map(y => ['t', [.4 - Math.abs(y) * .2, .03], PBR, [0, .92 + y, 0], [1.57, 0, 0], [1.08, 1, .86]]),
      ...[[-.2, 1.0], [.2, 1.0], [0, .78]].map(([x, y]) => ['s', [.04, 0], PBR, [x, y, .38]]), ['b', [.3, .26, .06], c, [0, .95, .38]],
      ...sym(d => [joint([d * .5, 1.18, 0], .13), limb([d * .5, 1.18, 0], [d * .62, .78, .08], '#2a2630', .1), joint([d * .62, .78, .08], .09), limb([d * .62, .78, .08], [d * .6, .45, .16], '#2a2630', .09), ['b', [.24, .24, .24], PWD, [d * .6, .36, .18], [0, .3 * d, 0]], ...[0, 1, 2].map(i => ['b', [.05, .05, .1], PBR, [d * (.53 + i * .07), .44, .3]])]),
      ['c', [.12, .14, .12, 8], PBR, [0, 1.32, 0]], ...dollHead(0, 1.52, .04, .2, -.12), ['c', [.21, .21, .08, 10], PWD, [0, 1.68, 0]], ...[-.12, 0, .12].map(x => ['k', [.03, .14, 4], PBR, [x, 1.77, 0]]),
      ...bar.solid],
      [...dollEyes(0, 1.52, .04, .2, -.12), ...bar.lit, ['s', [.07, 1], '#ff3a2a', [0, .92, .4]]]] },
  p_jung: c => [[
      ...sym(d => [limb([d * .07, 0, 0], [d * .08, .3, 0], PP, .03), joint([d * .08, .3, 0], .035), ['b', [.07, .04, .12], PWD, [d * .07, .02, .03]]]),
      ['k', [.2, .3, 10], PVL2, [0, .42, 0], [3.14, 0, 0]], ['s', [.12, 1], PP, [0, .62, 0], [0, 0, 0], [1, 1.1, .9]], ['t', [.12, .02], c, [0, .53, 0], [1.57, 0, 0]],
      ...dollHead(0, .86, .02, .11, .35), ...sym(d => [['k', [.06, .1, 6], PRD, [d * .07, .99, 0], [0, 0, -d * .6]]]),
      ['c', [.02, .02, .12, 6], PBR, [0, .64, -.16], [1.57, 0, 0]], ...sym(d => [['t', [.05, .015], PBR, [d * .05, .64, -.24], [0, 1.57, 0]]]),
      ...sym(d => [joint([d * .14, .7, 0], .035), limb([d * .14, .7, 0], [d * .22, .6, .12], PP, .025), ['t', [.035, .01], '#8a8a92', [d * .23, .6, .14], [1.57, 0, 0]], ['k', [.025, .34, 3], '#b8bcc4', [d * .24, .6, .33], [1.57, 0, 0], [1, 1, .3]], ['k', [.025, .3, 3], '#9aa0aa', [d * .2, .62, .32], [1.4, 0, d * .2], [1, 1, .3]]])],
    [...dollEyes(0, .86, .02, .11, .35), strand([0, 1.3, 0], [0, .98, 0], PRD, .006), strand([0, 1.3, 0], [.14, .7, 0], PRD, .005), strand([0, 1.3, 0], [-.14, .7, 0], PRD, .005)]],
  p_mid: c => { const bar = cbar(2.05, .6, [[-.3, 1.15, .15], [.3, 1.2, .15], [0, 1.55, -.1]]);
    return [[
      ['k', [.3, .95, 12], PVL, [0, .48, 0]], ['k', [.34, .3, 12], PVL2, [0, .16, 0]], ...ring(7, a => ['k', [.04, .22, 3], PVL2, [Math.cos(a) * .3, .06, Math.sin(a) * .3], [3.14, 0, 0]]),
      ['c', [.13, .16, .36, 8], PVL2, [0, 1.06, 0]], ['t', [.15, .025], c, [0, .9, 0], [1.57, 0, 0]], ...ring(8, a => ['k', [.04, .1, 4], PP2, [Math.cos(a) * .14, 1.26, Math.sin(a) * .14], [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1]]),
      ...dollHead(0, 1.42, .02, .13, -.25), ['k', [.2, .42, 9], PVL, [-.03, 1.7, -.02], [-.25, 0, .3]], ['c', [.24, .24, .02, 12], PVL, [0, 1.5, 0], [0, 0, -.1]], ['s', [.03, 0], PRD, [-.12, 1.88, -.1]],
      ...sym(d => [joint([d * .17, 1.2, 0], .04), limb([d * .17, 1.2, 0], [d * .3, 1.0, .12], PP, .03)]),
      ['c', [.016, .02, 1.5, 5], PWD, [.32, .8, .14]], ['c', [.06, .06, .14, 8], PBR, [.32, 1.6, .14]], ['t', [.07, .02], PRD, [.32, 1.6, .14], [1.57, 0, 0]], ['k', [.02, .3, 4], '#c8ccd4', [.32, 1.82, .14]],
      ...ring(5, (a, i) => ['k', [.008, .32, 3], '#c8ccd4', [-.32 + Math.cos(a) * .05, 1.0 + i * .03, .14 + Math.sin(a) * .05], [.3 * Math.cos(a), 0, .3 * Math.sin(a)]]), ['s', [.05, 1], PP2, [-.3, 1.0, .12]],
      ...bar.solid],
      [...dollEyes(0, 1.42, .02, .13, -.25), ...bar.lit, strand([.32, 1.6, .14], [-.3, 1.02, .14], PRD, .006), strand([.32, 1.6, .2], [.1, 1.2, .5], PRD, .005), ['s', [.03, 0], '#ff4a5a', [.32, 1.98, .14]]]] },
  p_carry: c => { const bar = cbar(2.15, .7, [[-.4, 1.55, .05], [.42, 1.5, .1], [0, 1.6, -.1], [.04, .25, .06]]);
    return [[
      limb([.03, .02, .03], [.03, .5, 0], PP, .028), ['k', [.03, .06, 6], PP, [.03, .02, .03], [3.14, 0, 0]], limb([-.04, .52, 0], [-.22, .62, -.12], PP, .028), limb([-.22, .62, -.12], [-.06, .42, -.2], PP, .024), joint([-.22, .62, -.12], .03),
      ['c', [.42, .05, .06, 18], PP2, [0, .64, 0]], ['c', [.36, .1, .07, 18], PRD, [0, .69, 0]], ['c', [.3, .1, .05, 18], c, [0, .73, 0]],
      ['c', [.07, .1, .34, 8], PP, [0, .92, 0]], ['c', [.11, .08, .08, 8], PRD, [0, 1.05, 0]], joint([0, 1.13, 0], .04),
      ...dollHead(0, 1.27, .02, .12, .3), ['t', [.08, .02], PRD, [.03, 1.38, -.02], [1.2, 0, .3]], ['s', [.06, 1], PWD, [.06, 1.38, -.08]],
      ...sym(d => [joint([d * .12, 1.06, 0], .035)]), limb([-.12, 1.06, 0], [-.3, 1.3, .03], PP, .022), limb([-.3, 1.3, .03], [-.4, 1.55, .05], PP, .02),
      limb([.12, 1.06, 0], [.3, 1.18, .08], PP, .022), limb([.3, 1.18, .08], [.42, 1.32, .1], PP, .02),
      ...[-.5, -.25, 0, .25, .5].map(a => ['k', [.008, .34, 3], '#d0d4dc', [.42 + Math.sin(a) * .14, 1.32 + Math.cos(a) * .14, .12], [0, 0, -a]]), ['c', [.02, .02, .03, 6], PBR, [.42, 1.32, .12]],
      ...bar.solid],
      [...dollEyes(0, 1.27, .02, .12, .3), ...bar.lit, ...[-.5, 0, .5].map(a => ['s', [.012, 0], '#ff4a5a', [.42 + Math.sin(a) * .3, 1.32 + Math.cos(a) * .3, .12]])]] },
  p_sup: c => [[
      ['k', [.3, .8, 10], PVL, [0, .4, -.04]], ['s', [.24, 1], PVL2, [0, .86, -.08], [.5, 0, 0], [1, .9, 1.1]], ['k', [.2, .3, 8], PVL, [0, 1.08, .02], [.4, 0, 0]],
      ['s', [.11, 2], PP, [0, 1.04, .14], [.35, 0, .2], [.9, 1.05, .9]], ['b', [.12, .03, .02], PCK, [.02, 1.0, .25], [0, 0, .3]], ...sym(d => [['s', [.025, 1], PWD, [d * .04 + .01, 1.07, .24], [0, 0, 0], [1, .7, .4]]]),
      ['b', [.2, .03, .2], c, [0, .62, .14], [.2, 0, 0]], ...tatter(c, 0, .62, .25, .22, .25, .1),
      ...sym(d => [limb([d * .2, .86, .04], [d * .34, .9, .26], PVL2, .04), ['s', [.04, 1], PP2, [d * .35, .92, .28]], ['b', [.32, .03, .03], PWD, [d * .38, 1.12, .3], [0, d * .5, 0]], ['b', [.03, .03, .2], PWD, [d * .38, 1.12, .3], [0, d * .5, 0]], strand([d * .35, .92, .28], [d * .38, 1.12, .3], PWD, .01)]),
      ...sym(d => [joint([d * .5, .3, .4], .03), ['s', [.06, 1], PP, [d * .5, .42, .4]], ['c', [.05, .07, .16, 6], c, [d * .5, .28, .4]]])],
    [...sym(d => [['s', [.012, 0], '#ff2a3a', [d * .04 + .01, 1.07, .25]], strand([d * .25, 1.12, .3], [d * .5, .48, .4], PRD, .005), strand([d * .52, 1.12, .3], [d * .52, .45, .4], PRD, .005), strand([d * .38, 1.12, .18], [d * .48, .32, .4], PRD, .005)])]],
  b_stage: c => [[
      ['b', [1.1, .2, .8], PWD, [0, .1, 0]], ['b', [1.12, .03, .82], PBR, [0, .21, 0]], ['b', [1.0, .02, .7], '#3a2a1e', [0, .22, 0]],
      ...sym(d => [['b', [.1, 1.1, .1], PWD, [d * .5, .75, .3]], ['k', [.06, .14, 4], PBR, [d * .5, 1.37, .3]], ['b', [.24, .86, .04], PRD, [d * .36, .76, .28], [0, 0, d * .04]], ['b', [.12, .8, .04], '#a01428', [d * .28, .74, .27], [0, 0, d * .12]], ['t', [.05, .015], PBR, [d * .3, .48, .3], [1.57, 0, 0]]]),
      ['b', [1.12, .16, .1], PWD, [0, 1.36, .3]], ['b', [.9, .12, .05], PRD, [0, 1.22, .3]], ...tatter(c, 0, 1.17, .33, .8, .14),
      ['b', [.96, .9, .04], PVL, [0, .68, -.36]], ...ring(5, (a, i) => ['b', [.03, .9, .045], PVL2, [-.36 + i * .18, .68, -.35]]),
      ['s', [.16, 2], PP, [0, 1.58, .3], [0, 0, 0], [1, 1.1, .4]], ...sym(d => [['s', [.035, 1], PWD, [d * .06, 1.62, .36], [0, 0, 0], [1, .7, .5]]]), ['t', [.05, .015, 3.14], PWD, [0, 1.52, .36], [0, 0, 3.14]], ['b', [.015, .14, .01], PCK, [.08, 1.66, .37], [0, 0, .5]],
      ['b', [.5, .03, .03], PWD, [0, 1.2, 0]], ['b', [.03, .03, .3], PWD, [0, 1.2, 0]], ['s', [.06, 1], PP, [.0, .62, .05]], limb([0, .58, .05], [0, .4, .05], PVL2, .04), ...sym(d => [limb([d * .03, .4, .05], [d * .06, .24, .05], PP, .015), limb([d * .05, .56, .05], [d * .14, .66, .05], PP, .015)])],
    [...sym(d => [['s', [.012, 0], '#ff2a3a', [d * .06, 1.62, .38]], strand([d * .25, 1.2, 0], [d * .14, .66, .05], PRD, .005)]), strand([0, 1.2, 0], [0, .66, .05], PRD, .005), ...[-.4, -.2, 0, .2, .4].map(x => ['s', [.025, 0], '#ffb060', [x, .24, .36]])]],
});
Object.assign(BODY, {
  b_tw_p: tw2('#ff2a3a', c => [[['c', [.36, .4, .16, 10], PWD, [0, 1.52, 0]], ['c', [.26, .26, .04, 16], PP, [0, 1.84, .2], [1.57, 0, 0]], ['t', [.26, .025], PBR, [0, 1.84, .2], [0, 0, 0]], ['c', [.2, .26, .4, 10], PWD, [0, 1.8, 0]], ['k', [.3, .34, 8], PVL, [0, 2.17, 0]], ['s', [.04, 1], PBR, [0, 2.36, 0]],
      ...[0, 1].map(i => ['b', [.012, .16 - i * .05, .01], PWD, [0, 1.84 + .06 - i * .02, .23], [0, 0, i * 2.2]]),
      strand([0, 1.6, .26], [.12, 1.12, .3], PBR, .012), ['s', [.07, 1], PBR, [.12, 1.1, .3]], ['k', [.015, .3, 4], '#c8ccd4', [.13, .9, .3], [3.14, 0, 0]],
      ...sym(d => [['s', [.09, 2], PP, [d * .3, 1.5, .1], [0, d * .5, 0], [1, 1.1, .4]], ['s', [.02, 1], PWD, [d * .3 + d * -.02, 1.53, .14]]]), ...tatter(c, 0, 1.44, .36, .26, .3)],
    [['s', [.03, 0], '#ff2a3a', [0, 1.84, .24]], ...sym(d => [['s', [.012, 0], '#ff2a3a', [d * .29, 1.53, .15]]]), ['s', [.018, 0], '#ff4a5a', [.13, .74, .3]]]]),
});
/* === END RACE: puppet === */
/* === RACE: ghost === */
/* Night Phantoms: an old shaman and the Thai folk spirits he binds. soot-black cloth, lac red, raw cotton thread, waxy bone, candle amber, will-o'-wisp green */
const g_K = '#181619', g_R = '#6E1920', g_C = '#C8B99E', g_B = '#D6C7A9', g_I = '#232A2E', g_A = '#F2A93B', g_G = '#7CE89B', g_S = '#2C3B35', g_T = '#2C5E43', g_SK = '#5e3f2e', g_SK2 = '#4e3326', g_H = '#4a4542', g_GR = '#8d877f', g_P = '#c8c2b4', g_W = '#e6e0d0';
/* a limb: a tapered cylinder from point a (radius r1) to point b (radius r2) */
const g_limb = (a, b, r1, r2, col, n = 7) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); return ['c', [r2, r1, L, n], col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [Math.atan2(d[2], d[1]), 0, Math.atan2(-d[0], Math.hypot(d[1], d[2]))]] };
const g_at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/* a band of raw cotton thread around a limb at t along it */
const g_band = (a, b, t, r, col = g_C) => { const p = g_at(a, b, t), q = g_at(a, b, t + .04); return g_limb(p, q, r, r, col, 10) };
/* rising smoke: dim unlit puffs that drift and thin out. glow parts */
const g_smoke = (x, y, z, n, h, col = '#55625c') => Array.from({ length: n }, (_, i) => { const t = i / n; return ['s', [.016 - t * .008, 0], col, [x + Math.sin(t * 7) * .05 * (1 + t), y + t * h, z + Math.cos(t * 5) * .03], [0, 0, 0], [1, 1.5, 1]] });
/* a cloth talisman: raw cotton with original geometric marks in lac red (no real script) */
const g_tali = (x, y, z, ry = 0, rz = 0, s = 1) => [['b', [.07 * s, .17 * s, .01], g_C, [x, y, z], [0, ry, rz]], ['b', [.04 * s, .008, .012], g_R, [x, y + .05 * s, z], [0, ry, rz]], ['b', [.008, .07 * s, .012], g_R, [x, y - .01 * s, z], [0, ry, rz]], ['b', [.03 * s, .03 * s, .012], g_R, [x, y - .05 * s, z], [0, ry, rz + .785], [.5, .5, 1]]];
/* skull: waxy bone, thread round the temples, a candle on top. eyes and nose glow green */
const g_skull = (x, y, z, s = 1) => [[['s', [.085 * s, 1], '#c4b28a', [x, y, z], [0, 0, 0], [.92, .95, 1.1]], ['b', [.1 * s, .05 * s, .07 * s], '#b8a57c', [x, y - .07 * s, z + .04 * s]], ...sym(d => [['s', [.03 * s, 0], '#c4b28a', [x + d * .055 * s, y - .03 * s, z + .055 * s]], ['s', [.026 * s, 0], '#14120f', [x + d * .032 * s, y - .005 * s, z + .072 * s]]]), ...[-.03, -.01, .01, .03].map(o => ['b', [.012 * s, .018 * s, .01], g_W, [x + o * s, y - .055 * s, z + .095 * s]]),
  ['t', [.088 * s, .008 * s], g_C, [x, y + .015 * s, z], [1.57, 0, 0]], ['c', [.024 * s, .026 * s, .1 * s, 8], '#d8c890', [x, y + .12 * s, z - .01]], ...sym(d => [['k', [.008 * s, .05 * s, 4], '#d8c890', [x + d * .028 * s, y + .07 * s, z + .01], [3.14, 0, 0]]]), ['b', [.03 * s, .006, .01], g_I, [x, y + .045 * s, z + .09 * s]], ['b', [.006, .03 * s, .01], g_I, [x, y + .045 * s, z + .09 * s]]],
  [...sym(d => [['s', [.012 * s, 0], g_G, [x + d * .032 * s, y - .005 * s, z + .09 * s]]]), ['k', [.012 * s, .025 * s, 3], g_G, [x, y - .04 * s, z + .095 * s], [3.14, 0, 0]], ['k', [.018 * s, .07 * s, 6], g_A, [x, y + .21 * s, z - .01]], ['s', [.012 * s, 0], '#fff0b8', [x, y + .19 * s, z - .01]]]];
Object.assign(BODY, {
  /* Ajarn Khamnin, the Skull-Binder: an old shaman, knees bent in a chant. skull and candle raised in his left hand, incense and a talisman in his right, a sealed clay pot on his right hip */
  glord: c => {
    const LS = [.21, 1.43, -.01], LE = [.3, 1.17, .1], LH = [.19, 1.2, .3], RS = [-.21, 1.43, -.01], RE = [-.32, 1.2, .14], RH = [-.29, 1.24, .42];
    const [sk, sg] = g_skull(.18, 1.33, .33);
    return [[
      /* bare feet, bronze anklets, lean shins */
      ...sym(d => [['b', [.085, .045, .2], g_SK, [d * .13, .025, .05]], ['t', [.045, .012], BRZ, [d * .125, .1, .01], [1.57, 0, 0]], g_limb([d * .125, .06, 0], [d * .14, .48, .09], .04, .05, g_SK)]),
      /* jong kraben: soot-black hand-woven cloth, thick pleats over the knee, tail tucked behind */
      ...sym(d => [g_limb([d * .14, .42, .1], [d * .11, .93, -.02], .12, .15, g_K), ['s', [.12, 1], g_K, [d * .14, .47, .08], [0, 0, 0], [1, .8, 1.1]]]),
      ['c', [.2, .23, .3, 10], g_K, [0, .92, -.01]], ['b', [.07, .42, .05], '#100e10', [0, .76, .17], [-.15, 0, 0]], ['k', [.07, .3, 5], g_K, [0, .8, -.2], [-.5, 0, 0]], ...[-.08, .08].map(x => ['b', [.012, .3, .01], '#0c0a0c', [x, .8, .2], [-.15, 0, 0]]),
      /* lac-red waist cloth, frayed and burnt at the ends, with a team-colour tassel */
      ['t', [.212, .028], '#5a141a', [0, 1.03, -.01], [1.57, 0, 0], [1, 1.05, 1]], ...tatter(g_R, .1, 1.02, .2, .13, .34, -.1), ...tatter(c, -.09, 1.0, .2, .07, .26, -.1), ['t', [.22, .012], c, [0, 1.07, -.01], [1.57, 0, 0], [1, 1.05, 1]],
      /* lean old torso, ribs showing, original maze-and-spirit-eye tattoos in soot ink */
      ['c', [.19, .17, .44, 12], g_SK, [0, 1.23, 0], [.08, 0, 0]], ...[1.17, 1.22, 1.27].map(y => ['t', [.172, .007, 2.2], g_SK2, [0, y, .01], [1.57 + .08, 0, .5]]),
      ['b', [.09, .01, .01], g_I, [0, 1.4, .213]], ['b', [.01, .08, .01], g_I, [-.04, 1.355, .21]], ['b', [.01, .08, .01], g_I, [.04, 1.355, .21]], ['b', [.05, .01, .01], g_I, [0, 1.315, .207]], ['b', [.03, .03, .01], g_I, [0, 1.355, .21], [0, 0, .785]], ['s', [.009, 0], g_R, [0, 1.355, .217]], ['b', [.01, .06, .01], g_I, [0, 1.27, .203]], ['b', [.03, .01, .01], g_I, [0, 1.235, .2]],
      /* dark robe worn open: back, sides and lapels, short wide sleeves */
      ['c', [.2, .25, .6, 12], g_K, [0, 1.19, -.015], [.08, 0, 0], [1, 1, .9]], ['k', [.15, .5, 3], g_SK, [0, 1.25, .17], [3.14 + .08, 0, 0], [1, 1, .22]], ...tatter(g_K, 0, .92, -.2, .38, .26, .1), ...sym(d => [['b', [.012, .52, .03], '#3a1216', [d * .075, 1.25, .205], [.08, 0, -d * .29]], ['s', [.085, 1], g_K, [d * .2, 1.44, -.01], [0, 0, 0], [1, .8, 1]]]), ['s', [.2, 1], g_K, [0, 1.47, -.03], [0, 0, 0], [1.12, .32, .85]],
      /* lac-red sash over the left shoulder, raw thread across the other way */
      ['b', [.085, .7, .035], g_R, [.01, 1.22, .19], [.1, 0, .55]], ['b', [.007, .5, .008], g_C, [-.06, 1.17, .21], [.1, 0, -.55]], ...g_tali(.04, .93, .23, 0, .1), ...g_tali(-.03, .92, .225, 0, -.12, .9),
      /* arms: thin and sinewy, thread bands at the upper arm and wrist */
      g_limb(LS, LE, .075, .065, g_K), g_limb(LE, LH, .038, .032, g_SK), g_band(LS, LE, .55, .045), g_band(LE, LH, .82, .036), ['s', [.045, 1], g_SK, [LH[0], LH[1] - .01, LH[2]], [0, 0, 0], [1.1, .7, 1.2]], ...[-.03, 0, .03].map(o => ['c', [.008, .008, .07, 4], g_SK, [LH[0] + o + .02, LH[1] + .02, LH[2] + .06], [.6, 0, 0]]),
      g_limb(RS, RE, .075, .065, g_K), g_limb(RE, RH, .038, .032, g_SK), g_band(RS, RE, .55, .045), g_band(RE, RH, .82, .036), ['s', [.04, 1], g_SK, RH, [0, 0, 0], [1, 1.1, 1]],
      /* incense sticks pinched in the right hand, a talisman hanging from them */
      ...[-.018, 0, .018].map((o, i) => ['c', [.006, .006, .34, 4], '#3a1a14', [RH[0] + o, RH[1] + .13, RH[2] + .07], [.5 - i * .08, 0, o * 4]]), ...g_tali(RH[0], RH[1] - .14, RH[2] + .02, .2, 0, 1.1),
      /* the clay spirit-pot on the right hip: red cloth seal tied with thread */
      ['s', [.1, 1], '#7a4e34', [-.26, .86, .08], [0, 0, 0], [1, .9, 1]], ['c', [.055, .07, .06, 9], '#6a4230', [-.26, .96, .08]], ['h', [.075, 1.3], g_R, [-.26, .985, .08]], ['t', [.066, .01], g_C, [-.26, .975, .08], [1.57, 0, 0]], ...tatter(g_R, -.26, .97, .155, .08, .1), ['c', [.008, .008, .16, 4], '#8a7a5a', [-.23, 1.01, .05], [0, 0, .4]],
      /* neck, wooden beads and blackened bronze amulets */
      ['c', [.05, .06, .13, 8], g_SK, [0, 1.52, .01]], ...ring(14, a => ['s', [.018, 0], '#2a1c14', [Math.cos(a) * .12, 1.47 - Math.max(0, Math.sin(a)) * .07, Math.sin(a) * .12 + .01]]), ...[-.03, .03].map(x => ['c', [.012, .012, .06, 6], '#4a3a26', [x, 1.37, .18], [0, 0, 1.57]]),
      /* gaunt old face: high cheekbones, deep sockets, thin grey beard */
      ['s', [.11, 1], g_SK, [0, 1.63, .02], [0, 0, 0], [.88, 1.08, 1]], ['b', [.15, .025, .05], g_SK2, [0, 1.665, .095]], ...sym(d => [['s', [.025, 0], g_I, [d * .038, 1.64, .1]], ['s', [.026, 0], g_SK, [d * .06, 1.6, .085]], ['b', [.04, .01, .012], g_GR, [d * .04, 1.68, .115], [0, 0, d * -.2]], ['b', [.035, .008, .01], g_GR, [d * .02, 1.585, .118], [0, 0, d * .25]]]),
      ['k', [.018, .05, 5], g_SK, [0, 1.615, .12], [1.4, 0, 0]], ['k', [.026, .1, 6], g_GR, [0, 1.51, .085], [2.9, 0, 0]],
      /* black hair streaked grey in a low bun, a takian-wood pin through it */
      ['h', [.116, 1.7], g_H, [0, 1.645, .005], [-.95, 0, 0]], ['s', [.055, 1], g_H, [0, 1.6, -.12], [0, 0, 0], [1.1, .9, .9]], ['c', [.007, .007, .18, 4], WOOD, [0, 1.61, -.13], [0, 0, 1.57]], ['t', [.04, .008], g_C, [0, 1.6, -.085], [0, 0, 0]],
      ...sk],
    [...sg, ...sym(d => [['s', [.008, 0], '#ffcf80', [d * .038, 1.64, .118]]]), ...[-.018, 0, .018].map((o, i) => ['s', [.012, 0], g_A, [RH[0] + o * 1.6, RH[1] + .29 - i * .01, RH[2] + .16 - i * .02]]),
      ...g_smoke(RH[0] + .01, RH[1] + .33, RH[2] + .14, 7, .42), ...g_smoke(.18, 1.36, .43, 5, .3, '#3f8a5e'), ...g_smoke(-.26, 1.01, .08, 3, .14, '#46524c'), ...g_tali(-.29, 1.08, .46, .2, 0, .3).slice(1, 2).map(p => [p[0], p[1], '#ff6a40', p[3], p[4], p[5]]),
      ...[[.42, 1.0, -.1], [-.4, 1.45, -.15], [.3, 1.7, -.2]].map(p => ['s', [.022, 0], g_G, p])]];
  },
  /* Towering Pret: a very tall starved spirit, ribs like a cage, a pin-hole mouth, great palm-leaf hands */
  g_tank: c => {
    const S = [.3, 2.45, 0], E = [.5, 1.75, .12], H = [.48, 1.05, .3];
    return [[...sym(d => [g_limb([d * .14, .02, .02], [d * .17, .9, .06], .04, .055, '#5a524a'), g_limb([d * .17, .9, .06], [d * .15, 1.62, -.02], .055, .075, '#5a524a'), ['s', [.06, 0], '#5a524a', [d * .17, .9, .07]], ['b', [.09, .04, .22], '#4a443e', [d * .14, .02, .08]]]),
      ['c', [.14, .1, .5, 8], '#4e4740', [0, 1.75, 0]], ['c', [.26, .16, .7, 10], '#5a524a', [0, 2.15, .02], [.1, 0, 0]], ...[1.98, 2.08, 2.18, 2.28].map((y, i) => ['t', [.2 - Math.abs(i - 1.5) * .02, .018, 3.3], '#7a7064', [0, y, .04], [1.57 + .1, 0, 1.57 - 1.65]]), ['s', [.12, 1], '#3a342e', [0, 1.85, .1], [0, 0, 0], [1, 1.4, .5]],
      ...sym(d => [g_limb([d * .3, 2.45, 0], E.map((v, i) => i ? v : v * d), .06, .045, '#5a524a'), g_limb(E.map((v, i) => i ? v : v * d), H.map((v, i) => i ? v : v * d), .045, .04, '#5a524a'), ['s', [.07, 1], '#5a524a', [d * .3, 2.47, 0]],
        ['s', [.2, 1], '#6a6052', [d * H[0], H[1] - .2, H[2] + .02], [0, 0, d * .1], [.75, 1.4, .18]], ...[-.12, -.04, .04, .12].map((o, i) => ['k', [.025, .32, 4], '#6a6052', [d * (H[0] + o), H[1] - .52 - Math.abs(o) * .4, H[2] + .03], [3.14, 0, -o]])]),
      g_limb([0, 2.48, 0], [0, 2.82, .14], .07, .045, '#4e4740'), ['s', [.11, 1], '#625a50', [0, 2.92, .17], [0, 0, 0], [.9, 1.15, 1]], ...sym(d => [['s', [.035, 0], g_I, [d * .04, 2.94, .26]]]), ['s', [.012, 0], '#0a0808', [0, 2.85, .27]],
      ...ring(7, (a, i) => ['b', [.014, .45 + (i % 3) * .12, .012], g_H, [Math.cos(a / 2 + 1.57) * .1, 2.74 - (i % 3) * .06, -Math.abs(Math.sin(a / 2 + 1.57)) * .08 + .1], [-.15, 0, Math.cos(a / 2 + 1.57) * .2]]), ['b', [.05, .01, .01], '#1a1414', [0, 2.86, .275]],
      ['c', [.17, .2, .16, 9], g_S, [0, 1.6, 0]], ...tatter(g_S, 0, 1.6, .17, .3, .5), ...tatter(c, .08, 1.62, -.17, .14, .4), ['t', [.18, .016], c, [0, 1.66, 0], [1.57, 0, 0]], ...tatter(g_C, -.2, 2.46, .08, .1, .45, 0, .3)],
      [...sym(d => [['s', [.018, 0], g_G, [d * .04, 2.94, .275]]]), ...ring(3, a => ['s', [.025, 0], '#4a9a6a', [Math.cos(a) * .5, 2.4 + Math.sin(a) * .3, Math.sin(a) * .3]])]];
  },
  /* Krasue: a floating woman's head, long black hair, a lantern-glow heart and organs trailing below, lit by green witch-light */
  g_jung: c => [[['s', [.15, 1], '#c9b49a', [0, 1.0, 0], [0, 0, 0], [.85, 1.05, .95]], ['h', [.16, 1.75], g_K, [0, 1.02, -.01], [-.7, 0, 0]], ...ring(9, (a, i) => { const b = a / 2 + 1.75; return ['b', [.035, .42 + (i % 3) * .12, .012], g_K, [Math.cos(b) * .14, .84 - (i % 3) * .05, -Math.abs(Math.sin(b)) * .1 - .03], [.15, 0, Math.cos(b) * .25]] }),
    ...sym(d => [['s', [.022, 0], g_I, [d * .045, 1.02, .12]], ['b', [.04, .008, .01], '#2a2020', [d * .045, 1.055, .13], [0, 0, d * -.25]]]), ['b', [.045, .014, .01], '#8a1a1e', [0, .93, .135]], ...sym(d => [['s', [.015, 0], '#c8a040', [d * .12, .97, .04]]]),
    ['c', [.035, .05, .1, 8], '#c9b49a', [0, .84, -.01]], ['s', [.055, 1], '#5a1418', [0, .72, .0]], ...Array.from({ length: 7 }, (_, i) => ['s', [.03 - i * .002, 0], i % 2 ? '#4a1216' : '#62202a', [Math.sin(i * 1.3) * .05, .64 - i * .07, Math.cos(i * 1.1) * .03]]), ...Array.from({ length: 5 }, (_, i) => ['s', [.022, 0], '#3a1014', [.05 + Math.sin(i) * .03, .66 - i * .08, -.03]]),
    ['t', [.1, .01], c, [0, .84, 0], [1.57, 0, 0]], ...tatter(c, 0, .82, .06, .08, .12)],
    [...sym(d => [['s', [.012, 0], g_G, [d * .045, 1.02, .135]]]), ['s', [.035, 0], g_G, [0, .72, .05]], ...ring(6, (a, i) => ['s', [.018, 0], i % 2 ? g_G : '#b8ffd0', [Math.cos(a) * .2, .78 + Math.sin(a * 2) * .12, Math.sin(a) * .2]]), ...g_smoke(0, .3, 0, 4, .2, '#3f8a5e')]],
  /* Phi Pop: a hunched ghoul in a rotted sarong, long blood-stained claws */
  g_mid: c => [[...sym(d => [g_limb([d * .14, .03, .05], [d * .17, .42, .12], .04, .05, '#4e5448'), g_limb([d * .17, .42, .12], [d * .13, .78, -.05], .06, .08, '#4e5448'), ['b', [.08, .04, .18], '#3e443a', [d * .14, .02, .1]], ...claws(d * .14, .03, .2, 3, .5, BN2)]),
    ['c', [.18, .2, .28, 9], g_S, [0, .76, -.04]], ...tatter(g_S, 0, .7, .17, .3, .28, -.1), ['t', [.19, .015], c, [0, .86, -.04], [1.57, 0, 0]], ...tatter(c, .14, .84, .12, .08, .2),
    g_limb([0, .82, -.06], [0, 1.28, .12], .15, .17, '#4e5448'), ['s', [.17, 1], '#4e5448', [0, 1.25, .1], [.5, 0, 0], [1.1, .8, 1]], ...[0, 1, 2, 3].map(i => ['b', [.012, .012, .06], '#6a7060', [0, 1.36 - i * .1, -.06 - i * .02], [.5, 0, 0]]),
    ['s', [.1, 1], '#5a6052', [0, 1.36, .3], [0, 0, 0], [.9, .9, 1.05]], ['b', [.1, .03, .05], '#6a1414', [0, 1.29, .38]], ...[-.03, 0, .03].map(x => ['k', [.008, .03, 3], g_W, [x, 1.3, .395], [3.14, 0, 0]]), ...ring(7, (a, i) => ['b', [.012, .3 + (i % 2) * .1, .01], g_H, [Math.cos(a) * .07, 1.3, Math.sin(a) * .06 + .26], [-.3, 0, Math.cos(a) * .3]]),
    ...sym(d => [g_limb([d * .18, 1.32, .14], [d * .32, 1.06, .32], .05, .04, '#4e5448'), g_limb([d * .32, 1.06, .32], [d * .26, .86, .52], .04, .03, '#4e5448'), ...claws(d * .26, .82, .58, 4, .9, '#5a1012'), ['s', [.03, 0], '#5a1012', [d * .26, .87, .52]]])],
    [...sym(d => [['s', [.016, 0], '#d6ff9a', [d * .035, 1.39, .385]]]), ['s', [.014, 0], '#b81818', [.02, 1.27, .4]]]],
  /* Long-Arm Phrai: a pale woman in a torn white dress, hair over her face, arms so long they trail the ground */
  g_carry: c => [[['k', [.3, 1.1, 10], g_W, [0, .58, 0]], ...ring(9, a => ['k', [.055, .24, 3], g_P, [Math.cos(a) * .28, .07, Math.sin(a) * .28], [3.14, 0, 0]]), ['c', [.1, .17, .4, 10], g_W, [0, 1.2, 0]], ['t', [.17, .014], c, [0, 1.02, 0], [1.57, 0, 0]], ...tatter(c, .08, 1.0, .16, .08, .22),
    ['c', [.04, .05, .1, 8], g_P, [0, 1.44, 0]], ['s', [.11, 1], g_P, [0, 1.55, .02], [0, 0, 0], [.85, 1.08, .95]], ['h', [.122, 1.9], g_K, [0, 1.57, .01], [-.15, 0, 0]], ...ring(12, (a, i) => ['b', [.03, .75 + (i % 3) * .12, .014], g_K, [Math.cos(a) * .105, 1.2 - (i % 3) * .06, Math.sin(a) * .1 + .01], [Math.sin(a) * -.06, 0, -Math.cos(a) * .06]]),
    ...sym(d => [g_limb([d * .14, 1.36, 0], [d * .36, .78, .2], .045, .035, g_P), g_limb([d * .36, .78, .2], [d * .42, .1, .42], .035, .028, g_P), ['s', [.04, 0], g_P, [d * .36, .78, .2]], ['s', [.035, 1], g_P, [d * .42, .07, .44], [0, 0, 0], [1, .6, 1.5]], ...[-1, -.33, .33, 1].map(o => ['c', [.008, .005, .16, 4], g_P, [d * .42 + o * .025, .04, .52], [1.45, 0, o * .2]]), ...tatter(g_W, d * .22, 1.3, .1, .1, .3, .2, d * .4)])],
    [...sym(d => [['s', [.012, 0], g_G, [d * .035, 1.56, .12]]]), ...ring(4, a => ['s', [.02, 0], '#9fd8b4', [Math.cos(a) * .35, .4 + Math.sin(a * 2) * .2, Math.sin(a) * .3]])]],
  /* Nang Tani: a gentle banana-grove spirit in a green sabai, her lower body fading into mist beside her banana plant */
  g_sup: c => [[['c', [.15, .24, .62, 10], g_T, [0, .7, 0]], ...ring(9, (a, i) => ['k', [.06, .3 + (i % 3) * .1, 3], i % 2 ? g_T : '#38704f', [Math.cos(a) * .2, .3 - (i % 3) * .05, Math.sin(a) * .2], [3.14, 0, 0]]), ['b', [.06, .55, .02], '#c8a040', [0, .72, .21], [-.12, 0, 0]], ['c', [.1, .15, .42, 10], '#b89a7a', [0, 1.18, 0]], ['b', [.09, .5, .035], g_T, [.02, 1.2, .1], [.1, 0, .5]], ...tatter(g_T, -.12, 1.32, -.1, .12, .5, 0, .3), ['t', [.15, .014], c, [0, 1.0, 0], [1.57, 0, 0], [1, .95, 1]], ...tatter(c, -.1, .99, .12, .07, .2),
    ['c', [.04, .05, .1, 8], '#b89a7a', [0, 1.43, 0]], ['s', [.1, 1], '#b89a7a', [0, 1.55, .02], [0, 0, 0], [.86, 1.06, .95]], ['h', [.108, 1.7], g_K, [0, 1.565, 0], [-.5, 0, 0]], ['s', [.06, 1], g_K, [0, 1.68, -.04]], ['t', [.04, .01], g_A, [0, 1.68, -.04], [1.57, 0, 0]], ...sym(d => [['s', [.012, 0], g_I, [d * .035, 1.56, .1]]]),
    ...sym(d => [g_limb([d * .13, 1.36, 0], [d * .2, 1.1, .1], .035, .03, '#b89a7a'), g_limb([d * .2, 1.1, .1], [d * .1, 1.08, .22], .03, .026, '#b89a7a')]), ['k', [.1, .35, 3], '#3c7a4e', [0, 1.1, .3], [-1.2, 0, 0], [1, 1, .15]],
    ['c', [.07, .1, 1.3, 9], '#6a7a48', [-.42, .65, -.12]], ...ring(5, (a, i) => ['s', [.3, 1], i % 2 ? '#3c7a4e' : g_T, [-.42 + Math.cos(a) * .22, 1.35 + (i % 2) * .15, -.12 + Math.sin(a) * .22], [0, -a, .9 + (i % 2) * .3], [1.4, .06, .4]]), ['k', [.07, .2, 7], '#6a2a3a', [-.32, 1.0, .0], [3.14, 0, 0]]],
    [...ring(6, (a, i) => ['s', [.025, 0], i % 2 ? '#9fe8b4' : g_G, [Math.cos(a) * .26, .2 + i * .1, Math.sin(a) * .26]]), ...g_smoke(0, .05, .05, 4, .25, '#3f7a56')]],
  /* Phrai Spirit: a small green wisp with a faint face */
  g_phrai: c => [[['t', [.07, .012], c, [0, .5, 0], [1.57, 0, 0]], ...sym(d => [['s', [.022, 0], '#0a0a0a', [d * .04, .66, .1]]]), ['b', [.035, .01, .01], '#0a0a0a', [0, .6, .11]]],
    [['s', [.11, 1], '#4fb878', [0, .62, 0], [0, 0, 0], [1, 1.1, .9]], ['k', [.085, .3, 7], '#3f9a66', [0, .78, -.05], [-.45, 0, 0]], ['k', [.04, .14, 6], '#4fb878', [.04, .9, -.13], [-.7, 0, -.3]], ['s', [.03, 0], '#c8ffe0', [0, .6, .07]], ...ring(3, a => ['s', [.02, 0], g_G, [Math.cos(a) * .2, .45 + Math.sin(a) * .1, Math.sin(a) * .2]])]],
  /* Haunted Spirit Shrine: a raised offering platform on posts with garlands, candles, incense, a skull and ribbons tied to the posts. not a real shrine or temple */
  b_shrine: c => [[['c', [.6, .64, .1, 10], '#2a2622', [0, .05, 0]], ...[[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]].flatMap(([x, z], i) => [['c', [.04, .05, .7, 6], '#3a2a1e', [x, .45, z]], ['b', [.1, .2, .02], [g_R, g_T, g_A, g_C][i], [x, .5, z + Math.sign(z) * .05]], ['b', [.06, .14, .02], c, [x + Math.sign(x) * .05, .3, z]]]),
    ['b', [.78, .05, .78], '#4a3424', [0, .82, 0]], ['b', [.82, .02, .82], '#4a1216', [0, .85, 0]], ...[[-.25, -.22], [.25, -.22], [-.25, .22], [.25, .22]].map(([x, z]) => ['c', [.025, .025, .45, 5], '#3a2a1e', [x, 1.07, z]]), ['k', [.62, .32, 4], g_K, [0, 1.44, 0], [0, .785, 0]], ['k', [.5, .2, 4], g_R, [0, 1.36, 0], [0, .785, 0], [1, .2, 1]],
    ...[-.12, 0, .12].map((x, i) => ['c', [.02, .022, .1 + i * .03, 6], '#d8c890', [x + .14, .92 + i * .015, .18]]), ['c', [.07, .06, .08, 9], '#6a4230', [-.14, .9, .16]], ...[-.02, 0, .02].map(o => ['c', [.004, .004, .2, 3], '#3a1a14', [-.14 + o, 1.02, .16], [0, 0, o * 5]]),
    ['s', [.07, 1], g_B, [0, .93, -.12], [0, 0, 0], [.92, .95, 1.1]], ['b', [.08, .04, .06], g_B, [0, .87, -.08]], ['s', [.08, 1], '#7a4e34', [.24, .92, -.18]], ['h', [.055, 1.3], g_R, [.24, .99, -.18]],
    ...ring(16, (a, i) => ['s', [.03, 0], i % 3 ? '#e8e0c8' : '#d89a3a', [Math.cos(a) * .36, .78 - Math.abs(Math.sin(a * 2)) * .06, Math.sin(a) * .36]]), ...ring(10, (a, i) => ['k', [.04, .12, 4], i % 2 ? '#6a7a48' : '#3c7a4e', [Math.cos(a) * .52, .14, Math.sin(a) * .52], [Math.sin(a) * .3, 0, -Math.cos(a) * .3]])],
    [...[-.12, 0, .12].map((x, i) => ['k', [.015, .04, 5], g_A, [x + .14, .99 + i * .03, .18]]), ...[-.02, 0, .02].map(o => ['s', [.008, 0], g_A, [-.14 + o * 2, 1.12, .16]]), ...sym(d => [['s', [.016, 0], g_G, [d * .025, .935, -.06]]]), ...g_smoke(-.14, 1.15, .16, 5, .35), ['s', [.05, 0], g_G, [0, 1.15, 0]]]],
  /* Weeping Takian Pillar: the shared tower crowned with a gnarled takian trunk bound in coloured cloth, oil weeping down it */
  b_tw_g: tw2(g_G, c => [[['c', [.12, .16, .7, 7], '#4a3828', [0, 1.75, 0], [.05, 0, .06]], ...ring(4, a => g_limb([0, 1.9, 0], [Math.cos(a) * .3, 2.15, Math.sin(a) * .3], .05, .025, '#4a3828', 5)), ...[[g_R, 1.62, .165], [g_T, 1.72, .158], [g_A, 1.82, .15]].map(([col, y, r]) => ['c', [r, r, .05, 9], col, [0, y, 0], [.05, 0, .06]]),
    ...[[-.1, .1], [.12, .08], [0, -.13]].map(([x, z], i) => ['b', [.05, .26, .015], [g_R, g_T, g_A][i], [x, 1.5, z], [0, Math.atan2(x, z), 0]]), ...tatter(c, 0, 1.16, .33, .2, .35), ['t', [.13, .015], g_C, [0, 1.9, 0], [1.57, 0, 0]]],
    [['s', [.03, 0], g_G, [.1, 1.95, .1]], ['s', [.025, 0], g_A, [-.08, 1.68, .12]], ...[0, 1, 2].map(i => ['b', [.012, .1, .012], '#3f8a5e', [.05 - i * .04, 1.55 - i * .05, .14]])]]),
});
/* === END RACE: ghost === */
const raw = (b, A) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return new A(u.buffer) }, geoC = {};
const load = k => geoC[k] ??= (() => { const d = MESH[k], g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(raw(d.p, Int16Array), x => x / d.s), 3)); g.setAttribute('normal', new T.BufferAttribute(raw(d.n, Int8Array), 3, true)); g.setAttribute('color', new T.BufferAttribute(Float32Array.from(raw(d.c, Uint8Array), x => (x / 255) ** 2 * 2.2), 3)); g.setAttribute('aM', new T.BufferAttribute(raw(d.m, Uint8Array), 3, true)); g.setIndex(new T.BufferAttribute(raw(d.i, d.w === 2 ? Uint16Array : Uint32Array), 1)); if (HATLESS[k]) unhat(g); return g })();
/* only the mage Lord keeps the pointed hat. For the others drop every loose piece of mesh that floats above the brow on the head's axis: the hat cone, brim and band.
   pieces are found by joining triangles that share a corner (corners are matched by position, since the sculpt splits them along colour seams) */
const HATLESS = { m_sup: 1, m_mid: 1, m_carry: 1 };
function unhat(g) {
  const P = g.attributes.position.array, I = g.index.array, n = P.length / 3, up = new Int32Array(n).map((_, i) => i), at = new Map(), f = x => { while (up[x] !== x) x = up[x] = up[up[x]]; return x };
  for (let v = 0; v < n; v++) { const s = Math.round(P[v * 3] * 2e3) + ',' + Math.round(P[v * 3 + 1] * 2e3) + ',' + Math.round(P[v * 3 + 2] * 2e3), w = at.get(s); if (w === undefined) at.set(s, v); else up[f(v)] = f(w) }
  for (let t = 0; t < I.length; t += 3) { const a = f(I[t]); up[f(I[t + 1])] = a; up[f(I[t + 2])] = a }
  const B = new Map(); for (let v = 0; v < n; v++) { const r = f(v), x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; let b = B.get(r); if (!b) B.set(r, b = [9, -9, 9, -9, 9, -9, 0]); b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); b[4] = Math.min(b[4], z); b[5] = Math.max(b[5], z); b[6]++ }
  const hat = r => { const b = B.get(r); return b[6] > 60 && b[2] > 1.6 && Math.abs(b[0] + b[1]) < .06 && Math.abs(b[4] + b[5]) < .06 && b[1] - b[0] > .2 };
  const keep = []; for (let t = 0; t < I.length; t += 3) if (!hat(f(I[t]))) keep.push(I[t], I[t + 1], I[t + 2]);
  g.setIndex(new T.BufferAttribute(n > 65535 ? Uint32Array.from(keep) : Uint16Array.from(keep), 1));
}
/* what each hatless mage wears instead. [solid parts], [glowing parts] around the head, which sits at about (0, 1.58, 0) with radius .14 */
const MV = '#7a5ad0', HEAD = {
  m_sup: () => [[['h', [.165, 1.12], IRON, [0, 1.6, -.005]], ['h', [.157, 1.12], DARK, [0, 1.6, -.005], [0, 0, 0], [-1, 1, 1]], ['t', [.15, .022], GOLD, [0, 1.668, 0], [1.57, 0, 0], [1, 1.02, 1]], ['b', [.03, .12, .03], GOLD, [0, 1.66, .155]], ['t', [.166, .016, 3.14], GOLD, [0, 1.6, -.005], [0, 1.57, 0]],
    ...[-1, 1].flatMap(d => [['c', [.035, .045, .1, 8], GOLD, [d * .13, 1.71, -.01], [0, 0, -d * .9]], ['k', [.035, .2, 8], BONE, [d * .16, 1.82, -.01], [0, 0, -d * .35]]])], [['s', [.022, 0], '#ffd46a', [0, 1.715, .165]]]],
  m_mid: () => [[['c', [.15, .14, .075, 12], GOLD, [0, 1.69, 0]], ['c', [.1, .1, .02, 12], MV, [0, 1.73, 0]], ...ring(6, a => ['k', [.028, .12, 5], GOLD, [Math.cos(a + 1.57) * .145, 1.78, Math.sin(a + 1.57) * .145]])],
    [['s', [.03, 0], '#d08aff', [0, 1.7, .15]], ['t', [.2, .014], '#c07aff', [0, 1.74, -.15], [.35, 0, 0]], ...[0, 1, 2].map(i => ['s', [.022, 0], '#e8c8ff', [Math.cos(i * 2.1) * .2, 1.74 + Math.sin(i * 2.1) * .19, -.15 - Math.sin(i * 2.1) * .06]])]],
  m_carry: () => [[['h', [.178, 1.95], '#2f8a8a', [0, 1.6, -.03], [-1.57, 0, 0]], ['h', [.17, 1.95], '#0f2a2c', [0, 1.6, -.03], [-1.57, 0, 0], [-1, 1, 1]], ['t', [.162, .02, 6.3], '#c9983c', [0, 1.6, .05], [0, 0, 0], [1, 1.05, 1]], ['k', [.07, .26, 9], '#2f8a8a', [0, 1.62, -.25], [-2.05, 0, 0]], ['c', [.2, .23, .08, 12], '#2f8a8a', [0, 1.45, -.02]]], []],
};
const hc = document.createElement('canvas'); hc.width = hc.height = 64; { const q = hc.getContext('2d'), a = q.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, '#fff'); a.addColorStop(.18, '#ffffff90'); a.addColorStop(.5, '#ffffff22'); a.addColorStop(1, '#fff0'); q.fillStyle = a; q.fillRect(0, 0, 64, 64) } const halo = new T.CanvasTexture(hc), EM = {}, HM = {}, EG = new T.SphereGeometry(1, 8, 6);

const cache = {};
M.make = (k, o = 0, u) => {
  const g = new T.Group();
  if (k === 'lord' && u?.rc) k = SKIN[u.rc]; k = { m_tank: 'golem', d_tank: 'baron', d_jung: 'hound', c_hound: 'hound', c_golem: 'golem' }[k] || k; const hold = false; if (PROC[k]) { const tc = PCOL[o] || '#888888', ps = newPose(k), mat = inject(new T.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .55 }), tc, 0, unis(k, 0, ps)), [a, b] = cache[k + o] ??= BODY[k](tc).map((p, i) => p.length ? M.bake(p, i) : null), m = new T.Mesh(a, mat); m.castShadow = m.receiveShadow = true; g.add(m); g.userData = { pose: ps, eyes: [], mats: [mat] }; if (b) { const e = new T.Mesh(b, M.lit), h = new T.Object3D(); g.add(e); g.userData.eyes.push([e, h, 0, 0, 0, 0, false]) } return g }
  if (!MESH[k] && !MESH['w_' + k] && !MESH['a_' + k]) { const bk = /^b_/.test(k) || /^[zfywe](lord|_)/.test(k) || /^r(lord|_)/.test(k) /* RACE: reaper */ || /^p(lord|_)/.test(k) /* RACE puppet */ || /^g(lord|_)/.test(k) /* RACE: ghost */, tc = bk ? PCOL[o] || '#888888' : 0, [a, b] = cache[bk ? k + o : k] ??= BODY[k](tc).map((p, i) => p.length ? M.bake(p, i) : null), m = new T.Mesh(a, M.mat); m.castShadow = m.receiveShadow = true; g.add(m); if (b) g.add(new T.Mesh(b, M.lit)); return g }
  const L = MESH[k] ? [k] : [(MESH['w_' + k] ? 'w_' : 'a_') + k], ps = newPose(k), mats = [], mt = all => mats[all] ??= inject(new T.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .55 }), k === 'lev' || o < 0 ? '#888888' : PCOL[o], 0, unis(k, all, ps)); g.userData = { pose: ps, eyes: [], mats }; 
  for (const x of L) { const m = new T.Mesh(load(x), MESH[k] ? mt(/^w_/.test(x) ? 1 : 0) : M.mat); m.castShadow = m.receiveShadow = true; g.add(m); for (const [a, b, c, r, col] of MESH[x].e) { const e = new T.Mesh(EG, EM[col] ??= new T.MeshBasicMaterial({ color: new T.Color(col).convertSRGBToLinear().multiplyScalar(2.4), toneMapped: false })); e.position.set(a, b, c); e.scale.setScalar(r); const h = new T.Sprite(HM[col] ??= new T.SpriteMaterial({ map: halo, color: new T.Color(col).convertSRGBToLinear(), blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, opacity: .85 })); h.position.set(a, b, c + r); h.scale.setScalar(r * 11); g.add(e, h); g.userData.eyes.push([e, h, a, b, c, r, /^w_/.test(x) || (hold && Math.abs(a) > .25)]) } }
  if (HEAD[k]) { /* solid parts take the unit's posed material so they lean and turn with the head. glowing ones ride along as extra eyes */
    const [s, l] = cache['head_' + k] ??= HEAD[k]().map((p, i) => p.length ? M.bake(p, i) : null), m = new T.Mesh(s, mt(0)); m.castShadow = true; g.add(m);
    if (l) { if (!l.userData.at) { l.translate(0, -1.6, 0); l.userData.at = 1 } const e = new T.Mesh(l, M.lit), h = new T.Object3D(); e.position.set(0, 1.6, 0); g.add(e); g.userData.eyes.push([e, h, 0, 1.6, 0, 0, false]) } }
  return g;
};
/* p: { r: right arm, l: left arm, lean, twist, flap } */
const ev3 = new T.Vector3();
M.pose = (g, p) => { const d = g.userData; if (!d.pose) return; d.pose.P.value.set(p.r || 0, p.l || 0, p.lean || 0, p.twist || 0); d.pose.F.value.x = p.flap || 0; const K0 = PK[d.pose.k] || PK.lev, hy = K0[4], q = p.glow || 1; for (let [e, h, x, y, z, r, arm] of d.eyes) { if (arm) { const a = -(x < 0 ? p.r || 0 : p.l || 0), c = Math.cos(a), n = Math.sin(a), yy = y - K0[3]; y = c * yy - n * z + K0[3]; z = n * yy + c * z } const s = Math.sin(p.twist || 0), k = Math.cos(p.twist || 0); ev3.set(k * x + s * z, y, -s * x + k * z); const a = p.lean || 0, c = Math.cos(a), n = Math.sin(a), yy = ev3.y - hy; ev3.set(ev3.x, c * yy - n * ev3.z + hy, n * yy + c * ev3.z); e.position.copy(ev3); h.position.copy(ev3); h.position.z += r; h.scale.setScalar(r * 11 * q) } };
M.free = g => (g.userData.mats || []).forEach(m => m && m.dispose());
M.halo = halo; M.load = load;
M.env = R => { const s = new T.Scene(), add = (c, k, p, z) => { const m = new T.Mesh(new T.BoxGeometry(...z), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); s.add(m) }; s.background = new T.Color('#050506'); add('#8fb0dd', 5, [-4, 7, -3], [6, .1, 4]); add('#ff6a28', 5, [7, 1, 2], [.1, 3, 3]); add('#a8bcd8', 2.5, [-7, 2, 3], [.1, 4, 1.5]); add('#ff3a18', 2, [0, -1, -8], [8, 1, .1]); add('#dfe8f5', 3, [2, 5, 7], [2, 2, .1]); const p = new T.PMREMGenerator(R), t = p.fromScene(s, .03).texture; p.dispose(); return t };
/* === RACE: mech === */
/* Kilnforged: soot-black cast iron, tarnished brass, coal fire behind grates, blood rust, white steam. c is the owner's colour, worn as hazard paint and pennants.
   These bodies are tinted per seat like the dinosaurs, so M.make is wrapped below for the k_ prefix and klord (no shared lines touched) */
const KI = '#242629', KI2 = '#33363b', KB = '#9e7b3b', KB2 = '#7a5e2c', KF = '#ff6a13', KF2 = '#ffb347', KR = '#59251c', KS = '#bfc7cc', KD = '#141518';
const rivets = (n, y, r, z0 = 0, col = KB, s = .025) => ring(n, a => ['s', [s, 0], col, [Math.cos(a) * r, y, z0 + Math.sin(a) * r]]);
/* a smokestack: iron pipe, brass bands, a glowing ember mouth (glow part) */
const stack = (x, y, z, h, r = .07, tilt = 0) => [[['c', [r, r * 1.15, h, 10], KI2, [x, y + h / 2, z], [tilt, 0, 0]], ['c', [r * 1.3, r * 1.3, .05, 10], KB, [x, y + h * .3, z + Math.sin(tilt) * h * .3]], ['c', [r * 1.45, r * 1.2, .09, 10], KB2, [x, y + h, z + Math.sin(tilt) * h]]],
  [['c', [r * .9, r * .9, .02, 10], KF, [x, y + h + .05, z + Math.sin(tilt) * h]]]];
const grate = (y, z, w, h, n = 4) => [[['b', [w, h, .05], KD, [0, y, z]], ['b', [w + .06, .04, .06], KB, [0, y + h / 2, z + .01]], ['b', [w + .06, .04, .06], KB, [0, y - h / 2, z + .01]]],
  [['b', [w * .86, h * .8, .02], KF, [0, y, z - .005]], ...Array.from({ length: n }, (_, i) => ['b', [.025, h * .9, .03], KF2, [(i - (n - 1) / 2) * w / n, y, z + .03]])]];
const piston = (a, b, r = .03, col = KS) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const rx = Math.atan2(Math.hypot(dx, dz), dy), ry = Math.atan2(dx, dz); return [['c', [r, r, L, 6], col, m, [rx, ry, 0], [1, 1, 1]], ['c', [r * 1.6, r * 1.6, L * .45, 6], KI2, [a[0] + dx * .25, a[1] + dy * .25, a[2] + dz * .25], [rx, ry, 0]]] };
const join2 = (...L) => [L.flatMap(x => x[0]), L.flatMap(x => x[1])];
Object.assign(BODY, {
  /* Grand Kiln-Warden: a trapezoid iron hulk on hydraulic legs, furnace grate in the chest, twin stacks over the shoulders, two cannon mouths on the back */
  klord: c => join2([[
    ...sym(d => [['b', [.26, .1, .38], KI, [d * .24, .05, .06]], ['c', [.1, .12, .5, 8], KI2, [d * .24, .33, -.02], [-.12, 0, 0]], ['s', [.11, 0], KB, [d * .24, .6, .02]], ['c', [.12, .1, .42, 8], KI, [d * .24, .82, .04], [.15, 0, 0]],
      ...piston([d * .36, .2, .12], [d * .36, .85, .16]), ['b', [.06, .32, .02], c, [d * .37, .38, .06], [0, 0, d * .15]]]),
    ['b', [.62, .22, .44], KI2, [0, 1.06, 0]], ['b', [.8, .46, .56], KI, [0, 1.38, 0]], ['k', [.58, .32, 4], KI, [0, 1.75, 0], [0, .785, 0], [1.18, 1, .85]], ['b', [.84, .06, .6], KB, [0, 1.15, 0]], ['b', [.86, .05, .62], KB2, [0, 1.62, 0]],
    ...[-.3, -.1, .1, .3].map(x => ['s', [.024, 0], KB, [x, 1.58, .29]]), ...[-.3, -.1, .1, .3].map(x => ['s', [.024, 0], KB, [x, 1.2, .29]]),
    ['b', [.3, .2, .26], KI2, [0, 1.98, .06]], ['b', [.32, .05, .28], KB, [0, 2.09, .06]], ['b', [.2, .06, .05], KD, [0, 1.98, .2]], ['c', [.03, .03, .14, 6], KB, [0, 2.15, .06]],
    ...sym(d => [['s', [.17, 0], KB2, [d * .5, 1.62, 0], [0, 0, 0], [1, .8, 1]], ['c', [.09, .1, .46, 8], KI2, [d * .56, 1.32, .02], [0, 0, d * .12]], ['c', [.11, .09, .14, 8], KB, [d * .6, 1.06, .04]]]),
    ['c', [.06, .06, .62, 10], KI2, [.62, 1.0, .28], [1.4, 0, 0]], ['c', [.085, .085, .1, 10], KB, [.62, 1.02, .48], [1.4, 0, 0]], ['c', [.075, .075, .08, 10], KB, [.62, .99, .14], [1.4, 0, 0]],
    ['b', [.16, .2, .22], KI, [-.62, .94, .12]], ...[-1, 0, 1].map(i => ['k', [.035, .18, 4], KS, [-.62 + i * .05, .8, .22], [2.6, 0, 0]]),
    ...sym(d => [['c', [.1, .12, .5, 10], KI, [d * .16, 1.85, -.42], [-.75, 0, 0]], ['c', [.12, .12, .06, 10], KB, [d * .16, 1.98, -.55], [-.75, 0, 0]]]),
    ['b', [.5, .28, .1], KR, [0, 1.36, -.3]], ...tatter(c, 0, 1.05, .29, .3, .32, .05), ['b', [.12, .3, .02], c, [-.3, 1.42, .29]], ['b', [.12, .3, .02], c, [.3, 1.42, .29]]],
    [['b', [.16, .025, .02], KF, [0, 1.98, .23]]]],
    grate(1.36, .29, .4, .24, 5), stack(-.34, 1.7, -.2, .75, .075, -.12), stack(.34, 1.7, -.2, .75, .075, -.12),
    [[], [['s', [.05, 0], KF, [.16, 1.66, -.73]], ['s', [.05, 0], KF, [-.16, 1.66, -.73]], ['s', [.035, 0], KF2, [.62, 1.04, .58]]]]),
  /* Boiler Mastodon: a horizontal boiler on four stumpy piston legs, ram plow in front, one fat stack */
  k_tank: c => join2([[
    ...sym(d => [[1, .38], [-1, -.38]].flatMap(([f, z]) => [['c', [.12, .14, .36, 8], KI, [d * .36, .18, z]], ['b', [.2, .08, .24], KI2, [d * .36, .04, z + .02]], ...piston([d * .44, .1, z], [d * .4, .46, z * .8])])),
    ['c', [.36, .36, 1.1, 14], KI, [0, .62, 0], [1.57, 0, 0]], ...[-.4, -.13, .14, .4].map(z => ['t', [.37, .025], KB, [0, .62, z]]), ['c', [.3, .34, .1, 14], KB2, [0, .62, .58], [1.57, 0, 0]],
    ...rivets(10, .62, .3, .63, KB, .02).map(p => (p[3] = [p[3][0], .62 + (p[3][2] - .63), .64], p)),
    ['k', [.42, .3, 4], KI2, [0, .35, .78], [1.9, .785, 0], [1, 1, .6]], ...[-.24, -.08, .08, .24].map(x => ['k', [.03, .16, 4], KS, [x, .28, .92], [2.1, 0, 0]]),
    ['b', [.5, .18, .5], KR, [0, 1.02, -.15]], ['b', [.16, .2, .02], c, [-.37, .7, .2], [0, 0, 0]], ['b', [.16, .2, .02], c, [.37, .7, .2], [0, 0, 0]], ...tatter(c, 0, 1.02, -.42, .3, .3)], []],
    grate(.62, .66, .34, .22, 4), stack(0, .95, .2, .55, .1)),
  /* Saw-Wheel Prowler: a single spinning saw wheel under a tiny boiler and a hunched driver frame */
  k_jung: c => join2([[
    ['t', [.34, .06], KI2, [0, .4, 0], [0, 1.57, 0]], ['c', [.08, .08, .14, 10], KB, [0, .4, 0], [0, 0, 1.57]], ...ring(14, a => ['k', [.04, .1, 3], KS, [0, .4 + Math.sin(a) * .42, Math.cos(a) * .42], [a + 1.57, 0, 0]]),
    ...ring(5, a => ['b', [.03, .3, .03], KI, [0, .4 + Math.sin(a) * .16, Math.cos(a) * .16], [a, 0, 0]]),
    ...sym(d => [['b', [.04, .5, .06], KI2, [d * .12, .62, -.05], [.3, 0, 0]]]), ['c', [.14, .14, .34, 10], KI, [0, .92, -.12], [1.57, 0, 0]], ['t', [.145, .02], KB, [0, .92, 0]],
    ['b', [.18, .14, .12], KI2, [0, 1.02, .14]], ['b', [.2, .04, .03], c, [0, 1.02, .21]], ...tatter(c, 0, .88, -.3, .16, .18)], [['s', [.03, 0], KF, [-.05, 1.04, .21]], ['s', [.03, 0], KF, [.05, 1.04, .21]]]],
    stack(0, 1.0, -.22, .28, .04, -.3)),
  /* Harpoon Winch-Rig: a three-legged walker carrying a winch drum and a harpoon cannon */
  k_mid: c => join2([[
    ...ring(3, (a, i) => ['c', [.04, .03, .9, 6], KI2, [Math.sin(a) * .3, .4, Math.cos(a) * .3], [Math.cos(a) * -.45, 0, Math.sin(a) * .45]]), ...ring(3, a => ['b', [.12, .05, .14], KI, [Math.sin(a) * .5, .025, Math.cos(a) * .5]]),
    ['c', [.22, .26, .26, 10], KI, [0, .86, 0]], ['c', [.18, .18, .34, 12], KB2, [0, 1.12, -.02], [0, 0, 1.57]], ...[-.15, 0, .15].map(x => ['t', [.185, .015], KS, [x, 1.12, -.02], [0, 1.57, 0]]),
    ['c', [.05, .07, .8, 10], KI2, [0, 1.36, .25], [1.25, 0, 0]], ['c', [.08, .08, .08, 10], KB, [0, 1.3, .06], [1.25, 0, 0]], ['k', [.07, .24, 4], KS, [0, 1.46, .72], [1.25, 0, 0]], ['k', [.12, .08, 4], KS, [0, 1.43, .62], [-1.89, 0, 0], [1, 1, .3]],
    ...Array.from({ length: 6 }, (_, i) => ['s', [.018, 0], KS, [0, 1.12 - i * .06, .2 + i * .02]]), ['b', [.06, .22, .02], c, [.22, .9, .1], [0, .3, 0]], ...tatter(c, 0, .98, -.24, .2, .26)],
    [['s', [.04, 0], KF, [0, .9, .25]]]], grate(.86, .25, .18, .1, 3)),
  /* Walking Siege-Mortar: two hydraulic legs under a fat mortar tube angled at the sky */
  k_carry: c => join2([[
    ...sym(d => [['b', [.18, .07, .28], KI, [d * .2, .035, .04]], ['c', [.06, .08, .42, 8], KI2, [d * .2, .26, -.06], [-.25, 0, 0]], ['s', [.08, 0], KB, [d * .2, .48, -.1]], ['c', [.07, .06, .36, 8], KI, [d * .2, .66, -.04], [.3, 0, 0]], ...piston([d * .28, .14, .02], [d * .28, .7, -.02])]),
    ['b', [.5, .24, .4], KI2, [0, .92, 0]], ['b', [.52, .04, .42], KB, [0, 1.05, 0]], ['c', [.2, .24, .78, 12], KI, [0, 1.3, .12], [.62, 0, 0]], ['t', [.22, .035], KB, [0, 1.6, .33], [.62 + 1.57, 0, 0]], ['t', [.235, .03], KB2, [0, 1.05, -.03], [.62 + 1.57, 0, 0]],
    ['c', [.17, .17, .02, 12], KD, [0, 1.63, .35], [.62, 0, 0]], ...sym(d => [['c', [.04, .04, .2, 8], KB2, [d * .26, 1.02, .02], [0, 0, 1.57]]]), ['b', [.3, .1, .02], c, [0, .9, .21]], ...tatter(c, 0, .82, -.21, .3, .24)],
    [['c', [.14, .14, .02, 12], KF, [0, 1.62, .34], [.62, 0, 0]]]], stack(.18, 1.04, -.18, .3, .04, -.2)),
  /* Boiler Welder: a hunched mechanic with a boiler tank on his back, goggles and an arc torch */
  k_sup: c => join2([[
    ...sym(d => [['b', [.14, .06, .22], KI, [d * .12, .03, .04]], ['c', [.06, .07, .58, 7], KI2, [d * .12, .33, 0]]]), ['b', [.36, .44, .26], KR, [0, .84, .02]], ['b', [.38, .06, .28], KB2, [0, .64, .02]],
    ['c', [.16, .16, .5, 10], KI, [0, .96, -.24]], ['t', [.165, .02], KB, [0, 1.08, -.24], [1.57, 0, 0]], ['t', [.165, .02], KB, [0, .82, -.24], [1.57, 0, 0]], ['s', [.06, 0], KB, [.12, 1.2, -.24]],
    ['s', [.13, 1], '#5a4a3e', [0, 1.2, .04]], ['b', [.24, .07, .06], KD, [0, 1.23, .14]], ['h', [.14, 1.4], KI2, [0, 1.24, .02]],
    ...sym(d => [['c', [.045, .04, .4, 7], '#5a4a3e', [d * .24, .92, .06], [0, 0, d * .3]]]), ['c', [.03, .03, .44, 6], KB, [.32, .8, .26], [1.2, 0, 0]], ['c', [.05, .05, .1, 6], KI2, [.3, .74, .08], [1.2, 0, 0]],
    ['c', [.012, .012, .5, 4], KS, [.18, .9, -.1], [.4, 0, .9]], ['b', [.36, .08, .02], c, [0, .98, .16]], ...tatter(c, 0, .62, .16, .2, .2)],
    [['s', [.035, 0], KF2, [-.06, 1.23, .18]], ['s', [.035, 0], KF2, [.06, 1.23, .18]], ['s', [.05, 0], '#9fdcff', [.32, .64, .46]], ['s', [.025, 0], '#ffffff', [.32, .64, .48]]]],
    stack(-.08, 1.2, -.28, .22, .035)),
  /* Dynamo Foundry: a brick furnace, a riveted dome, two tall stacks and a big dynamo wheel on its flank */
  b_kiln: c => join2([[
    ['c', [.62, .68, .14, 8], '#2a2422', [0, .07, 0]], ['b', [.9, .5, .7], '#3a2a24', [0, .38, -.02]], ...[0, 1, 2, 3].map(i => ['b', [.92, .02, .72], '#24201e', [0, .18 + i * .11, -.02]]),
    ['h', [.36, 1.57], KI, [0, .63, -.04]], ...rivets(12, .64, .36, -.04), ['t', [.37, .03], KB, [0, .64, -.04], [1.57, 0, 0]], ['c', [.06, .08, .16, 8], KB2, [0, 1.02, -.04]],
    ['c', [.26, .26, .06, 16], KB2, [.48, .44, .02], [0, 0, 1.57]], ['t', [.26, .035], KI2, [.5, .44, .02], [0, 1.57, 0]], ...ring(6, a => ['b', [.02, .44, .03], KI, [.5, .44 + Math.sin(a) * .0, .02], [a, 0, 0]]),
    ['b', [.34, .26, .06], KD, [0, .3, .34]], ['b', [.4, .04, .08], KB, [0, .45, .35]], ...tatter(c, -.45, .62, .3, .18, .3), ['b', [.5, .06, .02], c, [0, .58, .335]]],
    [['b', [.28, .2, .02], KF, [0, .3, .37]], ['s', [.06, 0], '#9fdcff', [.55, .44, .02]]]], stack(-.3, .63, -.25, 1.1, .08), stack(.22, .63, -.28, .85, .07)),
});
/* Rivet-Cannon Bunker: the shared tower crowned with a riveted iron dome, twin stacks and a rotary gun */
BODY.b_tw_k = tw2(KF, c => [[['h', [.34, 1.57], KI, [0, 1.42, 0]], ...rivets(10, 1.43, .34), ['t', [.35, .03], KB, [0, 1.43, 0], [1.57, 0, 0]], ...[-.12, .12].map(x => ['c', [.045, .05, .42, 8], KI2, [x, 1.7, -.18]]),
  ['c', [.07, .07, .4, 8], KI2, [0, 1.56, .34], [1.57, 0, 0]], ...ring(4, a => ['c', [.016, .016, .44, 4], KS, [Math.cos(a) * .045, 1.56 + Math.sin(a) * .045, .36], [1.57, 0, 0]]), ['b', [.2, .06, .02], c, [0, 1.38, .33]]],
  [['s', [.04, 0], KF, [0, 1.56, .58]], ['c', [.035, .035, .02, 8], KF, [-.12, 1.92, -.18]], ['c', [.035, .035, .02, 8], KF, [.12, 1.92, -.18]]]]);
{ const make0 = M.make, kc = {};
  M.make = (k, o = 0, u) => { const kk = k === 'lord' && u?.rc ? (u.gun ? 'kgun' : SKIN[u.rc]) : k; if (typeof kk !== 'string' || !/^k(lord|gun|_)/.test(kk) || !BODY[kk]) return make0(k, o, u);
    const g = new T.Group(), [a, b] = kc[kk + o] ??= BODY[kk](PCOL[o] || '#888888').map((p, i) => p.length ? M.bake(p, i) : null), m = new T.Mesh(a, M.mat); m.castShadow = m.receiveShadow = true; g.add(m); if (b) g.add(new T.Mesh(b, M.lit)); return g } }
/* War Frame (original design): the Kilnforged Lord after 25 points rolled. A tall knightly mech in ivory plate over a navy core, the owner's colour on the trim,
   a single swept crest over a slit visor with twin eyes, broad stepped pauldrons, a long beam rifle in the right hand, a tall kite shield on the left arm and a thruster pack */
BODY.kgun = c => { const IV = '#e9e6dc', IV2 = '#cfcabb', NV = '#1d2a4a', NV2 = '#2c3c66', GM = '#3a3d44', GM2 = '#55595f', GD = '#d8a23c', BL = '#8fe8ff';
  const leg = d => [['b', [.2, .16, .32], IV, [d * .17, .08, .04]], ['b', [.16, .06, .3], c, [d * .17, .02, .05]], ['b', [.16, .42, .18], IV, [d * .17, .36, 0]], ['b', [.12, .3, .14], GM, [d * .17, .4, -.04]], ['b', [.18, .12, .2], IV2, [d * .17, .62, .02], [.2, 0, 0]],
    ['b', [.18, .46, .2], IV, [d * .17, .88, 0]], ['b', [.2, .06, .22], GD, [d * .17, .74, .02]], ['c', [.07, .07, .22, 8], GM2, [d * .17, .62, 0], [0, 0, 1.57]]];
  const arm = d => [['b', [.34, .18, .32], IV, [d * .43, 1.78, 0]], ['b', [.36, .05, .34], c, [d * .43, 1.69, 0]], ['b', [.3, .1, .28], IV2, [d * .45, 1.62, 0]], ['b', [.12, .3, .13], GM, [d * .43, 1.44, 0]], ['b', [.15, .32, .16], IV, [d * .45, 1.15, .02]], ['b', [.13, .08, .14], GD, [d * .45, 1.0, .03]], ['b', [.12, .12, .12], GM2, [d * .45, .92, .04]]];
  return [[
    ...leg(-1), ...leg(1), ['b', [.46, .16, .26], GM, [0, 1.12, 0]], ['b', [.36, .14, .28], IV, [0, 1.06, .02]], ['b', [.12, .16, .05], c, [0, 1.05, .16]],
    ['b', [.52, .36, .34], NV, [0, 1.42, 0]], ['b', [.56, .16, .36], NV2, [0, 1.64, .01]], ...[-1, 1].map(d => ['b', [.13, .1, .04], GD, [d * .15, 1.5, .18]]), ['b', [.18, .05, .04], GD, [0, 1.36, .18]], ['b', [.28, .22, .2], GM, [0, 1.5, -.24]],
    ...[-1, 1].flatMap(d => [['c', [.07, .09, .26, 8], GM2, [d * .13, 1.42, -.36], [.3, 0, 0]], ['c', [.02, .02, .5, 6], GM2, [d * .2, 1.95, -.24], [-.2, 0, d * .15]]]),
    ...arm(-1), ...arm(1), ['c', [.08, .09, .08, 8], GM, [0, 1.78, 0]],
    ['b', [.2, .19, .21], IV, [0, 1.93, .01]], ['b', [.21, .06, .22], NV, [0, 1.87, .02]], ['b', [.16, .04, .04], '#101216', [0, 1.94, .11]], ['b', [.06, .1, .08], IV2, [0, 1.84, .1]],
    ['k', [.035, .3, 4], GD, [0, 2.14, .06], [-.35, 0, 0]], ...[-1, 1].map(d => ['k', [.025, .2, 4], IV2, [d * .08, 2.06, .04], [-.2, 0, d * -.9]]),
    ['b', [.06, .06, .9], GM, [.46, .92, .24], [.08, 0, 0]], ['b', [.1, .14, .3], GM2, [.46, .92, .08]], ['b', [.04, .04, .4], GM2, [.46, .95, .62]], ['c', [.05, .05, .18, 8], GM, [.46, 1.03, .26], [1.57, 0, 0]],
    ['b', [.06, .78, .34], IV, [-.62, 1.08, .06], [0, 0, .06]], ['b', [.065, .7, .06], c, [-.63, 1.1, .2]], ['k', [.17, .22, 4], IV, [-.62, .6, .06], [3.14, .785, 0], [.35, 1, 1]], ['b', [.07, .16, .16], GD, [-.64, 1.3, .06]]
  ], [
    ...[-1, 1].map(d => ['s', [.02, 0], BL, [d * .045, 1.94, .125]]), ['b', [.04, .04, .02], BL, [0, 1.5, .185]], ...[-1, 1].map(d => ['c', [.05, .07, .04, 8], '#6fd8ff', [d * .13, 1.27, -.44]]), ['s', [.03, 0], BL, [.46, .95, .83]]
  ]] };
/* === END RACE: mech === */
}
