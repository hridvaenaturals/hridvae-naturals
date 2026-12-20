/// <reference types="node" />

import { createClient } from '@supabase/supabase-js'
import { createHash, randomBytes } from 'node:crypto'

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

    const name = String(body.name || '').trim()
    const email = body.email ? String(body.email).trim() : null
    const phone = String(body.phone || '').trim()
    const deliveryAddress = String(body.delivery_address || '').trim()
    const items = body.items

    if (
      !name ||
      name.length > 120 ||
      !/^\+91[6-9]\d{9}$/.test(phone) ||
      !deliveryAddress ||
      deliveryAddress.length > 1000 ||
      (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) ||
      !Array.isArray(items) ||
      items.length < 1 ||
      items.length > 20
    ) {
      return Response.json(
        { error: 'Please enter valid customer and order details.' },
        { status: 400 }
      )
    }

    const quantities = items.map((item: any) => ({
      product_id: String(item.product_id || ''),
      quantity: Number(item.quantity)
    }))

    if (
      quantities.some(
        (item: { product_id: string; quantity: number }) =>
          !item.product_id ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 50
      )
    ) {
      return Response.json(
        { error: 'Invalid product or quantity.' },
        { status: 400 }
      )
    }

    const supabase = createClient(supabaseUrl, serviceKey)

    const productIds = [...new Set(
      quantities.map((item: { product_id: string }) => item.product_id)
    )]

    const { data: products, error: productError } = await supabase
      .from('products')
      .select('id, name, mrp, discount_percent, discount_active, is_active')
      .in('id', productIds)
      .eq('is_active', true)

    if (productError) throw productError

    if (!products || products.length !== productIds.length) {
      return Response.json(
        { error: 'One or more products are unavailable. Please refresh your cart.' },
        { status: 400 }
      )
    }

    const orderItems = quantities.map((item: {
      product_id: string
      quantity: number
    }) => {
      const product = products.find((p) => p.id === item.product_id)

      if (!product) {
        throw new Error('Product not found.')
      }

      const mrp = Number(product.mrp)
      const discountPercent = product.discount_active
        ? Number(product.discount_percent || 0)
        : 0

      if (
        !Number.isFinite(mrp) ||
        mrp < 0 ||
        !Number.isFinite(discountPercent) ||
        discountPercent < 0 ||
        discountPercent > 100
      ) {
        throw new Error('Invalid product pricing.')
      }

      const unitPrice = Number(
        (mrp * (1 - discountPercent / 100)).toFixed(2)
      )

      return {
        product_id: product.id,
        name: product.name,
        quantity: item.quantity,
        unit_price: unitPrice,
        line_total: Number((unitPrice * item.quantity).toFixed(2))
      }
    })

    const subtotal = Number(
      orderItems.reduce((sum, item) => sum + item.line_total, 0).toFixed(2)
    )

    const mrpTotal = Number(
      quantities.reduce((sum, item) => {
        const product = products.find((p) => p.id === item.product_id)!
        return sum + Number(product.mrp) * item.quantity
      }, 0).toFixed(2)
    )

    const discount = Number((mrpTotal - subtotal).toFixed(2))

    // Generate a private one-time payment submission token.
    const paymentToken = randomBytes(32).toString('hex')

    // Store only its SHA-256 hash in the database.
    const paymentTokenHash = createHash('sha256')
      .update(paymentToken)
      .digest('hex')

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        delivery_address: deliveryAddress,
        items: orderItems,
        subtotal,
        discount,
        total_amount: subtotal,
        payment_method: 'UPI',
        payment_reference: null,
        payment_token_hash: paymentTokenHash,
        payment_status: 'Pending',
        order_status: 'Pending'
      })
      .select('id, order_number, total_amount')
      .single()

    if (orderError) throw orderError

    return Response.json({
      success: true,
      message: 'Order created successfully.',
      order: {
        id: order.id,
        order_number: order.order_number,
        total_amount: Number(order.total_amount),
        payment_token: paymentToken
      }
    })
  } catch (error) {
    console.error('Order creation failed:', error)

    return Response.json(
      { error: 'Could not create your order. Please try again.' },
      { status: 500 }
    )
  }
}