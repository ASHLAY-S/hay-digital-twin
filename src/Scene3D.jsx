import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export default function Scene3D() {
  const mountRef = useRef(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x101514)
    scene.fog = new THREE.Fog(0x101514, 90, 260)

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    )

    camera.position.set(48, 35, 62)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    })

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15

    container.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 5, 0)
    controls.enableDamping = true
    controls.maxPolarAngle = Math.PI / 2.05
    controls.minDistance = 20
    controls.maxDistance = 120

    // Lighting
    const ambient = new THREE.HemisphereLight(
      0xc6d8d1,
      0x252b28,
      2.0
    )
    scene.add(ambient)

    const sun = new THREE.DirectionalLight(0xffd5a0, 3.2)
    sun.position.set(-35, 65, 25)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left = -100
    sun.shadow.camera.right = 100
    sun.shadow.camera.top = 100
    sun.shadow.camera.bottom = -100
    scene.add(sun)

    // Materials
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x303a35,
      roughness: 0.95
    })

    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x171c1a,
      roughness: 0.9
    })

    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x85877d,
      roughness: 0.9
    })

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x263d3b,
      metalness: 0.35,
      roughness: 0.22,
      transparent: true,
      opacity: 0.88
    })

    const buildingMat = new THREE.MeshStandardMaterial({
      color: 0xb8ad98,
      roughness: 0.72
    })

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(300, 300),
      groundMat
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -0.15
    ground.receiveShadow = true
    scene.add(ground)

    // Main boulevard road
    function addBox(w, h, d, material, x, y, z) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        material
      )
      mesh.position.set(x, y, z)
      mesh.castShadow = true
      mesh.receiveShadow = true
      scene.add(mesh)
      return mesh
    }

    addBox(150, 0.12, 18, roadMat, 0, 0, 22)
    addBox(150, 0.25, 3, concreteMat, 0, 0.05, 11.5)
    addBox(150, 0.25, 3, concreteMat, 0, 0.05, 32.5)

    // Road lane markings
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xd5c9a7 })

    for (let x = -70; x < 75; x += 12) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(5, 0.035, 0.13),
        lineMat
      )
      line.position.set(x, 0.13, 22)
      scene.add(line)
    }

    // Main HAY-inspired contemporary building
    const mainBuilding = new THREE.Group()
    scene.add(mainBuilding)

    addBox(30, 1.1, 19, buildingMat, 0, 0.55, -8)
    addBox(30, 10, 18, glassMat, 0, 6, -8)
    addBox(32, 0.7, 20, buildingMat, 0, 11.3, -8)

    // Architectural vertical fins
    const finMat = new THREE.MeshStandardMaterial({
      color: 0xc5b69a,
      metalness: 0.25,
      roughness: 0.55
    })

    for (let x = -14; x <= 14; x += 2.4) {
      addBox(0.28, 10, 0.5, finMat, x, 6, 1.2)
    }

    // Upper architectural volume
    addBox(23, 5, 15, buildingMat, 2, 14.2, -8)
    addBox(23.4, 0.25, 15.4, finMat, 2, 16.8, -8)

    // Glazed storefront
    addBox(27, 4, 0.18, glassMat, 0, 2.4, 1.15)

    // Surrounding buildings
    function createBuilding(x, z, w, h, d, color) {
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.75
      })

      addBox(w, h, d, mat, x, h / 2, z)

      const floors = Math.max(2, Math.floor(h / 3))
      for (let i = 1; i < floors; i++) {
        addBox(
          w + 0.12,
          0.12,
          d + 0.12,
          finMat,
          x,
          i * (h / floors),
          z
        )
      }

      const windowMat = new THREE.MeshStandardMaterial({
        color: 0x344b49,
        metalness: 0.25,
        roughness: 0.3
      })

      for (let i = 0; i < Math.floor(w / 2.5); i++) {
        addBox(
          0.9,
          h * 0.65,
          0.08,
          windowMat,
          x - w / 2 + 1.4 + i * 2.5,
          h * 0.52,
          z + d / 2 + 0.06
        )
      }
    }

    createBuilding(-34, -12, 17, 25, 16, 0x8b9085)
    createBuilding(34, -15, 19, 31, 18, 0x9d9686)
    createBuilding(-55, -24, 18, 17, 18, 0x777e75)
    createBuilding(56, -28, 22, 22, 20, 0x8e9388)
    createBuilding(-38, 0, 13, 14, 12, 0xaaa18e)
    createBuilding(43, 2, 15, 19, 13, 0x99917f)

    // Trees
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x554333 })
    const leavesMat = new THREE.MeshStandardMaterial({
      color: 0x435b43,
      roughness: 1
    })

    function createTree(x, z, scale = 1) {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 2.3 * scale, 8),
        trunkMat
      )
      trunk.position.set(x, 1.15 * scale, z)
      trunk.castShadow = true
      scene.add(trunk)

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(1.5 * scale, 10, 8),
        leavesMat
      )
      crown.position.set(x, 3 * scale, z)
      crown.castShadow = true
      scene.add(crown)
    }

    for (let x = -65; x <= 65; x += 10) {
      createTree(x, 7, 0.9)
      createTree(x, 37, 0.85)
    }

    // Cars
    const cars = []
    const carColors = [0xd8d2c4, 0x222b2a, 0x8d8d80, 0x6d766c]

    for (let i = 0; i < 9; i++) {
      const car = new THREE.Group()

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 1, 1.65),
        new THREE.MeshStandardMaterial({
          color: carColors[i % carColors.length],
          metalness: 0.25,
          roughness: 0.35
        })
      )
      body.position.y = 0.8
      body.castShadow = true
      car.add(body)

      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.75, 1.35),
        glassMat
      )
      cabin.position.set(-0.1, 1.55, 0)
      car.add(cabin)

      car.position.set(-70 + i * 17, 0, 19.5)
      scene.add(car)
      cars.push(car)
    }

    // Subtle warm lights along the boulevard
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0x333b36,
      metalness: 0.6
    })

    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd49a })

    for (let x = -60; x <= 60; x += 20) {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.1, 5, 8),
        lampMat
      )
      pole.position.set(x, 2.5, 9)
      scene.add(pole)

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 8, 8),
        bulbMat
      )
      bulb.position.set(x, 5.1, 9)
      scene.add(bulb)
    }

    // Camera target
    controls.target.set(0, 6, 0)
    controls.update()

    let animationId

    function animate() {
      animationId = requestAnimationFrame(animate)

      cars.forEach((car) => {
        car.position.x += 0.11
        if (car.position.x > 78) car.position.x = -78
      })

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
      cancelAnimationFrame(animationId)
      resizeObserver.disconnect()
      controls.dispose()
      renderer.dispose()
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div className="scene-container" ref={mountRef} />
}
