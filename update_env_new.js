const { execSync } = require('child_process');
const fs = require('fs');

try {
    console.log('Finding NEWEST Package ID...');
    const output = execSync('sui client objects --json', { encoding: 'utf8' });
    const objects = JSON.parse(output);

    // Get all upgrade caps
    const upgradeCaps = objects.filter(obj => obj.data && obj.data.type.includes('::package::UpgradeCap'));

    if (upgradeCaps.length > 0) {
        // Pick the last one (assuming it's the most recent, or at least one of them)
        // In a real scenario we might check the version or creation time, but this is a hackathon/demo
        const latestCap = upgradeCaps[upgradeCaps.length - 1];

        const detailsJson = execSync(`sui client object ${latestCap.data.objectId} --json`, { encoding: 'utf8' });
        const details = JSON.parse(detailsJson);
        const content = details.content || (details.data && details.data.content);

        if (content && content.fields) {
            const packageId = content.fields.package;
            console.log('FOUND NEW PACKAGE ID:', packageId);

            const envPath = 'client/.env.local';
            let envContent = fs.readFileSync(envPath, 'utf8');
            envContent = envContent.replace(/NEXT_PUBLIC_PACKAGE_ID=.*/, `NEXT_PUBLIC_PACKAGE_ID=${packageId}`);
            fs.writeFileSync(envPath, envContent);
            console.log('SUCCESS: Updated .env.local');
        }
    } else {
        console.log('No UpgradeCaps found');
    }
} catch (e) { console.error(e); }
