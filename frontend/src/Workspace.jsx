import {useEffect, useMemo, useRef, useState} from 'react';
import {
  UsersRound,ChartNoAxesColumn,ChevronDown,ChevronLeft,ChevronRight,
  ArrowUpDown,ArrowUp,ArrowDown,LogOut,Search,Download,Plus,Pencil,Trash2,
  CircleCheck,BookOpen,GraduationCap,X,RotateCw,Database,SlidersHorizontal,ArrowRight
} from 'lucide-react';
import {Brand, Loading, ErrorBox} from './Shared';
import Panorama from './Panorama';
import Editor from './Editor';
import {studentApi} from './api';
import {initials, tone, counts, select, download, normalize} from './records';

function Header({user, demo, logout, view, change}) {
  const [open,setOpen] = useState(false);
  const menu=useRef(null);
  useEffect(()=>{
    const outside = e=>{if (!menu.current.contains(e.target)) setOpen(false);};
    const escape = e=>{if(e.key==='Escape') setOpen(false);};
    document.addEventListener('pointerdown',outside);
    document.addEventListener('keydown',escape);
    return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
  },[]);
  return <header className="topbar"><div className="wrap bar">
    <Brand/>
    <nav aria-label="Secciones">
      {['Estudiantes','Estadísticas'].map((label,i)=>
        <button key={label} aria-current={view===i?'page':undefined} onClick={()=>change(i)}>
          {i?<ChartNoAxesColumn/>:<UsersRound/>}{label}
        </button>)}
    </nav>
    {demo && <span className="badge">Demo</span>}
    <div className="profile" ref={menu}>
      <button className="account" type="button" aria-expanded={open} aria-label="Mi cuenta" onClick={()=>setOpen(!open)}>
        <span className="avatar tone0">{initials(user.nombre)}</span><b>{user.nombre}</b><ChevronDown size={16}/>
      </button>
      {open && <div className="menu">
        <b>{user.nombre}</b><span>{user.correo}</span>
        <small><Database size={14}/>{demo?'Demo temporal · H2':'Base de datos · MySQL'}</small>
        <button onClick={logout}><LogOut size={17}/>Cerrar sesión</button>
      </div>}
    </div>
  </div></header>;
}

function Hero({view, total, num}) {
  return <div className="hero">
    <Panorama compact/>
    <div className="hero-text">
      <h1>{view?'Estadísticas':'Directorio estudiantil'}</h1>
      <div className="metrics">
        <span><UsersRound/>{total} estudiante{total===1?'':'s'}</span>
        <span><BookOpen/>{num} carrera{num===1?'':'s'}</span>
      </div>
    </div>
  </div>;
}

function Stats({groups,total,choose}) {
  const colors=['#6552de','#27a198','#ee9663','#508ade','#cf6e9f','#259abe','#bea22b'];
  let accu=0;
  const slices = groups.map(({count},i)=>{
    const start = accu;
    accu += count*100/total;
    return colors[i%7]+' '+start+'% '+accu+'%';
  });
  return <section className="box stats">
    <div>
      <h2>Estudiantes por carrera</h2>
      <p>Selecciona una carrera para consultar su listado.</p>
      <div className="donut" role="img" aria-label={total+' estudiantes en '+groups.length+' carreras'}
        style={{background:'conic-gradient('+slices.join(',')+')'}}>
        <div><strong>{total}</strong><span>{total===1?'Estudiante':'Estudiantes'}</span></div>
      </div>
    </div>
    <div className="ranking">{groups.map((g,i)=><button key={g.key} onClick={()=>choose(g.key)}>
      <i style={{background:colors[i%7]}}/><b>{g.name}</b>
      <span>{(100*g.count/total).toLocaleString('es-PE',{maximumFractionDigits:1})} %</span>
      <strong>{g.count}</strong><ArrowRight size={16}/>
    </button>)}</div>
  </section>;
}

