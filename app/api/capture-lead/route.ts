import { NextRequest, NextResponse } from 'next/server'
import { Client } from '@notionhq/client'

const notion = new Client({ auth: process.env.NOTION_TOKEN })
const DATABASE_ID = process.env.NOTION_LEAD_DATABASE_ID!

export async function POST(req: NextRequest) {
  try {
    const { name, email } = await req.json()

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 })
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 })
    }

    await notion.pages.create({
      parent: { database_id: DATABASE_ID },
      properties: {
        Name: {
          title: [{ text: { content: name } }],
        },
        Email: {
          email: email,
        },
        Status: {
          select: { name: 'New' },
        },
        'Signed Up': {
          date: { start: new Date().toISOString() },
        },
        Source: {
          select: { name: 'Landing Page' },
        },
      },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Notion error:', err)
    return NextResponse.json({ error: 'Failed to save lead.' }, { status: 500 })
  }
}
