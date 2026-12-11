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
import { bookingAvailabilityFormSchema } from "@/schemas/booking-availability-form";

export function BookingAvailabilityForm({
  initialStore,
  stores,
  onChange,
  onSubmit,
}: {
  initialStore: string;
  stores: { id: string; name: string }[];
  onChange: () => void;
  onSubmit: (criteria: {
    storeId: string;
    startsAt: string;
    endsAt: string;
    guests: number;
  }) => void;
}) {
  const id = useId();
  const form = useForm({
    defaultValues: { storeId: initialStore, start: "", end: "", guests: 2 },
    validators: { onSubmit: bookingAvailabilityFormSchema },
    onSubmit: ({ value }) =>
      onSubmit({
        storeId: value.storeId,
        startsAt: new Date(value.start).toISOString(),
        endsAt: new Date(value.end).toISOString(),
        guests: value.guests,
      }),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="storeId">
            {(field) => {
              const invalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={id + field.name}>Chi nhánh</FieldLabel>
                  <Select
                    value={field.state.value || null}
                    onValueChange={(value) => {
                      field.handleChange(value ?? "");
                      onChange();
                    }}
                  >
                    <SelectTrigger
                      id={id + field.name}
                      className="w-full"
                      aria-invalid={invalid}
                      onBlur={field.handleBlur}
                    >
                      <SelectValue placeholder="Chọn chi nhánh" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {stores.map((store) => (
                          <SelectItem key={store.id} value={store.id}>
                            {store.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {invalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="guests">
            {(field) => {
              const invalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={id + field.name}>Số khách</FieldLabel>
                  <Input
                    id={id + field.name}
                    name={field.name}
                    value={field.state.value || ""}
                    onChange={(event) => {
                      field.handleChange(event.target.valueAsNumber || 0);
                      onChange();
                    }}
                    onBlur={field.handleBlur}
                    aria-invalid={invalid}
                    type="number"
                    min={1}
                    max={100}
                    required
                  />
                  {invalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="start">
            {(field) => {
              const invalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={id + field.name}>Bắt đầu</FieldLabel>
                  <Input
                    id={id + field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => {
                      field.handleChange(event.target.value);
                      onChange();
                    }}
                    onBlur={field.handleBlur}
                    aria-invalid={invalid}
                    type="datetime-local"
                    required
                  />
                  {invalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="end">
            {(field) => {
              const invalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={id + field.name}>Kết thúc</FieldLabel>
                  <Input
                    id={id + field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => {
                      field.handleChange(event.target.value);
                      onChange();
                    }}
                    onBlur={field.handleBlur}
                    aria-invalid={invalid}
                    type="datetime-local"
                    required
                  />
                  {invalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </div>
        <Button type="submit" className="self-start">
          Kiểm tra bàn trống
        </Button>
      </FieldGroup>
    </form>
  );
}
