import { useEffect, useState } from "react";
import "./App.css";

const timings = ["10:00 AM", "1:30 PM", "4:30 PM", "7:30 PM"];

const api = async (url, options) => {
const r = await fetch(`https://moviebook-rzzz.onrender.com${url}`, options);  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.message || "Server not connected");
  return data;
};

function Poster({ movie }) {
  const [broken, setBroken] = useState(false);
  return broken
    ? <div className={`poster p${movie.id}`}>{movie.name}</div>
    : <img className="poster" src={movie.image} alt={movie.name} onError={() => setBroken(true)} />;
}

function Movies({ movies, onPick }) {
  return (
    <>
      <header className="hero">
  <h1>Your favourite cinema,<br /><span>tickets in one click.</span></h1>
  <p>Pick a movie, grab your seats and get your popcorn ready!</p>
</header>
      <h2>Now Showing</h2>
      <div className="grid">
        {movies.map((m) => (
          <article key={m.id}>
            <Poster movie={m} />
            <h3>{m.name}</h3>
            <p>{m.genre} · ₹{m.price}</p>
            <button className="primary" onClick={() => onPick(m)}>Book Now</button>
          </article>
        ))}
      </div>
    </>
  );
}

function Booking({ movie, onDone }) {
  const [time, setTime] = useState(timings[0]);
  const [taken, setTaken] = useState([]);
  const [seats, setSeats] = useState([]);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    api(`/api/seats?movieId=${movie.id}&time=${encodeURIComponent(time)}`);

  useEffect(() => {
    let current = true;
    setTaken([]);
    setSeats([]);
    load().then((d) => current && setTaken(d)).catch((e) => setMsg(e.message));
    return () => { current = false; };
  }, [time]);

  const toggle = (s) =>
    setSeats((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  const confirm = async () => {
    setSaving(true);
    setMsg("");
    try {
      await api("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId: movie.id, time, seats }),
      });
      onDone();
    } catch (e) {
      setMsg(e.message);
      setSeats([]);
      load().then(setTaken).catch(() => {});
      setSaving(false);
    }
  };

  return (
    <div className="booking">
      <div className="head">
        <Poster movie={movie} />
        <div><h2>{movie.name}</h2><p>{movie.genre} · ₹{movie.price}</p></div>
      </div>
      <div className="times">
        {timings.map((t) => (
          <button key={t} disabled={saving} className={t === time ? "primary" : ""} onClick={() => setTime(t)}>{t}</button>
        ))}
      </div>
      <div className="screen">SCREEN</div>
      {["A", "B", "C", "D", "E"].map((row) => (
        <div className="row" key={row}>
          <span>{row}</span>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
            const s = row + n;
            return (
              <button key={s} disabled={taken.includes(s)}
                className={seats.includes(s) ? "seat primary" : "seat"}
                onClick={() => toggle(s)}>{n}</button>
            );
          })}
        </div>
      ))}
      <div className="summary">
        <p>Seats: {seats.join(", ") || "None"}</p>
        <h2>₹{seats.length * movie.price}</h2>
      </div>
      {msg && <p className="error">{msg}</p>}
      <button className="primary" disabled={!seats.length || saving} onClick={confirm}>
        {saving ? "Booking..." : "Confirm Booking"}
      </button>
    </div>
  );
}

function History() {
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    api("/api/bookings").then(setList).catch((e) => setMsg(e.message));
  }, []);

  if (msg) return <p className="error">{msg}</p>;
  if (!list) return <p>Loading...</p>;
  return (
    <div className="booking">
      <h2>Booking History</h2>
      {!list.length && <p>No booking yet.</p>}
      {list.map((b) => (
        <div className="ticket" key={b._id}>
          <div>
            <h3>{b.movieName || "Movie"}</h3>
            <p>{b.time} · Seats {b.seats.join(", ")}</p>
            <small>MB{b._id.slice(-6).toUpperCase()} · {new Date(b.createdAt).toLocaleString("en-IN")}</small>
          </div>
          <h2>₹{b.total}</h2>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("movies");
  const [movies, setMovies] = useState([]);
  const [movie, setMovie] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/movies").then(setMovies).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <nav>
        <b>🎬 Movie<span>Book</span></b>
        <div>
          <button className={page === "movies" ? "on" : ""} onClick={() => setPage("movies")}>Movies</button>
          <button className={page === "history" ? "on" : ""} onClick={() => setPage("history")}>My Bookings</button>
        </div>
      </nav>
      <main>
        {error && <p className="error">{error}</p>}
        {page === "movies" && <Movies movies={movies} onPick={(m) => { setMovie(m); setPage("book"); }} />}
        {page === "book" && <Booking movie={movie} onDone={() => setPage("history")} />}
        {page === "history" && <History />}
      </main>
      <footer>© 2026 MovieBook 🍿</footer>
    </>
  );
}