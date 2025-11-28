/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */


// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    const statusElem = document.getElementById('dbStatus');
    const loadingGifElem = document.getElementById('loadingGif');

    const response = await fetch('/check-db-connection', {
        method: "GET"
    });

    // Hide the loading GIF once the response is received.
    loadingGifElem.style.display = 'none';
    // Display the statusElem's text in the placeholder.
    statusElem.style.display = 'inline';

    response.text()
        .then((text) => {
            statusElem.textContent = text;
        })
        .catch((error) => {
            statusElem.textContent = 'connection timed out';  // Adjust error handling if required.
        });
}

// Fetches data from the demotable and displays it.
async function fetchAndDisplayUsers() {
    const tableElement = document.getElementById('demotable');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/demotable', {
        method: 'GET'
    });

    const responseData = await response.json();
    const demotableContent = responseData.data;

    // Always clear old, already fetched data before new fetching process.
    if (tableBody) {
        tableBody.innerHTML = '';
    }

    demotableContent.forEach(user => {
        const row = tableBody.insertRow();
        user.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });


    const tables = ['Movement', 'Period', 'Theme', 'Artist', 'Painting', 'Sculpture', 'Photograph', 'Images', 'Exhibition', 'Venue', 'Exhibited_in', 'Owner', 'Artwork'];

    for (const tableName of tables) {
        const tableElement = document.getElementById(tableName.toLowerCase());
        if (!tableElement) continue;
        const tableBody = tableElement.querySelector('tbody');

        const response = await fetch(`/${tableName.toLowerCase()}`, { method: 'GET' });
        const responseData = await response.json();
        const tableData = responseData.data;

        if (tableBody) {
            tableBody.innerHTML = '';
        }

        tableData.forEach(rowData => {
            const row = tableBody.insertRow();
            rowData.forEach((field, index) => {
                const cell = row.insertCell(index);
                cell.textContent = field;
            });
        });
    }
}

// This function resets or initializes the demotable.
async function resetDemotable() {
    const response = await fetch("/initiate-demotable", {
        method: 'POST'
    });
    const responseData = await response.json();

    if (responseData.success) {
        const messageElement = document.getElementById('resetResultMsg');
        messageElement.textContent = "demotable initiated successfully!";
        fetchTableData();
    } else {
        alert("Error initiating table!");
    }
}

async function resetDatabase() {
    const msg = document.getElementById("resetDatabaseMsg");
    msg.textContent = "Resetting database... please wait.";

    try {
        const response = await fetch("/reset-database", { method: "POST" });
        const data = await response.json();

        if (data.success) {
            msg.textContent = "Database reset successfully!";
            fetchTableData();
            loadDeleteArtworkOptions();
        } else {
            msg.textContent = "Error resetting database: " + (data.error || "");
        }
    } catch (err) {
        msg.textContent = "Network error while resetting database.";
        console.error(err);
    }
}

