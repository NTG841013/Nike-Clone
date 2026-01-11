const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Setup...\n');

// Check directories
const dirs = [
    'public/uploads/profiles',
    'public/uploads/products',
    'drizzle',
];

console.log('📁 Checking directories:');
dirs.forEach(dir => {
    const exists = fs.existsSync(path.join(process.cwd(), dir));
    console.log(`  ${exists ? '✅' : '❌'} ${dir}`);
});

// Check files
const files = [
    'src/lib/db/schema/shipments.ts',
    'src/lib/db/schema/refunds.ts',
    'src/lib/actions/shipments.ts',
    'src/lib/actions/refunds.ts',
    'src/lib/actions/invoice.ts',
    'src/lib/actions/review.ts',
    'src/components/ShipmentTracking.tsx',
    'src/components/RefundRequest.tsx',
    'src/components/ReviewForm.tsx',
    'src/components/InvoiceModal.tsx',
    'src/app/api/upload/route.ts',
];

console.log('\n📄 Checking files:');
files.forEach(file => {
    const exists = fs.existsSync(path.join(process.cwd(), file));
    console.log(`  ${exists ? '✅' : '❌'} ${file}`);
});

console.log('\n✨ Verification complete!');