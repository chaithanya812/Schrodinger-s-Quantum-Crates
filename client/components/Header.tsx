"use client"

import { ConnectButton, useCurrentAccount } from '@mysten/dapp-kit'
import { Skull, AlertCircle } from 'lucide-react'

export function Header() {
    const account = useCurrentAccount()

    return (
        <header className="border-b border-white/10 backdrop-blur-lg bg-black/20 sticky top-0 z-50">
            <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Skull className="w-8 h-8 text-blue-500 animate-pulse" />
                    <div>
                        <h1 className="text-2xl font-bold text-white glow-text">
                            Quantum Cats
                        </h1>
                        <p className="text-xs text-gray-400 font-mono">
                            TESTNET DEMO • PROBABILITY EXPERIMENT
                        </p>
                    </div>
                </div>

                {/* INSTRUCTIONS BANNER */}
                <div className="bg-blue-900/30 border border-blue-500/30 px-4 py-2 rounded-full flex items-center gap-2 text-xs text-blue-200">
                    <AlertCircle className="w-4 h-4 text-blue-400" />
                    <span>
                        <strong>INSTRUCTIONS:</strong> 1. Switch Wallet to <u>Testnet</u> • 2. Mint Crate • 3. Check Inventory below (Auto-refreshes)
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    <ConnectButton />
                </div>
            </div>
        </header>
    )
}
