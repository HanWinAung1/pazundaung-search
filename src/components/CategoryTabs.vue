<template>
  <div class="tabs-wrap" role="tablist" aria-label="Filter by category">
    <button
      class="tab"
      :class="{ active: modelValue === '' }"
      role="tab"
      :aria-selected="modelValue === ''"
      @click="$emit('update:modelValue', '')"
    >
      All
    </button>
    <button
      v-for="c in categories"
      :key="c.name"
      class="tab"
      :class="{ active: modelValue === c.name }"
      role="tab"
      :aria-selected="modelValue === c.name"
      @click="$emit('update:modelValue', c.name)"
    >
      {{ c.name }}
      <span class="tab-count">{{ c.count }}</span>
    </button>
  </div>
</template>

<script setup>
defineProps({
  categories: { type: Array, default: () => [] },
  modelValue: { type: String, default: "" },
});
defineEmits(["update:modelValue"]);
</script>

<style scoped>
.tabs-wrap {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding: 4px 2px 10px;
  scrollbar-width: thin;
}

.tab {
  flex: 0 0 auto;
  font-family: var(--font-ui);
  font-size: 13px;
  background: var(--paper-lo);
  border: 1px solid var(--line);
  border-bottom: none;
  border-radius: 6px 6px 0 0;
  padding: 7px 12px 8px;
  color: var(--ink);
  opacity: 0.75;
  cursor: pointer;
  position: relative;
  top: 2px;
  transition: transform 0.12s ease, opacity 0.12s ease;
  white-space: nowrap;
}

.tab:hover {
  opacity: 1;
}

.tab.active {
  background: var(--paper);
  border-color: var(--brass);
  color: var(--ink);
  opacity: 1;
  top: 0;
  box-shadow: 0 -2px 0 var(--brass) inset;
  font-weight: 600;
}

.tab-count {
  font-family: var(--font-mono);
  font-size: 10px;
  opacity: 0.55;
  margin-left: 6px;
}
</style>
