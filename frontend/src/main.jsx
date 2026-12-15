import {useState, useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import '@fontsource-variable/manrope';
import './style.css';
import {request, readSession, saveSession, SESSION_KEY} from './api';
import Auth from './Auth';
import Workspace from './Workspace';

function App() {
  const [session,setSession] = useState(readSession);
  const [notice,setNotice] = useState('');
  const [demo,setDemo] = useState(false);
  function end(message='') {
    try { saveSession(null); } finally {setSession(null);setNotice(message);}
  }
  useEffect(()=>{
    request('/config').then(c=>setDemo(!!c.demo)).catch(()=>{});
    const refresh = e=>{ if(e.key===SESSION_KEY || e.key===null) setSession(readSession()); };
    window.addEventListener('storage',refresh);
    return ()=>window.removeEventListener('storage',refresh);
  },[]);
  useEffect(()=>{
    if (!session) return;
    const expire = ()=>end('Tu sesión terminó. Ingresa de nuevo para continuar.');
    const listener = e=>{if(e.detail===session.token) expire();};
    const timer = setTimeout(expire, Math.max(0, Date.parse(session.expira)-Date.now()));
    window.addEventListener('campus:expired',listener);
    return ()=>{clearTimeout(timer);window.removeEventListener('campus:expired',listener);};
  },[session]);
  if (!session) return <Auth demo={demo} notice={notice}
    onLogin={data=>{saveSession(data);setSession(data);setNotice('');}}/>;
  return <Workspace key={session.token} session={session} demo={demo} logout={()=>end()}/>;
}
createRoot(document.getElementById('root')).render(<App/>);
