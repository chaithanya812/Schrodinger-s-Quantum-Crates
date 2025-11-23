"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Activity, Ghost, Car, Cat, Heart, TrendingUp } from 'lucide-react'

export function GlobalStats() {
    const [stats, setStats] = useState({
        totalMinted: 0,
        totalOpened: 0,
        skinwalkersReleased: 0,
        decepticonsReleased: 0,
        zombieCatsReleased: 0,
        angelsSaved: 0,
    })

    // TODO: Fetch real stats from blockchain
    useEffect(() => {
        // Simulate fetching stats
        setStats({
            totalMinted: 1247,
            totalOpened: 892,
            skinwalkersReleased: 421,
            decepticonsReleased: 187,
            zombieCatsReleased: 234,
            angelsSaved: 50,
        })
    }, [])

    const StatCard = ({ icon: Icon, label, value, color }: any) => (
        <div className={`glass-card p-4 border-${color}-500/20 hover:border-${color}-500/40 transition-all`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
                    <p className={`text-3xl font-bold text-${color}-400 font-mono`}>{value.toLocaleString()}</p>
                </div>
                <Icon className={`w-8 h-8 text-${color}-500 opacity-50`} />
            </div>
        </div>
    )

    return (
        <section>
            <Card className="glass-card border-white/10">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-green-500" />
                        Global Highway Statistics
                        <span className="text-xs text-gray-500 font-normal ml-auto">Live on Sui Testnet</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <StatCard
                            icon={TrendingUp}
                            label="Total Minted"
                            value={stats.totalMinted}
                            color="blue"
                        />
                        <StatCard
                            icon={Activity}
                            label="Total Opened"
                            value={stats.totalOpened}
                            color="purple"
                        />
                        <StatCard
                            icon={Heart}
                            label="Angels Saved"
                            value={stats.angelsSaved}
                            color="green"
                        />
                        <StatCard
                            icon={Ghost}
                            label="Skinwalkers Released"
                            value={stats.skinwalkersReleased}
                            color="red"
                        />
                        <StatCard
                            icon={Car}
                            label="Decepticons Released"
                            value={stats.decepticonsReleased}
                            color="orange"
                        />
                        <StatCard
                            icon={Cat}
                            label="Zombie Cats"
                            value={stats.zombieCatsReleased}
                            color="yellow"
                        />
                    </div>

                    <div className="mt-6 p-4 bg-red-950/20 border border-red-500/30 rounded-lg">
                        <p className="text-sm text-red-400 font-mono text-center">
                            <span className="font-bold">{stats.skinwalkersReleased + stats.decepticonsReleased + stats.zombieCatsReleased}</span> nightmares
                            released by broke degens who chose the free path 💀
                        </p>
                    </div>
                </CardContent>
            </Card>
        </section>
    )
}
