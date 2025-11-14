import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import Dashboard from "./pages/UserDashboard";
import Rooms from "./pages/Rooms";
import Bookings from "./pages/Bookings";
import AdminBooking from "./pages/AdminBookingView";
import AppLayout from "./layouts/AppLayout";
import BookRoom from "./pages/BookRoom";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<AppLayout />}>
          <Route path="user/bookings" element={<Bookings />} />
          <Route path="user/book" element={<BookRoom />} />
          <Route path="user/dashboard" element={<Dashboard />} />
          <Route path="admin/rooms" element={<Rooms />} />
          <Route path="admin/bookings" element={<AdminBooking />} />
          <Route path="admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Routes>
      
    </Router>
  );
}

export default App;
