import { requireStudioUser } from '../_lib/studioAuth.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import Stripe from 'stripe';
import { handleCors } from '../_lib/cors.js';

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handleCors(req, res)) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await requireStudioUser(req, res);
  if (!user) return;
  const { customerId } = req.body || {};
  if (typeof customerId !== 'string' || !/^cus_[a-zA-Z0-9]+$/.test(customerId)
      || customerId !== user.stripeCustomerId) {
    return res.status(403).json({ error: 'No matching billing account.' });
  }
  if (!stripe) return res.status(503).json({ error: 'The billing portal is not configured.' });

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: 'https://alexela-passion-to-profit.vercel.app/dashboard',
    });
    return res.json({ url: session.url });
  } catch {
    return res.status(502).json({ error: 'The billing portal is temporarily unavailable.' });
  }
}