function Directory({groups, rows, sort, setSort, act, page, go}) {
  const pages = Math.ceil(rows.length/7);
  const start=(page-1)*7;
  const cols = [['apellidos','Estudiante'],['codigo','Código'],['dni','DNI'],['carreraProfesional','Carrera profesional']];
  const first = Math.max(1,Math.min(pages-2,page-1));
  const numbers = Array.from({length:Math.min(3,pages)},(_,i)=>first+i);
  return <>
    <table>
      <thead><tr>
        {cols.map(([key,label])=>{
          const active=sort?.key===key;
          return <th key={key} scope="col" aria-sort={!active?'none':sort.direction===1?'ascending':'descending'}>
            <button onClick={()=>setSort({key,direction:active?-sort.direction:1})}>
              {label}{!active?<ArrowUpDown/>:sort.direction===1?<ArrowUp/>:<ArrowDown/>}
            </button>
          </th>;
        })}
        <th scope="col">Acciones</th>
      </tr></thead>
      <tbody>{rows.slice(start,start+7).map(s=>{
        const name=s.nombres+' '+s.apellidos;
        const color=groups.findIndex(g=>g.key===normalize(s.carreraProfesional))%7;
        return <tr key={s.id}>
          <td className="student"><div className="identity">
            <span className={'avatar tone'+tone(name)}>{s.nombres[0]+s.apellidos[0]}</span>
            <div><strong>{name}</strong><span>{s.correo}</span></div>
          </div></td>
          <td className="code" data-label="Código">{s.codigo}</td>
          <td className="dni" data-label="DNI">{s.dni}</td>
          <td className="career"><span className={'tag tone'+color}>{s.carreraProfesional}</span></td>
          <td className="actions"><div>
            <button className="icon" title="Editar" aria-label={'Editar a '+name} onClick={()=>act({kind:'edit',row:s})}><Pencil/></button>
            <button className="icon del" title="Eliminar" aria-label={'Eliminar a '+name} onClick={()=>act({kind:'remove',row:s})}><Trash2/></button>
          </div></td>
        </tr>;
      })}</tbody>
    </table>
    <div className="pages">
      <span>{start+1}–{Math.min(start+7,rows.length)} de {rows.length} {rows.length===1?'estudiante':'estudiantes'}</span>
      <div><button className="icon" aria-label="Página anterior" disabled={page===1} onClick={()=>go(page-1)}><ChevronLeft/></button>
        {numbers.map(p=><button key={p} className="icon" aria-label={'Página '+p} aria-current={page===p?'page':undefined} onClick={()=>go(p)}>{p}</button>)}
        <button className="icon" aria-label="Página siguiente" disabled={page===pages} onClick={()=>go(page+1)}><ChevronRight/></button>
      </div>
    </div>
  </>;
}

