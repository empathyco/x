import type { PlatformResultSource } from '@empathyco/x-adapter-platform'
import type { AiChatFollowup } from '@empathyco/x-types'
import { AI_CHAT_A2UI_CATALOG_ID } from '@x/x-modules/ai-chat'

/**
 * Deterministic fixtures of the mock AG-UI agent of the demo. Every scenario is a list of AG-UI
 * events, as the real agent streams them. The question decides the scenario (see
 * {@link getMockScenario}), so the demo always answers the same to the same question.
 */

/** An AG-UI event of a fixture: the `type` and its fields. */
export type MockAgUiEvent = { type: string } & Record<string, unknown>

/** The context of a run: the ids that the events of a scenario use. */
export interface MockRunContext {
  threadId: string
  runId: string
  /** The question of the user. */
  question: string
}

/** A scenario of the mock agent. */
export interface MockScenario {
  /** The name of the scenario, shown in the demo. */
  name: string
  /** A question that triggers it. */
  example: string
  /** Whether a question triggers this scenario. */
  matches: (question: string) => boolean
  /** The events of the run. */
  events: (context: MockRunContext) => MockAgUiEvent[]
}

/**
 * Creates a product as the search API sends it (an item of `catalog.content`), with the
 * `promptClick` / `promptAdd2Cart` tagging the agent builds for the AI chat.
 *
 * @param id - The id of the product.
 * @param name - The name of the product.
 * @param price - The current price.
 * @param previousPrice - The previous price, if it is on sale.
 * @returns The product.
 */
function createProduct(
  id: string,
  name: string,
  price: number,
  previousPrice?: number,
): PlatformResultSource {
  const image = `/img/test-image-${(Number(id.slice(-1)) % 2) + 1}.jpeg`
  return {
    __id: id,
    __name: name,
    __url: `https://example.com/products/${id}`,
    __images: [image],
    __prices: {
      current: { value: price },
      ...(previousPrice !== undefined && { previous: { value: previousPrice } }),
    },
    tagging: {
      promptClick: `https://tagging.example.com/ai-chat/click?productId=${id}&follow=false`,
      promptAdd2Cart: `https://tagging.example.com/ai-chat/add2cart?productId=${id}&follow=false`,
    },
  }
}

/** The products of the fixtures. */
export const mockProducts: PlatformResultSource[] = [
  createProduct('sku-1', 'Trail running shoes', 89.95, 119.95),
  createProduct('sku-2', 'Road running shoes', 99.95),
  createProduct('sku-3', 'Lightweight racing flats', 129.95),
]

/**
 * Splits a text in chunks of a few words, as the agent streams it.
 *
 * @param text - The text.
 * @returns The chunks.
 */
function toChunks(text: string): string[] {
  return (
    text.match(/\S+\s*|\s+/g)?.reduce<string[]>((chunks, word, index) => {
      if (index % 3 === 0) {
        chunks.push(word)
      } else {
        chunks[chunks.length - 1] += word
      }
      return chunks
    }, []) ?? [text]
  )
}

/**
 * The events of an assistant message with the given text, streamed in chunks.
 *
 * @param messageId - The id of the message.
 * @param text - The text.
 * @returns The events.
 */
function textMessage(messageId: string, text: string): MockAgUiEvent[] {
  return [
    { type: 'TEXT_MESSAGE_START', messageId, role: 'assistant' },
    ...toChunks(text).map(delta => ({ type: 'TEXT_MESSAGE_CONTENT', messageId, delta })),
    { type: 'TEXT_MESSAGE_END', messageId },
  ]
}

/**
 * The events of a tool call with its arguments and result.
 *
 * @param toolCallId - The id of the tool call.
 * @param toolCallName - The name of the tool.
 * @param args - The arguments of the call.
 * @param result - The result of the tool.
 * @returns The events.
 */
function toolCall(
  toolCallId: string,
  toolCallName: string,
  args: Record<string, unknown>,
  result: string,
): MockAgUiEvent[] {
  const rawArgs = JSON.stringify(args)
  const half = Math.ceil(rawArgs.length / 2)
  return [
    { type: 'TOOL_CALL_START', toolCallId, toolCallName, parentMessageId: `${toolCallId}-message` },
    { type: 'TOOL_CALL_ARGS', toolCallId, delta: rawArgs.slice(0, half) },
    { type: 'TOOL_CALL_ARGS', toolCallId, delta: rawArgs.slice(half) },
    { type: 'TOOL_CALL_END', toolCallId },
    {
      type: 'TOOL_CALL_RESULT',
      messageId: `${toolCallId}-result`,
      toolCallId,
      content: result,
      role: 'tool',
    },
  ]
}

/**
 * The `metadata` event the agent sends at the end of a run. The demo sets the footprint of the run
 * from it.
 *
 * @param path - The route of the run.
 * @param totalDurationMs - The duration of the run.
 * @param total - The tokens of the run.
 * @param extra - Other fields of the event, as the `products` of the temporary transport.
 * @returns The event.
 */
