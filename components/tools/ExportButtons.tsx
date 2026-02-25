'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Copy, Check, Download } from 'lucide-react'
import { toast } from 'sonner'

interface ExportButtonsProps {
  data: unknown
  toolName: string
}

export function ExportButtons({ data, toolName }: ExportButtonsProps) {
  const [copied, setCopied] = useState(false)

  const toPlainText = (d: unknown): string => {
    const output = d as {
      title?: string
      summary?: string
      sections?: { title: string; type: string; content: unknown }[]
    }
    let text = `${output.title || toolName}\n${'='.repeat(60)}\n\n`
    if (output.summary) text += `${output.summary}\n\n`
    output.sections?.forEach((s) => {
      text += `${s.title}\n${'-'.repeat(40)}\n`
      if (s.type === 'text') {
        text += `${s.content}\n\n`
      } else if (s.type === 'list') {
        const items = s.content as string[]
        items.forEach(item => { text += `→ ${item}\n` })
        text += '\n'
      } else if (s.type === 'table') {
        const { headers, rows } = s.content as { headers: string[]; rows: string[][] }
        text += headers.join(' | ') + '\n'
        rows.forEach(row => { text += row.join(' | ') + '\n' })
        text += '\n'
      } else if (s.type === 'cards') {
        const cards = s.content as { title: string; body: string; tags?: string[] }[]
        cards.forEach(card => {
          text += `[${card.title}]${card.tags ? ' ' + card.tags.join(', ') : ''}\n${card.body}\n\n`
        })
      } else if (s.type === 'email') {
        const emails = s.content as { subject: string; body: string }[]
        emails.forEach((e, i) => {
          text += `--- Email ${i + 1} ---\nSubject: ${e.subject}\n\n${e.body}\n\n`
        })
      }
    })
    return text
  }

  const handleCopy = async () => {
    const text = toPlainText(data)
    await navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadPDF = () => {
    const text = toPlainText(data)
    // Open print dialog with formatted content
    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${toolName} — FounderOS</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; color: #1a1a2e; line-height: 1.6; }
            h1 { color: #312e81; border-bottom: 2px solid #4f46e5; padding-bottom: 8px; }
            pre { white-space: pre-wrap; font-family: inherit; font-size: 14px; }
            @media print { body { margin: 20px; } }
          </style>
        </head>
        <body>
          <h1>FounderOS — ${toolName}</h1>
          <p style="color:#666;font-size:13px;">Generated on ${new Date().toLocaleDateString()}</p>
          <pre>${text}</pre>
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `)
    printWindow.document.close()
    toast.success('Print dialog opened — save as PDF')
  }

  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopy}
        className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-xs h-8"
      >
        {copied ? <Check className="h-3.5 w-3.5 mr-1.5 text-green-400" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
        {copied ? 'Copied' : 'Copy'}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleDownloadPDF}
        className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-xs h-8"
      >
        <Download className="h-3.5 w-3.5 mr-1.5" />
        PDF
      </Button>
    </div>
  )
}