export default function Workspace({session,demo,logout}) {
  const api = useMemo(()=>studentApi(session.token),[session.token]);
  const [rows,setRows] = useState([]);
  const [loading,setLoading] = useState(true);
  const [failure,setFailure] = useState('');
  const [refresh,setRefresh] = useState(0);
  const [view,setView] = useState(0);
  const [action,act] = useState(null);
  const [page,go] = useState(1);
  const [query,setQuery] = useState('');
  const [career,setCareer] = useState('');
  const [sort,setSort] = useState(null);
  const [toast,notify] = useState('');
  const [busyExport,setExport] = useState(false);
  const search=useRef(null);
  const groups=useMemo(()=>counts(rows),[rows]);
  const results=useMemo(()=>select(rows,query,career,sort),[rows,query,career,sort]);
  const current = Math.min(page,Math.max(1,Math.ceil(results.length/7)));
  useEffect(()=>{
    const controller = new AbortController();
    setLoading(true);setFailure('');
    api.list(controller.signal).then(setRows)
      .catch(e=>{if(e.name!=='AbortError') setFailure(e.message);})
      .finally(()=>{if(!controller.signal.aborted) setLoading(false);});
    return ()=>controller.abort();
  },[api,refresh]);
  useEffect(()=>{
    if (!toast) return;
    const tick=setTimeout(()=>notify(''),3400);
    return ()=>clearTimeout(tick);
  },[toast]);
  useEffect(()=>{
    function shortcut(e) {
      if (!action && !view && (e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k') {
        e.preventDefault(); search.current?.focus();
      }
    }
    window.addEventListener('keydown',shortcut);
    return ()=>window.removeEventListener('keydown',shortcut);
  },[view,action]);

  function reset(c='') {
    go(1); setQuery(''); setCareer(c);setSort(null);
  }
  function complete(data,message) {
    switch(action.kind) {
      case 'examples': setRows(data);reset();break;
      case 'create': setRows([data,...rows]);reset();setView(0);break;
      case 'edit': {
        const next=rows.map(r=>r.id===data.id?data:r);
        setRows(next);
        if (!select([data],query,career,sort).length) reset();
        break;
      }
      case 'remove': {
        const next=rows.filter(r=>r.id!==data.id);
        setRows(next);
        if (!select(next,query,career,sort).length) reset();
        break;
      }
    }
    act(null);notify(message);
  }
  function exportRows() {
    setExport(true);
    try {download(results);notify('CSV generado con '+results.length+' registros.');}
    finally {setExport(false);}
  }
  return <>
    <Header user={session.usuario} view={view} change={setView} logout={logout} demo={demo}/>
    <main className="wrap panel">
      <Hero view={view} total={rows.length} num={groups.length}/>
      {loading?<div className="box state" role="status"><Loading/>Cargando directorio…</div>
        :failure?<div className="box state"><ErrorBox>{failure}</ErrorBox><button className="btn secondary" onClick={()=>setRefresh(refresh+1)}><RotateCw size={16}/> Reintentar</button></div>
        :view && rows.length?<Stats total={rows.length} groups={groups} choose={c=>{reset(c);setView(0);}}/>
        :<section className="box list" aria-label="Directorio de estudiantes">
          <div className="toolbar">
            <div className="search">
              <Search size={18}/>
              <input ref={search} aria-label="Buscar estudiantes" value={query} placeholder="Buscar nombre, código o DNI" onChange={e=>{setQuery(e.target.value);go(1);}}/>
              {query?<button className="icon" aria-label="Borrar búsqueda" onClick={()=>{setQuery('');go(1);}}><X/></button>:<kbd>Ctrl K</kbd>}
            </div>
            <div className={'filter'+(career?' filtered':'')}>
              <SlidersHorizontal size={16}/>
              <select aria-label="Filtrar por carrera" value={career} onChange={e=>{setCareer(e.target.value);go(1);}}>
                <option value="">Todas las carreras</option>
                {[...groups].sort((a,b)=>a.name.localeCompare(b.name,'es')).map(g=><option key={g.key} value={g.key}>{g.name}</option>)}
              </select>
              <ChevronDown size={15}/>
            </div>
            <button className="btn secondary export" disabled={!results.length||busyExport} onClick={exportRows}
              title="Descargar resultados en CSV" aria-label="Exportar CSV"><Download size={17}/><span>Exportar</span></button>
            <button className="btn primary add" onClick={()=>act({kind:'create'})}><Plus size={19}/>Nuevo estudiante</button>
          </div>
          {!rows.length?<div className="state">
            <div className="symbol"><GraduationCap/></div>
            <h2>Tu directorio está vacío</h2>
            <p>Registra a tu primer estudiante o prueba con datos ficticios.</p>
            <button className="link" onClick={()=>act({kind:'examples'})}>Cargar 18 ejemplos</button>
          </div>:results.length?<Directory groups={groups} rows={results} page={current} go={go} sort={sort}
              setSort={s=>{setSort(s);go(1);}} act={act}/>
            :<div className="state"><Search/><h2>Sin coincidencias</h2><button className="link" onClick={()=>reset()}>Limpiar filtros</button></div>}
        </section>}
    </main>
    {action && <Editor action={action} options={groups} api={api} close={()=>act(null)} complete={complete}/>}
    {toast && <div role="status" className="toast"><CircleCheck/>{toast}<button className="icon" aria-label="Cerrar aviso" onClick={()=>notify('')}><X/></button></div>}
  </>;
}
