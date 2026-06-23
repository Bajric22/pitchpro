import Anthropic from '@anthropic-ai/sdk'
import { requireAuth } from '../../lib/auth'
import { findUserByEmail, incrementProposals } from '../../lib/users'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const tokenUser = requireAuth(req, res)
  if (!tokenUser) return

  const user = findUserByEmail(tokenUser.email)
  if (!user) return res.status(404).json({ error: 'User not found' })

  if (user.plan === 'free' && user.proposalsUsed >= user.proposalsLimit) {
    return res.status(403).json({ error: 'Free limit reached. Upgrade to Pro for unlimited proposals.' })
  }

  const { type, yourName, yourRole, clientName, projectDescription, budget, timeline, yourStrengths } = req.body

  if (!projectDescription) return res.status(400).json({ error: 'Project description is required' })

  const prompts = {
    freelance: `You are an expert freelance proposal writer. Write a compelling, professional proposal for a freelancer pitching to a client.

Details:
- Freelancer: ${yourName || 'the freelancer'} (${yourRole || 'freelancer'})
- Client/Company: ${clientName || 'the client'}
- Project: ${projectDescription}
- Budget: ${budget || 'to be discussed'}
- Timeline: ${timeline || 'to be discussed'}
- Key strengths: ${yourStrengths || 'not specified'}

Write a complete proposal with: a strong opening hook, understanding of their problem, your proposed solution, why you're the right choice, timeline, investment (pricing), and a clear call to action. Make it warm but professional. 400-600 words.`,

    business: `You are an expert business pitch writer. Write a compelling client pitch for a small business.

Details:
- Business: ${yourName || 'our business'} (${yourRole || 'service provider'})
- Prospect: ${clientName || 'the prospect'}
- Service/Project: ${projectDescription}
- Investment: ${budget || 'to be discussed'}
- Timeline: ${timeline || 'to be discussed'}
- Differentiators: ${yourStrengths || 'not specified'}

Write a complete pitch with: attention-grabbing opener, their pain point, your solution, proof/credibility, clear offer, ROI/value, and next steps. 400-600 words.`,

    brand: `You are an expert at writing brand partnership pitches for content creators.

Details:
- Creator: ${yourName || 'the creator'} (${yourRole || 'content creator'})
- Brand: ${clientName || 'the brand'}
- Campaign idea: ${projectDescription}
- Rate/Budget: ${budget || 'open to discussion'}
- Timeline: ${timeline || 'flexible'}
- Audience/Strengths: ${yourStrengths || 'not specified'}

Write a complete brand pitch with: a personalised opener showing you know their brand, your audience value, the campaign concept, deliverables, why this collaboration makes sense, rate, and a friendly call to action. 350-500 words.`
  }

  const prompt = prompts[type] || prompts.freelance

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }]
    })

    const proposal = message.content[0].text
    incrementProposals(user.id)

    res.status(200).json({ proposal })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to generate proposal. Check your Anthropic API key.' })
  }
}
