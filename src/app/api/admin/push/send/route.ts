import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import webpush from 'web-push'

const subsPath = path.join(process.cwd(), 'src/data/push_subscriptions.json')
const configPath = path.join(process.cwd(), 'src/data/config.json')

export async function GET() {
  try {
    let subscriptions = []
    try {
      const subsContent = await fs.readFile(subsPath, 'utf-8')
      subscriptions = JSON.parse(subsContent)
    } catch {
      subscriptions = []
    }
    return NextResponse.json({ subscriberCount: subscriptions.length })
  } catch (error) {
    return NextResponse.json({ subscriberCount: 0 })
  }
}

export async function POST(request: Request) {
  try {
    const { title, body, url } = await request.json()

    // Load VAPID config
    const configContent = await fs.readFile(configPath, 'utf-8')
    const config = JSON.parse(configContent)
    const { publicKey, privateKey } = config.vapidKeys || {}

    if (!publicKey || !privateKey) {
      return NextResponse.json({ error: 'Llaves VAPID no configuradas en el sistema.' }, { status: 400 })
    }

    // Set VAPID details
    webpush.setVapidDetails(
      'mailto:admin@mipapantla.com',
      publicKey,
      privateKey
    )

    // Load subscriptions
    let subscriptions = []
    try {
      const subsContent = await fs.readFile(subsPath, 'utf-8')
      subscriptions = JSON.parse(subsContent)
    } catch {
      return NextResponse.json({ success: true, sentCount: 0, message: 'No hay suscriptores activos.' })
    }

    const payload = JSON.stringify({
      title: title || 'MiPapantla',
      body: body || 'Nueva actualización',
      url: url || '/'
    })

    const sendPromises = subscriptions.map(async (subscription: webpush.PushSubscription) => {
      try {
        await webpush.sendNotification(subscription, payload)
        return { success: true, endpoint: subscription.endpoint, remove: false }
      } catch (error: unknown) {
        const webpushError = error as { statusCode?: number }
        console.error('Error sending notification to endpoint:', subscription.endpoint, error)
        if (webpushError.statusCode === 410 || webpushError.statusCode === 404) {
          return { success: false, endpoint: subscription.endpoint, remove: true }
        }
        return { success: false, endpoint: subscription.endpoint, remove: false }
      }
    })

    const results = await Promise.all(sendPromises)
    const successCount = results.filter(r => r.success).length
    const toRemove = results.filter(r => r.remove).map(r => r.endpoint)

    if (toRemove.length > 0) {
      const updatedSubs = subscriptions.filter((sub: webpush.PushSubscription) => !toRemove.includes(sub.endpoint))
      await fs.writeFile(subsPath, JSON.stringify(updatedSubs, null, 2), 'utf-8')
    }

    return NextResponse.json({
      success: true,
      sentCount: successCount,
      removedCount: toRemove.length,
      totalCount: subscriptions.length
    })

  } catch (error: unknown) {
    const err = error as Error
    console.error('Error in send push API:', err)
    return NextResponse.json({ error: err.message || 'Error al enviar notificaciones push.' }, { status: 500 })
  }
}
