<template>
  <Wrapper feature="Prose" :rows="rows">
    <template #default>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="xds:prose" data-test="prose-default" v-html="markdownHtml" />
    </template>
    <template #prose-sm>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="xds:prose xds:prose-sm" v-html="markdownHtml" />
    </template>
    <template #prose-invert>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="xds:prose xds:bg-neutral-90 xds:p-16 xds:prose-invert" v-html="markdownHtml" />
    </template>
  </Wrapper>
</template>

<script setup lang="ts">
import Wrapper from './wrapper.vue'

const rows = ['default', 'prose-sm', 'prose-invert']

/** The HTML a Markdown renderer produces for an answer of the AI chat, for example. */
const markdownHtml = `
<h2>Choosing a running shoe</h2>
<p>
  The right shoe depends on <strong>where</strong> and <em>how often</em> you run. Read the
  <a href="#">size guide</a> before buying.
</p>
<h3>What to look at</h3>
<ul>
  <li>Cushioning, for long distances.</li>
  <li>Drop, the height difference between heel and toe.</li>
  <li>Weight, for races.</li>
</ul>
<ol>
  <li>Measure your foot in the evening.</li>
  <li>Add half a size for long runs.</li>
</ol>
<blockquote><p>A light shoe is not always a fast one.</p></blockquote>
<p>Filter them with <code>cushioning:high</code>, or use the API:</p>
<pre><code>fetch('/search?q=running+shoes&amp;cushioning=high')</code></pre>
<table>
  <thead>
    <tr><th>Model</th><th>Drop</th><th>Weight</th></tr>
  </thead>
  <tbody>
    <tr><td>Road Pro</td><td>8 mm</td><td>240 g</td></tr>
    <tr><td>Trail Max</td><td>4 mm</td><td>310 g</td></tr>
  </tbody>
</table>
<hr />
<p>Press <kbd>Enter</kbd> to search.</p>
`
</script>
