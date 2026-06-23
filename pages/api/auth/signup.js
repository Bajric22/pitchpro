import { createUser } from '../../../lib/users'
import { signToken, setTokenCookie } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const { email, password } = req.body
  if (!email || !password || password.length < 6) {
    return res.status(400).json({ error: 'Email and password (min 6 chars) required' })
  }
  try {
    const user = await createUser(email, password)
    const token = signToken(user)
    setTokenCookie(res, token)
    res.status(200).json({ user: { id: user.id, email: user.email, plan: user.plan, proposalsUsed: user.proposalsUsed, proposalsLimit: user.proposalsLimit } })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
}
