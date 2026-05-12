import { useEffect, useState, useMemo } from 'react'
import {
  Tabs, Table, Tag, Card, Form, Select, Input,
  InputNumber, Button, Space, Divider, message, Typography,
  Row, Col, Alert
} from 'antd'
import {
  PlusOutlined, MinusCircleOutlined, WarningOutlined,
  MedicineBoxOutlined, CheckCircleOutlined, InfoCircleOutlined,
  FileDoneOutlined, ExclamationCircleOutlined, ShoppingCartOutlined
} from '@ant-design/icons'
import { alertasCaducidad, registrarDispensacion, obtenerMedicamentos, crearMedicamento, crearLote } from '../api/farmacia'
import { listarPersonal } from '../api/personal'
import RolGuard from '../components/RolGuard'

const { Title, Text } = Typography
const { Option } = Select
const { TextArea } = Input

const colAlertas = [
  { title: 'Medicamento',  dataIndex: 'nombre_generico', key: 'med',
    render: (t) => <Text strong style={{ color: '#DAF1DE' }}>{t}</Text> },
  { title: 'Concentración',dataIndex: 'concentracion',   key: 'conc' },
  { title: 'Lote',         dataIndex: 'numero_lote',     key: 'lote' },
  { title: 'Caducidad',    dataIndex: 'fecha_caducidad', key: 'cad' },
  { title: 'Días restantes',dataIndex: 'dias_restantes',  key: 'dias',
    render: d => (
      <Tag style={{
        background: d <= 7 ? 'rgba(231, 76, 60, 0.2)' : d <= 15 ? 'rgba(230, 126, 34, 0.2)' : 'rgba(241, 196, 15, 0.15)',
        border: `1px solid ${d <= 7 ? 'rgba(231, 76, 60, 0.4)' : d <= 15 ? 'rgba(230, 126, 34, 0.4)' : 'rgba(241, 196, 15, 0.3)'}`,
        color: d <= 7 ? '#e74c3c' : d <= 15 ? '#e67e22' : '#f1c40f',
        borderRadius: 6,
        fontWeight: 600,
        padding: '2px 10px',
      }}>{d} días</Tag>
    ),
  },
  { title: 'Stock disponible',dataIndex: 'cantidad_stock',  key: 'stock',
    render: (s) => (
      <span style={{ color: s < 10 ? '#e74c3c' : '#DAF1DE', fontWeight: s < 10 ? 600 : 400 }}>
        {s} unid.
      </span>
    )
  },
]

function AlertasCaducidad({ alertas, loading }) {
  const criticos = alertas.filter(a => a.dias_restantes <= 15).length
  
  return (
    <div className="fade-in">
      {criticos > 0 && (
        <Alert
          message={`Hay ${criticos} lotes con fecha de caducidad crítica (≤ 15 días). Se recomienda retirarlos o priorizar su uso.`}
          type="error"
          showIcon
          icon={<ExclamationCircleOutlined className="pulse-alert" />}
          style={{ 
            marginBottom: 20, 
            background: 'rgba(231, 76, 60, 0.1)', 
            border: '1px solid rgba(231, 76, 60, 0.3)',
            borderRadius: 10
          }}
        />
      )}
      <Table
        dataSource={alertas}
        columns={colAlertas}
        rowKey="id_lote"
        loading={loading}
        size="middle"
        pagination={{ pageSize: 10 }}
        className="hospital-table"
        locale={{ 
          emptyText: (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <div className="empty-state-icon">
                <CheckCircleOutlined style={{ color: '#8EB69B', fontSize: 32 }} />
              </div>
              <Text style={{ color: '#DAF1DE', fontWeight: 500, display: 'block', fontSize: 16 }}>
                Inventario en estado óptimo
              </Text>
              <Text style={{ color: 'rgba(142, 182, 155, 0.6)', marginTop: 8, display: 'block' }}>
                No se encontraron lotes próximos a caducar en los siguientes 30 días.
              </Text>
            </div>
          ) 
        }}
      />
    </div>
  )
}

