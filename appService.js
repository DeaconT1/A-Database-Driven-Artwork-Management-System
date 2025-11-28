const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');
const fs = require('fs');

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

async function resetDatabase() {
    return await withOracleDB(async (connection) => {
        try {
            let sql = fs.readFileSync("./artwork.sql", "utf8");

            // Split into individual statements by semicolon
            const statements = sql
                .split(";")
                .map(s => s.trim())
                .filter(s => s.length > 0);

            for (const stmt of statements) {
                try {
                    await connection.execute(stmt);
                } catch (e) {
                    // Ignore drop-table errors, show others
                    if (!e.message.includes("ORA-00942")) {
                        console.error("SQL Error:", e.message);
                    }
                }
            }

            await connection.commit();
            return true;

        } catch (err) {
            console.error("Reset DB error:", err);
            return false;
        }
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

async function updateArtwork(
    artwork_id,
    artist_id,
    aw_name,
    location,
    year_created,
    medium,
    p_name,
    owner_id,
    t_name,
    m_name
) {
    return await withOracleDB(async (connection) => {
        try {
            // Get the full table for Artwork
            const current = await connection.execute(
                `
                SELECT 
                    a2.artist_id,
                    a2.aw_name,
                    a2.location,
                    a2.year_created,
                    a2.medium,
                    a2.owner_id,
                    a2.t_name,
                    a2.m_name,
                    a1.p_name
                FROM Artwork2 a2
                JOIN Artwork1 a1
                  ON a1.year_created = a2.year_created
                 AND a1.location    = a2.location
                WHERE a2.artwork_id = :artwork_id
                `,
                { artwork_id }
            );

            if (current.rows.length === 0) {
                return {
                    success: false,
                    error: "No artwork found with this artwork_id.",
                    code: null
                };
            }

            const row = current.rows[0];
            const [
                old_artist_id,
                old_aw_name,
                old_location,
                old_year_created,
                old_medium,
                old_owner_id,
                old_t_name,
                old_m_name,
                old_p_name
            ] = row;

            // Keep the previous value if input is empty
            const new_artist_id   = (artist_id   === '' || artist_id   == null) ? old_artist_id   : artist_id;
            const new_aw_name     = (aw_name     === '' || aw_name     == null) ? old_aw_name     : aw_name;
            const new_location    = (location    === '' || location    == null) ? old_location    : location;
            const new_year_created= (year_created=== '' || year_created== null) ? old_year_created: year_created;
            const new_medium      = (medium      === '' || medium      == null) ? old_medium      : medium;
            const new_owner_id    = (owner_id    === '' || owner_id    == null) ? old_owner_id    : owner_id;
            const new_t_name      = (t_name      === '' || t_name      == null) ? old_t_name      : t_name;
            const new_m_name      = (m_name      === '' || m_name      == null) ? old_m_name      : m_name;
            const new_p_name      = (p_name      === '' || p_name      == null) ? old_p_name      : p_name;

            // Update Artwork2
            const r2 = await connection.execute(
                `UPDATE Artwork2
                    SET artist_id    = :artist_id,
                        aw_name      = :aw_name,
                        medium       = :medium,
                        owner_id     = :owner_id,
                        t_name       = :t_name,
                        m_name       = :m_name,
                        year_created = :year_created,
                        location     = :location
                  WHERE artwork_id   = :artwork_id`,
                {
                    artwork_id,
                    artist_id:    new_artist_id,
                    aw_name:      new_aw_name,
                    medium:       new_medium,
                    owner_id:     new_owner_id,
                    t_name:       new_t_name,
                    m_name:       new_m_name,
                    year_created: new_year_created,
                    location:     new_location
                }
            );

            if ((r2.rowsAffected ?? 0) === 0) {
                await connection.rollback();
                return {
                    success: false,
                    error: "Update on Artwork2 failed (no rows affected).",
                    code: null
                };
            }

            // Update Artwork1
            const r1 = await connection.execute(
                `UPDATE Artwork1
                    SET year_created = :new_year,
                        location     = :new_location,
                        p_name       = :p_name
                  WHERE year_created = :old_year
                    AND location     = :old_location`,
                {
                    new_year:     new_year_created,
                    new_location: new_location,
                    p_name:       new_p_name,
                    old_year:     old_year_created,
                    old_location: old_location
                }
            );

            await connection.commit();

            return { success: true };

        } catch (err) {
            try { await connection.rollback(); } catch (e) { console.error("Rollback failed:", e); }

            return {
                success: false,
                error: err.message,
                code: err.errorNum
            };
        }
    });
}

async function deleteArtwork(artwork_id) {
    return await withOracleDB(async (connection) => {
        try {
            await connection.execute(
                `DELETE FROM Exhibited_in WHERE artwork_id = :id`,
                { id: artwork_id }
            );

            await connection.execute(
                `DELETE FROM Images WHERE artwork_id = :id`,
                { id: artwork_id }
            );

            await connection.execute(
                `DELETE FROM Painting WHERE artwork_id = :id`,
                { id: artwork_id }
            );

            await connection.execute(
                `DELETE FROM Sculpture WHERE artwork_id = :id`,
                { id: artwork_id }
            );

            await connection.execute(
                `DELETE FROM Photograph WHERE artwork_id = :id`,
                { id: artwork_id }
            );

            const r2 = await connection.execute(
                `DELETE FROM Artwork2 WHERE artwork_id = :id`,
                { id: artwork_id }
            );

            if ((r2.rowsAffected ?? 0) === 0) {
                await connection.rollback();
                return {
                    success: false,
                    error: "No artwork found with this ID.",
                    code: null
                };
            }

            await connection.commit();
            return { success: true };

        } catch (err) {
            try { await connection.rollback(); } catch (e) { console.error("Rollback failed:", e); }
            console.error("Error in deleteArtwork:", err);

            return {
                success: false,
                error: err.message,
                code: err.errorNum
            };
        }
    });
}

async function selectPeriodByYearAndLocation(year, location) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT p_name, range, location
            FROM Period
            WHERE location = :loc
            AND :yr BETWEEN 
                TO_NUMBER(SUBSTR(range, 1, INSTR(range, '-') - 1))
            AND 
                TO_NUMBER(SUBSTR(range, INSTR(range, '-') + 1))
            `,
            { loc: location, yr: Number(year) }
        );

        return { success: true, rows: result.rows };
    }).catch(err => {
        console.error(err);
        return { success: false, error: err.message };
    });
}

async function projectPhotograph(selectedCols) {
    return await withOracleDB(async (connection) => {
        // Prevent from injection
        const cols = [];
        if (selectedCols.includes('color')) {
            cols.push('color');
        }
        if (selectedCols.includes('process')) {
            cols.push('process');
        }

        // Project both if chose none
        if (cols.length === 0) {
            cols.push('color', 'process');
        }

        const selectClause = cols.join(', ');

        const result = await connection.execute(
            `SELECT DISTINCT ${selectClause} FROM Photograph`
        );

        return {
            success: true,
            columns: cols,
            rows: result.rows
        };
    }).catch((err) => {
        console.error('Error in projectPhotograph:', err);
        return {
            success: false,
            error: err.message
        };
    });
}

// ================== JOIN: Artwork2 and Artist by movement ==================
async function joinArtworkArtistByMovement(movement_name) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT 
                 A2.aw_name   AS artwork_name,
                 AR.at_name   AS artist_name,
                 A2.m_name    AS movement,
                 A2.year_created
             FROM Artwork2 A2
             JOIN Artist AR
               ON A2.artist_id = AR.artist_id
             WHERE A2.m_name = :movement_name`,
            [movement_name]
        );

        return {
            success: true,
            rows: result.rows
        };
    }).catch((err) => {
        console.error('Error in joinArtworkArtistByMovement:', err);
        return {
            success: false,
            error: err.message
        };
    });
}

