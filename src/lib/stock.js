import { supabase } from './supabase'

export async function rpcCreateSale({ customerId, saleDate, channel, paymentStatus, notes, items }) {
  const { data, error } = await supabase.rpc('create_sale', {
    p_customer_id: customerId,
    p_sale_date: saleDate,
    p_channel: channel,
    p_payment_status: paymentStatus,
    p_notes: notes ?? null,
    p_items: items,
  })
  if (error) throw error
  return data
}

export async function rpcDeleteSale(saleId) {
  const { error } = await supabase.rpc('delete_sale', { p_sale_id: saleId })
  if (error) throw error
}

export async function rpcAdjustStock(soapId, delta, reason) {
  const { error } = await supabase.rpc('adjust_stock', {
    p_soap_id: soapId,
    p_delta: delta,
    p_reason: reason ?? null,
  })
  if (error) throw error
}

export async function rpcFindOrCreateCustomer(name, phone, notes) {
  const { data, error } = await supabase.rpc('find_or_create_customer', {
    p_name: name,
    p_phone: phone,
    p_notes: notes ?? null,
  })
  if (error) throw error
  return data
}

export function getSoapImageUrl(imagePath) {
  if (!imagePath) return null
  const { data } = supabase.storage.from('soap-images').getPublicUrl(imagePath)
  return data?.publicUrl ?? null
}

export async function uploadSoapImage(soapId, file) {
  const ext = file.name.split('.').pop() || 'jpg'
  const path = `soaps/${soapId}/${Date.now()}.${ext}`
  const { error } = await supabase.storage.from('soap-images').upload(path, file, { upsert: false })
  if (error) throw error
  return path
}

export async function deleteSoapImage(imagePath) {
  if (!imagePath) return
  await supabase.storage.from('soap-images').remove([imagePath])
}

export async function downscaleImage(file, maxWidth = 1600, quality = 0.86) {
  if (file.size <= 1024 * 1024) {
    const img = new Image()
    const url = URL.createObjectURL(file)
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url })
    URL.revokeObjectURL(url)
    if (img.width <= maxWidth) return file
  }

  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, maxWidth / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Canvas toBlob failed')), 'image/jpeg', quality)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image decode failed')) }
    img.src = url
  })
}
