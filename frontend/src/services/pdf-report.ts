// FR-35: makes the income report as a PDF file and downloads it.
// jsPDF works like a pen on paper: we say what to write and at which place.
// Places are in millimetres. An A4 page is 210 wide and 297 high.
import { jsPDF } from 'jspdf'
import type { ReportGroup, ReportRow } from '../types'
import { toDateText } from './format'
import { longDate, periodName } from './report-text'

const LEFT = 18
const RIGHT = 192
const PAGE_END = 275 // below this line we start a new page
const LINE_HEIGHT = 7

const INK = '#25103f'
const BRAND = '#ffc629'
const GREY = '#dad1e8'

// The fonts inside a PDF do not have the ৳ sign, so here we write "Tk"
const tk = (amount: number) => (amount < 0 ? '-' : '') + 'Tk ' + Math.abs(amount).toLocaleString('en-US')

// The right edge of each number column. Numbers are easier to compare when they end at the same place.
const columns = [
  { title: 'Number of payments', end: 92 },
  { title: 'Payments', end: 126 },
  { title: 'Refunds', end: 158 },
  { title: 'Income', end: RIGHT },
]

type Report = { rows: ReportRow[]; group: ReportGroup; from: string; to: string }

export function saveIncomeReport({ rows, group, from, to }: Report) {
  const pdf = new jsPDF() // A4 and millimetres are the normal settings
  pdf.setTextColor(INK)

  // The yellow band at the top of the first page
  pdf.setFillColor(BRAND)
  pdf.rect(0, 0, 210, 30, 'F') // 'F' means: fill it, no border
  pdf.setFont('helvetica', 'bold').setFontSize(20)
  pdf.text('Adda Arena', LEFT, 19)

  pdf.setFontSize(24)
  pdf.text('Income report', LEFT, 47)
  pdf.setFont('helvetica', 'normal').setFontSize(11)
  pdf.text(`${longDate(from)} to ${longDate(to)}, grouped by ${group}`, LEFT, 55)
  pdf.text(`Made on ${longDate(toDateText(new Date()))}`, LEFT, 61)

  // The three totals
  const sum = (key: 'payments' | 'refunds' | 'income') => rows.reduce((total, row) => total + row[key], 0)
  const totals = [
    { label: 'Income', value: sum('income'), x: LEFT },
    { label: 'Payments', value: sum('payments'), x: 80 },
    { label: 'Refunds', value: sum('refunds'), x: 142 },
  ]
  for (const total of totals) {
    pdf.setFont('helvetica', 'normal').setFontSize(11)
    pdf.text(total.label, total.x, 75)
    pdf.setFont('helvetica', 'bold').setFontSize(18)
    pdf.text(tk(total.value), total.x, 83)
  }

  // Writes the headings of the table and gives back the place of the first line under them
  function tableHead(y: number) {
    pdf.setFont('helvetica', 'bold').setFontSize(10)
    pdf.text(group[0].toUpperCase() + group.slice(1), LEFT, y)
    for (const column of columns) pdf.text(column.title, column.end, y, { align: 'right' })
    pdf.setDrawColor(INK).setLineWidth(0.5).line(LEFT, y + 2.5, RIGHT, y + 2.5)
    pdf.setFont('helvetica', 'normal')
    return y + 8
  }

  let y = tableHead(98)
  for (const row of rows) {
    if (y > PAGE_END) {
      pdf.addPage()
      y = tableHead(22)
    }
    pdf.text(periodName(row.period, group), LEFT, y)
    const values = [String(row.bookings), tk(row.payments), tk(row.refunds), tk(row.income)]
    values.forEach((value, index) => pdf.text(value, columns[index].end, y, { align: 'right' }))
    pdf.setDrawColor(GREY).setLineWidth(0.2).line(LEFT, y + 2.2, RIGHT, y + 2.2)
    y += LINE_HEIGHT
  }

  // The page numbers come last, because only now we know how many pages there are
  const pages = pdf.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page).setFontSize(9)
    pdf.text('A refund is counted on the day it was given back. University project with sample data.', LEFT, 288)
    pdf.text(`Page ${page} of ${pages}`, RIGHT, 288, { align: 'right' })
  }

  pdf.save(`adda-income-${from}-to-${to}.pdf`)
}
