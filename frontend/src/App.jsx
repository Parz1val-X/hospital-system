import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider, App as AntApp, theme } from 'antd'
import esES from 'antd/locale/es_ES'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'

import Personal from './pages/Personal'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Pacientes from './pages/Pacientes'
import Citas from './pages/Citas'
import Consultas from './pages/Consultas'
import Farmacia from './pages/Farmacia'

const hospitalTheme = {
  algorithm: theme.darkAlgorithm,
  token: {
    // Colores principales
    colorPrimary: '#235347',
    colorBgContainer: 'rgba(11, 43, 38, 0.55)',
    colorBgElevated: 'rgba(11, 43, 38, 0.9)',
    colorBgLayout: '#0a0f0e',
    colorBgSpotlight: '#163832',
    colorBorder: 'rgba(142, 182, 155, 0.15)',
    colorBorderSecondary: 'rgba(142, 182, 155, 0.1)',
    colorText: '#DAF1DE',
    colorTextSecondary: '#8EB69B',
    colorTextTertiary: 'rgba(142, 182, 155, 0.5)',
    colorTextQuaternary: 'rgba(142, 182, 155, 0.3)',

    // Tipografía
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    fontSize: 14,
    fontSizeHeading1: 30,
    fontSizeHeading2: 24,
    fontSizeHeading3: 20,
    fontSizeHeading4: 16,

    // Bordes
    borderRadius: 10,
    borderRadiusLG: 14,
    borderRadiusSM: 6,

    // Sombras
    boxShadow: '0 4px 20px rgba(5, 31, 32, 0.5)',
    boxShadowSecondary: '0 2px 8px rgba(5, 31, 32, 0.3)',

    // Links
    colorLink: '#8EB69B',
    colorLinkHover: '#DAF1DE',

    // Success, Warning, Error
    colorSuccess: '#8EB69B',
    colorWarning: '#e67e22',
    colorError: '#e74c3c',
    colorInfo: '#8EB69B',
  },
  components: {
    Button: {
      colorPrimary: '#235347',
      colorPrimaryHover: '#163832',
      colorPrimaryActive: '#0B2B26',
      primaryShadow: '0 2px 8px rgba(35, 83, 71, 0.4)',
    },
    Menu: {
      itemBg: 'transparent',
      itemColor: '#8EB69B',
      itemHoverColor: '#DAF1DE',
      itemSelectedColor: '#DAF1DE',
      itemSelectedBg: 'rgba(35, 83, 71, 0.5)',
      itemHoverBg: 'rgba(35, 83, 71, 0.3)',
    },
    Table: {
      headerBg: 'rgba(35, 83, 71, 0.3)',
      headerColor: '#8EB69B',
      rowHoverBg: 'rgba(35, 83, 71, 0.15)',
      borderColor: 'rgba(142, 182, 155, 0.08)',
      colorBgContainer: 'transparent',
    },
    Card: {
      colorBgContainer: 'rgba(11, 43, 38, 0.55)',
      colorBorderSecondary: 'rgba(142, 182, 155, 0.15)',
    },
    Input: {
      colorBgContainer: 'rgba(11, 43, 38, 0.6)',
      colorBorder: 'rgba(142, 182, 155, 0.2)',
      activeBorderColor: '#8EB69B',
      hoverBorderColor: '#235347',
    },
    Select: {
      colorBgContainer: 'rgba(11, 43, 38, 0.6)',
      colorBorder: 'rgba(142, 182, 155, 0.2)',
      colorBgElevated: 'rgba(11, 43, 38, 0.95)',
      optionSelectedBg: 'rgba(35, 83, 71, 0.5)',
    },
    DatePicker: {
      colorBgContainer: 'rgba(11, 43, 38, 0.6)',
      colorBgElevated: 'rgba(11, 43, 38, 0.95)',
    },
    InputNumber: {
      colorBgContainer: 'rgba(11, 43, 38, 0.6)',
    },
    Modal: {
      contentBg: 'rgba(11, 43, 38, 0.95)',
      headerBg: 'transparent',
    },
    Tabs: {
      itemColor: '#8EB69B',
      itemHoverColor: '#DAF1DE',
      itemSelectedColor: '#DAF1DE',
      inkBarColor: '#8EB69B',
    },
    Tag: {
      defaultBg: 'rgba(35, 83, 71, 0.4)',
      defaultColor: '#8EB69B',
    },
    Statistic: {
      titleColor: '#8EB69B',
      contentColor: '#DAF1DE',
    },
    Alert: {
      colorInfoBg: 'rgba(35, 83, 71, 0.3)',
      colorInfoBorder: 'rgba(142, 182, 155, 0.2)',
      colorWarningBg: 'rgba(230, 126, 34, 0.15)',
      colorWarningBorder: 'rgba(230, 126, 34, 0.3)',
    },
    Divider: {
      colorSplit: 'rgba(142, 182, 155, 0.15)',
    },
  },
}

export default function App() {
  return (
    <ConfigProvider locale={esES} theme={hospitalTheme}>
      <AntApp>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard"  element={<Dashboard />} />
                <Route path="pacientes"  element={<Pacientes />} />
                <Route path="personal" element={<Personal />} />
                <Route path="citas"      element={<Citas />} />
                <Route path="consultas"  element={<Consultas />} />
                <Route path="farmacia"   element={<Farmacia />} />
              </Route>
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </AntApp>
    </ConfigProvider>
  )
}