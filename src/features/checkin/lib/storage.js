// What this phone remembers between scans: a random device id (sent with every call, used by the server to slow
// down number guessing) and the signed "remember me" token the server returns after a check-in. localStorage can be
// blocked (private mode), so every access is guarded and the page still works, it just asks for the number each time.
const ID_KEY = 'folk.checkin.deviceId'
const TOKEN_KEY = 'folk.checkin.token'

const read = (k) => { try { return window.localStorage.getItem(k) || '' } catch { return '' } }
const write = (k, v) => { try { window.localStorage.setItem(k, v) } catch { /* private mode */ } }
const remove = (k) => { try { window.localStorage.removeItem(k) } catch { /* private mode */ } }

const randomId = () => {
  const c = globalThis.crypto
  if (c?.randomUUID) return c.randomUUID().replace(/-/g, '')
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
}

export const getDeviceId = () => {
  let id = read(ID_KEY)
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(id)) { id = randomId(); write(ID_KEY, id) }
  return id
}
export const getToken = () => read(TOKEN_KEY)
export const saveToken = (t) => { if (t) write(TOKEN_KEY, t) }
export const forgetToken = () => remove(TOKEN_KEY)
