import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// 批量增加功德 - 优化快速点击
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { count } = body

    if (!count || typeof count !== 'number' || count < 1 || count > 100) {
      return NextResponse.json(
        { error: '无效的点击数量' },
        { status: 400 }
      )
    }

    // 使用 upsert 优化性能 - 一次操作完成查询+更新
    const meritBox = await db.meritBox.upsert({
      where: {
        id: 'default'
      },
      update: {
        totalMerit: {
          increment: count
        }
      },
      create: {
        id: 'default',
        totalMerit: count
      }
    })

    return NextResponse.json({
      totalMerit: meritBox.totalMerit,
      addedCount: count,
      message: `功德增加 ${count} 点`
    })
  } catch (error) {
    console.error('批量增加功德失败:', error)
    return NextResponse.json(
      { error: '批量增加功德失败' },
      { status: 500 }
    )
  }
}