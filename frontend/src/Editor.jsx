import {useState} from 'react';
import {Trash2, UserRoundPlus, Pencil, Check, Database} from 'lucide-react';
import {Field, Dialog, Loading, ErrorBox} from './Shared';
import {fields, careers, validate, prepare} from './records';

export default function Editor({action, api, close, complete, options}) {
  const {kind, row} = action;
  const edit = kind==='edit', remove = kind==='remove', examples = kind==='examples';
  const title = remove?'Eliminar estudiante':examples?'Cargar ejemplos':edit?'Editar estudiante':'Nuevo estudiante';
  const [draft,setDraft] = useState(()=>Object.fromEntries(fields.map(f=>[f,row?.[f]||''])));
  const [errors,setErrors] = useState({});
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  function change(name,value) {
    setMessage(''); setErrors({...errors,[name]:null});
    setDraft({...draft,[name]:name==='codigo'?value.toUpperCase():value});
  }
  function invalid(map) {
    setErrors(map);
    document.getElementById(Object.keys(map)[0])?.focus();
  }
  async function save(e) {
    e.preventDefault();
    if (busy) return;
    const payload=prepare(draft);
    if (!remove && !examples) {
      const map=validate(payload);
      if (Object.keys(map).length) return invalid(map);
    }
    setBusy(true);setMessage('');
    try {
      if (examples) complete(await api.examples(),'Se cargaron los datos de ejemplo.');
      else if (remove) {
        await api.remove(row.id);
        complete(row,'Estudiante eliminado.');
      } else if (edit) complete(await api.update(row.id,payload),'Cambios guardados.');
      else complete(await api.create(payload),'Estudiante registrado.');
    } catch (error) {
      setBusy(false);
      if (Object.keys(error.fields || {}).length) invalid(error.fields);
      else setMessage(error.message);
    }
  }
  const props = name=>({name,value:draft[name],error:errors[name],onChange:change,disabled:busy,autoComplete:'off'});
  const symbol = remove?<Trash2/>:examples?<Database/>:edit?<Pencil/>:<UserRoundPlus/>;
  return <Dialog title={title} locked={busy} close={close} small={remove||examples}>
    <div className={'symbol '+(remove?'red':'')}>{symbol}</div>
    <h2>{title}</h2>
    <form onSubmit={save} noValidate>
      {remove?<p>Se eliminará a <strong>{row.nombres} {row.apellidos}</strong> del directorio. Esta acción no se puede deshacer.</p>:
        examples?<p>Se añadirán 18 estudiantes ficticios a tu cuenta para que puedas practicar la gestión del directorio.</p>:
        <div className="formgrid">
          <Field {...props('nombres')} label="Nombres" placeholder="Ej. María José" maxLength={80}/>
          <Field {...props('apellidos')} label="Apellidos" placeholder="Ej. Ramos Pérez" maxLength={90}/>
          <Field {...props('codigo')} label="Código universitario" placeholder="Ej. 2022200422E" maxLength={20}/>
          <Field {...props('dni')} label="DNI" placeholder="8 dígitos" inputMode="numeric" maxLength={8}/>
          <Field {...props('correo')} label="Correo electrónico" placeholder="nombre@uncp.edu.pe" type="email" maxLength={150}/>
          <Field {...props('carreraProfesional')} label="Carrera profesional" placeholder="Escribe o elige una carrera" list="careers" maxLength={100}/>
          <datalist id="careers">{[...new Set([...careers,...options.map(o=>o.name)])].sort().map(c=><option key={c} value={c}/>)}</datalist>
        </div>}
      <ErrorBox>{message}</ErrorBox>
      <div className="dialog-actions">
        <button className="btn secondary" type="button" data-focus="" disabled={busy} onClick={close}>Cancelar</button>
        <button type="submit" className={'btn '+(remove?'danger':'primary')} disabled={busy}>
          {busy?<Loading/>:remove?<Trash2 size={17}/>:<Check size={18}/>}
          {remove?'Eliminar':examples?'Cargar ejemplos':edit?'Guardar cambios':'Registrar estudiante'}
        </button>
      </div>
    </form>
  </Dialog>;
}
