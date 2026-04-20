/**
 * Export the rendered lesson plan HTML to a PDF using jsPDF + html2canvas.
 */
export async function exportToPDF(markdownText) {
  // Dynamically import heavy libs to keep initial bundle small
  const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ])

  const el = document.getElementById('lesson-plan-content')
  if (!el) {
    alert('Could not find lesson plan content to export.')
    return
  }

  // Temporarily widen element for clean capture
  const originalStyle = el.style.cssText
  el.style.width = '900px'
  el.style.padding = '32px'
  el.style.background = '#ffffff'
  el.style.color = '#0f172a'

  try {
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    })

    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = canvas.width
    const imgHeight = canvas.height
    const ratio = imgWidth / pdfWidth
    const scaledHeight = imgHeight / ratio

    let position = 0
    let remaining = scaledHeight

    // Multi-page support
    while (remaining > 0) {
      pdf.addImage(imgData, 'PNG', 0, position === 0 ? 0 : -(scaledHeight - remaining), pdfWidth, scaledHeight)
      remaining -= pdfHeight
      if (remaining > 0) {
        pdf.addPage()
        position += pdfHeight
      }
    }

    pdf.save('lesson-plan.pdf')
  } finally {
    el.style.cssText = originalStyle
  }
}
