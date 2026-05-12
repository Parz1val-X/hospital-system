import { useEffect, useState } from 'react'
import {
  Form, Select, Input, Button, Card, InputNumber,
  message, Typography, Space, Divider, Tag, Row, Col
} from 'antd'
import {
  PlusOutlined, MinusCircleOutlined, FileTextOutlined,
  InfoCircleOutlined, MedicineBoxOutlined, HeartOutlined
} from '@ant-design/icons'
import { listarCitas } from '../api/citas'
import { listarPacientes } from '../api/pacientes'
import { registrarConsulta, listarCIE10 } from '../api/consultas'
import RolGuard from '../components/RolGuard'

const { Title, Text } = Typography
const { Option } = Select
const { TextArea } = Input

// Tipos de signo vital según el seed
const SIGNOS = [
  { id: 1, nombre: 'Presión arterial sistólica', unidad: 'mmHg' },
  { id: 2, nombre: 'Presión arterial diastólica', unidad: 'mmHg' },
  { id: 3, nombre: 'Frecuencia cardíaca', unidad: 'bpm' },
  { id: 4, nombre: 'Temperatura corporal', unidad: '°C' },
  { id: 5, nombre: 'Saturación de oxígeno', unidad: '%' },
  { id: 7, nombre: 'Peso', unidad: 'kg' },
  { id: 8, nombre: 'Talla', unidad: 'cm' },
]

