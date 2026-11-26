"use client";
import { useState } from "react";
import { Input } from "@gorth-com/primitive/default/input";
import { Label } from "@gorth-com/primitive/default/label";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gorth-com/primitive/default/select";
import { useMediaBucketQuery, uploadProductImage } from "@/queries/media";
import { useRestaurantMutation } from "@/queries/workspace";
import { useRestaurant } from "@/providers/restaurant";
export function ProductImageEditor({
  id,
  version,
  images,
  onSaved,
}: {
  id: string;
  version: number;
  images: string[];
  onSaved: () => void;
}) {
  const buckets = useMediaBucketQuery(undefined),
    mutation = useRestaurantMutation(),
    context = useRestaurant(),
    [bucketId, setBucketId] = useState(""),
    [file, setFile] = useState<File | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const bucket =
    buckets.data?.find((b) => b.id === bucketId) ?? buckets.data?.[0];
  async function upload() {
    if (!bucket || !file) return;
    setBusy(true);
    setError("");
    try {
      const asset = await uploadProductImage(bucket, file, id);
      await mutation.mutateAsync({
        url: "/commerce/merchant/" + context.merchantId + "/product/" + id,
        method: "PATCH",
        body: { version, mediaAssetIds: [...images, asset] },
      });
      setFile(null);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể tải ảnh.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-3 rounded-lg border p-4">
      <Label>Ảnh sản phẩm qua Media</Label>
      <Select
        value={bucket?.id ?? ""}
        onValueChange={(v) => setBucketId(v ?? "")}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Chọn storage" />
        </SelectTrigger>
        <SelectContent>
          {buckets.data?.map((b) => (
            <SelectItem key={b.id} value={b.id}>
              {b.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      <Button
        disabled={!bucket || !file || busy || images.length >= 24}
        onClick={() => void upload()}
      >
        {busy ? "Đang tải…" : "Thêm ảnh"}
      </Button>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
