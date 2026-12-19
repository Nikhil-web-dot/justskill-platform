import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto'
import ResumePdfPurchase from '../models/ResumePdfPurchase.js'

const PACK_AMOUNT_PAISE = 9900
const PACK_CREDITS = 3

function razorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) return null
  return { keyId, keySecret }
}

function authorizedHeaders(keyId, keySecret) {
  const credentials = Buffer.from(`${keyId}:${keySecret}`).toString('base64')
  return {
    Authorization: `Basic ${credentials}`,
    'Content-Type': 'application/json',
  }
}

async function remainingCreditsFor(userId) {
  const result = await ResumePdfPurchase.aggregate([
    { $match: { user: userId, status: 'paid', remainingCredits: { $gt: 0 } } },
    { $group: { _id: null, total: { $sum: '$remainingCredits' } } },
  ])
  return result[0]?.total || 0
}

export async function getResumePdfCredits(req, res) {
  try {
    const remainingCredits = await remainingCreditsFor(req.user._id)
    res.json({ remainingCredits })
  } catch (err) {
    console.error('Resume PDF credit lookup error:', err.message)
    res.status(500).json({ message: 'Could not load PDF credits.' })
  }
}

export async function createResumePdfOrder(req, res) {
  const credentials = razorpayCredentials()
  if (!credentials) {
    return res.status(503).json({ message: 'Secure checkout is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in the backend environment.' })
  }

  try {
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: authorizedHeaders(credentials.keyId, credentials.keySecret),
      body: JSON.stringify({
        amount: PACK_AMOUNT_PAISE,
        currency: 'INR',
        receipt: `resume_${randomUUID().replaceAll('-', '').slice(0, 28)}`,
        notes: { userId: String(req.user._id), product: 'resume_pdf_pack', credits: String(PACK_CREDITS) },
      }),
    })
    const order = await response.json().catch(() => ({}))
    if (!response.ok || !order.id) {
      console.error('Razorpay order creation failed:', order.error?.description || response.statusText)
      return res.status(502).json({ message: 'Could not start checkout. Please try again later.' })
    }

    await ResumePdfPurchase.create({
      user: req.user._id,
      razorpayOrderId: order.id,
      amount: PACK_AMOUNT_PAISE,
      currency: 'INR',
      status: 'created',
      remainingCredits: 0,
    })
    res.json({ keyId: credentials.keyId, orderId: order.id, amount: PACK_AMOUNT_PAISE, currency: 'INR', credits: PACK_CREDITS })
  } catch (err) {
    console.error('Resume PDF order error:', err.message)
    res.status(502).json({ message: 'Could not start checkout. Please try again later.' })
  }
}

export async function verifyResumePdfPayment(req, res) {
  const credentials = razorpayCredentials()
  if (!credentials) {
    return res.status(503).json({ message: 'Secure checkout is not configured.' })
  }

  const { orderId, paymentId, signature } = req.body || {}
  if (![orderId, paymentId, signature].every((value) => typeof value === 'string' && value.length > 0)) {
    return res.status(400).json({ message: 'Payment verification details are incomplete.' })
  }

  try {
    const purchase = await ResumePdfPurchase.findOne({ razorpayOrderId: orderId, user: req.user._id })
    if (!purchase || purchase.amount !== PACK_AMOUNT_PAISE || purchase.currency !== 'INR') {
      return res.status(404).json({ message: 'Payment order not found.' })
    }

    const expectedSignature = createHmac('sha256', credentials.keySecret)
      .update(`${purchase.razorpayOrderId}|${paymentId}`)
      .digest()
    const receivedSignature = Buffer.from(signature, 'hex')
    if (receivedSignature.length !== expectedSignature.length || !timingSafeEqual(expectedSignature, receivedSignature)) {
      return res.status(400).json({ message: 'Payment verification failed.' })
    }

    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: authorizedHeaders(credentials.keyId, credentials.keySecret),
    })
    const payment = await paymentResponse.json().catch(() => ({}))
    if (!paymentResponse.ok || payment.order_id !== purchase.razorpayOrderId || payment.amount !== PACK_AMOUNT_PAISE || payment.currency !== 'INR' || payment.status !== 'captured') {
      return res.status(400).json({ message: 'The payment is not captured yet. Please wait a moment and try again.' })
    }

    if (purchase.status === 'paid') {
      if (purchase.razorpayPaymentId !== paymentId) return res.status(409).json({ message: 'This order was already verified with a different payment.' })
      return res.json({ success: true, remainingCredits: await remainingCreditsFor(req.user._id) })
    }

    const paidPurchase = await ResumePdfPurchase.findOneAndUpdate(
      { _id: purchase._id, status: 'created' },
      { $set: { status: 'paid', razorpayPaymentId: paymentId, remainingCredits: PACK_CREDITS, paidAt: new Date() } },
      { new: true }
    )
    if (!paidPurchase) {
      const latestPurchase = await ResumePdfPurchase.findById(purchase._id)
      if (latestPurchase?.status !== 'paid' || latestPurchase.razorpayPaymentId !== paymentId) {
        return res.status(409).json({ message: 'This order has already been processed.' })
      }
    }

    res.json({ success: true, remainingCredits: await remainingCreditsFor(req.user._id) })
  } catch (err) {
    console.error('Resume PDF payment verification error:', err.message)
    res.status(500).json({ message: 'Could not verify this payment. Contact support if you were charged.' })
  }
}

export async function useResumePdfCredit(req, res) {
  try {
    const purchase = await ResumePdfPurchase.findOneAndUpdate(
      { user: req.user._id, status: 'paid', remainingCredits: { $gt: 0 } },
      { $inc: { remainingCredits: -1 } },
      { new: true, sort: { paidAt: 1, createdAt: 1 } }
    )
    const remainingCredits = await remainingCreditsFor(req.user._id)
    res.json({ consumed: Boolean(purchase), remainingCredits })
  } catch (err) {
    console.error('Resume PDF credit consumption error:', err.message)
    res.status(500).json({ message: 'Could not check PDF credits.' })
  }
}
