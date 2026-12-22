import { api } from "./api";

const list = async (path) => (await api("/api/" + path)).json();
const post = (path, data) =>
  api("/api/" + path, { method: "POST", body: JSON.stringify(data) });
const expense = {
  date: "2024-05-03",
  category: "Shopping",
  amount: "12.75",
  description: "Sample book",
};

beforeEach(() => {
  process.env.REACT_APP_STORAGE_MODE = "local";
  localStorage.clear();
});
afterEach(() => jest.restoreAllMocks());

test("Pages mode saves, calculates, updates and deletes without a server", async () => {
  const row = await (await post("expenses", expense)).json();
  expect((await list("expenses")).find((x) => x.id === row.id).amount).toBe(
    12.75,
  );
  await post("budgets", { category: "Shopping", amount: 30 });
  await post("budgets", { category: "Shopping", amount: 25 });
  expect(
    (await list("budgets")).filter((b) => b.category === "Shopping"),
  ).toEqual([expect.objectContaining({ amount: 25, spent: 12.75 })]);
  expect(await list("analytics/categories")).toContainEqual({
    category: "Shopping",
    total: 12.75,
  });
  expect(await list("analytics/monthly")).toContainEqual({
    month: "2024-05",
    total: 12.75,
  });
  const remove = () => api("/api/expenses/" + row.id, { method: "DELETE" });
  expect((await remove()).ok).toBe(true);
  expect((await remove()).ok).toBe(false);
  expect(
    (await list("budgets")).find((b) => b.category === "Shopping").spent,
  ).toBe(0);
});

test("invalid amounts and failed storage writes never appear in totals", async () => {
  const before = await list("expenses");
  expect((await post("expenses", { ...expense, amount: -3 })).ok).toBe(false);
  expect((await post("budgets", { category: "Food", amount: 0 })).ok).toBe(
    false,
  );
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw Error("quota");
  });
  await expect(post("expenses", expense)).rejects.toThrow("not saved");
  expect(await list("expenses")).toEqual(before);
});

test("preserves unreadable records and reports the problem", async () => {
  localStorage.setItem("budgetbuddy-demo-v1", "broken data");
  await expect(post("expenses", expense)).rejects.toThrow("left intact");
  expect(localStorage.getItem("budgetbuddy-demo-v1")).toBe("broken data");
});
