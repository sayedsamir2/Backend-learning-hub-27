# TypeScript Session -- Setup Instructions

Before attending the session, kindly follow these steps to prepare your environment and make sure you can run TypeScript code.

## 1. Prerequisites

Make sure you have installed:

- **Node.js**
- **Visual Studio Code**

## 2. Create Your Project

1. Create a new folder named `typescript-session`.
2. Open the folder in VS Code.
3. Open the integrated terminal.


To verify that Node.js and npm are installed, open the terminal and run:

```bash
node -v
npm -v
```

Initialize a new Node.js project:

```bash
npm init -y
```

**What does this command do?**

- `npm init` initializes a new Node.js project.
- `-y` automatically accepts the default settings.
- It creates a `package.json` file to store project information and dependencies.

## 3. Install TypeScript and tsx

Install both packages as development dependencies:

```bash
npm install -D typescript tsx
```

**What does this command do?**

- `npm install` installs packages.
- `-D` means `--save-dev`, which saves the packages as development dependencies.
- `typescript` provides the TypeScript compiler (`tsc`), which compiles TypeScript into JavaScript and checks types.
- `tsx` allows you to execute TypeScript files directly without manually compiling them first.

**What is tsx?**

`tsx` is a tool that lets you run `.ts` files directly using Node.js.

Instead of compiling a TypeScript file into JavaScript first, `tsx` handles the transformation needed to execute it.

## 4. Create TypeScript Configuration

Run:

```bash
npx tsc --init
```

This command creates a `tsconfig.json` file.

**What is `tsconfig.json`?**

It contains the configuration settings for the TypeScript compiler, such as:

- The JavaScript version to generate.
- The module system.
- The source and output directories.
- Type-checking options.

## 5. Create Your First TypeScript File
1. Create a new file inside your folder.
2. Name it => app.ts.
3. Write the following code:

```ts
console.log("Hello World!");
```

- .ts is the file extension used for TypeScript files.
- console.log() prints a message to the terminal.



## 6. Run Your TypeScript Code

In the VS Code terminal, run:

```bash
npx tsx app.ts
```

- `npx`: Runs a package command without requiring a global installation.
- `tsx`: Executes TypeScript files directly without manually compiling them into JavaScript first.
- `app.ts`: The TypeScript file you want to run.

You should see output similar to:

```text
Hello World!
```

If you see the output, you're ready for the session!