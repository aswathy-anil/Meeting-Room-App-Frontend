import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Upload,
  message,
} from "antd";
import { PlusOutlined, UploadOutlined } from "@ant-design/icons";
import api from "../services/api"; // axios instance

const { Option } = Select;

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [messageApi, contextHolder] = message.useMessage();

  // Fetch rooms
  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await api.get("/rooms");
      setRooms(res.data);
    } catch (error) {
        messageApi.open({
            type: 'error',
            content: "Failed to load rooms.",
          });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const openModal = (room = null) => {
    setEditingRoom(room);
    setIsModalVisible(true);
    if (room) {
      form.setFieldsValue(room);
      if (room.image) {
        setFileList([
          {
            uid: "-1",
            name: "current",
            status: "done",
            url: `http://localhost:8000/storage/${room.image}`,
          },
        ]);
      }
    } else {
      form.resetFields();
      setFileList([]);
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingRoom(null);
    form.resetFields();
    setFileList([]);
  };

  const handleDelete = async (roomId) => {
    try {
      await api.delete(`/rooms/${roomId}`);
      messageApi.open({
        type: 'success',
        content: "Room Deleted.",
      });
      fetchRooms();
    } catch (error) {
        messageApi.open({
            type: 'error',
            content: "Error deleting room.",
          });
    }
  };

  const handleSubmit = async (values) => {
    const formData = new FormData();
    Object.keys(values).forEach((key) => formData.append(key, values[key]));

    if (fileList.length && fileList[0].originFileObj) {
      formData.append("image", fileList[0].originFileObj);
    }

    try {
      if (editingRoom) {
        await api.post(`/rooms/${editingRoom.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        messageApi.open({
            type: 'success',
            content: "Room Updated.",
          });
      } else {
        await api.post("/rooms", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        messageApi.open({
            type: 'success',
            content: "Room Created.",
          });
      }
      fetchRooms();
      handleCancel();
    } catch (error) {
        messageApi.open({
            type: 'error',
            content: "Error saving room.",
          });
    }
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
    },
    {
      title: "Capacity",
      dataIndex: "capacity",
    },
    {
      title: "Location",
      dataIndex: "location",
    },
    {
      title: "Status",
      dataIndex: "status",
    },
    {
      title: "Image",
      dataIndex: "image",
      render: (image) =>
        image ? (
          <img
            src={`http://localhost:8000/storage/${image}`}
            alt="room"
            style={{ width: 80, height: 60, objectFit: "cover" }}
          />
        ) : (
          "-"
        ),
    },
    {
      title: "Actions",
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => openModal(record)}>
            Edit
          </Button>
          <Button type="link" danger onClick={() => handleDelete(record.id)}>
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <div>
    {contextHolder} 
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => openModal()}
        style={{ marginBottom: 16 }}
      >
        Add Room
      </Button>

      <Table
        dataSource={rooms}
        columns={columns}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title={editingRoom ? "Edit Room" : "Add Room"}
        visible={isModalVisible}
        onCancel={handleCancel}
        onOk={() => form.submit()}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          encType="multipart/form-data"
        >
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: "Please input room name!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Capacity"
            name="capacity"
            rules={[{ required: true, message: "Please input capacity!" }]}
          >
            <InputNumber min={1} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            label="Location"
            name="location"
            rules={[{ required: true, message: "Please input location!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Status"
            name="status"
            rules={[{ required: true }]}
          >
            <Select>
              <Option value="active">Active</Option>
              <Option value="maintenance">Maintenance</Option>
              <Option value="inactive">Inactive</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Description" name="description">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item label="Image">
            <Upload
              listType="picture"
              maxCount={1}
              fileList={fileList}
              beforeUpload={() => false} // prevent auto-upload
              onChange={({ fileList }) => setFileList(fileList)}
            >
              <Button icon={<UploadOutlined />}>Upload Image</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Rooms;
