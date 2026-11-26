"use client";
import { useRestaurantQuery } from "@/queries/workspace";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@gorth-com/primitive/default/card";
import { Spinner } from "@gorth-com/primitive/default/spinner";
export function ContentView({ kind }: { kind?: string }) {
  const q = useRestaurantQuery<
    Array<{
      id: string;
      title: string;
      body: string;
      kind: string;
      createdAt: string;
    }>
  >("/restaurant/content", {}, { public: true });
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">
        {kind === "contact" ? "Liên hệ" : "Tin tức nhà hàng"}
      </h1>
      {q.isLoading ? (
        <Spinner />
      ) : q.error ? (
        <p role="alert">{q.error.message}</p>
      ) : q.data?.filter((c) => !kind || c.kind === kind).length ? (
        q.data
          .filter((c) => !kind || c.kind === kind)
          .map((c) => (
            <Card key={c.id}>
              <CardHeader>
                <CardTitle>{c.title}</CardTitle>
                <CardDescription>
                  {new Date(c.createdAt).toLocaleDateString("vi-VN")}
                </CardDescription>
              </CardHeader>
              <CardContent className="whitespace-pre-wrap">
                {c.body}
              </CardContent>
            </Card>
          ))
      ) : (
        <p className="text-muted-foreground">Chưa có nội dung được xuất bản.</p>
      )}
    </section>
  );
}
