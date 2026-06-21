import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No se recibió ningún archivo.' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const filename = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`
    const uploadDir = path.join(process.cwd(), 'public/uploads/carousel')

    await fs.mkdir(uploadDir, { recursive: true })
    const filePath = path.join(uploadDir, filename)
    await fs.writeFile(filePath, buffer)

    return NextResponse.json({
      success: true,
      url: `/uploads/carousel/${filename}`
    })
  } catch (error: unknown) {
    console.error('Error uploading file:', error)
    return NextResponse.json({ error: 'Error al subir el archivo.' }, { status: 500 })
  }
}
