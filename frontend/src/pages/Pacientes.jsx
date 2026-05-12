import { useEffect, useState, useMemo } from 'react'
import {
  Table, Button, Modal, Form, Input, Select, DatePicker,
  message, Typography, Tag, Row, Col,
} from 'antd'
import {
  PlusOutlined, UserOutlined, SearchOutlined,
  HeartOutlined, IdcardOutlined, TeamOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { listarPacientes, crearPaciente } from '../api/pacientes'
import RolGuard from '../components/RolGuard'

const { Title, Text } = Typography
const { Option } = Select
const { Search } = Input

const GRUPOS = [
  { id: 1, label: 'A+' }, { id: 2, label: 'A-' },
  { id: 3, label: 'B+' }, { id: 4, label: 'B-' },
  { id: 5, label: 'AB+' }, { id: 6, label: 'AB-' },
  { id: 7, label: 'O+' }, { id: 8, label: 'O-' },
]

const columnas = [
  { title: 'CI',        dataIndex: 'documento_identidad', key: 'ci',
    render: (t) => <Text strong style={{ color: '#DAF1DE' }}>{t}</Text> },
  { title: 'Nombres',   dataIndex: 'nombres',             key: 'nombres' },
  { title: 'Apellidos', dataIndex: 'apellidos',           key: 'apellidos' },
  { title: 'Grupo',     dataIndex: 'grupo_sanguineo',     key: 'grupo',
    render: (g) => (
      <Tag style={{
        background: 'rgba(35, 83, 71, 0.5)',
        border: '1px solid rgba(142, 182, 155, 0.2)',
        color: '#DAF1DE',
        borderRadius: 6,
        fontWeight: 600,
      }}>{g}</Tag>
    ),
  },
]

export default function Pacientes() {
  const [pacientes, setPacientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [form] = Form.useForm()

  const cargar = () => {
    setLoading(true)
    listarPacientes()
      .then(r => setPacientes(r.data))
      .catch(() => message.error('Error al cargar pacientes'))
      .finally(() => setLoading(false))
  }

  useEffect(cargar, [])

  const filteredPacientes = useMemo(() => {
    if (!searchText) return pacientes
    const lower = searchText.toLowerCase()
    return pacientes.filter(p =>
      p.nombres?.toLowerCase().includes(lower) ||
      p.apellidos?.toLowerCase().includes(lower) ||
      p.documento_identidad?.toLowerCase().includes(lower)
    )
  }, [pacientes, searchText])

  // Calculate group stats
  const grupoStats = useMemo(() => {
    const counts = {}
    pacientes.forEach(p => {
      const g = p.grupo_sanguineo || 'N/A'
      counts[g] = (counts[g] || 0) + 1
    })
    return counts
  }, [pacientes])

  const grupoMasComun = useMemo(() => {
    const entries = Object.entries(grupoStats)
    if (entries.length === 0) return '—'
    return entries.sort((a, b) => b[1] - a[1])[0][0]
  }, [grupoStats])

  const onGuardar = async () => {
    try {
      const valores = await form.validateFields()
      setSaving(true)
      await crearPaciente({
        persona: {
          documento_identidad: valores.ci,
          nombres: valores.nombres,
          apellidos: valores.apellidos,
          fecha_nacimiento: valores.fecha_nacimiento.format('YYYY-MM-DD'),
          id_ciudad: 1,
          direccion_calle: valores.direccion || null,
        },
        id_grupo_sanguineo: valores.grupo_sanguineo,
        telefonos: valores.telefono ? [valores.telefono] : [],
      })
      message.success('Paciente registrado exitosamente')
      setModalOpen(false)
      form.resetFields()
      cargar()
    } catch (err) {
      if (err?.errorFields) return
      message.error(err.response?.data?.detail || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <Title level={4} style={{ margin: 0, color: '#DAF1DE' }}>
            <UserOutlined style={{ marginRight: 8, color: '#8EB69B' }} />
            Pacientes
          </Title>
          <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 13 }}>
            Gestión y registro de pacientes del hospital
          </Text>
        </div>
        <RolGuard roles={['admin', 'recepcionista']}>
          <Button type="primary" icon={<PlusOutlined />} className="btn-glow"
            onClick={() => setModalOpen(true)}
            style={{
              borderRadius: 10,
              height: 40,
              fontWeight: 500,
              background: 'linear-gradient(135deg, #235347, #163832)',
              border: '1px solid rgba(142, 182, 155, 0.2)',
            }}>
            Nuevo paciente
          </Button>
        </RolGuard>
      </div>

      {/* Mini Stats */}
      <div className="mini-stats-row fade-in-stagger">
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(142, 182, 155, 0.2), rgba(35, 83, 71, 0.3))' }}>
            <TeamOutlined style={{ color: '#8EB69B', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {pacientes.length}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Total registrados
            </Text>
          </div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(218, 241, 222, 0.1), rgba(142, 182, 155, 0.2))' }}>
            <HeartOutlined style={{ color: '#DAF1DE', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {grupoMasComun}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Grupo más común
            </Text>
          </div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(35, 83, 71, 0.3), rgba(22, 56, 50, 0.4))' }}>
            <IdcardOutlined style={{ color: '#235347', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {Object.keys(grupoStats).length}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Tipos de sangre
            </Text>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="search-filter-bar">
        <Search
          placeholder="Buscar por nombre, apellido o CI..."
          prefix={<SearchOutlined style={{ color: 'rgba(142, 182, 155, 0.3)' }} />}
          onChange={e => setSearchText(e.target.value)}
          allowClear
          style={{ flex: 1 }}
        />
        <Text style={{ color: 'rgba(142, 182, 155, 0.4)', fontSize: 12, whiteSpace: 'nowrap' }}>
          {filteredPacientes.length} de {pacientes.length} resultados
        </Text>
      </div>

      <Table
        dataSource={filteredPacientes}
        columns={columnas}
        rowKey="id_paciente"
        loading={loading}
        size="middle"
        pagination={{ pageSize: 15 }}
        className="hospital-table"
        locale={{
          emptyText: (
            <div className="empty-state">
              <div className="empty-state-icon">
                <UserOutlined style={{ color: '#8EB69B', fontSize: 28 }} />
              </div>
              <Text style={{ color: '#8EB69B', fontWeight: 500, display: 'block' }}>
                No hay pacientes registrados
              </Text>
              <Text style={{ color: 'rgba(142, 182, 155, 0.4)', fontSize: 12 }}>
                Registra un nuevo paciente para comenzar
              </Text>
            </div>
          ),
        }}
      />

      <Modal
        title="Registrar paciente"
        open={modalOpen}
        onOk={onGuardar}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
        confirmLoading={saving}
        okText="Guardar"
        cancelText="Cancelar"
        width={520}
        className="hospital-modal"
        okButtonProps={{ className: 'btn-glow' }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="ci" label="Carnet de identidad"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input placeholder="12345678" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="grupo_sanguineo" label="Grupo sanguíneo"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Select placeholder="Selecciona">
                  {GRUPOS.map(g => <Option key={g.id} value={g.id}>{g.label}</Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="nombres" label="Nombres"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="apellidos" label="Apellidos"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="fecha_nacimiento" label="Fecha de nacimiento"
            rules={[{ required: true, message: 'Requerido' }]}>
            <DatePicker style={{ width: '100%' }}
              disabledDate={(d) => d && d > dayjs().endOf('day')} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="telefono" label="Teléfono (opcional)">
                <Input placeholder="76543210" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="direccion" label="Dirección (opcional)">
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  )
}