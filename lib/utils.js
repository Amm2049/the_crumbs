import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"
import { NextResponse } from "next/server"
import { APP_CONFIG } from './config'

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// no repeating NextResponse.json in API routes
export const response = (data, status = 200) => NextResponse.json(data, { status });

//functions to handle the api errors
export function handleApiError(error, messages = {}) {
  //P2002 for already exists
  if (error.code === 'P2002') return response({ error: messages.P2002 || 'Record already in use' }, 409)

  //P2025 for not found
  if (error.code === 'P2025') return response({ error: messages.P2025 || 'Record not found' }, 404)

  console.error('[API Error]:', error)
  return response({ error: 'Internal server error' }, 500)
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat(APP_CONFIG.currency.locale, {
    style: 'currency',
    currency: APP_CONFIG.currency.code,
  }).format(amount);
}

// Short, human-readable order reference. Uses the END of the id: cuid ids start
// with a timestamp (orders placed close together share a prefix) and demo ids
// share a "demo_order" prefix, so the first characters are not distinctive.
export function formatOrderId(id) {
  return id ? id.slice(-8).toUpperCase() : '';
}