// Inserts new records into the demotable.
async function insertDemotable(event) {
    event.preventDefault();

    const idValue = document.getElementById('insertId').value;
    const nameValue = document.getElementById('insertName').value;

    const response = await fetch('/insert-demotable', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            id: idValue,
            name: nameValue
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('insertResultMsg');

    if (responseData.success) {
        messageElement.textContent = "Data inserted successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error inserting data!";
    }
}

// Inserts new records into the artwork.
async function insertArtwork(event) {
    event.preventDefault();

    const artwork_idValue = document.getElementById('insertArtworkId').value;
    const aw_nameValue = document.getElementById('insertAwName').value;
    const locationValue = document.getElementById('insertLocation').value;
    const year_createdValue = document.getElementById('insertYearCreated').value;
    const mediumValue = document.getElementById('insertMedium').value;
    const artist_idValue = document.getElementById('insertArtistId').value;
    const p_nameValue = document.getElementById('insertPName').value;
    const owner_idValue = document.getElementById('insertOwnerId').value;
    const t_nameValue = document.getElementById('insertTName').value;
    const m_nameValue = document.getElementById('insertMName').value;

    const response = await fetch('/insert-artwork', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            artist_id: artist_idValue,
            aw_name: aw_nameValue,
            location: locationValue,
            year_created: year_createdValue,
            medium: mediumValue,
            artwork_id: artwork_idValue,
            p_name: p_nameValue,
            owner_id: owner_idValue,
            t_name: t_nameValue,
            m_name: m_nameValue
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('insertArtworkResultMsg');

    if (responseData.success) {
        messageElement.textContent = "Data inserted successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error inserting data!";
    }
}

async function updateArtwork(event) {
    event.preventDefault();

    const body = {
        artwork_id: document.getElementById('upd_artwork_id').value,
        aw_name: document.getElementById('upd_aw_name').value,
        location: document.getElementById('upd_location').value,
        year_created: document.getElementById('upd_year_created').value,
        medium: document.getElementById('upd_medium').value,
        artist_id: document.getElementById('upd_artist_id').value,
        p_name: document.getElementById('upd_p_name').value,
        owner_id: document.getElementById('upd_owner_id').value,
        t_name: document.getElementById('upd_t_name').value,
        m_name: document.getElementById('upd_m_name').value
    };

    const response = await fetch('/update-artwork', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    const data = await response.json();
    const msg = document.getElementById('updateArtworkResultMsg');

    if (data.success) {
        msg.textContent = 'Artwork updated successfully!';
        fetchArtwork();
    } else {
        msg.textContent = `Error updating artwork: ${data.error || ''}`;
    }
}

async function loadDeleteArtworkOptions() {
    const select = document.getElementById('deleteArtworkSelect');
    if (!select) return;

    const resp = await fetch('/artwork', { method: 'GET' });
    const respData = await resp.json();

    const rows = respData.data || [];

    select.innerHTML = '<option value="" disabled selected>Select an artwork</option>';

    rows.forEach(row => {
        const artwork_id = row[0];
        const aw_name = row[1];

        const opt = document.createElement('option');
        opt.value = artwork_id;
        opt.textContent = `${artwork_id} - ${aw_name}`;
        select.appendChild(opt);
    });
}

// Submit delete event
async function deleteArtwork(event) {
    event.preventDefault();

    const select = document.getElementById('deleteArtworkSelect');
    const artworkId = select.value;
    const msgElem = document.getElementById('deleteArtworkResultMsg');

    if (!artworkId) {
        msgElem.textContent = "Please select an artwork to delete.";
        return;
    }

    try {
        const resp = await fetch('/delete-artwork', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ artwork_id: artworkId })
        });

        const data = await resp.json();

        if (data.success) {
            msgElem.textContent = "Artwork deleted successfully.";

            // Give user the list of artworks that could be deleted
            if (typeof fetchArtworkTable === 'function') {
                await fetchArtworkTable();
            }
            await loadDeleteArtworkOptions();
        } else {
            msgElem.textContent = data.error || "Error deleting artwork.";
        }
    } catch (e) {
        console.error(e);
        msgElem.textContent = "Network or server error while deleting.";
    }
}

// Selection: Look up Period according to Year and Location
async function selectPeriod(event) {
    event.preventDefault();

    const yearInput = document.getElementById('selectYear');
    const locInput = document.getElementById('selectLocation');
    const resultDiv = document.getElementById('selectPeriodResult');

    const year = yearInput.value.trim();
    const location = locInput.value.trim();

    if (!year || !location) {
        resultDiv.textContent = "Please enter both year and location.";
        return;
    }

    const resp = await fetch(`/select-period?year=${encodeURIComponent(year)}&location=${encodeURIComponent(location)}`, {
        method: 'GET'
    });

    const data = await resp.json();

    if (!data.success) {
        resultDiv.textContent = `Error: ${data.error || 'query failed'}`;
        return;
    }

    const rows = data.data || [];

    if (rows.length === 0) {
        resultDiv.textContent = "No period found for this year and location.";
    } else {
        // rows: [ [p_name, range, location], ... ]
        const lines = rows.map(
            r => `Period: ${r[0]} (range: ${r[1]}, location: ${r[2]})`
        );
        resultDiv.textContent = lines.join(" | ");
    }
}

// Projection: Choose attributes of Photograph (color / process)
async function projectPhotograph(event) {
    event.preventDefault();

    const cols = [];
    if (document.getElementById('projColor').checked) {
        cols.push('color');
    }
    if (document.getElementById('projProcess').checked) {
        cols.push('process');
    }

    if (cols.length === 0) {
        alert("Please select at least one attribute (color or process).");
        return;
    }

    const resp = await fetch(
        '/project-photograph?cols=' + encodeURIComponent(cols.join(',')),
        { method: 'GET' }
    );

    const data = await resp.json();

    const headRow = document.getElementById('projectionPhotographHead');
    const body = document.getElementById('projectionPhotographBody');

    headRow.innerHTML = '';
    body.innerHTML = '';

    if (!data.success) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 2;
        td.textContent = `Error: ${data.error || 'query failed'}`;
        tr.appendChild(td);
        body.appendChild(tr);
        return;
    }

    const columns = data.columns;   // ['color'] or ['color','process']
    const rows = data.data || [];


    columns.forEach(col => {
        const th = document.createElement('th');
        th.textContent = col;
        headRow.appendChild(th);
    });


    rows.forEach(row => {
        const tr = document.createElement('tr');
        row.forEach(value => {
            const td = document.createElement('td');
            td.textContent = value;
            tr.appendChild(td);
        });
        body.appendChild(tr);
    });
}

