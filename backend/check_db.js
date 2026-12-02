import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const uri = process.env.MONGODB_URI;

async function check() {
  try {
    console.log('Connecting to Atlas...');
    await mongoose.connect(uri);

    // 1. Check hyperlocal_construction
    const db1 = mongoose.connection.useDb('hyperlocal_construction');
    const owners1 = await db1.collection('owners').find().toArray();
    console.log('=== DB: hyperlocal_construction ===');
    console.log('Owners count:', owners1.length);
    owners1.forEach(o => console.log('Owner in hyperlocal_construction:', o.storeName, o.city, o.contact, o.location));

    const inv1 = await db1.collection('inventories').find().toArray();
    console.log('Inventories count in hyperlocal_construction:', inv1.length);
    inv1.slice(0, 3).forEach(i => console.log('  Inv:', i.materialType, i.brand, i.unitPrice));

    // 2. Check test
    const db2 = mongoose.connection.useDb('test');
    const owners2 = await db2.collection('owners').find().toArray();
    console.log('\n=== DB: test ===');
    console.log('Owners count in test:', owners2.length);
    owners2.forEach(o => console.log('Owner in test:', o.storeName || o.name, o.city, o.contact, o.location));

    const inv2 = await db2.collection('inventories').find().toArray();
    console.log('Inventories count in test:', inv2.length);
    inv2.slice(0, 3).forEach(i => console.log('  Inv:', i.materialType, i.brand, i.unitPrice));

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}
check();
