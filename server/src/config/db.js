const dns = require("dns");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
const { PrismaClient } = require("@prisma/client");

// Fallback to public DNS (8.8.8.8 / 1.1.1.1) for *.neon.tech when local router DNS fails
const resolver = new dns.Resolver();
resolver.setServers(["8.8.8.8", "1.1.1.1"]);
const origLookup = dns.lookup;
dns.lookup = function (hostname, options, callback) {
  if (typeof options === "function") {
    callback = options;
    options = {};
  }
  if (typeof hostname === "string" && hostname.endsWith(".neon.tech")) {
    return origLookup.call(dns, hostname, options, (err, address, family) => {
      if (!err && address) return callback(null, address, family);
      resolver.resolve4(hostname, (rErr, addresses) => {
        if (rErr || !addresses?.length) return callback(err || rErr);
        if (options && options.all) {
          return callback(
            null,
            addresses.map((a) => ({ address: a, family: 4 }))
          );
        }
        return callback(null, addresses[0], 4);
      });
    });
  }
  return origLookup.call(dns, hostname, options, callback);
};

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

module.exports = prisma;
