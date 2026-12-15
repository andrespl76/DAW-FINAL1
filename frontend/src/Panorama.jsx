// Paisaje vectorial. La portada y la cabecera comparten la misma escena
// y eligen un encuadre distinto para cada formato.
import {memo, useId} from 'react';

const range = n => Array.from({length:n},(_,i)=>i);
function Panorama({compact=false}) {
  const key = useId().replace(/[^a-z0-9]/ig,'');
  const id = name => key+name;
  const url = name => 'url(#'+id(name)+')';
  const group = (name, x, y, k=1, fill) =>
    <use href={'#'+id(name)} transform={`translate(${x} ${y}) scale(${k})`} fill={fill}/>;
  const pineLine = (x,y,n,step,size,fill) => range(n).map(i =>
    <g key={i}>{group('pine',x+i*step,y+Math.cos(i*4)*7,size*(.57+.39*Math.cos(12+i*7.8)),fill)}</g>
  );
  return <svg className="panorama" aria-hidden="true"
     viewBox={compact?'0 375 800 349':'0 0 800 810'} preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#342578"/><stop offset=".28" stopColor="#5748bb"/>
        <stop offset=".47" stopColor="#a699ea"/><stop offset=".61" stopColor="#ffb299"/>
        <stop offset=".69" stopColor="#ffdb9d"/><stop offset="1" stopColor="#c791eb"/>
      </linearGradient>
      <radialGradient id={id('haze')}>
        <stop stopColor="#ffd886" stopOpacity=".92"/><stop offset=".48" stopColor="#ffb58c" stopOpacity=".6"/>
        <stop offset="1" stopColor="#ffadaa" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={id('sun')} x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#fffada"/><stop offset="1" stopColor="#ffcf8e"/>
      </linearGradient>
      <linearGradient id={id('mount')} x1="0" x2=".12" y1="0" y2="1">
        <stop stopColor="#7165c2"/><stop offset="1" stopColor="#bb8cd0"/>
      </linearGradient>
      <linearGradient id={id('steps')} x1="0" x2="1" y1="0" y2="0">
        <stop stopColor="#8170c6"/><stop offset=".8" stopColor="#ffcbc0"/>
      </linearGradient>
      <path id={id('pine')} d="M0 0l-2-21 -22 3 13-16 -9 2 13-21 -9 3 13-25 -6 2 9-26 10 28 -6-2 12 25 -9-4 14 21 -9-2 13 17 -22-5L3 0Z"/>
      <g id={id('tree')}>
        <path d="M-2 0v-30h4V0" fill="#342360"/>
        <path d="M-7-10Q-26-12-17-40 -10-74 0-72T17-38Q26-8-7-10Z"/>
        <path d="M-4-70Q13-57 6-11Q29-12 14-50Q6-78-4-70" fill="#27184d" opacity=".32"/>
      </g>
      <g id={id('lamp')}>
        <path d="M0 0v-42" stroke="#352359" strokeWidth="2.4"/>
        <circle cy="-45" r="12" fill="#ffb76b" opacity=".15"/><circle cy="-45" r="4.5" fill="#fff1ac"/>
      </g>
      <g id={id('window')}>
        <path d="M0 24V5a5 5 0 0 1 10 0v19Z" fill="#544484"/>
        <path d="M2 23V7h6v16Z" fill="#ffcc96"/><path d="M5 7v16M2 13h6" stroke="#a6688b"/>
      </g>
      <g id={id('wing')}>
        <path d="M0 0h169v83H0Z" fill="#c98eac"/>
        <path d="M0 6h169v3H0zm0 34h169v4H0zm0 38h169v7H0Z" fill="#965f9d"/>
        <path d="M-5 2h180L156-15H13Z" fill="#493477"/>
        <path d="M-4 3h177" stroke="#ffd69f" strokeWidth="4"/>
        {range(8).map(i=><g key={i}>{group('window',8+20*i,11)}{group('window',8+20*i,49)}</g>)}
      </g>
      <g id={id('pillar')}>
        <path fill="#ab72a0" d="M-7 0H7l2 78H-9Z"/>
        <path fill="#ffe0b5" d="M-3 0H7l2 78H-4Z"/>
        <path fill="#efae9c" d="M-10 0h20v5h-20zm-1 75h22v6h-22Z"/>
      </g>
    </defs>
    <path fill={url('sky')} d="M0 0H800V810H0Z"/>
    {range(85).map(i=><circle key={i} cx={(i*6331)%800} cy={(i*i*87)%400} r={.5+i%5/5} fill="#fff" opacity={.15+(i%7)/12}/>)}
    <circle cx="539" cy="486" r="300" fill={url('haze')}/>
    <g fill="none" stroke="#ffe0c8" opacity=".36">
      {[112,160,227].map(r=><circle key={r} cx="539" cy="486" r={r}/>)}
    </g>
    <circle cx="539" cy="486" r="84" fill={url('sun')}/>
    <path d="M0 381q85-5 131-4l57 4h109l52 6H0Zm560 35h88l76-6h76v10H600Zm-156 52h75l42 3H352Z" fill="#ffdaae" opacity=".5"/>
    <g stroke="#392766" strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M360 411q8-1 14 5 5-10 15-12M401 387q7 1 11 5 4-8 12-8M437 417q5-1 11 4 3-6 9-7M608 356q5 0 10 6 6-9 14-9"/>
    </g>
    <path d="M0 438 92 481 131 454 230 510 346 445 374 464 397 455 457 495 490 482 530 517 658 424 702 459 760 419 800 424V680H0" fill="#db90ac"/>
    <path d="m254 502 92-57 28 19 23-9 41 27-41-19-27 11-23-14-6 27-6-17Z" fill="#f6bfa5"/>
    <path d="M0 404 67 438 89 431 163 472 230 416 252 433 279 425 339 480 362 477 407 517 489 550 558 514 616 473 659 462 708 408 736 428 766 394 800 426V760H0Z" fill={url('mount')}/>
    <path d="m130 496 100-80 22 17 27-8 60 55-47-29-17 4 5-21-30 13-18-15-9 39-14-20Z M616 473l43-11 49-54 28 20 30-34 34 32-34-14-12 22-28 8-13-19-17 34-5-12Z" fill="#ffd0c0"/>
    <path d="M0 472 82 499 107 492 239 551 300 531 385 556 461 565 525 551 609 521 651 517 738 469 800 459V800H0Z" fill="#7a60b7"/>
    <path d="M0 492 61 511 106 506 196 562 289 587 476 603 599 553 656 559 721 529 800 493V810H0Z" fill="#554795"/>
    <g fill="#ffc780" opacity=".8">{range(66).map(i=><rect key={i} x={(i*173)%800} y={586+i*i%49} width="3" height="1.7"/>)}</g>
    <path d="M0 554Q164 624 351 646T800 572V810H0Z" fill="#423482"/>
    {pineLine(0,676,44,19,.94,'#463780')}
    <g transform="translate(388 0)">
      {group('wing',-227,595)}{group('wing',58,595)}
      <path fill="#402b74" d="M-89 682V573H90V682Z"/>
      <path fill="#634078" d="M-55 677v-52q0-55 55-55t55 55v52"/>
      <path fill="#ffc38e" d="M-20 677v-43a20 20 0 0 1 40 0v43"/>
      <path d="M0 615v64M-19 636h39" stroke="#835884" strokeWidth="3"/>
      {[-78,-52,-29,29,52,78].map(x=><g key={x}>{group('pillar',x,592)}</g>)}
      <path d="M-107 582 0 525 107 582V595H-107Z" fill="#fbb78e"/>
      <path d="M-94 581 0 535 94 581Z" fill="#845083"/>
      <path d="m-111 580 111-58 111 58" fill="none" stroke="#3a2a68" strokeWidth="8"/>
      <path d="M-107 584h214" stroke="#ffe2a5" strokeWidth="5"/>
      <circle cy="562" r="14" fill="#ffe8ad"/>
      <path d="M0 553v9l6 4" fill="none" stroke="#764f7d" strokeWidth="3" strokeLinecap="round"/>
      <path d="M0 522v-49" stroke="#432565" strokeWidth="2.8"/>
      <path d="M1 476q14-9 37 0v21q-22-9-37 0" fill="#f56b71"/>
      <path d="M14 472q6-1 12 0v21q-6-1-12 0" fill="#ffecce"/>
      {range(6).map(i=><rect key={i} y={673+5*i} x={-100-6*i} height="5" width={200+i*12} fill={i%2?'#91659c':url('steps')}/>)}
    </g>
    <path d="M0 660Q198 687 310 682L249 720 0 758ZM800 647Q639 690 488 682L552 718 800 756Z" fill="#342569"/>
    {[116,160,211,265,514,566,624,678].map((x,i)=><g key={x}>{group('tree',x,691,.78+(i%3)*.23,'#393074')}</g>)}
    <path d="M0 683q240-8 320 27h152q139-31 328-42v142H0Z" fill="#2c205f"/>
    <path d="M307 702h163l228 108H80Z" fill="#5a427e"/>
    <path d="M343 702h102l99 108H226Z" fill="#bc7a98" opacity=".68"/>
    <path d="M0 735q228-30 285 22L180 810H0Zm800-22q-239-10-296 29L625 810h175Z" fill="#21174e"/>
    {group('lamp',259,730,1.1)}{group('lamp',522,730,1.1)}
    {group('lamp',298,710,.74)}{group('lamp',478,710,.74)}
    {[[35,728,3.1],[87,743,2.55],[121,766,1.54],[173,757,1.23],[614,745,1.17],[677,758,2.1],[735,713,2.92],[796,757,3.8]].map(([x,y,k])=><g key={x}>{group('pine',x,y,k,'#241a53')}</g>)}
    {pineLine(0,819,14,17,1.22,'#191442')}{pineLine(579,820,15,17,1.2,'#191442')}
  </svg>;
}
export default memo(Panorama);
