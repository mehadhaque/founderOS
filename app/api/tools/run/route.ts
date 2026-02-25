import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { callClaude, parseJSON } from '@/lib/claude'
import { getToolBySlug } from '@/lib/tools'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { slug, inputs } = body as { slug: string; inputs: Record<string, string> }

    const tool = getToolBySlug(slug)
    if (!tool) {
      return NextResponse.json({ error: 'Tool not found' }, { status: 404 })
    }

    const systemPrompt = `You are an expert AI assistant specialised in startup strategy and operations.
Always respond with structured, actionable, and specific advice tailored to the inputs provided.
You MUST respond with valid JSON only — no markdown fences, no explanation outside the JSON.`

    const userMessage = tool.buildPrompt(inputs)

    const rawResponse = await callClaude(systemPrompt, userMessage)
    const outputs = parseJSON(rawResponse)

    // Save to database
    const { data: run, error: dbError } = await supabase
      .from('tool_runs')
      .insert({
        user_id: user.id,
        tool_slug: slug,
        tool_name: tool.name,
        tool_category: tool.category,
        inputs,
        outputs,
      })
      .select('id')
      .single()

    if (dbError) {
      console.error('DB save error:', dbError)
    }

    return NextResponse.json({ outputs, runId: run?.id })
  } catch (error) {
    console.error('Tool run error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}
