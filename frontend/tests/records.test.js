import test from 'node:test';
import assert from 'node:assert/strict';
import {prepare, validate, select, counts, csv} from '../src/records.js';

const lucia = {
  nombres:'Lucía', apellidos:'Pérez Torres', codigo:'2022200900B', dni:'00112233',
  correo:'lucia@example.org', carreraProfesional:'Ingeniería de Sistemas'
};
const juan = {
  nombres:'Juan', apellidos:'Ávila Peña', codigo:'2021200044E', dni:'51234567',
  correo:'juan@example.org', carreraProfesional:'Arquitectura'
};

test('normaliza mayúsculas y espacios, sin convertir el DNI a número',()=>{
  const payload = prepare({...lucia, id:10, codigo:'  2022200900b ',apellidos:' Pérez    Torres ',
    correo:'Lucia@Example.org '});
  assert.deepEqual(payload,lucia);
  assert.deepEqual(validate(payload),{});
});

test('rechaza campos vacíos y verifica formato de DNI, correo y código',()=>{
  assert.equal(Object.keys(validate(prepare({}))).length,6);
  const invalid=validate({...lucia,dni:'1234567A',codigo:'X',correo:'ana@'});
  assert.deepEqual(Object.keys(invalid).sort(),['codigo','correo','dni']);
  assert.deepEqual(validate({...juan,nombres:"José María",apellidos:"O'Connor-Peña"}),{});
});

test('la búsqueda permite invertir el orden de palabras y omitir tildes',()=>{
  const rows=[lucia,juan];
  assert.deepEqual(select(rows,'TORRES lucia','',null),[lucia]);
  assert.deepEqual(select(rows,'001122','',null),[lucia]);
  assert.deepEqual(select(rows,'2021200','arquitectura',null),[juan]);
  assert.deepEqual(select(rows,'juan','ingenieria de sistemas',null),[]);
});

test('la ordenación por apellidos no modifica el orden inicial',()=>{
  const rows=[lucia,juan];
  assert.deepEqual(select(rows,'','',{key:'apellidos',direction:1}),[juan,lucia]);
  assert.deepEqual(rows,[lucia,juan]);
});

test('agrupa por carrera sin duplicar por tildes ni espacios',()=>{
  const data = counts([lucia,juan,{...juan,carreraProfesional:' INGENIERIA   de Sistemas '}]);
  assert.deepEqual(data.map(x=>x.count),[2,1]);
  assert.equal(data[0].key,'ingenieria de sistemas');
});

test('el CSV conserva acentos y escapa comillas y celdas con fórmulas',()=>{
  const text=csv([{...lucia,nombres:'Lucía "Luz"',correo:'=demo@example.org'}]);
  assert.ok(text.startsWith('\uFEFFCódigo;DNI'));
  assert.ok(text.includes('"00112233"'));
  assert.ok(text.includes('"Lucía ""Luz"""'));
  assert.ok(text.includes("'=demo@example.org"));
});
