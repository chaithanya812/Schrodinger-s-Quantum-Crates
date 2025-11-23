# 🚗💀 Highway Quantum Nightmares

**The most cursed probability NFT experiment on Sui**

A blockchain probability experiment. Mint a crate, open it, and collapse the wave function. Will your cat be alive, dead, or... both?

Built with **Sui blockchain** and **Move smart contracts**, this project implements a quantum probability system where users can mint mystery crates that contain NFTs with varying rarities. The smart contract uses verifiable randomness to determine outcomes with specific probabilities: 97% for a common "Dead Cat", 2% for a rare "Alive Cat", and 1% for a legendary "Superposition Cat" that exists in both states simultaneously.

The frontend is built with Next.js, TypeScript, and Tailwind CSS, featuring a dark horror-themed UI with glitch effects and animations. Users connect their Sui wallet to mint crates for free and then open them to reveal their quantum fate.

## 🎭 The Concept

This project features a **Schrödinger's Cat** quantum probability experiment where users can mint mystery crates and open them to reveal NFTs with different rarities based on blockchain-verifiable randomness.

## 💰 The Cruel Economics

### Option A: Pay 0.5 SUI (Fair 50/50)
- **Instant open**
- **Perfectly fair** quantum randomness
- **50% chance** of the good outcome


**The poorer you are, the more the universe punishes you.** Perfect capitalism.

## 🎨 The Six Outcomes

| Box Type | Good (Angel) | Bad (Nightmare) |
|----------|-------------|-----------------|
| Hitchhiker | Angelic Savior Waifu | Skinwalker that wears your face |
| Camaro | You own the car forever | Decepticon that crushes you |
| Cat | Angel Cat (rarest mercy) | Cursed zombie cat that doxxes your soul |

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

## 🎨 Art Setup

1. Read `ART_REQUIREMENTS.md` for exact specifications
2. Create/commission the 7 NFT images:
   - `mystery_crate.png`
   - `hitchhiker_angel.png`, `hitchhiker_skinwalker.png`
   - `camaro_keys.png`, `camaro_decepticon.png`
   - `cat_angel.png`, `cat_zombie.png`
3. Drop them in `client/public/nfts/`
4. Done!

## 🔧 Features

- ✅ **Dual-Path Economy**: Pay for fairness or mine for poverty
- ✅ **Biased Randomness**: VRF that literally hates free users
- ✅ **Browser Mining**: 3-8 hours of pure SHA-256 suffering
- ✅ **Global Stats**: Watch skinwalkers multiply in real-time
- ✅ **Mercy Pool**: Rich users can donate to improve poor odds
- ✅ **Jump Scares**: Fake Windows XP error sounds on bad outcomes
- ✅ **Resume Destroyer**: Hiring managers will message you at 2 AM

## 🎯 Why This Will Go Viral

1. **Philosophically Cursed**: Schrödinger meets American highway horror
2. **Economically Evil**: The poor literally get worse odds
3. **Culturally Resonant**: Everyone knows these 3 AM highway scenarios
4. **Meme-Ready**: "I mined for 8 hours and got a zombie cat"
5. **Technically Impressive**: VRF + PoW + NFTs on Sui = resume gold

## 🔐 Security Notes

- VRF seed uses Sui's epoch + transaction digest (non-gameable)
- Mining difficulty adjusts to keep 3-8 hour average
- No admin keys, fully decentralized after deployment
- Mercy pool has withdrawal limits to prevent rugs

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
