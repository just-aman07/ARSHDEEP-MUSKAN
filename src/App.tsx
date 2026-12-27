import { Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './Dashboard'
import HomePage from './HomePage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
