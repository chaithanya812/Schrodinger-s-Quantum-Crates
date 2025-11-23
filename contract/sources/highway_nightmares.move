/// Schrödinger's Quantum Cat - Resume Project
/// A simple probability experiment on Sui

module highway_nightmares::quantum_cats {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::event;
    use std::string::{Self, String};
    use sui::package;
    use sui::display;

    /// Outcomes
    const OUTCOME_DEAD: u8 = 0;          // 97%
    const OUTCOME_ALIVE: u8 = 1;         // 2%
    const OUTCOME_SUPERPOSITION: u8 = 2; // 1% (Rare!)

    /// One-Time-Witness for the package (Required for Display)
    public struct QUANTUM_CATS has drop {}

    /// The unopened Quantum Crate
    public struct QuantumCrate has key, store {
        id: UID,
    }

    /// The revealed Cat NFT
    public struct CatNFT has key, store {
        id: UID,
        name: String,
        description: String,
        status: String,
        rarity: String,
        image_url: String,
    }

    /// Events
    public struct CrateMinted has copy, drop {
        crate_id: address,
        owner: address,
    }

    public struct CrateOpened has copy, drop {
        nft_id: address,
        status: String,
        owner: address,
    }

    /// Init function to set up Display
    fun init(otw: QUANTUM_CATS, ctx: &mut TxContext) {
        let publisher = package::claim(otw, ctx);
        let keys = vector[
            string::utf8(b"name"),
            string::utf8(b"description"),
            string::utf8(b"image_url"),
            string::utf8(b"project_url"),
        ];
        let values = vector[
            string::utf8(b"{name}"),
            string::utf8(b"{description}"),
            string::utf8(b"{image_url}"),
            string::utf8(b"https://highway-quantum-nightmares.vercel.app"),
        ];

        let mut display = display::new_with_fields<CatNFT>(
            &publisher, keys, values, ctx
        );

        display::update_version(&mut display);

        transfer::public_transfer(publisher, tx_context::sender(ctx));
        transfer::public_transfer(display, tx_context::sender(ctx));
    }

    /// 1. Mint a Quantum Crate (Free)
    public entry fun mint_crate(ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        let crate = QuantumCrate {
            id: object::new(ctx)
        };

        event::emit(CrateMinted {
            crate_id: object::uid_to_address(&crate.id),
            owner: sender,
        });

        transfer::public_transfer(crate, sender);
    }

    /// 2. Open Crate (Burn crate -> Mint Cat based on probability)
    public entry fun open_crate(crate: QuantumCrate, ctx: &mut TxContext) {
        let QuantumCrate { id } = crate;
        object::delete(id); // Burn the crate

        let sender = tx_context::sender(ctx);
        
        let seed = tx_context::epoch(ctx); 
        let rand = seed % 100; // 0-99

        // USING RELIABLE PUBLIC IMAGES
        let (status, rarity, image, name, desc) = if (rand < 97) {
            (
                string::utf8(b"DEAD CAT"), 
                string::utf8(b"Common (97%)"),
                string::utf8(b"/nfts/dead_cat.png"),
                string::utf8(b"Dead Cat"),
                string::utf8(b"The experiment failed. The cat is dead.")
            )
        } else if (rand < 99) {
            (
                string::utf8(b"ALIVE CAT"), 
                string::utf8(b"Rare (2%)"),
                string::utf8(b"/nfts/alive_cat.png"),
                string::utf8(b"Alive Cat"),
                string::utf8(b"Success! The cat survived the quantum state.")
            )
        } else {
            (
                string::utf8(b"ALIVE & DEAD"), 
                string::utf8(b"Legendary (1%)"),
                string::utf8(b"/nfts/superposition.png"),
                string::utf8(b"Superposition Cat"),
                string::utf8(b"A quantum anomaly. It exists in both states simultaneously.")
            )
        };

        let nft = CatNFT {
            id: object::new(ctx),
            name,
            description: desc,
            status,
            rarity,
            image_url: image
        };

        event::emit(CrateOpened {
            nft_id: object::uid_to_address(&nft.id),
            status: nft.status,
            owner: sender,
        });

        transfer::public_transfer(nft, sender);
    }
}
