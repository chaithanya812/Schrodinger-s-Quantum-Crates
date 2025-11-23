"use client"

import { Header } from '@/components/Header'
import { MintSection } from '@/components/MintSection'
import { UserInventory } from '@/components/UserInventory'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Info } from 'lucide-react'

export default function Home() {
    return (
        <main className="min-h-screen bg-[#0f172a] quantum-grid relative overflow-hidden">
            <Header />

            <div className="container mx-auto px-4 py-12 space-y-16 relative z-10">

                {/* HERO SECTION */}
                <section className="text-center space-y-6 max-w-4xl mx-auto">
                    <Badge variant="outline" className="border-blue-500 text-blue-400 px-4 py-1">
                        SUI TESTNET DEMO
                    </Badge>
                    <h1 className="text-6xl md:text-7xl font-black tracking-tighter text-white glow-text">
                        SCHRÖDINGER'S <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
                            QUANTUM CRATES
                        </span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                        A blockchain probability experiment. Mint a crate, open it, and collapse the wave function.
                        Will your cat be alive, dead, or... both?
                    </p>
                </section>

                {/* SHOWCASE SECTION */}
                <section className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                    {/* 97% Outcome */}
                    <Card className="bg-black/40 border-gray-800 card-hover group">
                        <CardContent className="p-6 space-y-4 text-center">
                            <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-900 border border-gray-800 group-hover:border-gray-600 transition-colors">
                                <img src="/nfts/dead_cat.png" alt="Dead Cat" className="object-cover w-full h-full opacity-50 grayscale group-hover:grayscale-0 transition-all" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-4xl font-bold text-gray-700 group-hover:hidden">?</span>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-300">The Dead Cat</h3>
                                <p className="text-sm text-gray-500">Outcome A</p>
                            </div>
                            <Badge variant="secondary" className="bg-gray-800 text-gray-400">
                                97% Probability
                            </Badge>
                        </CardContent>
                    </Card>

                    {/* 2% Outcome */}
                    <Card className="bg-black/40 border-blue-900/50 card-hover group">
                        <CardContent className="p-6 space-y-4 text-center">
                            <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-900 border border-blue-900/50 group-hover:border-blue-500 transition-colors">
                                <img src="/nfts/alive_cat.png" alt="Alive Cat" className="object-cover w-full h-full opacity-50 group-hover:opacity-100 transition-all" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-blue-400">The Alive Cat</h3>
                                <p className="text-sm text-gray-500">Outcome B</p>
                            </div>
                            <Badge variant="secondary" className="bg-blue-950 text-blue-400 border-blue-900">
                                2% Probability
                            </Badge>
                        </CardContent>
                    </Card>

                    {/* 1% Outcome */}
                    <Card className="bg-black/40 border-purple-900/50 card-hover group">
                        <CardContent className="p-6 space-y-4 text-center">
                            <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-900 border border-purple-900/50 group-hover:border-purple-500 transition-colors">
                                <img src="/nfts/superposition.png" alt="Superposition" className="object-cover w-full h-full opacity-50 group-hover:opacity-100 transition-all" />
                                <div className="absolute top-2 right-2">
                                    <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-purple-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-purple-400">Superposition</h3>
                                <p className="text-sm text-gray-500">Outcome C (Legendary)</p>
                            </div>
                            <Badge variant="secondary" className="bg-purple-950 text-purple-400 border-purple-900">
                                1% Probability
                            </Badge>
                        </CardContent>
                    </Card>
                </section>

                {/* ACTION SECTION */}
                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    <MintSection />
                    <UserInventory />
                </div>

                {/* FOOTER INFO */}
                <div className="text-center text-sm text-gray-500 max-w-2xl mx-auto bg-black/20 p-4 rounded-lg border border-white/5">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <Info className="w-4 h-4" />
                        <span className="font-bold">How it works</span>
                    </div>
                    <p>
                        1. Connect Sui Wallet (Testnet) • 2. Mint a Quantum Crate (Free) • 3. Open it to reveal your cat.
                        <br />
                        The outcome is determined by on-chain probability at the moment of observation.
                    </p>
                </div>

            </div>
        </main>
    )
}
