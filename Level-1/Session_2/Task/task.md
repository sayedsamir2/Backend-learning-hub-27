# 🕵️ The CodeMart Incident

**The story:** You're a junior backend dev at **CodeMart**, a small online warehouse. Their plain-JS inventory and order system keeps losing money: wrong totals, impossible order states, 3 AM crashes. Your manager wants **proof** that TypeScript would have stopped these bugs. Your mission is to move CodeMart's code to TypeScript, one step at a time, and watch the compiler catch the bugs before customers do!

**Notes:**

- Part 0 is a plain JS file: `codemart.js`, run with `node codemart.js`.
- Everything after that goes in **one file**: `codemart.ts`.
- `tsx` does **not** type-check (remember the `tsc` vs `tsx` slide). To see type errors, use the **red squiggles in your editor** or run `npx tsc --noEmit codemart.ts`.
- To run the code, use `npx tsx codemart.ts`.
- When a step says "it must fail", read the error message, then **comment out** that line so the file runs again.

---

### Part 0️⃣ — The Buggy JS

Create `codemart.js`:

- Write `calculateOrderTotal(items, discount)`. Start `total` at `0`, loop over `items`, add `item.price * item.quantity` for each item, then return `total - discount`.
- Create an `order` object with `customer: "Layla"` and an `items` array containing `{ price: "250 EGP", quantity: 2 }` and `{ price: 100, quantity: 1 }`.
- Log `calculateOrderTotal(order.items, "50")`.
- Log `order.shippingAddress.city`.

Run `node codemart.js`.

**Think about it:** the total is `NaN` and reading `city` crashes. Why didn't JavaScript warn you before running?

---

### Part 1️⃣ — Add Types to the Function

Rename `codemart.js` to `codemart.ts` and keep going in the same file.

- Add types to `calculateOrderTotal`:
  - `items`: an array of objects with `price: number` and `quantity: number`
  - `discount`: `number`
  - return type: `number`
- Keep the buggy `order` and both `console.log` lines. Check your editor: you should see **red squiggles** on the string price, the string discount, and `shippingAddress`.
- Now comment out the `order` object and both `console.log` lines. Keep the typed function.

---

### Part 2️⃣ — Only Known Statuses

- Create a **literal union** type `OrderStatus` with exactly `"pending"`, `"shipped"`, `"delivered"`, and `"cancelled"`.
- Write `canCancelOrder(status: OrderStatus): boolean`. It returns `true` for `"pending"` and `"shipped"`, and `false` otherwise.
- Call it with `"pending"` and `"delivered"` and log both results.
- Try calling it with `"refunded"`. It must fail. Read the error, then comment it out.

---

### Part 3️⃣ — Warehouse Bins

- Create a **tuple** type `WarehouseBin` with two numbers: `[aisle, shelf]`.
- Create a variable of that type with the value `[4, 12]` and log it.
- Try assigning `[12, "A"]` to another `WarehouseBin` variable. It must fail. Read the error, then comment it out.

---

### Part 4️⃣ — Products & Orders

**a) Interfaces**

- `Product`: `id: string`, `name: string`, `price: number`, `costPrice: number`
- `OrderItem`: `product: Product`, `quantity: number`
- `Order`: `id: string`, `customer: string`, `items: OrderItem[]`, `status: OrderStatus`, optional `shippedAt: string`, and `readonly createdAt: string`

**b) Create some data**

- Create a `product` of type `Product` (fill in all four properties and use a
  numeric-string ID such as `"101"`).
- Create a `pendingOrder` of type `Order` with customer `"Layla"`, status `"pending"`, `createdAt: new Date().toISOString()`, and an `items` array holding one `OrderItem` that uses your `product`. Leave out `shippedAt`.

**c) Ship it**

- Change `pendingOrder.status` to `"shipped"` and set `pendingOrder.shippedAt` to `new Date().toISOString()`.
- Log `pendingOrder`.
- Try setting `pendingOrder.status = "refunded"`. It must fail. Comment it out.

**d) Test `readonly`**

- Try `pendingOrder.createdAt = "2020-01-01"`. It must fail because it's `readonly`. Read the error, then comment it out.

**e) Update the total function**

The price now lives inside `item.product`.

- Comment out the old `calculateOrderTotal`.
- Write the new one: `calculateOrderTotal(items: OrderItem[], discount: number = 0): number`. Add `item.product.price * item.quantity` for each item, then subtract the discount.
- Call it with `pendingOrder.items` (no discount) and log the result.

