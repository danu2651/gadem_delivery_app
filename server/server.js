const express = require("express");
const cors = require("cors");
const pool = require("./db");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// This tells the server to serve your HTML/CSS/Images from the public folder
app.use(express.static(path.join(__dirname, "../public")));

// 1. Student: Get Menu
app.get("/api/menu", async (req, res) => {
  try {
    const allItems = await pool.query(
      "SELECT * FROM menu_items ORDER BY id ASC",
    );
    res.json(allItems.rows);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

// 2. Student: Place Order
app.post("/api/orders", async (req, res) => {
  try {
    const { customer_name, dorm_block, phone_number, item_id } = req.body;
    const newOrder = await pool.query(
      "INSERT INTO orders (customer_name, dorm_block, phone_number, item_id) VALUES ($1, $2, $3, $4) RETURNING *",
      [customer_name, dorm_block, phone_number, item_id],
    );
    res.json(newOrder.rows[0]);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

// 3. Admin: See Orders
app.get("/api/admin/orders", async (req, res) => {
  try {
    const orders = await pool.query(
      "SELECT * FROM orders ORDER BY created_at DESC",
    );
    res.json(orders.rows);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// 4. Admin: Add New Food
app.post("/api/admin/menu", async (req, res) => {
  try {
    const { name, description, price, image_url, category } = req.body;
    const newItem = await pool.query(
      "INSERT INTO menu_items (name, description, price, image_url, category) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [name, description, price, image_url, category],
    );
    res.json(newItem.rows[0]);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// 5. Admin: DELETE a menu item (NEW)
app.delete("/api/admin/menu/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM menu_items WHERE id = $1", [id]);
    res.json({ message: "Item deleted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

app.listen(PORT, () => console.log(`GADEM Server: http://localhost:${PORT}`));
