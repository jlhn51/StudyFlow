import { ThemeProvider } from "../theme-provider";
import Dashboard from "../../pages/dashboard";

export default function DashboardExample() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <Dashboard />
      </div>
    </ThemeProvider>
  );
}
