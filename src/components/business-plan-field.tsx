import { businessPlanValues, businessPlans } from "@/lib/business-plans";

type BusinessPlanFieldProps = {
  error?: string;
};

const planPrice = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function BusinessPlanField({ error }: BusinessPlanFieldProps) {
  return (
    <div className="field">
      <label htmlFor="plan">Plano mensal</label>
      <select
        aria-describedby={error ? "plan-error" : undefined}
        aria-invalid={Boolean(error)}
        className={error ? "input input-error" : "input"}
        defaultValue=""
        id="plan"
        name="plan"
        required
      >
        <option disabled value="">
          Selecione um plano
        </option>
        {businessPlanValues.map((planId) => {
          const plan = businessPlans[planId];
          return (
            <option key={planId} value={planId}>
              {plan.name} · {planPrice.format(plan.priceCents / 100)} por mês —{" "}
              {plan.summary}
            </option>
          );
        })}
      </select>
      {error && (
        <span className="field-error" id="plan-error">
          {error}
        </span>
      )}
    </div>
  );
}
