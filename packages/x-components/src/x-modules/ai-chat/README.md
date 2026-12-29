# AI chat

The `aiChat` x-module is a conversational UI for the Empathy AI agent. The agent streams its answers
with the [AG-UI](https://docs.ag-ui.com) protocol, and renders rich content (the products of an
answer) with [A2UI](https://a2ui.org).

- The user asks from a dock over the results (`AiChatDock`), a button (`AiChatButton`) or the chat
  prompt, and the answer is streamed. The user can stop it.
- Each answer shows the steps the agent took (tools and their queries) and, once it ends, its
  footprint: route, duration and tokens.
- The products of an answer are rendered with **the project's own result card**, so they look and
  behave as in the search results, tagging included.
- Follow-up questions are suggested under the last answer.
- A new search starts a new conversation.

> **Status:** the module is being released step by step. Until the agent sends A2UI `Result` nodes
> for every product, some features rely on a temporary transport (see
> [empathyco/x#2223](https://github.com/empathyco/x/issues/2223)).

## Install

The module ships with `@empathyco/x-components`, under its own entry point:

```ts
import { AiChat } from '@empathyco/x-components/ai-chat'
```

Importing it registers the `aiChat` module. It uses a Pinia store: `pinia` is a dependency of
x-components, and the plugin reuses the Pinia of the app if it has one (install it before X, for
example in the `onCreateApp` hook of the `XInstaller`). If the app has none, the plugin creates a
private one as a fallback, and warns in development if the app installs its own Pinia afterwards (in
that case, the stores of the app used outside of a component may be created in the private one). Two
live installations of X on the same Pinia are not supported: the second one throws, as the
`x/aiChat` store already exists. It throws too if the server-side rendered state of the app that is
hydrated in the Pinia has `x/aiChat`: do not serialize the stores of X. That installation is not
usable after the error: discard the plugin and the app.

The adapter needs the `aiChat` and `aiChatFollowups` endpoints. `platformAdapter` of
`@empathyco/x-adapter-platform` has both: the agent URL is built from the `instance` (and the `env`)
of the snippet config, which the module gets through the extra params, as the rest of modules. Both
are optional in `XComponentsAdapter`, so a custom adapter without them keeps compiling: without
`aiChat` the runs end with an error, and without `aiChatFollowups` there are no follow-ups.

## Minimal setup

Place the chat and give it a `#result` slot with the result card of the project. That is enough
when the agent sends each product as the root of its surface. If it wraps the products in a
container (`Row`, `Stack`…), the project must also register that component, see
[the A2UI catalog](#a2ui-catalog-and-containers).

```vue
<template>
  <AiChat welcome-text="Ask me anything." placeholder="Ask a question">
    <template #result="{ result }">
      <MyResultCard :result="result" />
    </template>
  </AiChat>
</template>

<script setup lang="ts">
import { AiChat } from '@empathyco/x-components/ai-chat'
import MyResultCard from './my-result-card.vue'
</script>
```

To open it from the results, add `AiChatButton` (for example in the search box), and the
`AiChatDock` and `AiChatModal`, with the chat in the modal:

```vue
<template>
  <AiChatButton label="Ask AI" />
  <AiChatDock question-text="Do you have any question about {query}?" />
  <AiChatModal>
    <AiChat>
      <template #result="{ result }">
        <MyResultCard :result="result" />
      </template>
    </AiChat>
  </AiChatModal>
</template>
```

The `forwardedProps` prop of `AiChat` and `AiChatDock` is sent to the agent with every message (AG-UI
`forwardedProps`), for example the mode or the tagging session. `AiChatConfig` sets the handlers of
the `CUSTOM` events of the agent (`customEventHandlers`) and the maximum number of follow-ups
(`maxFollowups`, `0` disables them). Pass it in the `xModules` option of the installer:

```ts
const installer = new XInstaller({
  adapter,
  xModules: { aiChat: { config: { maxFollowups: 2 } } },
})
```

### A2UI catalog and containers

The default catalog only has `Result`. A component that is not in the catalog renders nothing, and
neither do its children: if the root of a surface is a container that the project did not register,
**none of its products are shown**. Add the containers that the agent sends through the `a2ui` prop
of `AiChat`, with your own component (the demo does it with `Row`). It has to render its default
slot and declare no props, so the properties that come from the agent never reach the DOM, like
`MyRow`:

```vue
<AiChat :a2ui="{ catalog: { Row: MyRow } }">
  <template #result="{ result }">
    <MyResultCard :result="result" />
  </template>
</AiChat>
```

`MyRow` is a component of the project, for example `<template><div class="row"><slot /></div></template>`.

## Bundle size

Projects that do not import `/ai-chat` do not pay anything for it. The ones that import it, ideally
in a lazy chunk, get:

| Part                                                                       | gzip        |
| -------------------------------------------------------------------------- | ----------- |
| Our own code of the default setup                                          | ≤ 25 kB     |
| The official AG-UI client (`@ag-ui/client` with zod, fast-json-patch…)     | about 87 kB |
| The Markdown parser of the default renderer (`markdown-exit` and its deps) | about 47 kB |

The official AG-UI client is pinned and its size is accepted: the protocol still changes often, and
the client validates every event of the agent at runtime. The packed hosts smoke test of the
repository (`pnpm run smoke:packed-hosts`) fails when our own code exceeds the budget, and reports
the size of the rest.

## The `#result` slot

The agent sends the products of an answer as A2UI `Result` nodes. Each one renders the `#result` slot
with its `result`, so use the result card of the project there:

- The `result` is mapped from the search API product with the AI chat result schema of the adapter
  (`aiChatResultSchema`), which applies the overrides of the project's `resultSchema`.
- Inside the card, `BaseResultLink` and `BaseAddToCart` emit the standard `UserClickedAResult` and
  `UserClickedResultAddToCart` events, so the callbacks of the host work as in the search results.

Without a `#result` slot, the products are not rendered.

### A2UI `Result` contract

The agent creates the surfaces with the `empathy/ai-mode/v1` catalog (`AI_CHAT_A2UI_CATALOG_ID`), in
`ACTIVITY_SNAPSHOT` / `ACTIVITY_DELTA` events of the `a2ui-surface` activity type, whose content has
the A2UI v0.9 `operations`. A `Result` node has a `result` property with an item of the
`catalog.content` of the search API, inline or bound to the data model:

```json
{
  "id": "root",
  "component": "Result",
  "result": { "__id": "sku-1", "__name": "Running shoes", "tagging": { "promptClick": "…" } }
}
```

The `result` must have an `__id`, or the node renders nothing. A node that is not in the catalog, or
that fails, renders nothing too, so the content of the agent never breaks the chat.

## Customization

- **Texts:** every text is a prop (`welcomeText`, `placeholder`, `questionText`…). X has no i18n.
  The labels of the tools and routes are set by name, through the `steps` and `footprint` props of
  `AiChat` (`:steps="{ toolLabels: { catalog_search: 'Searching the catalog' } }"`).
- **Slots:** every part can be replaced through its slot: welcome, messages, user and assistant
  messages, steps, footprint, follow-ups, prompt and its buttons, disclaimer, the dock question and
  buttons, and the modal header.
- **Classes:** every component has a typed `ui` prop, with a key per element (`AiChatPromptUi`,
  `AiChatDockUi`…). Its classes are added to the default `x-ai-chat-*` ones. `AiChat` has one prop per
  part with the `ui` of that part:

  ```vue
  <AiChat
    :ui="{ content: 'xds:prose' }"
    :prompt="{ ui: { input: 'xds:input', sendButton: 'xds:button' } }"
    :messages="{ ui: { userMessage: 'my-user-message' } }"
  />
  ```

- **Styles:** the components only have structural CSS, with zero specificity, and CSS variables with
  defaults: `--x-ai-chat-dock-bottom`, `--x-ai-chat-dock-width`, `--x-ai-chat-dock-z-index`,
  `--x-ai-chat-followups-gap`, `--x-ai-chat-modal-background` and `--x-ai-chat-modal-z-index`. The
  look is the project's, and the layout supports RTL.
- **A2UI catalog:** the `a2ui` prop of `AiChat` adds components to the catalog, or replaces its
  `Result`, and sets the `ui` of the surfaces:

  ```vue
  <AiChat :a2ui="{ catalog: { Row: MyRow }, ui: { result: 'my-result' } }" />
  ```

  A component of the catalog receives the properties of the node that it declares as props, and the
  children of the node in its default slot. The properties come from the agent: a component must not
  spread them into the DOM (`v-bind="$attrs"`, `v-html`…).

## Markdown

The answers are Markdown. The default renderer (`defaultAiChatMarkdownRenderer`) is safe: raw HTML
is escaped, only `http`, `https`, `mailto` and relative links are allowed, and images are disabled.
Style the answers with the `content` key of the `ui` prop of `AiChat`, for example with the design
system: `:ui="{ content: 'xds:prose' }"`.

To use another renderer, provide it under `AI_CHAT_MARKDOWN_RENDERER_KEY`:

```ts
import { AI_CHAT_MARKDOWN_RENDERER_KEY } from '@empathyco/x-components/ai-chat'

const installer = new XInstaller({
  onCreateApp: app => app.provide(AI_CHAT_MARKDOWN_RENDERER_KEY, myRenderer),
})
```

A renderer receives a block of Markdown and returns its HTML, which is put in the DOM as it is: it is
responsible for its own sanitization (for example `marked` with DOMPurify).

## Tagging

Only the click and the add to cart of a product of an answer are tracked in the frontend:

- The agent builds the tagging URLs of each product in the `promptClick` and `promptAdd2Cart` keys of
  its `tagging`.
- The `tagging` module tracks them on the standard `UserClickedAResult` and
  `UserClickedResultAddToCart` events, only when the result has them. The AI chat result schema drops
  the standard `click` and `add2cart` keys, so the same action is never tracked twice.
- The tagging of the question (the query) is done by the agent.

The project needs the `tagging` module, as for the search results.

## Demo

The `/ai-chat` route of the x-components demo (`pnpm run serve:demo`) talks to the real agent of the
platform adapter, with a form to change the instance, the `lang` and more `pivots`. The products of
the answers are rendered with a demo result card in the `#result` slot, and the A2UI catalog gets an
extra `Row` component through the `a2ui` prop.
