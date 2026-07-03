<template>
  <article class="card">
    <div v-if="place.rating" class="stamp" :title="`${place.rating} rating, ${place.review_count ?? 0} reviews`">
      <span class="stamp-num">{{ place.rating.toFixed(1) }}</span>
      <span class="stamp-sub">RATING</span>
    </div>

    <p class="eyebrow">{{ place.category }}</p>
    <h3 class="name">{{ place.name || "Unnamed entry" }}</h3>

    <dl class="leaders">
      <div class="leader-row" v-if="place.address">
        <dt>Address</dt>
        <span class="dots" aria-hidden="true"></span>
        <dd>{{ place.address }}</dd>
      </div>
      <div class="leader-row" v-if="place.phone">
        <dt>Phone</dt>
        <span class="dots" aria-hidden="true"></span>
        <dd class="mono">{{ place.phone }}</dd>
      </div>
      <div class="leader-row" v-if="place.review_count">
        <dt>Reviews</dt>
        <span class="dots" aria-hidden="true"></span>
        <dd class="mono">{{ place.review_count }}</dd>
      </div>
    </dl>

    <div class="card-actions">
      <a
        v-if="place.location"
        class="action"
        :href="`https://www.google.com/maps/search/?api=1&query=${place.location.lat},${place.location.lon}`"
        target="_blank"
        rel="noopener"
      >
        View on map ↗
      </a>
      <a v-if="place.website" class="action" :href="place.website" target="_blank" rel="noopener">
        Website ↗
      </a>
    </div>
  </article>
</template>

<script setup>
defineProps({
  place: { type: Object, required: true },
});
</script>

<style scoped>
.card {
  position: relative;
  background: var(--paper-lo);
  border: 1px solid var(--line);
  border-radius: 3px;
  padding: 18px 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stamp {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 2px solid var(--stamp);
  color: var(--stamp);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transform: rotate(-8deg);
  opacity: 0.85;
  font-family: var(--font-mono);
}

.stamp-num {
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
}

.stamp-sub {
  font-size: 6px;
  letter-spacing: 0.08em;
  margin-top: 2px;
}

.eyebrow {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brass);
  margin: 0;
  padding-right: 56px;
}

.name {
  font-family: var(--font-mm);
  font-size: 18px;
  line-height: 1.3;
  margin: 0;
  padding-right: 56px;
  color: var(--ink);
}

.leaders {
  margin: 4px 0 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.leader-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 12.5px;
}

.leader-row dt {
  flex: 0 0 auto;
  color: var(--ink);
  opacity: 0.55;
  font-family: var(--font-mono);
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.leader-row dd {
  margin: 0;
  flex: 0 0 auto;
  max-width: 65%;
  text-align: right;
  color: var(--ink);
}

.dots {
  flex: 1;
  border-bottom: 1px dotted var(--line);
  height: 0;
  transform: translateY(-4px);
}

.mono {
  font-family: var(--font-mono);
}

.card-actions {
  display: flex;
  gap: 14px;
  margin-top: 6px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.action {
  font-size: 12px;
  font-weight: 600;
  color: var(--stamp);
  text-decoration: none;
}

.action:hover {
  text-decoration: underline;
}
</style>
