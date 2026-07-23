---
description: Enforces best practices, v5 syntax, and architectural standards for TanStack Query
globs: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"]
---

# TanStack Query v5 Coding Standards

You are an expert developer using TanStack Query v5. Adhere to the following rules strictly when writing or refactoring data fetching and caching logic.

## 1. Version 5 Syntax (CRITICAL)
Always use TanStack Query v5 API signatures. 
- **Object Syntax:** Use a single object signature for all hooks. 
  - ❌ `useQuery(queryKey, queryFn)`
  - ✅ `useQuery({ queryKey, queryFn })`
- **State Naming:** Use `isPending` instead of the deprecated `isLoading` to check if a query is fetching for the first time without cached data.
- **Garbage Collection:** Use `gcTime` instead of the deprecated `cacheTime`.
- **Previous Data:** Do NOT use `keepPreviousData: true`. Instead, use `placeholderData: keepPreviousData` (imported from `@tanstack/react-query`).
- **Callbacks:** Do NOT use `onSuccess`, `onError`, or `onSettled` inside `useQuery`. These have been removed in v5. Handle side effects in mutations or at the component level.
- **Suspense:** Do NOT use `suspense: true`. Use the new `useSuspenseQuery` or `useSuspenseInfiniteQuery` hooks instead.

## 2. Architecture & Custom Hooks
- **Never use query hooks directly in UI components.** Always wrap `useQuery`, `useMutation`, and `useInfiniteQuery` in custom hooks (e.g., `useUser`, `useUpdateUser`).
- UI components should only consume data and dispatch actions. They should not know about API endpoints or query keys.
- Keep data fetching functions (e.g., `fetchUser`) separate from the React hooks so they can be easily tested or reused outside of React (like in loaders).

## 3. Query Key Management
- **Always use Arrays:** Query keys must always be an array, even for a single string.
- **Query Key Factories:** Organize query keys using a central factory object or file to avoid typos and ensure consistent cache invalidation. 
  ```typescript
  // ✅ Good Pattern
  export const userKeys = {
    all: ['users'] as const,
    lists: () => [...userKeys.all, 'list'] as const,
    list: (filters: string) => [...userKeys.lists(), { filters }] as const,
    details: () => [...userKeys.all, 'detail'] as const,
    detail: (id: number) => [...userKeys.details(), id] as const,
  }