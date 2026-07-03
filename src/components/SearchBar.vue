<template>
  <div class="slip">
    <div class="slip-row">
      <span class="slip-label">Entry No.</span>
      <span class="slip-value">{{ resultCount }}</span>
    </div>
    <div class="slip-input-row">
      <span class="slip-icon" aria-hidden="true">⌕</span>
      <input
        class="slip-input"
        type="text"
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        placeholder="Search by name, address, or category…"
        aria-label="Search the directory"
      />
      <button v-if="modelValue" class="slip-clear" @click="$emit('update:modelValue', '')" aria-label="Clear search">
        ✕
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  modelValue: { type: String, default: "" },
  resultCount: { type: [String, Number], default: "—" },
});
defineEmits(["update:modelValue"]);
</script>

<style scoped>
.slip {
  background: var(--paper-lo);
  border: 1px solid var(--line);
  border-radius: 2px;
  padding: 14px 18px;
}

.slip-row {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink);
  opacity: 0.55;
  margin-bottom: 10px;
}

.slip-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px dashed var(--line);
  padding-bottom: 8px;
}

.slip-icon {
  font-size: 18px;
  color: var(--stamp);
  line-height: 1;
}

.slip-input {
  flex: 1;
  border: none;
  background: transparent;
  font-family: var(--font-ui);
  font-size: 17px;
  color: var(--ink);
  padding: 4px 0;
}

.slip-input:focus {
  outline: none;
}

.slip-input::placeholder {
  color: var(--ink);
  opacity: 0.4;
}

.slip-clear {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--ink);
  opacity: 0.5;
  font-size: 14px;
  padding: 2px 4px;
}

.slip-clear:hover {
  opacity: 1;
}
</style>