async function groupArtworkByTheme() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT T.t_name AS theme, COUNT(A.artwork_id) AS num_artworks
             FROM Theme T
             LEFT JOIN Artwork2 A ON T.t_name = A.t_name
             GROUP BY T.t_name
             ORDER BY num_artworks DESC`,
            [], 
            { autoCommit: true }
        );
        return result.rows;
    }).catch(() => false);
}

async function groupArtworkByThemeHavingMoreThanOneArtworks() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT T.t_name AS theme, COUNT(A.artwork_id) AS num_artworks
             FROM Theme T
             LEFT JOIN Artwork2 A ON T.t_name = A.t_name
             GROUP BY T.t_name
             HAVING COUNT(A.artwork_id) > 1
             ORDER BY num_artworks DESC`,
            [], 
            { autoCommit: true }
        );
        return result.rows;
    }).catch(() => false);
}

// 9. Nested aggregation with GROUP BY:
async function getPeriodsAboveAvgArtwork() {
    return await withOracleDB(async (connection) => {
        const sql = `
            SELECT P.p_name,
                   COUNT(*) AS artwork_count
            FROM   Period   P
                   JOIN Movement M ON P.p_name = M.p_name
                   JOIN Artwork2 A ON M.m_name = A.m_name
            GROUP  BY P.p_name
            HAVING COUNT(*) >
                   (
                     SELECT AVG(cnt2)
                     FROM (
                         SELECT COUNT(*) AS cnt2
                         FROM   Period   P2
                                JOIN Movement M2 ON P2.p_name = M2.p_name
                                JOIN Artwork2 A2 ON M2.m_name = A2.m_name
                         GROUP  BY P2.p_name
                     )
                   )
        `;

        const result = await connection.execute(sql);
        return result.rows;  // e.g. [ [ 'Renaissance', 3 ], [ 'Modernism', 2 ], ... ]
    });
}

async function getArtworksExhibitedInAllVenues() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `
            SELECT a.artwork_id, a.aw_name
            FROM Artwork2 a
            WHERE NOT EXISTS (
                SELECT v.venue_id
                FROM Venue v
                WHERE NOT EXISTS (
                    SELECT 1
                    FROM Exhibited_in e
                    WHERE e.artwork_id = a.artwork_id
                    AND e.venue_id = v.venue_id
                )
            )
            `
        );

        return result.rows;
    });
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
    resetDatabase,
    insertArtwork,
    updateArtwork,
    updateNameDemotable, 
    countDemotable,
    deleteArtwork,
    selectPeriodByYearAndLocation,
    projectPhotograph,
    joinArtworkArtistByMovement,
    getPeriodsAboveAvgArtwork,
    getArtworksExhibitedInAllVenues,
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
    fetchExhibited_inFromDb,
    groupArtworkByTheme,
    groupArtworkByThemeHavingMoreThanOneArtworks
};