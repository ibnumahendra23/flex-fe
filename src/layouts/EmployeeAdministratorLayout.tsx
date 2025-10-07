import React from 'react';
import { Outlet } from 'react-router-dom';

const EmployeeAdministratorLayout: React.FC = () => {
    return (
        <div className="">
            <Outlet />
        </div>
    );
};

export default EmployeeAdministratorLayout;
