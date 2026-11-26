import Link from "next/link";
export function RestaurantCopyright() {
  return (
    <footer className="mt-auto flex flex-wrap justify-between gap-3 border-t px-6 py-4 text-xs text-muted-foreground">
      <span>Powered by Gorth, Inc. All rights reserved.</span>
      <div className="flex gap-4">
        <Link href="/about">Giới thiệu</Link>
        <Link href="/contact">Liên hệ</Link>
        <Link href="/privacy">Riêng tư</Link>
        <Link href="/term">Điều khoản</Link>
      </div>
    </footer>
  );
}
