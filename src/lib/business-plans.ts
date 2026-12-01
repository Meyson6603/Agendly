export const businessPlanValues = ["SOLO", "TEAM", "STUDIO"] as const;

export type BusinessPlanValue = (typeof businessPlanValues)[number];

export const businessPlans: Record<
  BusinessPlanValue,
  {
    name: string;
    priceCents: number;
    maxProfessionals: number;
    summary: string;
  }
> = {
  SOLO: {
    name: "Solo",
    priceCents: 3990,
    maxProfessionals: 1,
    summary: "1 profissional",
  },
  TEAM: {
    name: "Equipe",
    priceCents: 7990,
    maxProfessionals: 4,
    summary: "Até 4 profissionais",
  },
  STUDIO: {
    name: "Studio",
    priceCents: 14990,
    maxProfessionals: 10,
    summary: "Até 10 profissionais",
  },
};

export const subscriptionStatusLabels = {
  ACTIVE: "Ativa",
  PAST_DUE: "Pagamento pendente",
  CANCELED: "Cancelada",
  UNPAID: "Não paga",
  INCOMPLETE: "Aguardando pagamento",
  INCOMPLETE_EXPIRED: "Expirada",
  PAUSED: "Pausada",
  TRIALING: "Em teste",
} as const;

export type SubscriptionStatusValue = keyof typeof subscriptionStatusLabels;
