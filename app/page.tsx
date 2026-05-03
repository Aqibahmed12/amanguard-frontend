"use client"

import React, { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, ShieldAlert, Navigation, Search, CheckCircle2, Clock, MapPin, Users, AlertTriangle, ShieldCheck, Zap, Radio } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

// Dynamically import map to avoid SSR issues
const CrisisMap = dynamic(() => import('@/components/map/CrisisMap'), { ssr: false })

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function Dashboard() {
  const [crises, setCrises] = useState<any[]>([])
  const [agents, setAgents] = useState<any[]>([])
  const [severityStats, setSeverityStats] = useState<any[]>([
    { label: 'Critical', count: 0, colorClass: 'text-red-400', borderClass: 'border-l-red-500' },
    { label: 'High', count: 0, colorClass: 'text-orange-400', borderClass: 'border-l-orange-500' },
    { label: 'Medium', count: 0, colorClass: 'text-yellow-400', borderClass: 'border-l-yellow-500' },
    { label: 'Resolved', count: 0, colorClass: 'text-green-400', borderClass: 'border-l-green-500' },
  ])
  
  const [activeCrisisId, setActiveCrisisId] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const activeCrisis = crises.find(c => c.id === activeCrisisId)

  const filteredCrises = crises.filter(c =>
    c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.location?.address?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Crises
        const crisesRes = await fetch(`${API_URL}/api/v1/crisis/active`)
        if (crisesRes.ok) {
          const crisesData = await crisesRes.json()
          setCrises(crisesData.crises || [])
          
          // Update Severity Stats dynamically
          const stats = crisesData.by_severity || {}
          setSeverityStats([
            { label: 'Critical', count: stats.critical || 0, colorClass: 'text-red-400', borderClass: 'border-l-red-500' },
            { label: 'High', count: stats.high || 0, colorClass: 'text-orange-400', borderClass: 'border-l-orange-500' },
            { label: 'Medium', count: stats.medium || 0, colorClass: 'text-yellow-400', borderClass: 'border-l-yellow-500' },
            { label: 'Resolved', count: stats.low || 0, colorClass: 'text-green-400', borderClass: 'border-l-green-500' },
          ])
        }

        // Fetch Agents
        const agentsRes = await fetch(`${API_URL}/api/v1/agents/status`)
        if (agentsRes.ok) {
          const agentsData = await agentsRes.json()
          setAgents(agentsData.agents || [])
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      }
    }

    // Initial fetch
    fetchData()

    // Poll every 5 seconds
    const pollInterval = setInterval(fetchData, 5000)
    return () => clearInterval(pollInterval)
  }, [])

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }))
    }
    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col h-screen bg-[#0b0f19] text-slate-100 overflow-hidden">

      {/* HEADER */}
      <header className="h-[68px] shrink-0 border-b border-white/10 bg-slate-900/70 backdrop-blur-md px-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              AmanGuard AI
            </h1>
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              System Online · Karachi Operations Center
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Live clock */}
          <div className="hidden md:flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-white/10">
            <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
            <span className="text-xs font-mono text-cyan-300 tracking-wider">{currentTime}</span>
          </div>

          {/* Search */}
          <div className="bg-slate-800/80 px-3 py-2 rounded-lg flex items-center gap-2 border border-white/10">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search crisis, ID, location..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-xs w-44 text-slate-200 placeholder:text-slate-500"
            />
          </div>

          {/* User */}
          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-700">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-slate-200">Cmdr. Tariq</p>
              <p className="text-[10px] text-slate-500">Rescue 1122</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 border-2 border-blue-500/40 flex items-center justify-center font-bold text-sm text-white shadow-[0_0_10px_rgba(59,130,246,0.3)]">
              T
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex overflow-hidden p-3 gap-3">

        {/* LEFT SIDEBAR */}
        <div className="w-[360px] flex flex-col gap-3 shrink-0 overflow-y-auto pr-1.5">

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-2">
            {severityStats.map(stat => (
              <Card key={stat.label} className={`border-l-4 ${stat.borderClass} !bg-slate-900/80`}>
                <CardContent className="p-3 flex flex-col items-center justify-center">
                  <p className={`text-2xl font-black ${stat.colorClass}`}>{stat.count}</p>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${stat.colorClass}`}>{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Active Crises header */}
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              Active Incidents
            </h2>
            <span className="text-[10px] bg-red-500/20 text-red-400 border border-red-500/30 rounded-full px-2 py-0.5 font-semibold">
              {crises.length} Live
            </span>
          </div>

          {/* Crisis Cards */}
          <div className="flex flex-col gap-2">
            {filteredCrises.map((crisis, i) => (
              <motion.div
                key={crisis.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.01, x: 2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setActiveCrisisId(crisis.id === activeCrisisId ? null : crisis.id)}
                className={`cursor-pointer rounded-xl p-3.5 transition-all duration-200 border backdrop-blur-xl
                  ${activeCrisisId === crisis.id
                    ? 'bg-slate-800 border-blue-500/60 shadow-[0_0_20px_rgba(59,130,246,0.12)]'
                    : 'bg-slate-900/60 border-white/5 hover:border-white/15 hover:bg-slate-800/50'
                  }
                `}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-1.5">
                    <Badge variant={crisis.severity as any} className="uppercase text-[10px] px-1.5">{crisis.severity}</Badge>
                    <span className="text-[10px] text-slate-500 font-mono">{crisis.id}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" /> {crisis.time}
                  </span>
                </div>
                <h3 className="font-semibold text-sm text-white mb-1">{crisis.type}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 shrink-0" /> {crisis.location.address}
                </p>
                {crisis.status === 'responding' && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500"></span>
                    </span>
                    <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">Units Responding</span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* CENTER PANEL */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">

          {/* Map */}
          <div className="flex-1 rounded-2xl overflow-hidden relative border border-white/10 shadow-2xl">
            <div className="absolute inset-0 pointer-events-none z-10 shadow-[inset_0_0_60px_rgba(11,15,25,0.7)]"></div>
            {/* Map label overlay */}
            <div className="absolute top-3 left-3 z-20 bg-slate-900/80 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-xs text-slate-300 font-medium">Live Incident Map — Karachi</span>
            </div>
            <CrisisMap crises={crises} onSelect={setActiveCrisisId} />
          </div>

          {/* Agent Status Bar */}
          <div className="h-[88px] shrink-0 glass-panel rounded-2xl px-4 flex items-center gap-3 overflow-x-auto">
            <div className="flex items-center gap-1.5 shrink-0 mr-2">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">AI Agents</span>
            </div>
            {agents.map(agent => (
              <div
                key={agent.id}
                className={`flex-1 min-w-[100px] rounded-xl border transition-all duration-300
                  ${agent.status === 'active'
                    ? `${agent.borderClass} bg-slate-800 shadow-lg`
                    : agent.status === 'standby'
                      ? 'border-slate-600 bg-slate-900/50'
                      : 'border-slate-800 bg-black/20'
                  }
                  p-2.5 flex flex-col items-center justify-center gap-1`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`relative flex h-2 w-2 ${agent.status !== 'active' ? 'opacity-40' : ''}`}>
                    {agent.status === 'active' && (
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${agent.bgClass}`}></span>
                    )}
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${agent.status === 'active' ? agent.bgClass : 'bg-slate-600'}`}></span>
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${agent.status === 'active' ? 'text-white' : 'text-slate-500'}`}>
                    {agent.name}
                  </span>
                </div>
                <span className="text-[9px] text-slate-400 font-mono capitalize">{agent.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL: Crisis Details */}
        <AnimatePresence>
          {activeCrisis && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 380, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="shrink-0 h-full overflow-hidden"
            >
              <Card className={`h-full flex flex-col rounded-2xl border-t-4 ml-0
                ${activeCrisis.severity === 'critical' ? 'border-t-red-500' :
                  activeCrisis.severity === 'high' ? 'border-t-orange-500' :
                  activeCrisis.severity === 'medium' ? 'border-t-yellow-500' :
                  'border-t-green-500'}
              `}>
                <CardHeader className="border-b border-white/5 pb-4 shrink-0">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant={activeCrisis.severity as any} className="px-3 py-1 text-xs">
                      {activeCrisis.severity.toUpperCase()}
                    </Badge>
                    <button
                      onClick={() => setActiveCrisisId(null)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors text-lg font-light"
                    >
                      ×
                    </button>
                  </div>
                  <CardTitle className="text-lg">{activeCrisis.type}</CardTitle>
                  <p className="text-xs font-mono text-slate-500">{activeCrisis.id}</p>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1">{activeCrisis.description}</p>
                </CardHeader>

                <CardContent className="flex-1 overflow-y-auto p-0">
                  <div className="p-5 flex flex-col gap-5">

                    {/* Meta grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                        <p className="text-[10px] text-slate-500 mb-1 flex items-center gap-1 uppercase tracking-wider">
                          <Clock className="w-3 h-3" /> Reported
                        </p>
                        <p className="text-sm font-semibold text-slate-200">{activeCrisis.time}</p>
                      </div>
                      <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                        <p className="text-[10px] text-slate-500 mb-1 flex items-center gap-1 uppercase tracking-wider">
                          <Users className="w-3 h-3" /> Est. Victims
                        </p>
                        <p className="text-sm font-semibold text-slate-200">{activeCrisis.victims}</p>
                      </div>
                      <div className="bg-black/30 p-3 rounded-xl border border-white/5 col-span-2">
                        <p className="text-[10px] text-slate-500 mb-1 flex items-center gap-1 uppercase tracking-wider">
                          <MapPin className="w-3 h-3" /> Location
                        </p>
                        <p className="text-sm font-semibold text-slate-200">{activeCrisis.location.address}</p>
                      </div>
                    </div>

                    {/* AI Actions Timeline */}
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Navigation className="w-3.5 h-3.5 text-cyan-400" /> AI Actions Timeline
                      </h4>
                      <div className="relative border-l border-slate-700 ml-3 flex flex-col gap-5">
                        {[
                          { color: 'bg-violet-500', shadow: 'shadow-[0_0_8px_rgba(139,92,246,0.8)]', label: 'CLASSIFIER AGENT', text: 'Analyzed image & text. Confirmed fire with 92% confidence.' },
                          { color: 'bg-red-500', shadow: 'shadow-[0_0_8px_rgba(239,68,68,0.8)]', label: 'RESCUE AGENT', text: 'Dispatched Station 3 & Station 7. ETA 4 minutes.' },
                          { color: 'bg-sky-500', shadow: 'shadow-[0_0_8px_rgba(14,165,233,0.8)]', label: 'ALERT AGENT', text: 'SMS alerts sent to 230 residents in 500m radius.' },
                          { color: 'bg-slate-600', shadow: '', label: 'MEDICAL AGENT', text: 'Processing hospital capacities...', muted: true },
                        ].map((step, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: step.muted ? 0.45 : 1, x: 0 }}
                            transition={{ delay: 0.1 + i * 0.1 }}
                            className="relative pl-6"
                          >
                            <div className={`absolute -left-1.5 top-1.5 w-3 h-3 ${step.color} rounded-full ${step.shadow}`}></div>
                            <p className={`text-[10px] font-bold mb-1 ${step.muted ? 'text-slate-500' : 'text-cyan-300'} uppercase tracking-wider`}>{step.label}</p>
                            <p className={`text-xs ${step.muted ? 'text-slate-500' : 'text-slate-300'}`}>{step.text}</p>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>

                {/* Action buttons */}
                <div className="p-4 border-t border-white/5 flex gap-2.5 bg-black/20 shrink-0">
                  <button className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white py-2.5 rounded-xl font-semibold text-sm flex justify-center items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.25)] transition-all">
                    <CheckCircle2 className="w-4 h-4" /> Resolve
                  </button>
                  <button className="flex-1 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white py-2.5 rounded-xl font-semibold text-sm flex justify-center items-center gap-1.5 shadow-[0_0_15px_rgba(239,68,68,0.25)] transition-all">
                    <AlertTriangle className="w-4 h-4" /> Escalate
                  </button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
