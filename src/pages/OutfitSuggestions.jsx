import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"

/** Seed catalogue — attributes drive similarity (no external API). */
const OUTFITS = [
  {
    id: "o1",
    name: "Banarasi Silk Saree",
    fabric: "Pure silk",
    color: "Deep crimson with gold",
    region: "Varanasi, Uttar Pradesh",
    occasion: "Wedding / bridal",
    style: "Traditional zari weave",
    tags: ["silk", "bridal", "zari", "banarasi", "formal"],
  },
  {
    id: "o2",
    name: "Kanjeevaram Pattu",
    fabric: "Pure silk",
    color: "Royal blue with gold border",
    region: "Kanchipuram, Tamil Nadu",
    occasion: "Wedding / bridal",
    style: "Temple border, contrast pallu",
    tags: ["silk", "south-indian", "temple-border", "bridal", "formal"],
  },
  {
    id: "o3",
    name: "Chanderi Silk-Cotton",
    fabric: "Silk-cotton blend",
    color: "Ivory and soft gold",
    region: "Chanderi, Madhya Pradesh",
    occasion: "Festive / reception",
    style: "Sheer with buti motifs",
    tags: ["lightweight", "festive", "silk-blend", "elegant"],
  },
  {
    id: "o4",
    name: "Phulkari Dupatta",
    fabric: "Cotton base, silk floss",
    color: "Saffron and magenta",
    region: "Punjab",
    occasion: "Festive / cultural",
    style: "Dense floral embroidery",
    tags: ["embroidery", "phulkari", "punjab", "colorful"],
  },
  {
    id: "o5",
    name: "Bandhani Gharchola",
    fabric: "Georgette with zari",
    color: "Red and green tie-dye",
    region: "Gujarat / Rajasthan",
    occasion: "Wedding ritual",
    style: "Bandhani grid with zari checks",
    tags: ["bandhani", "bridal", "regional", "tie-dye"],
  },
  {
    id: "o6",
    name: "Mekhela Chador (Assam Silk)",
    fabric: "Muga / eri silk",
    color: "Natural golden muga",
    region: "Assam",
    occasion: "Traditional ceremony",
    style: "Two-piece drape",
    tags: ["assam", "silk", "traditional", "handloom"],
  },
  {
    id: "o7",
    name: "Linen Kurta Set",
    fabric: "Linen",
    color: "Earth olive",
    region: "Pan-India contemporary",
    occasion: "Casual / office",
    style: "Minimal tailored",
    tags: ["casual", "sustainable", "breathable", "modern"],
  },
  {
    id: "o8",
    name: "Ikat Cotton Saree",
    fabric: "Cotton",
    color: "Indigo and white",
    region: "Telangana / Odisha ikat",
    occasion: "Daily / work",
    style: "Warp ikat patterns",
    tags: ["cotton", "ikat", "handloom", "everyday"],
  },
]

const WEIGHTS = {
  fabric: 0.22,
  color: 0.12,
  region: 0.15,
  occasion: 0.2,
  style: 0.13,
  tags: 0.18,
}

function normalize(s) {
  return String(s).toLowerCase().trim()
}

function tokensFromString(s) {
  return new Set(
    normalize(s)
      .split(/[\s,/|]+/)
      .map((t) => t.replace(/[^\w-]/g, ""))
      .filter(Boolean)
  )
}

function tagTokens(tags) {
  const set = new Set()
  for (const t of tags) {
    for (const p of normalize(t).split(/[-_\s]+/)) {
      if (p) set.add(p)
    }
  }
  return set
}

/** 0–1 similarity for two plain text fields. */
function textSimilarity(a, b) {
  const na = normalize(a)
  const nb = normalize(b)
  if (!na || !nb) return 0
  if (na === nb) return 1
  if (na.includes(nb) || nb.includes(na)) return 0.72
  const ta = tokensFromString(na)
  const tb = tokensFromString(nb)
  let inter = 0
  for (const t of ta) {
    if (tb.has(t)) inter++
  }
  const uni = ta.size + tb.size - inter
  return uni ? inter / uni : 0
}

/** Jaccard on tag token sets, 0–1. */
function tagSimilarity(tagsA, tagsB) {
  const A = tagTokens(tagsA)
  const B = tagTokens(tagsB)
  if (A.size === 0 && B.size === 0) return 0
  let inter = 0
  for (const t of A) {
    if (B.has(t)) inter++
  }
  const uni = A.size + B.size - inter
  return uni ? inter / uni : 0
}

