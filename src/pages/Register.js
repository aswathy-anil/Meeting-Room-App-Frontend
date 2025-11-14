import React, { useState } from "react";
import { Form, Input, Button, Alert } from "antd";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import api, { csrf } from "../services/api";

import loginIllustration from "../imgLogin.jpg";

// ---------------- Styled Components (same as login) -----------------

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

const Title = styled.h1`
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

const Register = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    setMessage("");

    try {
      await csrf();

      const res = await api.post("/register", {
        name: values.name,
        email: values.email,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });

      setLoading(false);
      navigate("/login");
    } catch (err) {
      setLoading(false);

      if (err.response?.status === 422) {
        const fields = Object.keys(err.response.data.errors).map((key) => ({
          name: key,
          errors: err.response.data.errors[key],
        }));
        form.setFields(fields);
      } else {
        setMessage("Something went wrong. Try again.");
      }
    }
  };

  return (
    <Container>
      <CardWrapper>
        {/* LEFT — Registration Form */}
        <LeftSection>
         

          <p style={{ textAlign: "center", color: "#e91e63" }}>
            Welcome! Create your account
          </p>

          <Title>Register</Title>

          {message && (
            <Alert
              message={message}
              type="error"
              showIcon
              style={{ marginBottom: 20 }}
            />
          )}

          <Form layout="vertical" form={form} onFinish={onFinish}>
            <Form.Item
              label="Name"
              name="name"
              rules={[{ required: true, message: "Enter your name!" }]}
            >
              <Input size="large" placeholder="Your full name" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: "Enter your email!" },
                { type: "email", message: "Invalid email format" },
              ]}
            >
              <Input size="large" placeholder="email@example.com" />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: "Enter your password!" }]}
            >
              <Input.Password size="large" placeholder="••••••••" />
            </Form.Item>

            <Form.Item
              label="Confirm Password"
              name="password_confirmation"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Confirm your password!" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || value === getFieldValue("password")) {
                      return Promise.resolve();
                    }
                    return Promise.reject("Passwords do not match!");
                  },
                }),
              ]}
            >
              <Input.Password size="large" placeholder="••••••••" />
            </Form.Item>

            <StyledButton type="primary" htmlType="submit" loading={loading}>
              CREATE ACCOUNT
            </StyledButton>
          </Form>

          <p style={{ textAlign: "center", marginTop: 20 }}>
            Already have an account? <a href="/login">Login here</a>
          </p>
        </LeftSection>

        {/* RIGHT — Illustration */}
        <RightSection>
          <img
            src={loginIllustration}
            alt="illustration"
            style={{ width: "100%", maxWidth: 430 }}
          />
        </RightSection>
      </CardWrapper>
    </Container>
  );
};

export default Register;
