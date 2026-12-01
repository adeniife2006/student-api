const express = require('express');
const pool = require('./db')
const app = express();
const port = 3003;
const cors = require('cors');

app.use(cors());
app.use(express.json());

app.get('/test', (req, res) => {
    res.send('GET route is working!');
});

app.get('/api/students', async (req, res) => {

    try {
        const result = await pool.query(
            'SELECT * FROM students'
        );

        res.status(200).json({
            message: "Students retrieved successfully!",
            students: result.rows
        });

    } catch (error) {
        console.error("GET students error:", error);

        res.status(500).json({
            error: error.message
        });
    }

});

app.post('/api/students',async (req,res) => {
    const {name, email, studentId, course, mealPlan} = req.body;

    if (!name || !email || !studentId || !course || !mealPlan){
        return res.status(400).json({
            error: 'All the fields are required'});
    }
    try{
        const result = await pool.query(
            `INSERT INTO students (name, email, student_id, course, meal_plan)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [name, email, studentId, course, mealPlan]
        );
        res.status(201).json({
            message: "Student Registers Successfully!",
            student: result.rows[0]
        })
    } catch (error) {
        if(error === '23505'){
            return res.status(401).json({
                error: "Email or StudentID already exists"
            })
        }
        res.status(500).json({error: error.message})
    }
});

app.put('/api/students/:studentId', async (req, res) => {

    const { studentId } = req.params;
    const { name, email, course, mealPlan } = req.body;

    if (!name || !email || !course || !mealPlan) {
        return res.status(400).json({
            error: "All fields are required"
        });
    }
    try {
        const result = await pool.query(
            `UPDATE students
             SET name = $1,
                 email = $2,
                 course = $3,
                 meal_plan = $4
             WHERE student_id = $5
             RETURNING *`,
            [name, email, course, mealPlan, studentId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Student not found"
            });
        }
        res.status(200).json({
            message: "Student updated successfully!",
            student: result.rows[0]
        });
    } catch (error) {
        console.error("UPDATE student error:", error);
        if (error.code === '23505') {
            return res.status(409).json({
                error: "Email or Student ID already exists"
            });
        }
        res.status(500).json({
            error: error.message
        });
    }

});

app.delete('/api/students/:studentId', async (req, res) => {

    const { studentId } = req.params;

    try {
        const result = await pool.query(
            `DELETE FROM students
             WHERE student_id = $1
             RETURNING *`,
            [studentId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Student not found"
            });
        }
        res.status(200).json({
            message: "Student deleted successfully!",
            student: result.rows[0]
        });
    } catch (error) {
        console.error("DELETE student error:", error);
        res.status(500).json({
            error: error.message
        });

    }

});


app.listen(port, () => {
    console.log(`Server is running on https://localhost:${port}`);
})