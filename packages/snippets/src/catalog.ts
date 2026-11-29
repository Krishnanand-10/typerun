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
    id: "physics-relativity-spacetime",
    title: "Physics: Curved Spacetime",
    category: "text",
    language: "physics",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["physics", "relativity"],
    code: [
      "General relativity describes gravity not as an invisible pull across empty",
      "space, but as the geometric curvature of spacetime itself. Massive stars",
      "and planets bend the fabric around them, so passing beams of light follow",
      "curved paths known as geodesics. Even clocks tick slightly slower deeper",
      "inside a gravitational well than they do in orbit. Modern satellite",
      "navigation depends on correcting for both this gravitational time dilation",
      "and the high orbital speed of each spacecraft every single second. Without",
      "those relativistic adjustments, position fixes on Earth would drift by",
      "several kilometers each day, turning precision physics into everyday utility."
    ].join(" ")
  },
  {
    id: "physics-quantum-waves",
    title: "Physics: Wave-Particle Duality",
    category: "text",
    language: "physics",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["physics", "quantum"],
    code: [
      "At atomic scales, matter and light refuse to behave like simple solid",
      "marbles or pure ripples on a pond. An electron fired through a pair of",
      "microscopic slits produces an interference pattern of bright and dark",
      "bands, just like overlapping ocean waves. Yet the moment a detector",
      "measures which slit each electron actually crossed, the interference",
      "vanishes and individual point impacts appear on the screen. Quantum",
      "mechanics captures this duality through probability amplitudes that evolve",
      "smoothly until an interaction forces a definite outcome. Every laser,",
      "solar cell, and microchip relies on these counterintuitive wave rules."
    ].join(" ")
  },
  {
    id: "chemistry-covalent-bonds",
    title: "Chemistry: Molecular Bonds",
    category: "text",
    language: "chemistry",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["chemistry", "bonds"],
    code: [
      "Chemical reactions are fundamentally stories about electrons seeking lower",
      "energy arrangements around atomic nuclei. When two nonmetal atoms share",
      "pairs of outer valence electrons, they form strong covalent bonds that",
      "hold molecules into precise three-dimensional shapes. Water owes its",
      "remarkable properties to this geometry: oxygen pulls shared electrons",
      "closer than hydrogen, creating a polar molecule that forms transient",
      "hydrogen bonds with its neighbors. That subtle electrostatic attraction",
      "raises water's boiling point, lets ice float, and allows cells to dissolve",
      "the nutrients and salts that keep living chemistry running smoothly."
    ].join(" ")
  },
  {
    id: "chemistry-catalysis-kinetics",
    title: "Chemistry: Catalysts & Rates",
    category: "text",
    language: "chemistry",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["chemistry", "kinetics"],
    code: [
      "Even thermodynamically favorable reactions can crawl along imperceptibly",
      "if colliding molecules lack enough energy to cross the activation barrier.",
      "A catalyst transforms the pace of chemistry by offering an alternate",
      "reaction pathway with a much lower energy hill, without being consumed",
      "in the overall process. Inside industrial reactors, platinum and iron",
      "surfaces temporarily bind gas molecules and weaken stubborn bonds so",
      "ammonia or clean exhaust gases form rapidly at practical temperatures.",
      "In nature, folded protein enzymes perform the same trick with astonishing",
      "specificity, accelerating vital reactions by factors of millions."
    ].join(" ")
  },
  {
    id: "biology-mitochondria-atp",
    title: "Biology: Cellular Power",
    category: "text",
    language: "biology",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["biology", "cells"],
    code: [
      "Every movement of a muscle and every electrical impulse along a neuron",
      "is paid for in adenosine triphosphate, the universal energy currency of",
      "the cell. Inside mitochondria, enzymes strip high-energy electrons from",
      "broken-down sugars and pass them down a chain of membrane proteins.",
      "As electrons step down in energy, protons are pumped across the inner",
      "membrane, building an electrochemical gradient like water behind a dam.",
      "When those protons rush back through the spinning molecular turbine of",
      "ATP synthase, mechanical rotation snaps phosphate groups onto ADP,",
      "recharging thousands of fuel molecules per second in every active tissue."
    ].join(" ")
  },
  {
    id: "biology-dna-transcription",
    title: "Biology: Reading the Genome",
    category: "text",
    language: "biology",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["biology", "genetics"],
    code: [
      "Stored safely inside the cell nucleus, DNA carries an archive of",
      "instructions written in an alphabet of four chemical bases. Whenever a",
      "cell needs a specific protein, RNA polymerase latches onto a promoter",
      "sequence, unzips the double helix locally, and transcribes a matching",
      "messenger RNA strand. After introns are spliced out and protective caps",
      "are added, the message exits into the cytoplasm to meet a ribosome.",
      "Reading three-letter codons in sequence, transfer RNAs deliver matching",
      "amino acids one by one, folding the growing chain into an enzyme or",
      "structural fiber tailored to the exact needs of the organism."
    ].join(" ")
  },
  {
    id: "science-atmospheric-optics",
    title: "Science: Sky & Scattering",
    category: "text",
    language: "science",
    difficulty: "easy",
    indent: { style: "spaces", width: 2 },
    tags: ["science", "optics"],
    code: [
      "Sunlight looks pure white when viewed from space, yet it actually blends",
      "every wavelength of the visible rainbow together. As solar rays enter",
      "Earth's atmosphere, nitrogen and oxygen molecules scatter short blue",
      "wavelengths far more strongly than long red ones, a phenomenon called",
      "Rayleigh scattering. Looking up at midday, we see that scattered blue",
      "light arriving from every direction across the dome of the sky. Near",
      "sunset, however, sunlight travels through a much thicker slant of air,",
      "stripping away most of the blue light before it reaches our eyes and",
      "leaving warm golds, oranges, and deep crimsons along the horizon."
    ].join(" ")
  },
  {
    id: "science-plate-tectonics",
    title: "Science: Shifting Continents",
    category: "text",
    language: "science",
    difficulty: "medium",
    indent: { style: "spaces", width: 2 },
    tags: ["science", "geology"],
    code: [
      "Beneath our feet, Earth's rigid outer shell is broken into a mosaic of",
      "tectonic plates drifting slowly atop the hot, ductile rock of the mantle.",
      "Driven by deep convective currents and the pull of dense sinking slabs,",
      "continents creep apart or collide at roughly the speed a fingernail grows.",
      "Where plates separate beneath the oceans, rising magma solidifies into",
      "new basaltic seafloor and records reversals in Earth's magnetic field.",
      "Where plates converge, ancient oceanic crust dives into deep trenches,",
      "triggering earthquakes, feeding volcanic arcs, and buckling continental",
      "margins upward into towering mountain ranges over millions of years."
    ].join(" ")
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
