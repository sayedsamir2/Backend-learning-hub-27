# Hands-on 2: TypeScript Generics and Utility Types

### 1. Type Narrowing

Continue with the `Student` interface and `createStudent` function from Hands-on 1:

1. Back to `createStudent` Update `id` parameter to accept number | string. Use typeof to convert it to a number when it is a string.
2. Use `typeof` to convert a string `id` to a number before returning the `Student`.
3. Call `createStudent` with a string ID and print the returned student using `console.log`.

### 2. Generics

1. Create a generic function named `getFirst`:
   - It receives an array of any type.
   - It returns the first element.
   - If the array is empty, it returns `undefined`.
   - Call the function with a sample array and print the returned value using `console.log`.

### 3. Practice Utility Types

Using the `Student` interface from Hands-on 1:

1. Create `NewStudent` using Utility Type to remove `id` from `Student`.
2. Create `StudentPreview` using Utility Type to keep only `id` and `name`.
3. Create `StudentUpdate` using Utility Type  so all `Student` properties become optional.
4. Create an object of each type, assign a valid value, and print it with `console.log`.
