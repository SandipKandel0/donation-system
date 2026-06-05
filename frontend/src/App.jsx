import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Browse from './pages/Browse.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ItemDetail from './pages/ItemDetail.jsx';
import MyItems from './pages/MyItems.jsx';
import MyRequests from './pages/MyRequests.jsx';
import IncomingRequests from './pages/IncomingRequests.jsx';
import Admin from './pages/Admin.jsx';
import Profile from './pages/Profile.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Browse />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/items/:id" element={<ItemDetail />} />
          <Route path="/my-items" element={
            <ProtectedRoute roles={['donor']}><MyItems /></ProtectedRoute>
          } />
          <Route path="/my-requests" element={
            <ProtectedRoute roles={['donor', 'receiver']}><MyRequests /></ProtectedRoute>
          } />
          <Route path="/incoming" element={
            <ProtectedRoute roles={['donor']}><IncomingRequests /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin']}><Admin /></ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
