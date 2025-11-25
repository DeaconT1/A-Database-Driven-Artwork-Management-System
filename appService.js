const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

// initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

initializeConnectionPool();

process
    .once('SIGTERM', closePoolAndExit)
    .once('SIGINT', closePoolAndExit);


// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection(); // Gets a connection from the default pool 
        return await action(connection);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}


// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
    return await withOracleDB(async (connection) => {
        return true;
    }).catch(() => {
        return false;
    });
}

async function fetchDemotableFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM DEMOTABLE');
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function fetchArtworkFromDb() {
    return await withOracleDB(async (connection) => {
        const join_artwork = `
            SELECT 
                A2.artwork_id,
                A2.aw_name,
                A2.location,
                A2.year_created,
                A2.medium,
                A2.artist_id,
                A1.p_name,
                A2.owner_id,
                A2.t_name,
                A2.m_name
            FROM Artwork2 A2
            JOIN Artwork1 A1 
              ON A1.location = A2.location
              AND
              A1.year_created = A2.year_created
        `;

        const result = await connection.execute(join_artwork);
        return result.rows;
    }).catch(() => []);
}

async function fetchOwnerFromDb() {
    return await withOracleDB(async (connection) => {
        const join_owner = `
            SELECT 
            O2.owner_id,
            O2.o_name,
            O1.type
            FROM Owner2 O2
            JOIN Owner1 O1
            ON O1.o_name = O2.o_name
        `;

        const result = await connection.execute(join_owner);
        return result.rows;
    }).catch(() => []);
}

// Movement
async function fetchMovementFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Movement');
        return result.rows.map(r => [r[0], r[1]]); // m_name, period_name
    }).catch(() => []);
}

// Period
async function fetchPeriodFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Period');
        return result.rows.map(r => [r[0], r[1], r[2]]); // period_name, years, origin
    }).catch(() => []);
}

// Theme
async function fetchThemeFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Theme');
        return result.rows.map(r => [r[0], r[1], r[2]]); // t_name, description, keyword
    }).catch(() => []);
}

// Artist
async function fetchArtistFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Artist');
        return result.rows.map(r => [r[0], r[1], r[2], r[3], r[4]]); // artist_id, name, birth_year, death_year, movement_name
    }).catch(() => []);
}

// Painting
async function fetchPaintingFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Painting');
        return result.rows.map(r => [r[0], r[1]]); // p_id, material
    }).catch(() => []);
}

// Sculpture
async function fetchSculptureFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Sculpture');
        return result.rows.map(r => [r[0], r[1], r[2], r[3]]); // s_id, size, weight, material
    }).catch(() => []);
}

// Photograph
async function fetchPhotographFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Photograph');
        return result.rows.map(r => [r[0], r[1], r[2]]); // ph_id, color_type, technique
    }).catch(() => []);
}

// Images
async function fetchImagesFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Images');
        return result.rows.map(r => [r[0], r[1], r[2]]); // artwork_id, url, image_index
    }).catch(() => []);
}

// Exhibition
async function fetchExhibitionFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Exhibition');
        return result.rows.map(r => [r[0], r[1], r[2], r[3]]); // ex_id, name, start_date, duration
    }).catch(() => []);
}

// Venue
async function fetchVenueFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Venue');
        return result.rows.map(r => [r[0], r[1], r[2]]); // venue_id, name, location
    }).catch(() => []);
}

// Exhibited_in
async function fetchExhibited_inFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Exhibited_in');
        return result.rows.map(r => [r[0], r[1], r[2]]); // id, artwork_id, exhibition_id
    }).catch(() => []);
}

async function initiateDemotable() {
    return await withOracleDB(async (connection) => {
        try {
            await connection.execute(`DROP TABLE DEMOTABLE`);
        } catch(err) {
            console.log('Table might not exist, proceeding to create...');
        }

        const result = await connection.execute(`
            CREATE TABLE DEMOTABLE (
                id NUMBER PRIMARY KEY,
                name VARCHAR2(20)
            )
        `);
        return true;
    }).catch(() => {
        return false;
    });
}

async function insertDemotable(id, name) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO DEMOTABLE (id, name) VALUES (:id, :name)`,
            [id, name],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function insertArtwork(
    artist_id, aw_name, location, year_created, medium, artwork_id, p_name, owner_id, t_name, m_name
) {
    return await withOracleDB(async (connection) => {
        const result1 = await connection.execute(
            `INSERT INTO Artwork1 (year_created, location, p_name)
             VALUES (:year_created, :location, :p_name)`,
            [year_created, location, p_name],
            { autoCommit: false }
        );

        const result2 = await connection.execute(
            `INSERT INTO Artwork2 
            (artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
             VALUES (:artist_id, :aw_name, :medium, :artwork_id, :owner_id, :t_name, :m_name, :year_created, :location)`,
            [artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location],
            { autoCommit: true }
        );

        return (
            result1.rowsAffected && result1.rowsAffected > 0 &&
            result2.rowsAffected && result2.rowsAffected > 0
        );
    }).catch(() => false);
}


async function updateNameDemotable(oldName, newName) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE DEMOTABLE SET name=:newName where name=:oldName`,
            [newName, oldName],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function countDemotable() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT Count(*) FROM DEMOTABLE');
        return result.rows[0][0];
    }).catch(() => {
        return -1;
    });
}

module.exports = {
    testOracleConnection,
    fetchDemotableFromDb,
    initiateDemotable,
    insertDemotable, 
    insertArtwork,
    updateNameDemotable, 
    countDemotable,
    fetchArtworkFromDb,
    fetchOwnerFromDb,
    fetchMovementFromDb,
    fetchPeriodFromDb,
    fetchThemeFromDb,
    fetchArtistFromDb,
    fetchPaintingFromDb,
    fetchSculptureFromDb,
    fetchPhotographFromDb,
    fetchImagesFromDb,
    fetchExhibitionFromDb,
    fetchVenueFromDb,
    fetchExhibited_inFromDb
};