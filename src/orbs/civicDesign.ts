import type { OrbKind } from '../core/board';
export type CivicKind=Exclude<OrbKind,'OBSTACLE'>;
type Mark={d:string;fill?:'paper'|'ink'|'accent'|'none';stroke?:'paper'|'ink';width?:number};
export type CivicDesign={file:string;label:string;meaning:string;hi:string;mid:string;lo:string;outline:string;marks:readonly Mark[]};
/** Original vector paths, drawn from a civic-symbol brief. No game/reference-image tracing. */
export const CIVIC_DESIGNS:Record<CivicKind,CivicDesign>={
 FIRE:{file:'voice',label:'公共發聲',meaning:'擴音器',hi:'#FFB86C',mid:'#DE4A35',lo:'#782833',outline:'M116 82 Q67 82 67 133 V330 Q67 380 117 380 H157 L136 438 Q133 450 148 445 L244 380 H392 Q445 380 445 330 V133 Q445 82 392 82 Z',marks:[
  {d:'M139 210 H216 L331 151 V319 L216 264 H139 Q121 264 121 245 V229 Q121 210 139 210Z',fill:'paper',stroke:'ink',width:9},
  {d:'M164 271 H215 L232 340 Q211 358 187 347Z',fill:'paper',stroke:'ink',width:9},
  {d:'M218 212 V263 M359 193 L386 179 M364 232 H397 M359 275 L386 290',fill:'none',stroke:'paper',width:17}
 ]},
 WATER:{file:'knowledge',label:'知情資訊',meaning:'開放書冊',hi:'#8EE8F3',mid:'#238EBA',lo:'#174567',outline:'M103 61 H286 L421 185 V401 Q421 444 377 444 H103 Q61 444 61 401 V104 Q61 61 103 61Z',marks:[
  {d:'M274 69 V170 Q274 196 302 196 H413',fill:'none',stroke:'paper',width:14},
  {d:'M116 228 Q183 201 248 235 Q312 201 377 228 V357 Q310 332 248 365 Q183 332 116 357Z',fill:'paper',stroke:'ink',width:10},
  {d:'M248 239 V357',fill:'none',stroke:'ink',width:10},
  {d:'M146 261 Q183 250 220 264 M146 292 Q183 282 220 295 M278 264 Q315 251 349 261 M278 295 Q315 283 349 292',fill:'none',stroke:'ink',width:9}
 ]},
 WOOD:{file:'ballot',label:'公民參與',meaning:'投票箱',hi:'#BAE89A',mid:'#379461',lo:'#194C40',outline:'M146 61 H314 Q337 61 348 86 L373 143 H400 Q444 143 444 188 V402 Q444 445 400 445 H111 Q67 445 67 402 V188 Q67 143 111 143 H130 L123 94 Q120 61 146 61Z',marks:[
  {d:'M128 235 H383 V372 Q383 390 365 390 H146 Q128 390 128 372Z',fill:'paper',stroke:'ink',width:10},
  {d:'M124 234 L161 197 H348 L386 234Z',fill:'accent',stroke:'ink',width:10},
  {d:'M180 100 H307 V253 H180Z',fill:'paper',stroke:'ink',width:9},
  {d:'M204 167 L230 192 L280 137',fill:'none',stroke:'ink',width:19},
  {d:'M177 260 H321',fill:'none',stroke:'ink',width:14}
 ]},
 LIGHT:{file:'procedure',label:'程序問責',meaning:'議事槌',hi:'#FFE6A0',mid:'#C38A26',lo:'#72502A',outline:'M255 53 Q276 53 295 66 L427 160 Q448 177 448 200 V375 Q448 428 395 428 H116 Q63 428 63 375 V200 Q63 177 84 160 L216 66 Q235 53 255 53Z',marks:[
  {d:'M197 148 L226 119 Q238 109 250 122 L337 207 Q347 218 337 230 L308 259 Q296 270 283 257 L197 173 Q185 160 197 148Z',fill:'paper',stroke:'ink',width:10},
  {d:'M232 220 L270 256 L191 335 Q174 352 156 335 Q141 321 159 302Z',fill:'paper',stroke:'ink',width:9},
  {d:'M214 141 L315 242 M119 374 H384 M147 351 H355',fill:'none',stroke:'paper',width:15}
 ]},
 DARK:{file:'oversight',label:'公開監督',meaning:'監督之眼',hi:'#D6B9F0',mid:'#8351B5',lo:'#3D2C65',outline:'M162 89 H350 Q393 89 409 128 L443 211 Q465 258 443 303 L409 386 Q393 425 350 425 H162 Q119 425 103 386 L69 303 Q47 258 69 211 L103 128 Q119 89 162 89Z',marks:[
  {d:'M102 255 Q173 164 256 164 Q340 164 411 255 Q340 346 256 346 Q173 346 102 255Z',fill:'paper',stroke:'ink',width:10},
  {d:'M303 255 A47 47 0 1 1 209 255 A47 47 0 1 1 303 255Z',fill:'ink'},
  {d:'M262 234 A12 12 0 1 1 238 234 A12 12 0 1 1 262 234Z',fill:'paper'},
  {d:'M256 116 V139 M138 148 L155 167 M374 148 L357 167 M256 371 V394',fill:'none',stroke:'paper',width:13}
 ]},
 HEART:{file:'solidarity',label:'互助照護',meaning:'雙手托十字',hi:'#F9BCCD',mid:'#C95783',lo:'#712F58',outline:'M88 195 Q88 63 255 63 Q424 63 424 195 V350 Q424 395 385 416 L299 458 Q257 476 214 458 L127 416 Q88 395 88 350Z',marks:[
  {d:'M230 122 H281 V168 H328 V218 H281 V266 H230 V218 H183 V168 H230Z',fill:'paper',stroke:'ink',width:8},
  {d:'M125 280 Q141 271 153 288 L196 329 L222 329 L188 294 Q175 276 191 263 Q205 253 219 267 L256 302 L294 267 Q309 253 322 263 Q339 276 324 294 L291 329 H316 L358 288 Q371 271 387 280 L354 359 Q348 376 329 384 L274 411 Q255 419 236 411 L182 384 Q163 376 156 359Z',fill:'paper',stroke:'ink',width:10},
  {d:'M256 306 V388',fill:'none',stroke:'ink',width:9}
 ]}
};
export const CIVIC_KINDS=Object.keys(CIVIC_DESIGNS) as CivicKind[];
export function civicSvg(kind:CivicKind):string {
 const d=CIVIC_DESIGNS[kind];
 const color={paper:'#FFF3D7',ink:d.lo,accent:d.hi,none:'none'};
 const marks=d.marks.map(m=>`<path d="${m.d}" fill="${color[m.fill??'none']}"${m.stroke?` stroke="${color[m.stroke]}" stroke-width="${m.width??10}"`:''} stroke-linecap="round" stroke-linejoin="round"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-label="${d.label}"><title>${d.label}：${d.meaning}</title><defs><linearGradient id="body" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="${d.hi}"/><stop offset=".42" stop-color="${d.mid}"/><stop offset="1" stop-color="${d.lo}"/></linearGradient><linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFF2C4"/><stop offset=".32" stop-color="#D6B16B"/><stop offset=".7" stop-color="#684B35"/><stop offset="1" stop-color="#F2D595"/></linearGradient></defs><path d="${d.outline}" transform="translate(0 12)" fill="#0B1020" opacity=".45"/><path d="${d.outline}" fill="url(#rim)" stroke="#211D29" stroke-width="9" stroke-linejoin="round"/><path d="${d.outline}" transform="translate(256 256) scale(.91) translate(-256 -256)" fill="url(#body)" stroke="${d.lo}" stroke-width="5" stroke-linejoin="round"/>${marks}</svg>`;
}
