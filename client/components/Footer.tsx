"use client"

import { Github, Twitter, FileText } from 'lucide-react'

export function Footer() {
    return (
        <footer className="border-t border-white/10 mt-16 py-8 bg-black/20">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <h3 className="text-lg font-bold mb-3">Highway Quantum Nightmares</h3>
                        <p className="text-sm text-gray-400">
                            An art project exploring probability, economics, and human greed on the Sui blockchain.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-lg font-bold mb-3">Quick Links</h3>
                        <ul className="space-y-2 text-sm text-gray-400">
                            <li>
                                <a href="https://docs.sui.io" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                                    Sui Documentation
                                </a>
                            </li>
                            <li>
                                <a href="#" className="hover:text-white transition-colors">
                                    Smart Contract (Sui Explorer)
                                </a>
                            </li>
                            <li>
                                <a href="#" className="hover:text-white transition-colors">
                                    NFT Collection
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-lg font-bold mb-3">Connect</h3>
                        <div className="flex gap-4">
                            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                                <Github className="w-5 h-5" />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                                <Twitter className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                <FileText className="w-5 h-5" />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 text-center">
                    <p className="text-sm text-gray-500">
                        Built with 💀 on Sui | MIT License
                    </p>
                    <p className="text-xs text-gray-600 mt-2">
                        "She either saves your life or wears your face tomorrow"
                    </p>
                </div>

                <div className="mt-4 p-4 bg-yellow-950/20 border border-yellow-500/30 rounded-lg text-center">
                    <p className="text-xs text-yellow-400">
                        ⚠️ <strong>Disclaimer:</strong> This is an experimental art project. The biased odds are intentional commentary on wealth inequality.
                        No real skinwalkers were harmed in the making of this dApp (probably).
                    </p>
                </div>
            </div>
        </footer>
    )
}
