const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));


// DATABASE CONNECTION
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'digital_memory_system'
});

db.connect((err) => {

    if (err) {
        console.log('Database connection failed');
        console.log(err);
    } else {
        console.log('Connected to MySQL');
        db.query('ALTER TABLE memories MODIFY image_url LONGTEXT', (alterErr) => {
            if (alterErr) {
                console.log('Could not update image_url column:', alterErr.message);
            }
        });
        db.query('ALTER TABLE memories ADD media_type VARCHAR(20)', (alterErr) => {
            if (alterErr && alterErr.code !== 'ER_DUP_FIELDNAME') {
                console.log('Could not add media_type column:', alterErr.message);
            }
        });
    }

});


// HOME ROUTE
app.get('/', (req, res) => {
    res.send('Digital Memory API Running');
});


// GET MEMORIES
app.get('/memories', (req, res) => {

    db.query('SELECT * FROM memories', (err, result) => {

        if (err) {
            console.log(err);

            return res.json({
                success: false,
                error: err.message
            });
        }

        res.json(result);

    });

});


// ADD MEMORY
app.post('/add-memory', (req, res) => {

    const {
        title,
        description,
        memory_date,
        category,
        mood,
        image_url,
        media_type
    } = req.body;

    const sql = `
        INSERT INTO memories
        (title, description, memory_date, category, mood, image_url, media_type)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [title, description, memory_date, category, mood, image_url, media_type],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false,
                    error: err.message
                });

            }

            res.json({
                success: true,
                message: 'Memory Added Successfully'
            });

        }
    );

});


// SERVER
app.listen(4000, () => {
    console.log('Server running on port 4000');
});
