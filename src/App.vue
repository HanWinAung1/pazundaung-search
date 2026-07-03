<template>
  <div class="page">
    <header class="cover">
      <p class="cover-eyebrow">Township Registry · Yangon</p>
      <h1 class="cover-title">Pazundaung Directory</h1>
      <p class="cover-sub">{{ totalKnown }} listed entries — shops, clinics, monasteries, and more</p>
    </header>

    <main class="content">
      <SearchBar v-model="query" :result-count="total ?? '—'" />
      <CategoryTabs v-model="activeCategory" :categories="categories" />

      <p v-if="loading" class="status">Consulting the ledger…</p>
      <p v-else-if="error" class="status status-error">{{ error }}</p>
      <p v-else-if="results.length === 0" class="status">
        No entries found. Try a different name, address, or category.
      </p>

      <section v-else class="grid">
        <ResultCard v-for="r in results" :key="r.id" :place="r" />
      </section>

      <div v-if="!loading && total > pageSize" class="pager">
        <button :disabled="page <= 1" @click="page--">← Previous</button>
        <span class="pager-status mono">Page {{ page }} of {{ totalPages }}</span>
        <button :disabled="page >= totalPages" @click="page++">Next →</button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import SearchBar from "./components/SearchBar.vue";
import CategoryTabs from "./components/CategoryTabs.vue";
import ResultCard from "./components/ResultCard.vue";

const query = ref("");
const activeCategory = ref("");
const page = ref(1);
const pageSize = 20;

const results = ref([]);
const total = ref(0);
const totalKnown = ref("752"); // static fallback for the header line
const categories = ref([]);
const loading = ref(false);
const error = ref("");

const totalPages = computed(() => Math.max(Math.ceil(total.value / pageSize), 1));

let debounceTimer = null;

async function fetchResults() {
  loading.value = true;
  error.value = "";
  try {
    const params = new URLSearchParams();
    if (query.value) params.set("q", query.value);
    if (activeCategory.value) params.set("category", activeCategory.value);
    params.set("page", String(page.value));

    const res = await fetch(`/api/search?${params.toString()}`);
    if (!res.ok) throw new Error("Search request failed");
    const data = await res.json();
    results.value = data.results;
    total.value = data.total;
  } catch (e) {
    error.value = "Couldn't reach the directory. Please try again in a moment.";
  } finally {
    loading.value = false;
  }
}

async function fetchCategories() {
  try {
    const res = await fetch(`/api/categories`);
    if (!res.ok) return;
    const data = await res.json();
    categories.value = data.categories;
  } catch {
    // Non-critical — tabs just won't populate.
  }
}

watch([query, activeCategory], () => {
  page.value = 1;
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fetchResults, 300);
});

watch(page, fetchResults);

onMounted(() => {
  fetchResults();
  fetchCategories();
});
</script>

<style scoped>
.page {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 20px 60px;
}

.cover {
  padding: 48px 4px 28px;
  border-bottom: 3px double var(--line);
  margin-bottom: 26px;
}

.cover-eyebrow {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--stamp);
  margin: 0 0 8px;
}

.cover-title {
  font-family: var(--font-ui);
  font-size: clamp(32px, 5vw, 48px);
  font-weight: 700;
  margin: 0 0 8px;
  color: var(--ink);
}

.cover-sub {
  margin: 0;
  opacity: 0.65;
  font-size: 14px;
}

.status {
  text-align: center;
  padding: 40px 0;
  opacity: 0.6;
  font-size: 14px;
}

.status-error {
  color: var(--stamp);
  opacity: 1;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin-top: 6px;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  margin-top: 32px;
}

.pager button {
  font-family: var(--font-ui);
  background: var(--paper-lo);
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 8px 14px;
  cursor: pointer;
  color: var(--ink);
}

.pager button:disabled {
  opacity: 0.35;
  cursor: default;
}

.pager-status {
  font-size: 12px;
  opacity: 0.65;
}
</style>
