import { useEffect, useState, useMemo } from 'react'
import {
  Table, Button, Modal, Form, Select, DatePicker,
  message, Typography, Tag, Input, Row, Col,
} from 'antd'
import {
  PlusOutlined, CalendarOutlined, SearchOutlined,
  CheckCircleOutlined, ClockCircleOutlined,
  CloseCircleOutlined, ExclamationCircleOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { listarCitas, crearCita, actualizarEstadoCita } from '../api/citas'
import { listarPacientes } from '../api/pacientes'
import { listarPersonal } from '../api/personal'
import RolGuard from '../components/RolGuard'

const { Title, Text } = Typography
const { Option } = Select
const { Search } = Input

const COLORES_ESTADO = {
  programada: { bg: 'rgba(142, 182, 155, 0.2)', border: 'rgba(142, 182, 155, 0.4)', color: '#8EB69B' },
  completada: { bg: 'rgba(35, 83, 71, 0.5)', border: 'rgba(35, 83, 71, 0.7)', color: '#DAF1DE' },
  cancelada:  { bg: 'rgba(231, 76, 60, 0.15)', border: 'rgba(231, 76, 60, 0.3)', color: '#e74c3c' },
  no_asistio: { bg: 'rgba(230, 126, 34, 0.15)', border: 'rgba(230, 126, 34, 0.3)', color: '#e67e22' },
}

const ESTADOS = [
  { id: 1, label: 'Programada' }, { id: 2, label: 'Completada' },
  { id: 3, label: 'Cancelada' },  { id: 4, label: 'No asistió' },
]

const FILTROS_ESTADO = [
  { key: 'todos', label: 'Todos', icon: null },
  { key: 'programada', label: 'Programada', icon: <ClockCircleOutlined /> },
  { key: 'completada', label: 'Completada', icon: <CheckCircleOutlined /> },
  { key: 'cancelada', label: 'Cancelada', icon: <CloseCircleOutlined /> },
  { key: 'no_asistio', label: 'No asistió', icon: <ExclamationCircleOutlined /> },
]

export default function Citas() {
  const [citas, setCitas] = useState([])
  const [pacientes, setPacientes] = useState([])
  const [personal, setPersonal] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [form] = Form.useForm()

  const cargar = () => {
    setLoading(true)
    Promise.all([listarCitas(), listarPacientes(), listarPersonal()])
      .then(([rC, rP, rPer]) => {
        setCitas(rC.data)
        setPacientes(rP.data)
        setPersonal(rPer.data)
      })
      .catch(() => message.error('Error al cargar datos'))
      .finally(() => setLoading(false))
  }

  useEffect(cargar, [])

  const filteredCitas = useMemo(() => {
    let result = citas
    if (filtroEstado !== 'todos') {
      result = result.filter(c => c.estado === filtroEstado)
    }
    if (searchText) {
      const lower = searchText.toLowerCase()
      result = result.filter(c => {
        const p = pacientes.find(p => p.id_paciente === c.id_paciente)
        const m = personal.find(p => p.id_personal === c.id_personal)
        const pacName = p ? `${p.nombres} ${p.apellidos}`.toLowerCase() : ''
        const medName = m ? `${m.nombres} ${m.apellidos}`.toLowerCase() : ''
        return pacName.includes(lower) || medName.includes(lower)
      })
    }
    return result
  }, [citas, filtroEstado, searchText, pacientes, personal])

  // Stats
  const statsProgramadas = citas.filter(c => c.estado === 'programada').length
  const statsCompletadas = citas.filter(c => c.estado === 'completada').length
  const statsCanceladas = citas.filter(c => c.estado === 'cancelada').length

  const cambiarEstado = async (id, id_estado) => {
    try {
      await actualizarEstadoCita(id, id_estado)
      message.success('Estado actualizado')
      cargar()
    } catch {
      message.error('Error al actualizar estado')
    }
  }

  const columnas = [
    { title: 'Paciente', key: 'paciente',
      render: (_, r) => {
        const p = pacientes.find(p => p.id_paciente === r.id_paciente)
        return <Text strong style={{ color: '#DAF1DE' }}>
          {p ? `${p.nombres} ${p.apellidos}` : r.id_paciente}
        </Text>
      }
    },
    { title: 'Médico', key: 'medico',
      render: (_, r) => {
        const m = personal.find(p => p.id_personal === r.id_personal)
        return m ? `${m.nombres} ${m.apellidos}` : r.id_personal
      }
    },
    { title: 'Fecha y hora', dataIndex: 'fecha_hora', key: 'fecha',
      render: (f) => dayjs(f).format('DD/MM/YYYY HH:mm') },
    { title: 'Estado', dataIndex: 'estado', key: 'estado',
      render: (e) => {
        const s = COLORES_ESTADO[e] || { bg: 'transparent', border: 'transparent', color: '#8EB69B' }
        return (
          <Tag style={{
            background: s.bg,
            border: `1px solid ${s.border}`,
            color: s.color,
            borderRadius: 6,
            fontWeight: 600,
            textTransform: 'capitalize',
          }}>{e}</Tag>
        )
      }
    },
    { title: 'Acciones', key: 'acciones',
      render: (_, r) => (
        <RolGuard roles={['admin', 'recepcionista', 'medico']}>
          <Select
            size="small"
            defaultValue={ESTADOS.find(e => e.label.toLowerCase() === r.estado)?.id || 1}
            onChange={(val) => cambiarEstado(r.id_cita, val)}
            style={{ width: 140 }}
          >
            {ESTADOS.map(e => <Option key={e.id} value={e.id}>{e.label}</Option>)}
          </Select>
        </RolGuard>
      ),
    },
  ]

  const onGuardar = async () => {
    try {
      const v = await form.validateFields()
      setSaving(true)
      await crearCita({
        id_paciente: v.id_paciente,
        id_personal: v.id_personal,
        fecha_hora: v.fecha_hora.toISOString(),
        id_estado: 1,
      })
      message.success('Cita creada')
      setModalOpen(false)
      form.resetFields()
      cargar()
    } catch (err) {
      if (err?.errorFields) return
      message.error(err.response?.data?.detail || 'Error al crear cita')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <Title level={4} style={{ margin: 0, color: '#DAF1DE' }}>
            <CalendarOutlined style={{ marginRight: 8, color: '#8EB69B' }} />
            Citas
          </Title>
          <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 13 }}>
            Agendamiento y seguimiento de citas médicas
          </Text>
        </div>
        <RolGuard roles={['admin', 'recepcionista', 'medico']}>
          <Button type="primary" icon={<PlusOutlined />} className="btn-glow"
            onClick={() => setModalOpen(true)}
            style={{
              borderRadius: 10,
              height: 40,
              fontWeight: 500,
              background: 'linear-gradient(135deg, #235347, #163832)',
              border: '1px solid rgba(142, 182, 155, 0.2)',
            }}>
            Nueva cita
          </Button>
        </RolGuard>
      </div>

      {/* Mini Stats */}
      <div className="mini-stats-row fade-in-stagger">
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(142, 182, 155, 0.2), rgba(35, 83, 71, 0.3))' }}>
            <CalendarOutlined style={{ color: '#8EB69B', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {citas.length}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Total citas
            </Text>
          </div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(218, 241, 222, 0.1), rgba(142, 182, 155, 0.2))' }}>
            <ClockCircleOutlined style={{ color: '#DAF1DE', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {statsProgramadas}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Programadas
            </Text>
          </div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(35, 83, 71, 0.3), rgba(22, 56, 50, 0.4))' }}>
            <CheckCircleOutlined style={{ color: '#235347', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {statsCompletadas}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Completadas
            </Text>
          </div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(231, 76, 60, 0.1), rgba(231, 76, 60, 0.2))' }}>
            <CloseCircleOutlined style={{ color: '#e74c3c', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {statsCanceladas}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Canceladas
            </Text>
          </div>
        </div>
      </div>

      {/* Search + Filter Bar */}
      <div className="search-filter-bar">
        <Search
          placeholder="Buscar por paciente o médico..."
          prefix={<SearchOutlined style={{ color: 'rgba(142, 182, 155, 0.3)' }} />}
          onChange={e => setSearchText(e.target.value)}
          allowClear
          style={{ maxWidth: 320 }}
        />
        <div style={{ width: 1, height: 24, background: 'rgba(142, 182, 155, 0.1)' }} />
        <div className="filter-tags">
          {FILTROS_ESTADO.map(f => (
            <Tag
              key={f.key}
              className={`filter-tag ${filtroEstado === f.key ? 'filter-tag--active' : ''}`}
              onClick={() => setFiltroEstado(f.key)}
              style={{
                background: filtroEstado === f.key ? undefined : 'rgba(35, 83, 71, 0.2)',
                border: filtroEstado === f.key ? undefined : '1px solid rgba(142, 182, 155, 0.1)',
                color: filtroEstado === f.key ? undefined : 'rgba(142, 182, 155, 0.6)',
              }}
            >
              {f.icon} {f.label}
            </Tag>
          ))}
        </div>
        <Text style={{ color: 'rgba(142, 182, 155, 0.4)', fontSize: 12, whiteSpace: 'nowrap', marginLeft: 'auto' }}>
          {filteredCitas.length} resultado{filteredCitas.length !== 1 ? 's' : ''}
        </Text>
      </div>

      <Table dataSource={filteredCitas} columns={columnas} rowKey="id_cita"
        loading={loading} size="middle" pagination={{ pageSize: 15 }}
        className="hospital-table"
        locale={{
          emptyText: (
            <div className="empty-state">
              <div className="empty-state-icon">
                <CalendarOutlined style={{ color: '#8EB69B', fontSize: 28 }} />
              </div>
              <Text style={{ color: '#8EB69B', fontWeight: 500, display: 'block' }}>
                No hay citas {filtroEstado !== 'todos' ? `con estado "${filtroEstado}"` : 'registradas'}
              </Text>
              <Text style={{ color: 'rgba(142, 182, 155, 0.4)', fontSize: 12 }}>
                {filtroEstado !== 'todos' ? 'Prueba cambiando el filtro' : 'Agenda una nueva cita para comenzar'}
              </Text>
            </div>
          ),
        }}
      />

      <Modal title="Agendar cita" open={modalOpen}
        onOk={onGuardar} onCancel={() => { setModalOpen(false); form.resetFields() }}
        confirmLoading={saving} okText="Guardar" cancelText="Cancelar"
        className="hospital-modal" okButtonProps={{ className: 'btn-glow' }}>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="id_paciente" label="Paciente"
            rules={[{ required: true, message: 'Requerido' }]}>
            <Select showSearch placeholder="Buscar paciente"
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())}>
              {pacientes.map(p => (
                <Option key={p.id_paciente} value={p.id_paciente}>
                  {p.nombres} {p.apellidos} — {p.documento_identidad}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="id_personal" label="Médico"
            rules={[{ required: true, message: 'Requerido' }]}>
            <Select showSearch placeholder="Buscar médico"
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())}>
              {personal.map(p => (
                <Option key={p.id_personal} value={p.id_personal}>
                  {p.nombres} {p.apellidos}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="fecha_hora" label="Fecha y hora"
            rules={[{ required: true, message: 'Requerido' }]}>
            <DatePicker showTime format="DD/MM/YYYY HH:mm"
              style={{ width: '100%' }}
              disabledDate={(d) => d && d < dayjs().startOf('day')} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}