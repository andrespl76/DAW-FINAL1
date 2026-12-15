import test from 'node:test';
import assert from 'node:assert/strict';
import {readSession, saveSession, studentApi, login, register} from '../src/api.js';

test('el almacenamiento restaura la sesión válida y limpia la vencida', () => {
  let text = null;
  Object.defineProperty(globalThis, 'localStorage', {configurable: true, value: {
    setItem: (_, s) => { text = s; }, getItem: () => text, removeItem: () => {text = null;}
  }});
  const data = { usuario: {nombre:'Ana'}, token:'prueba', expira:new Date(Date.now()+360000).toISOString() };
  saveSession(data);
  assert.deepEqual(readSession(), data);
  saveSession({...data, expira: '2020-01-01T00:00:00Z'});
  assert.equal(readSession(), null);
  assert.equal(text, null);
  delete globalThis.localStorage;
});

test('Fetch mantiene privadas las cuatro operaciones del directorio', async t => {
  const calls = [];
  t.mock.method(globalThis,'fetch',async (url, init) => {
    calls.push([url,init.method,init.headers.Authorization]);
    return init.method==='DELETE' ? new Response(null,{status:204}) : Response.json({});
  });
  const api = studentApi('prueba');
  await register({});
  await login({});
  await api.list();
  await api.create({});
  await api.update(7,{});
  assert.equal(await api.remove(7), undefined);
  assert.deepEqual(calls,[
    ['/register','POST',undefined], ['/login','POST',undefined],
    ['/students','GET','Bearer prueba'], ['/students','POST','Bearer prueba'],
    ['/students/7','PUT','Bearer prueba'], ['/students/7','DELETE','Bearer prueba']
  ]);
});

test('se conserva el error de campo para mostrarlo junto al control', async t => {
  t.mock.method(globalThis,'fetch',async () =>
    Response.json({mensaje:'Duplicado', errores:{dni:'Ya existe'}},{status:409}));
  await assert.rejects(studentApi('prueba').create({}), e=>e.status===409 && e.fields.dni==='Ya existe');
});
