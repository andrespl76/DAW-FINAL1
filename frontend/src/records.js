export const fields = ['nombres','apellidos','codigo','dni','correo','carreraProfesional'];
export const careers = [
  'Administración','Agronomía','Antropología','Arquitectura','Ciencias de la Comunicación',
  'Contabilidad','Economía','Educación Inicial','Educación Primaria','Enfermería',
  'Ingeniería Civil','Ingeniería de Minas','Ingeniería de Sistemas','Ingeniería Eléctrica',
  'Ingeniería en Industrias Alimentarias','Ingeniería Forestal y Ambiental','Ingeniería Mecánica',
  'Ingeniería Metalúrgica y de Materiales','Ingeniería Química','Medicina Humana','Sociología',
  'Trabajo Social','Zootecnia'
];

export const normalize = s=>s.trim().replace(/\s+/g,' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const initials = s=>s.trim().split(/\s+/).slice(0,2).map(v=>v[0]).join('').toUpperCase();
export const emailOK = s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const nameOK = s=>/^[\p{L}][\p{L}\p{M} .’'-]+$/u.test(s.trim());
export const clean = s=>s.trim().replace(/\s+/g,' ');
export function prepare(form) {
  const d = Object.fromEntries(fields.map(f=>[f, clean(form[f] || '')]));
  d.codigo = d.codigo.toUpperCase();
  d.correo = d.correo.toLowerCase();
  return d;
}

export function validate(d) {
  const errors = {};
  if (!nameOK(d.nombres)) errors.nombres='Escribe tus nombres con letras.';
  if (!nameOK(d.apellidos)) errors.apellidos='Escribe los apellidos con letras.';
  if (!/^[A-Z0-9][A-Z0-9-]{3,19}$/.test(d.codigo)) errors.codigo='Usa de 4 a 20 letras, números o guiones.';
  if (!/^[0-9]{8}$/.test(d.dni)) errors.dni='El DNI debe tener 8 dígitos.';
  if (!emailOK(d.correo)) errors.correo='Escribe un correo válido.';
  if (!/^[\p{L}][\p{L}\p{M}0-9 .,&'()/-]{2,99}$/u.test(d.carreraProfesional))
    errors.carreraProfesional='Indica una carrera profesional válida.';
  for (const field of fields) if (!d[field]) errors[field]='Completa este campo.';
  return errors;
}

export function counts(rows) {
  const map = new Map();
  for (const row of rows) {
    const key = normalize(row.carreraProfesional);
    const item = map.get(key) || {key, name:row.carreraProfesional, count:0};
    item.count++;
    map.set(key,item);
  }
  return [...map.values()].sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name,'es'));
}

export function select(rows, query, career, sort) {
  const words = normalize(query).split(' ');
  const found = rows.filter(row=>{
    if (career && normalize(row.carreraProfesional)!==career) return false;
    const text = normalize(fields.map(f=>row[f]).join(' '));
    return words.every(w=>text.includes(w));
  });
  if (!sort) return found;
  const value = row=>sort.key==='apellidos' ? row.apellidos+' '+row.nombres : row[sort.key];
  return found.sort((a,b)=>sort.direction*value(a).localeCompare(value(b),'es',{numeric:true,sensitivity:'base'}));
}

export function csv(rows) {
  const protect = value=>{
    const s = String(value);
    return '"' + (/^[\s]*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"','""') + '"';
  };
  return '\uFEFF' + ['Código;DNI;Nombres;Apellidos;Correo;Carrera profesional',
    ...rows.map(r=>[r.codigo,r.dni,r.nombres,r.apellidos,r.correo,r.carreraProfesional].map(protect).join(';'))
  ].join('\r\n');
}

export function download(rows) {
  const url = URL.createObjectURL(new Blob([csv(rows)],{type:'text/csv;charset=utf-8'}));
  const a = document.createElement('a');
  a.href=url;
  a.download='estudiantes-'+new Date().toISOString().slice(0,10)+'.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function tone(s) {
  return [...normalize(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,17)%7;
}
