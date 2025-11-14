import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Input, Select, DatePicker, message, Popconfirm,Tooltip } from "antd";
import dayjs from "dayjs";
import api, { csrf } from "../services/api";
import {
    EditOutlined,
    CheckSquareOutlined ,
    CloseSquareOutlined
  } from "@ant-design/icons";

const { RangePicker } = DatePicker;
const statusColor = { booked: "warning", confirmed: "success", cancelled: "error" };

const AdminBookingView = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form] = Form.useForm();
  const [editingBooking, setEditingBooking] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const [loadingId, setLoadingId] = useState(null);

  useEffect(() => {
    fetchBookings();
    fetchRooms();
  }, []);

  const fetchBookings = async () => {
    const res = await api.get("/bookings");
    setBookings(res.data);
  };

  const fetchRooms = async () => {
    const res = await api.get("/rooms");
    setRooms(res.data);
  };

  const openModal = (booking = null) => {
    if (booking) {
      form.setFieldsValue({
        user: booking.user_id,
        room: booking.room_id,
        range: [dayjs(booking.from_datetime), dayjs(booking.to_datetime)],
      });
      setEditingBooking(booking);
    } else {
      form.resetFields();
      setEditingBooking(null);
    }
    setModalVisible(true);
  };

  const handleFormSubmit = async (values) => {
    const payload = {
      user_id: values.user,
      room_id: values.room,
      from_datetime: values.range[0].toISOString(),
      to_datetime: values.range[1].toISOString(),
    };

    try {
      if (editingBooking) {
        await api.put(`/bookings/${editingBooking.id}`, payload);
        messageApi.open({
            type: 'success',
            content: "Booking Updated.",
          });
      } else {
        await api.post("/bookings", payload);
        messageApi.open({
            type: 'success',
            content: "Booking Updated.",
          });
      }
      setModalVisible(false);
      fetchBookings();
    } catch (err) {
      console.error(err);
      messageApi.open({
        type: 'error',
        content: "Error saving booking.",
      });
    }
  };

  const handleDelete = async (booking) => {
    try {
      await api.delete(`/bookings/${booking.id}`);
      message.success("Booking deleted!");
      fetchBookings();
    } catch (err) {
      console.error(err);
      message.error("Error deleting booking.");
    }
  };

  const handleStatusChange = async (booking, status) => {
    setLoadingId(booking.id); 
    try {
      await api.post(`/bookings/${booking.id}/${ status }`, );
      messageApi.open({
        type: 'success',
        content: `${status} booking.`,
      });
      fetchBookings();
    } catch (err) {
      console.error(err);
      messageApi.open({
        type: 'error',
        content: `Failed ${status} booking`,
      });
    }
    setLoadingId(null);
  };

  const columns = [
    { title: "User", dataIndex: ["user", "name"], key: "user" },
    { title: "Room", dataIndex: ["room", "name"], key: "room" },
    { title: "From", dataIndex: "from_datetime", key: "from", render: (text) => dayjs(text).format("YYYY-MM-DD HH:mm") },
    { title: "To", dataIndex: "to_datetime", key: "to", render: (text) => dayjs(text).format("YYYY-MM-DD HH:mm") },
    { title: "Status", dataIndex: "status", key: "status", render: (text) => <span style={{ color: statusColor[text] }}>{text}</span> },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <>
          <Tooltip title="Edit this booking"><Button type="link" onClick={() => openModal(record)} icon={<EditOutlined />}></Button></Tooltip>
          {record.status !== "confirmed" && (
            <Tooltip title="Approve/Confirm this booking">
            <Button type="link" style={{ color: "green" }}  onClick={() => handleStatusChange(record, "confirm")} icon={<CheckSquareOutlined />} loading={loadingId === record.id} ></Button>
            </Tooltip>
          )}
          {record.status !== "rejected" && (
            <Tooltip title="Cancel this booking"><Button type="link" danger onClick={() => handleStatusChange(record, "cancel")} icon={<CloseSquareOutlined />} loading={loadingId === record.id} ></Button></Tooltip>
          )}
        </>
      ),
    },
  ];

  return (
    <div>
    <h2 className="text-2xl font-semibold mb-4">Manage Bookings</h2>
      {contextHolder} 
      <Button type="primary" onClick={() => openModal()} style={{ marginBottom: 16 }}>
        Add Booking
      </Button>
      <Table columns={columns} dataSource={bookings} rowKey="id" />

      <Modal
        title={editingBooking ? "Edit Booking" : "Add Booking"}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleFormSubmit}>
          <Form.Item name="user" label="User ID" rules={[{ required: true }]}>
            <Input placeholder="User ID" />
          </Form.Item>

          <Form.Item name="room" label="Room" rules={[{ required: true }]}>
            <Select placeholder="Select room">
              {rooms.map((r) => (
                <Select.Option key={r.id} value={r.id}>{r.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
              name="range"
              label="Booking Time"
              rules={[{ required: true, message: "Please select booking time!" }]}
            >
              <RangePicker
                showTime={{
                  format: "HH:mm",
                  hideDisabledOptions: true,
                  disabledHours: () => {
                    let hours = [];
                    for (let i = 0; i < 24; i++) {
                      if (i < 9 || i > 18) hours.push(i); // disable <9 AM and >6 PM
                    }
                    return hours;
                  },
                  disabledMinutes: () => {
                    return []; // allow all minutes
                  },
                }}
                format="YYYY-MM-DD HH:mm"
                disabledDate={(current) => current && current < dayjs().startOf("day")}
              />
            </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminBookingView;
