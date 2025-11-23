"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'

interface MysteryCrateProps {
    title: string
    description: string
    goodOutcome: string
    badOutcome: string
    freeOdds: string
}

export function MysteryCrate({ title, description, goodOutcome, badOutcome, freeOdds }: MysteryCrateProps) {
    const isRarest = freeOdds === "1%"

    return (
        <Card className={`glass-card border-white/20 hover:border-white/40 transition-all ${isRarest ? 'horror-pulse' : ''}`}>
            <CardHeader>
                <CardTitle className="text-xl">{title}</CardTitle>
                <CardDescription className="text-gray-400">
                    {description}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="aspect-square bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg flex items-center justify-center border border-white/10">
                    <p className="text-6xl opacity-30">📦</p>
                </div>

                <div className="space-y-3">
                    <div className="flex items-start gap-2 bg-green-950/20 border border-green-500/30 p-3 rounded-md">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-xs text-green-400 font-bold">GOOD OUTCOME (50% paid)</p>
                            <p className="text-sm text-gray-300">{goodOutcome}</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-2 bg-red-950/20 border border-red-500/30 p-3 rounded-md">
                        <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-xs text-red-400 font-bold">BAD OUTCOME</p>
                            <p className="text-sm text-gray-300">{badOutcome}</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-2 bg-yellow-950/20 border border-yellow-500/30 p-3 rounded-md">
                        <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-xs text-yellow-400 font-bold">FREE MINING ODDS</p>
                            <p className="text-sm font-mono">
                                <span className="text-green-400">{freeOdds}</span> good /
                                <span className="text-red-400"> {100 - parseInt(freeOdds)}%</span> cursed
                            </p>
                        </div>
                    </div>
                </div>

                {isRarest && (
                    <div className="bg-purple-950/30 border border-purple-500/50 p-3 rounded-md text-center">
                        <p className="text-xs text-purple-400 font-bold uppercase tracking-wide">
                            ⚠️ RAREST MERCY ⚠️
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                            Almost impossible to save for free
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
