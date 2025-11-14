import React, { useEffect, useState } from "react";
import { Card, Row, Col, Spin } from "antd";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { parse, startOfWeek, getDay, format } from "date-fns";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import api, { csrf } from "../services/api";

const locales = { "en-US": require("date-fns/locale/en-US") };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});

const UserDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    api.get("/user/dashboard-stats").then((res) => {
      setStats(res.data);

      // Convert bookings → calendar events
      const formatted = res.data.weekly_bookings.map((b) => ({
        id: b.id,
        title: `${b.room.name} (${b.status})`,
        start: new Date(b.from_datetime),
        end: new Date(b.to_datetime),
        allDay: false,
        resource: b
      }));
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);
 
      const filtered = formatted.filter(
        (ev) => ev.start >= weekStart && ev.start < weekEnd
      );
      setEvents(formatted);
      setLoading(false);
    });
  }, []);
  useEffect(() => {
     // Filter for current week
     const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
     const weekEnd = new Date(weekStart);
     weekEnd.setDate(weekStart.getDate() + 7);

     const filtered = events.filter(
       (ev) => ev.start >= weekStart && ev.start < weekEnd
     );

     setEvents(filtered);
  }, [currentDate]);

  if (loading) return <Spin size="large" style={{ marginTop: 200, marginLeft: "45%" }} />;

  return (
    <div>
      <h2>User Dashboard</h2>

      {/* CARDS */}
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={6}>
          <Card title="Total Bookings">
            <h2>{stats.total}</h2>
          </Card>
        </Col>

        <Col span={6}>
          <Card title="Upcoming Bookings">
            <h2>{stats.upcoming}</h2>
          </Card>
        </Col>

        <Col span={6}>
          <Card title="Upcoming Confirmed Bookings">
            <h2>{stats.confirmed_upcoming}</h2>
          </Card>
        </Col>

        <Col span={6}>
          <Card title="Rooms Used">
            <h2>{stats.rooms_used}</h2>
          </Card>
        </Col>
      </Row>

      {/* WEEKLY CALENDAR */}
      <Card title="Your Bookings This Week">
        <Calendar
          localizer={localizer}
          events={events}
          onNavigate={(newDate) => setCurrentDate(newDate)}
          defaultView="week"
          views={["week"]}
          min={new Date(1970, 1, 1, 9, 0)}
          max={new Date(1970, 1, 1, 19, 0)}
          style={{ height: 500 }}
          eventPropGetter={(event) => {
            let bg = "#4096ff"; // default
            if (event.resource.status === "confirmed") bg = "#52c41a"; // green
            if (event.resource.status === "booked") bg = "#faad14"; // orange
            if (event.resource.status === "cancelled") bg = "#ff4d4f"; // red

            return { style: { backgroundColor: bg, color: "white" } };
          }}
        />
      </Card>
    </div>
  );
};

export default UserDashboard;
