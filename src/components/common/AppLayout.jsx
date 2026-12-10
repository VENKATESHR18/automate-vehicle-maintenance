import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const AppLayout = () => {
  return (
    <div className="min-h-screen bg-[#F4F9FC]">
      <Navbar />
      <Outlet />
    </div>
  );
};

export default AppLayout;
