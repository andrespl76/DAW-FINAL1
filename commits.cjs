/**
 * Guardar avances reales de un proyecto de clase, de forma local.
 * Usar desde la raíz: node commits.cjs
 * No altera el reloj ni publica nada. Ctrl+C para detener.
 */
const {spawnSync} = require('node:child_process');
const {existsSync, realpathSync} = require('node:fs');
const {createInterface} = require('node:readline');
const path = require('node:path');

const PERIOD = 300_000;
const ignored = /(^|\/)(?:node_modules|vendor|dist|build|target|\.idea|\.vscode|\.gradle|\.m2|\.venv|data|coverage|\.git|\.env(?:\..*)?|[^/]*\.(?:pem|key|p12|jks|pfx|log|db|zip|jar|class|exe|bak|dump)|id_rsa.*|credentials.*|secrets?.*|application-local\..*|\.DS_Store)(?:\/|$)/i;
const time = (date = new Date()) => date.toLocaleTimeString('es-PE', {hour12:false});
function run(...args) {
  return spawnSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024,windowsHide:true});
}
function git(...args) {
  const r = run(...args);
  if (r.error || r.status !== 0) throw Error(r.error?.message || r.stderr || r.stdout);
  return r.stdout.trimEnd();
}
const files = (...args) => git(...args,'-z').split('\0').filter(Boolean);
function start() {
  if (run('--version').status !== 0) throw Error('Instala Git y vuelve a abrir la terminal.');
  const parent = run('rev-parse','--show-toplevel');
  if (parent.status !== 0) {
    if (!['pom.xml','src','frontend','backend','package.json','index.html','build.gradle'].some(f=>existsSync(f))) {
      throw Error('Copia el programa a la carpeta principal de tu proyecto y ejecútalo allí.');
    }
    git('init','-b','main');
  }
  if (realpathSync(git('rev-parse','--show-toplevel')) !== realpathSync('.')) {
    throw Error('Inicia el programa en la raíz del repositorio para evitar incluir carpetas ajenas.');
  }
  for (const k of ['name','email']) {
    if (!run('config','--get','user.'+k).stdout?.trim()) {
      throw Error('Configura tu identidad real con git config user.name "Tu nombre" y git config user.email "tu@correo".');
    }
  }
  console.log('Carpeta:',process.cwd());
  console.log('Autor:',git('config','user.name'), '<'+git('config','user.email')+'>');
  console.log('Revisión local cada 5 minutos. Cierra con Ctrl+C. No se hace push.');
  console.log('Escribe el mensaje del próximo commit y pulsa Enter o deja que se usen los nombres de archivo.');
  let summary = '';
  const terminal = createInterface({input:process.stdin,output:process.stdout});
  terminal.on('line',str => { summary=str.trim().slice(0,160); console.log('Siguiente mensaje:',summary || 'automático'); });
  function checkpoint() {
    try {
      if (['MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-merge','rebase-apply'].some(x=>existsSync(git('rev-parse','--git-path',x))) ||
          files('diff','--name-only','--diff-filter=U').length) {
        throw Error('Hay una operación Git pendiente. Termínala antes de continuar.');
      }
      const staged = files('diff','--name-only','--cached');
      if (staged.length) throw Error('Hay cambios preparados manualmente. Haz tu commit manual y el temporizador continuará.');
      const candidates = [...new Set(files('ls-files','--modified','--deleted','--others','--exclude-standard'))]
        .filter(f=>!ignored.test(f) && !/^(commits\.cjs|INICIAR_COMMITS\.cmd)$/i.test(f));
      if (!candidates.length) return console.log(time(),'Sin cambios nuevos. Se omite este intervalo.');
      // Comprobar los cambios antes de preparar los archivos.
      for (const f of candidates) {
        if (!existsSync(f)) continue;
        const fs=require('node:fs');
        const st=fs.lstatSync(f);
        if (!st.isFile() || st.size>5_000_000) throw Error('Revisa manualmente: '+f);
        const body=fs.readFileSync(f,'utf8');
        const rawSecret = /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/.test(body);
        const configSecret = /\.(properties|ya?ml|conf|ini|toml)$/i.test(f) &&
          /^[ \t]*[\w.-]*(?:password|jwt[_.-]?secret|api[_-]?key)[ \t]*[:=][ \t]*["']?[\w+/=.-]{8,}/im.test(body);
        const literalSecret = /\b(?:password|jwt[_.-]?secret|api[_-]?key)\s*[:=]\s*["'][^"'\s$]{8,}["']/i.test(body);
        if (rawSecret || configSecret || literalSecret) {
          throw Error('Posible secreto. Revisa '+f+' o exclúyelo con .gitignore.');
        }
      }
      git('--literal-pathspecs','add','-A','--',...candidates);
      const changed = files('diff','--cached','--name-only');
      if (!changed.length) return console.log(time(),'Sin diferencias.');
      const first = changed.slice(0,3).map(f=>path.basename(f)).join(', ');
      const msg = summary || 'avance: actualizar '+first+(changed.length>3?' y otros '+(changed.length-3):'');
      console.log(time(),git('commit','-m',msg));
      summary='';
      console.log('Último commit:',git('log','-1','--format=%h %ad %s','--date=iso-local'));
    } catch (e) { console.error(time(), e.message); }
  }
  if (run('rev-parse','--verify','HEAD').status !== 0) checkpoint();
  const tick=()=>{
    console.log('Próxima revisión:',time(new Date(Date.now()+PERIOD)));
    setTimeout(()=>{ checkpoint(); tick(); }, PERIOD);
  };
  tick();
}
if (require.main===module) { try { start(); } catch(e) { console.error(e.message); process.exitCode=1; } }
