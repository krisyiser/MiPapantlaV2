import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import webpush from 'web-push'

const subsPath = path.join(process.cwd(), 'src/data/push_subscriptions.json')
const configPath = path.join(process.cwd(), 'src/data/config.json')

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const force = searchParams.get('force')
    const test = searchParams.get('test')

    // 1. Load VAPID config
    let config
    try {
      const configContent = await fs.readFile(configPath, 'utf-8')
      config = JSON.parse(configContent)
    } catch {
      return NextResponse.json({ error: 'Configuración de llaves VAPID no encontrada.' }, { status: 400 })
    }

    const { publicKey, privateKey } = config.vapidKeys || {}
    if (!publicKey || !privateKey) {
      return NextResponse.json({ error: 'Llaves VAPID no configuradas en config.json.' }, { status: 400 })
    }

    // 2. Determine day and message
    const day = new Date().getDay()
    const title = 'MartesApp 🎁'
    let body = ''
    const url = '/restaurantes'

    if (force === 'monday' || (day === 1 && !force) || (test === 'true' && !force)) {
      body = 'No te olvides de aprovechar el MartesApp'
    } else if (force === 'tuesday' || (day === 2 && !force)) {
      body = 'Aprovecha el MartesApp y consigue descuentos'
    } else {
      return NextResponse.json({
        message: 'Hoy no es lunes ni martes. No se enviará notificación de campaña.',
        help: 'Puedes forzar el envío con: /api/cron/martes-app?force=monday o ?force=tuesday'
      })
    }

    // Set VAPID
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
      return NextResponse.json({ success: true, sentCount: 0, message: 'No hay suscriptores activos para enviar.' })
    }

    const payload = JSON.stringify({
      title,
      body,
      url
    })

    const sendPromises = subscriptions.map(async (subscription: webpush.PushSubscription) => {
      try {
        await webpush.sendNotification(subscription, payload)
        return { success: true, endpoint: subscription.endpoint, remove: false }
      } catch (error: unknown) {
        const webpushError = error as { statusCode?: number }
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
      totalCount: subscriptions.length,
      campaign: 'MartesApp',
      messageSent: body
    })

  } catch (error: unknown) {
    const err = error as Error
    console.error('Error in MartesApp cron API:', err)
    return NextResponse.json({ error: err.message || 'Error en el envío programado.' }, { status: 500 })
  }
}
