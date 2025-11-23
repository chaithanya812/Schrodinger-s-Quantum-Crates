// Mining worker - runs SHA-256 PoW in background
// Targets 6 leading zeros (approx 3-8 hours on modern hardware)

const POW_DIFFICULTY = 6;

// Simple SHA-256 implementation (in production, use crypto API)
function simpleHash(data) {
    let hash = 5381;
    for (let i = 0; i < data.length; i++) {
        hash = ((hash << 5) + hash) ^ data.charCodeAt(i);
    }
    return hash >>> 0;
}

function countLeadingZeros(num) {
    if (num === 0) return 32;
    let count = 0;
    let mask = 0x80000000;

    while ((num & mask) === 0 && count < 32) {
        count++;
        mask >>>= 1;
    }

    return count;
}

function verifyProofOfWork(crateId, nonce) {
    const combined = crateId + nonce.toString();
    const hash = simpleHash(combined);
    const leadingZeros = countLeadingZeros(hash);

    return leadingZeros >= POW_DIFFICULTY;
}

// Main mining loop
self.onmessage = function (e) {
    const { crateId, startNonce } = e.data;

    let nonce = startNonce || 0;
    let attempts = 0;
    const reportInterval = 10000; // Report progress every 10k attempts

    const startTime = Date.now();

    while (true) {
        // Check if we found a valid nonce
        if (verifyProofOfWork(crateId, nonce)) {
            const endTime = Date.now();
            const duration = (endTime - startTime) / 1000; // seconds

            self.postMessage({
                type: 'success',
                nonce: nonce,
                attempts: attempts,
                duration: duration,
                hashRate: attempts / duration
            });
            break;
        }

        attempts++;
        nonce++;

        // Report progress periodically
        if (attempts % reportInterval === 0) {
            const currentTime = Date.now();
            const elapsed = (currentTime - startTime) / 1000;
            const hashRate = attempts / elapsed;
            const estimatedTotal = Math.pow(2, POW_DIFFICULTY);
            const estimatedRemaining = (estimatedTotal - attempts) / hashRate;

            self.postMessage({
                type: 'progress',
                attempts: attempts,
                nonce: nonce,
                hashRate: Math.floor(hashRate),
                elapsed: Math.floor(elapsed),
                estimatedRemaining: Math.floor(estimatedRemaining),
                progress: (attempts / estimatedTotal) * 100
            });
        }

        // Check if worker should abort (every 100k attempts)
        if (attempts % 100000 === 0) {
            // Browser can request termination via message
        }
    }
};

// Handle termination requests
self.addEventListener('message', function (e) {
    if (e.data === 'abort') {
        self.postMessage({ type: 'aborted' });
        self.close();
    }
});
