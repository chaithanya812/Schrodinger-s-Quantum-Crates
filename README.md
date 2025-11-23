# 🚗💀 Highway Quantum Nightmares

**The most cursed probability NFT experiment on Sui**

A blockchain probability experiment. Mint a crate, open it, and collapse the wave function. Will your cat be alive, dead, or... both?

Built with **Sui blockchain** and **Move smart contracts**, this project implements a quantum probability system where users can mint mystery crates that contain NFTs with varying rarities. The smart contract uses verifiable randomness to determine outcomes with specific probabilities: 97% for a common "Dead Cat", 2% for a rare "Alive Cat", and 1% for a legendary "Superposition Cat" that exists in both states simultaneously.

The frontend is built with Next.js, TypeScript, and Tailwind CSS, featuring a dark horror-themed UI with glitch effects and animations. Users connect their Sui wallet to mint crates for free and then open them to reveal their quantum fate.

## 🎭 The Concept

This project features a **Schrödinger's Cat** quantum probability experiment where users can mint mystery crates and open them to reveal NFTs with different rarities based on blockchain-verifiable randomness.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Sui CLI ([installation guide](https://docs.sui.io/build/install))
- A Sui wallet with testnet SUI

### Installation

```bash
# Clone and install
cd TICKET\ SUI
npm install

# Build the Move contract
cd contract
sui move build

# Deploy to testnet (save the package ID!)
sui client publish --gas-budget 100000000

# Update frontend with your package ID
# Edit client/.env:
# NEXT_PUBLIC_PACKAGE_ID=0xYOUR_PACKAGE_ID
# NEXT_PUBLIC_NETWORK=testnet

# Run the frontend
cd ../client
npm install
npm run dev
```

Visit `http://localhost:3000` and prepare for nightmares.

## 📁 Project Structure

```
TICKET SUI/
├── contract/               # Sui Move smart contract
│   ├── sources/
│   │   └── highway_nightmares.move
│   └── Move.toml
├── client/                 # Next.js frontend
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── public/
│   │   └── nfts/          # PUT YOUR 7 NFT IMAGES HERE
│   └── workers/
│       └── miner.worker.js
├── ART_REQUIREMENTS.md     # Exact specs for your artist
└── README.md
```

## ⚠️ Disclaimers

This is an art project exploring probability, economics, and human greed. The biased odds are intentional commentary on wealth inequality. Also, no real skinwalkers were harmed in the making of this dApp (probably).

## 🌐 Deploying to GitHub Pages

### Build Commands
```bash
# Build the frontend for production
cd client
npm run build
```

The built files will be in the `out` directory, ready for deployment to GitHub Pages or any static hosting service.

## 🔗 Technology Stack

- **Sui Blockchain**: Next-generation smart contract platform
- **Move Language**: Secure, resource-oriented programming language for smart contracts
- **Next.js**: React-based framework for production web applications
- **TypeScript**: Strongly typed programming language
- **Tailwind CSS**: Utility-first CSS framework

## 📝 License

MIT - Do whatever you want, just credit the nightmares

---

**Built with 💀 for the Sui blockchain**

*"She either saves your life or wears your face tomorrow"*