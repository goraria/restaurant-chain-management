"use client"
import { createAccountQueryService } from "@/utils/account-query"


import { createMutation, defineMutation, defineQuery } from "@/utils/fetcher"

export interface RestaurantResourceTarget {
  resourceId: string
  resourceType: "product" | "listing"
}

export interface RestaurantResourceState {
  followed: { notificationLevel: string } | null
  subscribed: { notificationLevel: string } | null
  saves: Array<"bookmark" | "favorite">
  reaction: string | null
  rating: number | null
}

interface RestaurantResourceStateInput extends RestaurantResourceTarget {
  enabled: boolean
}

export const restaurantResourceQueryKey = ["restaurant-resource"] as const

function resourcePath(action: string, resourceType: string) {
  return `/external/resource/${action}/${encodeURIComponent(resourceType)}`
}

const resourceStateService = defineQuery<
  RestaurantResourceState,
  RestaurantResourceStateInput
>({
  queryKey: ({ resourceId, resourceType }) =>
    [
      ...restaurantResourceQueryKey,
      "state",
      resourceType,
      resourceId,
    ] as const,
  query: ({ resourceId, resourceType }) => ({
    url: resourcePath("state", resourceType),
    method: "GET",
    query: { id: resourceId },
  }),
  queryOptions: ({ resourceId, enabled }) => ({
    enabled: enabled && Boolean(resourceId),
    retry: false,
    staleTime: 15_000,
  }),
})

const bookmarkMutationService = defineMutation<unknown, RestaurantResourceTarget>(
  {
    query: ({ resourceId, resourceType }) => ({
      url: resourcePath("bookmark", resourceType),
      method: "PUT",
      body: {},
      query: { id: resourceId, list: "bookmark" },
      toast: { error: (error) => error.message },
    }),
    invalidates: (_data, { resourceId, resourceType }) => [
      [...restaurantResourceQueryKey, "state", resourceType, resourceId],
    ],
  }
)

const removeBookmarkMutationService = defineMutation<
  unknown,
  RestaurantResourceTarget
>({
  query: ({ resourceId, resourceType }) => ({
    url: resourcePath("bookmark", resourceType),
    method: "DELETE",
    query: { id: resourceId, list: "bookmark" },
    toast: { error: (error) => error.message },
  }),
  invalidates: (_data, { resourceId, resourceType }) => [
    [...restaurantResourceQueryKey, "state", resourceType, resourceId],
  ],
})

export const useRestaurantResourceStateQuery =
  createAccountQueryService(resourceStateService)
export const useRestaurantBookmarkMutation = createMutation(
  bookmarkMutationService
)
export const useRestaurantRemoveBookmarkMutation = createMutation(
  removeBookmarkMutationService
)

