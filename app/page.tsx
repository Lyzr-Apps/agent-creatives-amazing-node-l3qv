'use client'

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { FiSearch, FiEdit3, FiImage, FiPlus, FiClock, FiCheck, FiChevronRight, FiChevronDown, FiRefreshCw, FiArrowLeft, FiMenu, FiX, FiHome, FiFolder, FiFileText, FiTrendingUp, FiTarget, FiLayout, FiExternalLink, FiTrash2 } from 'react-icons/fi'

// ============================================================
// Types
// ============================================================

interface SeoBrief {
  target_keywords: string[]
  secondary_keywords: string[]
  competitor_insights: string[]
  content_gaps: string[]
  suggested_headings: string[]
  suggested_word_count: string
  meta_description_guidance: string
}

interface Article {
  meta_title: string
  meta_description: string
  article_body: string
  word_count: string
  internal_linking_suggestions: string[]
}

interface ImageDescription {
  title: string
  description: string
  type: string
}

interface Campaign {
  id: string
  topic: string
  notes: string
  audience: string
  tone: string
  status: 'draft' | 'generating' | 'content_ready' | 'complete'
  createdAt: string
  updatedAt: string
  seoBrief?: SeoBrief
  article?: Article
  images?: {
    descriptions: ImageDescription[]
    urls: string[]
  }
}

type Screen = 'dashboard' | 'campaign' | 'history'

// ============================================================
// Constants
// ============================================================

const CONTENT_MANAGER_ID = '6997764531f64502bf319cb7'
const GRAPHICS_GENERATOR_ID = '6997765431f64502bf319cb9'

const STORAGE_KEY = 'marketing_command_center_campaigns'

const AUDIENCES = ['General', 'B2B Professionals', 'Developers', 'Marketers', 'Entrepreneurs', 'Students', 'Enterprise Leaders']
const TONES = ['Professional', 'Conversational', 'Academic', 'Persuasive', 'Informative', 'Enthusiastic', 'Authoritative']

const SAMPLE_CAMPAIGNS: Campaign[] = [
  {
    id: 'sample-1',
    topic: 'The Future of AI in Content Marketing',
    notes: 'Focus on practical applications and ROI metrics',
    audience: 'Marketers',
    tone: 'Professional',
    status: 'complete',
    createdAt: '2026-02-15T10:00:00Z',
    updatedAt: '2026-02-15T12:30:00Z',
    seoBrief: {
      target_keywords: ['AI content marketing', 'artificial intelligence marketing', 'AI-powered content'],
      secondary_keywords: ['content automation', 'marketing AI tools', 'content strategy AI'],
      competitor_insights: ['HubSpot covers AI marketing broadly', 'ContentBot focuses on generation tools', 'Jasper dominates AI writing space'],
      content_gaps: ['ROI measurement for AI content', 'Small business AI adoption', 'AI content quality benchmarks'],
      suggested_headings: ['Introduction to AI in Content Marketing', 'Key Benefits of AI-Powered Content', 'Measuring ROI', 'Implementation Guide', 'Future Trends'],
      suggested_word_count: '2,500',
      meta_description_guidance: 'Cover how AI transforms content marketing with practical ROI metrics and adoption strategies for 2026.'
    },
    article: {
      meta_title: 'The Future of AI in Content Marketing: A 2026 Guide',
      meta_description: 'Discover how AI is revolutionizing content marketing with practical applications, ROI metrics, and implementation strategies for forward-thinking marketers.',
      article_body: '## Introduction to AI in Content Marketing\n\nArtificial intelligence is no longer a futuristic concept in marketing -- it is the backbone of modern content strategies. From automated research to personalized content delivery, AI tools are transforming how marketers create, distribute, and measure content performance.\n\n## Key Benefits of AI-Powered Content\n\n**Speed and Scale**: AI can generate research briefs, outlines, and drafts in minutes rather than hours.\n\n**Personalization**: Machine learning algorithms analyze audience segments to deliver tailored content experiences.\n\n**Data-Driven Decisions**: AI analytics provide real-time insights into content performance metrics.\n\n## Measuring ROI\n\nTracking the return on investment for AI-powered content requires a multi-faceted approach:\n\n- **Content production cost reduction**: Measure time saved per piece\n- **Engagement metrics**: Track improvements in time-on-page and bounce rates\n- **Conversion attribution**: Connect AI-optimized content to pipeline generation\n\n## Implementation Guide\n\n1. Start with an audit of your current content workflow\n2. Identify bottlenecks that AI can address\n3. Select tools that integrate with your existing tech stack\n4. Train your team on AI-assisted content creation\n5. Establish quality benchmarks and review processes\n\n## Future Trends\n\nThe convergence of **generative AI**, **real-time analytics**, and **omnichannel distribution** will define the next era of content marketing. Organizations that invest now will gain a significant competitive advantage.',
      word_count: '2,450',
      internal_linking_suggestions: ['/blog/ai-marketing-tools-comparison', '/resources/content-strategy-template', '/case-studies/ai-content-roi']
    },
    images: {
      descriptions: [
        { title: 'AI Content Marketing Dashboard', description: 'A futuristic marketing dashboard showing AI-powered analytics', type: 'hero' },
        { title: 'Content Creation Workflow', description: 'An infographic showing the AI-assisted content creation process', type: 'infographic' }
      ],
      urls: []
    }
  },
  {
    id: 'sample-2',
    topic: 'Remote Work Productivity Tips for 2026',
    notes: 'Include tool recommendations and work-life balance',
    audience: 'B2B Professionals',
    tone: 'Conversational',
    status: 'content_ready',
    createdAt: '2026-02-17T09:00:00Z',
    updatedAt: '2026-02-17T11:15:00Z',
    seoBrief: {
      target_keywords: ['remote work productivity', 'work from home tips 2026', 'remote team efficiency'],
      secondary_keywords: ['productivity tools remote', 'home office setup', 'async communication'],
      competitor_insights: ['Buffer publishes annual remote work reports', 'Zapier has comprehensive remote guides', 'Notion covers workspace organization'],
      content_gaps: ['AI-powered productivity tools for remote workers', 'Hybrid meeting best practices', 'Mental health in remote settings'],
      suggested_headings: ['The State of Remote Work in 2026', 'Top Productivity Strategies', 'Essential Tools', 'Work-Life Balance', 'Team Communication'],
      suggested_word_count: '2,000',
      meta_description_guidance: 'Practical productivity tips for remote workers including tool recommendations and work-life balance strategies.'
    },
    article: {
      meta_title: 'Remote Work Productivity Tips for 2026',
      meta_description: 'Boost your remote work productivity with proven strategies, essential tools, and work-life balance tips for 2026.',
      article_body: '## The State of Remote Work in 2026\n\nRemote work has evolved from a temporary solution to a permanent fixture of the modern workplace. In 2026, organizations that thrive are those that have mastered the art of distributed collaboration.\n\n## Top Productivity Strategies\n\n- **Time blocking**: Dedicate focused periods for deep work\n- **Async-first communication**: Reduce meeting fatigue by defaulting to written updates\n- **Regular breaks**: Use the Pomodoro technique to maintain focus\n\n## Essential Tools\n\n1. **Project Management**: Linear, Notion, or Asana\n2. **Communication**: Slack with structured channels\n3. **Video**: Loom for async video updates\n4. **Focus**: Freedom or Cold Turkey for distraction blocking',
      word_count: '1,850',
      internal_linking_suggestions: ['/blog/best-remote-tools', '/guides/home-office-setup']
    }
  },
  {
    id: 'sample-3',
    topic: 'Sustainable Business Practices Guide',
    notes: '',
    audience: 'Enterprise Leaders',
    tone: 'Authoritative',
    status: 'draft',
    createdAt: '2026-02-18T14:00:00Z',
    updatedAt: '2026-02-18T14:00:00Z'
  }
]

