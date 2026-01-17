// scripts/checkNavigation.js
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const navigationDir = path.join(projectRoot, 'src', 'navigation');
const screensDir = path.join(projectRoot, 'src', 'screens');

function getAllFiles(dir, ext, fileList = []) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            getAllFiles(fullPath, ext, fileList);
        } else if (entry.isFile() && entry.name.endsWith(ext)) {
            fileList.push(fullPath);
        }
    }
    return fileList;
}

// Gather all screen component files (tsx) under src/screens
const screenFiles = getAllFiles(screensDir, '.tsx');
const screenFileSet = new Set(screenFiles.map(f => path.normalize(f)));

function parseNavigationFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const importRegex = /import\s+\{?\s*([A-Za-z0-9_,\s]+)\s*\}?\s+from\s+['"]([^'\"]+)['"]/g;
    const imports = {};
    let match;
    while ((match = importRegex.exec(content)) !== null) {
        const names = match[1].split(',').map(n => n.trim()).filter(Boolean);
        const fromPath = match[2];
        const resolvedPath = path.resolve(path.dirname(filePath), fromPath) + '.tsx';
        for (const name of names) {
            imports[name] = resolvedPath;
        }
    }
    // Find Stack.Screen definitions
    const screenRegex = /<Stack\.Screen\s+name=["']([^"']+)["']\s+component=\{([^}]+)\}/g;
    const screens = [];
    while ((match = screenRegex.exec(content)) !== null) {
        const screenName = match[1];
        const componentName = match[2].trim();
        screens.push({ screenName, componentName, filePath });
    }
    return { imports, screens };
}

function main() {
    const navFiles = getAllFiles(navigationDir, '.tsx');
    const missingComponents = [];
    const undefinedImports = [];
    for (const navFile of navFiles) {
        const { imports, screens } = parseNavigationFile(navFile);
        for (const { screenName, componentName } of screens) {
            const componentPath = imports[componentName];
            if (!componentPath) {
                undefinedImports.push({ navFile, screenName, componentName });
                continue;
            }
            if (!screenFileSet.has(path.normalize(componentPath))) {
                missingComponents.push({ navFile, screenName, componentName, expectedPath: componentPath });
            }
        }
    }
    console.log('=== Navigation Check Report ===');
    if (undefinedImports.length === 0 && missingComponents.length === 0) {
        console.log('All navigation screens have valid component imports and files exist.');
    } else {
        if (undefinedImports.length) {
            console.log('\nScreens with undefined component imports:');
            undefinedImports.forEach(i => {
                console.log(`- ${i.screenName} uses component ${i.componentName} but import not found (in ${i.navFile})`);
            });
        }
        if (missingComponents.length) {
            console.log('\nScreens with missing component files:');
            missingComponents.forEach(m => {
                console.log(`- ${m.screenName} expects component ${m.componentName} at ${m.expectedPath} (defined in ${m.navFile})`);
            });
        }
    }
}

main();
