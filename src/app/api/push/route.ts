import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'

const subsPath = path.join(process.cwd(), 'src/data/push_subscriptions.json')
const configPath = path.join(process.cwd(), 'src/data/config.json')

async function ensureFileExists(filePath: string, defaultContent: unknown) {
  try {
    await fs.access(filePath)
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true })
    await fs.writeFile(filePath, JSON.stringify(defaultContent, null, 2), 'utf-8')
  }
}

export async function GET() {
  try {
    // Return VAPID public key
    await ensureFileExists(configPath, { carouselImages: [], vapidKeys: { publicKey: '', privateKey: '' } })
    const configContent = await fs.readFile(configPath, 'utf-8')
    const config = JSON.parse(configContent)
    return NextResponse.json({ publicKey: config.vapidKeys?.publicKey || '' })
  } catch (error) {
    console.error('Error in push GET:', error)
    return NextResponse.json({ publicKey: '' })
  }
}

export async function POST(request: Request) {
  try {
    await ensureFileExists(subsPath, [])
    const subscription = await request.json()

    if (!subscription || !subscription.endpoint) {
      return NextResponse.json({ error: 'Suscripción inválida.' }, { status: 400 })
    }

    const subsContent = await fs.readFile(subsPath, 'utf-8')
    const subscriptions = JSON.parse(subsContent)

    // Check if subscription endpoint already exists
    const exists = subscriptions.some((sub: { endpoint: string }) => sub.endpoint === subscription.endpoint)
    if (!exists) {
      subscriptions.push(subscription)
      await fs.writeFile(subsPath, JSON.stringify(subscriptions, null, 2), 'utf-8')
    }

    return NextResponse.json({ success: true, message: 'Suscrito con éxito.' })
  } catch (error) {
    console.error('Error storing subscription:', error)
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 })
  }
}