// ============================================================
// Helpers
// ============================================================

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function getStatusLabel(status: Campaign['status']): string {
  switch (status) {
    case 'draft': return 'Draft'
    case 'generating': return 'Generating'
    case 'content_ready': return 'Content Ready'
    case 'complete': return 'Complete'
    default: return 'Unknown'
  }
}

function getStatusColor(status: Campaign['status']): string {
  switch (status) {
    case 'draft': return 'bg-muted text-muted-foreground'
    case 'generating': return 'bg-amber-100 text-amber-700'
    case 'content_ready': return 'bg-blue-100 text-blue-700'
    case 'complete': return 'bg-green-100 text-green-700'
    default: return 'bg-muted text-muted-foreground'
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2 leading-[1.55]">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-base mt-4 mb-1 tracking-tight text-foreground">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-lg mt-5 mb-2 tracking-tight text-foreground">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-xl mt-6 mb-3 tracking-tight text-foreground">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-5 list-disc text-sm text-foreground/90">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-5 list-decimal text-sm text-foreground/90">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-2" />
        return <p key={i} className="text-sm text-foreground/90">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold text-foreground">{part}</strong> : part
  )
}

// ============================================================
// localStorage persistence
// ============================================================

function loadCampaigns(): Campaign[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveCampaigns(campaigns: Campaign[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns))
  } catch {
    // silently fail
  }
}

// ============================================================
// ErrorBoundary
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// Sub-components
// ============================================================

function GlassCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem] ${className}`}>
      {children}
    </div>
  )
}

function StatusBadge({ status }: { status: Campaign['status'] }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
      {status === 'complete' && <FiCheck className="w-3 h-3" />}
      {status === 'generating' && <FiRefreshCw className="w-3 h-3 animate-spin" />}
      {getStatusLabel(status)}
    </span>
  )
}

function SidebarNav({ currentScreen, onNavigate, sidebarOpen, onClose }: {
  currentScreen: Screen
  onNavigate: (s: Screen) => void
  sidebarOpen: boolean
  onClose: () => void
}) {
  const items: { screen: Screen; icon: React.ReactNode; label: string }[] = [
    { screen: 'dashboard', icon: <FiHome className="w-4 h-4" />, label: 'Dashboard' },
    { screen: 'campaign', icon: <FiEdit3 className="w-4 h-4" />, label: 'New Campaign' },
    { screen: 'history', icon: <FiFolder className="w-4 h-4" />, label: 'Campaign History' },
  ]

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/20 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-[hsl(30,38%,95%)] border-r border-border transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <FiTarget className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sm tracking-tight">Marketing HQ</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 rounded-md hover:bg-muted">
            <FiX className="w-4 h-4" />
          </button>
        </div>
        <nav className="p-4 space-y-1">
          {items.map((item) => (
            <button
              key={item.screen}
              onClick={() => { onNavigate(item.screen); onClose() }}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${currentScreen === item.screen ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
          <AgentStatusPanel activeAgentId={null} />
        </div>
      </aside>
    </>
  )
}

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: CONTENT_MANAGER_ID, name: 'Content Manager', purpose: 'SEO research + article writing' },
    { id: GRAPHICS_GENERATOR_ID, name: 'Graphics Generator', purpose: 'Marketing visuals' },
  ]
  return (
    <div className="space-y-2">
      <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Agents</p>
      {agents.map((a) => (
        <div key={a.id} className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === a.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/40'}`} />
          <div className="min-w-0">
            <p className="text-xs font-medium truncate">{a.name}</p>
            <p className="text-[10px] text-muted-foreground truncate">{a.purpose}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

