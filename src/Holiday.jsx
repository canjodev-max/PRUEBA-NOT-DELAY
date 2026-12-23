export function Holiday() {
  return <svg aria-hidden="true" className="holiday" viewBox="0 0 400 110">
    <path d="M8 20 Q195 87 392 20" fill="none" stroke="#124e42" strokeWidth="3"/>
    {Array.from({length:13},(_,i)=>{
      const x=14+31*i, y=53-32*((i-6)/6)**2;
      return <g key={i} transform={`translate(${x} ${y}) rotate(${(i-6)*3})`}>
        <rect x="-4" width="8" height="8" rx="2" fill="#124e42"/>
        <ellipse cy="14" rx="6" ry="9" fill={['#e92032','#ffc01b','#16ab6b','#3263ce'][i%4]}/>
        <ellipse cx="-2" cy="12" rx="1.5" ry="3" fill="white" opacity=".85"/>
      </g>
    })}
    <g transform="translate(276 69) rotate(11)" strokeWidth="2" strokeLinejoin="round">
      <path fill="#eb2334" stroke="#b21b33" d="M0 23 Q8 -33 42 -29 Q64 -27 77 5 L53 -6 52 24Z"/>
      <path fill="#ba152d" d="M52 19 L42 14 52 -9Z"/>
      <g fill="white" stroke="#bcd3e2"><rect x="-7" y="17" width="66" height="16" rx="8"/><circle cx="76" cy="5" r="10"/></g>
    </g>
  </svg>;
}

export function Notdy() {
  return <svg aria-hidden="true" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="30" fill="#172e6b" stroke="#fff" strokeWidth="3"/>
    <path d="M32 22V12" stroke="#fff" strokeWidth="3"/>
    <circle cx="32" cy="12" r="4" fill="#ffcb28"/>
    <path d="M23 20H41Q53 20 53 32V36Q53 47 41 47H31L20 54V46Q11 45 11 34Q11 20 23 20" fill="#fff"/>
    <rect x="16" y="25" width="32" height="17" rx="8" fill="#173575"/>
    <g fill="#65efc0"><rect x="23" y="29" width="4" height="9" rx="2"/><rect x="37" y="29" width="4" height="9" rx="2"/></g>
    <path d="M51 6L53 13 60 15 53 17 51 24 49 17 42 15 49 13Z" fill="#ffca1a"/>
  </svg>;
}
