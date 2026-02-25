import { createClient } from '@/lib/supabase/server'
import { tools } from '@/lib/tools'
import { Badge } from '@/components/ui/badge'
import { History, Clock } from 'lucide-react'
import { HistoryClient } from './HistoryClient'

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: runs } = await supabase
    .from('tool_runs')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <History className="h-5 w-5 text-indigo-400" />
          <h1 className="text-2xl font-bold text-white">History</h1>
        </div>
        <p className="text-slate-400 text-sm">All your past tool runs — click any to expand the output.</p>
      </div>

      {!runs || runs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Clock className="h-12 w-12 text-slate-700 mb-4" />
          <p className="text-slate-400 font-medium">No runs yet</p>
          <p className="text-slate-600 text-sm mt-1">Run a tool and it will appear here</p>
        </div>
      ) : (
        <HistoryClient runs={runs} tools={tools} />
      )}
    </div>
  )
}
