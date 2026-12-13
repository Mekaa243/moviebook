
import React, { useState } from "react";
import "./App.css";

const movies = [
  {
    id: 1,
    name: "Scene",
    genre: "Action | Sci-Fi",
    price: 180,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQncOR3llj_O4hoMV8VqqN7zUhjiIIRFDuZKyr06vi_g&s=10",
  },
  {
    id: 2,
    name: "Sathyavan savithri",
    genre: "Drama | Thriller",
    price: 150,
    image: "https://m.media-amazon.com/images/M/MV5BZjg1OGQzMDUtZmExOS00YTY1LTk0MmItYmZmMDQ4YzY4YTMxXkEyXkFqcGc@._V1_.jpg",
  },
  {
    id: 3,
    name: "Train",
    genre: "Action | Thriller",
    price: 120,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_OKC73w2yB1uGyG0hC2mw7EDZLHX1EAG1aX72uXH9V5cZ4NX0XoNxMkTo&s=10",
  },
];

const timings = ["10:00 AM", "1:30 PM", "4:30 PM", "7:30 PM"];

function App() {
  const [movie, setMovie] = useState(movies[0]);
  const [time, setTime] = useState("10:00 AM");
  const [seats, setSeats] = useState([]);
  const [booking, setBooking] = useState(false);

  const seatPrice = movie.price;
  const total = seats.length * seatPrice;

  const toggleSeat = (seat) => {
    setSeats((prev) =>
      prev.includes(seat)
        ? prev.filter((s) => s !== seat)
        : [...prev, seat]
    );
  };

  const confirmBooking = () => {
    if (seats.length === 0) {
      alert("Please select at least one seat!");
      return;
    }
    setBooking(true);
  };

  const resetBooking = () => {
    setSeats([]);
    setBooking(false);
  };

  return (
    <div className="app">
      <nav className="navbar">
        <h2>🎬 Movie<span>Book</span></h2>
        <p>Book your favourite movie tickets</p>
      </nav>

      <main>
        <section className="hero">
          <div>
            <h1>Movies. Popcorn. Memories.</h1>
            <p>Choose your movie and book your perfect seat!</p>
          </div>
        </section>

        <section className="section">
          <h2>Now Showing</h2>
          <div className="movie-grid">
            {movies.map((m) => (
              <div
                className={`movie-card ${
                  movie.id === m.id ? "active" : ""
                }`}
                key={m.id}
                onClick={() => {
                  setMovie(m);
                  setSeats([]);
                  setBooking(false);
                }}
              >
                <img src={m.image} alt={m.name} />
                <div className="movie-info">
                  <h3>{m.name}</h3>
                  <p>{m.genre}</p>
                  <h4>₹{m.price} / ticket</h4>
                  <button>Book Now</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section booking-section">
          <h2>Book Your Tickets</h2>

          <h3>{movie.name}</h3>

          <h4>Select Showtime</h4>
          <div className="timings">
            {timings.map((t) => (
              <button
                key={t}
                className={time === t ? "selected" : ""}
                onClick={() => {
                  setTime(t);
                  setSeats([]);
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <h4>Select Your Seats</h4>
          <div className="screen">SCREEN THIS WAY</div>

          <div className="seat-layout">
            {["A", "B", "C", "D", "E"].map((row) => (
              <div className="seat-row" key={row}>
                <span>{row}</span>
                {Array.from({ length: 8 }, (_, i) => {
                  const seat = `${row}${i + 1}`;
                  const reserved = ["A3", "B5", "C2", "D7"].includes(seat);

                  return (
                    <button
                      key={seat}
                      disabled={reserved}
                      className={`seat ${
                        reserved ? "reserved" :
                        seats.includes(seat) ? "chosen" : ""
                      }`}
                      onClick={() => toggleSeat(seat)}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="legend">
            <span>🟩 Available</span>
            <span>🟥 Selected</span>
            <span>⬜ Reserved</span>
          </div>

          <div className="summary">
            <div>
              <p>Selected Seats</p>
              <h3>{seats.length ? seats.join(", ") : "None"}</h3>
            </div>
            <div>
              <p>Total Amount</p>
              <h2>₹{total}</h2>
            </div>
          </div>

          <button className="confirm-btn" onClick={confirmBooking}>
            Confirm Booking
          </button>
        </section>

        {booking && (
          <div className="confirmation">
            <div className="ticket">
              <h1>🎉 Booking Confirmed!</h1>
              <p>Your movie tickets are booked successfully.</p>
              <hr />
              <h2>{movie.name}</h2>
              <p>Show Time: {time}</p>
              <p>Seats: {seats.join(", ")}</p>
              <h2>Total: ₹{total}</h2>
              <p>Booking ID: MB{Date.now().toString().slice(-6)}</p>
              <button onClick={resetBooking}>
                Book Another Movie
              </button>
            </div>
          </div>
        )}
      </main>

      <footer>
        © 2026 MovieBook | Enjoy Your Movie 🍿
      </footer>
    </div>
  );
}

export default App;
