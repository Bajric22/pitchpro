import bcrypt from 'bcryptjs'

async function redis(command, ...args) {
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  const res = await fetch(`${url}/${command}/${args.map(a => encodeURIComponent(typeof a === 'object' ? JSON.stringify(a) : a)).join('/')}`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  const data = await res.json()
  return data.result
}

async function rset(key, value) {
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  await fetch(`${url}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ value: JSON.stringify(value) })
  })
}

async function rget(key) {
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  const res = await fetch(`${url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  const data = await res.json()
  if (!data.result) return null
  try { return JSON.parse(data.result) } catch { return data.result }
}

export async function findUserByEmail(email) {
  return rget(`user:${email.toLowerCase()}`)
}

export async function findUserById(id) {
  const email = await rget(`userid:${id}`)
  if (!email) return null
  return findUserByEmail(email)
}

export async function createUser(email, password) {
  const existing = await findUserByEmail(email)
  if (existing) throw new Error('Email already registered')
  const hash = bcrypt.hashSync(password, 10)
  const user = {
    id: Date.now().toString(),
    email: email.toLowerCase(),
    password: hash,
    plan: 'free',
    proposalsUsed: 0,
    proposalsLimit: 3,
    stripeCustomerId: null,
    createdAt: new Date().toISOString()
  }
  await rset(`user:${email.toLowerCase()}`, user)
  await rset(`userid:${user.id}`, email.toLowerCase())
  return user
}

export function verifyPassword(user, password) {
  return bcrypt.compareSync(password, user.password)
}

export async function updateUser(id, updates) {
  const user = await findUserById(id)
  if (!user) throw new Error('User not found')
  const updated = { ...user, ...updates }
  await rset(`user:${user.email}`, updated)
  return updated
}

export async function incrementProposals(id) {
  const user = await findUserById(id)
  if (!user) throw new Error('User not found')
  return updateUser(id, { proposalsUsed: (user.proposalsUsed || 0) + 1 })
}
