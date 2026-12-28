import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { isEnglish } from './appearance.js'
import { t } from './i18n.js'

/*
 * הסצנה של מסך הכניסה: מקרר, מכונת כביסה וטלוויזיה על במה זוהרת,
 * ומסביבם קבלות, תעודות אחריות ופוליסות שעפות למקום ומסתובבות.
 * הכל זז עם העכבר (או עם האצבע בגרירה). הצבעים נקראים מהמשתנים של globals.css.
 */

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--scene-${name}`).trim()
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const easeOut = (t) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3)

function palette() {
  return {
    primary: new THREE.Color(css('accent')),
    primaryDeep: new THREE.Color(css('deep')),
    paper: new THREE.Color(css('paper')),
    metal: new THREE.Color(css('metal')),
    dark: new THREE.Color(css('stage')),
    darker: new THREE.Color(css('gloss')),
    rim: new THREE.Color(css('rim')),
    fog: new THREE.Color(css('fog')),
    raw: {
      primary: css('accent'),
      primaryDeep: css('deep'),
      paper: css('paper'),
      ink: css('ink'),
      muted: css('muted'),
      success: css('success'),
      warning: css('warning'),
      onPrimary: css('on-accent'),
    },
  }
}

// דף מסמך מצויר על קנבס: כותרת, שורות, סכום ותגית
function documentTexture(kind, c) {
  const w = 512
  const h = 680
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')
  g.fillStyle = c.paper
  g.fillRect(0, 0, w, h)
  g.fillStyle = kind.accent === 'success' ? c.success : kind.accent === 'warning' ? c.warning : c.primaryDeep
  g.fillRect(0, 0, w, 120)
  // באנגלית המסמך מיושר לשמאל, והחותמת עוברת לצד השני
  const english = isEnglish()
  const edge = english ? 40 : w - 40
  const stamp = english ? w - 100 : 100
  g.direction = english ? 'ltr' : 'rtl'
  g.textAlign = english ? 'left' : 'right'
  g.fillStyle = c.paper
  g.font = '700 56px Rubik, Heebo, sans-serif'
  g.fillText(t(kind.title), edge, 82)
  g.fillStyle = c.ink
  g.font = '600 34px Heebo, sans-serif'
  g.fillText(t(kind.line), edge, 190)
  g.fillStyle = c.muted
  for (let i = 0; i < 6; i++) {
    const len = [380, 300, 340, 260, 320, 220][i]
    g.fillRect(english ? edge : edge - len, 240 + i * 52, len, 14)
  }
  g.fillStyle = c.ink
  g.font = '700 64px Rubik, Heebo, sans-serif'
  g.fillText(t(kind.amount), edge, 610)
  // חותמת עגולה
  g.beginPath()
  g.arc(stamp, 580, 56, 0, Math.PI * 2)
  g.fillStyle = kind.accent === 'warning' ? c.warning : c.success
  g.fill()
  g.strokeStyle = c.paper
  g.lineWidth = 12
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(stamp - 28, 582)
  g.lineTo(stamp - 7, 603)
  g.lineTo(stamp + 30, 560)
  g.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

// מסך הטלוויזיה: מעבר צבע עם הלוגו
function screenTexture(c) {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 380
  const g = canvas.getContext('2d')
  const grad = g.createLinearGradient(0, 0, 640, 380)
  grad.addColorStop(0, c.primaryDeep)
  grad.addColorStop(1, c.primary)
  g.fillStyle = grad
  g.fillRect(0, 0, 640, 380)
  g.fillStyle = c.onPrimary
  g.textAlign = 'center'
  g.font = '700 72px Rubik, sans-serif'
  g.fillText('DocuHome', 320, 200)
  g.font = '500 30px Heebo, sans-serif'
  g.direction = isEnglish() ? 'ltr' : 'rtl'
  g.fillText(t('כל מסמכי הבית במקום אחד'), 320, 250)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

const DOCS = [
  { title: 'קבלה', line: 'מכונת כביסה בוש', amount: '₪2,490', accent: 'primary' },
  { title: 'אחריות', line: 'מקרר סמסונג • 3 שנים', amount: 'עד 2029', accent: 'success' },
  { title: 'ביטוח', line: 'פוליסת תכולת דירה', amount: '₪89 לחודש', accent: 'primary' },
  { title: 'תיקון', line: 'טכנאי מזגנים', amount: '₪350', accent: 'warning' },
  { title: 'קבלה', line: 'טלוויזיה LG 65', amount: '₪4,100', accent: 'primary' },
  { title: 'אחריות', line: 'מזגן תדיראן • 5 שנים', amount: 'עד 2031', accent: 'success' },
]

function buildAppliances(p) {
  const group = new THREE.Group()
  const metal = new THREE.MeshPhysicalMaterial({ color: p.metal, metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 0.75 })
  const glossyDark = new THREE.MeshPhysicalMaterial({ color: p.darker, metalness: 0.2, roughness: 0.15, clearcoat: 1 })
  const accent = new THREE.MeshStandardMaterial({ color: p.primary, emissive: p.primary, emissiveIntensity: 0.6, roughness: 0.3 })

  // מקרר
  const fridge = new THREE.Group()
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.1, 2.3, 1, 5, 0.1), metal)
  body.position.y = 1.15
  const seam = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.025, 0.02), glossyDark)
  seam.position.set(0, 1.55, 0.505)
  const handleGeo = new THREE.CapsuleGeometry(0.035, 0.42, 4, 12)
  const h1 = new THREE.Mesh(handleGeo, accent)
  h1.position.set(-0.4, 1.9, 0.55)
  const h2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.75, 4, 12), accent)
  h2.position.set(-0.4, 0.95, 0.55)
  fridge.add(body, seam, h1, h2)
  fridge.position.set(-1.45, 0, -0.2)
  fridge.rotation.y = 0.35

  // מכונת כביסה
  const washer = new THREE.Group()
  const wBody = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.2, 1.05, 5, 0.1), metal)
  wBody.position.y = 0.6
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 16, 48), accent)
  ring.position.set(0, 0.56, 0.53)
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 48),
    new THREE.MeshPhysicalMaterial({ color: p.primaryDeep, metalness: 0.1, roughness: 0.05, clearcoat: 1, emissive: p.primaryDeep, emissiveIntensity: 0.35 }),
  )
  glass.position.set(0, 0.56, 0.528)
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.02), glossyDark)
  panel.position.set(0, 1.05, 0.53)
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 24), accent)
  knob.rotation.x = Math.PI / 2
  knob.position.set(0.36, 1.05, 0.55)
  washer.add(wBody, ring, glass, panel, knob)
  washer.position.set(0.15, 0, 0.55)
  washer.rotation.y = -0.1

  // טלוויזיה
  const tv = new THREE.Group()
  const frame = new THREE.Mesh(new RoundedBoxGeometry(1.9, 1.15, 0.08, 3, 0.03), glossyDark)
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 1.05),
    new THREE.MeshBasicMaterial({ map: screenTexture(p.raw), toneMapped: false }),
  )
  screen.position.z = 0.042
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 12), metal)
  stand.position.y = -0.8
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.05, 32), metal)
  foot.position.y = -1.05
  tv.add(frame, screen, stand, foot)
  tv.position.set(1.65, 1.1, -0.35)
  tv.rotation.y = -0.45

  // במה זוהרת
  const stage = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.25, 0.12, 96),
    new THREE.MeshStandardMaterial({ color: p.dark, metalness: 0.3, roughness: 0.45, envMapIntensity: 0.12 }),
  )
  stage.position.y = -0.07
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.025, 12, 160),
    new THREE.MeshBasicMaterial({ color: p.rim, toneMapped: false }),
  )
  rim.rotation.x = Math.PI / 2
  rim.position.y = 0
  // טבעת פנימית דקה על הבמה
  const inner = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 2.24, 128),
    new THREE.MeshBasicMaterial({ color: p.rim, transparent: true, opacity: 0.35, toneMapped: false }),
  )
  inner.rotation.x = -Math.PI / 2
  inner.position.y = 0.002
  group.add(stage, rim, inner, fridge, washer, tv)
  return { group, floaters: [fridge, washer, tv] }
}

function buildDocuments(p) {
  const group = new THREE.Group()
  const geo = new RoundedBoxGeometry(0.62, 0.82, 0.012, 2, 0.02)
  const docs = DOCS.map((kind, i) => {
    const front = new THREE.MeshStandardMaterial({ map: documentTexture(kind, p.raw), roughness: 0.55 })
    const back = new THREE.MeshStandardMaterial({ color: p.primaryDeep, roughness: 0.5 })
    const mesh = new THREE.Mesh(geo, [back, back, back, back, front, back])
    const angle = (i / DOCS.length) * Math.PI * 2
    const radius = 3.35 + (i % 2) * 0.35
    mesh.userData = { angle, radius, height: 0.9 + ((i * 0.53) % 1.6), speed: 0.07 + (i % 3) * 0.015, delay: 0.25 + i * 0.12, phase: i * 1.7 }
    group.add(mesh)
    return mesh
  })
  return { group, docs }
}

export function createLoginScene(canvas, { compact = false } = {}) {
  const p = palette()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !compact, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTexture
  scene.fog = new THREE.Fog(p.fog, 9, 18)

  const camera = new THREE.PerspectiveCamera(compact ? 42 : 36, 1, 0.1, 50)
  const lookAt = new THREE.Vector3(0, 0.8, 0)

  scene.add(new THREE.HemisphereLight(p.paper, p.darker, 0.6))
  const key = new THREE.DirectionalLight(p.paper, 1.8)
  key.position.set(3, 5, 4)
  const rimLight = new THREE.PointLight(p.primary, 18, 12, 2)
  rimLight.position.set(-3, 2.5, -2.5)
  const fill = new THREE.PointLight(p.primary, 6, 10, 2)
  fill.position.set(2.5, 0.6, 3)
  scene.add(key, rimLight, fill)

  const world = new THREE.Group()
  const appliances = buildAppliances(p)
  const documents = buildDocuments(p)
  world.add(appliances.group, documents.group)
  scene.add(world)

  // חלקיקי אור קטנים שמרחפים
  const sparkGeo = new THREE.BufferGeometry()
  const count = compact ? 60 : 140
  const pos = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const r = 2 + Math.random() * 4.5
    const a = Math.random() * Math.PI * 2
    pos.set([Math.cos(a) * r, Math.random() * 4, Math.sin(a) * r], i * 3)
  }
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: p.rim, size: 0.035, transparent: true, opacity: 0.7, depthWrite: false }))
  world.add(sparks)

  // עכבר וגרירה
  const pointer = { x: 0, y: 0 }
  const view = { yaw: 0, pitch: 0, drag: 0, dragging: false, lastX: 0, velocity: 0 }
  const onMove = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    if (view.dragging) {
      const dx = e.clientX - view.lastX
      view.lastX = e.clientX
      view.drag += dx * 0.006
      view.velocity = dx * 0.006
    }
  }
  const onDown = (e) => {
    view.dragging = true
    view.lastX = e.clientX
    canvas.setPointerCapture?.(e.pointerId)
  }
  const onUp = () => {
    view.dragging = false
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  canvas.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // במסך צר מתרחקים קצת כדי שהכל ייכנס
    const distance = compact ? (camera.aspect < 0.8 ? 12 : 9.8) : camera.aspect < 1.2 ? 12.5 : 11
    camera.position.set(0, 2.6, distance)
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  const still = reducedMotion()
  const clock = new THREE.Clock()
  let frame = 0
  let visible = true

  const render = () => {
    const time = still ? 6 : clock.getElapsedTime()
    // הסצנה נכנסת: המצלמה מתקרבת והמסמכים עפים למקום
    const intro = easeOut(time / 1.8)
    camera.position.y = 2.6 + (1 - intro) * 2.2
    camera.lookAt(lookAt)

    if (!view.dragging) {
      view.drag += view.velocity
      view.velocity *= 0.94
    }
    view.yaw += (pointer.x * 0.35 - view.yaw) * 0.05
    view.pitch += (pointer.y * 0.08 - view.pitch) * 0.05
    world.rotation.y = view.yaw + view.drag + time * 0.05 + (1 - intro) * -0.9
    world.rotation.x = view.pitch

    appliances.floaters.forEach((obj, i) => {
      obj.position.y = (i === 2 ? 1.1 : 0) + Math.sin(time * 0.9 + i * 2) * 0.04
    })
    documents.docs.forEach((doc) => {
      const d = doc.userData
      const k = easeOut((time - d.delay) / 1.4)
      const a = d.angle + time * d.speed
      const r = d.radius + (1 - k) * 6
      doc.position.set(Math.cos(a) * r, d.height + Math.sin(time * 1.1 + d.phase) * 0.12 + (1 - k) * 3, Math.sin(a) * r)
      // הצד המודפס פונה החוצה, כך שהמסמכים שלפני הבמה נראים מקדימה
      doc.lookAt(doc.position.x * 2, doc.position.y, doc.position.z * 2)
      doc.rotateX(Math.sin(time * 0.6 + d.phase) * 0.12)
      doc.rotateZ(Math.sin(time * 0.5 + d.phase) * 0.08)
      doc.scale.setScalar(0.4 + k * 0.6)
    })
    sparks.rotation.y = time * 0.02

    renderer.render(scene, camera)
    if (!still && visible) frame = requestAnimationFrame(render)
  }

  // לא מציירים כשהמסך מוסתר או כשהסצנה מחוץ לתצוגה, כדי לחסוך סוללה
  let inView = true
  const onVisibility = () => {
    const next = !document.hidden && inView
    if (next && !visible) {
      visible = true
      frame = requestAnimationFrame(render)
    } else if (!next) {
      visible = false
      cancelAnimationFrame(frame)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)
  const viewObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    onVisibility()
  })
  viewObserver.observe(canvas)
  document.fonts?.ready.then(() => {
    // הטקסט על המסמכים צויר לפני שהפונט נטען: מציירים שוב
    documents.docs.forEach((doc, i) => {
      const old = doc.material[4].map
      doc.material[4].map = documentTexture(DOCS[i], p.raw)
      doc.material[4].needsUpdate = true
      old.dispose()
    })
    if (still) render()
  })
  frame = requestAnimationFrame(render)

  return () => {
    cancelAnimationFrame(frame)
    visible = false
    observer.disconnect()
    viewObserver.disconnect()
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    canvas.removeEventListener('pointerdown', onDown)
    document.removeEventListener('visibilitychange', onVisibility)
    scene.traverse((obj) => {
      obj.geometry?.dispose()
      const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : []
      mats.forEach((m) => {
        m.map?.dispose()
        m.dispose()
      })
    })
    envTexture.dispose()
    pmrem.dispose()
    renderer.dispose()
  }
}

// בודק שהדפדפן יכול לצייר תלת מימד
export function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}
