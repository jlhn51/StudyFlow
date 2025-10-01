import { StatsCard } from "../stats-card";
import { CheckSquare } from "lucide-react";

export default function StatsCardExample() {
  return (
    <div className="p-4">
      <StatsCard
        title="Total Tasks"
        value={12}
        icon={CheckSquare}
        trend="+2 from last week"
      />
    </div>
  );
}
