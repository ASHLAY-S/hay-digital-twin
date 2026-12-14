
import { useEffect, useRef } from 'react'
import {
  Viewer,
  Ion,
  createWorldTerrainAsync,
  createOsmBuildingsAsync,
  Cartesian3,
  Color,
} from 'cesium'

import 'cesium/Build/Cesium/Widgets/widgets.css'

function CesiumScene() {
  const containerRef = useRef(null)

  useEffect(() => {
    let viewer
    let cancelled = false

    async function initializeScene() {
      try {
        Ion.defaultAccessToken =
          import.meta.env.VITE_CESIUM_ION_TOKEN

        viewer = new Viewer(containerRef.current, {
          terrainProvider: await createWorldTerrainAsync(),
          animation: false,
          timeline: false,
          baseLayerPicker: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          fullscreenButton: false,
          infoBox: false,
          selectionIndicator: false,
        })

        if (cancelled) {
          viewer.destroy()
          return
        }

        viewer.scene.globe.baseColor = Color.BLACK

        const buildings = await createOsmBuildingsAsync()

        if (cancelled) {
          viewer.destroy()
          return
        }

        viewer.scene.primitives.add(buildings)

        viewer.camera.flyTo({
          destination: Cartesian3.fromDegrees(
            46.6753,
            24.7136,
            3500
          ),
          duration: 3,
        })

      } catch (error) {
        console.error('Cesium initialization error:', error)
      }
    }

    initializeScene()

    return () => {
      cancelled = true
      if (viewer && !viewer.isDestroyed()) {
        viewer.destroy()
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="cesium-container"
    />
  )
}

export default CesiumScene
