// FR-21: the booking code as a QR picture. The front desk scans it at check-in.
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

export function QrCode({ text }: { text: string }) {
  const [picture, setPicture] = useState('') // the image as text, ready for <img src>

  useEffect(() => {
    QRCode.toDataURL(text, { width: 440, margin: 2, color: { dark: '#25103f', light: '#ffffff' } })
      .then(setPicture)
      .catch(() => setPicture('')) // the code is also written under the picture, so it still works
  }, [text])

  if (!picture) return null
  return <img src={picture} alt={`QR code for booking ${text}`} width={220} height={220} />
}
