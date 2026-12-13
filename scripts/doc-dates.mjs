import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

// 浅克隆的边界提交会把整棵树标成新增，不能作为文章的修改时间。
export function docDates(root) {
  const file = path.join(root, "content/last-updated.json");
  const saved = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const dates = new Map();
  const snapshot = {};
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      maxBuffer: 16 * 1024 * 1024,
    }).trim();
  let dirty;
  try {
    if (git("rev-parse", "--is-shallow-repository") === "false") {
      const history = git("log", "--format=@%cI", "--name-only", "--", "content/docs");
      let date;
      for (const line of history.split("\n")) {
        if (line.startsWith("@")) date = line.slice(1);
        else if (line && !dates.has(line)) dates.set(line, date);
      }
      dirty = new Set(git("diff", "--name-only", "HEAD", "--", "content/docs").split("\n"));
    }
  } catch {
    dates.clear();
  }

  function lastUpdated(key, source) {
    const name = `content/docs/${key}.mdx`;
    const hash = createHash("sha256").update(source).digest("hex").slice(0, 16);
    const [savedHash, savedDate] = saved[key] ?? [];
    const committed = dirty?.has(name) ? undefined : dates.get(name);
    const date =
      committed ??
      (hash === savedHash ? savedDate : undefined) ??
      (dirty ? statSync(path.join(root, name)).mtime.toISOString() : undefined);
    if (date) snapshot[key] = [hash, date];
    return date;
  }

  return { lastUpdated, snapshot, file, hasHistory: Boolean(dirty) };
}
