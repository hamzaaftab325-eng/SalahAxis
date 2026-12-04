import { readdirSync, readFileSync, statSync } from "node:fs";
import { relative, resolve } from "node:path";
import postcss from "postcss";
import ts from "typescript";
import { expect, test } from "vitest";

const root = process.cwd();
const source = resolve(root, "src");

function filesIn(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

const files = filesIn(source).sort();
const modules = files.filter((path) => /\.tsx?$/.test(path));
const options: ts.CompilerOptions = {
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  module: ts.ModuleKind.ESNext,
  paths: { "@/*": ["./src/*"] },
  baseUrl: root,
};

function runtimeImports(path: string) {
  const tree = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const imports = new Set<string>();
  function visit(node: ts.Node) {
    if (
      ts.isImportDeclaration(node) &&
      !node.importClause?.isTypeOnly &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const bindings = node.importClause?.namedBindings;
      if (
        !bindings ||
        !ts.isNamedImports(bindings) ||
        node.importClause?.name ||
        bindings.elements.some((item) => !item.isTypeOnly)
      )
        imports.add(node.moduleSpecifier.text);
    }
    if (
      ts.isExportDeclaration(node) &&
      !node.isTypeOnly &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    )
      imports.add(node.moduleSpecifier.text);
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    )
      imports.add(node.arguments[0].text);
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return [...imports];
}

const graph = new Map<string, string[]>();
const packages = new Set<string>();
for (const path of modules) {
  const edges: string[] = [];
  for (const specifier of runtimeImports(path)) {
    if (!specifier.startsWith(".") && !specifier.startsWith("@/")) {
      packages.add(specifier);
      continue;
    }
    const resolved = ts.resolveModuleName(specifier, path, options, ts.sys)
      .resolvedModule?.resolvedFileName;
    if (resolved && modules.includes(resolved)) edges.push(resolved);
  }
  graph.set(path, edges);
}

const display = (path: string) => relative(root, path);

test("frontend features use shared product logic without cross-page coupling", () => {
  const violations: string[] = [];
  for (const [path, edges] of graph) {
    const owner = display(path);
    for (const edge of edges) {
      const target = display(edge);
      if (
        (owner.startsWith("src/prayer-times/") &&
          target.startsWith("src/landing/")) ||
        (owner.startsWith("src/landing/") &&
          target.startsWith("src/prayer-times/")) ||
        (owner.startsWith("src/product/") &&
          /^src\/(landing|prayer-times)\//.test(target))
      )
        violations.push(owner + " -> " + target);
    }
  }
  expect(violations).toEqual([]);
});

test("report source inventory, runtime dependency cycles and CSS review candidates", () => {
  const visited = new Set<string>();
  const active = new Set<string>();
  const stack: string[] = [];
  const cycles: string[][] = [];
  function visit(path: string) {
    if (active.has(path)) {
      cycles.push([...stack.slice(stack.indexOf(path)), path].map(display));
      return;
    }
    if (visited.has(path)) return;
    visited.add(path);
    active.add(path);
    stack.push(path);
    for (const edge of graph.get(path) ?? []) visit(edge);
    stack.pop();
    active.delete(path);
  }
  for (const path of modules) visit(path);
  const styles = files.filter((path) => path.endsWith(".css"));
  const sourceText = modules
    .map((path) => readFileSync(path, "utf8"))
    .join("\n");
  // These families are emitted by the shared components and layout primitives.
  const dynamicSelectors = new Set([
    "sa-button-danger",
    "sa-button-ghost",
    "sa-chip-danger",
    "sa-chip-success",
    "sa-chip-warning",
    "sa-gap-compact",
    "sa-gap-relaxed",
    "sa-grid-2",
    "sa-grid-3",
    "sa-grid-4",
    "sa-hero-pattern-center",
    "sa-notice-danger",
    "sa-notice-success",
    "sa-notice-warning",
    "sa-surface-brand",
    "sa-surface-quiet",
  ]);
  const unconfirmedSelectors = new Set<string>();
  const repeats: string[] = [];
  for (const path of styles) {
    const css = postcss.parse(readFileSync(path, "utf8"), { from: path });
    const declarations = new Set<string>();
    css.walkRules((rule) => {
      for (const match of rule.selector.matchAll(/\.([a-zA-Z_][\w-]*)/g)) {
        const name = match[1]!;
        if (!sourceText.includes(name) && !dynamicSelectors.has(name))
          unconfirmedSelectors.add(name);
      }
      if (rule.parent?.type !== "root") return;
      rule.walkDecls((declaration) => {
        const key = [
          rule.selector,
          declaration.prop,
          declaration.value,
          declaration.important,
        ].join("|");
        if (declarations.has(key)) repeats.push(display(path) + ": " + key);
        declarations.add(key);
      });
    });
  }
  const assetReferences = [
    sourceText,
    ...styles.map((path) => readFileSync(path, "utf8")),
  ].join("\n");
  const images = filesIn(resolve(root, "public"))
    .filter((path) => /\.(webp|png|jpe?g|svg|avif)$/i.test(path))
    .map((path) => ({
      path: display(path),
      bytes: statSync(path).size,
      referenced: assetReferences.includes(
        "/" + relative(resolve(root, "public"), path),
      ),
    }));
  console.log(
    "FRONTEND_AUDIT " +
      JSON.stringify({
        sourceFiles: files.length,
        modules: modules.length,
        styles: styles.length,
        externalImports: [...packages].sort(),
        cycles,
        dynamicSelectors: [...dynamicSelectors].sort(),
        repeatedDeclarations: repeats,
        unconfirmedSelectors: [...unconfirmedSelectors].sort(),
        images,
      }),
  );
  expect(cycles).toEqual([]);
  expect(repeats).toEqual([]);
  expect([...unconfirmedSelectors].sort()).toEqual([]);
  expect(modules.length).toBeGreaterThan(0);
  expect(styles.length).toBeGreaterThan(0);
});
