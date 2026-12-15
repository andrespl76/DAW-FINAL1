// En producción Spring sirve la aplicación y la API en el mismo origen.
// En desarrollo, Vite reenvía estas rutas al puerto 8080.
export const SESSION_KEY = 'campus.uncp.session.v1';

export function readSession() {
  try {
    const item = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (item?.token && item?.usuario?.nombre && Date.parse(item.expira) > Date.now()) {
      return item;
    }
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // El navegador puede bloquear el almacenamiento o contener datos antiguos.
  }
  return null;
}

export function saveSession(data) {
  try {
    if (data) localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    throw new Error('Habilita el almacenamiento local del navegador para iniciar sesión.');
  }
}

export async function request(path, {method = 'GET', data, token, signal} = {}) {
  const headers = { Accept: 'application/json' };
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  let res;
  try {
    res = await fetch(path, {
      method, headers, body: JSON.stringify(data), signal, cache: 'no-store'
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('No se pudo conectar al servidor. Comprueba la conexión e inténtalo de nuevo.');
  }
  if (res.status === 204) return;
  const body = await res.json().catch(() => null);
  if (!res.ok || body == null) {
    if (token && res.status === 401) window.dispatchEvent(new CustomEvent('campus:expired', {detail: token}));
    const error = new Error(body?.mensaje || (res.status >= 500
      ? 'El servidor no pudo completar la operación. Vuelve a intentarlo.'
      : 'No se recibió la respuesta esperada.'));
    error.fields = body?.errores || {};
    error.status = res.status;
    throw error;
  }
  return body;
}

export const login = data => request('/login', {method: 'POST', data});
export const register = data => request('/register', {method: 'POST', data});
export function studentApi(token) {
  return {
    list: signal => request('/students', {token, signal}),
    create: data => request('/students', {token, data, method: 'POST'}),
    update: (id, data) => request('/students/' + id, {token, data, method: 'PUT'}),
    remove: id => request('/students/' + id, {token, method: 'DELETE'}),
    examples: () => request('/students/examples', {token, method: 'POST'})
  };
}
