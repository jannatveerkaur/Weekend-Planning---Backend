const mongoose = require('mongoose');
let mongoServer = null;

beforeAll(async () => {
  // Try to use mongodb-memory-server if available; otherwise skip and use MONGODB_URI
  let MongoMemoryServer;
  try {
    MongoMemoryServer = require('mongodb-memory-server').MongoMemoryServer;
  } catch (err) {
    console.warn('mongodb-memory-server not installed; tests will use existing MongoDB (if configured).');
    return;
  }

  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

afterAll(async () => {
  try {
    await mongoose.disconnect();
  } catch (err) {
    // ignore
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});

afterEach(async () => {
  if (!mongoose.connection || mongoose.connection.readyState === 0) return;
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    try {
      await collection.deleteMany({});
    } catch (err) {
      // ignore
    }
  }
});
