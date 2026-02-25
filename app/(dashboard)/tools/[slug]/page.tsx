'use client'

import { useState, use } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getToolBySlug, CATEGORIES } from '@/lib/tools'
import { ToolForm } from '@/components/tools/ToolForm'
import { ToolOutput } from '@/components/tools/ToolOutput'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ChevronLeft, Clock, Sparkles } from 'lucide-react'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default function ToolPage({ params }: PageProps) {
  const { slug } = use(params)
  const tool = getToolBySlug(slug)
  const [output, setOutput] = useState<unknown>(null)

  if (!tool) notFound()

  const category = CATEGORIES.find(c => c.slug === tool.categorySlug)

  return (
    <div className="min-h-screen p-6 lg:p-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm mb-6">
        <Link href="/dashboard" className="text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors">
          <ChevronLeft className="h-3.5 w-3.5" />
          Dashboard
        </Link>
        <span className="text-slate-600">/</span>
        <span className="text-slate-500">{category?.icon} {category?.name}</span>
        <span className="text-slate-600">/</span>
        <span className="text-slate-300">{tool.name}</span>
      </div>

      {/* Tool header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{tool.icon}</span>
          <div>
            <h1 className="text-xl font-bold text-white">{tool.name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="secondary" className="bg-indigo-900/40 text-indigo-300 border border-indigo-700/40 text-xs">
                {category?.name}
              </Badge>
              <span className="text-slate-600 text-xs flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {tool.estimatedTime}
              </span>
            </div>
          </div>
        </div>
        <p className="text-slate-400 text-sm ml-12">{tool.description}</p>
      </div>

      <Separator className="bg-slate-800 mb-6" />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 max-w-7xl">
        {/* Input panel */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-5 h-5 bg-indigo-600/20 rounded flex items-center justify-center">
              <span className="text-indigo-400 text-xs font-bold">1</span>
            </div>
            <h2 className="text-white font-semibold text-sm">Fill in the details</h2>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <ToolForm
              tool={tool}
              onResult={(result) => setOutput(result)}
            />
          </div>
        </div>

        {/* Output panel */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-5 h-5 bg-indigo-600/20 rounded flex items-center justify-center">
              <span className="text-indigo-400 text-xs font-bold">2</span>
            </div>
            <h2 className="text-white font-semibold text-sm">Your AI Output</h2>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 min-h-[400px]">
            {output ? (
              <ToolOutput
                data={output as Parameters<typeof ToolOutput>[0]['data']}
                toolName={tool.name}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <Sparkles className="h-10 w-10 text-slate-700 mb-3" />
                <p className="text-slate-500 text-sm">Your output will appear here</p>
                <p className="text-slate-600 text-xs mt-1">Fill in the form and click Generate</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