function metadata(
  path: string,
  totalDurationMs: number,
  total: number,
  extra: Record<string, unknown> = {},
): MockAgUiEvent {
  return {
    type: 'CUSTOM',
    name: 'metadata',
    value: { ...extra, path, totalDurationMs, tokensUsed: { total } },
  }
}

/**
 * The `ACTIVITY_SNAPSHOT` of an A2UI surface with a `Row` of `Result` nodes. `Row` is not in the
 * default catalog: the demo adds it through the `a2ui` prop of `AiChat`.
 *
 * @param messageId - The id of the activity message.
 * @param products - The products of the surface.
 * @returns The event.
 */
function productsSurface(messageId: string, products: PlatformResultSource[]): MockAgUiEvent {
  const surfaceId = `${messageId}-surface`
  return {
    type: 'ACTIVITY_SNAPSHOT',
    messageId,
    activityType: 'a2ui-surface',
    content: {
      operations: [
        { version: 'v0.9', createSurface: { surfaceId, catalogId: AI_CHAT_A2UI_CATALOG_ID } },
        {
          version: 'v0.9',
          updateComponents: {
            surfaceId,
            components: [
              {
                id: 'root',
                component: 'Row',
                children: { componentId: 'product', path: '/products' },
              },
              { id: 'product', component: 'Result', result: { path: '.' } },
            ],
          },
        },
        { version: 'v0.9', updateDataModel: { surfaceId, path: '/products', value: products } },
      ],
    },
  }
}

/** The scenarios of the mock agent, by priority. The last one matches any question. */
export const mockScenarios: MockScenario[] = [
  {
    name: 'Error',
    example: 'Show me an error',
    matches: question => /error|fail/i.test(question),
    events: ({ threadId, runId }) => [
      { type: 'RUN_STARTED', threadId, runId },
      ...toolCall(`${runId}-tool-1`, 'catalog_search', { query: 'error' }, 'Timeout'),
      { type: 'RUN_ERROR', message: 'The mock agent failed on purpose.', code: 'MOCK_ERROR' },
    ],
  },
  {
    name: 'Text',
    example: 'Hello!',
    matches: question => /^\s*(?:hello|hi|hey)\b/i.test(question),
    events: ({ threadId, runId }) => [
      { type: 'RUN_STARTED', threadId, runId },
      ...textMessage(
        `${runId}-answer`,
        'Hi! I am the **mock agent** of the demo. Ask me for *running shoes*, for an error, or ' +
          'for the products of the temporary transport.',
      ),
      metadata('fast', 420, 85),
      { type: 'RUN_FINISHED', threadId, runId },
    ],
  },
  {
    name: 'Product fences (temporary transport)',
    example: 'Products as a fence',
    matches: question => /fence|sku/i.test(question),
    events: ({ threadId, runId }) => [
      { type: 'RUN_STARTED', threadId, runId },
      ...toolCall(`${runId}-tool-1`, 'catalog_search', { query: 'running shoes' }, '3 products'),
      ...textMessage(
        `${runId}-answer`,
        'Until the agent sends A2UI, it lists the products in a `products` fence, one SKU per ' +
          'line:\n\n```products\nsku-1\nsku-2\nsku-3\n```\n\nThe temporary transport of the ' +
          'module (ENG-2779) will render them with the result card.',
      ),
      metadata('agent', 1830, 640, { products: mockProducts }),
      { type: 'RUN_FINISHED', threadId, runId },
    ],
  },
  {
    name: 'Tool calls, answer and A2UI products',
    example: 'I need running shoes',
    matches: () => true,
    events: ({ threadId, runId, question }) => [
      { type: 'RUN_STARTED', threadId, runId },
      ...toolCall(
        `${runId}-tool-1`,
        'docs_search',
        { query: 'running shoes guide' },
        '2 documents',
      ),
      ...toolCall(`${runId}-tool-2`, 'catalog_search', { query: question }, '3 products'),
      ...textMessage(
        `${runId}-answer`,
        '### Running shoes\n\nThese are the best options for you:\n\n' +
          '- **Trail running shoes**: grip for any terrain, now on sale.\n' +
          '- **Road running shoes**: cushioned, for long distances.\n' +
          '- **Lightweight racing flats**: for race day.\n\n' +
          'See the [size guide](https://example.com/size-guide).',
      ),
      productsSurface(`${runId}-products`, mockProducts),
      ...textMessage(`${runId}-closing`, 'Do you want me to compare them?'),
      metadata('agent', 2450, 1280),
      { type: 'RUN_FINISHED', threadId, runId },
    ],
  },
]

/**
 * Gets the scenario of a question.
 *
 * @param question - The question of the user.
 * @returns The first scenario that matches it.
 */
export function getMockScenario(question: string): MockScenario {
  return mockScenarios.find(scenario => scenario.matches(question))!
}

/** The follow-ups of the mock agent: one per scenario. */
export const mockFollowups: AiChatFollowup[] = [
  { label: 'Compare them', prompt: 'Compare the running shoes' },
  { label: 'Say hello', prompt: 'Hello!' },
  { label: 'Products as a fence', prompt: 'Show the products as a fence' },
  { label: 'Fail', prompt: 'Show me an error' },
]
