'use client'

import { useCallback, useEffect, useId, useState, type CSSProperties } from 'react'
import { RotateCcw } from 'lucide-react'
import {
  ISTANBUL_QIBLA_BEARING,
  calculateQiblaBearing,
  cardioidRotation,
  normalizeDegrees,
  relativeQiblaBearing,
} from '@/lib/qibla'
import styles from './LoginExperience.module.css'

const POINT_COUNT = 96
const OUTER_DOT_COUNT = 64
const STAR_COUNT = 48
const CENTER = 260
const RADIUS = 222
const quoteLines = [
  'İnsan yaratılış bilgeliğini',
  'kavradıkça sorumluluğunun',
  'çemberini de genişletir.',
]
const quote = quoteLines.join(' ')

type PermissionedOrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: (absolute?: boolean) => Promise<'granted' | 'denied'>
}

type CompassOrientationEvent = DeviceOrientationEvent & {
  webkitCompassHeading?: number
  webkitCompassAccuracy?: number
}

function pointAt(index: number, count = POINT_COUNT, radius = RADIUS) {
  const angle = (index / count) * Math.PI * 2
  return { x: CENTER + Math.cos(angle) * radius, y: CENTER + Math.sin(angle) * radius }
}

// Single-layer static geometry: zero per-line CSS animations so iOS Safari WebKit
// never allocates hundreds of separate 3x Retina GPU compositing textures.
const threads = Array.from({ length: POINT_COUNT }, (_, index) => ({
  start: pointAt(index),
  end: pointAt((index * 2) % POINT_COUNT),
  opacity: +(0.22 + 0.42 * Math.sin(((index + 1) / POINT_COUNT) * Math.PI)).toFixed(2),
}))

const stars = Array.from({ length: STAR_COUNT }, (_, index) => ({
  x: ((index * 127.13 + 31) % 997) + 1,
  y: ((index * 311.71 + 19) % 887) + 1,
  radius: index % 12 === 0 ? 2.1 : index % 5 === 0 ? 1.3 : 0.75,
  opacity: +(0.25 + ((index * 17) % 65) / 100).toFixed(2),
  bright: index % 12 === 0,
}))

const outerDots = Array.from({ length: OUTER_DOT_COUNT }, (_, index) =>
  pointAt(index, OUTER_DOT_COUNT, RADIUS),
)

