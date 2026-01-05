import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// 获取功德总数
export async function GET() {
  try {
    // 使用固定ID获取记录
    let meritBox = await db.meritBox.findUnique({
      where: {
        id: 'default'
      }
    })
    
    if (!meritBox) {
      // 如果没有记录，创建一个初始记录
      meritBox = await db.meritBox.create({
        data: {
          id: 'default',
          totalMerit: 0
        }
      })
    }

    return NextResponse.json({
      totalMerit: meritBox.totalMerit
    })
  } catch (error) {
    console.error('获取功德数失败:', error)
    return NextResponse.json(
      { error: '获取功德数失败' },
      { status: 500 }
    )
  }
}

// 增加1点功德
export async function POST() {
  try {
    // 使用 upsert 优化性能 - 一次操作完成查询+更新
    const meritBox = await db.meritBox.upsert({
      where: {
        id: 'default' // 使用固定ID确保只有一条记录
      },
      update: {
        totalMerit: {
          increment: 1
        }
      },
      create: {
        id: 'default',
        totalMerit: 1
      }
    })

    return NextResponse.json({
      totalMerit: meritBox.totalMerit,
      message: '功德增加成功'
    })
  } catch (error) {
    console.error('增加功德失败:', error)
    return NextResponse.json(
      { error: '增加功德失败' },
      { status: 500 }
    )
  }
}

// 更新功德总数（管理员功能）
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { totalMerit } = body

    if (typeof totalMerit !== 'number' || totalMerit < 0) {
      return NextResponse.json(
        { error: '功德数必须是非负整数' },
        { status: 400 }
      )
    }

    // 使用 upsert 优化性能
    const meritBox = await db.meritBox.upsert({
      where: {
        id: 'default'
      },
      update: {
        totalMerit: totalMerit
      },
      create: {
        id: 'default',
        totalMerit: totalMerit
      }
    })

    return NextResponse.json({
      totalMerit: meritBox.totalMerit,
      message: '功德数更新成功'
    })
  } catch (error) {
    console.error('更新功德数失败:', error)
    return NextResponse.json(
      { error: '更新功德数失败' },
      { status: 500 }
    )
  }
}