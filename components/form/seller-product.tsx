"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  ArrowLeft,
  ImagePlus,
  Star,
  Trash2,
} from "@gorth-com/primitive/cores/lucide";
import { Badge } from "@gorth-com/primitive/custom/badge";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@gorth-com/primitive/default/card";
import { Input } from "@gorth-com/primitive/default/input";
import { useForm, useStore } from "@gorth-com/primitive/cores/tanstack/form";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@gorth-com/primitive/default/field";
import { sellerProductFormSchema } from "@/schemas/seller";
import type z from "@gorth-com/structure/cores/zod";
import {
  Select,
  SelectGroup,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gorth-com/primitive/custom/select";
import { Textarea } from "@gorth-com/primitive/default/textarea";

import { useMediaBucketQuery, uploadProductImage } from "@/queries/media";
import {
  useCreateSellerProductMutation,
  useSellerContextQuery,
  type CreateSellerProductInput,
} from "@/queries/seller";

const maximumImages = 24;

export function SellerProductForm() {
  const router = useRouter();
  const context = useSellerContextQuery(undefined);
  const buckets = useMediaBucketQuery(undefined);
  const [create] = useCreateSellerProductMutation();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const productId = useRef<string | null>(null);
  const uploaded = useRef(new Map<File, string>());
  const form = useForm({
    defaultValues: {
      storeId: "",
      categoryId: "",
      brandId: "none",
      warehouseId: "none",
      kind: "physical" as CreateSellerProductInput["kind"],
      title: "",
      description: "",
      price: "",
      sku: "",
      stock: "0",
      files: [] as File[],
    },
    validators: { onSubmit: sellerProductFormSchema },
    onSubmitMeta: { status: "active" } as Pick<
      CreateSellerProductInput,
      "status"
    >,
    onSubmit: ({ value, meta }): Promise<void> => save(value, meta.status),
  });
  const { storeId, kind, files } = useStore(
    form.store,
    (state) => state.values,
  );
  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  );

  useEffect(
    () => () => {
      previews.forEach(({ url }) => URL.revokeObjectURL(url));
    },
    [previews],
  );

  const stores = context.data?.stores ?? [];
  const selectedStore =
    stores.find((store) => store.id === storeId) ?? stores[0];
  const warehouses =
    context.data?.warehouses.filter(
      (item) => item.storeId === selectedStore?.id,
    ) ?? [];
  const bucket = buckets.data?.find(
    (item) =>
      item.name === "Restaurant Product Images" &&
      item.allowedTypes.includes("image"),
  );

  function addFiles(selected: FileList | null) {
    if (!selected?.length) return;
    const incoming = Array.from(selected);
    if (files.length + incoming.length > maximumImages) {
      setError(`Choose at most ${maximumImages} images per product.`);
      return;
    }
    if (
      incoming.some(
        (file) => !file.type.startsWith("image/") || file.size === 0,
      )
    ) {
      setError("Choose non-empty image files only.");
      return;
    }
    if (
      bucket?.maxFileSize &&
      incoming.some((file) => file.size > bucket.maxFileSize!)
    ) {
      setError("An image exceeds the selected media bucket size limit.");
      return;
    }
    setError("");
    form.setFieldValue("files", (current) => [...current, ...incoming]);
  }

  function removeFile(file: File) {
    uploaded.current.delete(file);
    form.setFieldValue("files", (current) =>
      current.filter((item) => item !== file),
    );
  }

  function makeCover(file: File) {
    form.setFieldValue("files", (current) => [
      file,
      ...current.filter((item) => item !== file),
    ]);
  }

  async function save(
    value: z.input<typeof sellerProductFormSchema>,
    status: CreateSellerProductInput["status"],
  ) {
    if (busy) return;
    const { files, kind, warehouseId, brandId } = value;
    if (status === "active" && files.length === 0) {
      setError("Add at least one image before publishing.");
      return;
    }
    if (files.length && !bucket) {
      setError("No image bucket is configured in Media service for this app.");
      return;
    }

    productId.current ??= crypto.randomUUID();
    setBusy(true);
    setError("");

    try {
      const images: string[] = [];
      if (bucket) {
        for (const [index, file] of files.entries()) {
          setProgress(`Uploading image ${index + 1} of ${files.length}…`);
          let mediaId = uploaded.current.get(file);
          if (!mediaId) {
            mediaId = await uploadProductImage(bucket, file, productId.current);
            uploaded.current.set(file, mediaId);
          }
          images.push(mediaId);
        }
      }
      setProgress("Saving product…");
      const created = await create({
        id: productId.current,
        storeId: value.storeId,
        warehouseId:
          kind === "physical" && warehouseId !== "none" ? warehouseId : null,
        categoryId: value.categoryId,
        brandId: brandId === "none" ? null : brandId,
        title: value.title.trim(),
        description: value.description.trim(),
        kind,
        price: Number(value.price),
        sku: value.sku.trim(),
        stock: kind === "physical" ? Number(value.stock) : 0,
        status,
        images,
      }).unwrap();
      router.push(
        status === "active"
          ? `/menu/item/${created.slug}`
          : "/manager/menu/item",
      );
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to save product",
      );
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  if (context.isPending)
    return (
      <p className="text-sm text-muted-foreground">Loading seller workspace…</p>
    );
  if (context.error)
    return (
      <p role="alert" className="text-destructive">
        Could not load your seller workspace.
      </p>
    );
  if (!stores.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No seller store yet</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Your account needs an active seller with a store before adding
          products.
        </CardContent>
      </Card>
    );
  }

  return (
    <form
      className="space-y-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        const status =
          submitter?.getAttribute("value") === "draft" ? "draft" : "active";
        if (!form.state.values.storeId && selectedStore) {
          form.setFieldValue("storeId", selectedStore.id);
        }
        const firstCategory = context.data?.categories[0];
        if (!form.state.values.categoryId && firstCategory) {
          form.setFieldValue("categoryId", firstCategory.id);
        }
        void form.handleSubmit({ status });
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Button
            nativeButton={false}
            render={<Link href="/manager/menu/item" />}
            variant="ghost"
            size="sm"
            className="-ml-2 mb-2"
          >
            <ArrowLeft className="size-4" /> My products
          </Button>
          <h1 className="text-3xl font-semibold tracking-tight">Add product</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a sellable listing for your store.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="submit" value="draft" variant="outline" disabled={busy}>
            Save draft
          </Button>
          <Button
            type="submit"
            value="active"
            disabled={
              busy || !selectedStore || selectedStore.status !== "active"
            }
          >
            Publish product
          </Button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      {progress && (
        <p role="status" className="text-sm text-primary">
          {progress}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Product information</CardTitle>
              <CardDescription>Basic details buyers will see.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <form.Field name="title">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="product-title">
                        Product title
                      </FieldLabel>
                      <Input
                        id="product-title"
                        name={field.name}
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        required
                        minLength={3}
                        maxLength={220}
                        placeholder="e.g. Everyday cotton T-shirt"
                      />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  );
                }}
              </form.Field>
              <form.Field name="description">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="product-description">
                        Description
                      </FieldLabel>
                      <Textarea
                        id="product-description"
                        name={field.name}
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        rows={7}
                        maxLength={10000}
                        placeholder="Describe materials, features and care instructions"
                      />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  );
                }}
              </form.Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Product images</CardTitle>
              <CardDescription>
                Upload up to {maximumImages} images. The first image is the
                cover.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                className="rounded-xl border-2 border-dashed p-6 text-center"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  addFiles(event.dataTransfer.files);
                }}
              >
                <ImagePlus
                  className="mx-auto mb-3 size-8 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium">
                  Drop images here or choose files
                </p>
                <p className="mb-4 text-xs text-muted-foreground">
                  {files.length} / {maximumImages} selected
                </p>
                <form.Field name="files">
                  {(field) => (
                    <Field data-invalid={!field.state.meta.isValid}>
                      <FieldLabel htmlFor="product-images">
                        Product images
                      </FieldLabel>
                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        id="product-images"
                        name={field.name}
                        onBlur={field.handleBlur}
                        className="mx-auto max-w-sm"
                        disabled={busy || files.length >= maximumImages}
                        onChange={(event) => {
                          addFiles(event.target.files);
                          event.target.value = "";
                        }}
                      />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
              </div>
              {buckets.isPending && (
                <p className="text-xs text-muted-foreground">
                  Checking Media service buckets…
                </p>
              )}
              {buckets.error && (
                <p role="alert" className="text-xs text-destructive">
                  Unable to reach Media service. Check your sign-in and the
                  Media service configuration.
                </p>
              )}
              {!buckets.isPending && !buckets.error && !bucket && (
                <p className="text-xs text-amber-700">
                  Media service has no image bucket for this restaurant client.
                  Drafts without images can still be saved.
                </p>
              )}
              {previews.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {previews.map(({ file, url }, index) => (
                    <div
                      key={url}
                      className="group relative overflow-hidden rounded-lg border bg-muted"
                    >
                      {/* Presigned user-selected local preview. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={file.name}
                        className="aspect-square w-full object-cover"
                      />
                      {index === 0 && (
                        <Badge className="absolute left-2 top-2">Cover</Badge>
                      )}
                      <div className="flex items-center justify-between gap-1 p-2">
                        <span
                          className="min-w-0 truncate text-xs"
                          title={file.name}
                        >
                          {file.name}
                        </span>
                        <div className="flex shrink-0 gap-1">
                          {index > 0 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              aria-label={`Use ${file.name} as cover`}
                              onClick={() => makeCover(file)}
                            >
                              <Star className="size-3.5" />
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            aria-label={`Remove ${file.name}`}
                            onClick={() => removeFile(file)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Organize</CardTitle>
              <CardDescription>
                Place this product in your catalog.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <form.Field name="storeId">
                {(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor="product-storeId">Store</FieldLabel>
                    <Select
                      name={field.name}
                      value={selectedStore?.id ?? ""}
                      onValueChange={(value) => {
                        field.handleChange(value ?? "");
                        form.setFieldValue("warehouseId", "none");
                      }}
                    >
                      <SelectTrigger
                        id="product-storeId"
                        onBlur={field.handleBlur}
                        aria-invalid={!field.state.meta.isValid}
                        className="w-full"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {stores.map((store) => (
                            <SelectItem key={store.id} value={store.id}>
                              {store.name} ({store.status})
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>
              <form.Field name="categoryId">
                {(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor="product-categoryId">
                      Category
                    </FieldLabel>
                    <Select
                      name={field.name}
                      value={
                        field.state.value ||
                        context.data?.categories[0]?.id ||
                        ""
                      }
                      onValueChange={(value) => field.handleChange(value ?? "")}
                    >
                      <SelectTrigger
                        id="product-categoryId"
                        onBlur={field.handleBlur}
                        aria-invalid={!field.state.meta.isValid}
                        className="w-full"
                      >
                        <SelectValue placeholder="Choose category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {context.data?.categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>
              <form.Field name="brandId">
                {(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor="product-brandId">Brand</FieldLabel>
                    <Select
                      name={field.name}
                      value={field.state.value}
                      onValueChange={(value) =>
                        field.handleChange(value ?? "none")
                      }
                    >
                      <SelectTrigger
                        id="product-brandId"
                        onBlur={field.handleBlur}
                        aria-invalid={!field.state.meta.isValid}
                        className="w-full"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="none">No brand</SelectItem>
                          {context.data?.brands.map((brand) => (
                            <SelectItem key={brand.id} value={brand.id}>
                              {brand.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>
              <form.Field name="kind">
                {(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor="product-kind">Product type</FieldLabel>
                    <Select
                      name={field.name}
                      value={field.state.value}
                      onValueChange={(value) => {
                        if (!value) return;
                        field.handleChange(value);
                        if (value !== "physical") {
                          form.setFieldValue("warehouseId", "none");
                          form.setFieldValue("stock", "0");
                        }
                      }}
                    >
                      <SelectTrigger
                        id="product-kind"
                        onBlur={field.handleBlur}
                        aria-invalid={!field.state.meta.isValid}
                        className="w-full"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="physical">Physical</SelectItem>
                          <SelectItem value="digital">Digital</SelectItem>
                          <SelectItem value="service">Service</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
              <CardDescription>
                Listed in {selectedStore?.currency ?? "your store currency"}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form.Field name="price">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="product-price">
                        Base price
                      </FieldLabel>
                      <Input
                        id="product-price"
                        name={field.name}
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        type="number"
                        min="0"
                        max="1000000000"
                        step="0.0001"
                        required
                        placeholder="0.00"
                      />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  );
                }}
              </form.Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Inventory</CardTitle>
              <CardDescription>
                One standard variant; configure its SKU and opening stock.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <form.Field name="sku">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="product-sku">Seller SKU</FieldLabel>
                      <Input
                        id="product-sku"
                        name={field.name}
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        required
                        maxLength={160}
                        placeholder="e.g. TSHIRT-WHITE-M"
                      />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  );
                }}
              </form.Field>
              {kind === "physical" && (
                <>
                  <form.Field name="stock">
                    {(field) => {
                      const invalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={invalid}>
                          <FieldLabel htmlFor="product-stock">
                            Opening stock
                          </FieldLabel>
                          <Input
                            id="product-stock"
                            name={field.name}
                            value={field.state.value}
                            onChange={(event) =>
                              field.handleChange(event.target.value)
                            }
                            onBlur={field.handleBlur}
                            aria-invalid={invalid}
                            type="number"
                            min="0"
                            max="1000000"
                            step="1"
                            required
                          />
                          <FieldError errors={field.state.meta.errors} />
                        </Field>
                      );
                    }}
                  </form.Field>
                  <form.Field name="warehouseId">
                    {(field) => (
                      <Field data-invalid={!field.state.meta.isValid}>
                        <FieldLabel htmlFor="product-warehouseId">
                          Warehouse
                        </FieldLabel>
                        <Select
                          name={field.name}
                          value={field.state.value}
                          onValueChange={(value) =>
                            field.handleChange(value ?? "none")
                          }
                        >
                          <SelectTrigger
                            id="product-warehouseId"
                            onBlur={field.handleBlur}
                            aria-invalid={!field.state.meta.isValid}
                            className="w-full"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem value="none">
                                No warehouse (stock 0)
                              </SelectItem>
                              {warehouses.map((warehouse) => (
                                <SelectItem
                                  key={warehouse.id}
                                  value={warehouse.id}
                                >
                                  {warehouse.name}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <FieldError errors={field.state.meta.errors} />
                      </Field>
                    )}
                  </form.Field>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
