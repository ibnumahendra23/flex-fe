import React from 'react';
import { Outlet } from 'react-router-dom';

const AdminLayout: React.FC = () => {
    return (
        <div className="">
            <Outlet />
        </div>
    );
};

export default AdminLayout;
