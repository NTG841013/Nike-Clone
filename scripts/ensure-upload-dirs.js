const fs = require('fs');
const path = require('path');

const dirs = [
    'public/uploads/profiles',
    'public/uploads/products',
];

dirs.forEach(dir => {
    const fullPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
        console.log(`✅ Created directory: ${dir}`);
    } else {
        console.log(`✓ Directory exists: ${dir}`);
    }
});

console.log('\n✅ All upload directories ready!');