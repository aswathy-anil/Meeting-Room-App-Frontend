import React, { useState, useEffect } from "react";
import { Layout, Menu, Avatar, Dropdown, Spin } from "antd";
import {
  UserOutlined,
  HomeOutlined,
  ApartmentOutlined,
  LogoutOutlined,
  FormOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useNavigate } from "react-router-dom";
import api from "../services/api";

const { Header, Sider, Content } = Layout;

const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Fetch logged-in user
  useEffect(() => {
    api.get("/me")
      .then((res) => setUser(res.data))
      .catch(() => navigate("/login"));
  }, [navigate]);

  if (!user) return <Spin style={{ marginTop: 200, marginLeft: "45%" }} />;

  // ---------------------------
  // ROLE-WISE MENUS
  // ---------------------------
  const adminMenu = [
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
        { key: "manage-rooms", label: <Link to="/admin/rooms">Manage Rooms</Link> },
      ],
    },
    {
      key: "bookings",
      icon: <FormOutlined />,
      label: <Link to="/admin/bookings">Bookings</Link>,
    },
  ];

  const userMenu = [
    {
      key: "dashboard",
      icon: <HomeOutlined />,
      label: <Link to="/user/dashboard">Dashboard</Link>,
    },
    {
      key: "book-room",
      icon: <ApartmentOutlined />,
      label: <Link to="/user/book">Book a Room</Link>,
    },
    {
      key: "my-bookings",
      icon: <FormOutlined />,
      label: <Link to="/user/bookings">My Bookings</Link>,
    },
  ];

  const profileMenu = (
    <Menu
      items={[
        {
          key: "logout",
          label: "Logout",
          icon: <LogoutOutlined />,
          onClick: () => {
            localStorage.removeItem("token");
            navigate("/login");
          },
        },
      ]}
    />
  );

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div
          style={{
            color: "white",
            padding: 16,
            fontSize: 18,
            textAlign: "center",
          }}
        >
          {user.role === "admin" ? "ADMIN" : "USER"}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          items={user.role === "admin" ? adminMenu : userMenu}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            textAlign: "right",
            padding: "0 24px",
          }}
        >
          <Dropdown overlay={profileMenu} placement="bottomRight">
            <Avatar
              icon={<UserOutlined />}
              style={{ cursor: "pointer" }}
              title={user.name}
            />
          </Dropdown>
        </Header>

        <Content style={{ margin: 24, background: "#fff", padding: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
