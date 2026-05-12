import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Input, Button, Alert, Typography } from 'antd'
import { HeartOutlined, MailOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import { useAuth } from '../context/AuthContext'

const { Title, Text } = Typography

// Floating particles configuration
const particles = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  size: Math.random() * 4 + 2,
  left: `${Math.random() * 100}%`,
  duration: `${Math.random() * 12 + 10}s`,
  delay: `${Math.random() * 8}s`,
  opacity: Math.random() * 0.4 + 0.1,
}))

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onFinish = async ({ email, password }) => {
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrapper">
      {/* Floating Particles */}
      <div className="login-particles">
        {particles.map(p => (
          <div
            key={p.id}
            className="login-particle"
            style={{
              width: p.size,
              height: p.size,
              left: p.left,
              bottom: '0',
              background: `rgba(142, 182, 155, ${p.opacity})`,
              boxShadow: `0 0 ${p.size * 2}px rgba(142, 182, 155, ${p.opacity * 0.5})`,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      <div className="login-card fade-in">
        <div className="login-logo">
          <div className="icon-circle">
            <HeartOutlined />
          </div>
          <Title level={3} style={{ color: '#DAF1DE', margin: 0, fontWeight: 600 }}>
            Sistema Hospitalario
          </Title>
          <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 13, display: 'block', marginTop: 4 }}>
            Base de Datos II — UMSA
          </Text>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            marginTop: 12,
            padding: '6px 16px',
            background: 'rgba(35, 83, 71, 0.25)',
            borderRadius: 20,
            display: 'inline-flex',
          }}>
            <SafetyCertificateOutlined style={{ color: '#8EB69B', fontSize: 12 }} />
            <Text style={{ color: '#8EB69B', fontSize: 11, fontWeight: 500, letterSpacing: '0.3px' }}>
              Acceso seguro con autenticación JWT
            </Text>
          </div>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            style={{
              marginBottom: 20,
              background: 'rgba(231, 76, 60, 0.1)',
              border: '1px solid rgba(231, 76, 60, 0.3)',
              borderRadius: 10,
            }}
          />
        )}

        <Form layout="vertical" onFinish={onFinish} autoComplete="off" size="large">
          <Form.Item
            label={<span style={{ color: '#8EB69B' }}>Correo electrónico</span>}
            name="email"
            rules={[{ required: true, type: 'email', message: 'Ingresa un email válido' }]}
          >
            <Input
              prefix={<MailOutlined style={{ color: 'rgba(142, 182, 155, 0.4)' }} />}
              placeholder="admin@hospital.bo"
              className="login-input-wrapper"
            />
          </Form.Item>
          <Form.Item
            label={<span style={{ color: '#8EB69B' }}>Contraseña</span>}
            name="password"
            rules={[{ required: true, message: 'Ingresa tu contraseña' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: 'rgba(142, 182, 155, 0.4)' }} />}
              className="login-input-wrapper"
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, marginTop: 8 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="btn-glow"
              style={{
                height: 46,
                borderRadius: 10,
                fontWeight: 600,
                fontSize: 15,
                background: 'linear-gradient(135deg, #235347, #163832)',
                border: '1px solid rgba(142, 182, 155, 0.2)',
              }}
            >
              Ingresar
            </Button>
          </Form.Item>
        </Form>
      </div>

      {/* Footer */}
      <div className="login-footer">
        <Text style={{ color: 'rgba(142, 182, 155, 0.3)', fontSize: 12 }}>
          © 2026 Universidad Mayor de San Andrés — Proyecto BD2
        </Text>
      </div>
    </div>
  )
}