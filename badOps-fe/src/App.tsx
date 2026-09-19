import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { IPhoneLayout } from "./components/layout/IPhoneLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { CourtsPage } from "./pages/CourtsPage";
import { ShuttlesPage } from "./pages/ShuttlesPage";
import { MembersPage } from "./pages/MembersPage";

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<IPhoneLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="courts" element={<CourtsPage />} />
          <Route path="shuttles" element={<ShuttlesPage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
