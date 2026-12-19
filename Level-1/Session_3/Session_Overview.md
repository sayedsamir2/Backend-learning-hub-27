# Session 3: Asynchronous JavaScript & Node.js Runtime

## Agenda

1. Why Asynchronous Programming?
2. Timers
3. Callbacks
4. Promises
5. Async/Await
6. Node.js Runtime (Event Loop)

## By the end of this session you will be able to

- Explain the difference between synchronous and asynchronous code
- Use `setTimeout` and `setInterval` (and clear them)
- Write callbacks and recognize callback hell
- Create and consume Promises with `.then()` / `.catch()`
- Write clean async code with `async` / `await`
- Explain, in simple words, how the Node.js Event Loop works

---

# 1. Why Asynchronous Programming?

## The travel-prep analogy

You're getting ready for a trip. You have 3 tasks:

| Task | Time |
|------|------|
| Boil water | 10 min |
| Cook food | 20 min |
| Pack journey bag | 10 min |

**Synchronous (blocking)**: one by one, each waits for the previous.
`Boil → Cook → Pack` = **40 minutes**

**Asynchronous (non-blocking)**: start the slow stuff, and do other things while it works in the background.
Boil water → *while it boils* cook → *while it cooks* pack = **20 minutes**

### But can we ALWAYS do everything in parallel?

Add a 4th task: **Eat (5 min)**. If everything starts at the same time, *Eat* starts before the food is cooked. That makes no sense!

> **The problem:** we want things to run in parallel, but some tasks **depend** on the result of others.
> Async code needs a way to say *"run this only after that is done."* The rest of this session is about the tools for that.

## In code

**Synchronous**: everything waits.

```javascript
function getUser() {
  console.log("Fetching user...");

  // Simulate heavy work
  let result = 0;
  for (let i = 0; i < 1000000000; i++) {
    result += i;
  }

  console.log("User fetched!");
  return result;
}

console.log("Before");
const user = getUser(); // blocks everything here
console.log("After");

// Before
// Fetching user...
// [waiting for loop...]
// User fetched!
// After
```

**Asynchronous**: the program keeps going while we wait.

```javascript
const fs = require("fs/promises");

async function getUser() {
  console.log("Fetching user...");
  const data = await fs.readFile("users.json", "utf8"); // waits, but doesn't block the app
  console.log("User fetched!");
  return JSON.parse(data);
}

console.log("Before");
getUser();
console.log("After");

// Before
// Fetching user...
// After
// User fetched!
```

## So, why async?

**You need async when you…**
- call APIs
- read/write files
- query databases
- ⏰ use timers and delays

**Why backend needs it:** a server handles hundreds or thousands of requests at the same time. If it froze while waiting for one database query, every other user would be stuck too.

### Key terms

| Term | Meaning |
|------|---------|
| **Synchronous / Blocking** | Runs line by line and waits for each operation to finish |
| **Asynchronous / Non-blocking** | Starts an operation and moves on; handles the result when it's ready |

---

# 2. Timers

Timers schedule code to run **later** (once) or **repeatedly**. They are the simplest async tool in JavaScript.

## `setTimeout()`: run once after a delay

```javascript
setTimeout(() => {
  console.log("Runs after 2 seconds");
}, 2000);

// With arguments
function greet(name, age) {
  console.log(`Hello ${name}, you are ${age}`);
}
setTimeout(greet, 3000, "Mohsen", 28);
```

```javascript
setTimeout(callback, delayInMs, arg1, arg2, ...);
```

## `clearTimeout()`: cancel it before it runs

```javascript
const id = setTimeout(() => console.log("Never runs"), 5000);
clearTimeout(id);
```

**Use case:** cancel an operation when the user navigates away or conditions change.

## `setInterval()`: run repeatedly

```javascript
let count = 0;
const id = setInterval(() => {
  count++;
  console.log(`Count: ${count}`);

  if (count === 5) {
    clearInterval(id); // stop it
    console.log("Stopped!");
  }
}, 1000);
```

## `clearInterval()`: stop a repeating timer

 **Common pitfall:** forgetting to clear an interval → it runs forever → **memory leak**.

```javascript
// Never stops
setInterval(() => console.log("Polling..."), 1000);

// Keep the ID so you can stop it
const id = setInterval(() => console.log("Polling..."), 1000);
setTimeout(() => clearInterval(id), 5000); // stop after 5 seconds
```

## Zero delay ≠ immediate

```javascript
console.log("1");
setTimeout(() => console.log("2"), 0);
console.log("3");

// Output: 1, 3, 2
```

