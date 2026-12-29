import { supabase } from '../lib/supabase';

function ensureSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env.local.',
    );
  }
  return supabase;
}

/**
 * Fetch all active products from Supabase.
 */
export async function fetchProducts() {
  const client = ensureSupabase();
  const { data, error } = await client
    .from('products')
    .select('*')
    .eq('active', true)
    .order('source', { ascending: false })
    .order('name', { ascending: true });
  if (error) throw error;
  return data;
}

/**
 * Fetch categories ordered by sort_order.
 */
export async function fetchCategories() {
  const client = ensureSupabase();
  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data;
}

/**
 * Upload a product image to the public `product-images` bucket and return its URL.
 */
export async function uploadProductImage(file: File, productId: string): Promise<string> {
  const client = ensureSupabase();
  const ext = file.name.split('.').pop() || 'png';
  const path = `${productId}-${Date.now()}.${ext}`;

  const { error } = await client.storage.from('product-images').upload(path, file, {
    upsert: true,
    contentType: file.type,
  });
  if (error) throw error;

  const { data } = client.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Upload a customer UPI payment screenshot to the private `upi-proofs` bucket.
 */
export async function uploadUpiProof(file: File, orderRef: string): Promise<string> {
  const client = ensureSupabase();
  const ext = file.name.split('.').pop() || 'png';
  const path = `${orderRef}-${Date.now()}.${ext}`;

  const { error } = await client.storage.from('upi-proofs').upload(path, file, {
    upsert: true,
    contentType: file.type,
  });
  if (error) throw error;

  return path;
}

/**
 * Create a short-lived signed URL for an admin to inspect a private UPI screenshot.
 */
export async function getUpiProofSignedUrl(path: string, expiresInSeconds = 300): Promise<string> {
  const client = ensureSupabase();
  const { data, error } = await client.storage
    .from('upi-proofs')
    .createSignedUrl(path, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}

/**
 * Update an order's status (Admin only, enforced by Supabase RLS).
 */
export async function updateOrderStatusInDb(orderId: string, orderStatus: string) {
  const client = ensureSupabase();
  const { error } = await client
    .from('orders')
    .update({ order_status: orderStatus, updated_at: new Date().toISOString() })
    .eq('id', orderId);
  if (error) throw error;
}

/**
 * Verify or reject a UPI payment screenshot (Admin only, enforced by Supabase RLS).
 */
export async function verifyUpiPaymentInDb(
  orderId: string,
  paymentStatus: 'VERIFIED' | 'REJECTED',
) {
  const client = ensureSupabase();
  const { error } = await client
    .from('orders')
    .update({ payment_status: paymentStatus, updated_at: new Date().toISOString() })
    .eq('id', orderId);
  if (error) throw error;
}
