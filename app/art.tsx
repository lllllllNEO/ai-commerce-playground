import {useId} from "react";
const times=(n:number)=>Array.from({length:n},(_,i)=>i);
export default function Art({kind,model}:{kind:string;model:string}){
 const id=useId().replace(/[^a-z0-9]/gi,"");
 const fill=(s:string)=>"url(#"+id+s+")";
 const metal=fill("metal"), black=fill("black"), fins=fill("fins");
 const fan=(x:number,y:number,r:number)=><g transform={`translate(${x} ${y}) scale(${r/80})`}>
  <circle r="81" fill="#080a0c" stroke="#676c70" strokeWidth="2"/>
  <g className="rotor">{times(11).map(i=><path key={i} transform={`rotate(${i*360/11})`} d="M-8 -16 Q-48 -47 -22 -74 Q-1 -80 17 -74 Q-19 -56 6 -17Z" fill={black} stroke="#63676a" strokeWidth=".8"/>)}</g>
  <circle r="22" fill={black} stroke="#090a0c" strokeWidth="3"/><circle r="17" fill="none" stroke="#64676a"/>
 </g>;
 return <svg className="art" viewBox="0 0 520 300" aria-hidden="true">
 <defs>
 {Object.entries({metal:["#777975","#faf8ee","#848681","#383d40","#b4b4ab","#fffef8"],black:["#696d70","#303439","#0d1014","#252a30"]}).map(([k,v])=><linearGradient id={id+k} key={k} x2="1" y2=".7">{v.map((c,i)=><stop offset={i/(v.length-1)} stopColor={c} key={i}/>)}</linearGradient>)}
 <pattern id={id+"fins"} width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#111518"/><path d="M1 0V5" stroke="#52565a" strokeWidth="1.5"/></pattern>
 </defs>
 {kind==="gpu" && <g transform="translate(10 53) rotate(-10 240 100) skewX(6)">
 <path d="M13 22L40 0H439L460 26V190L436 209H24L12 195Z" fill="#090d10"/>
 <path d="M10 19L36 -6H437L458 17Z" fill={metal}/>
 <path d="M20 15L40 -1H428L445 15Z" fill={fins}/>
 <path d="M0 20H12V210H4V40H-9V31H0Z" fill={metal}/>
 <rect x="10" y="13" width="452" height="183" rx="19" fill={metal}/>
 <rect x="17" y="20" width="438" height="169" rx="14" fill={fins}/>
 <path d="M37 201H209V214H37Z" fill="#c8a14e"/>
 {times(51).map(i=><path key={i} d={`M${40+i*3.25} 204v10`} stroke="#554821"/>)}
 <path d="M141 17H331L246 102L331 192H141L226 102Z" fill="#12161a"/>
 <path d="M145 20L226 103L144 190M329 20L246 103L330 190" fill="none" stroke={metal} strokeWidth="13"/>
 {fan(104,105,81)}{fan(368,105,81)}
 <text x="237" y="58" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#eaece8">RTX</text>
 <text x="236" y="171" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#ecece9">{model.split(" ")[2]}</text>
 </g>}
 {kind==="cpu"&&<g transform="rotate(-12 260 150)">
 <rect x="150" y="40" width="220" height="220" rx="6" fill="#134c42" stroke="#082a22" strokeWidth="6"/>
 {times(12).map(i=><rect key={i} x={166+i*16} y="45" width="9" height="210" fill="#c4a457"/>)}
 <path d="M164 52H208V71H240V52H280V71H312V52H356V97H340V129H356V171H340V203H356V248H312V229H280V248H240V229H208V248H164V203H180V171H164V129H180V97H164Z" fill={metal} stroke="#65655e" strokeWidth="4"/>
 <rect x="186" y="78" width="148" height="144" rx="10" fill="#c9c8c2"/>
 <text x="260" y="151" fontWeight="900" fontSize="35" textAnchor="middle">RYZEN</text><text x="260" y="180" fontSize="17" textAnchor="middle">AMD {model.slice(6)}</text></g>}
 {kind==="motherboard"&&<g transform="rotate(-8 260 150)">
 <rect x="155" y="23" width="210" height="254" fill="#191c21"/>
 {times(24).map(i=><path key={i} d={`M160 ${32+i*10}h90l30 -24h78`} stroke="#42464b" fill="none"/>)}
 <path d="M150 31H210V149H150ZM216 30H301V60H216ZM293 193H359V256H293Z" fill={black}/>
 <rect x="224" y="70" width="70" height="69" fill={metal}/><rect x="233" y="78" width="51" height="53" fill="#1b2023"/>
 {times(4).map(i=><g key={i}><rect x={307+i*12} y="37" width="7" height="127" fill={fins} stroke="#666"/><rect x="171" y={166+i*25} width="115" height="10" fill={i?black:metal}/></g>)}
 <text x="164" y="92" fill="white" fontWeight="bold">MSI</text></g>}
 {["ram","ssd"].includes(kind)&&<g transform="rotate(-13 260 150)">{times(kind==="ram"?2:1).map(i=><g key={i} transform={`translate(${63+i*36} ${kind==="ssd"?97:51+i*89})`}>
 <rect width="357" height="104" rx="5" fill="#17191b"/><rect x="13" y="97" width="328" height="14" fill="#bd9851"/>
 <path d="M0 10H357V87H257L239 97H96L77 87H0Z" fill={black}/>
 <path d="M0 10H357" stroke={kind==="ssd"?"#fa5333":"#8de5ce"} strokeWidth="7"/>
 <text x="33" y="68" fill="white" fontWeight="900" fontStyle="italic" fontSize="34">{kind==="ssd"?"SAMSUNG":"FURY"}</text>
 <text x="268" y="66" fill="white" fontSize="18">{kind==="ssd"?model.slice(-3):"BEAST"}</text></g>)}</g>}
 {["psu","case","cooler"].includes(kind)&&<g transform="rotate(-7 260 150)">
 <path d="M140 64L195 26H367L384 224L335 268H140Z" fill={black}/>
 <rect x="140" y="64" width="196" height="204" rx="5" fill={kind==="case"?"#373c40":fins}/>
 {kind==="case"?times(16).map(i=><rect key={i} x={143+i*12} y="66" width="6" height="200" fill={model==="North"?"#b1825e":"#17191b"}/>):fan(238,165,90)}
 {kind==="psu"&&times(8).map(i=><circle key={i} cx="238" cy="165" r={25+i*9} fill="none" stroke="#888"/>)}</g>}
 </svg>
}