Even with `0`, the callback waits until the current code finishes. (We'll see why in the Event Loop section.)

## Real uses of timers

| Use | Example |
|-----|---------|
| **Rate limiting** | Allow an API call only once per second |
| **Polling** | Check for updates every 5 seconds |
| **Countdown** | Count down from 5 → "Time's up!" |

---

# 3. Callbacks

## The problem

Async functions **return immediately**, not with the result:

```javascript
let data = getUser();             // no result yet!
let posts = getPosts(data.id);    // data isn't ready
```

So we must tell the async function:

> **"When you're done, call this function."**

That function is a **callback**.

## What is a callback?

A **function passed as an argument to another function, to be executed later.**

*Analogy:* ordering delivery and leaving your phone number. You go on with your day, and they call you when the food arrives.

```javascript
function greet(name, callback) {
  console.log(`Hello ${name}!`);
  callback();
}

greet("Mohsen", () => console.log("Callback executed!"));
// Hello Mohsen!
// Callback executed!
```

## Async callback example

```javascript
function fetchUserData(userId, callback) {
  console.log(`Fetching user ${userId}...`);

  setTimeout(() => {                       // simulate network delay
    callback({ id: userId, name: "Mohsen" });
  }, 1000);
}

fetchUserData(123, (user) => {
  console.log("User data received:", user);
});

console.log("This runs immediately!");

// Fetching user 123...
// This runs immediately!
// [1 second later...]
// User data received: { id: 123, name: 'Mohsen' }
```

## Error-first convention (Node.js standard)

- **1st parameter:** the error (`null` if no error)
- **2nd parameter:** the result

```javascript
function fetchData(callback) {
  setTimeout(() => {
    const success = Math.random() > 0.3;

    if (success) {
      callback(null, "Data fetched successfully!");
    } else {
      callback(new Error("Failed to fetch data"));
    }
  }, 1000);
}

fetchData((err, data) => {
  if (err) {
    console.error("Error:", err.message);
    return;
  }
  console.log("Success:", data);
});
```

## Callback Hell

When async operations **depend on each other**, callbacks nest deeper and deeper:

```javascript
getUser(1, (err, user) => {
  getPosts(user.id, (err, posts) => {
    getComments(posts[0].id, (err, comments) => {
      getLikes(comments[0].id, (err, likes) => {
        console.log("Finally got everything!");
      });
    });
  });
});
```

Problems:
- Hard to read (pyramid shape)
- Hard to maintain
- Error handling is repeated at every level
- Hard to debug

> Looks "not that hard" with 4 levels, but imagine 10, with real error handling in each. We need something better → **Promises**.

---

# Challenge: The King of Async Code

Pen and paper. **What is the output?**

**Q1**
```javascript
console.log("A");

setTimeout(() => {
  console.log("B");
}, 0);

console.log("C");
```

**Q2**
```javascript
let count = 0;

const timer = setInterval(() => {
  count++;
  console.log(count);

  if (count === 3) {
    clearInterval(timer);
    console.log("Stopped!");
  }
}, 1000);
```

**Q3**
```javascript
function getUser(callback) {
  console.log("Fetching user...");

  setTimeout(() => {
    callback("Ahmed");
  }, 1000);
}

console.log("Start");

getUser((name) => {
  console.log("Hello " + name);
});

console.log("End");
```

<details>
<summary>Answers (instructor)</summary>

- **Q1:** `A`, `C`, `B`. Timer callbacks wait until the current code finishes.
- **Q2:** `1`, `2`, `3`, `Stopped!`, one line per second.
- **Q3:** `Start`, `Fetching user...`, `End`, then after 1s: `Hello Ahmed`.

</details>

# 4. Promises

> The solution to callback hell!

## What is a Promise?

An object that represents **the result of an async operation**: a **placeholder for a value you'll receive in the future.**

*Analogy:* ordering at a restaurant. The food isn't ready now, but the restaurant promises that later it will either **deliver your food ** or **tell you something went wrong **.

## Promise states

```
          ┌─→ FULFILLED  (success, has a value)
PENDING ──┤
          └─→ REJECTED   (failure, has an error)
```

Once fulfilled or rejected, a Promise's state **can never change**.

## Creating a Promise

```javascript
const promise = new Promise((resolve, reject) => {
  // async work goes here
});
```

JavaScript hands you two functions: `resolve` and `reject`.
- They're just parameter names (you could call them `success` / `failure`), but everyone uses these.
- **You** are the one who calls them, when your work finishes or fails.

| Call | Meaning | Promise becomes |
|------|---------|-----------------|
| `resolve(value)` | "It worked" | **Fulfilled**, stores `value` |
| `reject(error)` | "It failed" | **Rejected**, stores `error` |

### Example: login

```javascript
const login = new Promise((resolve, reject) => {
  const passwordCorrect = false;

  if (passwordCorrect) resolve("Welcome!");
  else reject("Wrong password");
});
// passwordCorrect = false  →  Pending → Rejected → "Wrong password"
```

### Example: download with delay

```javascript
const download = new Promise((resolve) => {
  setTimeout(() => resolve("File downloaded!"), 2000);
});
// Right away: Pending.  After 2 seconds: Fulfilled → "File downloaded!"
```

## Getting the result

 The Promise **isn't the data**. It's the object tracking the operation. To get the result:

- **`.then(value => …)`** runs on success
- **`.catch(error => …)`** runs on failure

```javascript
const promise = new Promise((resolve, reject) => {
  const success = true;

  if (success) resolve("Everything worked!");
  else reject("Something failed.");
});

promise
  .then((value) => console.log(value))   // "Everything worked!"
  .catch((error) => console.log(error)); // runs only if rejected
```

## Chaining: goodbye pyramid

Each `.then()` returns a new Promise, so steps line up top-to-bottom, with **one** `.catch()` for all of them:

```javascript
getUser(1)
  .then((user) => getPosts(user.id))
  .then((posts) => getComments(posts[0].id))
  .then((comments) => getLikes(comments[0].id))
  .then((likes) => console.log("Finally got everything!", likes))
  .catch((error) => console.log(error));
```

## Key takeaways

- A Promise = a placeholder for a future value
- Starts **Pending** → ends **Fulfilled** (`resolve`) or **Rejected** (`reject`)
- `.then()` handles success, `.catch()` handles failure

> **Promise = "I'm working on it. I'll either give you the result later or tell you why I couldn't."**

---

# 5. Async/Await

## What is it?

**Syntactic sugar over Promises** that makes async code look and behave like synchronous code, so it's easier to read.

- `async`: declares an async function (it **always returns a Promise**)
- `await`: pauses *that function* until the Promise settles, without blocking the rest of the program

**Rules:**
1. `await` only works inside an `async` function
2. An `async` function always returns a Promise
3. `await` waits for the Promise to resolve and gives you its value

```javascript
function fetchData() {
  return new Promise((resolve) => {
    setTimeout(() => resolve("Data fetched!"), 1000);
  });
}

async function process() {
  const data = await fetchData(); // waits 1s, then continues
  console.log(data);              // "Data fetched!"
}
```

## Error handling: `try / catch`

```javascript
async function getUser(id) {
  try {
    const user = await fetchUser(id);
    console.log("User:", user);
    return user;
  } catch (error) {
    console.error("Error:", error);
    throw error; // re-throw or handle
  }
}
```

## The same task, three ways

**Task:** get a user → their posts → the comments.

**1. Callback hell**
```javascript
getUser(123, (err, user) => {
  if (err) throw err;
  getPosts(user.id, (err, posts) => {
    if (err) throw err;
    getComments(posts[0].id, (err, comments) => {
      if (err) throw err;
      console.log(comments);
    });
  });
});
```

**2. Promise chain**
```javascript
fetchUser(123)
  .then(user => fetchUserPosts(user.id))
  .then(posts => fetchPostComments(posts[0].id))
  .then(comments => console.log(comments))
  .catch(error => console.error(error));
```

**3. Async/await**
```javascript
async function getUserComments() {
  try {
    const user = await fetchUser(123);
    const posts = await fetchUserPosts(user.id);
    const comments = await fetchPostComments(posts[0].id);
    console.log(comments);
  } catch (error) {
    console.error(error);
  }
}
```

**Which to use?**
- **async/await:** sequential logic, complex flows, clean `try/catch` (preferred in modern code)
- **`.then()`:** simple chains or when you like a functional style
- Know both. You'll meet both in real projects.

## Run independent tasks in parallel

```javascript
// Sequential: 3 seconds (each waits for the previous one)
const users = await fetchUsers();
const posts = await fetchPosts();
const likes = await fetchLikes();

// Parallel: ~1 second (all start together)
const [users, posts, likes] = await Promise.all([
  fetchUsers(),
  fetchPosts(),
  fetchLikes(),
]);
```

Use `await` one after another **only when a task needs the previous result**, like the Eat-after-Cook problem from the start of the session.

## Common mistakes

| Mistake | Fix |
|---------|-----|
| Forgetting `await` → you get `Promise { <pending> }` instead of the data | `const data = await fetchData();` |
| Awaiting independent tasks one by one (slow) | `Promise.all([...])` |
| No error handling → unhandled rejection can crash the app | Wrap in `try/catch` |

---

# 6. Node.js Runtime & the Event Loop

## What is Node.js?

A JavaScript **runtime** that lets you run JS **outside the browser**.

```
Node.js = V8 engine + libuv + Node APIs
```

- **V8**: Google's engine that runs JavaScript
- **libuv**: C library that handles async I/O, the event loop and a thread pool
- **Node APIs**: built-in modules (`fs`, `http`, `path`, …)

## Why it handles so many requests

Node is **single-threaded, non-blocking and event-driven**. Instead of one thread per request (expensive), one thread handles all requests and never sits waiting. Slow work (files, network, DB) is handed off, and the callback runs when it's done.

> "Single-threaded" means *your JS code* runs on one thread. The slow I/O work happens in the background (OS / libuv thread pool).

## The Event Loop

The Event Loop isn't an API or a language feature. It's the process that keeps running whenever you have async code, picking finished callbacks and running them **when the call stack is empty**.

```
┌──────────────┐
│  Call Stack  │  ← your code runs here
└──────┬───────┘
       │ setTimeout, fetch, fs...
┌──────▼───────┐
│  Node APIs   │  ← the waiting happens here, in the background
└──────┬───────┘
       │ when done
┌──────▼───────┐
│    Queue     │  ← finished callbacks wait their turn
└──────┬───────┘
       │
┌──────▼───────┐
│  Event Loop  │  ← stack empty? move the next callback onto it
└──────────────┘
```

**Walk-through:**

```javascript
console.log("1");
setTimeout(() => console.log("2"), 0);
console.log("3");
// Output: 1, 3, 2
```

1. `log("1")` runs
2. `setTimeout` is handed to Node APIs → its callback is queued when ready
3. `log("3")` runs
4. Stack is empty → Event Loop moves the callback onto the stack
5. `log("2")` runs

## Two queues: microtasks beat macrotasks

| Microtasks (higher priority) | Macrotasks (lower priority) |
|------------------------------|-----------------------------|
| Promise `.then / .catch / .finally` | `setTimeout`, `setInterval` |
| `await` continuations | `setImmediate` |
| `process.nextTick`, `queueMicrotask` | I/O callbacks |

**Order:** run current code → run **all** microtasks → run **one** macrotask → run all microtasks again → repeat.

```javascript
console.log("1: Start");

setTimeout(() => console.log("2: setTimeout"), 0);

Promise.resolve().then(() => console.log("3: Promise"));

console.log("4: End");

// 1: Start
// 4: End
// 3: Promise      ← microtask runs first
// 2: setTimeout   ← macrotask runs after
```

### Try it: a trickier one

```javascript
console.log("1");

setTimeout(() => {
  console.log("2");
  Promise.resolve().then(() => console.log("3"));
}, 0);

Promise.resolve().then(() => {
  console.log("4");
  setTimeout(() => console.log("5"), 0);
});

console.log("6");

// Output: 1, 6, 4, 2, 3, 5
```

Why? Sync code first (`1`, `6`) → microtask (`4`, which schedules a timer) → first timer (`2`, which schedules a microtask) → that microtask (`3`) → second timer (`5`).

## Event Loop phases (just the idea)

Each cycle the loop goes through phases: **timers** (`setTimeout/Interval`) → **poll** (I/O events) → **check** (`setImmediate`) → **close callbacks**. Microtasks run between every step.

## The `process` object

Info about, and control over, the running Node process.

```javascript
process.version;       // Node version
process.platform;      // 'linux', 'darwin', 'win32'
process.cwd();         // current working directory
process.env.PORT;      // environment variables
process.argv;          // command-line arguments: [nodePath, scriptPath, ...args]

process.on("exit", (code) => console.log(`Exiting with code ${code}`));
process.on("SIGINT", () => { // Ctrl+C
  console.log("Shutting down gracefully...");
  process.exit(0);           // 0 = success, 1 = error
});
```

---

## Resources

- [MDN: Asynchronous JavaScript](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous)
- [Node.js Event Loop Guide](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/)
- [JavaScript.info: Promises](https://javascript.info/promise-basics)
- Visualizers: [Loupe](http://latentflip.com/loupe/) · [JS Visualizer 9000](https://www.jsv9000.app/)
