"use client";

import { useId } from "react";
import { useForm } from "@gorth-com/primitive/cores/tanstack/form";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@gorth-com/primitive/default/field";
import { Input } from "@gorth-com/primitive/default/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gorth-com/primitive/custom/select";
import { organizationActionFormSchema } from "@/schemas/organization-action-form";

export function OrganizationActionForm({
  fields,
  error,
  pending,
  onSubmit,
}: {
  fields: readonly {
    key: string;
    label: string;
    initial?: string;
    type?: string;
    options?: { value: string; label: string }[];
  }[];
  error?: string;
  pending: boolean;
  onSubmit: (values: Record<string, string>) => Promise<void>;
}) {
  const id = useId();
  const form = useForm({
    defaultValues: Object.fromEntries(
      fields.map((field) => [
        field.key,
        field.initial ?? field.options?.[0]?.value ?? "",
      ]),
    ),
    validators: { onSubmit: organizationActionFormSchema(fields) },
    onSubmit: async ({ value }) => {
      await onSubmit(value);
    },
  });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        {fields.map((definition) => (
          <form.Field key={definition.key} name={definition.key}>
            {(field) => {
              const fieldId = id + definition.key;
              const invalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={fieldId}>{definition.label}</FieldLabel>
                  {definition.options ? (
                    <Select
                      items={definition.options}
                      name={field.name}
                      value={field.state.value || null}
                      onValueChange={(value) => field.handleChange(value ?? "")}
                    >
                      <SelectTrigger
                        id={fieldId}
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {definition.options.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id={fieldId}
                      name={field.name}
                      type={definition.type ?? "text"}
                      required
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      aria-invalid={invalid}
                    />
                  )}
                  {invalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        ))}
      </FieldGroup>
      {error && <FieldError>{error}</FieldError>}
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(submitting) => (
          <Button type="submit" disabled={pending || submitting}>
            {pending || submitting ? "Saving…" : "Confirm"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
