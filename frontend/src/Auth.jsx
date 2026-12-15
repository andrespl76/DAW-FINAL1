import {useState} from 'react';
import {ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound, MapPin, Play, GraduationCap} from 'lucide-react';
import {Brand, Field, Loading, ErrorBox} from './Shared';
import {login, register} from './api';
import {clean, nameOK, emailOK} from './records';
import Panorama from './Panorama';

export default function Auth({onLogin, demo, notice}) {
  const [create,setCreate] = useState(false);
  const [visible,setVisible] = useState(false);
  const [busy,setBusy] = useState('');
  const [error,setError] = useState('');
  const [errors,setErrors] = useState({});
  const [form,setForm] = useState({nombre:'', correo:'', password:'', confirm:''});
  function change(name,value) {
    setForm({...form,[name]:value});
    setError(''); setErrors({...errors,[name]:null});
  }
  function switchMode() {
    setCreate(!create);
    setForm({...form,password:'',confirm:''});
    setVisible(false); setErrors({}); setError('');
  }
  async function submit(event, example=false) {
    event.preventDefault();
    if (busy) return;
    const correo=example?'demo@example.org':form.correo.trim();
    const password=example?'campus-demo':form.password;
    const nombre=clean(form.nombre);
    const invalid = {};
    if (create && !nameOK(nombre)) invalid.nombre='Escribe tu nombre y apellido.';
    if (!emailOK(correo)) invalid.correo='Escribe un correo válido.';
    if (!password.trim()) invalid.password='Ingresa tu contraseña.';
    else if (create && (password.length<8 || new TextEncoder().encode(password).length>72))
      invalid.password='Usa al menos 8 caracteres y hasta 72 bytes.';
    if (create && form.confirm!==password) invalid.confirm='Las contraseñas no coinciden.';
    setError(''); setErrors(invalid);
    if (Object.keys(invalid).length) {
      document.getElementById(Object.keys(invalid)[0])?.focus();
      return;
    }
    setBusy(example?'demo':'submit');
    try {
      if (create) await register({nombre,correo,password});
      const session = await login({correo,password});
      onLogin(session);
    } catch (e) {
      if (Object.keys(e.fields || {}).length) setErrors(e.fields);
      else setError(e.message);
    } finally {setBusy('');}
  }
  const props = name=>({name,value:form[name],onChange:change,error:errors[name],disabled:!!busy});
  return <main className="auth">
    <section className="cover">
      <Panorama/>
      <Brand/>
      <div className="cover-copy">
        <h1>Directorio<br/><em>estudiantil.</em></h1>
        <p>Universidad Nacional del Centro del Perú</p>
      </div>
      <div className="place"><MapPin size={16}/> Huancayo, Perú</div>
    </section>
    <section className="entry">
      <div className="auth-form">
        <h2>{create?'Crear cuenta':'Iniciar sesión'}</h2>
        <p>{create?'Regístrate para gestionar tu directorio.':'Ingresa a tu espacio de gestión académica.'}</p>
        {notice && !create && <div className="notice" role="status">{notice}</div>}
        <form noValidate onSubmit={submit}>
          {create && <Field {...props('nombre')} label="Nombre y apellido" icon={UserRound} placeholder="Tu nombre completo" autoComplete="name" maxLength={90}/>}
          <Field {...props('correo')} label="Correo electrónico" icon={Mail} placeholder="nombre@uncp.edu.pe" type="email" autoComplete="email" maxLength={150}/>
          <Field {...props('password')} label="Contraseña" icon={LockKeyhole} placeholder={create?'Mínimo 8 caracteres':'Tu contraseña'}
            type={visible?'text':'password'} maxLength={72} autoComplete={create?'new-password':'current-password'}
            after={<button type="button" className="icon" aria-label={visible?'Ocultar contraseña':'Mostrar contraseña'} aria-pressed={visible} onClick={()=>setVisible(!visible)}>
              {visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>}/>
          {create && <Field {...props('confirm')} label="Confirmar contraseña" type={visible?'text':'password'} icon={LockKeyhole}
            placeholder="Repite tu contraseña" maxLength={72} autoComplete="new-password"/>}
          <ErrorBox>{error}</ErrorBox>
          <button className="btn primary" type="submit" disabled={!!busy}>
            {busy==='submit'?<Loading/>:<>{create?'Crear cuenta':'Iniciar sesión'} <ArrowRight size={19}/></>}
          </button>
        </form>
        <div className="switch">{create?'¿Ya tienes una cuenta?':'¿Aún no tienes cuenta?'}{' '}
          <button type="button" className="link" onClick={switchMode} disabled={!!busy}>{create?'Inicia sesión':'Crear cuenta'}</button>
        </div>
        {demo && !create && <div className="demo-access">
          <button className="btn secondary" disabled={!!busy} onClick={e=>submit(e,true)}>
            {busy==='demo'?<Loading/>:<><Play size={16}/> Explorar la demo</>}
          </button><p>Datos ficticios que se reinician al cerrar el servidor.</p>
        </div>}
      </div>
      <div className="entry-foot"><GraduationCap size={19}/> Facultad de Ingeniería de Sistemas</div>
    </section>
  </main>;
}
