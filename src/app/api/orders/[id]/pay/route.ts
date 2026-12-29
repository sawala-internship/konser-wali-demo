import { payOrder } from '@/server/orders'

const STATUS = { ORDER_NOT_FOUND: 404, ORDER_EXPIRED: 409 } as const

/** The request body is not read: only the server decides time and status. */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const result = await payOrder((await params).id)
  if ('code' in result) {
    return Response.json(result, { status: STATUS[result.code] })
  }
  return Response.json(result)
}
