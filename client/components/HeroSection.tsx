"use client"

import { Card } from '@/components/ui/card'
import { AlertTriangle } from 'lucide-react'

export function HeroSection() {
    return (
        <section className="text-center space-y-6 py-12">
            <div className="space-y-4">
                <h2 className="text-6xl font-black tracking-tight">
                    <span className="glitch-text" data-text="IT'S 3 AM">
                        IT'S 3 AM
                    </span>
                </h2>
                <p className="text-2xl text-gray-300">
                    You're driving down a dark highway. You see something ahead.
                </p>
            </div>

            <Card className="glass-card max-w-3xl mx-auto p-8 border-red-500/30">
                <div className="flex items-start gap-4">
                    <AlertTriangle className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-1 animate-pulse" />
                    <div className="text-left space-y-3">
                        <h3 className="text-xl font-bold text-yellow-500">THE CURSED ECONOMICS</h3>

                        {/* TESTNET NOTICE */}
                        <div className="bg-blue-950/30 border border-blue-500/30 p-3 rounded-md">
                            <p className="text-xs text-blue-400 font-bold">💎 TESTNET DEMO - All SUI is FREE!</p>
                            <p className="text-xs text-gray-400 mt-1">
                                Get free testnet SUI from Discord in 2 minutes. No real money needed.
                            </p>
                        </div>

                        <div className="space-y-2 text-sm text-gray-300">
                            <p>
                                <strong className="text-white">Option A:</strong> Pay <span className="text-green-400 font-mono">0.5 Testnet SUI</span> (FREE from faucet) →
                                <span className="text-green-400 font-bold"> Fair 50/50 odds</span> (instant)
                            </p>
                            <p>
                                <strong className="text-white">Option B:</strong> Mine for <span className="text-red-400 font-mono">3-8 hours</span> →
                                <span className="text-red-400 font-bold"> FREE but the universe hates you</span>
                            </p>
                        </div>

                        <div className="bg-red-950/30 border border-red-500/30 p-4 rounded-md mt-4">
                            <p className="text-red-400 font-bold mb-2">⚠️ Biased Free Mining Odds:</p>
                            <ul className="text-xs space-y-1 text-gray-400 font-mono">
                                <li>• Hitchhiker: <span className="text-red-400">10%</span> Angel / <span className="text-red-400">90%</span> Skinwalker</li>
                                <li>• Camaro: <span className="text-red-400">2%</span> Real Car / <span className="text-red-400">98%</span> Decepticon</li>
                                <li>• Cat: <span className="text-red-400">1%</span> Angel / <span className="text-red-400">99%</span> Zombie</li>
                            </ul>
                        </div>

                        <p className="text-xs text-gray-500 italic mt-4">
                            The poorer you are, the more the blockchain punishes you. This is intentional commentary on capitalism.
                        </p>
                    </div>
                </div>
            </Card>

            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                Each mint is a <span className="text-white font-bold">mystery crate</span>. You don't know if it's
                the Hitchhiker, Camaro, or Cat until you open it. Choose your path wisely.
            </p>
        </section>
    )
}
