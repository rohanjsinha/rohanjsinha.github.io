import { useMemo, useState } from 'react'
import { Download, Puzzle, Smartphone, X } from 'lucide-react'
import qrcode from 'qrcode-generator'
import './app-download.css'

const APK_URL = 'https://rohanjsinha.github.io/downloads/TrainNow.apk'
const APK_PATH = '/downloads/TrainNow.apk'
const EXT_PATH = '/downloads/TrainNow-Extension.zip'
const DISMISS_KEY = 'trainnow:apk-dismissed'

function isInsideAndroidApp() {
  return typeof navigator !== 'undefined' && navigator.userAgent.includes('TrainNowAndroid')
}

function readDismissed() {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    return false
  }
}

function saveDismissed() {
  try {
    sessionStorage.setItem(DISMISS_KEY, '1')
  } catch {
    // ignore storage restrictions
  }
}

export function DesktopAppCard() {
  const [hidden, setHidden] = useState(() => readDismissed() || isInsideAndroidApp())

  const qrSvg = useMemo(() => {
    const qr = qrcode(0, 'M')
    qr.addData(APK_URL)
    qr.make()
    return qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true })
  }, [])

  if (hidden) return null

  return (
    <aside className="tn-qr-card" aria-label="Download TrainNow Android App">
      <button
        type="button"
        className="tn-qr-close"
        aria-label="Close download card"
        title="Hide"
        onClick={() => {
          saveDismissed()
          setHidden(true)
        }}
      >
        <X size={14} />
      </button>

      <div className="tn-qr-head">
        <img src="/radar.svg?v=1a" width="32" height="32" alt="TrainNow" />
        <div>
          <strong>Get TrainNow App</strong>
          <span>Android APK · Fast & Live</span>
        </div>
      </div>

      <div
        className="tn-qr-box"
        role="img"
        aria-label="QR code to download TrainNow Android APK"
        dangerouslySetInnerHTML={{ __html: qrSvg }}
      />

      <p className="tn-qr-hint">
        <Smartphone size={12} /> Scan with phone camera
      </p>

      <a href={APK_PATH} download="TrainNow.apk" className="tn-qr-btn">
        <Download size={14} /> Download APK
      </a>

      <a
        href={EXT_PATH}
        download="TrainNow-Extension.zip"
        className="tn-qr-btn tn-qr-ext"
        title="Chrome, Edge, Brave & Opera extension (Free)"
      >
        <Puzzle size={13} /> Add as Extension
      </a>
    </aside>
  )
}

export function MobileAppStrip() {
  const [hidden, setHidden] = useState(() => readDismissed() || isInsideAndroidApp())

  if (hidden) return null

  return (
    <div className="tn-mob-strip" role="region" aria-label="Download TrainNow Android App">
      <button
        type="button"
        className="tn-mob-close"
        aria-label="Dismiss download banner"
        onClick={() => {
          saveDismissed()
          setHidden(true)
        }}
      >
        <X size={15} />
      </button>
      <img src="/radar.svg?v=1a" width="28" height="28" alt="TrainNow" />
      <div className="tn-mob-copy">
        <strong>TrainNow App</strong>
        <span>Download free Android APK</span>
      </div>
      <a href={APK_PATH} download="TrainNow.apk" className="tn-mob-btn">
        <Download size={13} />
        Get
      </a>
    </div>
  )
}