/**
 * Weighted attribute match → score 0–100.
 * Excludes exact same id (caller filters).
 */
export function scoreOutfitSimilarity(base, other) {
  let sum = 0
  sum += WEIGHTS.fabric * textSimilarity(base.fabric, other.fabric)
  sum += WEIGHTS.color * textSimilarity(base.color, other.color)
  sum += WEIGHTS.region * textSimilarity(base.region, other.region)
  sum += WEIGHTS.occasion * textSimilarity(base.occasion, other.occasion)
  sum += WEIGHTS.style * textSimilarity(base.style, other.style)
  sum += WEIGHTS.tags * tagSimilarity(base.tags, other.tags)
  return Math.round(sum * 100)
}

export function rankSimilarOutfits(baseId, catalogue = OUTFITS, limit = 6) {
  const base = catalogue.find((o) => o.id === baseId)
  if (!base) return []
  return catalogue
    .filter((o) => o.id !== baseId)
    .map((o) => ({ outfit: o, score: scoreOutfitSimilarity(base, o) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

function AttributeRow({ label, value }) {
  return (
    <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-xs">
      <span className="text-zinc-500 shrink-0">{label}</span>
      <span className="text-zinc-200">{value}</span>
    </div>
  )
}

export default function OutfitSuggestions() {
  const nav = useNavigate()
  const [selectedId, setSelectedId] = useState(OUTFITS[0].id)

  const selected = OUTFITS.find((o) => o.id === selectedId)

  const ranked = useMemo(
    () => (selected ? rankSimilarOutfits(selected.id) : []),
    [selectedId]
  )

  return (
    <div className="min-h-screen bg-black text-zinc-100 p-6 max-w-3xl mx-auto">
      <button
        type="button"
        onClick={() => nav("/feature/13")}
        className="text-sm text-zinc-400 mb-6 hover:text-white border border-zinc-800 px-3 py-1.5 rounded-lg"
      >
        ← Back to feature
      </button>

      <div className="mb-2 flex items-center gap-2">
        <span className="text-2xl">✨</span>
        <h1 className="text-xl font-medium">AI-powered outfit suggestions</h1>
      </div>
      <p className="text-sm text-zinc-400 mb-6">
        Similarity is computed from fabric, color, region, occasion, style, and tags — ranked by
        match strength.
      </p>

      <label className="block text-xs text-zinc-500 uppercase tracking-widest mb-2">
        Select an outfit
      </label>
      <select
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white mb-6 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30"
      >
        {OUTFITS.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>

      {selected && (
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 mb-8">
          <p className="text-xs text-violet-400 font-medium mb-2">Selected</p>
          <h2 className="text-lg font-medium text-white mb-3">{selected.name}</h2>
          <div className="space-y-1.5">
            <AttributeRow label="Fabric" value={selected.fabric} />
            <AttributeRow label="Color" value={selected.color} />
            <AttributeRow label="Region" value={selected.region} />
            <AttributeRow label="Occasion" value={selected.occasion} />
            <AttributeRow label="Style" value={selected.style} />
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {selected.tags.map((t) => (
              <span
                key={t}
                className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      )}

      <section aria-labelledby="rec-heading">
        <h2 id="rec-heading" className="text-sm font-medium text-white mb-1 flex items-center gap-2">
          <span className="text-amber-400">◇</span> Recommended for you
        </h2>
        <p className="text-xs text-zinc-500 mb-4">Ranked by attribute similarity (top matches first).</p>

        <div className="space-y-3">
          {ranked.map(({ outfit, score }) => (
            <article
              key={outfit.id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-start gap-3 hover:border-zinc-600 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-sm font-medium text-white">{outfit.name}</h3>
                  <span
                    className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-lg bg-violet-950 text-violet-300 border border-violet-800"
                    title="Similarity score"
                  >
                    {score}% match
                  </span>
                </div>
                <div className="space-y-1">
                  <AttributeRow label="Fabric" value={outfit.fabric} />
                  <AttributeRow label="Occasion" value={outfit.occasion} />
                  <AttributeRow label="Region" value={outfit.region} />
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {outfit.tags.slice(0, 5).map((t) => (
                    <span key={t} className="text-[10px] text-zinc-500">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
