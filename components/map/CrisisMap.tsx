"use client"

import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const getMarkerIcon = (severity: string) => {
  let color = '#3b82f6' // default
  if (severity === 'critical') color = '#ef4444'
  if (severity === 'high') color = '#f97316'
  if (severity === 'medium') color = '#eab308'
  if (severity === 'low') color = '#22c55e'
  
  const markerHtml = `
    <div style="
      background-color: ${color};
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 10px ${color}, 0 0 20px ${color};
      ${severity === 'critical' ? 'animation: pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;' : ''}
    "></div>
  `

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: markerHtml,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  })
}

// Map Updater Component to change center dynamically
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, map.getZoom())
  }, [center, map])
  return null
}

export default function CrisisMap({ crises, onSelect }: { crises: any[], onSelect: (id: string) => void }) {
  const [mounted, setMounted] = useState(false)
  const defaultCenter: [number, number] = [24.8607, 67.0011] // Karachi

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return <div className="h-full w-full bg-[#0b0f19] animate-pulse rounded-2xl"></div>

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden border border-white/10 shadow-lg relative z-0">
      <MapContainer 
        center={defaultCenter} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        {crises.map(crisis => (
          <Marker 
            key={crisis.id} 
            position={[crisis.location.lat, crisis.location.lng]}
            icon={getMarkerIcon(crisis.severity)}
            eventHandlers={{
              click: () => onSelect(crisis.id),
            }}
          >
            <Popup className="dark-popup">
              <div className="text-sm font-semibold">{crisis.type.toUpperCase()}</div>
              <div className="text-xs text-muted-foreground">{crisis.location.address || "Karachi"}</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
