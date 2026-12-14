import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const CENTER = { lat: 24.76841, lon: 46.60481 }
const BOUNDS = { south: 24.7635, west: 46.5985, north: 24.7733, east: 46.6111 }

function makeMaterial(color, roughness = 0.82, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

function project(lon, lat) {
  const scale = 111320
  return {
    x: (lon - CENTER.lon) * scale * Math.cos(CENTER.lat * Math.PI / 180),
    z: -(lat - CENTER.lat) * scale
  }
}

function wayPoints(way, nodes) {
  return (way.nodes || []).map(id => nodes.get(id)).filter(Boolean).map(n => project(n.lon, n.lat))
}

export default function Scene3D() {
  const mountRef = useRef(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#171a18')
    scene.fog = new THREE.Fog('#171a18', 850, 2200)

    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.5, 5000)
    camera.position.set(560, 430, 650)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    container.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 12, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.055
    controls.maxPolarAngle = Math.PI / 2.02
    controls.minDistance = 120
    controls.maxDistance = 1500

    scene.add(new THREE.HemisphereLight(0xd9dfdc, 0x34312b, 2.0))
    const sun = new THREE.DirectionalLight(0xffdfbd, 3.0)
    sun.position.set(-450, 700, 350)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left = -900
    sun.shadow.camera.right = 900
    sun.shadow.camera.top = 900
    sun.shadow.camera.bottom = -900
    scene.add(sun)

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), makeMaterial('#77766e', 1))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -2
    ground.receiveShadow = true
    scene.add(ground)

    const base = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), makeMaterial('#5c5c55', 1))
    base.rotation.x = -Math.PI / 2
    base.position.y = -1
    base.receiveShadow = true
    scene.add(base)

    const roadMat = makeMaterial('#292b29', 0.96)
    const sidewalkMat = makeMaterial('#aaa69b', 0.95)
    const buildingMats = [
      makeMaterial('#b8ad9b'), makeMaterial('#c5b9a5'), makeMaterial('#8e918b'),
      makeMaterial('#a69d8d'), makeMaterial('#777e7b'), makeMaterial('#c9c2b4')
    ]
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#52615f', roughness: 0.24, metalness: 0.28,
      clearcoat: 0.7, clearcoatRoughness: 0.2
    })

    function addRoad(points, width, material, y = 0.05) {
      if (points.length < 2) return
      const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p.x, y, p.z)))
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(12, points.length * 8), width / 2, 8, false), material)
      mesh.receiveShadow = true
      scene.add(mesh)
    }

    function addBuilding(points, tags, index) {
      if (points.length < 4) return
      const shape = new THREE.Shape()
      shape.moveTo(points[0].x, -points[0].z)
      for (let i = 1; i < points.length; i++) shape.lineTo(points[i].x, -points[i].z)
      shape.closePath()

      const levels = Number(tags['building:levels']) || Number(tags.levels) || 2
      const taggedHeight = parseFloat(tags.height)
      const height = Math.max(5, Math.min(95, taggedHeight || levels * 3.6))
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 1 })
      geometry.rotateX(-Math.PI / 2)
      geometry.computeVertexNormals()
      const material = buildingMats[index % buildingMats.length]
      const building = new THREE.Mesh(geometry, material)
      building.position.y = 0.1
      building.castShadow = true
      building.receiveShadow = true
      scene.add(building)

      // Recessed-looking roof cap and a restrained glazed frontage.
      const box = new THREE.Box3().setFromPoints(points.map(p => new THREE.Vector3(p.x, 0, p.z)))
      const width = box.max.x - box.min.x
      const depth = box.max.z - box.min.z
      if (width > 14 && depth > 10) {
        const roof = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.45, depth * 0.94), makeMaterial('#d0c7b7', 0.78))
        roof.position.set((box.min.x + box.max.x) / 2, height + 0.18, (box.min.z + box.max.z) / 2)
        roof.castShadow = true
        scene.add(roof)
      }
    }

    function addFallbackDistrict() {
      // Only used if the public map service is unavailable.
      const blocks = [
        [-220, -160, 105, 62, 24], [-70, -220, 90, 70, 35],
        [115, -165, 115, 65, 29], [260, -80, 90, 82, 18],
        [-260, 60, 90, 72, 20], [-70, 110, 125, 80, 31],
        [115, 105, 110, 70, 25], [275, 180, 95, 75, 22]
      ]
      blocks.forEach(([x,z,w,d,h], i) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), buildingMats[i % buildingMats.length])
        mesh.position.set(x,h/2,z)
        mesh.castShadow = true
        mesh.receiveShadow = true
        scene.add(mesh)
      })
    }

    let disposed = false
    const query = `[out:json][timeout:25];(way["building"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});way["highway"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east}););out body;>;out skel qt;`
    fetch('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query))
      .then(response => {
        if (!response.ok) throw new Error('Map data request failed')
        return response.json()
      })
      .then(data => {
        if (disposed) return
        const nodes = new Map(data.elements.filter(e => e.type === 'node').map(n => [n.id, n]))
        const ways = data.elements.filter(e => e.type === 'way')
        let buildingCount = 0
        ways.forEach((way, index) => {
          const points = wayPoints(way, nodes)
          if (way.tags?.building && points.length >= 4) {
            addBuilding(points, way.tags, buildingCount++)
          } else if (way.tags?.highway && points.length >= 2) {
            const highway = way.tags.highway
            const width = ['motorway','trunk','primary'].includes(highway) ? 13 :
              ['secondary','tertiary'].includes(highway) ? 8 :
              ['residential','unclassified'].includes(highway) ? 5 : 2.5
            addRoad(points, width, roadMat, 0.04 + (index % 3) * 0.002)
          }
        })
        if (buildingCount === 0) addFallbackDistrict()
      })
      .catch(() => {
        if (!disposed) addFallbackDistrict()
      })

    // Fine-grain plaza paving grid, kept subtle so the geometry remains the focus.
    const grid = new THREE.GridHelper(1700, 85, 0x77766e, 0x77766e)
    grid.position.y = -1.85
    grid.material.transparent = true
    grid.material.opacity = 0.12
    scene.add(grid)

    controls.update()
    let animationId
    const animate = () => {
      animationId = requestAnimationFrame(animate)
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
      cancelAnimationFrame(animationId)
      resizeObserver.disconnect()
      controls.dispose()
      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose()
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach(m => m.dispose())
          else object.material.dispose()
        }
      })
      renderer.dispose()
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement)
    }
  }, [])

  return <div className="scene-container" ref={mountRef} />
}
