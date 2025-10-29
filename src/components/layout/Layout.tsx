
import React from "react";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="lg:px-[24px] py-[24px] lg:py-6 space-y-6">
      {children}
    </div>
  );
};
