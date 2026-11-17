import type { OrbKind } from '../core/board';
export type CivicKind=Exclude<OrbKind,'OBSTACLE'>;
type Mark={d:string;fill?:'paper'|'ink'|'accent'|'none';stroke?:'paper'|'ink';width?:number};
export type CivicDesign={file:string;label:string;meaning:string;hi:string;mid:string;lo:string;outline:string;marks:readonly Mark[]};
/** Original vector paths, drawn from a civic-symbol brief. No game/reference-image tracing. */
export const CIVIC_DESIGNS:Record<CivicKind,CivicDesign>={
 FIRE:{file:'voice',label:'公共發聲',meaning:'擴音器',hi:'#FFB46B',mid:'#EC4317',lo:'#96250E',outline:'M255 51 C362 51 447 125 447 231 C447 335 373 403 268 407 L169 455 Q151 462 158 441 L171 389 C97 360 57 305 57 231 C57 125 145 51 255 51Z',marks:[
  {d:'M139 210 H216 L331 151 V319 L216 264 H139 Q121 264 121 245 V229 Q121 210 139 210Z',fill:'paper',stroke:'ink',width:9},
  {d:'M164 271 H215 L232 340 Q211 358 187 347Z',fill:'paper',stroke:'ink',width:9},
  {d:'M218 212 V263 M359 193 L386 179 M364 232 H397 M359 275 L386 290',fill:'none',stroke:'paper',width:17}
 ]},
 WATER:{file:'knowledge',label:'知情資訊',meaning:'開放書冊',hi:'#8EE8F3',mid:'#147DE2',lo:'#174567',outline:'M256 93 C202 45 123 51 80 109 Q52 149 61 217 L74 351 Q80 402 129 415 Q203 431 256 463 Q310 431 384 415 Q433 402 439 351 L452 217 Q461 149 433 109 C390 51 310 45 256 93Z',marks:[
  {d:'M116 228 Q183 201 248 235 Q312 201 377 228 V357 Q310 332 248 365 Q183 332 116 357Z',fill:'paper',stroke:'ink',width:10},
  {d:'M248 239 V357',fill:'none',stroke:'ink',width:10},
  {d:'M146 261 Q183 250 220 264 M146 292 Q183 282 220 295 M278 264 Q315 251 349 261 M278 295 Q315 283 349 292',fill:'none',stroke:'ink',width:9}
 ]},
 WOOD:{file:'ballot',label:'公民參與',meaning:'投票箱',hi:'#BAE89A',mid:'#19AD73',lo:'#194C40',outline:'M192 57 Q256 33 320 57 L410 114 Q446 138 445 180 L430 357 Q428 400 390 419 L290 462 Q256 477 222 462 L122 419 Q84 400 82 357 L67 180 Q66 138 102 114Z',marks:[
  {d:'M128 235 H383 V372 Q383 390 365 390 H146 Q128 390 128 372Z',fill:'paper',stroke:'ink',width:10},
  {d:'M124 234 L161 197 H348 L386 234Z',fill:'accent',stroke:'ink',width:10},
  {d:'M180 100 H307 V253 H180Z',fill:'paper',stroke:'ink',width:9},
  {d:'M204 167 L230 192 L280 137',fill:'none',stroke:'ink',width:19},
  {d:'M177 260 H321',fill:'none',stroke:'ink',width:14}
 ]},
 LIGHT:{file:'procedure',label:'程序問責',meaning:'議事槌',hi:'#FFE6A0',mid:'#E4A72C',lo:'#72502A',outline:'M256 42 Q283 42 309 73 L423 188 Q454 219 442 268 L414 377 Q405 416 366 433 L284 468 Q256 480 228 468 L146 433 Q107 416 98 377 L70 268 Q58 219 89 188 L203 73 Q229 42 256 42Z',marks:[
  {d:'M197 148 L226 119 Q238 109 250 122 L337 207 Q347 218 337 230 L308 259 Q296 270 283 257 L197 173 Q185 160 197 148Z',fill:'paper',stroke:'ink',width:10},
  {d:'M232 220 L270 256 L191 335 Q174 352 156 335 Q141 321 159 302Z',fill:'paper',stroke:'ink',width:9},
  {d:'M214 141 L315 242 M119 374 H384 M147 351 H355',fill:'none',stroke:'paper',width:15}
 ]},
 DARK:{file:'oversight',label:'公開監督',meaning:'監督之眼',hi:'#D6B9F0',mid:'#A648E8',lo:'#3D2C65',outline:'M50 255 C89 149 163 68 256 68 C349 68 423 149 462 255 C423 361 349 442 256 442 C163 442 89 361 50 255Z',marks:[
  {d:'M102 255 Q173 164 256 164 Q340 164 411 255 Q340 346 256 346 Q173 346 102 255Z',fill:'paper',stroke:'ink',width:10},
  {d:'M303 255 A47 47 0 1 1 209 255 A47 47 0 1 1 303 255Z',fill:'ink'},
  {d:'M262 234 A12 12 0 1 1 238 234 A12 12 0 1 1 262 234Z',fill:'paper'},
  {d:'M256 116 V139 M138 148 L155 167 M374 148 L357 167 M256 371 V394',fill:'none',stroke:'paper',width:13}
 ]},
 HEART:{file:'solidarity',label:'互助照護',meaning:'雙手托十字',hi:'#FFE0F5',mid:'#F281CB',lo:'#A64286',outline:'M256 64 C328 36 409 73 430 144 Q447 198 426 268 L401 362 Q394 399 358 422 L286 467 Q256 485 226 467 L154 422 Q118 399 111 362 L86 268 Q65 198 82 144 C103 73 184 36 256 64Z',marks:[
  {d:'M230 122 H281 V168 H328 V218 H281 V266 H230 V218 H183 V168 H230Z',fill:'paper',stroke:'ink',width:8},
  {d:'M125 280 Q141 271 153 288 L196 329 L222 329 L188 294 Q175 276 191 263 Q205 253 219 267 L256 302 L294 267 Q309 253 322 263 Q339 276 324 294 L291 329 H316 L358 288 Q371 271 387 280 L354 359 Q348 376 329 384 L274 411 Q255 419 236 411 L182 384 Q163 376 156 359Z',fill:'paper',stroke:'ink',width:10},
  {d:'M256 306 V388',fill:'none',stroke:'ink',width:9}
 ]}
};
export const CIVIC_KINDS=Object.keys(CIVIC_DESIGNS) as CivicKind[];
export const CIVIC_STYLE_VERSION='civic-v2';
export const CIVIC_PALETTE_REVISION='warm-red-light-pink-20261117';
export function civicSvg(kind:CivicKind):string {return civicMarkup(CIVIC_DESIGNS[kind]);}

