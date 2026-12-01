"use client";

import { useState } from "react";
import { AuthField } from "@/components/auth-field";
import { BusinessPlanField } from "@/components/business-plan-field";
import { businessPlanValues, type BusinessPlanValue } from "@/lib/business-plans";
import { companySlugPattern } from "@/lib/company-slug-format";
import { companySlugSchema, companyCategories } from "@/lib/schemas/company";
import type {
  AuthFormField,
  AuthFormState,
  BusinessSignupFormValues,
} from "@/lib/schemas/auth";

type BusinessSignupFieldsProps = {
  errors?: AuthFormState["fieldErrors"];
  initialValues?: BusinessSignupFormValues;
  selectedPlan?: BusinessPlanValue;
};

type BusinessSignupValues = {
  name: string;
  businessName: string;
  slug: string;
  category: string;
  plan: BusinessPlanValue | "";
  email: string;
  terms: boolean;
};

type TextFieldName = "name" | "businessName" | "slug" | "category" | "email";

export function BusinessSignupFields({
  errors,
  initialValues,
  selectedPlan,
}: BusinessSignupFieldsProps) {
  const [values, setValues] = useState<BusinessSignupValues>(() => ({
    name: initialValues?.name ?? "",
    businessName: initialValues?.businessName ?? "",
    slug: initialValues?.slug ?? "",
    category: initialValues?.category ?? "",
    plan:
      businessPlanValues.find((plan) => plan === initialValues?.plan) ??
      selectedPlan ??
      "",
    email: initialValues?.email ?? "",
    terms: initialValues?.terms ?? false,
  }));
  const [editedFields, setEditedFields] = useState<Set<AuthFormField>>(() => new Set());

  const markEdited = (field: AuthFormField) => {
    setEditedFields((current) => new Set(current).add(field));
  };
  const updateTextField = (field: TextFieldName, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    markEdited(field);
  };
  const getFieldError = (field: AuthFormField) =>
    editedFields.has(field) ? undefined : errors?.[field];

  const parsedSlug = companySlugSchema.safeParse(values.slug);
  const slugError =
    values.slug && !parsedSlug.success
      ? parsedSlug.error.issues[0]?.message
      : getFieldError("slug");

  return (
    <>
      <AuthField
        autoComplete="name"
        error={getFieldError("name")}
        id="name"
        label="Seu nome"
        onChange={(event) => updateTextField("name", event.currentTarget.value)}
        placeholder="Como podemos te chamar?"
        required
        value={values.name}
      />
      <AuthField
        autoComplete="organization"
        error={getFieldError("businessName")}
        id="businessName"
        label="Nome do seu negócio"
        onChange={(event) => updateTextField("businessName", event.currentTarget.value)}
        placeholder="Ex.: Ateliê Bela"
        required
        value={values.businessName}
      />
      <div className="field">
        <label htmlFor="slug">Endereço público (slug)</label>
        <input
          aria-describedby={slugError ? "slug-hint slug-error" : "slug-hint"}
          aria-invalid={Boolean(slugError)}
          autoCapitalize="none"
          autoComplete="off"
          className={slugError ? "input input-error" : "input"}
          id="slug"
          maxLength={160}
          name="slug"
          onChange={(event) =>
            updateTextField(
              "slug",
              event.currentTarget.value.toLowerCase().replace(/\s+/g, "-"),
            )
          }
          pattern={companySlugPattern.source}
          placeholder="meu-espaco"
          spellCheck={false}
          title="Use letras minúsculas, números e hífens, sem espaços."
          value={values.slug}
        />
        <span className="field-hint" id="slug-hint">
          Opcional. O link da empresa usará este identificador; vazio gera um endereço
          automaticamente. Use letras, números e hífens, sem espaços.
        </span>
        {slugError && (
          <span className="field-error" id="slug-error">
            {slugError}
          </span>
        )}
      </div>
      <div className="field">
        <label htmlFor="category">Tipo de negócio</label>
        <select
          aria-describedby={getFieldError("category") ? "category-error" : undefined}
          aria-invalid={Boolean(getFieldError("category"))}
          className={getFieldError("category") ? "input input-error" : "input"}
          id="category"
          name="category"
          onChange={(event) => updateTextField("category", event.currentTarget.value)}
          required
          value={values.category}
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
        {getFieldError("category") && (
          <span className="field-error" id="category-error">
            {getFieldError("category")}
          </span>
        )}
      </div>
      <BusinessPlanField
        error={getFieldError("plan")}
        onChange={(plan) => {
          setValues((current) => ({ ...current, plan }));
          markEdited("plan");
        }}
        value={values.plan}
      />
      <AuthField
        autoComplete="email"
        error={getFieldError("email")}
        id="email"
        label="E-mail"
        onChange={(event) => updateTextField("email", event.currentTarget.value)}
        placeholder="voce@exemplo.com"
        required
        type="email"
        value={values.email}
      />
      <div className="terms-field">
        <input
          aria-describedby={getFieldError("terms") ? "terms-error" : undefined}
          aria-invalid={Boolean(getFieldError("terms"))}
          checked={values.terms}
          id="terms"
          name="terms"
          onChange={(event) => {
            const checked = event.currentTarget.checked;
            setValues((current) => ({ ...current, terms: checked }));
            markEdited("terms");
          }}
          required
          type="checkbox"
          value="on"
        />
        <label htmlFor="terms">
          Concordo com os termos de uso e a política de privacidade.
        </label>
        {getFieldError("terms") && (
          <span className="field-error" id="terms-error">
            {getFieldError("terms")}
          </span>
        )}
      </div>
    </>
  );
}
