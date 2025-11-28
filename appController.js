const express = require('express');
const appService = require('./appService');

const router = express.Router();

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get('/check-db-connection', async (req, res) => {
    const isConnect = await appService.testOracleConnection();
    if (isConnect) {
        res.send('connected');
    } else {
        res.send('unable to connect');
    }
});

router.get('/demotable', async (req, res) => {
    const tableContent = await appService.fetchDemotableFromDb();
    res.json({data: tableContent});
});

router.post("/reset-database", async (req, res) => {
    try {
        const success = await appService.resetDatabase();
        if (success) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false, error: "Reset failed." });
        }
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

const tables = [
    'Movement', 'Period', 'Theme', 'Artist', 'Painting', 'Sculpture', 
    'Photograph', 'Images', 'Exhibition', 'Venue', 'Exhibited_in', 'Owner', 'Artwork'
];

tables.forEach(table => {
    router.get(`/${table.toLowerCase()}`, async (req, res) => {
        try {
            const data = await appService[`fetch${table}FromDb`]();
            res.json({ data });
        } catch (err) {
            console.error(`Error fetching ${table}:`, err);
            res.status(500).json({ data: [] });
        }
    });
});

router.post("/initiate-demotable", async (req, res) => {
    const initiateResult = await appService.initiateDemotable();
    if (initiateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/insert-demotable", async (req, res) => {
    const { id, name } = req.body;
    const insertResult = await appService.insertDemotable(id, name);
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/insert-artwork", async (req, res) => {
    const { artist_id, aw_name, location, year_created, medium, artwork_id, p_name, owner_id, t_name, m_name } = req.body;
    const insertResult = await appService.insertArtwork(
        artist_id, aw_name, location, year_created, medium, artwork_id, p_name, owner_id, t_name, m_name
    );
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/update-artwork", async (req, res) => {
    const {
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
    } = req.body;

    const result = await appService.updateArtwork(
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
    );

    if (result.success) {
        return res.json({ success: true });
    } else {
        return res.status(400).json({
            success: false,
            error: result.error,
            code: result.code
        });
    }
});

router.post("/delete-artwork", async (req, res) => {
    const { artwork_id } = req.body;

    if (!artwork_id) {
        return res.status(400).json({
            success: false,
            error: "artwork_id is required."
        });
    }

    const result = await appService.deleteArtwork(artwork_id);

    if (result.success) {
        return res.json({ success: true });
    } else {
        return res.status(400).json({
            success: false,
            error: result.error,
            code: result.code
        });
    }
});

// Selection
router.get("/select-period", async (req, res) => {
    const { year, location } = req.query;

    if (!year || !location) {
        return res.status(400).json({
            success: false,
            error: "year and location are required"
        });
    }

    const result = await appService.selectPeriodByYearAndLocation(year, location);

    if (!result.success) {
        return res.status(500).json({
            success: false,
            error: result.error || "Database error"
        });
    }

    return res.json({
        success: true,
        data: result.rows
    });
});

// Projection on Photograph: The user can choose either color / process / both
router.get("/project-photograph", async (req, res) => {
    const { cols } = req.query;
    let selected = [];

    if (cols) {
        selected = cols.split(',').map(c => c.trim());
    }

    const result = await appService.projectPhotograph(selected);

    if (!result.success) {
        return res.status(500).json({
            success: false,
            error: result.error || "Database error"
        });
    }

    return res.json({
        success: true,
        columns: result.columns,
        data: result.rows
    });
});

// ================== JOIN: Artwork2 ⋈ Artist by movement ==================
router.get("/join-artwork-artist", async (req, res) => {
    const { movement } = req.query;

    if (!movement || movement.trim() === '') {
        return res.status(400).json({
            success: false,
            error: "movement is required"
        });
    }

    const result = await appService.joinArtworkArtistByMovement(movement.trim());

    if (!result.success) {
        return res.status(500).json({
            success: false,
            error: result.error || "Database error"
        });
    }

    return res.json({
        success: true,
        data: result.rows
    });
});

// GET: /groupArtworkByTheme
router.get("/groupArtworkByTheme", async (req, res) => {
    const result = await appService.groupArtworkByTheme();
    if (result) {
        res.json({ success: true, result: result });
    } else {
        res.status(500).json({ success: false });
    }
});

// GET: /groupArtworkByThemeMore
router.get("/groupArtworkByThemeMore", async (req, res) => {
    const result = await appService.groupArtworkByThemeHavingMoreThanOneArtworks();
    if (result) {
        res.json({ success: true, result: result });
    } else {
        res.status(500).json({ success: false });
    }
});

// 9. Nested aggregation with GROUP BY:
router.get("/nested-periods", async (req, res) => {
    try {
        const rows = await appService.getPeriodsAboveAvgArtwork();
        res.json({
            success: true,
            data: rows  // [ [p_name, artwork_count], ... ]
        });
    } catch (err) {
        console.error("Error in /nested-periods:", err);
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

router.get("/division-artwork-all-venues", async (req, res) => {
    try {
        const result = await appService.getArtworksExhibitedInAllVenues();
        res.json({ success: true, data: result });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});


router.post("/update-name-demotable", async (req, res) => {
    const { oldName, newName } = req.body;
    const updateResult = await appService.updateNameDemotable(oldName, newName);
    if (updateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/count-demotable', async (req, res) => {
    const tableCount = await appService.countDemotable();
    if (tableCount >= 0) {
        res.json({ 
            success: true,  
            count: tableCount
        });
    } else {
        res.status(500).json({ 
            success: false, 
            count: tableCount
        });
    }
});


module.exports = router;