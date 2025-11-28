const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
require("dotenv").config();
const app = express();


app.use(express.json());
// aktifkan cors untuk semua origin
app.use(cors());

// koneksi ke MySQL remote
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

// READ (semua siswa)
app.get("/siswa", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM siswa");
  res.json(rows);
});

// READ (siswa by id)
app.get("/siswa/:id", async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query("SELECT * FROM siswa WHERE id_siswa = ?", [id]);

  if (rows.length === 0) {
    return res.status(404).json({ message: "Siswa not found" });
  }

  res.json(rows[0]);
});

// CREATE
app.post("/siswa", async (req, res) => {
  const { nama_siswa, email_siswa, alamat_siswa } = req.body;
  const [result] = await pool.query(
    "INSERT INTO siswa (nama_siswa, email_siswa, alamat_siswa) VALUES (?, ?, ?)",
    [nama_siswa, email_siswa, alamat_siswa]
  );
  res.json({ id_siswa: result.insertId, nama_siswa, email_siswa, alamat_siswa });
});

// UPDATE
app.put("/siswa/:id", async (req, res) => {
  const { id } = req.params;
  const { nama_siswa, email_siswa, alamat_siswa } = req.body;
  await pool.query(
    "UPDATE siswa SET nama_siswa=?, email_siswa=?, alamat_siswa=? WHERE id_siswa=?",
    [nama_siswa, email_siswa, alamat_siswa, id]
  );
  res.json({ message: "Siswa updated" });
});

// DELETE
app.delete("/siswa/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM siswa WHERE id_siswa=?", [id]);
  res.json({ message: "Siswa deleted" });
});

// listen ke semua IP (VPS)
app.listen(3000, "0.0.0.0", () => console.log("API running on http://0.0.0.0:3000"));
