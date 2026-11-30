"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, Building2 } from "lucide-react";
import { createCompanyAction } from "@/app/admin/empresas/nova/actions";
import { companyCategories } from "@/lib/schemas/company";
import type { CompanyFormState } from "@/lib/schemas/company";

const initialState: CompanyFormState = {};

export function CompanyCreateForm() {
  const [state, formAction, isPending] = useActionState(
    createCompanyAction,
    initialState,
  );

  return (
    <form action={formAction} className="company-form">
      <div className="company-form-heading">
        <span className="admin-stat-icon">
          <Building2 size={20} />
        </span>
        <div>
          <h2>Informações da empresa</h2>
          <p>Preencha os dados principais do negócio.</p>
        </div>
      </div>

      {state.message && (
        <p aria-live="polite" className="company-form-message" role="alert">
          {state.message}
        </p>
      )}

      <div className="company-form-grid">
        <div className="field">
          <label htmlFor="name">Nome da empresa</label>
          <input
            aria-invalid={Boolean(state.fieldErrors?.name)}
            autoComplete="organization"
            className="input"
            id="name"
            maxLength={120}
            name="name"
            placeholder="Ex.: Ateliê Bela"
            required
          />
          {state.fieldErrors?.name && (
            <span className="field-error">{state.fieldErrors.name}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="category">Categoria</label>
          <select
            aria-invalid={Boolean(state.fieldErrors?.category)}
            className="input"
            defaultValue=""
            id="category"
            name="category"
            required
          >
            <option disabled value="">
              Selecione uma categoria
            </option>
            {companyCategories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
          {state.fieldErrors?.category && (
            <span className="field-error">{state.fieldErrors.category}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="contactEmail">E-mail de contato</label>
          <input
            aria-invalid={Boolean(state.fieldErrors?.contactEmail)}
            autoComplete="email"
            className="input"
            id="contactEmail"
            name="contactEmail"
            placeholder="contato@empresa.com"
            required
            type="email"
          />
          {state.fieldErrors?.contactEmail && (
            <span className="field-error">{state.fieldErrors.contactEmail}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="phone">
            Telefone <span>(opcional)</span>
          </label>
          <input
            aria-invalid={Boolean(state.fieldErrors?.phone)}
            autoComplete="tel"
            className="input"
            id="phone"
            maxLength={30}
            name="phone"
            placeholder="(11) 99999-9999"
            type="tel"
          />
          {state.fieldErrors?.phone && (
            <span className="field-error">{state.fieldErrors.phone}</span>
          )}
        </div>
      </div>

      <div className="company-form-actions">
        <Link className="button button-quiet" href="/admin">
          <ArrowLeft size={15} /> Cancelar
        </Link>
        <button className="button button-primary" disabled={isPending} type="submit">
          {isPending ? "Salvando..." : "Cadastrar empresa"}
        </button>
      </div>
    </form>
  );
}
