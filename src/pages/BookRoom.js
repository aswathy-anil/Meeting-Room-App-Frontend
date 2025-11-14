import React, { useEffect, useState } from "react";
import { Form, Select, DatePicker, TimePicker, Button, message, Table, Card,Row,Col ,Badge, Calendar} from "antd";
import dayjs from "dayjs";
import api, { csrf } from "../services/api";
const { Meta } = Card;

const { Option } = Select;

const BookRoom = () => {
  const [rooms, setRooms] = useState([]);
  const [roomData, setRoomData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingRoom, setLoadingRoom] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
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
  }, []);


  const handleRoomChange = async (roomId) => {
    const res = await api.get(`/rooms/${roomId}`);
    setRoomData(res.data);
    setLoadingRoom(true)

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
      messageApi.open({
        type: 'success',
        content: "Booking created successfully!",
      });
      form.resetFields();
    } catch (error) {
      if (error.response?.status === 422) {
        messageApi.open({
          type: 'error',
          content: error.response?.data?.message || "Error creating booking",
        });
      }
      else{
        messageApi.open({
          type: 'error',
          content: "Error creating booking",
        });
      }
    } finally {
      setLoading(false);
    }
  };


  return (
    <div style={{ padding: 20 }}>
      {contextHolder} 
      <Row gutter={16}>
      {/* Left side: Form */}
      <Col span={12}>
        <Card title="Book a Room">
      <Form form={form} onFinish={handleSubmit} labelCol={{ span: 4 }}
        wrapperCol={{ span: 14 }}
        layout="horizontal"
        style={{ maxWidth: 600 }}>
        <Form.Item name="room" label="Room" rules={[{ required: true }]}>
          <Select placeholder="Select Room" style={{ width: 150 }} onChange={handleRoomChange}>
            {rooms.map((room) => (
              <Option key={room.id} value={room.id}>
                {room.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="date" label="Date" rules={[{ required: true }]}>
          <DatePicker disabledDate={(current) => current && current < dayjs().startOf("day")} />
        </Form.Item>

        <Form.Item name="from_time" label="From" rules={[{ required: true }]}>
          <TimePicker format="HH:mm" disabledHours={disabledHours}  hideDisabledOptions={true} />
        </Form.Item>

        <Form.Item name="to_time" label="To" rules={[{ required: true }]}>
          <TimePicker format="HH:mm" disabledHours={disabledHours} hideDisabledOptions={true}/>
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            Book
          </Button>
        </Form.Item>
      </Form>
      </Card>
      </Col>
      <Col span={10}>
      {loadingRoom && (
        <Card
         
        cover={
        <img
          draggable={false}
          alt={roomData.name}
          src= {`http://localhost:8000/storage/${roomData.image}`}
        />
      }
          >
      <Meta
      title={roomData.name}
      description={roomData.description ?roomData.description :''}
      />
      <p>Capacity {roomData.capacity} pax</p>
      <p>Location {roomData.location}</p>
      </Card>)
        }
      </Col>
      </Row>
      
    </div>
  );
};

export default BookRoom;
