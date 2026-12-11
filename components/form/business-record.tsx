"use client";
import { ProductMediaPicker } from "@/components/business/product-media";
import { useId, useState } from "react";
import { Button } from "@gorth-com/primitive/custom/button";
import { Input } from "@gorth-com/primitive/default/input";
import { Textarea } from "@gorth-com/primitive/default/textarea";
import { Checkbox } from "@gorth-com/primitive/default/checkbox";
import { useForm } from "@gorth-com/primitive/cores/tanstack/form";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@gorth-com/primitive/default/field";
import { businessRecordFormSchema } from "@/schemas/business-record-form";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@gorth-com/primitive/default/select";
import {
  useBusinessContext,
  useBusinessQuery,
  type BusinessRow,
} from "@/queries/business";
import {
  businessListPath,
  type BusinessField,
} from "@/features/business/entity";
export function initialBusinessRecord(
  fields: BusinessField[],
  row: BusinessRow = {},
): BusinessRow {
  return Object.fromEntries(
    fields.map((f) => {
      let value =
        row[f.name] ??
        f.initial ??
        (f.kind === "array" || f.kind === "list" || f.kind === "media"
          ? []
          : f.kind === "object"
            ? {}
            : f.nullable
              ? null
              : f.kind === "boolean"
                ? false
                : "");
      if (f.kind === "number" && value !== null && value !== "")
        value = Number(value);
      if (f.kind === "object")
        value = initialBusinessRecord(f.fields ?? [], value as BusinessRow);
      if (f.kind === "array")
        value = (value as BusinessRow[]).map((v) =>
          initialBusinessRecord(f.fields ?? [], v),
        );
      return [f.name, value];
    }),
  );
}
export function BusinessRecordForm({
  fields,
  initial = {},
  pending,
  onSubmit,
}: {
  fields: BusinessField[];
  initial?: BusinessRow;
  pending: boolean;
  onSubmit: (values: BusinessRow) => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const form = useForm({
    defaultValues: initialBusinessRecord(fields, initial),
    validators: { onSubmit: businessRecordFormSchema(fields) },
    onSubmit: async ({ value }) => {
      setError("");
      try {
        await onSubmit(value);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Request failed");
      }
    },
  });
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((definition) => (
            <form.Field key={definition.name} name={definition.name}>
              {(field) => {
                const invalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <div
                    className={
                      definition.kind === "textarea" ||
                      definition.kind === "list"
                        ? "sm:col-span-2"
                        : undefined
                    }
                  >
                    <BusinessRecordField
                      field={definition}
                      value={field.state.value}
                      productId={initial.id ? String(initial.id) : undefined}
                      onBusyChange={setBusy}
                      onChange={field.handleChange}
                    />
                    {invalid && <FieldError errors={field.state.meta.errors} />}
                  </div>
                );
              }}
            </form.Field>
          ))}
        </div>
      </FieldGroup>
      {error && <FieldError>{error}</FieldError>}
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(submitting) => (
          <Button disabled={pending || busy || submitting} type="submit">
            {pending || submitting ? "Saving…" : "Save"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
function BusinessRecordField({
  field: f,
  value,
  onChange,
  productId,
  onBusyChange,
}: {
  field: BusinessField;
  value: unknown;
  onChange: (v: unknown) => void;
  productId?: string;
  onBusyChange?: (busy: boolean) => void;
}) {
  const id = useId(),
    context = useBusinessContext(),
    [search, setSearch] = useState(""),
    [page, setPage] = useState(0);
  const result = useBusinessQuery<
    BusinessRow[] | { data: BusinessRow[]; total?: number }
  >(
    f.reference
      ? businessListPath(f.reference, context.merchantId)
      : "/commerce/merchant",
    { limit: 20, offset: page * 20, q: search },
    !!f.reference && !!context.merchantId,
    true,
  );
  const rows = Array.isArray(result.data)
    ? result.data
    : (result.data?.data ?? []);
  if (f.kind === "media")
    return (
      <ProductMediaPicker
        productId={productId}
        value={Array.isArray(value) ? (value as string[]) : []}
        onChange={onChange}
        onBusyChange={onBusyChange ?? (() => {})}
      />
    );
  if (f.kind === "object") {
    const record = (value as BusinessRow) ?? {};
    return (
      <fieldset className="grid gap-4 rounded-lg border p-4 sm:col-span-2">
        <legend>{f.label}</legend>
        {f.fields?.map((child) => (
          <BusinessRecordField
            key={child.name}
            field={child}
            value={record[child.name]}
            onChange={(v) => onChange({ ...record, [child.name]: v })}
          />
        ))}
      </fieldset>
    );
  }
  if (f.kind === "array") {
    const records = Array.isArray(value) ? (value as BusinessRow[]) : [];
    return (
      <fieldset className="space-y-3 rounded-lg border p-4 sm:col-span-2">
        <legend>{f.label}</legend>
        {records.map((record, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-md border p-3 sm:grid-cols-2"
          >
            {f.fields?.map((child) => (
              <BusinessRecordField
                key={child.name}
                field={child}
                value={record[child.name]}
                onChange={(v) =>
                  onChange(
                    records.map((r, i) =>
                      i === index ? { ...r, [child.name]: v } : r,
                    ),
                  )
                }
              />
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => onChange(records.filter((_, i) => i !== index))}
            >
              Remove row
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            onChange([...records, initialBusinessRecord(f.fields ?? [])])
          }
        >
          Add row
        </Button>
      </fieldset>
    );
  }
  if (f.kind === "boolean")
    return (
      <Field orientation="horizontal">
        <Checkbox
          id={id}
          checked={value === true}
          onCheckedChange={(v) => onChange(v === true)}
        />
        <FieldLabel htmlFor={id}>{f.label}</FieldLabel>
      </Field>
    );
  if (f.kind === "reference" || f.kind === "choice")
    return (
      <Field>
        <FieldLabel htmlFor={id}>{f.label}</FieldLabel>
        {f.reference && (
          <Input
            aria-label={"Search " + f.label}
            placeholder="Search…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        )}
        <Select
          value={String(value ?? "")}
          onValueChange={(v) => onChange(v === "none" ? null : v)}
        >
          <SelectTrigger id={id}>
            <SelectValue placeholder={"Choose " + f.label.toLowerCase()} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {f.nullable && <SelectItem value="none">None</SelectItem>}
              {f.options?.map((v) => (
                <SelectItem key={v} value={v}>
                  {v}
                </SelectItem>
              ))}
              {rows.map((r) => (
                <SelectItem key={String(r.id)} value={String(r.id)}>
                  {String(r.title ?? r.name ?? r.sku ?? r.id)}
                </SelectItem>
              ))}
              {!!f.reference &&
                !!value &&
                !rows.some((r) => r.id === value) && (
                  <SelectItem value={String(value)}>{String(value)}</SelectItem>
                )}
            </SelectGroup>
          </SelectContent>
        </Select>
        {f.reference && (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={!page}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={rows.length < 20}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
        {result.error && f.reference && (
          <p role="alert" className="text-destructive">
            {result.error.message}
          </p>
        )}
      </Field>
    );
  if (f.kind === "list")
    return (
      <Field>
        <FieldLabel htmlFor={id}>{f.label}</FieldLabel>
        <Textarea
          id={id}
          value={Array.isArray(value) ? value.join("\n") : ""}
          onChange={(e) =>
            onChange(
              e.target.value
                .split("\n")
                .map((v) => v.trim())
                .filter(Boolean),
            )
          }
        />
      </Field>
    );
  const str = String(value ?? ""),
    date = f.kind === "datetime" && str ? new Date(str) : null;
  const dateValue =
    date && Number.isFinite(date.getTime())
      ? new Date(date.getTime() - date.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16)
      : "";
  return (
    <Field>
      <FieldLabel htmlFor={id}>{f.label}</FieldLabel>
      {f.kind === "textarea" ? (
        <Textarea
          id={id}
          required={f.required}
          value={str}
          onChange={(e) => onChange(e.target.value || (f.nullable ? null : ""))}
        />
      ) : (
        <Input
          id={id}
          required={f.required}
          type={
            f.kind === "number"
              ? "number"
              : f.kind === "datetime"
                ? "datetime-local"
                : "text"
          }
          step={f.kind === "number" ? "any" : undefined}
          value={f.kind === "datetime" ? dateValue : str}
          onChange={(e) =>
            onChange(
              e.target.value === ""
                ? f.nullable
                  ? null
                  : ""
                : f.kind === "number"
                  ? Number(e.target.value)
                  : f.kind === "datetime"
                    ? new Date(e.target.value).toISOString()
                    : e.target.value,
            )
          }
        />
      )}
    </Field>
  );
}