function LoadingSteps({ step }: { step: number }) {
  const steps = [
    { label: 'Researching keywords...', pct: 30 },
    { label: 'Analyzing competitors...', pct: 55 },
    { label: 'Writing article...', pct: 85 },
    { label: 'Finalizing content...', pct: 100 },
  ]
  const current = steps[Math.min(step, steps.length - 1)]
  return (
    <GlassCard className="p-6 space-y-4">
      <div className="flex items-center gap-3">
        <FiRefreshCw className="w-5 h-5 text-primary animate-spin" />
        <div>
          <p className="font-medium text-sm">{current?.label ?? 'Processing...'}</p>
          <p className="text-xs text-muted-foreground">This may take a moment</p>
        </div>
      </div>
      <Progress value={current?.pct ?? 0} className="h-2" />
      <div className="flex gap-2">
        {steps.map((s, i) => (
          <div key={i} className={`flex items-center gap-1 text-[10px] ${i <= step ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
            {i < step ? <FiCheck className="w-3 h-3" /> : i === step ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : <div className="w-3 h-3 rounded-full border border-muted-foreground/30" />}
            <span className="hidden sm:inline">{s.label.replace('...', '')}</span>
          </div>
        ))}
      </div>
    </GlassCard>
  )
}

function ImageLoadingState() {
  return (
    <GlassCard className="p-6 space-y-4">
      <div className="flex items-center gap-3">
        <FiImage className="w-5 h-5 text-primary animate-pulse" />
        <div>
          <p className="font-medium text-sm">Generating graphics...</p>
          <p className="text-xs text-muted-foreground">Creating marketing visuals for your content</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="aspect-video rounded-lg bg-muted animate-pulse" />
        <div className="aspect-video rounded-lg bg-muted animate-pulse" />
      </div>
    </GlassCard>
  )
}

function SeoBriefPanel({ brief }: { brief: SeoBrief }) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    keywords: true,
    competitors: false,
    gaps: false,
    structure: false,
  })

  const toggle = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const targetKws = Array.isArray(brief?.target_keywords) ? brief.target_keywords : []
  const secondaryKws = Array.isArray(brief?.secondary_keywords) ? brief.secondary_keywords : []
  const competitors = Array.isArray(brief?.competitor_insights) ? brief.competitor_insights : []
  const gaps = Array.isArray(brief?.content_gaps) ? brief.content_gaps : []
  const headings = Array.isArray(brief?.suggested_headings) ? brief.suggested_headings : []

  return (
    <GlassCard className="p-0 overflow-hidden">
      <div className="p-4 border-b border-border/50">
        <div className="flex items-center gap-2">
          <FiTrendingUp className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm tracking-tight">SEO Brief</h3>
        </div>
      </div>

      <ScrollArea className="h-[calc(100vh-320px)]">
        <div className="p-4 space-y-3">
          {/* Keywords */}
          <Collapsible open={openSections.keywords} onOpenChange={() => toggle('keywords')}>
            <CollapsibleTrigger className="flex items-center justify-between w-full text-left py-1">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Target Keywords</span>
              {openSections.keywords ? <FiChevronDown className="w-3.5 h-3.5" /> : <FiChevronRight className="w-3.5 h-3.5" />}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {targetKws.map((kw, i) => (
                  <Badge key={i} className="text-[10px] bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">{kw}</Badge>
                ))}
              </div>
              {secondaryKws.length > 0 && (
                <div className="mt-3">
                  <p className="text-[10px] text-muted-foreground mb-1.5">Secondary</p>
                  <div className="flex flex-wrap gap-1.5">
                    {secondaryKws.map((kw, i) => (
                      <Badge key={i} variant="outline" className="text-[10px]">{kw}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>

          <Separator className="opacity-50" />

          {/* Competitor Insights */}
          <Collapsible open={openSections.competitors} onOpenChange={() => toggle('competitors')}>
            <CollapsibleTrigger className="flex items-center justify-between w-full text-left py-1">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Competitor Insights</span>
              {openSections.competitors ? <FiChevronDown className="w-3.5 h-3.5" /> : <FiChevronRight className="w-3.5 h-3.5" />}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className="mt-2 space-y-1.5">
                {competitors.map((c, i) => (
                  <li key={i} className="text-xs text-foreground/80 flex items-start gap-2">
                    <span className="w-1 h-1 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                    {c}
                  </li>
                ))}
              </ul>
            </CollapsibleContent>
          </Collapsible>

          <Separator className="opacity-50" />

          {/* Content Gaps */}
          <Collapsible open={openSections.gaps} onOpenChange={() => toggle('gaps')}>
            <CollapsibleTrigger className="flex items-center justify-between w-full text-left py-1">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Content Gaps</span>
              {openSections.gaps ? <FiChevronDown className="w-3.5 h-3.5" /> : <FiChevronRight className="w-3.5 h-3.5" />}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className="mt-2 space-y-1.5">
                {gaps.map((g, i) => (
                  <li key={i} className="text-xs text-foreground/80 flex items-start gap-2">
                    <FiTarget className="w-3 h-3 text-accent mt-0.5 flex-shrink-0" />
                    {g}
                  </li>
                ))}
              </ul>
            </CollapsibleContent>
          </Collapsible>

          <Separator className="opacity-50" />

          {/* Suggested Structure */}
          <Collapsible open={openSections.structure} onOpenChange={() => toggle('structure')}>
            <CollapsibleTrigger className="flex items-center justify-between w-full text-left py-1">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Suggested Structure</span>
              {openSections.structure ? <FiChevronDown className="w-3.5 h-3.5" /> : <FiChevronRight className="w-3.5 h-3.5" />}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ol className="mt-2 space-y-1.5">
                {headings.map((h, i) => (
                  <li key={i} className="text-xs text-foreground/80 flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground font-mono w-4">{i + 1}.</span>
                    {h}
                  </li>
                ))}
              </ol>
            </CollapsibleContent>
          </Collapsible>

          <Separator className="opacity-50" />

          {/* Word Count + Meta */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Word Count</span>
              <span className="text-xs font-medium">{brief?.suggested_word_count ?? '--'}</span>
            </div>
            {brief?.meta_description_guidance && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Meta Guidance</p>
                <p className="text-xs text-foreground/80">{brief.meta_description_guidance}</p>
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </GlassCard>
  )
}

function ArticleView({ article }: { article: Article }) {
  const linkSuggestions = Array.isArray(article?.internal_linking_suggestions) ? article.internal_linking_suggestions : []

  return (
    <GlassCard className="p-0 overflow-hidden">
      <div className="p-5 border-b border-border/50">
        <div className="flex items-center gap-2 mb-2">
          <FiFileText className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm tracking-tight">Article</h3>
          {article?.word_count && (
            <Badge variant="secondary" className="text-[10px] ml-auto">{article.word_count} words</Badge>
          )}
        </div>
        {article?.meta_title && (
          <h2 className="text-lg font-bold tracking-tight mb-1">{article.meta_title}</h2>
        )}
        {article?.meta_description && (
          <p className="text-xs text-muted-foreground">{article.meta_description}</p>
        )}
      </div>

      <ScrollArea className="h-[calc(100vh-380px)]">
        <div className="p-5">
          {renderMarkdown(article?.article_body ?? '')}

          {linkSuggestions.length > 0 && (
            <div className="mt-6 pt-4 border-t border-border/50">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Internal Linking Suggestions</p>
              <div className="space-y-1.5">
                {linkSuggestions.map((link, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-primary hover:underline cursor-pointer">
                    <FiExternalLink className="w-3 h-3 flex-shrink-0" />
                    {link}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </GlassCard>
  )
}

function ImageGallery({ images }: { images: Campaign['images'] }) {
  const descriptions = Array.isArray(images?.descriptions) ? images.descriptions : []
  const urls = Array.isArray(images?.urls) ? images.urls : []

  if (descriptions.length === 0 && urls.length === 0) return null

  return (
    <GlassCard className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <FiImage className="w-4 h-4 text-primary" />
        <h3 className="font-semibold text-sm tracking-tight">Generated Graphics</h3>
      </div>

      {urls.length > 0 && (
        <div className="space-y-3">
          {/* Hero image (first) */}
          {urls[0] && (
            <div className="rounded-lg overflow-hidden border border-border/50 shadow-sm">
              <img src={urls[0]} alt={descriptions[0]?.title ?? 'Hero image'} className="w-full h-auto object-cover" />
              {descriptions[0] && (
                <div className="p-3 bg-muted/50">
                  <p className="text-xs font-medium">{descriptions[0].title}</p>
                  <p className="text-[10px] text-muted-foreground">{descriptions[0].description}</p>
                </div>
              )}
            </div>
          )}
          {/* Supporting images */}
          {urls.length > 1 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {urls.slice(1).map((url, i) => (
                <div key={i} className="rounded-lg overflow-hidden border border-border/50 shadow-sm group relative">
                  <img src={url} alt={descriptions[i + 1]?.title ?? `Image ${i + 2}`} className="w-full aspect-video object-cover" />
                  {descriptions[i + 1] && (
                    <div className="p-2 bg-muted/50">
                      <p className="text-[10px] font-medium truncate">{descriptions[i + 1].title}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Show descriptions without images */}
      {urls.length === 0 && descriptions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {descriptions.map((desc, i) => (
            <div key={i} className="p-4 rounded-lg bg-muted/50 border border-border/50">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="secondary" className="text-[10px]">{desc?.type ?? 'Image'}</Badge>
              </div>
              <p className="text-xs font-medium">{desc?.title ?? 'Untitled'}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{desc?.description ?? ''}</p>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  )
}

function CampaignCard({ campaign, onClick }: { campaign: Campaign; onClick: () => void }) {
  const hasImages = (Array.isArray(campaign?.images?.urls) && campaign.images.urls.length > 0) || (Array.isArray(campaign?.images?.descriptions) && campaign.images.descriptions.length > 0)
  const assetCount = (campaign?.article ? 1 : 0) + (Array.isArray(campaign?.images?.urls) ? campaign.images.urls.length : 0)

  return (
    <GlassCard className="p-0 overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 group">
      <div onClick={onClick} className="h-full">
        {/* Thumbnail area */}
        <div className="h-28 bg-gradient-to-br from-primary/10 via-accent/5 to-muted flex items-center justify-center relative">
          {hasImages && Array.isArray(campaign?.images?.urls) && campaign.images.urls[0] ? (
            <img src={campaign.images.urls[0]} alt="" className="w-full h-full object-cover" />
          ) : (
            <FiLayout className="w-8 h-8 text-primary/30" />
          )}
          <div className="absolute top-2 right-2">
            <StatusBadge status={campaign.status} />
          </div>
        </div>
        {/* Details */}
        <div className="p-4">
          <h3 className="font-semibold text-sm tracking-tight truncate group-hover:text-primary transition-colors">{campaign?.topic ?? 'Untitled Campaign'}</h3>
          <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <FiClock className="w-3 h-3" />
              {formatDate(campaign?.createdAt ?? '')}
            </span>
            {assetCount > 0 && (
              <span className="flex items-center gap-1">
                <FiFileText className="w-3 h-3" />
                {assetCount} asset{assetCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  )
}

function EmptyDashboard({ onNewCampaign }: { onNewCampaign: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
        <FiEdit3 className="w-8 h-8 text-primary" />
      </div>
      <h2 className="text-xl font-semibold tracking-tight mb-2">No campaigns yet</h2>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">Create your first marketing campaign to generate SEO-optimized content and stunning visuals powered by AI.</p>
      <Button onClick={onNewCampaign} className="gap-2">
        <FiPlus className="w-4 h-4" />
        New Campaign
      </Button>
    </div>
  )
}

// ============================================================
// Main Page Component
// ============================================================

export default function Page() {
  // ----- State -----
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [showSample, setShowSample] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [mounted, setMounted] = useState(false)

  // Campaign editor state
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)
  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState('')
  const [audience, setAudience] = useState('')
  const [tone, setTone] = useState('')

  // Loading states
  const [contentLoading, setContentLoading] = useState(false)
  const [contentStep, setContentStep] = useState(0)
  const [imageLoading, setImageLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Error / success messages
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Step interval ref
  const stepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ----- Lifecycle -----
  useEffect(() => {
    setMounted(true)
    setCampaigns(loadCampaigns())
  }, [])

  useEffect(() => {
    if (mounted && !showSample) {
      saveCampaigns(campaigns)
    }
  }, [campaigns, mounted, showSample])

  // Clear status after 5s
  useEffect(() => {
    if (statusMessage) {
      const t = setTimeout(() => setStatusMessage(null), 5000)
      return () => clearTimeout(t)
    }
  }, [statusMessage])

  // Displayed campaigns
  const displayedCampaigns = useMemo(() => {
    const base = showSample ? SAMPLE_CAMPAIGNS : campaigns
    if (!searchQuery.trim()) return base
    const q = searchQuery.toLowerCase()
    return base.filter((c) =>
      (c?.topic ?? '').toLowerCase().includes(q) ||
      (c?.status ?? '').toLowerCase().includes(q)
    )
  }, [showSample, campaigns, searchQuery])

  // ----- Handlers -----

  const resetCampaignForm = useCallback(() => {
    setEditingCampaign(null)
    setTopic('')
    setNotes('')
    setAudience('')
    setTone('')
    setStatusMessage(null)
  }, [])

  const navigateTo = useCallback((s: Screen) => {
    setScreen(s)
    if (s === 'campaign') {
      resetCampaignForm()
    }
  }, [resetCampaignForm])

  const openCampaign = useCallback((campaign: Campaign) => {
    setEditingCampaign(campaign)
    setTopic(campaign?.topic ?? '')
    setNotes(campaign?.notes ?? '')
    setAudience(campaign?.audience ?? '')
    setTone(campaign?.tone ?? '')
    setScreen('campaign')
  }, [])

  const deleteCampaign = useCallback((id: string) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id))
    setStatusMessage({ type: 'success', text: 'Campaign deleted successfully.' })
  }, [])

  const saveCampaign = useCallback(() => {
    if (!topic.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a campaign topic.' })
      return
    }
    const now = new Date().toISOString()
    if (editingCampaign) {
      // Update existing
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === editingCampaign.id
            ? {
                ...editingCampaign,
                topic,
                notes,
                audience,
                tone,
                updatedAt: now,
                status: editingCampaign.article ? (editingCampaign.images?.urls?.length ? 'complete' : 'content_ready') : 'draft',
              }
            : c
        )
      )
      setStatusMessage({ type: 'success', text: 'Campaign saved successfully.' })
    } else {
      // Create new
      const newCampaign: Campaign = {
        id: generateId(),
        topic,
        notes,
        audience,
        tone,
        status: 'draft',
        createdAt: now,
        updatedAt: now,
      }
      setCampaigns((prev) => [newCampaign, ...prev])
      setEditingCampaign(newCampaign)
      setStatusMessage({ type: 'success', text: 'Campaign created and saved.' })
    }
    setScreen('dashboard')
  }, [topic, notes, audience, tone, editingCampaign])

  const handleGenerateContent = useCallback(async () => {
    if (!topic.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a topic first.' })
      return
    }

    setContentLoading(true)
    setContentStep(0)
    setActiveAgentId(CONTENT_MANAGER_ID)
    setStatusMessage(null)

    // Step simulation
    let currentStep = 0
    stepIntervalRef.current = setInterval(() => {
      currentStep++
      if (currentStep < 3) {
        setContentStep(currentStep)
      }
    }, 4000)

    try {
      const prompt = `Create an SEO-optimized article about "${topic}".${notes ? ` Additional notes: ${notes}` : ''}${audience ? ` Target audience: ${audience}.` : ''}${tone ? ` Tone: ${tone}.` : ''} Return the result with seo_brief and article fields.`

      const result = await callAIAgent(prompt, CONTENT_MANAGER_ID)

      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
      setContentStep(3)

      if (result.success) {
        let parsed = result?.response?.result
        if (typeof parsed === 'string') {
          parsed = parseLLMJson(parsed)
        }

        const seoBrief = parsed?.seo_brief
        const article = parsed?.article

        const now = new Date().toISOString()
        const updatedCampaign: Campaign = {
          id: editingCampaign?.id ?? generateId(),
          topic,
          notes,
          audience,
          tone,
          status: 'content_ready',
          createdAt: editingCampaign?.createdAt ?? now,
          updatedAt: now,
          seoBrief: seoBrief ?? undefined,
          article: article ?? undefined,
          images: editingCampaign?.images,
        }

        setEditingCampaign(updatedCampaign)
        setCampaigns((prev) => {
          const existing = prev.findIndex((c) => c.id === updatedCampaign.id)
          if (existing >= 0) {
            const updated = [...prev]
            updated[existing] = updatedCampaign
            return updated
          }
          return [updatedCampaign, ...prev]
        })

        setStatusMessage({ type: 'success', text: 'Content generated successfully!' })
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Failed to generate content. Please try again.' })
      }
    } catch (err) {
      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
      setStatusMessage({ type: 'error', text: 'An error occurred while generating content.' })
    } finally {
      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
      setContentLoading(false)
      setActiveAgentId(null)
    }
  }, [topic, notes, audience, tone, editingCampaign])

  const handleGenerateGraphics = useCallback(async () => {
    if (!editingCampaign?.article) {
      setStatusMessage({ type: 'error', text: 'Generate content first before creating graphics.' })
      return
    }

    setImageLoading(true)
    setActiveAgentId(GRAPHICS_GENERATOR_ID)
    setStatusMessage(null)

    try {
      const prompt = `Generate marketing graphics for an article titled "${editingCampaign.article.meta_title ?? topic}". The article is about: ${topic}. Create a hero image and supporting visuals.`

      const result = await callAIAgent(prompt, GRAPHICS_GENERATOR_ID)

      if (result.success) {
        let parsed = result?.response?.result
        if (typeof parsed === 'string') {
          parsed = parseLLMJson(parsed)
        }

        const imageDescriptions: ImageDescription[] = Array.isArray(parsed?.image_descriptions) ? parsed.image_descriptions : []
        const artifactFiles = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs.artifact_files : []
        const imageUrls = artifactFiles.map((f: { file_url?: string }) => f?.file_url ?? '').filter(Boolean)

        const now = new Date().toISOString()
        const updatedCampaign: Campaign = {
          ...editingCampaign,
          updatedAt: now,
          status: 'complete',
          images: {
            descriptions: imageDescriptions,
            urls: imageUrls,
          },
        }

        setEditingCampaign(updatedCampaign)
        setCampaigns((prev) => {
          const existing = prev.findIndex((c) => c.id === updatedCampaign.id)
          if (existing >= 0) {
            const updated = [...prev]
            updated[existing] = updatedCampaign
            return updated
          }
          return [updatedCampaign, ...prev]
        })

        setStatusMessage({ type: 'success', text: 'Graphics generated successfully!' })
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Failed to generate graphics.' })
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'An error occurred while generating graphics.' })
    } finally {
      setImageLoading(false)
      setActiveAgentId(null)
    }
  }, [editingCampaign, topic])

  // ----- Render -----

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <FiRefreshCw className="w-6 h-6 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-[hsl(30,50%,97%)] via-[hsl(20,45%,95%)] via-[70%] to-[hsl(15,35%,97%)] text-foreground font-sans">
        {/* Sidebar */}
        <SidebarNav
          currentScreen={screen}
          onNavigate={navigateTo}
          sidebarOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main content */}
        <div className="lg:pl-64 min-h-screen flex flex-col">
          {/* Top header */}
          <header className="sticky top-0 z-30 backdrop-blur-md bg-white/60 border-b border-border/50">
            <div className="flex items-center justify-between px-4 sm:px-6 h-14">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-muted">
                  <FiMenu className="w-5 h-5" />
                </button>
                <h1 className="text-base font-semibold tracking-tight">Marketing Command Center</h1>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                  <Switch
                    id="sample-toggle"
                    checked={showSample}
                    onCheckedChange={setShowSample}
                  />
                </div>
              </div>
            </div>
          </header>

          {/* Status banner */}
          {statusMessage && (
            <div className={`mx-4 sm:mx-6 mt-4 px-4 py-3 rounded-lg text-sm flex items-center gap-2 ${statusMessage.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {statusMessage.type === 'success' ? <FiCheck className="w-4 h-4 flex-shrink-0" /> : <FiX className="w-4 h-4 flex-shrink-0" />}
              {statusMessage.text}
              <button onClick={() => setStatusMessage(null)} className="ml-auto p-0.5 hover:opacity-70">
                <FiX className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Screen content */}
          <main className="flex-1 p-4 sm:p-6">
            {/* ==================== DASHBOARD ==================== */}
            {screen === 'dashboard' && (
              <div className="space-y-6">
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">Dashboard</h2>
                    <p className="text-sm text-muted-foreground">Manage and track your marketing campaigns</p>
                  </div>
                  <Button onClick={() => navigateTo('campaign')} className="gap-2 shrink-0">
                    <FiPlus className="w-4 h-4" />
                    New Campaign
                  </Button>
                </div>

                {/* Search */}
                <div className="relative max-w-md">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search campaigns..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 bg-white/60 backdrop-blur-sm"
                  />
                </div>

                {/* Campaign grid */}
                {displayedCampaigns.length === 0 ? (
                  <EmptyDashboard onNewCampaign={() => navigateTo('campaign')} />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {displayedCampaigns.map((c) => (
                      <CampaignCard key={c.id} campaign={c} onClick={() => openCampaign(c)} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ==================== CAMPAIGN WORKSPACE ==================== */}
            {screen === 'campaign' && (
              <div className="space-y-6 pb-24">
                {/* Back + Title */}
                <div className="flex items-center gap-3">
                  <button onClick={() => navigateTo('dashboard')} className="p-2 rounded-lg hover:bg-muted transition-colors">
                    <FiArrowLeft className="w-4 h-4" />
                  </button>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">{editingCampaign ? 'Edit Campaign' : 'New Campaign'}</h2>
                    <p className="text-sm text-muted-foreground">
                      {editingCampaign ? `Last updated ${formatDate(editingCampaign.updatedAt)}` : 'Fill in your topic to get started'}
                    </p>
                  </div>
                  {editingCampaign && (
                    <div className="ml-auto">
                      <StatusBadge status={editingCampaign.status} />
                    </div>
                  )}
                </div>

                {/* Input Form */}
                <GlassCard className="p-5 space-y-4">
                  <div>
                    <Label htmlFor="topic" className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5 block">Campaign Topic *</Label>
                    <Input
                      id="topic"
                      placeholder="e.g., The Future of AI in Content Marketing"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="bg-white/60"
                    />
                  </div>
                  <div>
                    <Label htmlFor="notes" className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5 block">Notes (optional)</Label>
                    <Textarea
                      id="notes"
                      placeholder="Additional context, focus areas, or special instructions..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="bg-white/60 resize-none"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5 block">Audience</Label>
                      <Select value={audience} onValueChange={setAudience}>
                        <SelectTrigger className="bg-white/60">
                          <SelectValue placeholder="Select audience" />
                        </SelectTrigger>
                        <SelectContent>
                          {AUDIENCES.map((a) => (
                            <SelectItem key={a} value={a}>{a}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5 block">Tone</Label>
                      <Select value={tone} onValueChange={setTone}>
                        <SelectTrigger className="bg-white/60">
                          <SelectValue placeholder="Select tone" />
                        </SelectTrigger>
                        <SelectContent>
                          {TONES.map((t) => (
                            <SelectItem key={t} value={t}>{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button
                      onClick={handleGenerateContent}
                      disabled={contentLoading || !topic.trim()}
                      className="gap-2"
                    >
                      {contentLoading ? <FiRefreshCw className="w-4 h-4 animate-spin" /> : <FiEdit3 className="w-4 h-4" />}
                      {contentLoading ? 'Generating...' : 'Generate Content'}
                    </Button>
                    {editingCampaign?.article && (
                      <Button
                        variant="outline"
                        onClick={handleGenerateGraphics}
                        disabled={imageLoading}
                        className="gap-2"
                      >
                        {imageLoading ? <FiRefreshCw className="w-4 h-4 animate-spin" /> : <FiImage className="w-4 h-4" />}
                        {imageLoading ? 'Generating...' : 'Generate Graphics'}
                      </Button>
                    )}
                  </div>
                </GlassCard>

                {/* Content Loading */}
                {contentLoading && <LoadingSteps step={contentStep} />}

                {/* Image Loading */}
                {imageLoading && <ImageLoadingState />}

                {/* Generated Content: SEO Brief + Article */}
                {editingCampaign?.seoBrief && editingCampaign?.article && !contentLoading && (
                  <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
                    <div className="order-2 lg:order-1">
                      <SeoBriefPanel brief={editingCampaign.seoBrief} />
                    </div>
                    <div className="order-1 lg:order-2">
                      <ArticleView article={editingCampaign.article} />
                    </div>
                  </div>
                )}

                {/* Only article, no SEO brief */}
                {!editingCampaign?.seoBrief && editingCampaign?.article && !contentLoading && (
                  <ArticleView article={editingCampaign.article} />
                )}

                {/* Image gallery */}
                {editingCampaign?.images && !imageLoading && (
                  <ImageGallery images={editingCampaign.images} />
                )}

                {/* Sticky footer bar */}
                <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-30 backdrop-blur-md bg-white/80 border-t border-border/50">
                  <div className="flex items-center justify-between px-4 sm:px-6 py-3">
                    <div className="flex items-center gap-2">
                      {activeAgentId && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          Agent active
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <Button variant="outline" onClick={() => navigateTo('dashboard')} className="gap-2 text-sm">
                        <FiX className="w-3.5 h-3.5" />
                        Cancel
                      </Button>
                      <Button onClick={saveCampaign} disabled={!topic.trim()} className="gap-2 text-sm">
                        <FiCheck className="w-3.5 h-3.5" />
                        Save Campaign
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== CAMPAIGN HISTORY ==================== */}
            {screen === 'history' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">Campaign History</h2>
                    <p className="text-sm text-muted-foreground">Browse and manage all your campaigns</p>
                  </div>
                  <div className="relative max-w-xs w-full">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 bg-white/60 backdrop-blur-sm"
                    />
                  </div>
                </div>

                {displayedCampaigns.length === 0 ? (
                  <GlassCard className="p-10 text-center">
                    <FiFolder className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No campaigns found. Create your first campaign to see it here.</p>
                  </GlassCard>
                ) : (
                  <GlassCard className="p-0 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/50 bg-muted/30">
                            <th className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Topic</th>
                            <th className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground hidden sm:table-cell">Date</th>
                            <th className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground hidden md:table-cell">Status</th>
                            <th className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground hidden lg:table-cell">Assets</th>
                            <th className="text-right px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {displayedCampaigns.map((c) => {
                            const assetCount = (c?.article ? 1 : 0) + (Array.isArray(c?.images?.urls) ? c.images.urls.length : 0)
                            return (
                              <tr
                                key={c.id}
                                className="border-b border-border/30 hover:bg-muted/20 cursor-pointer transition-colors"
                                onClick={() => openCampaign(c)}
                              >
                                <td className="px-4 py-3">
                                  <div className="font-medium truncate max-w-xs">{c?.topic ?? 'Untitled'}</div>
                                  <div className="text-[10px] text-muted-foreground sm:hidden mt-0.5">{formatDate(c?.createdAt ?? '')}</div>
                                </td>
                                <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{formatDate(c?.createdAt ?? '')}</td>
                                <td className="px-4 py-3 hidden md:table-cell">
                                  <StatusBadge status={c.status} />
                                </td>
                                <td className="px-4 py-3 text-xs text-muted-foreground hidden lg:table-cell">
                                  {assetCount} asset{assetCount !== 1 ? 's' : ''}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <div className="flex items-center gap-1 justify-end" onClick={(e) => e.stopPropagation()}>
                                    <button
                                      onClick={() => openCampaign(c)}
                                      className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                                      title="Open"
                                    >
                                      <FiEdit3 className="w-3.5 h-3.5" />
                                    </button>
                                    {!showSample && (
                                      <button
                                        onClick={() => deleteCampaign(c.id)}
                                        className="p-1.5 rounded-md hover:bg-red-50 transition-colors text-muted-foreground hover:text-red-600"
                                        title="Delete"
                                      >
                                        <FiTrash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </GlassCard>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
