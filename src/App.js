import { ExamProvider } from "./context/ExamContext";
import StudentDashboard from "./components/StudentDashboard";

function App() {
  return (
    <ExamProvider>
      <StudentDashboard />
    </ExamProvider>
  );
}

export default App;