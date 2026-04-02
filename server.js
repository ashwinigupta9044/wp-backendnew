const express = require("express");
const cors = require("cors");
const Razorpay = require("razorpay");
const crypto = require("crypto");

const app = express();
app.use(cors());
app.use(express.json());

// 🧠 Fake DB
let users = [];

// 🔐 Razorpay setup
const razorpay = new Razorpay({
  key_id: "YOUR_KEY_ID",
  key_secret: "YOUR_SECRET",
});

// 🔐 Signup
app.post("/signup", (req, res) => {
  const { email, password } = req.body;

  const user = { id: Date.now(), email, password, plan: "free" };
  users.push(user);

  res.json({ message: "Signup success" });
});

// 🔐 Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return res.json({ message: "Invalid credentials" });
  }

  res.json({
    token: "fake-token",
    plan: user.plan,
    userId: user.id,
  });
});

// 💳 CREATE ORDER (🔥 ADD THIS)
app.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    const order = await razorpay.orders.create({
      amount: amount,
      currency: "INR",
    });

    res.json(order);
  } catch (err) {
    console.log(err);
    res.status(500).send("Error creating order");
  }
});

// 🔐 VERIFY PAYMENT (🔥 ADD THIS)
app.post("/verify-payment", (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac("sha256", "YOUR_SECRET")
    .update(body)
    .digest("hex");

  if (expectedSignature === razorpay_signature) {
    return res.json({ success: true });
  } else {
    return res.json({ success: false });
  }
});

// 💳 Upgrade (optional old)
app.post("/upgrade", (req, res) => {
  const { userId } = req.body;

  const user = users.find((u) => u.id == userId);
  if (user) {
    user.plan = "premium";
  }

  res.json({ message: "Upgraded to premium" });
});

app.listen(5000, () => console.log("Server running on 5000"));