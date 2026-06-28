import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import PostDetail from './pages/PostDetail';
import WritePost from './pages/WritePost';
import { Login, Register } from './pages/Auth';
import Profile from './pages/Profile';
import './index.css';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main>
          <Routes>
            <Route path="/"               element={<Home />} />
            <Route path="/posts/:id"      element={<PostDetail />} />
            <Route path="/posts/:id/edit" element={<WritePost />} />
            <Route path="/write"          element={<WritePost />} />
            <Route path="/login"          element={<Login />} />
            <Route path="/register"       element={<Register />} />
            <Route path="/profile"        element={<Profile />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
