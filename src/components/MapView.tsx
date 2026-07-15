import React, { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Popup, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix default icons
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Premium animated origin/destination icons
const originIcon = new L.DivIcon({
  html: `
    <div class="relative w-8 h-8 flex items-center justify-center">
      <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
      <div class="relative w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg shadow-blue-500/50 flex items-center justify-center text-white text-[10px] font-bold">A</div>
    </div>
  `,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

const destIcon = new L.DivIcon({
  html: `
    <div class="relative w-8 h-8 flex items-center justify-center">
      <div class="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75"></div>
      <div class="relative w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-lg shadow-red-500/50 flex items-center justify-center text-white text-[10px] font-bold">B</div>
    </div>
  `,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

function HeatmapLayer({ points }: { points: any[] }) {
  const map = useMap()
  const heatLayerRef = useRef<any>(null)

  useEffect(() => {
    if (!points || points.length === 0) return

    import('leaflet.heat').then(() => {
      if (heatLayerRef.current) map.removeLayer(heatLayerRef.current)
      
      const heatData = points.map(p => [p[0], p[1], 0.6])
      heatLayerRef.current = (L as any).heatLayer(heatData, {
        radius: 25,
        blur: 35,
        maxZoom: 17,
        gradient: { 0.2: '#0ea5e9', 0.4: '#10b981', 0.6: '#f59e0b', 0.8: '#f43f5e', 1.0: '#9f1239' },
      }).addTo(map)
    })

    return () => {
      if (heatLayerRef.current) map.removeLayer(heatLayerRef.current)
    }
  }, [points, map])

  return null
}

function AntPathLayer({ positions }: { positions: any[] }) {
  const map = useMap()
  const antPathRef = useRef<any>(null)

  useEffect(() => {
    if (!positions || positions.length === 0) return

    import('leaflet-ant-path').then((mod) => {
      const AntPath = mod.antPath || mod.AntPath || mod.default?.antPath || mod.default
      if (antPathRef.current) map.removeLayer(antPathRef.current)
      
      if (AntPath) {
        antPathRef.current = AntPath(positions, {
          delay: 400,
          dashArray: [10, 20],
          weight: 6,
          color: '#0ea5e9',
          pulseColor: '#bae6fd',
          paused: false,
          hardwareAccelerated: true,
        }).addTo(map)
      }
    })

    return () => {
      if (antPathRef.current) map.removeLayer(antPathRef.current)
    }
  }, [positions, map])

  return null
}

function MapCenterUpdater({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, 14, { animate: true, duration: 1.5 })
  }, [center, map])
  return null
}

export default function MapView({ center, routeData, originCoords, destCoords }: any) {
  const mapCenter = routeData
    ? [
        (routeData.fastest.coords[0][0] + routeData.fastest.coords[routeData.fastest.coords.length - 1][0]) / 2,
        (routeData.fastest.coords[0][1] + routeData.fastest.coords[routeData.fastest.coords.length - 1][1]) / 2,
      ]
    : center

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden shadow-2xl border border-white/10 ring-1 ring-black/5">
      <MapContainer center={center} zoom={14} style={{ height: '100%', width: '100%', background: '#09090b' }}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap & CartoDB'
        />

        {routeData && <MapCenterUpdater center={mapCenter as [number, number]} />}
        {routeData?.heatmap && <HeatmapLayer points={routeData.heatmap} />}

        {routeData?.fastest?.coords && (
          <Polyline
            positions={routeData.fastest.coords}
            pathOptions={{ color: '#3f3f46', weight: 4, opacity: 0.8, dashArray: '8, 12' }}
          >
            <Tooltip sticky className="!bg-black/80 !text-white !border-white/10 !backdrop-blur-md">Fastest Route</Tooltip>
          </Polyline>
        )}

        {routeData?.safest?.coords && <AntPathLayer positions={routeData.safest.coords} />}
        {originCoords && <Marker position={originCoords} icon={originIcon}><Popup>Origin</Popup></Marker>}
        {destCoords && <Marker position={destCoords} icon={destIcon}><Popup>Destination</Popup></Marker>}
      </MapContainer>
    </div>
  )
}
