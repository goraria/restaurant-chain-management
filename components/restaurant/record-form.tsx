"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@gorth-com/primitive/custom/button";
import { Input } from "@gorth-com/primitive/default/input";
import { Textarea } from "@gorth-com/primitive/default/textarea";
import { Checkbox } from "@gorth-com/primitive/default/checkbox";
import { Label } from "@gorth-com/primitive/default/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gorth-com/primitive/default/select";
import { Plus, Trash2 } from "@gorth-com/primitive/cores/lucide";
import { useRestaurantQuery } from "@/queries/workspace";
import { useRestaurant } from "@/providers/restaurant";
import {
  entities,
  entityListUrl,
  type FieldDefinition,
} from "@/features/workspace/entity";
import { localDateTimeValue } from "@/utils/form-values";
type Values = Record<string, unknown>;
export function initialRecord(
  fields: FieldDefinition[],
  row: Values = {},
): Values {
  return Object.fromEntries(
    fields.map((f) => {
      let value =
        row[f.name] ??
        f.initial ??
        (f.kind === "array"
          ? []
          : f.kind === "object"
            ? {}
            : f.nullable
              ? null
              : "");
      if (f.kind === "number" && value !== null && value !== "")
        value = Number(value);
      if (f.kind === "array" && Array.isArray(value))
        value = value.map((v) => initialRecord(f.fields ?? [], v as Values));
      if (f.kind === "object" && value && typeof value === "object")
        value = initialRecord(f.fields ?? [], value as Values);
      return [f.name, value];
    }),
  );
}
export function RecordForm({
  fields,
  initial = {},
  pending,
  onSubmit,
}: {
  fields: FieldDefinition[];
  initial?: Values;
  pending: boolean;
  onSubmit: (values: Values) => Promise<void>;
}) {
  const [values, setValues] = useState(() => initialRecord(fields, initial)),
    [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await onSubmit(values);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể lưu");
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((f) => (
          <RecordField
            key={f.name}
            field={f}
            value={values[f.name]}
            onChange={(v) => setValues((old) => ({ ...old, [f.name]: v }))}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Đang lưu…" : "Lưu thay đổi"}
      </Button>
    </form>
  );
}
function RecordField({
  field: f,
  value,
  onChange,
}: {
  field: FieldDefinition;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const context = useRestaurant(),
    [search, setSearch] = useState("");
  const ref = f.reference,
    definition = ref ? entities[ref] : undefined;
  const result = useRestaurantQuery<unknown>(
    definition ? entityListUrl(ref!, context.merchantId) : "/commerce/merchant",
    {
      limit: 100,
      offset: 0,
      ...(ref === "member"
        ? {
            merchantId: context.merchantId,
            storeId: context.storeId || undefined,
          }
        : {}),
      ...(definition?.source === "hospitality"
        ? {
            merchantId: context.merchantId,
            ...(ref !== "recipe" ? { storeId: context.storeId } : {}),
          }
        : definition?.source === "operation"
          ? { merchantId: context.merchantId, storeId: context.storeId }
          : {}),
      ...(definition?.source === "hospitality" ||
      ["category", "product", "variant", "warehouse"].includes(ref ?? "")
        ? { q: search }
        : {}),
    },
    { enabled: !!ref && !!context.merchantId, raw: true },
  );
  const response = result.data as { data?: Values[] } | Values[] | undefined;
  const options = Array.isArray(response) ? response : (response?.data ?? []);
  if (f.kind === "object") {
    const obj =
      value && typeof value === "object" && !Array.isArray(value)
        ? (value as Values)
        : {};
    return (
      <fieldset className="grid gap-3 rounded-lg border p-4 sm:col-span-2">
        <legend className="px-1 text-sm font-medium">{f.label}</legend>
        {f.fields?.map((child) => (
          <RecordField
            key={child.name}
            field={child}
            value={obj[child.name]}
            onChange={(v) => onChange({ ...obj, [child.name]: v })}
          />
        ))}
      </fieldset>
    );
  }
  if (f.kind === "array") {
    const rows = Array.isArray(value) ? (value as Values[]) : [];
    return (
      <fieldset className="space-y-3 rounded-lg border p-4 sm:col-span-2">
        <legend className="px-1 text-sm font-medium">{f.label}</legend>
        {rows.map((row, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-lg bg-muted/40 p-3 sm:grid-cols-2"
          >
            {f.fields?.map((child) => (
              <RecordField
                key={child.name}
                field={child}
                value={row[child.name]}
                onChange={(v) =>
                  onChange(
                    rows.map((r, i) =>
                      i === index ? { ...r, [child.name]: v } : r,
                    ),
                  )
                }
              />
            ))}
            <Button
              type="button"
              variant="ghost"
              onClick={() => onChange(rows.filter((_, i) => i !== index))}
            >
              <Trash2 />
              Bỏ dòng
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange([...rows, initialRecord(f.fields ?? [])])}
        >
          <Plus />
          Thêm dòng
        </Button>
      </fieldset>
    );
  }
  if (f.kind === "boolean")
    return (
      <Label className="flex items-center gap-3">
        <Checkbox
          checked={value === true}
          onCheckedChange={(v) => onChange(v === true)}
        />
        {f.label}
      </Label>
    );
  if (f.kind === "choice" || f.kind === "reference")
    return (
      <div className="grid gap-2">
        <Label>{f.label}</Label>
        {f.kind === "reference" && (
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm lựa chọn…"
          />
        )}
        <Select
          value={String(value ?? "")}
          onValueChange={(v) => onChange(v || null)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={"Chọn " + f.label.toLowerCase()} />
          </SelectTrigger>
          <SelectContent>
            {f.nullable && <SelectItem value="">Không chọn</SelectItem>}
            {f.options?.map((v) => (
              <SelectItem key={v} value={v}>
                {v}
              </SelectItem>
            ))}
            {options.map((o, i) => {
              const id = String(o.id ?? o.user_id ?? i);
              return (
                <SelectItem key={id} value={id}>
                  {String(o.name ?? o.title ?? o.sku ?? o.memberUserId ?? id)}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {result.error && f.kind === "reference" && (
          <p role="alert" className="text-xs text-destructive">
            Không tải được lựa chọn.
          </p>
        )}
      </div>
    );
  const id = "field-" + f.name;
  return (
    <div
      className={"grid gap-2 " + (f.kind === "textarea" ? "sm:col-span-2" : "")}
    >
      <Label htmlFor={id}>{f.label}</Label>
      {f.kind === "textarea" ? (
        <Textarea
          id={id}
          value={String(value ?? "")}
          required={f.required}
          onChange={(e) => onChange(e.target.value || (f.nullable ? null : ""))}
        />
      ) : (
        <Input
          id={id}
          type={
            f.kind === "number"
              ? "number"
              : f.kind === "datetime"
                ? "datetime-local"
                : f.kind === "date"
                  ? "date"
                  : "text"
          }
          step={f.kind === "number" ? "any" : undefined}
          value={
            f.kind === "datetime"
              ? localDateTimeValue(value)
              : String(value ?? "")
          }
          required={f.required}
          onChange={(e) =>
            onChange(
              !e.target.value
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
    </div>
  );
}
