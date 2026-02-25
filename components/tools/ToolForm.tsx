'use client'

import { useState } from 'react'
import { ToolConfig } from '@/lib/tools'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

interface ToolFormProps {
  tool: ToolConfig
  onResult: (outputs: unknown) => void
}

export function ToolForm({ tool, onResult }: ToolFormProps) {
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const handleChange = (key: string, value: string) => {
    setInputs(prev => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate required fields
    const missing = tool.inputs.filter(f => f.required && !inputs[f.key]?.trim())
    if (missing.length > 0) {
      toast.error(`Please fill in: ${missing.map(f => f.label).join(', ')}`)
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/tools/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: tool.slug, inputs }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong')
      }

      onResult(data.outputs)
      toast.success('Output generated!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to run tool')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {tool.inputs.map((field) => (
        <div key={field.key} className="space-y-2">
          <Label className="text-slate-200 text-sm font-medium">
            {field.label}
            {field.required && <span className="text-indigo-400 ml-1">*</span>}
          </Label>
          {field.hint && (
            <p className="text-slate-500 text-xs">{field.hint}</p>
          )}

          {field.type === 'textarea' && (
            <Textarea
              placeholder={field.placeholder}
              value={inputs[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
              rows={4}
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-indigo-500 resize-none"
            />
          )}

          {field.type === 'text' && (
            <Input
              placeholder={field.placeholder}
              value={inputs[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-indigo-500"
            />
          )}

          {field.type === 'number' && (
            <Input
              type="number"
              placeholder={field.placeholder}
              value={inputs[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-indigo-500"
            />
          )}

          {field.type === 'select' && field.options && (
            <Select
              value={inputs[field.key] || ''}
              onValueChange={(val) => handleChange(field.key, val)}
            >
              <SelectTrigger className="bg-slate-800 border-slate-700 text-white focus:border-indigo-500">
                <SelectValue placeholder={field.placeholder} />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {field.options.map((opt) => (
                  <SelectItem key={opt} value={opt} className="text-white focus:bg-slate-700">
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      ))}

      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-11 text-sm font-medium"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Generating... {tool.estimatedTime}
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 mr-2" />
            Generate with AI
          </>
        )}
      </Button>
    </form>
  )
}
