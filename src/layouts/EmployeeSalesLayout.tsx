import React from 'react';
import { Outlet } from 'react-router-dom';

const EmployeeSalesLayout: React.FC = () => {
    return (
        <div className="">
            <Outlet />
        </div>
    );
};

export default EmployeeSalesLayout;
