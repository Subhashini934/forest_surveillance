import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import RegisterAuthorized from './pages/RegisterAuthorized';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/register-authorized" element={<RegisterAuthorized />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
