import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Button, Avatar, Typography, Tag, Tooltip, Badge } from 'antd'
import {
  DashboardOutlined, UserOutlined, TeamOutlined,
  CalendarOutlined, FileTextOutlined, MedicineBoxOutlined,
  LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined,
  HeartOutlined, BellOutlined, HomeOutlined,
} from '@ant-design/icons'
import { useAuth } from '../context/AuthContext'

const { Sider, Header, Content } = Layout
const { Text } = Typography

const menuItems = [
  { key: '/dashboard',  icon: <DashboardOutlined />,   label: 'Dashboard' },
  { key: '/pacientes',  icon: <UserOutlined />,         label: 'Pacientes' },
  { key: '/personal',   icon: <TeamOutlined />,         label: 'Personal' },
  { key: '/citas',      icon: <CalendarOutlined />,     label: 'Citas' },
  { key: '/consultas',  icon: <FileTextOutlined />,     label: 'Consultas' },
  { key: '/farmacia',   icon: <MedicineBoxOutlined />,  label: 'Farmacia' },
]

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/pacientes': 'Pacientes',
  '/personal': 'Personal',
  '/citas': 'Citas',
  '/consultas': 'Consultas',
  '/farmacia': 'Farmacia',
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const currentPage = PAGE_TITLES[location.pathname] || 'Dashboard'
  const greeting = currentTime.getHours() < 12 ? 'Buenos días' : currentTime.getHours() < 18 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        trigger={null}
        width={240}
        collapsedWidth={72}
        style={{
          background: 'linear-gradient(180deg, #051F20 0%, #0B2B26 50%, #163832 100%)',
          borderRight: '1px solid rgba(142, 182, 155, 0.1)',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
          overflow: 'auto',
        }}
      >
        {/* Logo */}
        <div style={{
          height: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          borderBottom: '1px solid rgba(142, 182, 155, 0.1)',
          padding: '0 16px',
        }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #235347, #8EB69B)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(142, 182, 155, 0.2)',
            flexShrink: 0,
          }}>
            <HeartOutlined style={{ color: '#DAF1DE', fontSize: 18 }} />
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <Text strong style={{
                color: '#DAF1DE',
                fontSize: 15,
                display: 'block',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
              }}>
                Hospital
              </Text>
              <Text style={{
                color: 'rgba(142, 182, 155, 0.5)',
                fontSize: 11,
                display: 'block',
                lineHeight: 1,
              }}>
                Sistema BD2
              </Text>
            </div>
          )}
        </div>

        {/* Menu */}
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          className="sidebar-menu"
          style={{
            background: 'transparent',
            borderRight: 0,
            marginTop: 12,
            padding: '0 4px',
          }}
        />

        {/* Sidebar Footer */}
        {!collapsed && (
          <div className="sidebar-footer">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <span className="sidebar-status-dot" />
              <Text style={{ color: '#8EB69B', fontSize: 11, fontWeight: 500 }}>
                Sistema en línea
              </Text>
            </div>
            <Text style={{ color: 'rgba(142, 182, 155, 0.3)', fontSize: 10, display: 'block' }}>
              v1.1.0 — PostgreSQL 16
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.25)', fontSize: 10, display: 'block', marginTop: 2 }}>
              {currentTime.toLocaleDateString('es-BO', { year: 'numeric', month: 'short', day: 'numeric' })}
            </Text>
          </div>
        )}
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 72 : 240, transition: 'margin-left 0.2s' }}>
        {/* Header */}
        <Header style={{
          background: 'rgba(5, 31, 32, 0.85)',
          backdropFilter: 'blur(12px)',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(142, 182, 155, 0.1)',
          height: 64,
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ color: '#8EB69B', fontSize: 16 }}
            />
            {/* Breadcrumb */}
            <div className="header-breadcrumb">
              <HomeOutlined style={{ color: 'rgba(142, 182, 155, 0.4)', fontSize: 13 }} />
              <Text style={{ color: 'rgba(142, 182, 155, 0.3)', fontSize: 12 }}>/</Text>
              <Text style={{ color: '#8EB69B', fontSize: 13, fontWeight: 500 }}>{currentPage}</Text>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Greeting */}
            <Text style={{ color: 'rgba(142, 182, 155, 0.45)', fontSize: 12, marginRight: 4 }}>
              {greeting}
            </Text>

            <Tag style={{
              background: 'rgba(35, 83, 71, 0.4)',
              border: '1px solid rgba(142, 182, 155, 0.2)',
              color: '#8EB69B',
              borderRadius: 6,
              padding: '2px 10px',
              fontSize: 12,
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              {user?.roles?.join(' · ')}
            </Tag>

            <Tooltip title="Notificaciones">
              <Badge count={0} showZero={false} className="notification-badge">
                <Button
                  type="text"
                  icon={<BellOutlined />}
                  style={{ color: '#8EB69B', fontSize: 16 }}
                />
              </Badge>
            </Tooltip>

            <Avatar
              size={34}
              style={{
                background: 'linear-gradient(135deg, #235347, #8EB69B)',
                border: '2px solid rgba(142, 182, 155, 0.2)',
              }}
              icon={<UserOutlined />}
            />
            <Tooltip title="Cerrar sesión">
              <Button
                type="text"
                icon={<LogoutOutlined />}
                onClick={handleLogout}
                style={{ color: '#8EB69B' }}
              >
                Salir
              </Button>
            </Tooltip>
          </div>
        </Header>

        {/* Content */}
        <Content style={{
          margin: 24,
          padding: 28,
          background: 'rgba(11, 43, 38, 0.35)',
          borderRadius: 16,
          border: '1px solid rgba(142, 182, 155, 0.08)',
          minHeight: 'calc(100vh - 112px)',
        }}>
          <div className="fade-in">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}