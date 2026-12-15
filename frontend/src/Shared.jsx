import {useEffect, useRef} from 'react';
import {AlertCircle, LoaderCircle, X} from 'lucide-react';

export function Brand() {
  return <div className="brand"><img src="/campus.svg" alt=""/>Campus<span>UNCP</span></div>;
}
export function Loading() {
  return <LoaderCircle size={19} className="spin" aria-hidden="true"/>;
}
export function ErrorBox({children}) {
  return children ? <div className="errorbox" role="alert"><AlertCircle size={18}/>{children}</div> : null;
}
export function Field({label, name, value, onChange, error, icon:Icon, after, ...attrs}) {
  return <div className={'field'+(error?' invalid':'')}>
    <label htmlFor={name}>{label}</label>
    <div className="control">
      {Icon && <Icon size={19} aria-hidden="true"/>}
      <input id={name} name={name} value={value} onChange={e=>onChange(name,e.target.value)}
        aria-invalid={!!error} aria-describedby={error ? name+'-err' : undefined} required {...attrs}/>
      {after}
    </div>
    {error && <small id={name+'-err'} role="alert">{error}</small>}
  </div>;
}

export function Dialog({children, title, locked, close, small=false}) {
  const ref = useRef(null);
  useEffect(()=>{
    const element=ref.current;
    element.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow='hidden';
    element.querySelector('input, [data-focus]')?.focus();
    return ()=>{element.close(); document.body.style.overflow=old;};
  },[]);
  return <dialog ref={ref} className={small?'small':''} aria-label={title}
    onCancel={e=>{e.preventDefault();if (!locked) close();}}>
    <div className="dialog-body">
      <button type="button" className="icon close" onClick={close} aria-label="Cerrar" disabled={locked}><X/></button>
      {children}
    </div>
  </dialog>;
}
