"use client"

import { useState } from 'react'
import { useCurrentAccount, useSuiClientQuery, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { PackageOpen, Loader2, Sparkles } from 'lucide-react'

const PACKAGE_ID = process.env.NEXT_PUBLIC_PACKAGE_ID

export function UserInventory() {
    const account = useCurrentAccount()
    const { mutate: signAndExecute } = useSignAndExecuteTransaction()
    const queryClient = useQueryClient()

    const [openingId, setOpeningId] = useState<string | null>(null)
    const [revealedCat, setRevealedCat] = useState<{ status: string, image: string } | null>(null)

    // Fetch Crates
    const { data: crates } = useSuiClientQuery(
        'getOwnedObjects',
        {
            owner: account?.address || '',
            filter: { StructType: `${PACKAGE_ID}::quantum_cats::QuantumCrate` },
            options: { showDisplay: true }
        },
        { enabled: !!account }
    )

    const handleOpen = async (crateId: string) => {
        setOpeningId(crateId)
        try {
            const txb = new Transaction()
            txb.moveCall({
                target: `${PACKAGE_ID}::quantum_cats::open_crate`,
                arguments: [txb.object(crateId)]
            })

            signAndExecute(
                {
                    transaction: txb,
                    options: { showEvents: true }
                },
                {
                    onSuccess: (result) => {
                        // Find the CrateOpened event
                        const event = result.events?.find(e => e.type.includes('::CrateOpened'))

                        if (event && event.parsedJson) {
                            const status = (event.parsedJson as any).status

                            // Determine image based on status
                            let image = '/nfts/dead_cat.png'
                            if (status === 'ALIVE CAT') image = '/nfts/alive_cat.png'
                            if (status === 'ALIVE & DEAD') image = '/nfts/superposition.png'

                            setRevealedCat({ status, image })
                        } else {
                            // Fallback if event parsing fails (shouldn't happen)
                            alert("Crate opened! Check your wallet for the NFT.")
                        }

                        // Refresh inventory
                        queryClient.invalidateQueries({ queryKey: ['getOwnedObjects'] })
                        setOpeningId(null)
                    },
                    onError: (e) => {
                        console.error(e)
                        setOpeningId(null)
                    }
                }
            )
        } catch (e) {
            setOpeningId(null)
        }
    }

    return (
        <>
            <Card className="bg-purple-950/20 border-purple-500/30">
                <CardHeader>
                    <CardTitle className="text-purple-400 flex items-center gap-2">
                        <PackageOpen className="w-5 h-5" />
                        Step 2: Observe (Open)
                    </CardTitle>
                    <CardDescription>
                        Open your crates to reveal the outcome.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!account ? (
                        <div className="text-center py-8 text-gray-500">Connect wallet to view inventory</div>
                    ) : crates?.data?.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">No crates found. Mint one first!</div>
                    ) : (
                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                            {crates?.data?.map((crate) => (
                                <div key={crate.data?.objectId} className="flex items-center justify-between bg-black/40 p-3 rounded border border-white/10">
                                    <div>
                                        <p className="text-sm font-bold text-gray-300">Quantum Crate</p>
                                        <p className="text-xs text-gray-500 font-mono">{crate.data?.objectId.slice(0, 8)}...</p>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white"
                                        onClick={() => handleOpen(crate.data?.objectId!)}
                                        disabled={openingId === crate.data?.objectId}
                                    >
                                        {openingId === crate.data?.objectId ? <Loader2 className="w-4 h-4 animate-spin" /> : "OPEN"}
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* REVEAL MODAL */}
            <Dialog open={!!revealedCat} onOpenChange={(open) => !open && setRevealedCat(null)}>
                <DialogContent className="bg-black/90 border-purple-500/50 text-white sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-center text-2xl font-bold text-purple-400 flex items-center justify-center gap-2">
                            <Sparkles className="w-6 h-6" />
                            WAVE FUNCTION COLLAPSED
                            <Sparkles className="w-6 h-6" />
                        </DialogTitle>
                        <DialogDescription className="text-center text-gray-400">
                            You observed the cat. Here is the outcome:
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col items-center justify-center py-6 space-y-4">
                        <div className="relative w-64 h-64 rounded-lg overflow-hidden border-2 border-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.5)]">
                            {revealedCat && (
                                <img
                                    src={revealedCat.image}
                                    alt={revealedCat.status}
                                    className="w-full h-full object-cover"
                                />
                            )}
                        </div>

                        <div className="text-center space-y-1">
                            <h3 className="text-3xl font-black text-white glow-text">
                                {revealedCat?.status}
                            </h3>
                            <p className="text-sm text-purple-300">
                                {revealedCat?.status === 'DEAD CAT' ? 'Probability: 97%' :
                                    revealedCat?.status === 'ALIVE CAT' ? 'Probability: 2%' : 'Probability: 1% (LEGENDARY!)'}
                            </p>
                        </div>
                    </div>

                    <DialogFooter className="sm:justify-center">
                        <Button
                            onClick={() => setRevealedCat(null)}
                            className="bg-purple-600 hover:bg-purple-500 w-full sm:w-auto"
                        >
                            Collect NFT & Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
