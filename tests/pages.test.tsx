// @vitest-environment jsdom
import { renderHook, waitFor, act, cleanup } from "@testing-library/react";
import { useState } from "react";
import { it, expect, vi, afterEach } from "vitest";
import { useScan } from "../src/pages";
afterEach(cleanup);
it.each(["active", "archived", "both"])(
  "continues sparse %s loads and stops on a new match",
  async (mode) => {
    const pages = [
      ["x"],
      ["x", "y"],
      ["x", "y", "A1"],
      ["x", "y", "A1", "z"],
      ["A1", "A2", "x", "y", "z"],
    ];
    const hook = renderHook(() => {
      const [index, next] = useState(0);
      const ids = pages[index];
      const scan = useScan(
        mode,
        ids,
        ids.filter((i) => i.startsWith("A")),
        {
          hasNextPage: index < 4,
          isFetchingNextPage: false,
          isFetchNextPageError: false,
          fetchNextPage: async () => next((n) => n + 1),
        },
        true,
      );
      return { index, scan };
    });
    await waitFor(() => expect(hook.result.current.index).toBe(2));
    act(() => hook.result.current.scan.more());
    await waitFor(() => expect(hook.result.current.index).toBe(4));
  },
);

it("stops a stalled page and permits one explicit retry", async () => {
  const fetchNextPage = vi.fn(async () => {});
  const hook = renderHook(() =>
    useScan(
      "work",
      ["a"],
      [],
      {
        hasNextPage: true,
        isFetchingNextPage: false,
        isFetchNextPageError: false,
        fetchNextPage,
      },
      true,
    ),
  );
  await waitFor(() => expect(hook.result.current.error).toBe(true));
  act(() => hook.result.current.retry());
  await waitFor(() => expect(fetchNextPage).toHaveBeenCalledTimes(2));
});
it("ignores a late failure after a scope switch", async () => {
  let reject;
  const old = vi.fn(() => new Promise((_, fail) => (reject = fail)));
  const hook = renderHook(
    (key) =>
      useScan(
        key,
        [],
        [],
        {
          hasNextPage: key === "A",
          isFetchingNextPage: false,
          isFetchNextPageError: false,
          fetchNextPage: old,
        },
        true,
      ),
    { initialProps: "A" },
  );
  hook.rerender("B");
  await act(async () => reject(Error("late")));
  expect(hook.result.current.error).toBe(false);
});
