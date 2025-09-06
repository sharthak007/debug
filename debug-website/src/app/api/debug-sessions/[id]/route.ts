import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key')

async function getUserId(request: NextRequest): Promise<string | null> {
  try {
    const token = request.cookies.get('auth-token')?.value
    if (!token) return null

    const { payload } = await jwtVerify(token, secret)
    return payload.userId as string
  } catch {
    return null
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const session = await prisma.debugSession.findFirst({
      where: {
        id: params.id,
        userId,
      },
    })

    if (!session) {
      return NextResponse.json(
        { error: 'Debug session not found' },
        { status: 404 }
      )
    }

    await prisma.debugSession.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Debug session deleted successfully' })
  } catch (error) {
    console.error('Failed to delete debug session:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
