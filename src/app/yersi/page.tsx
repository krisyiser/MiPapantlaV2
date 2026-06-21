'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import Link from 'next/link'

type Business = {
  id: number
  nombre: string
  giros: string[]
  direccion: string
  telefono: string
  photo: string
  activo?: boolean
  menuDigitalActivo?: boolean
  menuDigital?: unknown[]
}

type CarouselImage = {
  id: string
  url: string
  alt: string
}

type VapidKeys = {
  publicKey: string
  privateKey: string
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'businesses' | 'carousel' | 'push'>('businesses')
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [carouselImages, setCarouselImages] = useState<CarouselImage[]>([])
  const [vapidKeys, setVapidKeys] = useState<VapidKeys>({ publicKey: '', privateKey: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('todos')
  const [subscriberCount, setSubscriberCount] = useState(0)

  // Push notification fields
  const [pushTitle, setPushTitle] = useState('MiPapantla')
  const [pushBody, setPushBody] = useState('¡Hola! Tenemos nuevas actualizaciones para ti.')
  const [pushUrl, setPushUrl] = useState('/')

  // Carousel form fields
  const [newImageUrl, setNewImageUrl] = useState('')
  const [newImageAlt, setNewImageAlt] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Feedback states
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' | '' }>({ text: '', type: '' })

  const showStatus = useCallback((text: string, type: 'success' | 'error') => {
    setStatusMsg({ text, type })
    setTimeout(() => setStatusMsg({ text: '', type: '' }), 4000)
  }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      // Fetch businesses
      const resB = await fetch('/api/admin/businesses')
      if (resB.ok) {
        const dataB = await resB.json()
        setBusinesses(dataB)
      }

      // Fetch config
      const resC = await fetch('/api/admin/config')
      if (resC.ok) {
        const dataC = await resC.json()
        setCarouselImages(dataC.carouselImages || [])
        setVapidKeys(dataC.vapidKeys || { publicKey: '', privateKey: '' })
      }

      // Fetch push stats
      const resP = await fetch('/api/admin/push/send')
      if (resP.ok) {
        const dataP = await resP.json()
        setSubscriberCount(dataP.subscriberCount || 0)
      }
    } catch (error) {
      console.error('Error fetching admin data:', error)
      showStatus('Error al cargar datos del sistema.', 'error')
    } finally {
      setLoading(false)
    }
  }, [showStatus])

  // Load initial data
  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Toggle business active state
  const handleToggleActive = async (id: number, currentVal: boolean) => {
    try {
      const newVal = !currentVal
      const res = await fetch('/api/admin/businesses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, activo: newVal })
      })

      if (res.ok) {
        setBusinesses(prev =>
          prev.map(b => (b.id === id ? { ...b, activo: newVal } : b))
        )
        showStatus('Negocio actualizado con éxito.', 'success')
      } else {
        showStatus('Error al actualizar negocio.', 'error')
      }
    } catch (err) {
      showStatus('Error en la red.', 'error')
    }
  }

  // Toggle digital menu active state
  const handleToggleMenu = async (id: number, currentVal: boolean) => {
    try {
      const newVal = !currentVal
      const res = await fetch('/api/admin/businesses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, menuDigitalActivo: newVal })
      })

      if (res.ok) {
        setBusinesses(prev =>
          prev.map(b => (b.id === id ? { ...b, menuDigitalActivo: newVal } : b))
        )
        showStatus('Menú digital actualizado con éxito.', 'success')
      } else {
        showStatus('Error al actualizar menú digital.', 'error')
      }
    } catch (err) {
      showStatus('Error en la red.', 'error')
    }
  }

  // Generate VAPID Keys
  const handleGenerateVapid = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate-vapid' })
      })

      if (res.ok) {
        const data = await res.json()
        setVapidKeys(data.vapidKeys)
        showStatus('Nuevas llaves VAPID generadas y guardadas.', 'success')
      } else {
        const errData = await res.json()
        showStatus(errData.error || 'Error al generar llaves VAPID.', 'error')
      }
    } catch (err) {
      showStatus('Error en la comunicación con el servidor.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Save VAPID Keys manually
  const handleSaveVapid = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vapidKeys })
      })

      if (res.ok) {
        showStatus('Llaves VAPID guardadas con éxito.', 'success')
      } else {
        showStatus('Error al guardar llaves.', 'error')
      }
    } catch (err) {
      showStatus('Error en la red.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Add Carousel Image
  const handleAddCarouselImage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newImageUrl) {
      showStatus('Se requiere la URL de la imagen.', 'error')
      return
    }

    const newItem: CarouselImage = {
      id: `img-${Date.now()}`,
      url: newImageUrl,
      alt: newImageAlt || 'Imagen del carrusel'
    }

    const updatedImages = [...carouselImages, newItem]

    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carouselImages: updatedImages })
      })

      if (res.ok) {
        setCarouselImages(updatedImages)
        setNewImageUrl('')
        setNewImageAlt('')
        showStatus('Imagen agregada al carrusel.', 'success')
      } else {
        showStatus('Error al guardar la imagen en el carrusel.', 'error')
      }
    } catch (err) {
      showStatus('Error de red.', 'error')
    }
  }

  // Upload Carousel Image File
  const handleUploadCarouselImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setLoading(true)
    const file = files[0]
    const formData = new FormData()
    formData.append('file', file)

    try {
      const resUpload = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      })

      if (resUpload.ok) {
        const dataUpload = await resUpload.json()
        const newItem: CarouselImage = {
          id: `img-${Date.now()}`,
          url: dataUpload.url,
          alt: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
        }
        const updatedImages = [...carouselImages, newItem]

        const resConfig = await fetch('/api/admin/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ carouselImages: updatedImages })
        })

        if (resConfig.ok) {
          setCarouselImages(updatedImages)
          showStatus('Imagen subida y agregada al carrusel.', 'success')
        } else {
          showStatus('Error al vincular imagen subida al carrusel.', 'error')
        }
      } else {
        showStatus('Error al subir el archivo.', 'error')
      }
    } catch (err) {
      showStatus('Error de red al subir archivo.', 'error')
    } finally {
      setLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Delete Carousel Image
  const handleDeleteCarouselImage = async (id: string) => {
    const updatedImages = carouselImages.filter(img => img.id !== id)
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carouselImages: updatedImages })
      })

      if (res.ok) {
        setCarouselImages(updatedImages)
        showStatus('Imagen eliminada del carrusel.', 'success')
      } else {
        showStatus('Error al eliminar imagen.', 'error')
      }
    } catch (err) {
      showStatus('Error de red.', 'error')
    }
  }

  // Send Push Notification
  const handleSendPush = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/admin/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pushTitle,
          body: pushBody,
          url: pushUrl
        })
      })

      if (res.ok) {
        const result = await res.json()
        showStatus(`Notificaciones enviadas con éxito a ${result.sentCount} usuarios.`, 'success')
      } else {
        const errData = await res.json()
        showStatus(errData.error || 'Error al enviar notificaciones.', 'error')
      }
    } catch (err) {
      showStatus('Error en la comunicación con el servidor.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Subscribe current browser (Helper)
  const subscribeBrowser = async () => {
    if (!vapidKeys.publicKey) {
      showStatus('Debes configurar la llave pública VAPID primero.', 'error')
      return
    }

    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      showStatus('Este navegador no soporta notificaciones push.', 'error')
      return
    }

    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        showStatus('Permiso de notificaciones denegado.', 'error')
        return
      }

      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKeys.publicKey)
      })

      const res = await fetch('/api/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription)
      })

      if (res.ok) {
        showStatus('¡Este dispositivo ha sido suscrito con éxito!', 'success')
        fetchData() // Refresh count
      } else {
        showStatus('Error al enviar la suscripción al servidor.', 'error')
      }
    } catch (err: unknown) {
      const error = err as Error
      console.error(error)
      showStatus(`Fallo en la suscripción: ${error.message}`, 'error')
    }
  }

  // Helper helper to convert public key
  function urlBase64ToUint8Array(base64String: string) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
    const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/')
    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  // Filter businesses
  const filteredBusinesses = businesses.filter(b => {
    const matchesSearch = b.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.giros.some(g => g.toLowerCase().includes(searchTerm.toLowerCase()))
    
    if (categoryFilter === 'todos') return matchesSearch
    if (categoryFilter === 'hoteles') return matchesSearch && b.giros.includes('hotel')
    if (categoryFilter === 'restaurantes') return matchesSearch && b.giros.includes('restaurante')
    if (categoryFilter === 'servicios') return matchesSearch && b.giros.some(g => g !== 'hotel' && g !== 'restaurante')
    return matchesSearch
  })

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f1f5f9] font-sans antialiased">
      {/* Header */}
      <header className="border-b border-[#1e293b] bg-[#0b0f19] px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-[#bb904d] font-bold text-lg hover:underline flex items-center gap-1">
            ← Volver a la App
          </Link>
          <span className="text-[#475569]">|</span>
          <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            Panel de Control <span className="bg-[#bb904d]/20 text-[#bb904d] text-xs px-2 py-0.5 rounded font-mono uppercase tracking-widest">Secret</span>
          </h1>
        </div>
        {loading && (
          <span className="text-xs text-[#bb904d] animate-pulse font-mono">
            Procesando...
          </span>
        )}
      </header>

      <div className="flex min-h-[calc(100vh-61px)]">
        {/* Sidebar */}
        <aside className="w-64 border-r border-[#1e293b] bg-[#0f172a] p-4 flex flex-col gap-2">
          <button
            onClick={() => setActiveTab('businesses')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-150 border ${
              activeTab === 'businesses'
                ? 'bg-[#1e293b] border-[#bb904d] text-white'
                : 'border-transparent text-[#94a3b8] hover:bg-[#1e293b]/50 hover:text-white'
            }`}
          >
            📋 Negocios e Interfaces
          </button>
          <button
            onClick={() => setActiveTab('carousel')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-150 border ${
              activeTab === 'carousel'
                ? 'bg-[#1e293b] border-[#bb904d] text-white'
                : 'border-transparent text-[#94a3b8] hover:bg-[#1e293b]/50 hover:text-white'
            }`}
          >
            🖼️ Carrusel Principal
          </button>
          <button
            onClick={() => setActiveTab('push')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-150 border ${
              activeTab === 'push'
                ? 'bg-[#1e293b] border-[#bb904d] text-white'
                : 'border-transparent text-[#94a3b8] hover:bg-[#1e293b]/50 hover:text-white'
            }`}
          >
            🔔 Notificaciones Push
          </button>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6 overflow-y-auto max-w-5xl">
          {/* Status Message Banner */}
          {statusMsg.text && (
            <div
              className={`mb-4 px-4 py-2.5 rounded-lg text-xs font-mono border transition-all duration-200 ${
                statusMsg.type === 'success'
                  ? 'bg-[#064e3b]/80 border-[#059669] text-[#a7f3d0]'
                  : 'bg-[#7f1d1d]/80 border-[#dc2626] text-[#fca5a5]'
              }`}
            >
              {statusMsg.type === 'success' ? '✓ ' : '✗ '}
              {statusMsg.text}
            </div>
          )}

          {/* TAB 1: Businesses */}
          {activeTab === 'businesses' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1e293b] pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white">Administrar Negocios e Interfaces</h2>
                  <p className="text-xs text-[#94a3b8] mt-0.5">Habilita/deshabilita cards en secciones principales o menus digitales.</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Buscar negocio..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="bg-[#0f172a] border border-[#1e293b] rounded px-3 py-1.5 text-xs text-white placeholder-[#475569] focus:outline-none focus:border-[#bb904d]"
                  />
                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="bg-[#0f172a] border border-[#1e293b] rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#bb904d]"
                  >
                    <option value="todos">Todos los giros</option>
                    <option value="restaurantes">Restaurantes</option>
                    <option value="hoteles">Hoteles</option>
                    <option value="servicios">Otros Servicios</option>
                  </select>
                </div>
              </div>

              {/* Businesses list (high density) */}
              <div className="border border-[#1e293b] rounded-lg bg-[#0f172a] overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#1e293b] bg-[#1e293b]/40 text-xs font-mono uppercase tracking-wider text-[#94a3b8]">
                      <th className="px-4 py-2.5">Negocio</th>
                      <th className="px-4 py-2.5">Giros</th>
                      <th className="px-4 py-2.5 text-center">Estado (Card Visible)</th>
                      <th className="px-4 py-2.5 text-center">Menú Digital (Si Aplica)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e293b] text-xs">
                    {filteredBusinesses.map(b => (
                      <tr key={b.id} className="hover:bg-[#1e293b]/20 transition-colors">
                        <td className="px-4 py-3 font-semibold text-white">
                          {b.nombre}
                          <span className="block text-[10px] text-[#475569] font-mono mt-0.5">ID: {b.id}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {b.giros.map(g => (
                              <span key={g} className="bg-[#1e293b] border border-[#334155] px-1.5 py-0.5 rounded text-[10px] text-[#94a3b8] uppercase font-mono">
                                {g}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleToggleActive(b.id, b.activo !== false)}
                            className={`px-3 py-1 rounded font-mono text-[10px] uppercase font-bold border transition-all ${
                              b.activo !== false
                                ? 'bg-[#064e3b]/85 border-[#059669] text-[#34d399] hover:bg-[#064e3b]'
                                : 'bg-[#7f1d1d]/85 border-[#dc2626] text-[#f87171] hover:bg-[#7f1d1d]'
                            }`}
                          >
                            {b.activo !== false ? 'Activo' : 'Inactivo'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {b.menuDigital && b.menuDigital.length > 0 ? (
                            <button
                              onClick={() => handleToggleMenu(b.id, b.menuDigitalActivo !== false)}
                              className={`px-3 py-1 rounded font-mono text-[10px] uppercase font-bold border transition-all ${
                                b.menuDigitalActivo !== false
                                  ? 'bg-[#1e293b] border-[#bb904d] text-[#bb904d] hover:bg-[#2c3e50]'
                                  : 'bg-[#0f172a] border-[#334155] text-[#475569] hover:bg-[#1e293b]/30'
                              }`}
                            >
                              {b.menuDigitalActivo !== false ? 'Menú Habilitado' : 'Menú Deshabilitado'}
                            </button>
                          ) : (
                            <span className="text-[#475569] font-mono text-[10px] italic">No requiere menú</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filteredBusinesses.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-[#475569] italic">
                          No se encontraron negocios.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: Carousel Images */}
          {activeTab === 'carousel' && (
            <div className="space-y-6">
              <div className="border-b border-[#1e293b] pb-4">
                <h2 className="text-xl font-bold text-white">Carrusel de Imágenes de Pantalla Principal</h2>
                <p className="text-xs text-[#94a3b8] mt-0.5">Controla las imágenes destacadas que los usuarios ven al iniciar la aplicación.</p>
              </div>

              {/* Form and Upload Container */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Upload Image Section */}
                <div className="border border-[#1e293b] rounded-lg bg-[#0f172a] p-4 space-y-4">
                  <h3 className="text-sm font-semibold text-white uppercase font-mono tracking-wider border-b border-[#1e293b] pb-2">Subir Imagen Local</h3>
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-[#1e293b] hover:border-[#bb904d] rounded-lg p-6 bg-[#0b0f19]/50 transition-colors">
                    <svg className="w-8 h-8 text-[#475569] mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    <label className="bg-[#1e293b] border border-[#bb904d] text-white hover:bg-[#bb904d] hover:text-black cursor-pointer font-bold px-3 py-1.5 rounded text-xs transition-colors">
                      Elegir archivo e iniciar subida
                      <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleUploadCarouselImage}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[10px] text-[#475569] mt-2 font-mono">JPG, PNG o WEBP. Guardado local inmediato.</span>
                  </div>
                </div>

                {/* Add Image via URL */}
                <form onSubmit={handleAddCarouselImage} className="border border-[#1e293b] rounded-lg bg-[#0f172a] p-4 space-y-4">
                  <h3 className="text-sm font-semibold text-white uppercase font-mono tracking-wider border-b border-[#1e293b] pb-2">Agregar por URL Externa</h3>
                  <div className="space-y-3 text-xs">
                    <div className="flex flex-col gap-1">
                      <label className="text-[#94a3b8] font-mono">URL de la Imagen:</label>
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/..."
                        value={newImageUrl}
                        onChange={e => setNewImageUrl(e.target.value)}
                        className="bg-[#0b0f19] border border-[#1e293b] rounded px-3 py-2 text-white placeholder-[#475569] focus:outline-none focus:border-[#bb904d]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[#94a3b8] font-mono">Texto Alternativo (Alt):</label>
                      <input
                        type="text"
                        placeholder="Mi Papantla Vista Aérea"
                        value={newImageAlt}
                        onChange={e => setNewImageAlt(e.target.value)}
                        className="bg-[#0b0f19] border border-[#1e293b] rounded px-3 py-2 text-white placeholder-[#475569] focus:outline-none focus:border-[#bb904d]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-[#bb904d] hover:bg-[#9a7337] text-black font-bold py-2 rounded text-xs transition-all uppercase tracking-wide"
                    >
                      Añadir Imagen
                    </button>
                  </div>
                </form>
              </div>

              {/* Current Carousel Images list */}
              <div className="border border-[#1e293b] rounded-lg bg-[#0f172a] p-4 space-y-4">
                <h3 className="text-sm font-semibold text-white uppercase font-mono tracking-wider border-b border-[#1e293b] pb-2">Imágenes Activas en el Carrusel ({carouselImages.length})</h3>
                {carouselImages.length === 0 ? (
                  <p className="text-xs text-[#475569] italic">No hay imágenes configuradas. Se usará el fallback de Google Drive.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {carouselImages.map(img => (
                      <div key={img.id} className="border border-[#1e293b] rounded bg-[#0b0f19] overflow-hidden flex flex-col justify-between group relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.url}
                          alt={img.alt}
                          className="w-full h-32 object-cover"
                        />
                        <div className="p-2 space-y-1">
                          <p className="text-[10px] text-white truncate font-semibold" title={img.alt}>{img.alt}</p>
                          <p className="text-[9px] text-[#475569] truncate font-mono" title={img.url}>{img.url}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteCarouselImage(img.id)}
                          className="absolute top-2 right-2 bg-red-600/90 text-white hover:bg-red-700 p-1.5 rounded transition-all opacity-0 group-hover:opacity-100 shadow-md text-xs font-bold"
                          title="Eliminar del Carrusel"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Push Notifications */}
          {activeTab === 'push' && (
            <div className="space-y-6">
              <div className="border-b border-[#1e293b] pb-4">
                <h2 className="text-xl font-bold text-white">Configuración y Envíos de Notificaciones Push</h2>
                <p className="text-xs text-[#94a3b8] mt-0.5">Controla la infraestructura de Push, suscríbete para probar y haz envíos globales.</p>
              </div>

              {/* Subscriptions count Card */}
              <div className="bg-[#0f172a] border border-[#1e293b] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase font-mono tracking-wider">Usuarios Suscritos</h3>
                  <p className="text-3xl font-extrabold text-[#bb904d] mt-1">{subscriberCount}</p>
                  <p className="text-[10px] text-[#475569] font-mono mt-1">Dispositivos listos para recibir actualizaciones.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={subscribeBrowser}
                    className="bg-[#1e293b] border border-[#bb904d] text-white hover:bg-[#bb904d] hover:text-black font-bold px-3 py-2 rounded text-xs transition-colors"
                  >
                    🔔 Suscribir este Dispositivo/Navegador
                  </button>
                  <button
                    onClick={fetchData}
                    className="bg-transparent hover:bg-[#1e293b] text-[#94a3b8] border border-[#334155] font-semibold px-3 py-2 rounded text-xs transition-colors"
                  >
                    ↻ Refrescar Contador
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* VAPID settings */}
                <form onSubmit={handleSaveVapid} className="border border-[#1e293b] rounded-lg bg-[#0f172a] p-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#1e293b] pb-2">
                    <h3 className="text-sm font-semibold text-white uppercase font-mono tracking-wider">Servidor Web Push (VAPID)</h3>
                    <button
                      type="button"
                      onClick={handleGenerateVapid}
                      className="text-[10px] text-[#bb904d] hover:underline font-mono"
                    >
                      Autogenerar llaves
                    </button>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div className="flex flex-col gap-1">
                      <label className="text-[#94a3b8] font-mono">Llave Pública (VAPID Public Key):</label>
                      <textarea
                        value={vapidKeys.publicKey}
                        onChange={e => setVapidKeys(prev => ({ ...prev, publicKey: e.target.value }))}
                        className="bg-[#0b0f19] border border-[#1e293b] rounded px-3 py-2 text-white font-mono text-[10px] h-16 focus:outline-none focus:border-[#bb904d]"
                        placeholder="Ej: BEl3vXw..."
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[#94a3b8] font-mono">Llave Privada (VAPID Private Key):</label>
                      <textarea
                        value={vapidKeys.privateKey}
                        onChange={e => setVapidKeys(prev => ({ ...prev, privateKey: e.target.value }))}
                        className="bg-[#0b0f19] border border-[#1e293b] rounded px-3 py-2 text-white font-mono text-[10px] h-16 focus:outline-none focus:border-[#bb904d]"
                        placeholder="Llave privada de firma"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-[#1e293b] hover:bg-[#334155] border border-[#334155] text-white font-bold py-2 rounded text-xs transition-all uppercase tracking-wide"
                    >
                      Guardar Configuración de Llaves
                    </button>
                  </div>
                </form>

                {/* Send Push Form */}
                <form onSubmit={handleSendPush} className="border border-[#1e293b] rounded-lg bg-[#0f172a] p-4 space-y-4">
                  <h3 className="text-sm font-semibold text-white uppercase font-mono tracking-wider border-b border-[#1e293b] pb-2">Enviar Notificación Push</h3>
                  <div className="space-y-3 text-xs">
                    <div className="flex flex-col gap-1">
                      <label className="text-[#94a3b8] font-mono">Título:</label>
                      <input
                        type="text"
                        value={pushTitle}
                        onChange={e => setPushTitle(e.target.value)}
                        className="bg-[#0b0f19] border border-[#1e293b] rounded px-3 py-2 text-white focus:outline-none focus:border-[#bb904d]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[#94a3b8] font-mono">Mensaje (Cuerpo):</label>
                      <textarea
                        value={pushBody}
                        onChange={e => setPushBody(e.target.value)}
                        className="bg-[#0b0f19] border border-[#1e293b] rounded px-3 py-2 text-white h-16 focus:outline-none focus:border-[#bb904d]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[#94a3b8] font-mono">URL de Destino (al pulsar):</label>
                      <input
                        type="text"
                        value={pushUrl}
                        onChange={e => setPushUrl(e.target.value)}
                        className="bg-[#0b0f19] border border-[#1e293b] rounded px-3 py-2 text-white focus:outline-none focus:border-[#bb904d]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading || !vapidKeys.publicKey}
                      className="w-full bg-red-700/80 hover:bg-red-700 text-white font-bold py-2 rounded text-xs transition-all uppercase tracking-wide disabled:opacity-50"
                    >
                      Enviar Notificación Push a Todos los Suscriptores
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
