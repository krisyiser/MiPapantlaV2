import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import webPush from 'web-push'

const configPath = path.join(process.cwd(), 'src/data/config.json')

async function ensureConfigExists() {
  try {
    await fs.access(configPath)
  } catch {
    const defaultConfig = {
      carouselImages: [],
      vapidKeys: {
        publicKey: '',
        privateKey: ''
      }
    }
    await fs.mkdir(path.dirname(configPath), { recursive: true })
    await fs.writeFile(configPath, JSON.stringify(defaultConfig, null, 2), 'utf-8')
  }
}

export async function GET() {
  try {
    await ensureConfigExists()
    const fileContent = await fs.readFile(configPath, 'utf-8')
    const config = JSON.parse(fileContent)
    return NextResponse.json(config)
  } catch (error) {
    console.error('Error reading config.json:', error)
    return NextResponse.json({ error: 'Error al leer la configuración.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await ensureConfigExists()
    const body = await request.json()
    const { carouselImages, vapidKeys, action } = body

    const fileContent = await fs.readFile(configPath, 'utf-8')
    const config = JSON.parse(fileContent)

    if (action === 'generate-vapid') {
      try {
        const keys = webPush.generateVAPIDKeys()
        config.vapidKeys = {
          publicKey: keys.publicKey,
          privateKey: keys.privateKey
        }
      } catch (err) {
        console.error('Failed to generate VAPID keys, using fallback generation:', err)
        return NextResponse.json({ error: 'web-push no está listo o configurado.' }, { status: 500 })
      }
    } else {
      if (carouselImages !== undefined) {
        config.carouselImages = carouselImages
      }
      if (vapidKeys !== undefined) {
        config.vapidKeys = vapidKeys
      }
    }

    await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8')
    return NextResponse.json(config)
  } catch (error) {
    console.error('Error saving config:', error)
    return NextResponse.json({ error: 'Error al guardar la configuración.' }, { status: 500 })
  }
}
