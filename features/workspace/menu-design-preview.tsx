import { cn } from "@gorth-com/primitive/cores/cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card";

import { menuAppearance } from "@/utils/renderer";


export function MenuDesignPreview({
  values,
}: {
  values: Record<string, unknown>;
}) {
  const appearance = menuAppearance(values.template, values.layout);
  const productCount = Array.isArray(values.productIds)
    ? values.productIds.filter((item) => item?.value).length
    : 0;
  return (
    <Card className={cn("w-full", appearance.templateClass)}>
      <CardHeader>
        <CardTitle>{String(values.name || "Thực đơn mới")}</CardTitle>
        <CardDescription>
          {productCount
            ? `Xem trước bố cục · ${productCount} món đã chọn`
            : "Chọn món để xem trước bố cục."}
        </CardDescription>
      </CardHeader>
      <CardContent className={cn("grid gap-2", appearance.gridClass)}>
        {Array.from({ length: Math.min(productCount, 8) }, (_, index) => (
          <Card key={index} size="sm">
            <CardContent>Vị trí món {index + 1}</CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
