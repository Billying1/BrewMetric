const oracledb = require('oracledb');

let pool;

async function initialize() {
  if (!process.env.DB_PASSWORD) {
    throw new Error('DB_PASSWORD is not configured');
  }

  pool = await oracledb.createPool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING,
    poolMin: 1,
    poolMax: 10,
    poolIncrement: 1
  });
}

async function close() {
  if (pool) {
    await pool.close(10);
    pool = undefined;
  }
}

async function execute(sql, binds = {}, options = {}) {
  if (!pool) {
    throw new Error('Oracle connection pool is not initialized');
  }

  let connection;
  try {
    connection = await pool.getConnection();
    return await connection.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: true,
      ...options
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

async function authenticate(user, password) {
  let connection;
  try {
    connection = await oracledb.getConnection({
      user,
      password,
      connectString: process.env.DB_CONNECT_STRING
    });
    const rolesResult = await connection.execute(
      `SELECT granted_role AS "role" FROM USER_ROLE_PRIVS`,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    const sessionRolesResult = await connection.execute(
      `SELECT role AS "role" FROM SESSION_ROLES`,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return {
      username: String(user).toUpperCase(),
      roles: [...new Set([...rolesResult.rows, ...sessionRolesResult.rows].map(row => row.role))]
    };
  } finally {
    if (connection) await connection.close();
  }
}

async function transaction(work) {
  if (!pool) throw new Error('Oracle connection pool is not initialized');
  let connection;
  try {
    connection = await pool.getConnection();
    await work(connection);
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback();
    throw error;
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = { initialize, close, execute, authenticate, transaction };
