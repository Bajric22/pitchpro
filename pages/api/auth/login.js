import { findUserByEmail, verifyPassword } from '../../../lib/users'
import { signToken, setTokenCookie } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
  const user = await findUserByEmail(email)
  if (!user || !verifyPassword(user, password)) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }
  const token = signToken(user)
  setTokenCookie(res, token)
  res.status(200).json({ user: { id: user.id, email: user.email, plan: user.plan, proposalsUsed: user.proposalsUsed, proposalsLimit: user.proposalsLimit } })
}
