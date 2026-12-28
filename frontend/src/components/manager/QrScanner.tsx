// FR-21: opens the camera and looks for the QR code of a booking.
// How it works: a few times a second we copy one picture of the video to a hidden canvas,
// and the jsqr package looks for a QR code in the pixels of that picture.
import jsQR from 'jsqr'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../shared/Button'
import { Modal } from '../shared/Modal'

const PICTURE_WIDTH = 480 // small pictures are faster to read
const LOOK_EVERY_MS = 200

// The browser gives each camera problem a name. Here we turn it into plain words.
function cameraMessage(problem: unknown) {
  const name = problem instanceof Error ? problem.name : ''
  if (name === 'NotAllowedError') return 'The camera is not allowed. Allow it in the browser settings, or type the code.'
  if (name === 'NotFoundError') return 'No camera was found on this device. Type the code instead.'
  if (name === 'NotReadableError') return 'Another program is using the camera. Close it, or type the code.'
  return 'The camera did not start. Type the code instead.'
}

type Props = { onCode: (code: string) => void; onClose: () => void }

export function QrScanner({ onCode, onClose }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState('')
  const [hint, setHint] = useState('Starting the camera…')

  // Always keep the newest onCode here, so the effect below can start only once
  const sendCode = useRef(onCode)
  useEffect(() => {
    sendCode.current = onCode
  })

  useEffect(() => {
    let stream: MediaStream | null = null
    let timer = 0
    let closed = false // true when the box was closed, maybe before the camera was ready
    const canvas = document.createElement('canvas')

    // Turns the camera off, so its light goes out
    function stop() {
      closed = true
      window.clearInterval(timer)
      stream?.getTracks().forEach((track) => track.stop())
    }

    // Copies one picture of the video and looks for a QR code in it
    function look() {
      const picture = video.current
      if (closed || !picture || picture.videoWidth === 0) return // no picture yet
      canvas.width = PICTURE_WIDTH
      canvas.height = Math.round((picture.videoHeight / picture.videoWidth) * PICTURE_WIDTH)
      const pen = canvas.getContext('2d', { willReadFrequently: true })
      if (!pen) return
      pen.drawImage(picture, 0, 0, canvas.width, canvas.height)
      const pixels = pen.getImageData(0, 0, canvas.width, canvas.height)
      const result = jsQR(pixels.data, pixels.width, pixels.height)
      if (!result) return

      const code = result.data.trim().toUpperCase()
      if (!/^ADDA-[A-Z0-9]+$/.test(code)) {
        setHint('This QR code is not from an Adda Arena booking.')
        return // keep looking
      }
      stop()
      sendCode.current(code)
    }

    async function start() {
      try {
        // Browsers give the camera only to safe addresses: https or localhost
        if (!navigator.mediaDevices) {
          setError('This browser gives no camera to this address. Type the code instead.')
          return
        }
        // "environment" means the camera on the back of a phone
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        if (closed) return stop() // the box was closed while the browser asked for permission
        if (video.current) video.current.srcObject = stream
        setHint('Hold the QR code in front of the camera.')
        timer = window.setInterval(look, LOOK_EVERY_MS)
      } catch (problem) {
        if (!closed) setError(cameraMessage(problem))
      }
    }

    start()
    return stop // React runs this when the box closes
  }, [])

  return (
    <Modal title="Scan QR code" onClose={onClose}>
      {error ? (
        <p role="alert" className="font-semibold text-danger">{error}</p>
      ) : (
        <>
          {/* playsInline keeps the video inside the page on an iPhone */}
          <video ref={video} autoPlay muted playsInline aria-label="Camera picture" className="aspect-[4/3] w-full rounded-panel bg-ink object-cover" />
          <p role="status" className="mt-3">{hint}</p>
        </>
      )}
      <Button look="plain" onClick={onClose} className="mt-4">{error ? 'Type the code' : 'Stop the camera'}</Button>
    </Modal>
  )
}
