const fs = require('fs');

try {
  fs.rmSync('app/api/store/purchase-ad-free', { recursive: true, force: true });
  fs.rmSync('app/(pages)/game/components/ads', { recursive: true, force: true });
  console.log('Directories removed successfully.');
} catch (error) {
  console.error('Error removing directories:', error);
}
