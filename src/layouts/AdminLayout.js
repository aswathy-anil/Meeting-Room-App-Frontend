import React, { useState } from "react";
import { Layout, Menu, Avatar, Dropdown } from "antd";
import {
  UserOutlined,
  HomeOutlined,
  ApartmentOutlined,
  LogoutOutlined,
  FormOutlined
} from "@ant-design/icons";
import { Link, Outlet, useNavigate } from "react-router-dom";

const { Header, Sider, Content } = Layout;

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    {
      key: "dashboard",
      icon: <HomeOutlined />,
      label: <Link to="/admin/dashboard">Dashboard</Link>,
    },
    {
      key: "rooms",
      icon: <ApartmentOutlined />,
      label: "Rooms",
      children: [
        {
          key: "manage-rooms",
          label: <Link to="/admin/rooms">Manage Rooms</Link>,
        },
      ],
    },
    {
        key: "bookings",
        icon: <FormOutlined />,
        label: "Bookings",
        children: [
          {
            key: "manage-bookings",
            label: <Link to="/admin/bookings">Manage Bookings</Link>,
          },
        ],
      },
  ];

  const profileMenu = (
    <Menu>
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={() => navigate("/logout")}>
        Logout
      </Menu.Item>
    </Menu>
  );

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div className="logo" style={{ color: "white", padding: "16px", textAlign: "center" }}>
        < UserOutlined /> Admin
        </div>
        <Menu theme="dark" mode="inline" items={menuItems} />
      </Sider>
      <Layout>
        <Header
          style={{ background: "#fff", padding: "0 24px", textAlign: "right" }}
        >
          <Dropdown overlay={profileMenu} placement="bottomRight">
            <Avatar style={{ cursor: "pointer" }} icon={<UserOutlined />} />
          </Dropdown>
        </Header>
        <Content style={{ margin: "24px", background: "#fff", padding: "24px" }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
