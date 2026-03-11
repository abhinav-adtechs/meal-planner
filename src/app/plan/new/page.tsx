import { getUpcomingBatch } from "@/lib/batch-utils";
import { format } from "date-fns";
import { WizardProvider } from "@/components/plan/WizardContext";
import { WizardShell } from "@/components/plan/WizardShell";

interface SearchParams {
  template?: string;
}

export default function NewPlanPage({ searchParams }: { searchParams: SearchParams }) {
  const batch = getUpcomingBatch();

  const initialDays = batch.days.map((date) => ({
    date: date.toISOString(),
    day_of_week: format(date, "EEEE").toLowerCase(),
    is_full_veg: false,
    num_veg: 0,
    num_nonveg: 0,
    dishes: [],
  }));

  return (
    <WizardProvider
      initialState={{
        step: 1,
        batch_type: batch.batchType,
        batch_start: batch.batchStart.toISOString(),
        batch_label: batch.label,
        days: initialDays,
        template_plan_id: searchParams.template ?? null,
      }}
    >
      <WizardShell />
    </WizardProvider>
  );
}
