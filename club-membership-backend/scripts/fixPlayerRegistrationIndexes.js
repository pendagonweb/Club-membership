/**
 * One-off migration: drop legacy non-partial compound unique indexes on
 * PlayerRegistration and recreate partial unique indexes so multiple juniors
 * (no userId) and multiple regular members (no juniorId) can register for the
 * same tournament without hitting E11000.
 *
 * Usage:  node scripts/fixPlayerRegistrationIndexes.js
 */
import mongoose from "mongoose";
import dotenv from "dotenv";
import PlayerRegistration from "../models/PlayerRegistration.js";

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const collection = PlayerRegistration.collection;

  for (const idx of ["userId_1_tournament_1", "juniorId_1_tournament_1"]) {
    try {
      await collection.dropIndex(idx);
      console.log(`Dropped old index ${idx}`);
    } catch (err) {
      if (err.code === 27 || err.codeName === "IndexNotFound") {
        console.log(`Index ${idx} does not exist (skipping).`);
      } else {
        throw err;
      }
    }
  }

  await PlayerRegistration.createIndexes();
  const indexes = await collection.indexes();
  console.log("Current PlayerRegistration indexes:");
  console.log(JSON.stringify(indexes, null, 2));

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Index migration failed:", err);
  process.exit(1);
});
