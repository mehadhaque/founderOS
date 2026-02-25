'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CATEGORIES, tools } from '@/lib/tools'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  LayoutDashboard,
  History,
  LogOut,
  ChevronRight,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'

interface SidebarProps {
  userEmail?: string
  userName?: string
}

export function Sidebar({ userEmail, userName }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Signed out')
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 overflow-y-auto">
      {/* Logo */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="font-bold text-white text-sm leading-none">FounderOS</p>
            <p className="text-slate-500 text-xs mt-0.5">AI Startup Toolkit</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        <Link
          href="/dashboard"
          className={cn(
            'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
            pathname === '/dashboard'
              ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          )}
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </Link>
        <Link
          href="/history"
          className={cn(
            'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
            pathname === '/history'
              ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          )}
        >
          <History className="h-4 w-4" />
          History
        </Link>

        <Separator className="my-3 bg-slate-800" />

        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 pb-1">Tools</p>

        {CATEGORIES.map((cat) => {
          const catTools = tools.filter(t => t.categorySlug === cat.slug)
          const isExpanded = expandedCategory === cat.slug
          const hasActiveChild = catTools.some(t => pathname === `/tools/${t.slug}`)

          return (
            <div key={cat.slug}>
              <button
                onClick={() => setExpandedCategory(isExpanded ? null : cat.slug)}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  hasActiveChild
                    ? 'bg-indigo-600/10 text-indigo-300'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                )}
              >
                <span className="flex items-center gap-2">
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </span>
                <div className="flex items-center gap-1">
                  <Badge variant="secondary" className="bg-slate-700 text-slate-400 text-xs px-1.5 py-0">
                    {catTools.length}
                  </Badge>
                  <ChevronRight className={cn('h-3 w-3 text-slate-500 transition-transform', isExpanded && 'rotate-90')} />
                </div>
              </button>

              {isExpanded && (
                <div className="ml-3 mt-1 space-y-0.5 border-l border-slate-700 pl-3">
                  {catTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      className={cn(
                        'flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors',
                        pathname === `/tools/${tool.slug}`
                          ? 'text-indigo-400 font-medium bg-indigo-600/10'
                          : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                      )}
                    >
                      <span>{tool.icon}</span>
                      <span className="truncate">{tool.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-slate-800">
        <div className="flex items-center gap-2 px-2 py-2 mb-2">
          <div className="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {userName?.[0]?.toUpperCase() || userEmail?.[0]?.toUpperCase() || 'F'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white text-xs font-medium truncate">{userName || 'Founder'}</p>
            <p className="text-slate-500 text-xs truncate">{userEmail}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="w-full text-slate-400 hover:text-white hover:bg-slate-800 justify-start gap-2 text-xs"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </Button>
      </div>
    </aside>
  )
}
