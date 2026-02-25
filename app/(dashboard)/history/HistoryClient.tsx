'use client'

import { useState } from 'react'
import { ToolOutput } from '@/components/tools/ToolOutput'
import { Badge } from '@/components/ui/badge'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { ToolConfig } from '@/lib/tools'

interface Run {
  id: string
  tool_slug: string
  tool_name: string
  tool_category: string
  inputs: Record<string, string>
  outputs: unknown
  created_at: string
}

interface HistoryClientProps {
  runs: Run[]
  tools: ToolConfig[]
}

export function HistoryClient({ runs, tools }: HistoryClientProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  return (
    <div className="space-y-2">
      {runs.map((run) => {
        const tool = tools.find(t => t.slug === run.tool_slug)
        const isExpanded = expandedId === run.id

        return (
          <div key={run.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <button
              onClick={() => setExpandedId(isExpanded ? null : run.id)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{tool?.icon || '🔧'}</span>
                <div>
                  <p className="text-white font-medium text-sm">{run.tool_name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="secondary" className="bg-slate-800 text-slate-400 text-xs px-1.5 py-0">
                      {run.tool_category}
                    </Badge>
                    <span className="text-slate-600 text-xs">
                      {new Date(run.created_at).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              </div>
              {isExpanded
                ? <ChevronDown className="h-4 w-4 text-slate-400" />
                : <ChevronRight className="h-4 w-4 text-slate-500" />
              }
            </button>

            {isExpanded && run.outputs ? (
              <div className="px-5 pb-5 border-t border-slate-800 pt-4">
                <ToolOutput
                  data={run.outputs as Parameters<typeof ToolOutput>[0]['data']}
                  toolName={run.tool_name}
                />
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
