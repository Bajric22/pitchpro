import fs from 'fs'
import path from 'path'
import bcrypt from 'bcryptjs'

const DB_PATH = path.join(process.cwd(), 'data', 'users.json')

function ensureDB() {
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]))
}

export function getUsers() {
  ensureDB()
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'))
}

function saveUsers(users) {
  ensureDB()
  fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2))
}

export function findUserByEmail(email) {
  return getUsers().find(u => u.email === email.toLowerCase())
}

export function createUser(email, password) {
  const users = getUsers()
  if (users.find(u => u.email === email.toLowerCase())) {
    throw new Error('Email already registered')
  }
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
  users.push(user)
  saveUsers(users)
  return user
}

export function verifyPassword(user, password) {
  return bcrypt.compareSync(password, user.password)
}

export function updateUser(id, updates) {
  const users = getUsers()
  const idx = users.findIndex(u => u.id === id)
  if (idx === -1) throw new Error('User not found')
  users[idx] = { ...users[idx], ...updates }
  saveUsers(users)
  return users[idx]
}

export function incrementProposals(id) {
  const users = getUsers()
  const idx = users.findIndex(u => u.id === id)
  if (idx === -1) throw new Error('User not found')
  users[idx].proposalsUsed = (users[idx].proposalsUsed || 0) + 1
  saveUsers(users)
  return users[idx]
}