export type Paint={type:'linear'|'radial';xy:number[];stops:readonly [number,string][]};
export type Layer={d:string;fill?:string;stroke?:string;width?:number;opacity?:number;matrix?:readonly number[];clip?:boolean};
const scaled=(s:number,dy=0)=>[s,0,0,s,256*(1-s),256*(1-s)+dy];
/** Original enamel/optical-metal material, shared by SVG exports and Canvas fallback. */
export function civicMaterial(d:CivicDesign):{paints:Record<string,Paint>;layers:Layer[]} {
 const paints:Record<string,Paint>={
  rim:{type:'linear',xy:[85,55,421,456],stops:[[0,'#fff8df'],[.12,'#e6bf7a'],[.28,'#8a6474'],[.39,'#fff5d4'],[.5,'#b17f43'],[.68,'#fff4ca'],[.83,'#967358'],[1,'#ffe4a6']]},
  edge:{type:'linear',xy:[75,75,430,435],stops:[[0,d.hi],[.3,'#28314e'],[.65,d.lo],[1,d.hi]]},
  body:{type:'radial',xy:[172,112,4,245,218,313],stops:[[0,d.hi],[.24,d.mid],[.68,d.lo],[1,'#0b122b']]},
  sheen:{type:'linear',xy:[112,70,300,330],stops:[[0,'#ffffffb8'],[.38,'#ffffff20'],[.67,'#ffffff00'],[1,'#ffffff00']]},
  sweep:{type:'linear',xy:[100,320,390,170],stops:[[0,'#ffffff00'],[.34,d.hi+'00'],[.52,d.hi+'80'],[.59,'#ffffff44'],[.76,'#ffffff00'],[1,'#ffffff00']]},
  pearl:{type:'linear',xy:[180,130,290,380],stops:[[0,'#ffffff'],[.23,'#f3fbff'],[.45,d.hi],[.5,'#ffffff'],[.81,'#d8e7f1'],[1,'#9dacc7']]},
  dark:{type:'linear',xy:[100,150,350,350],stops:[[0,d.lo],[1,'#090e22']]},
  accent:{type:'linear',xy:[120,120,360,350],stops:[[0,'#fff8e9'],[.35,d.hi],[1,d.mid]]},
  lower:{type:'linear',xy:[85,330,430,420],stops:[[0,d.hi+'00'],[.48,d.hi],[1,'#ffffff00']]}
 };
 const layers:Layer[]=[
  {d:d.outline,fill:'#030719',opacity:.7,matrix:[1,0,0,1,0,12]},
  {d:d.outline,fill:'rim',stroke:'#091226',width:2.4},
  {d:d.outline,fill:'edge',matrix:scaled(.979)},
  {d:d.outline,fill:'body',matrix:scaled(.94)},
  {d:d.outline,fill:'none',stroke:d.hi,width:2.2,opacity:.85,matrix:scaled(.939)},
  {d:d.outline,fill:'none',stroke:d.hi,width:1.6,opacity:.45,matrix:scaled(.89)},
  {d:'M31 159 Q180 37 452 117 L471 233 Q237 164 56 285Z',fill:'sheen',clip:true},
  {d:'M15 319 Q200 353 466 138 L483 258 Q268 447 38 394Z',fill:'sweep',clip:true},
  {d:'M80 352 Q226 439 429 348',fill:'none',stroke:'lower',width:3,opacity:.5,clip:true},
  {d:'M96 144 Q121 95 194 96',fill:'none',stroke:'#ffffff',width:4,opacity:.6,clip:true},
 ];
 // A thin dark extrusion and pearlescent face replace the old solid cream pictogram.
 const color={paper:'pearl',ink:'dark',accent:'accent',none:'none'};
 for(const m of d.marks)layers.push({d:m.d,fill:m.fill&&m.fill!=='none'?'#080e24':'none',stroke:m.stroke?'#080e24':undefined,width:m.stroke?(m.width??10)*.53:undefined,opacity:.8,matrix:scaled(.87,6)});
 for(const m of d.marks)layers.push({d:m.d,fill:color[m.fill??'none'],stroke:m.stroke?color[m.stroke]:undefined,width:m.stroke?(m.width??10)*.53:undefined,matrix:scaled(.87)});
 for(const m of d.marks)if(m.fill==='paper')layers.push({d:m.d,fill:'none',stroke:'#fffaf0',width:1.6,opacity:.8,matrix:scaled(.87,-1)});
 // Small clipped specular glints; they never replace a civic symbol or affect gameplay.
 layers.push({d:'M114 110 L117 122 L129 125 L117 128 L114 140 L111 128 L99 125 L111 122Z',fill:'#ffffff',opacity:.9,clip:true});
 layers.push({d:'M392 351 L394 360 L403 362 L394 364 L392 373 L390 364 L381 362 L390 360Z',fill:d.hi,opacity:.8,clip:true});
 return {paints,layers};
}
export function civicMarkup(d:CivicDesign):string {
 const {paints,layers}=civicMaterial(d);
 const defs=Object.entries(paints).map(([id,p])=>{
  const xy=p.xy;const tag=p.type==='linear'?'linearGradient':'radialGradient';
  const position=p.type==='linear'?`x1="${xy[0]}" y1="${xy[1]}" x2="${xy[2]}" y2="${xy[3]}"`:`fx="${xy[0]}" fy="${xy[1]}" fr="${xy[2]}" cx="${xy[3]}" cy="${xy[4]}" r="${xy[5]}"`;
  return `<${tag} id="${id}" gradientUnits="userSpaceOnUse" ${position}>${p.stops.map(([n,c])=>`<stop offset="${n}" stop-color="${c}"/>`).join('')}</${tag}>`;
 }).join('');
 const paint=(s:string)=>paints[s]?`url(#${s})`:s;
 const paths=layers.map(l=>{
  const path=`<path d="${l.d}" fill="${paint(l.fill??'none')}"${l.stroke?` stroke="${paint(l.stroke)}" stroke-width="${l.width??1}"`:''}${l.opacity!==undefined?` opacity="${l.opacity}"`:''}${l.matrix?` transform="matrix(${l.matrix.join(' ')})"`:''} stroke-linecap="round" stroke-linejoin="round"/>`;
  return l.clip?`<g clip-path="url(#outline)">${path}</g>`:path;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-label="${d.label}"><title>${d.label}：${d.meaning}・琉光琺瑯</title><defs>${defs}<clipPath id="outline"><path d="${d.outline}"/></clipPath></defs>${paths}</svg>`;
}
