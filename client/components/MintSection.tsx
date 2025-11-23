"use client"

import { useState } from 'react'
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Box, Loader2 } from 'lucide-react'

const PACKAGE_ID = process.env.NEXT_PUBLIC_PACKAGE_ID

export function MintSection() {
    const account = useCurrentAccount()
    const { mutate: signAndExecute } = useSignAndExecuteTransaction()
    const [isMinting, setIsMinting] = useState(false)
    const queryClient = useQueryClient()

    const handleMint = async () => {
        if (!account) return
        setIsMinting(true)

        try {
            const txb = new Transaction()
            txb.moveCall({
                target: `${PACKAGE_ID}::quantum_cats::mint_crate`,
            })

            signAndExecute(
                { transaction: txb },
                {
                    onSuccess: (result) => {
                        // Invalidate the inventory query to trigger auto-refresh
                        queryClient.invalidateQueries({ queryKey: ['getOwnedObjects'] })

                        alert("✅ Crate Minted! Check your inventory below.")
                        setIsMinting(false)
                    },
                    onError: (error) => {
                        console.error(error)
                        alert("Mint failed. Make sure you have testnet SUI.")
                        setIsMinting(false)
                    }
                }
            )
        } catch (e) {
            setIsMinting(false)
        }
    }

    return (
        <Card className="bg-blue-950/20 border-blue-500/30">
            <CardHeader>
                <CardTitle className="text-blue-400 flex items-center gap-2">
                    <Box className="w-5 h-5" />
                    Step 1: Acquire Crate
                </CardTitle>
                <CardDescription>
                    Mint a sealed quantum crate. The cat inside is in a state of superposition.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button
                    onClick={handleMint}
                    disabled={!account || isMinting}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-6"
                >
                    {isMinting ? (
                        <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Minting...</>
                    ) : (
                        "Mint Quantum Crate (Free)"
                    )}
                </Button>
                {!account && (
                    <p className="text-xs text-center mt-3 text-gray-500">
                        Connect wallet to proceed
                    </p>
                )}
            </CardContent>
        </Card>
    )
}
