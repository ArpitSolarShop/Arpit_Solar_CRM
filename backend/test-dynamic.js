const { PrismaClient } = require('@prisma/client');

async function test() {
  const prisma = new PrismaClient();
  const sheetId = 'sheet-001';
  
  console.log('--- TEST START ---');
  
  // 1. Check existing columns
  const initialCols = await prisma.sheetColumn.findMany({ where: { sheetId } });
  console.log('Initial columns:', initialCols.map(c => c.key));
  
  // 2. Simulate addRow with a VERY unique key
  const testKey = 'test_dynamic_' + Date.now();
  const data = { name: 'Test Lead', [testKey]: 'test_value' };
  
  // Simulate the actual SheetsService logic (manually because we are in a simple script)
  // We'll mimic ensureColumnsExist
  async function ensureColumnsExist(sId, keys) {
    const existingCols = await prisma.sheetColumn.findMany({ where: { sheetId: sId } });
    const existingKeys = new Set(existingCols.map(c => c.key));
    const newKeys = keys.filter(k => !existingKeys.has(k) && k !== 'id' && k !== 'rowIndex');
    
    if (newKeys.length > 0) {
      const maxPos = await prisma.sheetColumn.aggregate({ where: { sheetId: sId }, _max: { position: true } });
      let startPos = (maxPos._max.position || 0) + 1;
      
      await prisma.sheetColumn.createMany({
        data: newKeys.map((key, i) => ({
          sheetId: sId,
          key,
          name: key.toUpperCase(),
          dataType: 'TEXT',
          position: startPos + i,
          width: 150
        }))
      });
      return true;
    }
    return false;
  }
  
  console.log('Encountered keys:', Object.keys(data));
  const created = await ensureColumnsExist(sheetId, Object.keys(data));
  console.log('New columns created?', created);
  
  // 3. Verify
  const finalCols = await prisma.sheetColumn.findMany({ where: { sheetId } });
  console.log('Final columns:', finalCols.map(c => c.key));
  
  if (finalCols.some(c => c.key === testKey)) {
    console.log('SUCCESS: Dynamic column persistent.');
  } else {
    console.log('FAILURE: Dynamic column missing.');
  }
  
  process.exit(0);
}

test();
