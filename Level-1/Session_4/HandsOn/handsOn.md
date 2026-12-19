# Hands-On: First Server with Node.js (`http`)

Build a TypeScript server using Node's built-in `http` module that responds on `GET /test` with `"First route is live!"`.

## Setup

1. Create a folder named `first-http-server` and open a terminal inside it.
2. Run:
   ```
   npm init -y
   npm install -D typescript tsx @types/node
   npx tsc --init
   ```
3. In `package.json`, change `"type": "commonjs" to "type": "module"`.
4. Replace the contents of `tsconfig.json` with:

   ```json
   {
     "compilerOptions": {
       "target": "ES2020",
       "module": "NodeNext",
       "moduleResolution": "NodeNext",
       "strict": true,
       "esModuleInterop": true,
       "skipLibCheck": true,
       "types": ["node"]
     }
   }
   ```
5. Create `server.ts` and add:
   ```ts
   import http from "http"
   ```

## Task

1. Create a server with `http.createServer()` and type the callback parameters with `req ` and `res` .
2. On **`GET /test`**, send status `200` with message`"First route is live!"`.
3. On any other route or method, send status `404` with message `"Not Found"`.
4. Listen on port **`3000`** and log a startup message in the terminal (not the route message).

## Test

Run the server and test it in your browser or Postman:

```
npx tsx server.ts
```

- `GET http://localhost:3000/test` -> `200` -> `First route is live!`
- `GET http://localhost:3000/other` -> `404` -> `Not Found`
