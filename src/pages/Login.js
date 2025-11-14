import React, { useState } from "react";
import { Form, Input, Button, Alert } from "antd";
import {
  GoogleOutlined,
  GithubOutlined,
  FacebookOutlined,
} from "@ant-design/icons";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import api, { csrf } from "../services/api";

import loginIllustration from "../imgLogin.jpg"; 

// ---------------- Styled Components -----------------

const Container = styled.div`
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(148deg, #85b1f5, #eec5f7);
`;

const CardWrapper = styled.div`
  width: 900px;
  display: flex;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0px 10px 30px rgba(0, 0, 0, 0.1);

  @media (max-width: 900px) {
    flex-direction: column;
    width: 95%;
  }
`;

const LeftSection = styled.div`
  flex: 1;
  padding: 50px;
`;

const RightSection = styled.div`
  flex: 1;
  background: #e3f2fd;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

const LoginTitle = styled.h1`
  font-size: 2.4rem;
  font-weight: bold;
  text-align: center;
  margin-top: 10px;
`;

const StyledButton = styled(Button)`
  width: 100%;
  height: 45px;
  border-radius: 25px;
  font-weight: bold;
`;

const SocialLogin = styled.div`
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 20px;
`;

// -----------------------------------------------------

const Login = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    setMessage("");
  
    try {
      await csrf();
  
      const res = await api.post(
        "/login",
        {
          email: values.email,
          password: values.password,
        },
        {
          headers: {
            "X-XSRF-TOKEN": decodeURIComponent(
              document.cookie
                .split("; ")
                .find((row) => row.startsWith("XSRF-TOKEN="))
                ?.split("=")[1]
            ),
          },
        }
      );
  
      // FIXED — correct path
      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("role", res.data.user.role);
  
      const role = res.data.user.role;
  
      setLoading(false);
  
      if (role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/user/dashboard");
      }
    } catch (err) {
      setLoading(false);
  
      if (err.response?.status === 422) {
        const fields = Object.keys(err.response.data.errors).map((key) => ({
          name: key,
          errors: err.response.data.errors[key],
        }));
        form.setFields(fields);
      } else {
        setMessage("Invalid credentials or something went wrong.");
      }
    }
  };
  
  return (
    <Container>
      <CardWrapper>
        {/* LEFT: LOGIN FORM */}
        <LeftSection>
          <p style={{ textAlign: "center", color: "#e91e63", marginBottom: 10 }}>
            Welcome back !!!
          </p>

          <LoginTitle>Log In</LoginTitle>

          {message && (
            <Alert
              message={message}
              type="error"
              showIcon
              style={{ marginBottom: 20 }}
            />
          )}

          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item
              label="Email"
              name="email"
              rules={[{ required: true, message: "Please enter your email!" } ,{ type: "email", message: "Please enter a valid email!" }]}
            >
              <Input size="large" placeholder="example@email.com" />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: "Please enter your password!" }]}
            >
              <Input.Password size="large" placeholder="••••••••" />
            </Form.Item>

            <div style={{ textAlign: "right", marginBottom: 15 }}>
              <a href="#">Forgot Password?</a>
            </div>

            <StyledButton type="primary" htmlType="submit" loading={loading}>
              LOGIN
            </StyledButton>
          </Form>

          <p style={{ textAlign: "center", marginTop: 10 }}>
            Not Registered Yet!{" "}
            <a href="/register">sign up for free!</a>
          </p>
        </LeftSection>

        {/* RIGHT: IMAGE AREA */}
        <RightSection>
          <img
            src={loginIllustration}
            alt="illustration"
            style={{ width: "100%", maxWidth: 500 }}
          />
        </RightSection>
      </CardWrapper>
    </Container>
  );
};

export default Login;
