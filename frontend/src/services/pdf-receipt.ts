// FR-35: makes the booking receipt and the refund slip as PDF files, in the browser.
// The fonts inside jsPDF do not have the ৳ sign, so we write "Tk".
import type { jsPDF } from 'jspdf'
import type { Booking, Transaction } from '../types'
import { niceDate, niceDateTime, slotTime } from './format'

const LEFT = 20 // millimetres from the left edge. An A4 page is 210 wide.
const RIGHT = 190

const tk = (amount: number) => 'Tk ' + amount.toLocaleString('en-US')

// These fonts only know Latin letters. A name in Bangla would print as wrong signs.
const safeName = (name: string | null) => (name && /^[\x20-\xff]+$/.test(name) ? name : 'Name on the account')

// Yellow band with the café name and the title. Returns how far down the next line goes.
function drawTop(pdf: jsPDF, title: string, code: string) {
  pdf.setFillColor('#ffc629')
  pdf.rect(0, 0, 210, 34, 'F') // F = filled
  pdf.setTextColor('#25103f')
  pdf.setFont('helvetica', 'bold').setFontSize(22).text('Adda Arena', LEFT, 17)
  pdf.setFont('helvetica', 'normal').setFontSize(11).text('Online gaming cafe, Dhanmondi, Dhaka', LEFT, 25)
  pdf.setFont('helvetica', 'bold').setFontSize(18).text(title, LEFT, 50)
  pdf.setFont('helvetica', 'normal').setFontSize(11).text(`Booking code: ${code}`, LEFT, 58)
  return 72
}

// One line: the name on the left, the value on the right. Returns the place for the next line.
function drawLine(pdf: jsPDF, y: number, name: string, value: string, bold = false) {
  pdf.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(bold ? 13 : 11)
  const rows: string[] = pdf.splitTextToSize(value, 110) // a long seat list goes on over several rows
  pdf.text(name, LEFT, y)
  pdf.text(rows, RIGHT, y, { align: 'right' })
  const bottom = y + (rows.length - 1) * 5 + 4
  pdf.setDrawColor('#dad1e8').line(LEFT, bottom, RIGHT, bottom)
  return bottom + 7
}

function drawBookingLines(pdf: jsPDF, y: number, booking: Booking) {
  y = drawLine(pdf, y, 'Customer', safeName(booking.customer))
  y = drawLine(pdf, y, 'Date', `${niceDate(booking.play_date)} ${booking.play_date.slice(0, 4)}`)
  y = drawLine(pdf, y, 'Time', slotTime(booking))
  y = drawLine(pdf, y, 'Zone', booking.zone_name)
  return drawLine(pdf, y, 'Seats', booking.seat_labels)
}

function drawBottom(pdf: jsPDF, y: number, text: string) {
  pdf.setFont('helvetica', 'normal').setFontSize(10).setTextColor('#625378')
  pdf.text(pdf.splitTextToSize(text, RIGHT - LEFT), LEFT, y + 6)
}

// jsPDF is big, so the browser loads it only when someone asks for a PDF
async function newPdf() {
  const { jsPDF } = await import('jspdf')
  return new jsPDF() // A4, millimetres
}

export async function downloadReceipt(booking: Booking, transactions: Transaction[]) {
  const pdf = await newPdf()
  let y = drawTop(pdf, 'Booking receipt', booking.code)
  y = drawBookingLines(pdf, y, booking)

  // 100 points are 50 taka, so points / 2 is the money. The rest of the discount is the promo code.
  const pointsOff = booking.points_used / 2
  const couponOff = booking.seat_price - booking.total - pointsOff
  y = drawLine(pdf, y, 'Price of the seats', tk(booking.seat_price))
  if (couponOff > 0) y = drawLine(pdf, y, `Promo code ${booking.coupon_code}`, `- ${tk(couponOff)}`)
  if (pointsOff > 0) y = drawLine(pdf, y, `${booking.points_used} points`, `- ${tk(pointsOff)}`)

  for (const one of transactions) {
    if (one.type === 'payment' && one.status === 'success') {
      y = drawLine(pdf, y, `Paid ${one.method}, ${niceDateTime(one.created_at)}`, one.gateway_ref ?? '')
    }
  }
  y = drawLine(pdf, y + 2, 'Total paid', tk(booking.paid), true)

  drawBottom(pdf, y, 'Show your QR code or booking code at the front desk. If you cancel before the start time, 60% of your payment comes back. University practicum project, not a tax invoice.')
  pdf.save(`receipt-${booking.code}.pdf`)
}

export async function downloadRefundSlip(booking: Booking, transactions: Transaction[]) {
  const pdf = await newPdf()
  let y = drawTop(pdf, 'Refund slip', booking.code)
  y = drawBookingLines(pdf, y, booking)
  y = drawLine(pdf, y, 'Paid', tk(booking.paid))

  for (const one of transactions) {
    if (one.type === 'refund' && one.status !== 'failed') {
      y = drawLine(pdf, y, `Refund ${one.method}`, niceDateTime(one.created_at))
    }
  }
  y = drawLine(pdf, y + 2, 'Money back', tk(booking.refunded), true)

  drawBottom(pdf, y, 'A player who cancels before the start time gets 60% back, rounded down to whole taka. If the cafe cancels, everything comes back. University practicum project, not a tax invoice.')
  pdf.save(`refund-${booking.code}.pdf`)
}
