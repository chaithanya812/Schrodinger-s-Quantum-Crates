import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { WalletProvider } from '@/components/WalletProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Highway Quantum Nightmares | Sui NFT Experiment',
    description: 'Three mystery boxes. Two ways to open. Six nightmare outcomes. The poor get worse odds. Welcome to the cursed highway.',
    keywords: ['NFT', 'Sui', 'Blockchain', 'Horror', 'Quantum', 'Web3'],
    openGraph: {
        title: 'Highway Quantum Nightmares',
        description: 'The most cursed probability NFT experiment on Sui',
        images: ['/og-image.png'],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Highway Quantum Nightmares',
        description: 'Three mystery boxes. Six nightmare outcomes. The universe hates the poor.',
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" className="dark">
            <body className={inter.className}>
                <WalletProvider>
                    {children}
                </WalletProvider>
            </body>
        </html>
    )
}
