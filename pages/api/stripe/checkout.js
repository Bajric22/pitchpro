import Stripe from 'stripe'
import { requireAuth } from '../../../lib/auth'
import { findUserByEmail, updateUser } from '../../../lib/users'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const tokenUser = requireAuth(req, res)
  if (!tokenUser) return
  const user = await findUserByEmail(tokenUser.email)
  if (!user) return res.status(404).json({ error: 'User not found' })
  let customerId = user.stripeCustomerId
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email })
    customerId = customer.id
    await updateUser(user.id, { stripeCustomerId: customerId })
  }
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?upgraded=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
    metadata: { userId: user.id }
  })
  res.status(200).json({ url: session.url })
}
