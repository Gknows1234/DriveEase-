const mongoose = require('mongoose');
require('dotenv').config();

const Branch = require('./models/Branch');
const Vehicle = require('./models/Vehicle');
const Booking = require('./models/Booking');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/driveease';
const PRIMARY_BRANCH_ID = '69e0e7e87d01862069181a69';

const consolidate = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected');

    // 1. Update/Create Primary Branch
    console.log('🏢 Updating primary branch to Vijayawada...');
    let mainBranch = await Branch.findById(PRIMARY_BRANCH_ID);
    
    if (!mainBranch) {
        console.log('⚠️ Primary branch ID not found, finding first available branch...');
        mainBranch = await Branch.findOne();
    }

    if (!mainBranch) {
        console.log('✨ No branches found, creating Vijayawada branch...');
        mainBranch = await Branch.create({
            name: 'DriveEase Vijayawada',
            city: 'Vijayawada',
            address: 'Benz Circle, MG Road',
            phone: '+91 866 2555 0100',
            isActive: true
        });
    } else {
        mainBranch.name = 'DriveEase Vijayawada';
        mainBranch.city = 'Vijayawada';
        mainBranch.address = 'Benz Circle, MG Road';
        mainBranch.phone = '+91 866 2555 0100';
        await mainBranch.save();
    }
    
    const V_ID = mainBranch._id;
    console.log(`✅ Vijayawada Branch ID: ${V_ID}`);

    // 2. Reassign Vehicles
    const vRes = await Vehicle.updateMany({}, { branchId: V_ID });
    console.log(`🚗 Reassigned ${vRes.modifiedCount} vehicles to Vijayawada`);

    // 3. Reassign Bookings
    const bRes = await Booking.updateMany({}, { branchId: V_ID, dropBranchId: V_ID });
    console.log(`📋 Reassigned ${bRes.modifiedCount} bookings to Vijayawada`);

    // 4. Reassign Users
    const uRes = await User.updateMany({ branchId: { $exists: true } }, { branchId: V_ID });
    console.log(`👥 Reassigned ${uRes.modifiedCount} staff/managers to Vijayawada`);

    // 5. Cleanup other branches
    const dRes = await Branch.deleteMany({ _id: { $ne: V_ID } });
    console.log(`🗑️  Deleted ${dRes.deletedCount} other branches`);

    console.log('\n🌟 Consolidation Successful! All operations moved to Vijayawada.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Consolidation Error:', error);
    process.exit(1);
  }
};

consolidate();
