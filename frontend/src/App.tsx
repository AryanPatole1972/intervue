import React, { useState } from "react";
import "./App.css";
import { RoleSelector } from "./components/RoleSelector";
import { TeacherView } from "./components/TeacherView";
import { StudentView } from "./components/StudentView";

type Role = "teacher" | "student" | null;

function App() {
  const [role, setRole] = useState<Role>(null);

  if (!role) {
    return <RoleSelector onSelect={setRole} />;
  }

  if (role === "teacher") {
    return <TeacherView onBack={() => setRole(null)} />;
  }

  return <StudentView onBack={() => setRole(null)} />;
}

export default App;