export default function Consultas() {
  const [citas, setCitas] = useState([])
  const [pacientes, setPacientes] = useState([])
  const [codigosCIE10, setCodigosCIE10] = useState([])
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    Promise.all([listarCitas(), listarPacientes(), listarCIE10()])
      .then(([rC, rP, rCie]) => {
        // Solo citas en estado programada
        setCitas(rC.data.filter(c => c.estado === 'programada'))
        setPacientes(rP.data)
        setCodigosCIE10(rCie.data)
      })
      .catch(() => message.error('Error al cargar datos'))
  }, [])

  const onGuardar = async () => {
    try {
      const v = await form.validateFields()
      setLoading(true)
      await registrarConsulta({
        consulta: {
          id_cita: v.id_cita,
          sintomas_subjetivos: v.sintomas || null,
        },
        signos_vitales: (v.signos || []).map(s => ({
          id_tipo: s.id_tipo,
          valor: s.valor,
        })),
        diagnosticos: (v.diagnosticos || []).map(d => ({
          codigo_cie10: d.codigo,
          observaciones_medicas: d.observaciones || null,
        })),
      })
      message.success('Consulta registrada exitosamente')
      form.resetFields()
    } catch (err) {
      if (err?.errorFields) return
      message.error(err.response?.data?.detail || 'Error al registrar consulta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <RolGuard
      roles={['admin', 'medico']}
      fallback={
        <div className="empty-state">
          <div className="empty-state-icon">
            <InfoCircleOutlined style={{ color: '#8EB69B', fontSize: 28 }} />
          </div>
          <Text style={{ color: '#DAF1DE', fontWeight: 500, display: 'block', fontSize: 16 }}>
            Acceso restringido
          </Text>
          <Text style={{ color: 'rgba(142, 182, 155, 0.6)', marginTop: 8, display: 'block' }}>
            Solo el personal médico puede registrar consultas y diagnósticos.
          </Text>
        </div>
      }
    >
      <div className="fade-in">
        <div className="page-header">
          <div>
            <Title level={4} style={{ margin: 0, color: '#DAF1DE' }}>
              <FileTextOutlined style={{ marginRight: 8, color: '#8EB69B' }} />
              Registrar consulta
            </Title>
            <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 13 }}>
              {citas.length} citas programadas disponibles para atención
            </Text>
          </div>
        </div>

        <Row gutter={24}>
          {/* Main Form Column */}
          <Col xs={24} lg={16}>
            <Card className="glass-card fade-in-stagger" style={{ width: '100%' }}>
              <Form form={form} layout="vertical">
                <Form.Item name="id_cita" label="Cita (programada)"
                  rules={[{ required: true, message: 'Selecciona una cita' }]}>
                  <Select showSearch placeholder="Buscar cita" size="large">
                    {citas.map(c => {
                      const p = pacientes.find(p => p.id_paciente === c.id_paciente)
                      return (
                        <Option key={c.id_cita} value={c.id_cita}>
                          {p ? `${p.nombres} ${p.apellidos}` : `Paciente #${c.id_paciente}`}
                          {' — '}{new Date(c.fecha_hora).toLocaleString('es-BO')}
                        </Option>
                      )
                    })}
                  </Select>
                </Form.Item>

                <Form.Item name="sintomas" label="Síntomas subjetivos">
                  <TextArea rows={4} placeholder="Describe los síntomas reportados por el paciente..." />
                </Form.Item>

                <Divider orientation="left" className="section-divider">Signos vitales</Divider>
                <Form.List name="signos">
                  {(fields, { add, remove }) => (
                    <>
                      {fields.map(({ key, name, ...rest }) => (
                        <Space key={key} align="baseline" style={{ marginBottom: 8, display: 'flex' }}>
                          <Form.Item {...rest} name={[name, 'id_tipo']}
                            rules={[{ required: true, message: 'Requerido' }]}>
                            <Select placeholder="Tipo de signo" style={{ width: 280 }}>
                              {SIGNOS.map(s => (
                                <Option key={s.id} value={s.id}>
                                  {s.nombre} ({s.unidad})
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                          <Form.Item {...rest} name={[name, 'valor']}
                            rules={[{ required: true, message: 'Requerido' }]}>
                            <InputNumber placeholder="Valor" style={{ width: 140 }} />
                          </Form.Item>
                          <MinusCircleOutlined onClick={() => remove(name)}
                            style={{ color: '#e74c3c', cursor: 'pointer', fontSize: 16, padding: 8 }} />
                        </Space>
                      ))}
                      <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />} block
                        style={{
                          borderColor: 'rgba(142, 182, 155, 0.2)',
                          color: '#8EB69B',
                          borderRadius: 8,
                          height: 40,
                        }}>
                        Agregar signo vital
                      </Button>
                    </>
                  )}
                </Form.List>

                <Divider orientation="left" className="section-divider" style={{ marginTop: 32 }}>
                  Diagnósticos CIE-10
                </Divider>
                <Text style={{ color: 'rgba(142, 182, 155, 0.5)', fontSize: 13, display: 'block', marginBottom: 16 }}>
                  Busque y seleccione el código del catálogo CIE-10 correspondiente al diagnóstico.
                </Text>
                
                <Form.List name="diagnosticos">
                  {(fields, { add, remove }) => (
                    <>
                      {fields.map(({ key, name, ...rest }) => (
                        <div key={key} style={{ 
                          background: 'rgba(35, 83, 71, 0.1)', 
                          padding: 16, 
                          borderRadius: 8, 
                          marginBottom: 16,
                          border: '1px solid rgba(142, 182, 155, 0.1)'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                            <Text strong style={{ color: '#8EB69B' }}>Diagnóstico #{name + 1}</Text>
                            <Button type="text" danger icon={<MinusCircleOutlined />} onClick={() => remove(name)} size="small">
                              Eliminar
                            </Button>
                          </div>
                          
                          <Form.Item {...rest} name={[name, 'codigo']} label="Código CIE-10"
                            rules={[{ required: true, message: 'Requerido' }]}>
                            <Select
                              showSearch
                              placeholder="Buscar código CIE-10 (ej. J00)"
                              style={{ width: '100%' }}
                              filterOption={(input, option) =>
                                option.children.toLowerCase().includes(input.toLowerCase())
                              }
                            >
                              {codigosCIE10.map(c => (
                                <Option key={c.codigo_cie10} value={c.codigo_cie10}>
                                  <Text strong style={{ color: '#DAF1DE', marginRight: 8 }}>{c.codigo_cie10}</Text>
                                  {c.descripcion_enfermedad}
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                          <Form.Item {...rest} name={[name, 'observaciones']} label="Observaciones médicas" style={{ marginBottom: 0 }}>
                            <TextArea rows={2} placeholder="Notas adicionales sobre este diagnóstico..." />
                          </Form.Item>
                        </div>
                      ))}
                      <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />} block
                        style={{
                          borderColor: 'rgba(142, 182, 155, 0.2)',
                          color: '#8EB69B',
                          borderRadius: 8,
                          height: 40,
                        }}>
                        Agregar diagnóstico
                      </Button>
                    </>
                  )}
                </Form.List>

                <Form.Item style={{ marginTop: 32, marginBottom: 0 }}>
                  <Button type="primary" onClick={onGuardar} loading={loading} block
                    className="btn-glow"
                    style={{
                      height: 48,
                      borderRadius: 10,
                      fontWeight: 600,
                      fontSize: 16,
                      background: 'linear-gradient(135deg, #235347, #163832)',
                      border: '1px solid rgba(142, 182, 155, 0.2)',
                    }}>
                    Registrar consulta
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          {/* Side Info Panel Column */}
          <Col xs={24} lg={8}>
            <div className="info-panel">
              <div className="info-panel-title">
                <InfoCircleOutlined style={{ color: '#8EB69B', fontSize: 18 }} />
                <Text style={{ color: '#DAF1DE', fontSize: 16, fontWeight: 600 }}>Instrucciones</Text>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="info-panel-item">
                  <div className="info-panel-dot" />
                  <Text style={{ color: 'rgba(142, 182, 155, 0.8)', fontSize: 13 }}>
                    Solo aparecerán en la lista las citas que estén en estado <Text strong style={{ color: '#8EB69B' }}>Programada</Text>.
                  </Text>
                </div>
                
                <div className="info-panel-item">
                  <div className="info-panel-dot" />
                  <Text style={{ color: 'rgba(142, 182, 155, 0.8)', fontSize: 13 }}>
                    Los signos vitales son obligatorios si se agregan. Asegúrese de ingresar la unidad correcta.
                  </Text>
                </div>
                
                <div className="info-panel-item">
                  <div className="info-panel-dot" />
                  <Text style={{ color: 'rgba(142, 182, 155, 0.8)', fontSize: 13 }}>
                    Puede agregar múltiples diagnósticos para una misma consulta si es necesario.
                  </Text>
                </div>
              </div>

              <div className="info-panel-title" style={{ marginTop: 32 }}>
                <MedicineBoxOutlined style={{ color: '#8EB69B', fontSize: 18 }} />
                <Text style={{ color: '#DAF1DE', fontSize: 16, fontWeight: 600 }}>Códigos CIE-10 Frecuentes</Text>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {codigosCIE10.slice(0, 5).map(c => (
                  <div key={c.codigo_cie10} style={{ 
                    padding: '8px 12px', 
                    background: 'rgba(11, 43, 38, 0.5)',
                    borderRadius: 8,
                    border: '1px solid rgba(142, 182, 155, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12
                  }}>
                    <Tag color="cyan" style={{ margin: 0, background: 'rgba(35, 83, 71, 0.4)', borderColor: 'rgba(142, 182, 155, 0.2)' }}>
                      {c.codigo_cie10}
                    </Tag>
                    <Text style={{ color: 'rgba(142, 182, 155, 0.8)', fontSize: 12, lineHeight: 1.3 }}>
                      {c.descripcion_enfermedad}
                    </Text>
                  </div>
                ))}
              </div>
              
              <div style={{ marginTop: 24, textAlign: 'center' }}>
                <HeartOutlined style={{ color: 'rgba(142, 182, 155, 0.2)', fontSize: 32 }} />
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </RolGuard>
  )
}