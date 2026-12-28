
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const TIMINGS = ["10:00 AM", "1:30 PM", "4:30 PM", "7:30 PM"];

const movies = [
  { id: 1, name: "Leo", genre: "Action Thriller", price: 180, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjV-E-9fkCHqwUntVvj283Ypqs7kykUmHliVBNd6-Jlw&s=10" },
  { id: 2, name: "Jailer", genre: "Action Comedy", price: 190, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKbBAgGBJzFkvZdJ-utIn4xostu6y_eUCaODrd3841Xg&s=10" },
  { id: 3, name: "Vikram", genre: "Action", price: 170, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNfDKloiZ2KXZM5_WJZw152lFC-DVER1oC6xcIfFyQIA&s=10" },
  { id: 4, name: "Maharaja", genre: "Thriller", price: 150, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRO6gm4n99ZJolHj54FSGg2Lt5h58DoNmcou4EBAqF6Qg&s=10" },
  { id: 5, name: "Amaran", genre: "War Drama", price: 160, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuJAGVnum3lu5Og6JTBj6SOMLciiNvAwUur30lWVfNTA&s" },
];

const Movie = mongoose.model("Movie", new mongoose.Schema({
  id: { type: Number, unique: true },
  name: String,
  genre: String,
  price: Number,
  image: String,
}));

const schema = new mongoose.Schema({
  movieId: Number,
  movieName: String,
  time: String,
  seats: [String],
  total: Number,
}, { timestamps: true });

schema.index({ movieId: 1, time: 1, seats: 1 }, { unique: true });

const Booking = mongoose.model("Booking", schema);

const app = express();

// CORS configuration
app.use(cors({
  origin: [
    "https://moviebook-sand.vercel.app/"
  ]
}));

app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("Movie Booking API is running!");
});

// Get movies
app.get("/api/movies", async (req, res) => {
  res.json(await Movie.find().sort({ id: 1 }));
});

// Get booked seats
app.get("/api/seats", async (req, res) => {
  const list = await Booking.find({
    movieId: Number(req.query.movieId),
    time: String(req.query.time)
  });
  res.json(list.flatMap((b) => b.seats));
});

// Get bookings
app.get("/api/bookings", async (req, res) => {
  res.json(await Booking.find().sort({ createdAt: -1 }));
});

// Create booking
app.post("/api/bookings", async (req, res) => {
  const { movieId, time, seats } = req.body || {};

  const movie = movies.find((m) => m.id === Number(movieId));

  const valid = Array.isArray(seats) &&
    seats.length > 0 &&
    seats.every((s) => /^[A-E][1-8]$/.test(s)) &&
    new Set(seats).size === seats.length;

  if (!movie || !TIMINGS.includes(time) || !valid) {
    return res.status(400).json({ message: "Invalid booking" });
  }

  try {
    res.status(201).json(await Booking.create({
      movieId: movie.id,
      movieName: movie.name,
      time,
      seats,
      total: seats.length * movie.price,
    }));
  } catch (err) {
    if (err.code !== 11000) {
      return res.status(500).json({ message: "Server error" });
    }
    res.status(409).json({ message: "Seat already booked" });
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  await Booking.init();

  await Movie.deleteMany({
    id: { $nin: movies.map((m) => m.id) }
  });

  for (const m of movies) {
    await Movie.updateOne({ id: m.id }, m, { upsert: true });
  }

  const port = process.env.PORT || 5000;

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});
