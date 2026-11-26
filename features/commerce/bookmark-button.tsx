"use client";

import { useState } from "react";
import { Bookmark } from "@gorth-com/primitive/cores/lucide";
import { Button } from "@gorth-com/primitive/custom/button";

import { AuthRequiredDialog } from "@/components/auth-required-dialog";
import { useAuth } from "@/hooks/use-auth";
import {
  useRestaurantBookmarkMutation,
  useRestaurantRemoveBookmarkMutation,
  useRestaurantResourceStateQuery,
} from "@/queries/resource-interactions";

interface RestaurantBookmarkButtonProps {
  resourceId: string;
  resourceType?: "product" | "listing";
}

function currentPath() {
  return `${window.location.pathname}${window.location.search}`;
}

export function RestaurantBookmarkButton({
  resourceId,
  resourceType = "product",
}: RestaurantBookmarkButtonProps) {
  const auth = useAuth();
  const target = { resourceId, resourceType };
  const state = useRestaurantResourceStateQuery({
    ...target,
    enabled: auth.authenticated,
  });
  const [bookmark, bookmarkState] = useRestaurantBookmarkMutation();
  const [removeBookmark, removeBookmarkState] =
    useRestaurantRemoveBookmarkMutation();
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [returnTo, setReturnTo] = useState("/");

  const ready =
    !auth.loading && (!auth.authenticated || state.isFetched || state.isError);
  const bookmarked = state.data?.saves.includes("bookmark") ?? false;
  const busy = bookmarkState.isLoading || removeBookmarkState.isLoading;

  async function toggleBookmark() {
    if (!auth.authenticated) {
      setReturnTo(currentPath());
      setAuthDialogOpen(true);
      return;
    }

    try {
      if (bookmarked) {
        await removeBookmark(target).unwrap();
      } else {
        await bookmark(target).unwrap();
      }
    } catch {
      // The shared caller renders the API error.
    }
  }

  return (
    <>
      {ready ? (
        <Button
          variant={bookmarked ? "default" : "outline"}
          disabled={busy}
          aria-pressed={bookmarked}
          onClick={() => void toggleBookmark()}
        >
          <Bookmark className="size-4" />
          {bookmarked ? "Saved" : "Save"}
        </Button>
      ) : null}

      <AuthRequiredDialog
        open={authDialogOpen}
        onOpenChange={setAuthDialogOpen}
        returnTo={returnTo}
      />
    </>
  );
}