function FormInventario() {
  const [formMed] = Form.useForm()
  const [formLote] = Form.useForm()
  const [medicamentos, setMedicamentos] = useState([])
  const [loading, setLoading] = useState(false)

  const cargarMedicamentos = () => {
    obtenerMedicamentos()
      .then(r => setMedicamentos(r.data))
      .catch(() => message.error('Error al cargar medicamentos'))
  }

  useEffect(() => {
    cargarMedicamentos()
  }, [])

  const onGuardarMed = async () => {
    try {
      const v = await formMed.validateFields()
      setLoading(true)
      await crearMedicamento(v)
      message.success('Medicamento registrado exitosamente')
      formMed.resetFields()
      cargarMedicamentos()
    } catch (err) {
      if (err?.errorFields) return
      message.error(err.response?.data?.detail || 'Error al registrar medicamento')
    } finally {
      setLoading(false)
    }
  }

  const onGuardarLote = async () => {
    try {
      const v = await formLote.validateFields()
      setLoading(true)
      await crearLote(v)
      message.success('Lote registrado exitosamente')
      formLote.resetFields()
    } catch (err) {
      if (err?.errorFields) return
      message.error(err.response?.data?.detail || 'Error al registrar lote')
    } finally {
      setLoading(false)
    }
  }

  return (
    <RolGuard
      roles={['admin', 'farmaceutico']}
      fallback={<Alert message="Acceso restringido a personal de farmacia" type="error" showIcon />}
    >
      <div className="fade-in">
        <Row gutter={24}>
          <Col xs={24} lg={12}>
            <Card className="glass-card" title={<Text style={{ color: '#DAF1DE' }}>Registrar Nuevo Medicamento</Text>}>
              <Form form={formMed} layout="vertical">
                <Form.Item name="nombre_generico" label="Nombre Genérico" rules={[{ required: true }]}>
                  <Input placeholder="Ej: Paracetamol" size="large" />
                </Form.Item>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item name="concentracion" label="Concentración" rules={[{ required: true }]}>
                      <Input placeholder="Ej: 500mg" size="large" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="id_forma" label="Forma (ID)" rules={[{ required: true }]}>
                      <InputNumber style={{ width: '100%' }} min={1} placeholder="Ej: 1" size="large" />
                    </Form.Item>
                  </Col>
                </Row>
                <Button type="primary" onClick={onGuardarMed} loading={loading} block
                  style={{ background: 'linear-gradient(135deg, #235347, #163832)', borderColor: 'rgba(142, 182, 155, 0.2)' }}>
                  Registrar Medicamento
                </Button>
              </Form>
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card className="glass-card" title={<Text style={{ color: '#DAF1DE' }}>Registrar Lote de Inventario</Text>}>
              <Form form={formLote} layout="vertical">
                <Form.Item name="id_medicamento" label="Medicamento" rules={[{ required: true }]}>
                  <Select placeholder="Seleccione un medicamento" showSearch optionFilterProp="children" size="large">
                    {medicamentos.map(m => (
                      <Option key={m.id_medicamento} value={m.id_medicamento}>
                        {m.nombre_generico} - {m.concentracion}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item name="numero_lote" label="Número de Lote" rules={[{ required: true }]}>
                      <Input placeholder="Ej: LOTE-1234" size="large" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="cantidad_stock" label="Cantidad en Stock" rules={[{ required: true }]}>
                      <InputNumber style={{ width: '100%' }} min={1} placeholder="Unidades" size="large" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="fecha_caducidad" label="Fecha de Caducidad" rules={[{ required: true }]}>
                  <Input type="date" size="large" style={{ background: 'rgba(11, 43, 38, 0.5)', color: '#DAF1DE', borderColor: 'rgba(142, 182, 155, 0.2)' }} />
                </Form.Item>
                <Button type="primary" onClick={onGuardarLote} loading={loading} block
                  style={{ background: 'linear-gradient(135deg, #235347, #163832)', borderColor: 'rgba(142, 182, 155, 0.2)' }}>
                  Ingresar Lote
                </Button>
              </Form>
            </Card>
          </Col>
        </Row>
      </div>
    </RolGuard>
  )
}

function FormDispensacion() {
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const [personal, setPersonal] = useState([])
  const [lotes, setLotes] = useState([])

  useEffect(() => {
    listarPersonal().then(r => setPersonal(r.data)).catch(() => {})
    alertasCaducidad(9999).then(r => setLotes(r.data)).catch(() => {})
  }, [])

  const onGuardar = async () => {
    try {
      const v = await form.validateFields()
      setSaving(true)
      await registrarDispensacion({
        id_receta: v.id_receta,
        id_medico_autorizante: v.id_medico || null,
        observaciones: v.observaciones || null,
        detalle: (v.lotes || []).map(l => ({
          id_lote: l.id_lote,
          cantidad: l.cantidad,
        })),
      })
      message.success('Dispensación registrada exitosamente')
      form.resetFields()
      // Actualizar los lotes disponibles después de dispensar
      alertasCaducidad(9999).then(r => setLotes(r.data))
    } catch (err) {
      if (err?.errorFields) return
      message.error(err.response?.data?.detail || 'Error al registrar dispensación')
    } finally {
      setSaving(false)
    }
  }

  return (
    <RolGuard
      roles={['admin', 'farmaceutico']}
      fallback={
        <div className="empty-state">
          <div className="empty-state-icon">
            <InfoCircleOutlined style={{ color: '#8EB69B', fontSize: 28 }} />
          </div>
          <Text style={{ color: '#DAF1DE', fontWeight: 500, display: 'block', fontSize: 16 }}>
            Acceso restringido
          </Text>
          <Text style={{ color: 'rgba(142, 182, 155, 0.6)', marginTop: 8, display: 'block' }}>
            Solo el personal de farmacia autorizado puede registrar dispensaciones de medicamentos.
          </Text>
        </div>
      }
    >
      <div className="fade-in">
        <Row gutter={24}>
          <Col xs={24} lg={16}>
            <Card className="glass-card" style={{ width: '100%' }}>
              <Form form={form} layout="vertical">
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item name="id_receta" label="N° de Receta Médica"
                      rules={[{ required: true, message: 'Requerido' }]}
                      tooltip="Ingrese el número o ID que figura en la receta impresa del paciente">
                      <InputNumber style={{ width: '100%' }} min={1} placeholder="Ej: 10542" size="large" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="id_medico" label="Médico Autorizante">
                      <Select placeholder="Seleccionar Médico (Opcional)" allowClear showSearch optionFilterProp="children" size="large">
                        {personal.map(p => (
                          <Option key={p.id_personal} value={p.id_personal}>
                            {p.nombres} {p.apellidos} - {p.licencia_profesional}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
                
                <Form.Item name="observaciones" label="Observaciones">
                  <TextArea rows={3} placeholder="Instrucciones adicionales o notas de dispensación..." />
                </Form.Item>

                <Divider orientation="left" className="section-divider" style={{ marginTop: 24 }}>
                  Detalle de medicamentos a dispensar
                </Divider>
                
                <Form.List name="lotes" rules={[{
                  validator: async (_, lotes) => {
                    if (!lotes || lotes.length === 0)
                      return Promise.reject('Agrega al menos un lote de medicamento para dispensar')
                  }
                }]}>
                  {(fields, { add, remove }, { errors }) => (
                    <div style={{ background: 'rgba(11, 43, 38, 0.3)', padding: 16, borderRadius: 12, border: '1px solid rgba(142, 182, 155, 0.08)' }}>
                      {fields.map(({ key, name, ...rest }) => (
                        <Space key={key} align="baseline" style={{ marginBottom: 12, display: 'flex', background: 'rgba(35, 83, 71, 0.1)', padding: '12px 16px', borderRadius: 8, border: '1px solid rgba(142, 182, 155, 0.1)' }}>
                          <Form.Item {...rest} name={[name, 'id_lote']} label="Medicamento (Lote)"
                            rules={[{ required: true, message: 'Requerido' }]} style={{ marginBottom: 0, flex: 1 }}>
                            <Select placeholder="Buscar medicamento o lote..." showSearch optionFilterProp="children">
                              {lotes.map(l => (
                                <Option key={l.id_lote} value={l.id_lote} disabled={l.cantidad_stock <= 0}>
                                  {l.nombre_generico} ({l.concentracion}) - Lote: {l.numero_lote} (Stock: {l.cantidad_stock})
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                          <Form.Item {...rest} name={[name, 'cantidad']} label="Cantidad"
                            rules={[{ required: true, message: 'Requerido' }]} style={{ marginBottom: 0 }}>
                            <InputNumber placeholder="Unidades" min={1} style={{ width: 120 }} />
                          </Form.Item>
                          <Button type="text" danger icon={<MinusCircleOutlined />} onClick={() => remove(name)} style={{ marginTop: 30 }} />
                        </Space>
                      ))}
                      <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />} block
                        style={{
                          borderColor: 'rgba(142, 182, 155, 0.2)',
                          color: '#8EB69B',
                          borderRadius: 8,
                          height: 44,
                          marginTop: fields.length > 0 ? 8 : 0
                        }}>
                        Añadir lote de medicamento
                      </Button>
                      <Form.ErrorList errors={errors} style={{ color: '#e74c3c', marginTop: 12 }} />
                    </div>
                  )}
                </Form.List>

                <Form.Item style={{ marginTop: 32, marginBottom: 0 }}>
                  <Button type="primary" onClick={onGuardar} loading={saving} block
                    className="btn-glow"
                    icon={<FileDoneOutlined />}
                    style={{
                      height: 48,
                      borderRadius: 10,
                      fontWeight: 600,
                      fontSize: 16,
                      background: 'linear-gradient(135deg, #235347, #163832)',
                      border: '1px solid rgba(142, 182, 155, 0.2)',
                    }}>
                    Completar Dispensación
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>
          
          <Col xs={24} lg={8}>
            <div className="info-panel">
              <div className="info-panel-title">
                <InfoCircleOutlined style={{ color: '#8EB69B', fontSize: 18 }} />
                <Text style={{ color: '#DAF1DE', fontSize: 16, fontWeight: 600 }}>Protocolo de Dispensación</Text>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="info-panel-item">
                  <div className="info-panel-dot" />
                  <Text style={{ color: 'rgba(142, 182, 155, 0.8)', fontSize: 13 }}>
                    Verifique siempre el <Text strong style={{ color: '#8EB69B' }}>ID de Receta</Text> contra el documento físico o digital antes de dispensar.
                  </Text>
                </div>
                
                <div className="info-panel-item">
                  <div className="info-panel-dot" style={{ background: '#e67e22' }} />
                  <Text style={{ color: 'rgba(142, 182, 155, 0.8)', fontSize: 13 }}>
                    Asegúrese de seleccionar el <Text strong style={{ color: '#8EB69B' }}>Lote correcto</Text>. El sistema utiliza FIFO automáticamente, pero la validación manual es requerida.
                  </Text>
                </div>
                
                <div className="info-panel-item">
                  <div className="info-panel-dot" />
                  <Text style={{ color: 'rgba(142, 182, 155, 0.8)', fontSize: 13 }}>
                    No se puede dispensar una cantidad mayor al stock disponible actual en el lote seleccionado.
                  </Text>
                </div>
              </div>
              
              <div style={{ marginTop: 32, textAlign: 'center', opacity: 0.5 }}>
                <ShoppingCartOutlined style={{ fontSize: 48, color: '#8EB69B' }} />
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </RolGuard>
  )
}

export default function Farmacia() {
  const [alertas, setAlertas] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    alertasCaducidad(30)
      .then(r => setAlertas(r.data))
      .catch(() => message.error('Error al cargar alertas'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <Title level={4} style={{ margin: 0, color: '#DAF1DE' }}>
            <MedicineBoxOutlined style={{ marginRight: 8, color: '#8EB69B' }} />
            Farmacia
          </Title>
          <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 13 }}>
            Gestión de inventario y dispensación de medicamentos
          </Text>
        </div>
      </div>

      {/* Mini Stats for Farmacia */}
      <div className="mini-stats-row fade-in-stagger" style={{ marginBottom: 24 }}>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(230, 126, 34, 0.1), rgba(230, 126, 34, 0.2))' }}>
            <WarningOutlined style={{ color: '#e67e22', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {alertas.length}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Alertas activas
            </Text>
          </div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(231, 76, 60, 0.1), rgba(231, 76, 60, 0.2))' }}>
            <ExclamationCircleOutlined style={{ color: '#e74c3c', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {alertas.filter(a => a.dias_restantes <= 15).length}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Riesgo Crítico
            </Text>
          </div>
        </div>
        <div className="mini-stat-card">
          <div className="mini-stat-icon" style={{ background: 'linear-gradient(135deg, rgba(142, 182, 155, 0.2), rgba(35, 83, 71, 0.3))' }}>
            <MedicineBoxOutlined style={{ color: '#8EB69B', fontSize: 18 }} />
          </div>
          <div>
            <Text style={{ color: '#DAF1DE', fontSize: 20, fontWeight: 700, display: 'block', lineHeight: 1 }}>
              {alertas.reduce((acc, a) => acc + (a.cantidad_stock || 0), 0)}
            </Text>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Unidades en riesgo
            </Text>
          </div>
        </div>
      </div>

      <Tabs
        className="hospital-tabs"
        type="card"
        items={[
          {
            key: 'alertas',
            label: <span style={{ padding: '0 8px' }}><WarningOutlined /> Control de Caducidad</span>,
            children: (
              <Card className="glass-card" style={{ borderTopLeftRadius: 0 }}>
                <AlertasCaducidad alertas={alertas} loading={loading} />
              </Card>
            ),
          },
          {
            key: 'dispensacion',
            label: <span style={{ padding: '0 8px' }}><ShoppingCartOutlined /> Registrar Dispensación</span>,
            children: (
              <Card className="glass-card" style={{ borderTopLeftRadius: 0, padding: 0, background: 'transparent', border: 'none', boxShadow: 'none' }}>
                <FormDispensacion />
              </Card>
            ),
          },
          {
            key: 'inventario',
            label: <span style={{ padding: '0 8px' }}><PlusOutlined /> Registrar Inventario</span>,
            children: (
              <Card className="glass-card" style={{ borderTopLeftRadius: 0, padding: 0, background: 'transparent', border: 'none', boxShadow: 'none' }}>
                <FormInventario />
              </Card>
            ),
          },
        ]}
      />
    </div>
  )
}