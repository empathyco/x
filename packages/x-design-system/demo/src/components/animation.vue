<template>
  <Wrapper feature="Animation" :rows="rows">
    <template #attention-pulse>
      <button class="xds:button xds:button-sm xds:button-lead" @click="replay">Replay</button>
      <div
        :key="`card-${run}`"
        class="xds:rounded-lg xds:border xds:border-neutral-25 xds:bg-neutral-0 xds:p-16 xds:shadow-[0_18px_60px_rgb(0_0_0/0.18)] xds:motion-safe:animate-attention-pulse"
        data-test="attention-pulse-card"
      >
        Card with shadow
      </div>
      <div
        :key="`plain-${run}`"
        class="xds:rounded-md xds:border xds:border-neutral-25 xds:bg-neutral-0 xds:p-16 xds:motion-safe:animate-attention-pulse"
        data-test="attention-pulse-plain"
      >
        Without shadow
      </div>
      <input
        :key="`input-${run}`"
        class="xds:input xds:motion-safe:animate-attention-pulse"
        placeholder="Form control"
      />
    </template>
  </Wrapper>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Wrapper from './wrapper.vue'

const rows = ['attention-pulse']
const run = ref(0)

/** Remounts the animated elements to play the animation again. */
function replay() {
  run.value++
}
</script>
