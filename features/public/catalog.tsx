"use client";
import { useState } from "react";
import { cn } from "@gorth-com/primitive/cores/cn";

import Link from "next/link";
import { Button } from "@gorth-com/primitive/custom/button";
import { Input } from "@gorth-com/primitive/default/input";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@gorth-com/primitive/default/toggle-group";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@gorth-com/primitive/default/card";
import { Spinner } from "@gorth-com/primitive/default/spinner";
import {
  ArrowRight,
  UtensilsCrossed,
  CalendarDays,
  MapPin,
} from "@gorth-com/primitive/cores/lucide";
import { useRestaurantQuery } from "@/queries/workspace";
import { ProductCard } from "@/components/restaurant/product-card";
import {
  useCatalogQuery,
  useStoreQuery,
  useStoreListQuery,
} from "@/queries/restaurant";
import type { ProductSummary } from "@/utils/restaurant-types";
import { EmptyState } from "@/components/restaurant/empty-state";
import { mediaUrl } from "@/utils/restaurant";
import { menuAppearance } from "@/utils/renderer";

export function RestaurantGallery() {
  const [page, setPage] = useState(0),
    q = useRestaurantQuery<{
      data: ProductSummary[];
      pagination: { total: number; hasMore: boolean };
    }>(
      "/internal/catalog/product",
      { limit: 24, offset: page * 24 },
      { public: true, raw: true },
    );
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Thư viện món ăn</h1>
      {q.isLoading ? (
        <Spinner />
      ) : q.error ? (
        <p role="alert">Không tải được thư viện.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {q.data?.data
            .filter((p) => p.mediaId)
            .map((p) => (
              <Link
                href={"/menu/item/" + p.slug}
                key={p.listingVariantId}
                className="group overflow-hidden rounded-xl border"
              >
                <figure>
                  {/* Public Media URLs are resolved at runtime. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    loading="lazy"
                    src={mediaUrl(p.mediaId)!}
                    alt={p.mediaAlt ?? p.title}
                    className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                  />
                  <figcaption className="p-4 font-medium">{p.title}</figcaption>
                </figure>
              </Link>
            ))}
        </div>
      )}
      {q.data && !q.data.data.some((p) => p.mediaId) && (
        <EmptyState
          title="Chưa có ảnh món ăn trong trang này"
          description="Ảnh được hiển thị khi nhà hàng tải lên và xuất bản qua Media."
        />
      )}
      <div className="flex justify-between">
        <Button
          variant="outline"
          disabled={!page}
          onClick={() => setPage((p) => p - 1)}
        >
          Trang trước
        </Button>
        <Button
          variant="outline"
          disabled={!q.data?.pagination.hasMore}
          onClick={() => setPage((p) => p + 1)}
        >
          Trang sau
        </Button>
      </div>
    </section>
  );
}
export function RestaurantHome() {
  const q = useCatalogQuery(undefined);
  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-emerald-500/15 via-background to-amber-500/10 p-8 sm:p-14">
        <UtensilsCrossed className="absolute right-8 bottom-8 size-44 text-emerald-500/10" />
        <div className="relative max-w-2xl space-y-6">
          <p className="text-sm font-medium text-emerald-600">
            Gorth Restaurant
          </p>
          <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-6xl">
            Một bữa ăn ngon.
            <br />
            Một cuộc hẹn đáng nhớ.
          </h1>
          <p className="max-w-lg text-lg text-muted-foreground">
            Khám phá thực đơn, chọn chi nhánh và đặt chỗ cho bữa ăn của bạn.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/menu" />}
            >
              Khám phá thực đơn
              <ArrowRight />
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href="/booking" />}
            >
              <CalendarDays />
              Đặt bàn
            </Button>
          </div>
        </div>
      </section>
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Thực đơn mới</h2>
          <Link href="/menu" className="text-sm">
            Xem tất cả →
          </Link>
        </div>
        {q.isLoading ? (
          <Spinner />
        ) : q.error ? (
          <p role="alert">
            Không tải được thực đơn.{" "}
            <Button variant="link" onClick={() => void q.refetch()}>
              Thử lại
            </Button>
          </p>
        ) : q.data?.featured.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {q.data.featured.slice(0, 8).map((p) => (
              <ProductCard key={p.listingVariantId} product={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Chưa có món được xuất bản"
            description="Thực đơn sẽ xuất hiện khi nhà hàng mở bán."
          />
        )}
      </section>
      <StoreDirectory />
    </div>
  );
}
export function MenuCatalog({ store }: { store?: string }) {
  const [q, setQ] = useState(""),
    [page, setPage] = useState(0),
    [category, setCategory] = useState(""),
    [collection, setCollection] = useState("");
  const menus = useRestaurantQuery<
    Array<{ id: string; name: string; template: string; layout: string }>
  >("/internal/menu-collection", { store }, { public: true });
  const result = useRestaurantQuery<{
    data: ProductSummary[];
    pagination: { total: number; hasMore: boolean };
  }>(
    "/internal/catalog/product",
    {
      query: q,
      category: category || undefined,
      collection: collection || undefined,
      store,
      limit: 24,
      offset: page * 24,
    },
    { public: true, raw: true },
  );
  const catalog = useCatalogQuery(undefined);
  const design = menus.data?.find((menu) => menu.id === collection);
  const appearance = menuAppearance(design?.template, design?.layout);
  return (
    <section
      className={cn("flex w-full flex-col gap-6", appearance.templateClass)}
    >
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Thực đơn</h1>
        <p className="mt-2 text-muted-foreground">
          Món ăn và giá được cập nhật trực tiếp từ nhà hàng.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Input
          className="max-w-sm"
          placeholder="Tìm món ăn…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
        />
        {design?.layout !== "categoryTabs" && (
          <Button
            variant={category ? "outline" : "default"}
            onClick={() => {
              setCategory("");
              setPage(0);
            }}
          >
            Tất cả
          </Button>
        )}
        {design?.layout !== "categoryTabs" &&
          catalog.data?.categories.map((c) => (
            <Button
              key={c.id}
              variant={category === c.slug ? "default" : "outline"}
              onClick={() => {
                setCategory(c.slug);
                setPage(0);
              }}
            >
              {c.name}
            </Button>
          ))}
      </div>
      {design?.layout === "categoryTabs" && (
        <ToggleGroup
          aria-label="Lọc theo danh mục"
          className="w-full flex-wrap"
          value={[category || "all"]}
          onValueChange={([value]) => {
            setCategory(value && value !== "all" ? value : "");
            setPage(0);
          }}
        >
          <ToggleGroupItem value="all">Tất cả</ToggleGroupItem>
          {catalog.data?.categories.map((item) => (
            <ToggleGroupItem value={item.slug} key={item.id}>
              {item.name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      {menus.data?.length ? (
        <div className="flex flex-wrap gap-2">
          <Button
            variant={!collection ? "default" : "outline"}
            onClick={() => {
              setCollection("");
              setPage(0);
            }}
          >
            Mọi thực đơn
          </Button>
          {menus.data.map((m) => (
            <Button
              key={m.id}
              variant={collection === m.id ? "default" : "outline"}
              onClick={() => {
                setCollection(m.id);
                setPage(0);
              }}
            >
              {m.name}
            </Button>
          ))}
        </div>
      ) : null}
      {result.isLoading ? (
        <Spinner />
      ) : result.error ? (
        <p role="alert">Không thể tải thực đơn: {result.error.message}</p>
      ) : result.data?.data.length ? (
        <div className={cn("grid gap-5", appearance.gridClass)}>
          {result.data.data.map((p) => (
            <ProductCard key={p.listingVariantId} product={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Không tìm thấy món"
          description="Thử thay đổi từ khóa hoặc danh mục."
        />
      )}
      <div className="flex justify-between">
        <Button
          variant="outline"
          disabled={page === 0}
          onClick={() => setPage((p) => p - 1)}
        >
          Trang trước
        </Button>
        <span className="self-center text-sm text-muted-foreground">
          Trang {page + 1} · {result.data?.pagination.total ?? 0} món
        </span>
        <Button
          variant="outline"
          disabled={!result.data?.pagination.hasMore}
          onClick={() => setPage((p) => p + 1)}
        >
          Trang sau
        </Button>
      </div>
    </section>
  );
}
export function StoreDirectory() {
  const q = useStoreListQuery(undefined);
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Chi nhánh</h1>
      {q.isLoading ? (
        <Spinner />
      ) : q.error ? (
        <p role="alert">Không thể tải chi nhánh.</p>
      ) : q.data?.length ? (
        <div className="grid gap-5 md:grid-cols-3">
          {q.data.map((s) => (
            <Card key={s.id}>
              <CardHeader>
                <MapPin className="size-8 text-primary" />
                <CardTitle>{s.name}</CardTitle>
                <CardDescription>
                  {s.description ?? s.countryCode}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  nativeButton={false}
                  render={<Link href={"/restaurant/" + s.slug} />}
                >
                  Xem thực đơn
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Chưa có chi nhánh"
          description="Các chi nhánh đang hoạt động sẽ được hiển thị tại đây."
        />
      )}
    </section>
  );
}
export function RestaurantStore({ id }: { id: string }) {
  const q = useStoreQuery(id);
  if (q.isLoading) return <Spinner />;
  if (!q.data)
    return (
      <EmptyState
        title="Không tìm thấy chi nhánh"
        description="Chi nhánh có thể đã ngừng hoạt động."
      />
    );
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">{q.data.name}</CardTitle>
          <CardDescription>{q.data.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            nativeButton={false}
            render={<Link href={"/booking?store=" + q.data.id} />}
          >
            Đặt bàn tại đây
          </Button>
        </CardContent>
      </Card>
      <MenuCatalog key={id} store={id} />
    </div>
  );
}