---

### Part 5️⃣ — Type Narrowing

Continue with the `Product` interface and product from Part 4:

1. Update `findProductById` so its `id` parameter accepts `string | number`.
   Use `typeof` to convert a numeric ID to a string before searching.
2. Call it with `"101"` and `101`, then print both results with
   `console.log`.
3. Use an `if` check to handle the case where the product is not found.

---

### Part 6️⃣ — Generics

1. Create a generic function named `getFirst`:
   - It receives an array of any type.
   - It returns the first element, or `undefined` if the array is empty.
   - Call it with `pendingOrder.items`, an array of strings, and an empty
     array. Print the results with `console.log`.
2. Create a generic interface:

```ts
interface ApiResponse<T> {
  data: T;
  message: string;
}
```

3. Create and log an `ApiResponse<Order>` and an `ApiResponse<Product>`.
4. Try assigning a string to `data` in an `ApiResponse<Order>`. It must fail;
   read the error, then comment out the invalid example.

---

### Part 7️⃣ — Practice Utility Types

Using `Product` from Part 4:

1. Create `NewProduct` with a utility type that removes `id` from `Product`.
2. Create `ProductPreview` with a utility type that keeps only `id` and
   `name`.
3. Create `ProductUpdate` with a utility type that makes the editable
   properties optional without allowing the ID to change.
4. Create `PublicProduct` with a utility type that excludes `costPrice`.
5. Create a valid value of each type and print it with `console.log`.
6. Write `createProduct(input: NewProduct): Product`, generate an ID, and
   return the complete product.
7. Write `updateProduct(product: Product, changes: ProductUpdate): Product`
   using the spread operator. Update the product's price and log both the
   original and updated products.
8. Write `toPublicProduct(product: Product): PublicProduct`, then print its
   result. Try accessing its `costPrice`; it must fail. Read the error, then
   comment out the invalid access.

---

## 🔎 Hints

| Problem                              | Hint                                                   |
| ------------------------------------ | ------------------------------------------------------ |
| Not sure how to type `items`         | `{ price: number; quantity: number }[]`                |
| No errors showing when I run it      | `tsx` skips type checks. Use the editor or `tsc --noEmit` |
| Union with 4 values                  | `type X = "a" \| "b" \| "c"`                           |
| Tuple type                           | `[number, number]`                                     |
| Optional property                    | Add `?` after the name                                 |
| Convert a numeric ID to a string     | `String(id)`                                           |
| Copy an object and change a property | `{ ...obj, property: newValue }`                       |

## ⚠️ Common Pitfalls

| Pitfall                                          | Fix                                                  |
| ------------------------------------------------ | ---------------------------------------------------- |
| Using `String` / `Number` instead of lowercase   | Always use `string`, `number`, `boolean`             |
| Forgetting to comment out the invalid line       | The file won't run cleanly until you do              |
| Using `any` to silence an error                  | That defeats the point. Fix the type instead         |
| Giving `pendingOrder` a `shippedAt` at the start | It's optional: leave it out until the order ships    |

---

## ✅ Expected Result

| Part  | What you should see                                                                           |
| ----- | --------------------------------------------------------------------------------------------- |
| 0     | Prints `NaN`, then a `TypeError` about reading `city` of `undefined`                          |
| 1     | Errors for the string price, the string discount, and the missing `shippingAddress`          |
| 2     | `"refunded"` is not assignable to `OrderStatus`                                               |
| 3     | `[12, "A"]` is not assignable to `WarehouseBin`                                               |
| 4     | Order shows `"shipped"` with `shippedAt`; `createdAt` and `"refunded"` are rejected; total logged |
| 5     | String and numeric IDs find the same product                                                   |
| 6     | `getFirst` works with multiple types; both `ApiResponse` objects log correctly                |
| 7     | The original product is unchanged after updating; `PublicProduct` has no `costPrice`          |

## ☑️ Acceptance Checklist

- [ ] Part 0 runs with `node` and shows the `NaN` and the `TypeError`
- [ ] Every "must fail" line was seen failing, then commented out
- [ ] `codemart.ts` runs cleanly with `npx tsx codemart.ts`
- [ ] `npx tsc --noEmit codemart.ts` reports no errors
- [ ] Only the new `calculateOrderTotal` is active
- [ ] Type narrowing, a generic function, a generic interface, and utility
      types are demonstrated

_Welcome to the team._ 🕵️