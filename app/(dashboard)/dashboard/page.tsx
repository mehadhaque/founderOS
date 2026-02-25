import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { tools, CATEGORIES } from '@/lib/tools'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, ArrowRight, Zap } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user!.id)
    .single()

  const { data: recentRuns } = await supabase
    .from('tool_runs')
    .select('id, tool_name, tool_slug, created_at')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(5)

  const firstName = profile?.full_name?.split(' ')[0] || 'Founder'

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          Good {getGreeting()}, {firstName} 👋
        </h1>
        <p className="text-slate-400 mt-1">
          {tools.length} AI tools ready to use. What are you working on today?
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-slate-400 text-sm">Total Tools</p>
          <p className="text-3xl font-bold text-white mt-1">{tools.length}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-slate-400 text-sm">Categories</p>
          <p className="text-3xl font-bold text-white mt-1">{CATEGORIES.length}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-slate-400 text-sm">Runs This Session</p>
          <p className="text-3xl font-bold text-white mt-1">{recentRuns?.length || 0}</p>
        </div>
      </div>

      {/* Recent runs */}
      {recentRuns && recentRuns.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white">Recent</h2>
            <Link href="/history" className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {recentRuns.map((run) => {
              const tool = tools.find(t => t.slug === run.tool_slug)
              return (
                <Link key={run.id} href={`/history`}>
                  <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 hover:border-slate-600 transition-colors">
                    <span className="text-xl">{tool?.icon || '🔧'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{run.tool_name}</p>
                    </div>
                    <p className="text-slate-500 text-xs flex-shrink-0">
                      {new Date(run.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Tool categories */}
      {CATEGORIES.map((category) => {
        const catTools = tools.filter(t => t.categorySlug === category.slug)
        return (
          <div key={category.slug} className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">{category.icon}</span>
              <h2 className="text-lg font-semibold text-white">{category.name}</h2>
              <Badge variant="secondary" className="bg-slate-800 text-slate-400 text-xs">
                {catTools.length} tools
              </Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {catTools.map((tool) => (
                <Link key={tool.slug} href={`/tools/${tool.slug}`}>
                  <Card className="bg-slate-900 border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/80 transition-all cursor-pointer group h-full">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <span className="text-2xl">{tool.icon}</span>
                        <ArrowRight className="h-4 w-4 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                      </div>
                      <CardTitle className="text-white text-sm font-semibold leading-tight mt-2">
                        {tool.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-slate-400 text-xs leading-relaxed">
                        {tool.description}
                      </CardDescription>
                      <div className="flex items-center gap-1 mt-3">
                        <Clock className="h-3 w-3 text-slate-600" />
                        <span className="text-slate-600 text-xs">{tool.estimatedTime}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
