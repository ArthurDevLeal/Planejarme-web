import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const nativeRequire = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Executa os módulos reais, isolando somente fetch, cookies e configuração.
export function setup(fetch, mocks = {}) {
  const cache = new Map();
  const tokens = { removed: 0 };
  function load(name) {
    if (Object.hasOwn(mocks, name)) return mocks[name];
    if (name === "valibot") return nativeRequire(name);
    if (name === "@/lib/auth/token") {
      return {
        getToken: () => "test-token",
        removeToken: () => tokens.removed++,
        setToken: (value) => (tokens.value = value),
      };
    }
    if (cache.has(name)) return cache.get(name);
    const file = path.join(
      __dirname,
      "../..",
      name.replace(/^@\//, "") + ".ts",
    );
    const source = ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText;
    const testModule = { exports: {} };
    vm.runInNewContext(
      source,
      {
        module: testModule,
        exports: testModule.exports,
        require: (dependency) =>
          load(
            dependency.startsWith(".")
              ? path.posix.join(path.posix.dirname(name), dependency)
              : dependency,
          ),
        fetch,
        URL,
        Headers,
        Error,
        process: { env: { NEXT_PUBLIC_API_URL: "http://api.example.test" } },
      },
      { filename: file },
    );
    cache.set(name, testModule.exports);
    return testModule.exports;
  }
  return {
    load,
    ...load("@/api/client"),
    ...load("@/lib/api-errors"),
    ...load("@/types/api"),
    tokens,
  };
}
