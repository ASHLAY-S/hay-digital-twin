import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export default function Scene3D() {
  const mountRef = useRef(null)
  const [modelState, setModelState] = useState('loading')

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#111311')

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100000)
    camera.position.set(280, 210, 280)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xe9f0f5, 0x56534b, 1.8))
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.6)
    sun.position.set(-350, 650, 420)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    scene.add(sun)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.maxPolarAngle = Math.PI * 0.495
    controls.minDistance = 2
    controls.maxDistance = 12000
    controls.screenSpacePanning = true

    let model
    let disposed = false
    const loader = new GLTFLoader()
    loader.load(
      '/models/real-city.glb',
      (gltf) => {
        if (disposed) return
        model = gltf.scene
        model.traverse((object) => {
          if (!object.isMesh) return
          object.castShadow = true
          object.receiveShadow = true
          if (object.material) {
            const materials = Array.isArray(object.material) ? object.material : [object.material]
            materials.forEach((material) => {
              material.side = THREE.DoubleSide
              material.needsUpdate = true
            })
          }
        })
        scene.add(model)

        const bounds = new THREE.Box3().setFromObject(model)
        const center = bounds.getCenter(new THREE.Vector3())
        const size = bounds.getSize(new THREE.Vector3())
        const span = Math.max(size.x, size.y, size.z, 1)
        // Frame the actual building geometry closer instead of showing the whole textured ground tile.
        controls.target.set(center.x, center.y + span * 0.035, center.z)
        camera.near = Math.max(0.1, span / 10000)
        camera.far = span * 30
        camera.position.set(center.x + span * 0.48, center.y + span * 0.20, center.z + span * 0.48)
        camera.updateProjectionMatrix()
        controls.minDistance = span * 0.035
        controls.maxDistance = span * 3
        controls.update()
        setModelState('ready')
      },
      undefined,
      (error) => {
        console.error('Could not load /models/real-city.glb:', error)
        if (!disposed) setModelState('missing')
      }
    )

    let frame
    const animate = () => {
      frame = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    })
    resizeObserver.observe(container)

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      controls.dispose()
      scene.traverse((object) => {
        object.geometry?.dispose()
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => {
            Object.values(material).forEach((value) => {
              if (value?.isTexture) value.dispose()
            })
            material.dispose()
          })
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div className="scene-container" ref={mountRef}>
      {modelState !== 'ready' && (
        <div className="model-gate">
          <div className="gate-kicker">REAL-WORLD 3D ENVIRONMENT</div>
          <h1>{modelState === 'loading' ? 'Preparing the city' : 'Connect the real city model'}</h1>
          <p>
            {modelState === 'loading'
              ? 'Loading the textured geospatial scene…'
              : 'The viewer is ready. Add the exported GLB file to activate the real-world scene.'}
          </p>
          {modelState === 'missing' && (
            <div className="gate-steps">
              <a href="https://urbangeoanalytics.com/opengeoworld/" target="_blank" rel="noreferrer">
                1. Open OpenGeoWorld and build a 3D map
              </a>
              <span>2. In the final step, download the GLB model</span>
              <span>3. In this repository, create public/models/ and upload it as real-city.glb</span>
              <span>4. Refresh this preview</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
