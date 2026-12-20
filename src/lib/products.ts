import { supabase } from './supabase'

export interface Product {
  id: string
  slug: string
  name: string
  description: string | null
  net_quantity: string | null
  mrp: number
  discount_percent: number
  discount_active: boolean
  ingredients: string[]
  benefits: string[]
  how_to_use: string | null
  is_active: boolean
}

export function getSellingPrice(product: Product): number {
  if (!product.discount_active) {
    return product.mrp
  }

  return Number(
    (product.mrp * (1 - product.discount_percent / 100)).toFixed(2)
  )
}

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Could not load products:', error.message)
    throw error
  }

  return (data ?? []) as Product[]
}