import { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Table, Tag, Alert, Spin, Typography } from 'antd'
import {
  UserOutlined, CalendarOutlined,
  MedicineBoxOutlined, WarningOutlined,
  HeartOutlined, ClockCircleOutlined,
  ArrowUpOutlined, ArrowDownOutlined,
  CheckCircleOutlined, TeamOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, PieChart, Pie } from 'recharts'
import { listarPacientes } from '../api/pacientes'
import { listarCitas } from '../api/citas'
import { alertasCaducidad } from '../api/farmacia'
import { listarPersonal } from '../api/personal'

const { Title, Text } = Typography

const COLORES_BARRA = {
  programada: '#8EB69B',
  completada: '#235347',
  cancelada: '#e74c3c',
  no_asistio: '#e67e22',
}

const COLORES_PIE = ['#8EB69B', '#235347', '#e74c3c', '#e67e22']

const colAlertasCaducidad = [
  { title: 'Medicamento',  dataIndex: 'nombre_generico', key: 'nombre',
    render: (t) => <Text strong style={{ color: '#DAF1DE' }}>{t}</Text> },
  { title: 'Lote',         dataIndex: 'numero_lote',     key: 'lote' },
  { title: 'Caducidad',    dataIndex: 'fecha_caducidad', key: 'caducidad' },
  { title: 'Días rest.',   dataIndex: 'dias_restantes',  key: 'dias',
    render: (d) => (
      <Tag color={d <= 7 ? 'red' : d <= 15 ? 'orange' : 'gold'}
        style={{ borderRadius: 6, fontWeight: 600 }}>
        {d} días
      </Tag>
    ),
  },
  { title: 'Stock',        dataIndex: 'cantidad_stock',  key: 'stock' },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(11, 43, 38, 0.95)',
      border: '1px solid rgba(142, 182, 155, 0.2)',
      borderRadius: 10,
      padding: '10px 14px',
    }}>
      <Text style={{ color: '#8EB69B', fontSize: 12 }}>{label}</Text>
      <div style={{ color: '#DAF1DE', fontWeight: 600, fontSize: 16 }}>
        {payload[0].value} citas
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [pacientes, setPacientes] = useState([])
  const [citas, setCitas] = useState([])
  const [alertas, setAlertas] = useState([])
  const [personalCount, setPersonalCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      listarPacientes(),
      listarCitas(),
      alertasCaducidad(30),
      listarPersonal(),
    ]).then(([rPac, rCit, rAlt, rPer]) => {
      setPacientes(rPac.data)
      setCitas(rCit.data)
      setAlertas(rAlt.data)
      setPersonalCount(rPer.data.length)
    }).catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const citasPorEstado = Object.entries(
    citas.reduce((acc, c) => {
      acc[c.estado] = (acc[c.estado] || 0) + 1
      return acc
    }, {})
  ).map(([estado, total]) => ({ estado, total }))

  const citasCompletadas = citas.filter(c => c.estado === 'completada').length
  const citasProgramadas = citas.filter(c => c.estado === 'programada').length
  const tasaAsistencia = citas.length > 0
    ? Math.round((citasCompletadas / citas.length) * 100)
    : 0

  // Activity from recent citas
  const actividadReciente = [...citas]
    .sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora))
    .slice(0, 5)

  const currentHour = new Date().getHours()
  const greeting = currentHour < 12 ? 'Buenos días' : currentHour < 18 ? 'Buenas tardes' : 'Buenas noches'

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
      <div style={{ textAlign: 'center' }}>
        <Spin size="large" />
        <Text style={{ display: 'block', marginTop: 16, color: '#8EB69B' }}>Cargando dashboard...</Text>
      </div>
    </div>
  )

  return (
    <div className="fade-in">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div className="welcome-icon">
            <ThunderboltOutlined style={{ color: '#DAF1DE', fontSize: 24 }} />
          </div>
          <div>
            <Title level={4} style={{ margin: 0, color: '#DAF1DE', fontWeight: 600 }}>
              {greeting}, Administrador
            </Title>
            <Text style={{ color: '#8EB69B', fontSize: 13 }}>
              {new Date().toLocaleDateString('es-BO', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}
              {' — '}Tienes {citasProgramadas} cita{citasProgramadas !== 1 ? 's' : ''} programada{citasProgramadas !== 1 ? 's' : ''} pendiente{citasProgramadas !== 1 ? 's' : ''}
            </Text>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <Text style={{ color: '#DAF1DE', fontSize: 22, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {pacientes.length + personalCount}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Usuarios totales
            </Text>
          </div>
          <div style={{
            width: 1,
            height: 32,
            background: 'rgba(142, 182, 155, 0.15)',
          }} />
          <div style={{ textAlign: 'center' }}>
            <Text style={{ color: '#DAF1DE', fontSize: 22, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {citas.length}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Citas totales
            </Text>
          </div>
        </div>
      </div>

      {alertas.length > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<WarningOutlined className="pulse-alert" />}
          message={
            <span style={{ fontWeight: 500 }}>
              {alertas.length} lote(s) próximos a caducar en los próximos 30 días
            </span>
          }
          style={{
            marginBottom: 24,
            borderRadius: 12,
            background: 'rgba(230, 126, 34, 0.1)',
            border: '1px solid rgba(230, 126, 34, 0.25)',
          }}
        />
      )}

      {/* Stat Cards */}
      <Row gutter={[16, 16]} className="fade-in-stagger">
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card stat-card--patients" hoverable>
            <div className="stat-icon-wrapper stat-icon-wrapper--green">
              <UserOutlined style={{ color: '#8EB69B', fontSize: 22 }} />
            </div>
            <Statistic
              title="Pacientes registrados"
              value={pacientes.length}
            />
            <div className="stat-progress-bar">
              <div className="stat-progress-fill" style={{ width: `${Math.min(pacientes.length * 10, 100)}%` }} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card stat-card--appointments" hoverable>
            <div className="stat-icon-wrapper stat-icon-wrapper--teal">
              <TeamOutlined style={{ color: '#235347', fontSize: 22 }} />
            </div>
            <Statistic
              title="Personal médico"
              value={personalCount}
            />
            <div className="stat-progress-bar">
              <div className="stat-progress-fill" style={{ width: `${Math.min(personalCount * 15, 100)}%` }} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card stat-card--scheduled" hoverable>
            <div className="stat-icon-wrapper stat-icon-wrapper--light">
              <ClockCircleOutlined style={{ color: '#DAF1DE', fontSize: 22 }} />
            </div>
            <Statistic
              title="Citas programadas"
              value={citasProgramadas}
              valueStyle={{ color: '#DAF1DE' }}
            />
            <div className="stat-progress-bar">
              <div className="stat-progress-fill" style={{ width: citas.length > 0 ? `${(citasProgramadas / citas.length) * 100}%` : '0%', background: 'linear-gradient(90deg, #DAF1DE, #8EB69B)' }} />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card stat-card--alerts" hoverable>
            <div className="stat-icon-wrapper stat-icon-wrapper--orange">
              <MedicineBoxOutlined style={{ color: alertas.length > 0 ? '#e67e22' : '#8EB69B', fontSize: 22 }} />
            </div>
            <Statistic
              title="Alertas de caducidad"
              value={alertas.length}
              valueStyle={{ color: alertas.length > 0 ? '#e67e22' : undefined }}
              suffix={alertas.length === 0 ? <CheckCircleOutlined style={{ color: '#8EB69B', fontSize: 16 }} /> : null}
            />
            <div className="stat-progress-bar">
              <div className="stat-progress-fill" style={{ width: `${Math.min(alertas.length * 20, 100)}%`, background: alertas.length > 0 ? 'linear-gradient(90deg, #e67e22, #e74c3c)' : 'linear-gradient(90deg, #235347, #8EB69B)' }} />
            </div>
          </Card>
        </Col>
      </Row>

      {/* Quick Stats Row */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={8} lg={8}>
          <div className="quick-stat-card">
            <div className="quick-stat-value" style={{ color: '#8EB69B' }}>{tasaAsistencia}%</div>
            <div className="quick-stat-label">Tasa de completado</div>
          </div>
        </Col>
        <Col xs={8} lg={8}>
          <div className="quick-stat-card">
            <div className="quick-stat-value">{citas.length}</div>
            <div className="quick-stat-label">Total citas</div>
          </div>
        </Col>
        <Col xs={8} lg={8}>
          <div className="quick-stat-card">
            <div className="quick-stat-value" style={{ color: alertas.length > 0 ? '#e67e22' : '#8EB69B' }}>
              {alertas.length > 0 ? alertas.length : '✓'}
            </div>
            <div className="quick-stat-label">{alertas.length > 0 ? 'Requieren atención' : 'Sin alertas'}</div>
          </div>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card className="dashboard-chart-card" title={
            <span style={{ color: '#DAF1DE', fontWeight: 500 }}>
              <HeartOutlined style={{ marginRight: 8, color: '#8EB69B' }} />
              Citas por estado
            </span>
          }>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={citasPorEstado}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(142, 182, 155, 0.08)" />
                <XAxis dataKey="estado" stroke="#8EB69B" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#8EB69B" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                  {citasPorEstado.map((entry, i) => (
                    <Cell key={i} fill={COLORES_BARRA[entry.estado] || '#8EB69B'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card className="dashboard-chart-card" title={
            <span style={{ color: '#DAF1DE', fontWeight: 500 }}>
              <CalendarOutlined style={{ marginRight: 8, color: '#8EB69B' }} />
              Actividad reciente
            </span>
          } style={{ height: '100%' }}>
            <div className="activity-timeline">
              {actividadReciente.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px 0' }}>
                  <CalendarOutlined style={{ fontSize: 32, color: 'rgba(142, 182, 155, 0.2)' }} />
                  <Text style={{ display: 'block', color: 'rgba(142, 182, 155, 0.4)', marginTop: 8 }}>
                    No hay actividad reciente
                  </Text>
                </div>
              ) : (
                actividadReciente.map((cita, i) => {
                  const estadoColor = COLORES_BARRA[cita.estado] || '#8EB69B'
                  return (
                    <div key={cita.id_cita || i} className="activity-item">
                      <div className="activity-dot" style={{ background: estadoColor, color: estadoColor }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ color: '#DAF1DE', fontSize: 13, fontWeight: 500, display: 'block' }}>
                          Cita #{cita.id_cita}
                        </Text>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                          <Tag style={{
                            background: `${estadoColor}22`,
                            border: `1px solid ${estadoColor}44`,
                            color: estadoColor,
                            borderRadius: 4,
                            fontSize: 11,
                            lineHeight: '18px',
                            padding: '0 6px',
                          }}>{cita.estado}</Tag>
                          <Text style={{ color: 'rgba(142, 182, 155, 0.4)', fontSize: 11 }}>
                            {new Date(cita.fecha_hora).toLocaleDateString('es-BO', { day: '2-digit', month: 'short' })}
                          </Text>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Alerts Table */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card className="dashboard-chart-card" title={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#DAF1DE', fontWeight: 500 }}>
                <WarningOutlined style={{ marginRight: 8, color: '#e67e22' }} />
                Alertas de caducidad (30 días)
              </span>
              {alertas.length === 0 && (
                <Tag style={{
                  background: 'rgba(142, 182, 155, 0.15)',
                  border: '1px solid rgba(142, 182, 155, 0.2)',
                  color: '#8EB69B',
                  borderRadius: 6,
                }}>
                  <CheckCircleOutlined style={{ marginRight: 4 }} />
                  Todo en orden
                </Tag>
              )}
            </div>
          }>
            <Table
              dataSource={alertas}
              columns={colAlertasCaducidad}
              rowKey="id_lote"
              size="small"
              pagination={{ pageSize: 5 }}
              locale={{
                emptyText: (
                  <div className="empty-state" style={{ padding: '32px 0' }}>
                    <div className="empty-state-icon">
                      <CheckCircleOutlined style={{ color: '#8EB69B', fontSize: 28 }} />
                    </div>
                    <Text style={{ color: '#8EB69B', fontWeight: 500, display: 'block' }}>
                      ¡Sin alertas activas!
                    </Text>
                    <Text style={{ color: 'rgba(142, 182, 155, 0.4)', fontSize: 12 }}>
                      Todos los lotes tienen fechas de caducidad válidas
                    </Text>
                  </div>
                ),
              }}
              className="hospital-table"
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}