"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Heart, Coins } from 'lucide-react'

export function MercyPool() {
    const [donationAmount, setDonationAmount] = useState('')
    const [isDonating, setIsDonating] = useState(false)

    const handleDonate = async () => {
        alert("Contract deployment required for mercy pool!")
    }

    return (
        <section>
            <Card className="glass-card border-green-500/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Heart className="w-5 h-5 text-green-500" />
                        Mercy Pool
                    </CardTitle>
                    <CardDescription>
                        Donate testnet SUI to temporarily improve free mining odds for everyone
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="bg-green-950/20 border border-green-500/30 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <p className="text-sm text-gray-400">Current Pool Balance (Demo)</p>
                                <p className="text-3xl font-bold text-green-400 font-mono">0.0 SUI</p>
                            </div>
                            <Coins className="w-10 h-10 text-green-500 opacity-50" />
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                                <p className="text-gray-500">Pool Effect Active</p>
                                <p className="text-gray-600 font-bold">Deploy contract first</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Total Donated</p>
                                <p className="text-gray-600 font-bold">N/A</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <p className="text-sm text-gray-300">
                            <strong>How it works:</strong> When the mercy pool has sufficient balance, free mining odds
                            improve slightly for all users. The effect decays as the pool is drained through usage.
                        </p>
                    </div>

                    <p className="text-xs text-gray-500 italic text-center">
                        Rich degens helping poor degens avoid nightmares. Humanity restored. 🙏
                    </p>
                </CardContent>
            </Card>
        </section>
    )
}
