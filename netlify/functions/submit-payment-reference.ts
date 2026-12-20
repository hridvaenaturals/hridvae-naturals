/// <reference types="node" />

import { createClient } from '@supabase/supabase-js'
import { createHash } from 'node:crypto'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json(
      { error: 'Method not allowed.' },
      { status: 405 }
    )
  }

  if (!supabaseUrl || !serviceKey) {
    return Response.json(
      { error: 'Server configuration error.' },
      { status: 500 }
    )
  }

  try {
    const body = await req.json()

    const orderNumber = Number(body.order_number)
    const paymentToken = String(body.payment_token || '').trim()
    const reference = String(body.payment_reference || '').trim()

    if (
      !Number.isSafeInteger(orderNumber) ||
      orderNumber < 1 ||
      !/^[a-f0-9]{64}$/i.test(paymentToken) ||
      !/^[A-Za-z0-9-]{8,30}$/.test(reference)
    ) {
      return Response.json(
        { error: 'Please enter valid payment details.' },
        { status: 400 }
      )
    }

    const tokenHash = createHash('sha256')
      .update(paymentToken)
      .digest('hex')

    const supabase = createClient(supabaseUrl, serviceKey)

    const { data: order, error: lookupError } = await supabase
      .from('orders')
      .select('id, payment_reference')
      .eq('order_number', orderNumber)
      .eq('payment_token_hash', tokenHash)
      .maybeSingle()

    if (lookupError) throw lookupError

    if (!order) {
      return Response.json(
        { error: 'Order could not be verified. Please check your order details.' },
        { status: 404 }
      )
    }

    if (order.payment_reference) {
      return Response.json(
        { error: 'A payment reference has already been submitted for this order.' },
        { status: 409 }
      )
    }

    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update({ payment_reference: reference })
      .eq('id', order.id)
      .is('payment_reference', null)
      .select('id')
      .maybeSingle()

    if (updateError) throw updateError

    if (!updatedOrder) {
      return Response.json(
        { error: 'A payment reference has already been submitted for this order.' },
        { status: 409 }
      )
    }

    return Response.json({
      success: true,
      message: 'Payment reference submitted. It will be verified by Hridvaé Naturals.'
    })
  } catch (error) {
    console.error('Payment reference submission failed:', error)

    return Response.json(
      { error: 'Could not submit payment reference. Please try again.' },
      { status: 500 }
    )
  }
}
