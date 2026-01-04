const fs = require('fs');
const path = require('path');

const localesDir = '/Users/aakash/Desktop/ExploreExpo/src/i18n/locales';
const enPath = path.join(localesDir, 'en.json');
const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));

function deepMerge(target, source) {
    for (const key in source) {
        if (target[key] === undefined) {
            target[key] = source[key];
        } else if (typeof source[key] === 'object' && source[key] !== null) {
            if (typeof target[key] !== 'object' || target[key] === null) {
                target[key] = source[key];
            } else {
                deepMerge(target[key], source[key]);
            }
        }
    }
    return target;
}

const files = fs.readdirSync(localesDir).filter(f => f.endsWith('.json') && f !== 'en.json');

files.forEach(file => {
    const filePath = path.join(localesDir, file);
    let data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    // Deep merge enData into data (filling missing keys with en values)
    // We clone enData to avoid mutation references if we were reusing objects, but simple merge is fine here
    // Actually simpler: iterate enData and fill if missing.

    deepMerge(data, enData);

    fs.writeFileSync(filePath, JSON.stringify(data, null, 4));
    console.log(`Synchronized ${file}`);
});
