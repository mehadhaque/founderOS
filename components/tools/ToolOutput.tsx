'use client'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ExportButtons } from './ExportButtons'

interface Section {
  title: string
  type: 'text' | 'list' | 'table' | 'cards' | 'email'
  content: unknown
}

interface OutputData {
  title: string
  summary?: string
  sections: Section[]
}

interface ToolOutputProps {
  data: OutputData
  toolName: string
}

export function ToolOutput({ data, toolName }: ToolOutputProps) {
  return (
    <div className="space-y-5" id="tool-output">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-white font-semibold text-lg">{data.title || toolName}</h3>
          {data.summary && (
            <p className="text-slate-400 text-sm mt-1 leading-relaxed">{data.summary}</p>
          )}
        </div>
        <ExportButtons data={data} toolName={toolName} />
      </div>

      {/* Sections */}
      {data.sections?.map((section, i) => (
        <div key={i}>
          <SectionRenderer section={section} />
        </div>
      ))}
    </div>
  )
}

function SectionRenderer({ section }: { section: Section }) {
  switch (section.type) {
    case 'text':
      return <TextSection section={section} />
    case 'list':
      return <ListSection section={section} />
    case 'table':
      return <TableSection section={section} />
    case 'cards':
      return <CardsSection section={section} />
    case 'email':
      return <EmailSection section={section} />
    default:
      return <TextSection section={section} />
  }
}

function SectionTitle({ title }: { title: string }) {
  return (
    <h4 className="text-slate-200 font-semibold text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
      <span className="w-1 h-4 bg-indigo-500 rounded-full inline-block" />
      {title}
    </h4>
  )
}

function TextSection({ section }: { section: Section }) {
  return (
    <div>
      <SectionTitle title={section.title} />
      <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4">
        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
          {section.content as string}
        </p>
      </div>
    </div>
  )
}

function ListSection({ section }: { section: Section }) {
  const items = section.content as string[]
  return (
    <div>
      <SectionTitle title={section.title} />
      <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4">
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
              <span className="text-indigo-400 mt-0.5 flex-shrink-0">→</span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function TableSection({ section }: { section: Section }) {
  const { headers, rows } = section.content as { headers: string[]; rows: string[][] }
  return (
    <div>
      <SectionTitle title={section.title} />
      <div className="overflow-x-auto rounded-lg border border-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-800">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="px-4 py-2.5 text-left text-slate-300 font-semibold text-xs uppercase tracking-wider border-b border-slate-700">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-slate-900/60 divide-y divide-slate-800">
            {rows.map((row, ri) => (
              <tr key={ri} className="hover:bg-slate-800/50 transition-colors">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-4 py-3 text-slate-300 text-xs leading-relaxed">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function CardsSection({ section }: { section: Section }) {
  const cards = section.content as { title: string; body: string; tags?: string[] }[]
  return (
    <div>
      <SectionTitle title={section.title} />
      <div className="grid grid-cols-1 gap-3">
        {cards.map((card, i) => (
          <Card key={i} className="bg-slate-800/60 border-slate-700">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-white text-sm font-semibold flex items-start justify-between gap-2">
                <span>{card.title}</span>
                {card.tags && card.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 flex-shrink-0">
                    {card.tags.map((tag, ti) => (
                      <Badge key={ti} variant="secondary" className="bg-indigo-900/40 text-indigo-300 border border-indigo-700/50 text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-slate-300 text-xs leading-relaxed whitespace-pre-wrap">{card.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function EmailSection({ section }: { section: Section }) {
  const emails = section.content as { subject: string; body: string }[]
  return (
    <div>
      <SectionTitle title={section.title} />
      <div className="space-y-3">
        {emails.map((email, i) => (
          <div key={i} className="bg-slate-800/60 border border-slate-700 rounded-lg overflow-hidden">
            <div className="bg-slate-800 px-4 py-2.5 border-b border-slate-700">
              <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Subject: </span>
              <span className="text-white text-sm font-medium">{email.subject}</span>
            </div>
            <div className="px-4 py-4">
              <p className="text-slate-300 text-xs leading-relaxed whitespace-pre-wrap">{email.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
