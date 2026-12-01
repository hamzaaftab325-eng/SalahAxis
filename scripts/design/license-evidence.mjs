import {
  readFile,
  readdir,
  copyFile,
  mkdir,
  writeFile,
} from "node:fs/promises";
import { createHash } from "node:crypto";

const packages = [
  "@fontsource-variable/manrope",
  "@fontsource-variable/noto-sans-arabic",
  "gsap",
  "lenis",
  "lottie-web",
  "tailwindcss",
  "@tailwindcss/postcss",
  "postcss",
  "axe-core",
];
const evidence = [];
await mkdir("public/licenses", { recursive: true });
for (const name of packages) {
  const dir = "node_modules/" + name;
  const metadata = JSON.parse(await readFile(dir + "/package.json", "utf8"));
  const names = (await readdir(dir)).filter((file) =>
    /^(licen[cs]e|copying|notice)(\.|$)/i.test(file),
  );
  const notices = [];
  for (const file of names) {
    const destination =
      "public/licenses/" +
      name.replaceAll("/", "-").replace("@", "") +
      "-" +
      file.replace(/[^a-zA-Z0-9.-]/g, "_") +
      ".txt";
    await copyFile(dir + "/" + file, destination);
    notices.push({
      path: destination,
      sha256: createHash("sha256")
        .update(await readFile(destination))
        .digest("hex"),
    });
  }
  evidence.push({
    name,
    version: metadata.version,
    license: metadata.license ?? null,
    notices,
  });
}
await writeFile(
  "docs/phase-08-license-evidence.json",
  JSON.stringify(evidence, null, 2) + "\n",
);
