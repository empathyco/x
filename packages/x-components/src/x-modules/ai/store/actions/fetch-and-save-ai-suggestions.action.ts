import type { AiSuggestionQuery } from '@empathyco/x-types'
import type { AiActionContext, AiXStoreModule } from '../types'
import { XPlugin } from '../../../../plugins'
import { isAbortError } from '../utils'

interface AnswerData {
  queries?: AiSuggestionQuery[]
}

/**
 * Default implementation for the {@link AiActions.fetchAndSaveAiSuggestions}.
 *
 * @param _ - The {@link https://vuex.vuejs.org/guide/actions.html | context} of the actions,
 * provided by Vuex.
 * @param request - The AI request to make.
 * @returns The AI response.
 * @public
 */
export const fetchAndSaveAiSuggestions: AiXStoreModule['actions']['fetchAndSaveAiSuggestions'] =
  async ({ commit }, request) => {
    if (!request) {
      return
    }
    commit('setSuggestionsStatus', 'loading')

    return XPlugin.adapter
      .aiSuggestions(request)
      .then(({ body, status }) => {
        if (status !== 200 || !body) {
          throw new Error(`AI suggestions request failed with status ${status}`)
        }
        readAnswer(body.getReader(), commit)
      })
      .catch(error => {
        handleError(error, commit)
      })
  }

/**
 * Sets the suggestions status to `error` and logs the error, unless the request was aborted by a
 * newer one.
 *
 * @param error - The error thrown by the request or while reading the response.
 * @param commit - The commit function of the actions context.
 */
function handleError(error: unknown, commit: AiActionContext['commit']) {
  if (isAbortError(error)) {
    return
  }
  commit('setSuggestionsStatus', 'error')
  console.error(error)
}

function readAnswer(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  commit: AiActionContext['commit'],
): void {
  reader
    .read()
    .then(({ value, done }) => {
      if (done) {
        commit('setSuggestionsStatus', 'success')
        return
      }

      const result = new TextDecoder().decode(value, { stream: true })
      const parts = result.split('\n\n')
      for (const part of parts) {
        const lines = part.split('\n')

        for (const line of lines) {
          // line.length check to avoid event lines or empty lines
          if (line.length <= 5 || line.startsWith('event:')) continue

          const raw = line.startsWith('data:') ? line.slice(5).trim() : line.trim()
          const data = JSON.parse(raw) as AnswerData

          if (data.queries) {
            commit('setQueries', data.queries)
          }
        }
      }
      readAnswer(reader, commit)
    })
    .catch(error => {
      handleError(error, commit)
    })
}
