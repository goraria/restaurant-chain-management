"use client";

import { useRouter } from "next/navigation";
import { useForm } from "@gorth-com/primitive/cores/tanstack/form";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@gorth-com/primitive/default/field";
import { Input } from "@gorth-com/primitive/default/input";
import { useOrganizationMutation } from "@/queries/organization";
import { organizationRecordFormSchema } from "@/schemas/organization-record-form";

const directory = "/admin/organization";

export function OrganizationForm({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const mutation = useOrganizationMutation();
  const form = useForm({
    defaultValues: { name, slug: "" },
    validators: { onSubmit: organizationRecordFormSchema(Boolean(id)) },
    onSubmit: async ({ value }) => {
      try {
        await mutation.mutateAsync(
          id
            ? {
                operation: "update",
                body: { organizationId: id, name: value.name.trim() },
              }
            : {
                operation: "create",
                body: { name: value.name.trim(), slug: value.slug.trim() },
              },
        );
        router.push(directory);
      } catch {
        // The mutation displays the API error toast.
      }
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
        <form.Field name="name">
          {(field) => (
            <Field>
              <FieldLabel htmlFor="organization-name">Tên tổ chức</FieldLabel>
              <Input
                id="organization-name"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                required
                maxLength={200}
              />
            </Field>
          )}
        </form.Field>
        {!id && (
          <form.Field name="slug">
            {(field) => (
              <Field>
                <FieldLabel htmlFor="organization-slug">Slug</FieldLabel>
                <Input
                  id="organization-slug"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  required
                />
              </Field>
            )}
          </form.Field>
        )}
      </FieldGroup>
      <Button
        type="submit"
        className="self-start"
        disabled={mutation.isPending}
      >
        {mutation.isPending ? "Đang lưu…" : "Lưu tổ chức"}
      </Button>
    </form>
  );
}
