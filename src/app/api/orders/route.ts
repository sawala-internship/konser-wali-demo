import { placeOrder } from '@/server/orders'

const STATUS = { SOLD_OUT: 409, INVALID_REQUEST: 400 } as const

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  const result = await placeOrder(body, new URL(request.url).hostname)
  if ('code' in result) {
    return Response.json(result, { status: STATUS[result.code] })
  }
  return Response.json(result, { status: 201 })
}
