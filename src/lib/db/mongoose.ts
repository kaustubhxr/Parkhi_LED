import dns from "node:dns";
import dnsPromises from "node:dns/promises";
import mongoose from "mongoose";

function ensureSrvDnsResolver() {
  const servers = dns.getServers();
  if (
    servers.length === 0 ||
    servers.every((s) => s === "127.0.0.1" || s === "::1")
  ) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }

  const promiseServers = dnsPromises.getServers();
  if (
    promiseServers.length === 0 ||
    promiseServers.every((s) => s === "127.0.0.1" || s === "::1")
  ) {
    dnsPromises.setServers(["8.8.8.8", "1.1.1.1"]);
  }
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.__mongooseCache ?? {
  conn: null,
  promise: null,
};

global.__mongooseCache = cached;

export function isDatabaseConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(
    uri &&
      !uri.includes("<username>") &&
      !uri.includes("<password>") &&
      !uri.includes("<cluster>")
  );
}

export async function connectToDatabase(): Promise<typeof mongoose | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI!.trim();
  const dbName = process.env.MONGODB_DB_NAME?.trim() || "parkhi_led";

  if (!cached.promise) {
    if (uri.startsWith("mongodb+srv://")) {
      ensureSrvDnsResolver();
    }
    cached.promise = mongoose.connect(uri, {
      dbName,
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
