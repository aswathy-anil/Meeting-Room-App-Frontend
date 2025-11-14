import React, { useEffect, useState } from "react";
import { Form, Select, DatePicker, TimePicker, Button, message, Table, Card,Row,Col ,Badge, Calendar} from "antd";
import dayjs from "dayjs";
import api, { csrf } from "../services/api";
const { Meta } = Card;

const { Option } = Select;

const Bookings = () => {
  const [rooms, setRooms] = useState([]);
  const [roomData, setRoomData] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form] = Form.useForm();

  const statusColor = {
    booked: "warning",
    cancelled: "error",
    confirmed: "success",
  };

  // Disable hours outside 9AM - 6PM
  const disabledHours = () => {
    const hours = [];
    for (let i = 0; i < 24; i++) {
      if (i < 9 || i > 17) {
        hours.push(i);
      }
    }
    return hours;
  };

  // Fetch rooms
  useEffect(() => {
    api.get("/rooms").then((res) => setRooms(res.data));
    fetchBookings();
  }, []);

  const fetchBookings = () => {
    api.get("/bookings").then((res) => setBookings(res.data));
  };

  const handleRoomChange = async (roomId) => {
    const res = await api.get(`/rooms/${roomId}`);
    setRoomData(res.data);

  }

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const from_datetime = dayjs(values.date)
        .hour(values.from_time.hour())
        .minute(values.from_time.minute())
        .format("YYYY-MM-DD HH:mm:ss");

      const to_datetime = dayjs(values.date)
        .hour(values.to_time.hour())
        .minute(values.to_time.minute())
        .format("YYYY-MM-DD HH:mm:ss");

      await api.post("/bookings", {
        room_id: values.room,
        from_datetime,
        to_datetime,
      });

      message.success("Booking created successfully!");
      form.resetFields();
      fetchBookings();
    } catch (error) {
      message.error(error.response?.data?.message || "Error creating booking");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "Room",
      dataIndex: ["room", "name"],
      key: "room",
    },
    {
      title: "From",
      dataIndex: "from_datetime",
      key: "from",
    },
    {
      title: "To",
      dataIndex: "to_datetime",
      key: "to",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      
      <h2 style={{ marginTop: 30 }}>My Bookings</h2>
      {/* <Calendar dateCellRender={dateCellRender} /> */}
      <Table columns={columns} dataSource={bookings} rowKey="id" />
    </div>
  );
};

export default Bookings;
