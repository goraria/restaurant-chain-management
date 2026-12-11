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
  checkoutAddressFormSchema,
  type CheckoutAddressFormValues,
} from "@/schemas/checkout-address-form";
import { checkoutAddressFields as fields } from "@/utils/renderer";



export function CheckoutAddressForm({
  pending,
  onSave,
}: {
  pending: boolean;
  onSave: (value: CheckoutAddressFormValues) => Promise<void>;
}) {
  const id = useId();
  const form = useForm({
    defaultValues: {
      recipientName: "",
      phone: "",
      line1: "",
      ward: "",
      district: "",
      province: "",
      countryCode: "VN",
    },
    validators: { onSubmit: checkoutAddressFormSchema },
    onSubmit: async ({ value }) => {
      await onSave(checkoutAddressFormSchema.parse(value));
    },
  });

  return (
    <form
      className="rounded-xl border border-dashed p-4"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((definition) => {
            const { name, label } = definition;
            return (
              <div
                key={name}
                className={name === "line1" ? "sm:col-span-2" : undefined}
              >
                <form.Field name={name}>
                  {(field) => {
                    const invalid =
                      field.state.meta.isTouched && !field.state.meta.isValid;
                    return (
                      <Field data-invalid={invalid}>
                        <FieldLabel htmlFor={id + name}>{label}</FieldLabel>
                        <Input
                          id={id + name}
                          name={field.name}
                          value={field.state.value}
                          aria-invalid={invalid}
                          onBlur={field.handleBlur}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          type={name === "phone" ? "tel" : "text"}
                          required={"required" in definition}
                        />
                        {invalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    );
                  }}
                </form.Field>
              </div>
            );
          })}
        </div>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(submitting) => (
            <Button type="submit" disabled={pending || submitting}>
              {pending || submitting ? "Saving…" : "Save address"}
            </Button>
          )}
        </form.Subscribe>
      </FieldGroup>
    </form>
  );
}
