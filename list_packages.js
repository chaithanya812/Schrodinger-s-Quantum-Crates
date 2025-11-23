const { execSync } = require('child_process');
const fs = require('fs');

try {
    console.log('Finding ALL Package IDs...');
    const output = execSync('sui client objects --json', { encoding: 'utf8' });
    const objects = JSON.parse(output);

    const upgradeCaps = objects.filter(obj => obj.data && obj.data.type.includes('::package::UpgradeCap'));

    console.log(`Found ${upgradeCaps.length} UpgradeCaps.`);

    upgradeCaps.forEach((cap, index) => {
        try {
            const detailsJson = execSync(`sui client object ${cap.data.objectId} --json`, { encoding: 'utf8' });
            const details = JSON.parse(detailsJson);
            const content = details.content || (details.data && details.data.content);

            if (content && content.fields) {
                console.log(`[${index}] Package ID: ${content.fields.package}`);
            }
        } catch (e) {
            console.log(`[${index}] Error fetching details for ${cap.data.objectId}`);
        }
    });

} catch (e) { console.error(e); }
