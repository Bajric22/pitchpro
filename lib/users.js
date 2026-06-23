import bcrypt from 'bcryptjs'

const KV_URL = process.env.KV_REST_API_URL
const KV_TOKEN = process.env.KV_REST_API_TOKEN

async function kv(method, ...args) {
  const url = `${KV_URL}/${args.join('/')}`
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${KV_TOKEN}`, 'Content-Type': 'application/json' },
  })
  const data = await res.json()
  return data.result
}

async function kvSet(key, value) {
  const url = `${KV_URL}/set/${encodeURIComponent(key)}`
  await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KV_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(value)
  })
}

async function kvGet(key) {
  const url = `${KV_URL}/get/${encodeURIComponent(key)}`
  const res = await fetch(url, { headers: { Authorization: `Bearer ${KV_TOKEN}` } })
  const data = await res.json()
  return data.result
}

export async function findUserByEmail(email) {
  const raw = await kvGet(`user:${email.toLowerCase()}`)
  if (!raw) return null
  return typeof raw === 'string' ? JSON.parse(raw) : raw
}

export async function findUserById(id) {
  const raw = await kvGet(`userid:${id}`)
  if (!raw) return null
  const email = typeof raw === 'string' ? raw : raw.toString()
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
  await kvSet(`user:${email.toLowerCase()}`, JSON.stringify(user))
  await kvSet(`userid:${user.id}`, email.toLowerCase())
  return user
}

export function verifyPassword(user, password) {
  return bcrypt.compareSync(password, user.password)
}

export async function updateUser(id, updates) {
  const user = await findUserById(id)
  if (!user) throw new Error('User not found')
  const updated = { ...user, ...updates }
  await kvSet(`user:${user.email}`, JSON.stringify(updated))
  return updated
}

export async function incrementProposals(id) {
  const user = await findUserById(id)
  if (!user) throw new Error('User not found')
  return updateUser(id, { proposalsUsed: (user.proposalsUsed || 0) + 1 })
}
