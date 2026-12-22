// Stage a separate input directory for Apple's Safari Web Extension converter.
const fs = require('node:fs');
const path = require('node:path');
const base = path.resolve(__dirname, '..');
const manifest = require('../manifest.json');
const destination = process.argv[2];
if (!destination) throw new Error('请提供新的输出目录路径');
fs.mkdirSync(destination);
manifest.background = {
  scripts: ['shared.js', 'sample-db.js', 'background.js'],
  persistent: false
};
manifest.permissions = manifest.permissions.filter(permission => permission !== 'unlimitedStorage');
const files = [
  ...manifest.background.scripts, 'icons', 'options.html', 'options.css', 'options.js',
  'popup.html', 'popup.css', 'popup.js', 'content.css', 'content.js'
];
for (const file of files) {
  fs.cpSync(path.join(base, file), path.join(destination, file), { recursive: true });
}
fs.writeFileSync(path.join(destination, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
