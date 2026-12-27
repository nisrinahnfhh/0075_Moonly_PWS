require('dotenv').config();
const { Sequelize } = require('sequelize');

const dialect = (process.env.DB_DIALECT || 'postgres').toLowerCase();
let sequelize;

function sanitizePgConnectionUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    for (const key of ['sslmode', 'sslrootcert', 'sslcert', 'sslkey', 'uselibpqcompat']) {
      parsed.searchParams.delete(key);
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

if (dialect === 'mysql') {
  const dbName = process.env.DB_NAME;
  const dbUser = process.env.DB_USER;
  if (!dbName || !dbUser) {
    throw new Error('DB_NAME dan DB_USER wajib diisi di .env untuk dialect mysql.');
  }

  sequelize = new Sequelize(
    dbName,
    dbUser,
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      dialect: 'mysql',
      dialectModule: require('mysql2'),
      logging: false
    }
  );
} else {
  const pg = require('pg');
  const rawConnectionUrl =
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL_NON_POOLING;

  const connectionUrl = rawConnectionUrl
    ? sanitizePgConnectionUrl(rawConnectionUrl)
    : null;

  const isLocal =
    connectionUrl?.includes('localhost') ||
    connectionUrl?.includes('127.0.0.1');

  const useSsl =
    process.env.DB_SSL === 'true' ||
    (connectionUrl ? !isLocal : false);

  const commonOptions = {
    dialect: 'postgres',
    dialectModule: pg,
    logging: false,
    pool: { max: 3, min: 0, idle: 10000 },
    dialectOptions: useSsl
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {}
  };

  if (connectionUrl) {
    sequelize = new Sequelize(connectionUrl, commonOptions);
  } else {
    const dbName = process.env.DB_NAME;
    const dbUser = process.env.DB_USER;
    if (!dbName || !dbUser) {
      throw new Error(
        'Set POSTGRES_URL/DATABASE_URL atau isi DB_NAME, DB_USER, DB_PASSWORD, DB_HOST di .env.'
      );
    }

    sequelize = new Sequelize(
      dbName,
      dbUser,
      process.env.DB_PASSWORD || '',
      {
        ...commonOptions,
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432
      }
    );
  }
}

module.exports = sequelize;