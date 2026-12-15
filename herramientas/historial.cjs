// Lee el historial local. No cambia commits, ramas ni archivos.
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const minute = 60;
const interval = 5 * minute;

function showTime(seconds) {
  const sign = seconds < 0 ? '-' : '';
  const n = Math.abs(seconds);
  return sign + Math.floor(n/minute) + ' min ' + String(n%minute).padStart(2,'0') + ' s';
}
function loadHistory() {
  if (!fs.existsSync(path.join(root,'.git'))) throw Error('Falta .git. Extrae el proyecto completo o recupera el repositorio desde el archivo bundle.');
  const raw = execFileSync('git',[
    'log','HEAD','--reverse','--format=%h%x1f%ct%x1f%cI%x1f%an%x1f%s'
  ],{cwd:root,encoding:'utf8'});
  let last;
  return raw.trimEnd().split('\n').filter(Boolean).map((line,i)=>{
    const [hash,stamp,iso,author,...parts] = line.split('\x1f');
    const seconds = last===undefined?null:Number(stamp)-last;
    last=Number(stamp);
    return {n:i+1, hash, date:iso, author, seconds, title:parts.join(' ')};
  });
}
try {
  const changes = loadHistory();
  const equal = changes.filter(c=>c.seconds===interval).length;
  const total = Math.max(0,changes.length-1);
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({count:changes.length, intervalSeconds:interval, matching:equal, total,changes},null,2));
  } else {
    console.log('\nCAMPUS UNCP  /  Historial local de Git\n');
    for (const item of changes) {
      const elapsed=item.seconds===null?'Inicio':showTime(item.seconds)+(item.seconds===interval?'':'  (revisar intervalo)');
      console.log(String(item.n).padStart(2,'0')+'  '+item.hash+'  '+item.date.replace('T',' ')+'   '+elapsed);
      console.log('    '+item.author+'  /  '+item.title+'\n');
    }
    console.log('Commits registrados: '+changes.length+'  |  Mínimo solicitado: 10');
    console.log('Intervalos de cinco minutos exactos: '+equal+' de '+total);
    console.log('Autores: '+[...new Set(changes.map(c=>c.author))].join(', '));
    console.log('El informe muestra fechas de commit. No verifica la participación en pareja.');
  }
} catch (e) {
  console.error(e.code==='ENOENT'?'Instala Git y abre de nuevo el proyecto.':e.message);
  process.exitCode=1;
}
