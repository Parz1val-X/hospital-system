import { useEffect, useState, useMemo } from 'react'
import {
  Table, Button, Modal, Form, Input, Select,
  DatePicker, message, Typography, Tag, Row, Col,
} from 'antd'
import {
  PlusOutlined, TeamOutlined, SearchOutlined,
  ApartmentOutlined, IdcardOutlined, CalendarOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import api from '../api/axios'
import RolGuard from '../components/RolGuard'

const { Title, Text } = Typography
const { Option } = Select
const { Search } = Input

const DEPARTAMENTOS = [
  { id: 1, nombre: 'Medicina General' },
  { id: 2, nombre: 'Pediatría' },
  { id: 3, nombre: 'Cardiología' },
  { id: 4, nombre: 'Neurología' },
  { id: 5, nombre: 'Farmacia' },
  { id: 6, nombre: 'Administración' },
  { id: 7, nombre: 'Urgencias' },
]

const columnas = [
  { title: 'CI', key: 'ci',
    render: (_, r) => <Text strong style={{ color: '#DAF1DE' }}>{r.documento_identidad}</Text> },
  { title: 'Nombres',      dataIndex: 'nombres',             key: 'nombres' },
  { title: 'Apellidos',    dataIndex: 'apellidos',           key: 'apellidos' },
  { title: 'Licencia',     dataIndex: 'licencia_profesional',key: 'licencia' },
  { title: 'Departamento', dataIndex: 'nombre_departamento', key: 'depto',
    render: (d) => (
      <Tag style={{
        background: 'rgba(35, 83, 71, 0.5)',
        border: '1px solid rgba(142, 182, 155, 0.2)',
        color: '#8EB69B',
        borderRadius: 6,
      }}>{d}</Tag>
    ),
  },
  { title: 'Contratación', dataIndex: 'fecha_contratacion',  key: 'fecha',
    render: (f) => f ? dayjs(f).format('DD/MM/YYYY') : '—' },
]

export default function Personal() {
  const [personal, setPersonal] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [form] = Form.useForm()

  const cargar = () => {
    setLoading(true)
    api.get('/personal/')
      .then(r => setPersonal(r.data))
      .catch(() => message.error('Error al cargar personal'))
      .finally(() => setLoading(false))
  }

  useEffect(cargar, [])

  const filteredPersonal = useMemo(() => {
    if (!searchText) return personal
    const lower = searchText.toLowerCase()
    return personal.filter(p =>
      p.nombres?.toLowerCase().includes(lower) ||
      p.apellidos?.toLowerCase().includes(lower) ||
      p.documento_identidad?.toLowerCase().includes(lower) ||
      p.nombre_departamento?.toLowerCase().includes(lower)
    )
  }, [personal, searchText])

  // Department counts
  const deptCounts = useMemo(() => {
    const counts = {}
    personal.forEach(p => {
      const dept = p.nombre_departamento || 'Sin asignar'
      counts[dept] = (counts[dept] || 0) + 1
    })
    return counts
  }, [personal])

  const onGuardar = async () => {
    try {
      const v = await form.validateFields()
      setSaving(true)

      await api.post('/personal/completo', {
        persona: {
          documento_identidad: v.ci,
          nombres: v.nombres,
          apellidos: v.apellidos,
          fecha_nacimiento: v.fecha_nacimiento.format('YYYY-MM-DD'),
          id_ciudad: 1,
          direccion_calle: null,
        },
        id_departamento: v.id_departamento,
        licencia_profesional: v.licencia,
        fecha_contratacion: v.fecha_contratacion
          ? v.fecha_contratacion.format('YYYY-MM-DD')
          : dayjs().format('YYYY-MM-DD'),
      })

      message.success('Personal registrado exitosamente')
      setModalOpen(false)
      form.resetFields()
      cargar()
    } catch (err) {
      if (err?.errorFields) return
      message.error(err.response?.data?.detail || 'Error al registrar personal')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <Title level={4} style={{ margin: 0, color: '#DAF1DE' }}>
            <TeamOutlined style={{ marginRight: 8, color: '#8EB69B' }} />
            Personal médico
          </Title>
          <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 13 }}>
            Administración del equipo médico y administrativo
          </Text>
        </div>
        <RolGuard roles={['admin']}>
          <Button type="primary" icon={<PlusOutlined />} className="btn-glow"
            onClick={() => setModalOpen(true)}
            style={{
              borderRadius: 10,
              height: 40,
              fontWeight: 500,
              background: 'linear-gradient(135deg, #235347, #163832)',
              border: '1px solid rgba(142, 182, 155, 0.2)',
            }}>
            Registrar personal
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
              {personal.length}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Total personal
            </Text>
          </div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(35, 83, 71, 0.3), rgba(22, 56, 50, 0.4))' }}>
            <ApartmentOutlined style={{ color: '#235347', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {Object.keys(deptCounts).length}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Departamentos activos
            </Text>
          </div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(218, 241, 222, 0.1), rgba(142, 182, 155, 0.2))' }}>
            <IdcardOutlined style={{ color: '#DAF1DE', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {personal.filter(p => p.licencia_profesional).length}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Con licencia
            </Text>
          </div>
        </div>
      </div>

      {/* Department Badges */}
      {Object.keys(deptCounts).length > 0 && (
        <div className="dept-badges">
          {Object.entries(deptCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([dept, count]) => (
              <div key={dept} className="dept-badge">
                <span>{dept}</span>
                <span className="dept-badge-count">{count}</span>
              </div>
            ))
          }
        </div>
      )}

      {/* Search Bar */}
      <div className="search-filter-bar">
        <Search
          placeholder="Buscar por nombre, CI o departamento..."
          prefix={<SearchOutlined style={{ color: 'rgba(142, 182, 155, 0.3)' }} />}
          onChange={e => setSearchText(e.target.value)}
          allowClear
          style={{ flex: 1 }}
        />
        <Text style={{ color: 'rgba(142, 182, 155, 0.4)', fontSize: 12, whiteSpace: 'nowrap' }}>
          {filteredPersonal.length} de {personal.length} resultados
        </Text>
      </div>

      <Table
        dataSource={filteredPersonal}
        columns={columnas}
        rowKey="id_personal"
        loading={loading}
        size="middle"
        pagination={{ pageSize: 15 }}
        locale={{
          emptyText: (
            <div className="empty-state">
              <div className="empty-state-icon">
                <TeamOutlined style={{ color: '#8EB69B', fontSize: 28 }} />
              </div>
              <Text style={{ color: '#8EB69B', fontWeight: 500, display: 'block' }}>
                No hay personal registrado
              </Text>
              <Text style={{ color: 'rgba(142, 182, 155, 0.4)', fontSize: 12 }}>
                Registra nuevo personal para comenzar
              </Text>
            </div>
          ),
        }}
        className="hospital-table"
      />

      <Modal
        title="Registrar personal médico"
        open={modalOpen}
        onOk={onGuardar}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
        confirmLoading={saving}
        okText="Guardar"
        cancelText="Cancelar"
        width={560}
        className="hospital-modal"
        okButtonProps={{ className: 'btn-glow' }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="ci" label="Carnet de identidad"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="licencia" label="Licencia profesional"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Input placeholder="MP-12345" />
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
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="fecha_nacimiento" label="Fecha de nacimiento"
                rules={[{ required: true, message: 'Requerido' }]}>
                <DatePicker style={{ width: '100%' }}
                  disabledDate={(d) => d && d > dayjs().endOf('day')} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="id_departamento" label="Departamento"
                rules={[{ required: true, message: 'Requerido' }]}>
                <Select placeholder="Selecciona">
                  {DEPARTAMENTOS.map(d => (
                    <Option key={d.id} value={d.id}>{d.nombre}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="fecha_contratacion" label="Fecha de contratación">
            <DatePicker style={{ width: '100%' }}
              defaultValue={dayjs()}
              disabledDate={(d) => d && d > dayjs().endOf('day')} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}