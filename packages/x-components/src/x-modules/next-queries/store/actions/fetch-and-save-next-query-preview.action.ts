import type { NextQueriesXStoreModule } from '../types'

export const fetchAndSaveNextQueryPreview: NextQueriesXStoreModule['actions']['fetchAndSaveNextQueryPreview'] =
  async ({ dispatch, commit }, { query, location }) => {
    commit('setResultsPreviewStatus', { query, status: 'loading' })
    return dispatch('fetchNextQueryPreview', { query, location })
      .then(response => {
        if (response) {
          commit('setResultsPreview', {
            [query]: {
              query,
              totalResults: response.totalResults,
              items: response.results,
            },
          })
        }
        commit('setResultsPreviewStatus', { query, status: 'success' })
      })
      .catch(error => {
        console.error(error)
        commit('setResultsPreviewStatus', { query, status: 'error' })
      })
  }