// ================== JOIN: Artwork2 ⋈ Artist by movement ==================
async function joinArtworkArtist(event) {
    event.preventDefault();

    const movementInput = document.getElementById('joinMovement');
    const movement = movementInput.value.trim();

    if (!movement) {
        alert("Please enter a movement name.");
        return;
    }

    const resp = await fetch(
        '/join-artwork-artist?movement=' + encodeURIComponent(movement),
        { method: 'GET' }
    );

    const data = await resp.json();

    const head = document.getElementById('joinArtworkArtistHead');
    const body = document.getElementById('joinArtworkArtistBody');

    head.innerHTML = '';
    body.innerHTML = '';

    if (!data.success) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 4;
        td.textContent = `Error: ${data.error || 'query failed'}`;
        tr.appendChild(td);
        body.appendChild(tr);
        return;
    }

    const rows = data.data || [];

    // Attribute for the new joined relation
    const headers = ['Artwork Name', 'Artist Name', 'Movement', 'Year Created'];
    headers.forEach(text => {
        const th = document.createElement('th');
        th.textContent = text;
        head.appendChild(th);
    });

    rows.forEach(row => {
        const tr = document.createElement('tr');
        row.forEach(value => {
            const td = document.createElement('td');
            td.textContent = value;
            tr.appendChild(td);
        });
        body.appendChild(tr);
    });
}

