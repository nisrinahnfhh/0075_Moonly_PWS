require('dotenv').config();
const { Sequelize } = require('sequelize');

const dialect = (process.env.DB_DIALECT || 'postgres').toLowerCase();
let sequelize;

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
  const connectionUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL;
  const useSsl = process.env.DB_SSL === 'true';

  const commonOptions = {
    dialect: 'postgres',
    dialectModule: pg,
    logging: false,
    pool: { max: 3, min: 0, idle: 10000 },
    dialectOptions: useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {}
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