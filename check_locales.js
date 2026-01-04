const fs = require('fs');
const path = require('path');

const localesDir = '/Users/aakash/Desktop/ExploreExpo/src/i18n/locales';
const enPath = path.join(localesDir, 'en.json');
const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));

function getKeys(obj, prefix = '') {
    let keys = [];
    for (const key in obj) {
        if (typeof obj[key] === 'object' && obj[key] !== null) {
            keys = keys.concat(getKeys(obj[key], prefix + key + '.'));
        } else {
            keys.push(prefix + key);
        }
    }
    return keys;
}

const enKeys = new Set(getKeys(enData));
const files = fs.readdirSync(localesDir).filter(f => f.endsWith('.json') && f !== 'en.json');

files.forEach(file => {
    const filePath = path.join(localesDir, file);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const fileKeys = new Set(getKeys(data));

    const missing = [...enKeys].filter(k => !fileKeys.has(k));

    if (missing.length > 0) {
        console.log(`\nMissing keys in ${file}:`);
        console.log(missing.join('\n'));
    } else {
        console.log(`\n${file} is complete.`);
    }
});