// Grouping artworks by theme
async function groupArtworkByTheme(event) {
    if (event) {
        event.preventDefault();
    }

    const response = await fetch('/groupArtworkByTheme', {
        method: 'GET'
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('groupResultMsg');

    if (responseData.success) {
        const result = responseData.result;

        messageElement.textContent = "The Grouping Result:";

        const tableHead = document.getElementById('groupArtworkByThemeHead');
        const tableBody = document.getElementById('groupArtworkByThemeBody');

        // Clear the table
        tableHead.innerHTML = "";
        tableBody.innerHTML = "";

        // Set the headers
        tableHead.innerHTML = `
            <th>Theme</th>
            <th>Number of Artworks</th>
        `;

        // Insert data
        result.forEach(row => {
            const theme = row[0];
            const count = row[1];

            tableBody.innerHTML += `
                <tr>
                    <td>${theme}</td>
                    <td>${count}</td>
                </tr>
            `;
        });

    } else {
        messageElement.textContent = "Error grouping data!";
    }
}
// Grouping artworks by theme
async function groupArtworkByThemeHavingMoreThanOneArtworks(event) {
    if (event) {
        event.preventDefault();
    }

    const response = await fetch('/groupArtworkByThemeMore', {
        method: 'GET'
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('groupResultMsg');

    if (responseData.success) {
        const result = responseData.result;

        messageElement.textContent = "The Grouping Result:";

        const tableHead = document.getElementById('groupArtworkByThemeMoreHead');
        const tableBody = document.getElementById('groupArtworkByThemeMoreBody');

        // Clear the table
        tableHead.innerHTML = "";
        tableBody.innerHTML = "";

        // Set the headers
        tableHead.innerHTML = `
            <th>Theme</th>
            <th>Number of Artworks</th>
        `;

        // Insert data
        result.forEach(row => {
            const theme = row[0];
            const count = row[1];

            tableBody.innerHTML += `
                <tr>
                    <td>${theme}</td>
                    <td>${count}</td>
                </tr>
            `;
        });

    } else {
        messageElement.textContent = "Error grouping data!";
    }
}

// 9. Nested aggregation with GROUP BY (Periods with above-average artwork count)
async function runNestedPeriodsQuery(event) {
    event.preventDefault();

    const head = document.getElementById('nestedPeriodHead');
    const body = document.getElementById('nestedPeriodBody');

    head.innerHTML = '';
    body.innerHTML = '';

    try {
        const resp = await fetch('/nested-periods', { method: 'GET' });
        const data = await resp.json();

        if (!data.success) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 2;
            td.textContent = `Error: ${data.error || 'query failed'}`;
            tr.appendChild(td);
            body.appendChild(tr);
            return;
        }

        const rows = data.data || [];

        // Headings：Period, Artwork Count
        ['Period', 'Artwork Count'].forEach(text => {
            const th = document.createElement('th');
            th.textContent = text;
            head.appendChild(th);
        });

        if (rows.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 2;
            td.textContent = 'No period has artwork count above the global average.';
            tr.appendChild(td);
            body.appendChild(tr);
            return;
        }

        // Fill the data
        rows.forEach(row => {
            const tr = document.createElement('tr');
            const p_name = row[0];
            const cnt = row[1];

            const td1 = document.createElement('td');
            td1.textContent = p_name;
            tr.appendChild(td1);

            const td2 = document.createElement('td');
            td2.textContent = cnt;
            tr.appendChild(td2);

            body.appendChild(tr);
        });

    } catch (e) {
        console.error(e);
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 2;
        td.textContent = 'Network or server error.';
        tr.appendChild(td);
        body.appendChild(tr);
    }
}

async function runDivision(event) {
    event.preventDefault();

    const resp = await fetch("/division-artwork-all-venues");
    const data = await resp.json();

    const tbody = document.getElementById("divisionBody");
    tbody.innerHTML = "";   // always clear old data

    // Error from backend
    if (!data.success) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 2;
        td.textContent = "Error: " + (data.error || "Unknown error");
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    // If empty
    if (!data.data || data.data.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 2;
        td.textContent = "No artworks were exhibited in ALL venues.";
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    // Not null
    data.data.forEach(row => {
        const tr = document.createElement("tr");

        row.forEach(col => {
            const td = document.createElement("td");
            td.textContent = col;
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });
}
// Updates names in the demotable.
async function updateNameDemotable(event) {
    event.preventDefault();

    const oldNameValue = document.getElementById('updateOldName').value;
    const newNameValue = document.getElementById('updateNewName').value;

    const response = await fetch('/update-name-demotable', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            oldName: oldNameValue,
            newName: newNameValue
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('updateNameResultMsg');

    if (responseData.success) {
        messageElement.textContent = "Name updated successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error updating name!";
    }
}


// Counts rows in the demotable.
// Modify the function accordingly if using different aggregate functions or procedures.
async function countDemotable() {
    const response = await fetch("/count-demotable", {
        method: 'GET'
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('countResultMsg');

    if (responseData.success) {
        const tupleCount = responseData.count;
        messageElement.textContent = `The number of tuples in demotable: ${tupleCount}`;
    } else {
        alert("Error in count demotable!");
    }
}



// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = function () {
    checkDbConnection();
    fetchTableData();
    // reset demotable
    const btnResetDemo = document.getElementById("resetDemotable");
    if (btnResetDemo) btnResetDemo.addEventListener("click", resetDemotable);

    // reset our table(artwork)
    const resetDB = document.getElementById("resetDatabaseBtn");
    if (resetDB) resetDB.addEventListener("click", resetDatabase);

    // insert demotable
    const formInsertDemo = document.getElementById("insertDemotable");
    if (formInsertDemo) formInsertDemo.addEventListener("submit", insertDemotable);

    // update demotable name
    const formUpdateDemo = document.getElementById("updateNameDemotable");
    if (formUpdateDemo) formUpdateDemo.addEventListener("submit", updateNameDemotable);

    // delete artwork
    const deleteForm = document.getElementById("deleteArtwork");
    if (deleteForm) deleteForm.addEventListener("submit", deleteArtwork);

    // load options for delete
    if (typeof loadDeleteArtworkOptions === "function") loadDeleteArtworkOptions();

    // select period
    const selectPeriodForm = document.getElementById("selectPeriodForm");
    if (selectPeriodForm) selectPeriodForm.addEventListener("submit", selectPeriod);

    // projection
    const projForm = document.getElementById("projectPhotographForm");
    if (projForm) projForm.addEventListener("submit", projectPhotograph);

    // join
    const joinForm = document.getElementById("joinArtworkArtistForm");
    if (joinForm) joinForm.addEventListener("submit", joinArtworkArtist);

    // division
    const divisionForm = document.getElementById("divisionForm");
    if (divisionForm) divisionForm.addEventListener("submit", runDivision);

    // nested aggregation
    const nestedForm = document.getElementById("nestedAggForm");
    if (nestedForm) nestedForm.addEventListener("submit", runNestedPeriodsQuery);

    // insert artwork
    const formInsertArtwork = document.getElementById("insertArtwork");
    if (formInsertArtwork) formInsertArtwork.addEventListener("submit", insertArtwork);

    // update artwork
    const formUpdateArtwork = document.getElementById("updateArtwork");
    if (formUpdateArtwork) formUpdateArtwork.addEventListener("submit", updateArtwork);
};

// General function to refresh the displayed table data. 
// You can invoke this after any table-modifying operation to keep consistency.
function fetchTableData() {
    fetchAndDisplayUsers();
}
