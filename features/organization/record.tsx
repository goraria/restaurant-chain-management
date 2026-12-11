"use client";

import { OrganizationForm } from "@/components/form/organization-record";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@gorth-com/primitive/default/field";
import { Input } from "@gorth-com/primitive/default/input";
import { Spinner } from "@gorth-com/primitive/default/spinner";
import {
  useOrganizationContext,
} from "@/queries/organization";

const directory = "/admin/organization";

export function OrganizationRecord({
  id,
  mode,
}: {
  id: string;
  mode: "create" | "edit" | "show";
}) {
  const context = useOrganizationContext();
  const organization = context.data?.organizations.find(
    (entry) => entry.id === id,
  );
  if (mode !== "create" && context.isPending)
    return <Spinner aria-label="Đang tải tổ chức" />;
  if (mode !== "create" && !organization)
    return (
      <p role="alert">
        {context.isError
          ? "Không tải được tổ chức."
          : "Không tìm thấy tổ chức trong tài khoản của bạn."}
      </p>
    );

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode === "create"
            ? "Tạo tổ chức"
            : mode === "edit"
              ? "Chỉnh sửa tổ chức"
              : organization?.name}
        </CardTitle>
        <CardDescription>
          {mode === "show"
            ? "Chi nhánh thuộc tổ chức"
            : "Thông tin tổ chức được lưu tại Gorth SSO."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {mode === "show" ? (
          <>
            <ul className="grid gap-2">
              {organization?.teams.map((team) => (
                <li key={team.id}>{team.name}</li>
              ))}
            </ul>
            {organization?.canManage && (
              <Button
                className="self-start"
                nativeButton={false}
                render={
                  <Link href={`${directory}/edit/${encodeURIComponent(id)}`} />
                }
              >
                Chỉnh sửa
              </Button>
            )}
          </>
        ) : mode === "create" || organization?.canManage ? (
          <OrganizationForm key={id} id={id} name={organization?.name ?? ""} />
        ) : (
          <p role="alert">Bạn không có quyền chỉnh sửa tổ chức này.</p>
        )}
        <Button
          className="self-start"
          variant="outline"
          nativeButton={false}
          render={<Link href={directory} />}
        >
          Về danh sách
        </Button>
      </CardContent>
    </Card>
  );
}
