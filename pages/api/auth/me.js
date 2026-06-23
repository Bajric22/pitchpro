import { requireAuth } from '../../../lib/auth'
import { findUserByEmail } from '../../../lib/users'

export default function handler(req, res) {
  const token = requireAuth(req, res)
  if (!token) return
  const user = findUserByEmail(token.email)
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.status(200).json({ user: { id: user.id, email: user.email, plan: user.plan, proposalsUsed: user.proposalsUsed, proposalsLimit: user.proposalsLimit } })
}
