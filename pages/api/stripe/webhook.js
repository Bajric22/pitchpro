import Stripe from 'stripe'
import { getUsers, updateUser } from '../../../lib/users'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export const config = { api: { bodyParser: false } }

async function buffer(readable) {
  const chunks = []
  for await (const chunk of readable) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  return Buffer.concat(chunks)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const buf = await buffer(req)
  const sig = req.headers['stripe-signature']

  let event
  try {
    event = stripe.webhooks.constructEvent(buf, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (e) {
    return res.status(400).json({ error: `Webhook error: ${e.message}` })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const userId = session.metadata?.userId
    if (userId) {
      updateUser(userId, {
        plan: 'pro',
        proposalsLimit: 999999,
        stripeSubscriptionId: session.subscription
      })
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object
    const users = getUsers()
    const user = users.find(u => u.stripeSubscriptionId === sub.id)
    if (user) {
      updateUser(user.id, { plan: 'free', proposalsLimit: 3 })
    }
  }

  res.status(200).json({ received: true })
}
