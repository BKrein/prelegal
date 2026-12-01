"use client";

import type { ReactNode } from "react";

import type { ConfidentialityType, MndaTermType, NdaFields } from "@/lib/nda";

interface NdaFormProps {
  fields: NdaFields;
  onChange: (fields: NdaFields) => void;
}

const baseInputClass =
  "rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400";
const inputClass = `${baseInputClass} w-full`;
const yearsInputClass = `${baseInputClass} w-20`;

function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {label}
      </label>
      {hint && <p className="text-xs text-zinc-500">{hint}</p>}
      {children}
    </div>
  );
}

function Choice({
  name,
  checked,
  onSelect,
  children,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="radio" name={name} checked={checked} onChange={onSelect} />
      {children}
    </label>
  );
}

export default function NdaForm({ fields, onChange }: NdaFormProps) {
  function set<K extends keyof NdaFields>(key: K, value: NdaFields[K]) {
    onChange({ ...fields, [key]: value });
  }

  return (
    <form
      className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm"
      onSubmit={(e) => e.preventDefault()}
    >
      <Field label="Purpose" hint="How Confidential Information may be used" htmlFor="purpose">
        <textarea
          id="purpose"
          rows={3}
          className={inputClass}
          value={fields.purpose}
          onChange={(e) => set("purpose", e.target.value)}
        />
      </Field>

      <Field label="Effective Date" htmlFor="effectiveDate">
        <input
          id="effectiveDate"
          type="date"
          className={inputClass}
          value={fields.effectiveDate}
          onChange={(e) => set("effectiveDate", e.target.value)}
        />
      </Field>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">MNDA Term</legend>
        <p className="text-xs text-zinc-500">The length of this MNDA</p>
        <Choice
          name="mndaTermType"
          checked={fields.mndaTermType === "expires"}
          onSelect={() => set("mndaTermType", "expires" satisfies MndaTermType)}
        >
          Expires
          <input
            type="number"
            min={1}
            aria-label="MNDA term in years"
            className={yearsInputClass}
            value={fields.mndaTermYears}
            disabled={fields.mndaTermType !== "expires"}
            onChange={(e) => set("mndaTermYears", e.target.value)}
          />
          year(s) from Effective Date
        </Choice>
        <Choice
          name="mndaTermType"
          checked={fields.mndaTermType === "continues"}
          onSelect={() => set("mndaTermType", "continues" satisfies MndaTermType)}
        >
          Continues until terminated
        </Choice>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Term of Confidentiality</legend>
        <p className="text-xs text-zinc-500">How long Confidential Information is protected</p>
        <Choice
          name="confidentialityType"
          checked={fields.confidentialityType === "years"}
          onSelect={() => set("confidentialityType", "years" satisfies ConfidentialityType)}
        >
          <input
            type="number"
            min={1}
            aria-label="Term of confidentiality in years"
            className={yearsInputClass}
            value={fields.confidentialityYears}
            disabled={fields.confidentialityType !== "years"}
            onChange={(e) => set("confidentialityYears", e.target.value)}
          />
          year(s) from Effective Date
        </Choice>
        <Choice
          name="confidentialityType"
          checked={fields.confidentialityType === "perpetuity"}
          onSelect={() =>
            set("confidentialityType", "perpetuity" satisfies ConfidentialityType)
          }
        >
          In perpetuity
        </Choice>
      </fieldset>

      <Field label="Governing Law" hint="State whose laws govern the MNDA" htmlFor="governingLaw">
        <input
          id="governingLaw"
          className={inputClass}
          placeholder="e.g. Delaware"
          value={fields.governingLaw}
          onChange={(e) => set("governingLaw", e.target.value)}
        />
      </Field>

      <Field label="Jurisdiction" hint="City or county and state of the courts" htmlFor="jurisdiction">
        <input
          id="jurisdiction"
          className={inputClass}
          placeholder="e.g. courts located in New Castle, DE"
          value={fields.jurisdiction}
          onChange={(e) => set("jurisdiction", e.target.value)}
        />
      </Field>

      <Field
        label="MNDA Modifications"
        hint="Optional changes to the Standard Terms"
        htmlFor="modifications"
      >
        <textarea
          id="modifications"
          rows={3}
          className={inputClass}
          placeholder="None"
          value={fields.modifications}
          onChange={(e) => set("modifications", e.target.value)}
        />
      </Field>
    </form>
  );
}