export default function CardioidMotif() {
  const uid = useId().replace(/:/g, '')
  const [replay, setReplay] = useState(0)
  const [qiblaBearing, setQiblaBearing] = useState(ISTANBUL_QIBLA_BEARING)
  const [screenHeading, setScreenHeading] = useState(0)
  const [hasLocation, setHasLocation] = useState(false)
  const [hasCompass, setHasCompass] = useState(false)
  const relativeBearing = relativeQiblaBearing(qiblaBearing, screenHeading)
  const visualRotation = cardioidRotation(relativeBearing)

  const locateQibla = useCallback(() => {
    if (!('geolocation' in navigator)) return
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setQiblaBearing(calculateQiblaBearing(coords.latitude, coords.longitude))
        setHasLocation(true)
      },
      () => setHasLocation(false),
      { enableHighAccuracy: false, maximumAge: 60 * 60 * 1000, timeout: 8000 },
    )
  }, [])

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    const compassEvent = event as CompassOrientationEvent
    let heading: number | null = null

    if (Number.isFinite(compassEvent.webkitCompassHeading)) {
      heading = compassEvent.webkitCompassHeading as number
    } else if (event.absolute && Number.isFinite(event.alpha)) {
      heading = 360 - (event.alpha as number)
    }

    if (heading === null) return
    const viewportAngle = window.screen.orientation?.angle ?? 0
    const nextHeading = normalizeDegrees(heading + viewportAngle)
    setScreenHeading((current) => {
      const distance = Math.abs(normalizeDegrees(nextHeading - current + 180) - 180)
      return distance < 0.5 ? current : nextHeading
    })
    setHasCompass(true)
  }, [])

  useEffect(() => {
    window.addEventListener('deviceorientationabsolute', handleOrientation, true)
    window.addEventListener('deviceorientation', handleOrientation, true)

    let active = true
    if ('permissions' in navigator) {
      void navigator.permissions
        .query({ name: 'geolocation' })
        .then((permission) => {
          if (active && permission.state === 'granted') locateQibla()
        })
        .catch(() => undefined)
    }

    return () => {
      active = false
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true)
      window.removeEventListener('deviceorientation', handleOrientation, true)
    }
  }, [handleOrientation, locateQibla])

  const replayAndEnableQibla = () => {
    setReplay((value) => value + 1)
    const orientation = window.DeviceOrientationEvent as PermissionedOrientationConstructor | undefined
    if (typeof orientation?.requestPermission === 'function') {
      void orientation.requestPermission(true).catch(() => 'denied')
    }
    locateQibla()
  }

  const bearingLabel = `${Math.round(qiblaBearing)}°`
  const headingLabel = `${Math.round(screenHeading)}°`
  const relativeLabel = `${Math.round(relativeBearing)}°`
  const directionSource = hasCompass
    ? hasLocation
      ? 'location-compass'
      : 'fallback-compass'
    : hasLocation
      ? 'location'
      : 'fallback'

  return (
    <div className={styles.experience}>
      <div className={styles.reveal} data-testid="login-reveal" data-replay={replay}>
        <svg
          className={styles.starfield}
          data-testid="starfield"
          viewBox="0 0 1000 900"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`${uid}-nebula`}>
              <stop offset="0" stopColor="#9b7aff" stopOpacity=".16" />
              <stop offset=".5" stopColor="#5369b6" stopOpacity=".07" />
              <stop offset="1" stopColor="#151a36" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="500" cy="430" rx="500" ry="400" fill={`url(#${uid}-nebula)`} />
          {stars.map((s, index) => (
            <circle
              key={index}
              cx={s.x}
              cy={s.y}
              r={s.radius}
              fill={s.bright ? '#e9dcff' : '#d8dcff'}
              opacity={s.opacity}
            />
          ))}
        </svg>

        <div key={replay} className={styles.motifFadeIn}>
          <figure className={styles.motif} aria-label="Kıble yönüne dönük kardiyoid motifi">
            <svg viewBox="0 0 520 520" role="img" aria-labelledby={`${uid}-title ${uid}-desc`}>
              <title id={`${uid}-title`}>Kıble yönüne dönük kardiyoid</title>
              <desc id={`${uid}-desc`}>
                Çemberin üzerinde, çizgi örgüsüyle aynı hizada duran ışıklı noktalar. Sivri uç,
                konum ve cihaz pusulası desteklendiğinde ekranda kıble yönünü izler.
              </desc>
              <defs>
                <radialGradient id={`${uid}-atmosphere`}>
                  <stop offset="0" stopColor="#a78bfa" stopOpacity="0.17" />
                  <stop offset="0.7" stopColor="#6366f1" stopOpacity="0.06" />
                  <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
                </radialGradient>
              </defs>
              <g
                className={styles.orientation}
                data-testid="cardioid-orientation"
                data-bearing={bearingLabel}
                data-screen-heading={headingLabel}
                data-relative-bearing={relativeLabel}
                data-direction-source={directionSource}
                style={{ '--qibla-rotation': `${visualRotation}deg` } as CSSProperties}
              >
                <circle cx={CENTER} cy={CENTER} r="254" fill={`url(#${uid}-atmosphere)`} />
                <circle className={styles.boundary} cx={CENTER} cy={CENTER} r={RADIUS} />
                <g aria-hidden="true" stroke="#9d90f8" strokeWidth="0.9">
                  {threads.map((thread, index) => (
                    <line
                      key={index}
                      x1={thread.start.x}
                      y1={thread.start.y}
                      x2={thread.end.x}
                      y2={thread.end.y}
                      opacity={thread.opacity}
                    />
                  ))}
                </g>
                <g className={styles.points} data-testid="cardioid-points" aria-hidden="true">
                  {outerDots.map((point, index) => (
                    <circle key={index} cx={point.x} cy={point.y} r="1.6" />
                  ))}
                </g>
              </g>
            </svg>
          </figure>

          <h1 id="login-title" className={styles.quote} aria-label={quote} data-testid="login-quote">
            {quoteLines.map((line, index) => (
              <span
                key={line}
                className={`${styles.quoteLine} ${index === 2 ? styles.quoteAccent : ''}`}
              >
                {line}
              </span>
            ))}
          </h1>
        </div>
      </div>

      <button
        type="button"
        className={styles.replay}
        aria-label="Kıble yönünü güncelle"
        onClick={replayAndEnableQibla}
      >
        <RotateCcw size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
