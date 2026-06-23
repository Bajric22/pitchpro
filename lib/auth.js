import jwt from 'jsonwebtoken'
import { parse, serialize } from 'cookie'

const SECRET = process.env.JWT_SECRET || 'fallback-secret-change-in-prod'
const COOKIE = 'pitchpro_token'

export function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, plan: user.plan },
    SECRET,
    { expiresIn: '30d' }
  )
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null
  }
}

export function getTokenFromRequest(req) {
  const cookies = parse(req.headers.cookie || '')
  return cookies[COOKIE] || null
}

export function setTokenCookie(res, token) {
  res.setHeader('Set-Cookie', serialize(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/'
  }))
}

export function clearTokenCookie(res) {
  res.setHeader('Set-Cookie', serialize(COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/'
  }))
}

export function requireAuth(req, res) {
  const token = getTokenFromRequest(req)
  if (!token) {
    res.status(401).json({ error: 'Not authenticated' })
    return null
  }
  const user = verifyToken(token)
  if (!user) {
    res.status(401).json({ error: 'Invalid session' })
    return null
  }
  return user
}
