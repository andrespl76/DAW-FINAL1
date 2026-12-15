/**
 * Ejecución local: node pruebas/validar-api.mjs
 * Requiere 1_DEMO.cmd activo. Solo modifica la base temporal de práctica.
 */
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

const port = process.env.SERVER_PORT || '8080';
if (!/^\d{1,5}$/.test(port)) throw Error('Puerto incorrecto.');
const base = 'http://127.0.0.1:' + port;
let checks = 0;

async function request(method, path, expected, data, token) {
  const headers = {Accept:'application/json'};
  if (data) headers['Content-Type']='application/json';
  if (token) headers.Authorization='Bearer '+token;
  const result = await fetch(base+path,{
    method, headers, body:JSON.stringify(data), redirect:'error',signal:AbortSignal.timeout(9000)
  });
  assert.equal(result.status,expected,method+' '+path+' devolvió '+result.status+' en vez de '+expected);
  console.log('  OK ',method.padEnd(7),path.padEnd(24),result.status);
  checks++;
  return result.status===204 ? null : result.json();
}

async function account(nombre) {
  const correo = randomUUID()+'@example.org';
  const password = randomUUID();
  const payload={nombre,correo,password};
  const profile=await request('POST','/register',201,payload);
  assert.deepEqual(Object.keys(profile).sort(),['correo','id','nombre']);
  await request('POST','/register',409,payload);
  await request('POST','/login',401,{correo,password:randomUUID()});
  const {token,expira}=await request('POST','/login',200,{correo,password});
  assert.equal(token.split('.').length,3);
  assert.ok(Date.parse(expira)>Date.now());
  return token;
}

async function run() {
  const conf = await request('GET','/config',200);
  if (!conf.demo) throw Error('Inicia el perfil demo para realizar esta prueba sin modificar MySQL.');
  await request('GET','/students',401);
  const a = await account('Cuenta Uno');
  const b = await account('Cuenta Dos');
  const index = a.lastIndexOf('.')+1;
  const changed = a.slice(0,index)+(a[index]==='A'?'B':'A')+a.slice(index+1);
  await request('GET','/students',401,undefined,changed);
  const record = {
    nombres:'Ana',apellidos:'García Núñez',codigo:'2025200172a',dni:'01234567',
    correo:'estudiante@example.org',carreraProfesional:'Arquitectura'
  };
  await request('POST','/students',400,{...record,dni:'000'},a);
  const created = await request('POST','/students',201,record,a);
  assert.equal(created.codigo,record.codigo.toUpperCase());
  assert.equal(created.dni,'01234567');
  const path = '/students/'+created.id;
  await request('POST','/students',409,record,a);
  assert.deepEqual(await request('GET','/students',200,undefined,b),[]);
  await request('PUT',path,404,record,b);
  await request('DELETE',path,404,undefined,b);
  const edited = await request('PUT',path,200,{...record,carreraProfesional:'Ingeniería de Sistemas'},a);
  assert.equal(edited.id,created.id);
  assert.equal(edited.carreraProfesional,'Ingeniería de Sistemas');
  assert.deepEqual(await request('GET','/students',200,undefined,a),[edited]);
  await request('DELETE',path,204,undefined,a);
  assert.deepEqual(await request('GET','/students',200,undefined,a),[]);
  const samples = await request('POST','/students/examples',201,undefined,a);
  assert.equal(samples.length,18);
  await request('POST','/students/examples',409,undefined,a);
  console.log('Comprobaciones HTTP correctas:',checks);
}
run().catch(e=>{
  console.error('Prueba interrumpida.',e.cause?.code==='ECONNREFUSED'?'Inicia la demo en '+base:e.message);
  process.exitCode=1;
});
