import type { CodeSnippet } from "@typerun/contracts";

export const SNIPPET_CATALOG: readonly CodeSnippet[] = [
  {
    id: "rust-binary-search",
    title: "Rust Binary Search",
    category: "code",
    language: "rust",
    difficulty: "medium",
    indent: { style: "spaces", width: 4 },
    tags: ["algorithms", "slice", "match"],
    code: [
      "pub fn binary_search(nums: &[i32], target: i32) -> Option<usize> {",
      "    let (mut lo, mut hi) = (0, nums.len());",
      "    while lo < hi {",
      "        let mid = lo + (hi - lo) / 2;",
      "        match nums[mid].cmp(&target) {",
      "            std::cmp::Ordering::Equal => return Some(mid),",
      "            std::cmp::Ordering::Less => lo = mid + 1,",
      "            std::cmp::Ordering::Greater => hi = mid,",
      "        }",
      "    }",
      "    None",
      "}"
    ].join("\n")
  },
  {
    id: "rust-result-map",
    title: "Rust Result Parser",
    category: "code",
    language: "rust",
    difficulty: "easy",
    indent: { style: "spaces", width: 4 },
    tags: ["error-handling", "iterator"],
    code: [
      "fn parse_ports(raw: &str) -> Result<Vec<u16>, std::num::ParseIntError> {",
      "    raw.split(',')",
      "        .map(|part| part.trim().parse::<u16>())",
      "        .collect()",
      "}"
    ].join("\n")
  },
  {
    id: "go-worker-pool",
    title: "Go Worker Fan-Out",
    category: "code",
    language: "go",
    difficulty: "medium",
    indent: { style: "tab", width: 4 },
    tags: ["concurrency", "channels"],
    code: [
      "func fanOut(jobs <-chan int, workers int) <-chan int {",
      "\tout := make(chan int)",
      "\tvar wg sync.WaitGroup",
      "\tfor i := 0; i < workers; i++ {",
      "\t\twg.Add(1)",
      "\t\tgo func() {",
      "\t\t\tdefer wg.Done()",
      "\t\t\tfor n := range jobs {",
      "\t\t\t\tout <- n * n",
      "\t\t\t}",
      "\t\t}()",
      "\t}",
      "\tgo func() { wg.Wait(); close(out) }()",
      "\treturn out",
      "}"
    ].join("\n")
  },
  {
    id: "go-http-health",
    title: "Go Health Handler",
    category: "code",
    language: "go",
    difficulty: "easy",
    indent: { style: "tab", width: 4 },
    tags: ["http", "handler"],
    code: [
      "func healthHandler(w http.ResponseWriter, r *http.Request) {",
      "\tif r.Method != http.MethodGet {",
      "\t\tw.WriteHeader(http.StatusMethodNotAllowed)",
      "\t\treturn",
      "\t}",
      "\tw.Header().Set(\"Content-Type\", \"application/json\")",
      "\t_, _ = w.Write([]byte(`{\"ok\":true}`))",
      "}"
    ].join("\n")
  },
  {
    id: "ts-debounce",
    title: "TypeScript Debounce",
    category: "code",
    language: "typescript",
    difficulty: "easy",
    indent: { style: "spaces", width: 2 },
    tags: ["generics", "timers"],
    code: [
      "export function debounce<T extends unknown[]>(",
      "  fn: (...args: T) => void,",
      "  waitMs: number",
      "): (...args: T) => void {",
      "  let timer: ReturnType<typeof setTimeout> | undefined;",
      "  return (...args: T) => {",
      "    if (timer) clearTimeout(timer);",
      "    timer = setTimeout(() => fn(...args), waitMs);",
      "  };",
      "}"
    ].join("\n")
  },
  {
    id: "ts-lru-get",
    title: "TypeScript Map LRU",
    category: "code",
    language: "typescript",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["data-structures", "map"],
    code: [
      "export class MiniCache<K, V> {",
      "  private readonly store = new Map<K, V>();",
      "  constructor(private readonly cap: number) {}",
      "  get(key: K): V | undefined {",
      "    const val = this.store.get(key);",
      "    if (val === undefined) return undefined;",
      "    this.store.delete(key);",
      "    this.store.set(key, val);",
      "    return val;",
      "  }",
      "}"
    ].join("\n")
  },
  {
    id: "regex-semver",
    title: "Regex SemVer Matcher",
    category: "code",
    language: "regex",
    difficulty: "hard",
    indent: { style: "spaces", width: 2 },
    tags: ["semver", "named-groups"],
    code: [
      "^(?<major>0|[1-9]\\d*)\\.(?<minor>0|[1-9]\\d*)\\.(?<patch>0|[1-9]\\d*)",
      "(?:-(?<pre>(?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\\.(?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?",
      "(?:\\+(?<build>[0-9a-zA-Z-]+(?:\\.[0-9a-zA-Z-]+)*))?$"
    ].join("\n")
  },
  {
    id: "regex-ipv4-cidr",
    title: "Regex IPv4 & Port",
    category: "code",
    language: "regex",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["network", "validation"],
    code: [
      "^(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}",
      "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)",
      "(?::(?<port>6553[0-5]|655[0-2]\\d|65[0-4]\\d{2}|6[0-4]\\d{3}|[1-5]\\d{4}|[1-9]\\d{0,3}))?$"
    ].join("\n")
  },
  {
    id: "prose-craft-systems",
    title: "Calm Systems Prose",
    category: "text",
    language: "prose",
    difficulty: "easy",
    indent: { style: "spaces", width: 2 },
    tags: ["engineering", "flow"],
    code: "Good software feels quiet under your hands. Every keystroke lands without friction, every boundary stays clear, and small reliable parts compose into systems you can trust years later."
  },
  {
    id: "prose-retro-terminal",
    title: "Phosphor & Paper",
    category: "text",
    language: "prose",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["retro", "rhythm"],
    code: "Before glass screens glowed with millions of colors, a crisp grid of amber or green phosphor taught programmers to value clarity. High contrast, sharp edges, and zero clutter still make every word easier to read at full speed."
  },
  {
    id: "quotes-knuth-simplicity",
    title: "Engineering Maxims",
    category: "text",
    language: "quotes",
    difficulty: "easy",
    indent: { style: "spaces", width: 2 },
    tags: ["quotes", "clarity"],
    code: "Simplicity is prerequisite for reliability. Make each program do one thing well, and measure twice before optimizing the path you only guessed was slow."
  },
  {
    id: "quotes-rhythm-focus",
    title: "Steady Cadence",
    category: "text",
    language: "quotes",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["quotes", "typing"],
    code: "Speed follows accuracy, never the other way around. Keep your shoulders relaxed, read two words ahead of your cursor, and let rhythm carry you past every punctuation mark."
  }
];
