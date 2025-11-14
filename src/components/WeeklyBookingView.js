import React, { useEffect, useState } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { parse, startOfWeek, getDay, format } from "date-fns";
import api from "../services/api";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import "react-big-calendar/lib/css/react-big-calendar.css";
import CustomToolbar from "./CustomToolbar";

const locales = { "en-US": require("date-fns/locale/en-US") };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});

const WeeklyBookingView = () => {
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, [currentDate]);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const formatted = res.data.map((b) => ({
        id: b.id,
        title: `${b.room.name} (${b.status})`,
        start: new Date(b.from_datetime),
        end: new Date(b.to_datetime),
        status: b.status.toLowerCase(),
      }));
      const data = formatted.filter(
        (b) => b.status !== "rejected" 
      );
      // Filter for current week
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);

      const filtered = data.filter(
        (ev) => ev.start >= weekStart && ev.start < weekEnd
      );

      setEvents(filtered);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    }
  };

  // Restrict hours 9AM – 6PM
  const minTime = new Date();
  minTime.setHours(9, 0, 0);
  const maxTime = new Date();
  maxTime.setHours(19, 0, 0);

  // Colors based on booking status
  const eventStyleGetter = (event) => {
    let backgroundColor = "#808080";

    if (event.status === "confirmed") backgroundColor = "#4CAF50";
    else if (event.status === "cancelled") backgroundColor = "#F44336";
    else if (event.status === "booked") backgroundColor = "#FF9800";

    return {
      style: {
        backgroundColor,
        borderRadius: "6px",
        opacity: 0.9,
        color: "white",
        border: "none",
        display: "block",
      },
    };
  };

  // Event click ➜ open bookings page
  const handleSelectEvent = (event) => {
    navigate(`/admin/bookings`);
  };

  // Week navigation
  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const goToPrevWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToThisWeek = () => {
    setCurrentDate(new Date());
  };

  return (
    <div
      style={{
        height: "650px",
        background: "#fff",
        padding: "16px",
        borderRadius: "10px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      }}
    >
      {/* WEEK CONTROLS */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
          alignItems: "center",
        }}
      >
        
      </div>

      {/* CALENDAR */}
      <Calendar
        localizer={localizer}
        date={currentDate}
        onNavigate={(newDate) => setCurrentDate(newDate)}
        events={events}
        defaultView="week"
        views={["week"]}
        step={30}
        timeslots={2}
        min={minTime}
        max={maxTime}
        style={{ height: 550 }}
        eventPropGetter={eventStyleGetter}
        onSelectEvent={handleSelectEvent}
      />
    </div>
  );
};

export default WeeklyBookingView;
