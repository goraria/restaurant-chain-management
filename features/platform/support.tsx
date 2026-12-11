"use client";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@gorth-com/primitive/default/card";
import { Button } from "@gorth-com/primitive/custom/button";
import { chatUrl } from "@/utils/environment";
export function SupportView({ conversationId }: { conversationId?: string }) {
  let href = "";
  try {
    const u = new URL(chatUrl);
    if (
      !u.username &&
      !u.password &&
      (u.protocol === "https:" ||
        (u.protocol === "http:" &&
          ["localhost", "127.0.0.1"].includes(u.hostname)))
    ) {
      u.pathname = conversationId
        ? "/chat/" + encodeURIComponent(conversationId)
        : "/chat";
      u.search = "";
      u.hash = "";
      href = u.href;
    }
  } catch {}
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tin nhắn & hỗ trợ</CardTitle>
        <CardDescription>
          Hội thoại riêng tư được quản lý trong GorCer, dùng cùng tài khoản
          Gorth.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {href ? (
          <Button nativeButton={false} render={<a href={href} />}>
            Mở GorCer
          </Button>
        ) : (
          <p>Địa chỉ ứng dụng nhắn tin chưa được cấu hình.</p>
        )}
      </CardContent>
    </Card>
  );
}
