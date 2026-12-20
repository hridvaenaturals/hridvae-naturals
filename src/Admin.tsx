
import { useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'
import type { Product } from './lib/products'

interface OrderItem {
  name?: string
  quantity?: number
  unit_price?: number
  line_total?: number
}

interface Order {
  id: string
  order_number: number
  customer_name: string
  customer_email: string | null
  customer_phone: string
  delivery_address: string
  items: unknown
  subtotal: number
  discount: number
  total_amount: number
  payment_reference: string | null
  payment_status: string
  order_status: string
  created_at: string
}

const money = (value: unknown) =>
  `₹${Number(value || 0).toFixed(2)}`

function getItems(items: unknown): OrderItem[] {
  if (Array.isArray(items)) return items as OrderItem[]

  if (typeof items === 'string') {
    try {
      const parsed = JSON.parse(items)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  return []
}

export default function Admin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState<string | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('All')
  const [orderFilter, setOrderFilter] = useState('All')

  async function loadProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: true })

    if (error) {
      setMessage('Product loading failed: ' + error.message)
      return
    }

    setProducts((data ?? []) as Product[])
  }

  async function loadOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage('Order loading failed: ' + error.message)
      return
    }

    setOrders((data ?? []) as Order[])
  }

  async function checkAdmin(userId: string) {
    const { data, error } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle()

    if (error || !data) {
      setUser(null)
      setMessage('This account is not authorised as an admin.')
      return
    }

    setUser(userId)
    await Promise.all([loadProducts(), loadOrders()])
  }

  useEffect(() => {
    let active = true

    async function initialise() {
      const { data } = await supabase.auth.getSession()

      if (!active) return

      if (data.session?.user) {
        await checkAdmin(data.session.user.id)
      }

      if (active) setLoading(false)
    }

    void initialise()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          void checkAdmin(session.user.id)
        } else {
          setUser(null)
          setProducts([])
          setOrders([])
        }
      }
    )

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  async function login(event: React.FormEvent) {
    event.preventDefault()
    setMessage('Signing in...')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(error.message)
      return
    }

    if (data.user) await checkAdmin(data.user.id)
  }

  async function logout() {
    await supabase.auth.signOut()
    setUser(null)
    setProducts([])
    setOrders([])
    setMessage('')
  }

  async function saveProduct(product: Product) {
    setMessage('Saving product...')

    const { error } = await supabase
      .from('products')
      .update({
        mrp: product.mrp,
        discount_percent: product.discount_percent,
        discount_active: product.discount_active,
        is_active: product.is_active,
      })
      .eq('id', product.id)

    if (error) {
      setMessage('Save failed: ' + error.message)
      return
    }

    setMessage(product.name + ' updated successfully.')
    await loadProducts()
  }

  async function updateOrder(
    orderId: string,
    field: 'payment_status' | 'order_status',
    value: string
  ) {
    setMessage('Updating order...')

    const { error } = await supabase
      .from('orders')
      .update({ [field]: value })
      .eq('id', orderId)

    if (error) {
      setMessage('Order update failed: ' + error.message)
      return
    }

    setMessage('Order updated successfully.')
    await loadOrders()
  }

  function updateProduct(
    id: string,
    field: 'mrp' | 'discount_percent' | 'discount_active' | 'is_active',
    value: number | boolean
  ) {
    setProducts(current =>
      current.map(product =>
        product.id === id ? { ...product, [field]: value } : product
      )
    )
  }

  const filteredOrders = useMemo(() => {
    const term = search.toLowerCase().trim()

    return orders.filter(order => {
      const matchesSearch =
        !term ||
        String(order.order_number).includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        order.customer_phone.toLowerCase().includes(term) ||
        (order.payment_reference || '').toLowerCase().includes(term)

      return (
        matchesSearch &&
        (paymentFilter === 'All' ||
          order.payment_status === paymentFilter) &&
        (orderFilter === 'All' ||
          order.order_status === orderFilter)
      )
    })
  }, [orders, search, paymentFilter, orderFilter])

  if (loading) {
    return <main className="admin-page">Loading admin dashboard...</main>
  }

  if (!user) {
    return (
      <main className="admin-page">
        <section className="admin-login">
          <h1>Hridvaé Naturals</h1>
          <p>Private Admin Login</p>

          <form onSubmit={login}>
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <button type="submit">Login</button>
          </form>

          {message && <p>{message}</p>}
        </section>
      </main>
    )
  }

  return (
    <main className="admin-page" style={{
      background: '#faf8f1',
      color: '#344638',
      padding: 20
    }}>
      <header className="admin-header">
        <div>
          <h1>Hridvaé Admin Dashboard</h1>
          <p>Manage products, discounts and customer orders.</p>
        </div>
        <button onClick={logout}>Logout</button>
      </header>

      {message && <p className="admin-message">{message}</p>}

      <section>
        <h2>Product Management</h2>

        <div className="admin-products">
          {products.map(product => (
            <article className="admin-product" key={product.id}>
              <h3>{product.name}</h3>
              <p>{product.net_quantity}</p>

              <label>MRP (₹)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={product.mrp}
                onChange={e =>
                  updateProduct(product.id, 'mrp', Number(e.target.value))
                }
              />

              <label>Discount (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={product.discount_percent}
                onChange={e =>
                  updateProduct(
                    product.id,
                    'discount_percent',
                    Number(e.target.value)
                  )
                }
              />

              <label className="admin-check">
                <input
                  type="checkbox"
                  checked={product.discount_active}
                  onChange={e =>
                    updateProduct(
                      product.id,
                      'discount_active',
                      e.target.checked
                    )
                  }
                />
                Activate discount
              </label>

              <label className="admin-check">
                <input
                  type="checkbox"
                  checked={product.is_active}
                  onChange={e =>
                    updateProduct(
                      product.id,
                      'is_active',
                      e.target.checked
                    )
                  }
                />
                Show product on website
              </label>

              <button onClick={() => saveProduct(product)}>
                Save Changes
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="admin-orders" style={{ marginTop: 40 }}>
        <h2>Customer Orders ({orders.length})</h2>

        <button onClick={() => void loadOrders()}>
          Refresh Orders
        </button>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          margin: '20px 0'
        }}>
          <input
            placeholder="Search order, customer, phone or UPI reference"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: '2 1 260px', padding: 12 }}
          />

          <select
            value={paymentFilter}
            onChange={e => setPaymentFilter(e.target.value)}
            style={{ padding: 12 }}
          >
            <option value="All">All payment statuses</option>
            <option value="Pending">Pending</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={orderFilter}
            onChange={e => setOrderFilter(e.target.value)}
            style={{ padding: 12 }}
          >
            <option value="All">All order statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Packed">Packed</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {filteredOrders.length === 0 ? (
          <p>No matching customer orders.</p>
        ) : (
          filteredOrders.map(order => {
            const items = getItems(order.items)

            return (
              <article
                className="admin-order"
                key={order.id}
                style={{
                  background: '#fff',
                  border: '1px solid #e5e2d7',
                  borderRadius: 14,
                  padding: 22,
                  marginBottom: 20
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12
                }}>
                  <h3>Order #{order.order_number}</h3>
                  <span>
                    {new Date(order.created_at).toLocaleString('en-IN')}
                  </span>
                </div>

                <hr />

                <h4>Customer Details</h4>
                <p><strong>Name:</strong> {order.customer_name}</p>
                <p><strong>Email:</strong> {order.customer_email || 'Not provided'}</p>
                <p><strong>Phone:</strong> {order.customer_phone}</p>
                <p><strong>Delivery Address:</strong> {order.delivery_address}</p>

                <hr />

                <h4>Ordered Products</h4>

                {items.length === 0 ? (
                  <p>Product details unavailable.</p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      textAlign: 'left',
                      minWidth: 420
                    }}>
                      <thead>
                        <tr>
                          <th style={{ padding: 10 }}>Product</th>
                          <th style={{ padding: 10 }}>Qty</th>
                          <th style={{ padding: 10 }}>Unit Price</th>
                          <th style={{ padding: 10 }}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item, index) => (
                          <tr key={index}>
                            <td style={{ padding: 10 }}>
                              {item.name || 'Product'}
                            </td>
                            <td style={{ padding: 10 }}>
                              {Number(item.quantity || 0)}
                            </td>
                            <td style={{ padding: 10 }}>
                              {money(item.unit_price)}
                            </td>
                            <td style={{ padding: 10 }}>
                              {money(item.line_total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <hr />

                <h4>Payment Summary</h4>

                <p>Subtotal: {money(order.subtotal)}</p>
                <p>Discount: {money(order.discount)}</p>

                <h3>Total Amount: {money(order.total_amount)}</h3>

                <p>
                  <strong>UPI Reference:</strong>{' '}
                  {order.payment_reference || 'Not submitted'}
                </p>

                <hr />

                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 20
                }}>
                  <div style={{ flex: '1 1 200px' }}>
                    <label><strong>Payment Status</strong></label>
                    <select
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: 11,
                        marginTop: 8
                      }}
                      value={order.payment_status}
                      onChange={e =>
                        void updateOrder(
                          order.id,
                          'payment_status',
                          e.target.value
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Verified">Verified</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>

                  <div style={{ flex: '1 1 200px' }}>
                    <label><strong>Order Status</strong></label>
                    <select
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: 11,
                        marginTop: 8
                      }}
                      value={order.order_status}
                      onChange={e =>
                        void updateOrder(
                          order.id,
                          'order_status',
                          e.target.value
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Packed">Packed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </article>
            )
          })
        )}
      </section>
    </main>
  )
}
