"use client";
import { useId, useState, type ReactNode } from "react";
import { useForm } from "@gorth-com/primitive/cores/tanstack/form";
import { Button } from "@gorth-com/primitive/custom/button";
import { Input } from "@gorth-com/primitive/default/input";
import { Textarea } from "@gorth-com/primitive/default/textarea";
import { Checkbox } from "@gorth-com/primitive/default/checkbox";
import { Label } from "@gorth-com/primitive/default/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@gorth-com/primitive/default/alert-dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@gorth-com/primitive/default/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gorth-com/primitive/custom/select";
import { Plus, Trash2 } from "@gorth-com/primitive/cores/lucide";
import { useRestaurantQuery } from "@/queries/workspace";
import { useRestaurant } from "@/providers/restaurant";
import {
  entities,
  entityListUrl,
  type FieldDefinition,
} from "@/features/workspace/entity";
import { restaurantRecordFormSchema } from "@/schemas/restaurant-record-form";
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
  preview,
}: {
  fields: FieldDefinition[];
  initial?: Values;
  pending: boolean;
  onSubmit: (values: Values) => Promise<void>;
  preview?: (values: Values) => ReactNode;
}) {
  const [error, setError] = useState("");
  const form = useForm({
    defaultValues: initialRecord(fields, initial),
    validators: { onSubmit: restaurantRecordFormSchema(fields) },
    onSubmit: async ({ value }) => {
      setError("");
      try {
        await onSubmit(value);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Không thể lưu");
      }
    },
  });
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      className="flex flex-col gap-5"
    >
      <FieldGroup>
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <form.Field key={f.name} name={f.name}>
              {(field) => (
                <div
                  className={
                    f.kind === "textarea" ||
                    f.kind === "object" ||
                    f.kind === "array"
                      ? "sm:col-span-2"
                      : undefined
                  }
                >
                  <RecordField
                    field={f}
                    value={field.state.value}
                    onChange={field.handleChange}
                  />
                  {field.state.meta.isTouched && !field.state.meta.isValid && (
                    <FieldError errors={field.state.meta.errors} />
                  )}
                </div>
              )}
            </form.Field>
          ))}
        </div>
      </FieldGroup>
      {preview && (
        <form.Subscribe<Values> selector={(state) => state.values}>
          {preview}
        </form.Subscribe>
      )}
      {error && <FieldError>{error}</FieldError>}
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(submitting) => (
          <Button type="submit" disabled={pending || submitting}>
            {pending || submitting ? "Đang lưu…" : "Lưu thay đổi"}
          </Button>
        )}
      </form.Subscribe>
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
  const id = useId(),
    context = useRestaurant(),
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
      <FieldSet className="rounded-lg border p-4">
        <FieldLegend>{f.label}</FieldLegend>
        <FieldGroup className="gap-3">
          {f.fields?.map((child) => (
            <RecordField
              key={child.name}
              field={child}
              value={obj[child.name]}
              onChange={(v) => onChange({ ...obj, [child.name]: v })}
            />
          ))}
        </FieldGroup>
      </FieldSet>
    );
  }
  if (f.kind === "array") {
    const rows = Array.isArray(value) ? (value as Values[]) : [];
    return (
      <FieldSet className="rounded-lg border p-4">
        <FieldLegend>{f.label}</FieldLegend>
        <FieldGroup className="gap-3">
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
              <AlertDialog>
                <AlertDialogTrigger
                  render={<Button type="button" variant="ghost" />}
                >
                  <Trash2 data-icon="inline-start" />
                  Bỏ dòng
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Bỏ dòng khỏi biểu mẫu?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Dữ liệu đã nhập ở dòng này sẽ bị bỏ.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Giữ lại</AlertDialogCancel>
                    <AlertDialogAction
                      type="button"
                      variant="destructive"
                      onClick={() =>
                        onChange(rows.filter((_, i) => i !== index))
                      }
                    >
                      Bỏ dòng
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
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
        </FieldGroup>
      </FieldSet>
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
        <Label htmlFor={id}>{f.label}</Label>
      </Field>
    );
  if (f.kind === "choice" || f.kind === "reference") {
    const items = [
      ...(f.nullable ? [{ value: "", label: "Không chọn" }] : []),
      ...(f.options ?? []).map((value) => ({ value, label: value })),
      ...options.flatMap((option) => {
        const value = option.id ?? option.user_id;
        return typeof value === "string"
          ? [
              {
                value,
                label: String(
                  option.name ??
                    option.title ??
                    option.sku ??
                    option.memberUserId ??
                    value,
                ),
              },
            ]
          : [];
      }),
    ];
    const selected = String(value ?? "");
    return (
      <Field>
        <FieldLabel htmlFor={id}>{f.label}</FieldLabel>
        {f.kind === "reference" && (
          <Input
            aria-label={"Tìm " + f.label.toLowerCase()}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm lựa chọn…"
          />
        )}
        <Select
          items={items}
          value={selected || (f.nullable ? "" : null)}
          onValueChange={(v) => onChange(v || null)}
        >
          <SelectTrigger id={id} className="w-full">
            <SelectValue placeholder={"Chọn " + f.label.toLowerCase()} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {result.error && f.kind === "reference" && (
          <p role="alert" className="text-xs text-destructive">
            Không tải được lựa chọn.
          </p>
        )}
      </Field>
    );
  }
  return (
    <Field>
      <FieldLabel htmlFor={id}>{f.label}</FieldLabel>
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
    </Field>
  );
}
