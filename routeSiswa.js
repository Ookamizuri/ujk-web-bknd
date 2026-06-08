import express from 'express';
import mysql from 'mysql2/promise'; //promise based sql wrapper

const router = express.Router();

//database connection pool
const db = mysql.createPool({
   host: 'localhost',
   user: 'root',
   password: '12345',
   database: 'sekolah',
   dateStrings: true
});

// GET all siswa
router.get('/', async (req, res) => {
   try {
      // SQL query to get all rows
      const [rows] = await db.query('SELECT * FROM siswa');
      res.json(rows);
   } catch (error) {
      res.status(500).send(error.message);
   }
});

// POST new siswa
router.post('/', async (req, res) => {
   try {
      const { nama, alamat, tgl, jurusan } = req.body; 

      const cleanDate = tgl ? tgl.split('T')[0] : null; 

      const sql = 'INSERT INTO siswa (nama, alamat, tgl, jurusan) VALUES (?, ?, ?, ?)';
      
      await db.query(sql, [nama, alamat, cleanDate, jurusan]);

      res.send(`${nama} has been successfully saved to the Database.`);
   } catch (error) {
      res.status(500).send(error.message);
   }
});

// GET siswa by ID
router.get('/:id', async (req, res) => {
   try {
      const { id } = req.params;
      const [rows] = await db.query('SELECT * FROM siswa WHERE id = ?', [id]);
      
      if (rows.length === 0) {
         return res.status(404).send(`Siswa with ID ${id} not found`);
      }
      res.json(rows[0]);
   } catch (error) {
      res.status(500).send(error.message);
   }
});

// DELETE siswa by ID
router.delete('/:id', async (req, res) => {
   try {
      const { id } = req.params;
      const [result] = await db.query('DELETE FROM siswa WHERE id = ?', [id]);

      if (result.affectedRows === 0) {
         return res.status(404).send(`Siswa with ID ${id} not found`);
      }
      res.send(`Siswa with ID ${id} deleted successfully from database`);
   } catch (error) {
      res.status(500).send(error.message);
   }
});

// PUT/PATCH siswa by ID
router.put('/:id', async (req, res) => {
   try {
      const { id } = req.params;

      const nama = req.body.nama !== undefined ? req.body.nama : null;
      const alamat = req.body.alamat !== undefined ? req.body.alamat : null;
      const jurusan = req.body.jurusan !== undefined ? req.body.jurusan : null;
      
      let cleanDate = null;
      if (req.body.tgl) {

         cleanDate = req.body.tgl.split('T')[0]; 
      }

      const sql = `
         UPDATE siswa 
         SET nama = COALESCE(?, nama), 
             alamat = COALESCE(?, alamat), 
             tgl = COALESCE(?, tgl), 
             jurusan = COALESCE(?, jurusan) 
         WHERE id = ?`;
         
      // 4. Execute query with cleaned variables
      const [result] = await db.query(sql, [nama, alamat, cleanDate, jurusan, id]);

      if (result.affectedRows === 0) {
         return res.status(404).send(`Siswa with ID ${id} not found`);
      }
      
      res.send(`Siswa with the ID ${id} has been permanently updated`);
   } catch (error) {
      res.status(500).send(error.message);
   }
});

export default router;