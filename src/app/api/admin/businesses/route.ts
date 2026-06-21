import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'

const filePath = path.join(process.cwd(), 'src/data/businesses.json')

export async function GET() {
  try {
    const fileContent = await fs.readFile(filePath, 'utf-8')
    const businesses = JSON.parse(fileContent)
    return NextResponse.json(businesses)
  } catch (error) {
    console.error('Error reading businesses.json:', error)
    return NextResponse.json({ error: 'Error al leer los negocios.' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, activo, menuDigitalActivo } = body

    if (id === undefined) {
      return NextResponse.json({ error: 'ID es requerido.' }, { status: 400 })
    }

    const fileContent = await fs.readFile(filePath, 'utf-8')
    const businesses = JSON.parse(fileContent)

    const index = businesses.findIndex((b: { id: number; activo?: boolean; menuDigitalActivo?: boolean }) => b.id === Number(id))
    if (index === -1) {
      return NextResponse.json({ error: 'Negocio no encontrado.' }, { status: 404 })
    }

    // Update fields if provided
    if (activo !== undefined) {
      businesses[index].activo = activo
    }
    if (menuDigitalActivo !== undefined) {
      businesses[index].menuDigitalActivo = menuDigitalActivo
    }

    // Write back
    await fs.writeFile(filePath, JSON.stringify(businesses, null, 2), 'utf-8')

    return NextResponse.json(businesses[index])
  } catch (error) {
    console.error('Error updating business:', error)
    return NextResponse.json({ error: 'Error al guardar los cambios.' }, { status: 500 })
  }
}
