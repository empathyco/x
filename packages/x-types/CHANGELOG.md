# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [12.0.0](https://github.com/empathyco/x/compare/%40empathyco%2Fx-types%4011.22.1...%40empathyco%2Fx-types%4012.0.0) (2026-12-14)

### ⚠ BREAKING CHANGES

* the display and tooling tagging is removed.
  - x-types: `SearchResponse.displayTagging`, `BrowseResponse.displayBrowseTagging`,
    `AiSuggestionSearchTagging.display/displayClick`, `AiSuggestionTagging`,
    `AiQuestion.tagging`, `RelatedPrompt.toolingDisplayTagging/tagging/relatedPromptNextQueries`
    and `RelatedPromptNextQuery` are removed.
  - x-adapter-platform: `getDisplayTaggingInfoFromUrl`, `nextQueriesRelatedPromptsSchema`
    and the display/tooling fields of the platform models are removed.
  - x-components: the `DisplayEmitter` component, the `useEmitDisplayEvent` composable,
    the `TrackableElementDisplayed` event, the `DisplayWireMetadata` type, the display
    and tooling tagging wires, the `displayTagging`/`displayBrowseTagging`/AI `tagging`/
    `toolingTaggingInfo` state and the `toolingDisplayTagging`/`toolingAdd2CartTagging`
    props of `DisplayClickProvider` are removed.

### Features

* decommission tooling tagging (ENG-2950) (#2251) ([f0890ef](https://github.com/empathyco/x/commit/f0890efb58e6d2cc10dd5f0a71d58f66879111dd))


## [11.22.1](https://github.com/empathyco/x/compare/%40empathyco%2Fx-types%4011.22.0...%40empathyco%2Fx-types%4011.22.1) (2026-12-10)

### Others

* **deps:** update dependency vite-plugin-dts to v5 (#2111) ([4bf63fd](https://github.com/empathyco/x/commit/4bf63fde737693b77d71c8c91c4bfc97c3558f69))


## [11.22.0](https://github.com/empathyco/x/compare/%40empathyco%2Fx-types%4011.21.0...%40empathyco%2Fx-types%4011.22.0) (2026-12-10)

### Features

* **components:** add the ResultLabels component (ENG-2922) (#2242) ([0c02f14](https://github.com/empathyco/x/commit/0c02f1452876e03af916bccc15c84246a8c47cd3))


## [11.21.0](https://github.com/empathyco/x/compare/%40empathyco%2Fx-types%4011.20.1...%40empathyco%2Fx-types%4011.21.0) (2026-12-10)

### Features

* **x-types:** add the result label model (ENG-2921) (#2241) ([9514a16](https://github.com/empathyco/x/commit/9514a169053c325a27bd8e24b10dbf249cd9fc5c))


## [11.20.1](https://github.com/empathyco/x/compare/@empathyco/x-types@11.20.0...@empathyco/x-types@11.20.1) (2026-12-10)

**Note:** Version bump only for package @empathyco/x-types





## [11.20.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.19.0...@empathyco/x-types@11.20.0) (2026-12-02)

**Note:** Version bump only for package @empathyco/x-types





## [11.19.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.18.0...@empathyco/x-types@11.19.0) (2026-12-02)

### Features

* **ai-chat:** add the AI chat x-module on top of the AG-UI client (ENG-2772) (#2227)


## [11.18.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.17.0...@empathyco/x-types@11.18.0) (2026-12-01)

**Note:** Version bump only for package @empathyco/x-types





## [11.17.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.16.0...@empathyco/x-types@11.17.0) (2026-12-01)

### Features

* **ai-chat:** add the AI chat models and adapter endpoints (ENG-2770) (#2225)


## [11.16.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.15.0...@empathyco/x-types@11.16.0) (2026-12-01)

**Note:** Version bump only for package @empathyco/x-types





## [11.15.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.14.0...@empathyco/x-types@11.15.0) (2026-11-30)

**Note:** Version bump only for package @empathyco/x-types





## [11.14.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.13.0...@empathyco/x-types@11.14.0) (2026-11-30)

**Note:** Version bump only for package @empathyco/x-types





## [11.13.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.12.0...@empathyco/x-types@11.13.0) (2026-11-30)

**Note:** Version bump only for package @empathyco/x-types





## [11.12.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.11.0...@empathyco/x-types@11.12.0) (2026-11-30)

**Note:** Version bump only for package @empathyco/x-types





## [11.11.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.10.0...@empathyco/x-types@11.11.0) (2026-11-26)

**Note:** Version bump only for package @empathyco/x-types





## [11.10.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.9.0...@empathyco/x-types@11.10.0) (2026-11-26)

**Note:** Version bump only for package @empathyco/x-types





## [11.9.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.8.0...@empathyco/x-types@11.9.0) (2026-11-25)

**Note:** Version bump only for package @empathyco/x-types





## [11.8.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.7.0...@empathyco/x-types@11.8.0) (2026-11-25)

**Note:** Version bump only for package @empathyco/x-types





## [11.7.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.6.0...@empathyco/x-types@11.7.0) (2026-11-25)

**Note:** Version bump only for package @empathyco/x-types





## [11.6.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.5.0...@empathyco/x-types@11.6.0) (2026-11-24)

**Note:** Version bump only for package @empathyco/x-types





## [11.5.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.4.0...@empathyco/x-types@11.5.0) (2026-11-24)

**Note:** Version bump only for package @empathyco/x-types





## [11.4.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.3.0...@empathyco/x-types@11.4.0) (2026-11-23)

**Note:** Version bump only for package @empathyco/x-types





## [11.3.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.2.0...@empathyco/x-types@11.3.0) (2026-11-23)

**Note:** Version bump only for package @empathyco/x-types





## [11.2.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.1.0...@empathyco/x-types@11.2.0) (2026-11-23)

**Note:** Version bump only for package @empathyco/x-types





## [11.1.0](https://github.com/empathyco/x/compare/@empathyco/x-types@11.0.6...@empathyco/x-types@11.1.0) (2026-11-23)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [11.0.6](https://github.com/empathyco/x/compare/@empathyco/x-types@11.0.5...@empathyco/x-types@11.0.6) (2026-11-13)

**Note:** Version bump only for package @empathyco/x-types





## [11.0.5](https://github.com/empathyco/x/compare/@empathyco/x-types@11.0.4...@empathyco/x-types@11.0.5) (2026-11-12)

**Note:** Version bump only for package @empathyco/x-types





## [11.0.4](https://github.com/empathyco/x/compare/@empathyco/x-types@11.0.3...@empathyco/x-types@11.0.4) (2026-11-10)

**Note:** Version bump only for package @empathyco/x-types





## [11.0.3](https://github.com/empathyco/x/compare/@empathyco/x-types@11.0.2...@empathyco/x-types@11.0.3) (2026-11-09)

**Note:** Version bump only for package @empathyco/x-types





## [11.0.2](https://github.com/empathyco/x/compare/@empathyco/x-types@11.0.1...@empathyco/x-types@11.0.2) (2026-11-05)

**Note:** Version bump only for package @empathyco/x-types





## [11.0.1](https://github.com/empathyco/x/compare/@empathyco/x-types@11.0.0...@empathyco/x-types@11.0.1) (2026-11-03)

**Note:** Version bump only for package @empathyco/x-types





## [11.0.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.11.0...@empathyco/x-types@11.0.0) (2026-10-13)

### ⚠ BREAKING CHANGES

* Remove query tagging requests for each query suggestion.
Remove UserClickedAResult and UserClickedResultAddToCart when the user clicks on an ai carousel result.
Remove the tagging field from PlatformAiSuggestionSearch and AiSuggestionSearch types.

### Features

* track query tagging when ai-carousel is displayed in no-results… (#2179)


## [10.11.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.10.0...@empathyco/x-types@10.11.0) (2026-10-02)

### Features

* add new Slider facet type (#2168)


## [10.10.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.9.0...@empathyco/x-types@10.10.0) (2026-09-28)

### Features

* add filters params to UserBrowsedToCategory (#2176)


## [10.9.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.8.1...@empathyco/x-types@10.9.0) (2026-08-28)

### Features

* **skills:** add basic agent skills (skills-npm convention) to all publishable packages (#2164)


## [10.8.1](https://github.com/empathyco/x/compare/@empathyco/x-types@10.8.0...@empathyco/x-types@10.8.1) (2026-08-25)

**Note:** Version bump only for package @empathyco/x-types





## [10.8.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.7.0...@empathyco/x-types@10.8.0) (2026-08-25)

### Features

* **facets:** add Boolean facet type (#2157)


## [10.7.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.6.0...@empathyco/x-types@10.7.0) (2026-07-17)

### Features

* **vendor:** vendor banner events (#2140)


## [10.6.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.5.0...@empathyco/x-types@10.6.0) (2026-07-13)

### Features

* **vendor:** add support for vendor results (#2126)


## [10.5.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.4.1...@empathyco/x-types@10.5.0) (2026-07-07)

### Features

* create browse module (#2128)


## [10.4.1](https://github.com/empathyco/x/compare/@empathyco/x-types@10.4.0...@empathyco/x-types@10.4.1) (2026-07-01)

**Note:** Version bump only for package @empathyco/x-types





## [10.4.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.3.2...@empathyco/x-types@10.4.0) (2026-06-30)

### Features

* implement browse endpoint adapter (#2125)


## [10.3.2](https://github.com/empathyco/x/compare/@empathyco/x-types@10.3.1...@empathyco/x-types@10.3.2) (2026-05-25)

**Note:** Version bump only for package @empathyco/x-types





## [10.3.1](https://github.com/empathyco/x/compare/@empathyco/x-types@10.3.0...@empathyco/x-types@10.3.1) (2026-05-21)

**Note:** Version bump only for package @empathyco/x-types





## [10.3.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.2.2...@empathyco/x-types@10.3.0) (2026-05-21)

### Features

* allow empty prices (#2108)


## [10.2.2](https://github.com/empathyco/x/compare/@empathyco/x-types@10.2.1...@empathyco/x-types@10.2.2) (2026-05-18)

**Note:** Version bump only for package @empathyco/x-types





## [10.2.1](https://github.com/empathyco/x/compare/@empathyco/x-types@10.2.0...@empathyco/x-types@10.2.1) (2026-05-07)

**Note:** Version bump only for package @empathyco/x-types





## [10.2.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.4...@empathyco/x-types@10.2.0) (2026-05-05)

### Features

* add excluded result IDs support in AI suggestions module


## [10.1.4](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.3...@empathyco/x-types@10.1.4) (2026-04-20)

**Note:** Version bump only for package @empathyco/x-types





## [10.1.3](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.2...@empathyco/x-types@10.1.3) (2026-04-17)

**Note:** Version bump only for package @empathyco/x-types





## [10.1.2](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.1...@empathyco/x-types@10.1.2) (2026-04-14)

**Note:** Version bump only for package @empathyco/x-types





## [10.1.1](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0...@empathyco/x-types@10.1.1) (2026-04-14)

**Note:** Version bump only for package @empathyco/x-types





## [10.1.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.53...@empathyco/x-types@10.1.0) (2026-04-13)

**Note:** Version bump only for package @empathyco/x-types





## [10.1.0-alpha.53](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.52...@empathyco/x-types@10.1.0-alpha.53) (2026-04-06)

**Note:** Version bump only for package @empathyco/x-types





## [10.1.0-alpha.52](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.51...@empathyco/x-types@10.1.0-alpha.52) (2026-03-24)

### Bug Fixes

* **result-price:** make futureValue optional (#1827)


## [10.1.0-alpha.51](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.50...@empathyco/x-types@10.1.0-alpha.51) (2026-03-17)

**Note:** Version bump only for package @empathyco/x-types





## 10.1.0-alpha.50 (2026-03-16)

**Note:** Version bump only for package @empathyco/x-types





## 10.1.0-alpha.49 (2026-03-13)

* Make `eslint-config` & `prettier` great again (#2049) ([6f6ca7e](https://github.com/empathyco/x/commit/6f6ca7e)), closes [#2049](https://github.com/empathyco/x/issues/2049)





## 10.1.0-alpha.48 (2026-03-09)

- feat(deep-merge-storage-service): clean up deep-merge and storage-service deps and side effects (#20 ([668130c](https://github.com/empathyco/x/commit/668130c)), closes [#2048](https://github.com/empathyco/x/issues/2048)

## 10.1.0-alpha.47 (2026-03-05)

**Note:** Version bump only for package @empathyco/x-types

## 10.1.0-alpha.46 (2026-03-04)

**Note:** Version bump only for package @empathyco/x-types

## 10.1.0-alpha.45 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-types

## 10.1.0-alpha.44 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-types

## 10.1.0-alpha.43 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-types

## 10.1.0-alpha.42 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-types

## 10.1.0-alpha.41 (2026-03-02)

**Note:** Version bump only for package @empathyco/x-types

## 10.1.0-alpha.40 (2026-03-02)

- feat: migrate from Jest to Vitest and add custom assertion utilities ([d0474ba](https://github.com/empathyco/x/commit/d0474ba))
- feat: remove unused dependencies from package.json and pnpm-lock.yaml ([8e69b5d](https://github.com/empathyco/x/commit/8e69b5d))

## 10.1.0-alpha.39 (2026-02-27)

- feat: remove Cypress-related configurations and tests ([67ec01d](https://github.com/empathyco/x/commit/67ec01d))

## 10.1.0-alpha.38 (2026-02-25)

- chore(deps): update all non-major dependencies (#1976) ([1a54734](https://github.com/empathyco/x/commit/1a54734)), closes [#1976](https://github.com/empathyco/x/issues/1976)
- refactor: fix type issues ([74216e4](https://github.com/empathyco/x/commit/74216e4))

## 10.1.0-alpha.37 (2026-02-11)

- chore(deps): pin dependency vite-plugin-dts to 4.5.4 (#1978) ([605f13f](https://github.com/empathyco/x/commit/605f13f)), closes [#1978](https://github.com/empathyco/x/issues/1978)

## 10.1.0-alpha.36 (2026-02-11)

- feat: migrate to Vite x-types and x-archetype-utils packages (#1949) ([730686f](https://github.com/empathyco/x/commit/730686f)), closes [#1949](https://github.com/empathyco/x/issues/1949)

## 10.1.0-alpha.35 (2026-01-29)

- chore(deps): update all non-major dependencies (#1957) ([41a8824](https://github.com/empathyco/x/commit/41a8824)), closes [#1957](https://github.com/empathyco/x/issues/1957)

## 10.1.0-alpha.34 (2026-01-07)

- chore(deps): update all non-major dependencies (#1937) ([e8054f1](https://github.com/empathyco/x/commit/e8054f1)), closes [#1937](https://github.com/empathyco/x/issues/1937)

## 10.1.0-alpha.33 (2025-12-17)

- chore: upgrade Typescript related deps (#1948) ([19dbdd7](https://github.com/empathyco/x/commit/19dbdd7)), closes [#1948](https://github.com/empathyco/x/issues/1948)

## 10.1.0-alpha.32 (2025-11-20)

- feat: add standalone facets endpoint and module foundation (#1928) ([b3109e5](https://github.com/empathyco/x/commit/b3109e5)), closes [#1928](https://github.com/empathyco/x/issues/1928)

## 10.1.0-alpha.31 (2025-11-03)

- feat(ai): add aiSummarize endpoint and integrate with ai-overview (#1915) ([3423237](https://github.com/empathyco/x/commit/3423237)), closes [#1915](https://github.com/empathyco/x/issues/1915)

## 10.1.0-alpha.30 (2025-10-15)

- feat(AiOverview): add selected filters to requests ([2a6a446](https://github.com/empathyco/x/commit/2a6a446))

## 10.1.0-alpha.29 (2025-10-02)

- feat(AiOverview): add origin field to the store module (#1893) ([355ace6](https://github.com/empathyco/x/commit/355ace6)), closes [#1893](https://github.com/empathyco/x/issues/1893)

## 10.1.0-alpha.28 (2025-09-24)

- feat(AiOverview): handle query tagging for suggested queries (#1887) ([8b47df6](https://github.com/empathyco/x/commit/8b47df6)), closes [#1887](https://github.com/empathyco/x/issues/1887)

## 10.1.0-alpha.27 (2025-09-23)

- Add tagging to ai overview search queries (#1882) ([4a7b9fc](https://github.com/empathyco/x/commit/4a7b9fc)), closes [#1882](https://github.com/empathyco/x/issues/1882)

## 10.1.0-alpha.26 (2025-09-11)

- feat(AiOverview): add display tagging ([73aa630](https://github.com/empathyco/x/commit/73aa630))

## 10.1.0-alpha.25 (2025-09-09)

- chore: adapt AiSuggestionsSearchResponse type ([8fd6215](https://github.com/empathyco/x/commit/8fd6215))
- feat(ai): add numFound property to the response of suggestionSearch ([d0118ae](https://github.com/empathyco/x/commit/d0118ae))

## 10.1.0-alpha.24 (2025-09-03)

- refactor(ai): fetchAndSave for both requests ([5d2a355](https://github.com/empathyco/x/commit/5d2a355))
- feat(ai): add AiSuggestionQuery model ([6df871d](https://github.com/empathyco/x/commit/6df871d))

## 10.1.0-alpha.23 (2025-09-02)

- chore: core refactor ([5f6c03a](https://github.com/empathyco/x/commit/5f6c03a))
- chore: fix linter issues ([5018b7c](https://github.com/empathyco/x/commit/5018b7c))
- chore: pr review ([8d9dded](https://github.com/empathyco/x/commit/8d9dded))
- chore: pr review ([eacfeeb](https://github.com/empathyco/x/commit/eacfeeb))
- feat: add ai suggestions request type ([9d92ae7](https://github.com/empathyco/x/commit/9d92ae7))
- feat(x-adapter): create streamHttpClient function ([991fe3c](https://github.com/empathyco/x/commit/991fe3c))

## 10.1.0-alpha.22 (2025-09-01)

- fix: avoid unnecessary export ([9322cd1](https://github.com/empathyco/x/commit/9322cd1))
- fix: improve schemas ([da24f29](https://github.com/empathyco/x/commit/da24f29))
- fix: make lang as part of the extraParams ([d29499d](https://github.com/empathyco/x/commit/d29499d))
- fix: replace items by suggestion in internal model ([10ddccc](https://github.com/empathyco/x/commit/10ddccc))
- fix(Result): infinite loop regression ([9b4712b](https://github.com/empathyco/x/commit/9b4712b))
- fix(Result): infinite loop regression ([6ad37b0](https://github.com/empathyco/x/commit/6ad37b0))
- refactor(suggestions-search): rename ([3ffe0b0](https://github.com/empathyco/x/commit/3ffe0b0))
- refactor(types): barrels ([315c81f](https://github.com/empathyco/x/commit/315c81f))
- feat(x-platform-adapter): overview-suggestions-search ([ac379da](https://github.com/empathyco/x/commit/ac379da))

## 10.1.0-alpha.21 (2025-08-21)

- docs(ai): models ([d9f6ef9](https://github.com/empathyco/x/commit/d9f6ef9))

## 10.1.0-alpha.20 (2025-08-19)

- feat(ai): add aiTasks on XComponentsAdapter ([79f0a55](https://github.com/empathyco/x/commit/79f0a55))
- feat(ai): implement tasks endpoint ([082153e](https://github.com/empathyco/x/commit/082153e))
- feat(platform-adapter): add questions v1 endpoint ([63323d3](https://github.com/empathyco/x/commit/63323d3))
- refactor(ai): rename interface for consistent naming ([29a868a](https://github.com/empathyco/x/commit/29a868a))
- refactor(ai): rename interface for consistent naming ([3633c86](https://github.com/empathyco/x/commit/3633c86))

## 10.1.0-alpha.19 (2025-08-18)

- feat(ai): initial ai overview skeleton ([7cd260b](https://github.com/empathyco/x/commit/7cd260b))

## 10.1.0-alpha.18 (2025-08-12)

**Note:** Version bump only for package @empathyco/x-types

## 10.1.0-alpha.17 (2025-08-06)

- chore(deps): update jest to 29 ([ad31210](https://github.com/empathyco/x/commit/ad31210))

## 10.1.0-alpha.16 (2025-07-16)

- chore(deps): upgrade typescript to version 5.8.3 ([e334a69](https://github.com/empathyco/x/commit/e334a69))

## 10.1.0-alpha.15 (2025-06-26)

- chore(deps): bump high confidence packages (#1810) ([892f1b2](https://github.com/empathyco/x/commit/892f1b2)), closes [#1810](https://github.com/empathyco/x/issues/1810)

## 10.1.0-alpha.14 (2025-06-06)

**Note:** Version bump only for package @empathyco/x-types

## [10.1.0-alpha.13](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.12...@empathyco/x-types@10.1.0-alpha.13) (2025-05-20)

### Features

- add suggestionImageUrl as new field in the related-prompts response (#1786) ([2be35ac](https://github.com/empathyco/x/commit/2be35acc10ef17ae6a21fa2815506ba077a75a6b))

## [10.1.0-alpha.12](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.11...@empathyco/x-types@10.1.0-alpha.12) (2025-04-14)

**Note:** Version bump only for package @empathyco/x-types

## [10.1.0-alpha.11](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.10...@empathyco/x-types@10.1.0-alpha.11) (2025-03-19)

**Note:** Version bump only for package @empathyco/x-types

## [10.1.0-alpha.10](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.9...@empathyco/x-types@10.1.0-alpha.10) (2025-02-28)

### Features

- refactor RPs types and send toolingDisplayClick when a prompt is selected (#1715) ([eefb327](https://github.com/empathyco/x/commit/eefb327445a07e1dd63db779d4948f78257ee67b))

## [10.1.0-alpha.9](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.8...@empathyco/x-types@10.1.0-alpha.9) (2025-02-26)

### Code Refactoring

- related prompts type (#1714) ([13a1940](https://github.com/empathyco/x/commit/13a1940ddd5d455a64b68d519b9857677b746887))

## [10.1.0-alpha.8](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.7...@empathyco/x-types@10.1.0-alpha.8) (2025-02-17)

### Features

- related-prompts tooling tagging (#1703) ([24df720](https://github.com/empathyco/x/commit/24df7200df5de76a7530e24953367dd09f683fdc))

## [10.1.0-alpha.7](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.6...@empathyco/x-types@10.1.0-alpha.7) (2025-01-22)

**Note:** Version bump only for package @empathyco/x-types

## [10.1.0-alpha.6](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.5...@empathyco/x-types@10.1.0-alpha.6) (2024-11-25)

**Note:** Version bump only for package @empathyco/x-types

## [10.1.0-alpha.5](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.4...@empathyco/x-types@10.1.0-alpha.5) (2024-10-31)

### Features

- add stats to search response (#1648) ([0fdf5b4](https://github.com/empathyco/x/commit/0fdf5b4030a90da6ec7b4d30d667c08afeb5a80d))

## [10.1.0-alpha.4](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.3...@empathyco/x-types@10.1.0-alpha.4) (2024-10-28)

### Features

- add types for related prompts (#1640) ([9822c28](https://github.com/empathyco/x/commit/9822c285410f6d308a8a0e43f47e951b052592a2))

## [10.1.0-alpha.3](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.2...@empathyco/x-types@10.1.0-alpha.3) (2024-05-03)

**Note:** Version bump only for package @empathyco/x-types

## [10.1.0-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.1...@empathyco/x-types@10.1.0-alpha.2) (2024-02-05)

**Note:** Version bump only for package @empathyco/x-types

## [10.1.0-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-types@10.1.0-alpha.0...@empathyco/x-types@10.1.0-alpha.1) (2024-01-12)

### Features

- **search:** handle display tagging from search response (#1388) ([b6b5d86](https://github.com/empathyco/x/commit/b6b5d8657947b8510f9d23530d709e757e5e3ecf))

## [10.1.0-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.3-alpha.1...@empathyco/x-types@10.1.0-alpha.0) (2024-01-11)

### Features

- update to rollup 4 (#1370) ([a5c471b](https://github.com/empathyco/x/commit/a5c471b7d139393b7c2c0dffd88973029f2ced31))

## [10.0.3-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.3-alpha.0...@empathyco/x-types@10.0.3-alpha.1) (2023-12-27)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.3-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.2...@empathyco/x-types@10.0.3-alpha.0) (2023-11-29)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.2](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.2-alpha.0...@empathyco/x-types@10.0.2) (2023-11-24)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.2-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.1-alpha.0...@empathyco/x-types@10.0.2-alpha.0) (2023-11-22)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.1](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.1-alpha.0...@empathyco/x-types@10.0.1) (2023-11-21)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.1-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.75...@empathyco/x-types@10.0.1-alpha.0) (2023-10-24)

**Note:** Version bump only for package @empathyco/x-types

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [10.0.0](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.75...@empathyco/x-types@10.0.0) (2023-10-23)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.75](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.74...@empathyco/x-types@10.0.0-alpha.75) (2023-10-11)

### Features

- filters in history queries [(#1315)](https://github.com/empathyco/x/pull/1315)

## [10.0.0-alpha.74](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.73...@empathyco/x-types@10.0.0-alpha.74) (2023-10-04)

### Features

- **experience-controls:** experience controls module and adapter [(#1307)](https://github.com/empathyco/x/pull/1307)

## [10.0.0-alpha.73](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.72...@empathyco/x-types@10.0.0-alpha.73) (2023-09-18)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.72](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.71...@empathyco/x-types@10.0.0-alpha.72) (2023-08-02)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.71](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.70...@empathyco/x-types@10.0.0-alpha.71) (2023-06-27)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.70](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.69...@empathyco/x-types@10.0.0-alpha.70) (2023-06-07)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.69](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.68...@empathyco/x-types@10.0.0-alpha.69) (2023-06-06)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.68](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.67...@empathyco/x-types@10.0.0-alpha.68) (2023-05-30)

### Features

- **platform-adapter:** add semantic queries to platform adapter [(#1212)](https://github.com/empathyco/x/pull/1212)

## [10.0.0-alpha.67](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.66...@empathyco/x-types@10.0.0-alpha.67) (2023-05-11)

### ⚠ BREAKING CHANGES

- **deps:** minimum node version required is 18.
- **deps:** minimum version required is node v18

### Others

- **deps:** update node to 18 [(#1196)](https://github.com/empathyco/x/pull/1196)
- **deps:** update node to v18 [(#1175)](https://github.com/empathyco/x/pull/1175)

## [10.0.0-alpha.66](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.65...@empathyco/x-types@10.0.0-alpha.66) (2023-05-03)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.65](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.64...@empathyco/x-types@10.0.0-alpha.65) (2023-05-03)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.64](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.63...@empathyco/x-types@10.0.0-alpha.64) (2023-05-03)

### Features

- Adapt Result mapping according to new API standard [(#1039)](https://github.com/empathyco/x/pull/1039)

## [10.0.0-alpha.63](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.62...@empathyco/x-types@10.0.0-alpha.63) (2023-04-12)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.62](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.61...@empathyco/x-types@10.0.0-alpha.62) (2023-03-07)

### Bug Fixes

- **deps:** remove `only-allow` pnpm [(#1097)](https://github.com/empathyco/x/pull/1097)

## [10.0.0-alpha.61](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.60...@empathyco/x-types@10.0.0-alpha.61) (2023-02-27)

### Features

- **banner:** add support without title and no clickable [(#1069)](https://github.com/empathyco/x/pull/1069)

## [10.0.0-alpha.60](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.59...@empathyco/x-types@10.0.0-alpha.60) (2023-02-08)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.59](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.58...@empathyco/x-types@10.0.0-alpha.59) (2023-02-07)

### Continuous Integration

- migrate from `npm` & `lerna bootstrap` to `pnpm` [(#1047)](https://github.com/empathyco/x/pull/1047)

## [10.0.0-alpha.58](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.57...@empathyco/x-types@10.0.0-alpha.58) (2023-02-03)

### Build System

- **deps:** update deps [(#1062)](https://github.com/empathyco/x/pull/1062)

## [10.0.0-alpha.57](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.56...@empathyco/x-types@10.0.0-alpha.57) (2023-01-25)

### Build System

- **dependencies:** update `typescript` to `4.9.4` and its dependencies to their latest version
  [(#993)](https://github.com/empathyco/x/pull/993)

## [10.0.0-alpha.56](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.55...@empathyco/x-types@10.0.0-alpha.56) (2023-01-23)

### Styling

- update prettier and format code [(#1026)](https://github.com/empathyco/x/pull/1026)

## [10.0.0-alpha.55](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.54...@empathyco/x-types@10.0.0-alpha.55) (2023-01-20)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.54](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.53...@empathyco/x-types@10.0.0-alpha.54) (2023-01-18)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.53](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.52...@empathyco/x-types@10.0.0-alpha.53) (2023-01-13)

### Build System

- **deps:** update dependencies [(#1004)](https://github.com/empathyco/x/pull/1004)

## [10.0.0-alpha.52](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.51...@empathyco/x-types@10.0.0-alpha.52) (2023-01-10)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.51](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.50...@empathyco/x-types@10.0.0-alpha.51) (2023-01-06)

### Build System

- **deps:** update dependencies

## [10.0.0-alpha.50](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.49...@empathyco/x-types@10.0.0-alpha.50) (2023-01-04)

### Features

- rename `search-types` to `x-types` [(#928)](https://github.com/empathyco/x/pull/928)

## [10.0.0-alpha.49](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.48...@empathyco/x-types@10.0.0-alpha.49) (2023-01-03)

### Build System

- **deps:** update `vue` to version `2.7` [(#971)](https://github.com/empathyco/x/pull/971)

## [10.0.0-alpha.48](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.47...@empathyco/x-types@10.0.0-alpha.48) (2022-12-30)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.47](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.46...@empathyco/x-types@10.0.0-alpha.47) (2022-12-29)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.46](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.45...@empathyco/x-types@10.0.0-alpha.46) (2022-12-23)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.45](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.44...@empathyco/x-types@10.0.0-alpha.45) (2022-12-19)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.44](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.43...@empathyco/x-types@10.0.0-alpha.44) (2022-12-16)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.43](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.42...@empathyco/x-types@10.0.0-alpha.43) (2022-11-28)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.42](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.41...@empathyco/x-types@10.0.0-alpha.42) (2022-11-03)

### ⚠ BREAKING CHANGES

- **components:** `facets` are now optional in `Suggestion`.

### Features

- **components:** add filters to base-suggestions [(#758)](https://github.com/empathyco/x/pull/758)

## [10.0.0-alpha.41](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.40...@empathyco/x-types@10.0.0-alpha.41) (2022-11-02)

### Bug Fixes

- make promoted and banner position optional [(#817)](https://github.com/empathyco/x/pull/817)

## [10.0.0-alpha.40](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.39...@empathyco/x-types@10.0.0-alpha.40) (2022-10-31)

### Features

- add position on Banner and Promoted models [(#800)](https://github.com/empathyco/x/pull/800)

## [10.0.0-alpha.39](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.38...@empathyco/x-types@10.0.0-alpha.39) (2022-10-21)

### ⚠ BREAKING CHANGES

- **tagging:** `tagging` property of `Taggable` and `queryTagging` property of `SearchResponse` are
  optional.

### Features

- **tagging:** make `tagging` and `queryTagging` optional [(#797)](https://github.com/empathyco/x/pull/797)

## [10.0.0-alpha.38](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.37...@empathyco/x-types@10.0.0-alpha.38) (2022-10-14)

### Continuous Integration

- update `runners` version [(#740)](https://github.com/empathyco/x/pull/740)

## [10.0.0-alpha.37](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.36...@empathyco/x-types@10.0.0-alpha.37) (2022-09-27)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.36](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.35...@empathyco/x-types@10.0.0-alpha.36) (2022-09-16)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.35](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.34...@empathyco/x-types@10.0.0-alpha.35) (2022-09-13)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.34](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.33...@empathyco/x-types@10.0.0-alpha.34) (2022-09-09)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.33](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.32...@empathyco/x-types@10.0.0-alpha.33) (2022-08-24)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.32](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.31...@empathyco/x-types@10.0.0-alpha.32) (2022-08-19)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.31](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.30...@empathyco/x-types@10.0.0-alpha.31) (2022-08-10)

### ⚠ BREAKING CHANGES

- **result:** `Result` model properties are optional, except `id`, `modelName` and `tagging`.

### Features

- **result:** add `variants` support [(#644)](https://github.com/empathyco/x/pull/644)

## [10.0.0-alpha.30](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.29...@empathyco/x-types@10.0.0-alpha.30) (2022-08-03)

### ⚠ BREAKING CHANGES

- **facets:** Removed the `setFilter`mutation from `facets` X-Module. Use `mutateFilter` instead.
- **facets:** Modified the `HierarchicalFilter.children` Model type. Now it is an
  `Array<HierarchicalFilter>` instead of an array of ids.

### Features

- **facets:** Move filters flattening from `x-adapter-platform` to `x-components`. [(#626)](https://github.com/empathyco/x/pull/626)

## [10.0.0-alpha.29](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.28...@empathyco/x-types@10.0.0-alpha.29) (2022-07-28)

### Features

- **next-queries:** add next query preview logic [(#611)](https://github.com/empathyco/x/pull/611)

## [10.0.0-alpha.28](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.27...@empathyco/x-types@10.0.0-alpha.28) (2022-07-26)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.27](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.26...@empathyco/x-types@10.0.0-alpha.27) (2022-06-24)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.26](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.25...@empathyco/x-types@10.0.0-alpha.26) (2022-06-23)

### Bug Fixes

- Remove `@empathyco/x-platform-adapter` dependency from library code. [(#575)](https://github.com/empathyco/x/pull/575)

## [10.0.0-alpha.25](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.24...@empathyco/x-types@10.0.0-alpha.25) (2022-06-16)

### Code Refactoring

- make extra params optional [(#553)](https://github.com/empathyco/x/pull/553)

## [10.0.0-alpha.24](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.23...@empathyco/x-types@10.0.0-alpha.24) (2022-06-09)

### Bug Fixes

- fix request types

## [10.0.0-alpha.23](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.22...@empathyco/x-types@10.0.0-alpha.23) (2022-05-13)

### Features

- move `response` types to `@empathyco/x-types`

## [10.0.0-alpha.22](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.21...@empathyco/x-types@10.0.0-alpha.22) (2022-05-11)

### ⚠ BREAKING CHANGES

- Request types moved to `x-types` package. Change the imports from `x-adapter` to `x-type`.
- Removed `TaggingInfo` type. Use `TaggingRequest` from `@empathyco/x-types` instead.

### Features

- move `Request` types to `x-types` package

## [10.0.0-alpha.21](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.20...@empathyco/x-types@10.0.0-alpha.21) (2022-04-29)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.20](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.19...@empathyco/x-types@10.0.0-alpha.20) (2022-03-31)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.19](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.18...@empathyco/x-types@10.0.0-alpha.19) (2022-03-11)

### ⚠ BREAKING CHANGES

- Remove `selected` and `previous` logic from related tags.
- Remove `EmpathyRequestRelatedTagsQueryMapper`.

### Features

- move related tags concatenation logic [(#365)](https://github.com/empathyco/x/pull/365)

## [10.0.0-alpha.18](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.17...@empathyco/x-types@10.0.0-alpha.18) (2022-03-08)

### Features

- update typescript

## [10.0.0-alpha.17](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.16...@empathyco/x-types@10.0.0-alpha.17) (2022-02-28)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.16](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.15...@empathyco/x-types@10.0.0-alpha.16) (2022-02-17)

### Features

- **design-system:** add `curated` modifier to the `suggestion`

## [10.0.0-alpha.15](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.14...@empathyco/x-types@10.0.0-alpha.15) (2022-02-08)

### Build System

- Fix colors.js dependency issue

### Continuous Integration

- update rollup and plugins version

## [10.0.0-alpha.14](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.13...@empathyco/x-types@10.0.0-alpha.14) (2021-12-29)

### Features

- **next-queries:** add `isCurated` property to `NextQuery` model

## [10.0.0-alpha.13](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.12...@empathyco/x-types@10.0.0-alpha.13) (2021-11-30)

### Features

- **related-tags:** add `isCurated` property to related tags

## [10.0.0-alpha.12](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.11...@empathyco/x-types@10.0.0-alpha.12) (2021-11-29)

### Build System

- update jest dependencies

## [10.0.0-alpha.11](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.10...@empathyco/x-types@10.0.0-alpha.11) (2021-11-22)

### Features

- make `Identifiable` type generic
- update `Tagging` model

## [10.0.0-alpha.10](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.9...@empathyco/x-types@10.0.0-alpha.10) (2021-10-25)

### Features

- **plugin:** minimise initial duplicated requests using a debounce

### Styling

- add pre-commit hooks to run eslint and prettier

## [10.0.0-alpha.9](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.8...@empathyco/x-types@10.0.0-alpha.9) (2021-09-22)

### Code Refactoring

- use `NamedModel` generic parameter to better type models

## [10.0.0-alpha.8](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.7...@empathyco/x-types@10.0.0-alpha.8) (2021-09-15)

### Features

- **search:** save `Redirection`'s entities

## [10.0.0-alpha.7](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.6...@empathyco/x-types@10.0.0-alpha.7) (2021-08-05)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.6](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.5...@empathyco/x-types@10.0.0-alpha.6) (2021-08-05)

**Note:** Version bump only for package @empathyco/x-types

## [10.0.0-alpha.5](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.4...@empathyco/x-types@10.0.0-alpha.5) (2021-08-03)

### Build System

- Update TypeScript to 4.3.5.Update TSLib to 2.3.5.

## [10.0.0-alpha.4](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.3...@empathyco/x-types@10.0.0-alpha.4) (2021-07-29)

### Build System

- use 2 different versions of search-types

## [10.0.0-alpha.3](https://github.com/empathyco/x/compare/@empathyco/x-types@10.0.0-alpha.2...@empathyco/x-types@10.0.0-alpha.3) (2021-07-28)

### Styling

- add @empathyco/eslint-plugin-x dependency linting and formatting code

## [10.0.0-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-types@9.1.0-alpha.1...@empathyco/x-types@10.0.0-alpha.2) (2021-07-27)

### Bug Fixes

- **x-types:** Fix filters models inheritance. [(#51)](https://github.com/empathyco/x/pull/51)

## [9.1.0-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-types@9.1.0-alpha.1...@empathyco/x-types@9.1.0-alpha.2) (2021-07-20)

**Note:** Version bump only for package @empathyco/x-types

## [9.1.0-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-types@9.1.0-alpha.0...@empathyco/x-types@9.1.0-alpha.1) (2021-07-20)

### Continuous Integration

- Fix publishing in x-components. Normalize build scripts. [(#46)](https://github.com/empathyco/x/pull/46)

## 9.1.0-alpha.0 (2021-07-14)

### Features

- prepare `search-types` for the mono-repo
- update `search-types` package information

## 9.0.0 (2021/05/19)

- Change `HierarchicalFilter` `children` prop to be optional.

## 8.0.0 (2021/04/16)

- Remove `MultiSelect` model.
- Add type guards for filters and facets models.
- Change `BooleanFilterModelName` to support any string.
- Transform `Sort` model into a string.
- Make `BooleanFilter`'s `totalResults` property optional.

## 7.0.0 (2021/03/03)

- Add `Identifiable` interface to `Banner`, `Facet`, `Filter`, `Next-queries`, `Promoted`,
- `Redirection` and `Result`.
- Add `BooleanFilter` and `EditableNumberRange`.
- Add `Banner` and `Promoted` to `ModelNameType`.

## 6.0.0 (2020/01/07)

- Remove `BaseFilter` and `Facet` from the possible model names.
- Added FacetModelName and FilterModelName types.
- Support null value in `parentId` for the `HierarchicalFilter` model.
- Refactor Facet & Filter models, renaming fields and splitting in different subtypes.

## 5.0.1 (2020/09/18)

- Fix api-extractor doc model and improve build

## 5.0.0 (2020/07/30)

- Close tags within the documentation between backslashes
- Add ESM build keeping also the old CommonJS
- Changed next query schema facets to be an array instead of an object.
- Unified Suggestion like models properties (RelatedTag, NextQuery, Suggestion, HistoryTerm,
- PartialResult)
- Add type to the attribute `modelName` in the interface `NamedModel`

## 4.0.0 (2020/02/04)

- Add `isWishlisted` field to result model
- Add RollupJS build process with document support
- Concatenate types in a single file

## 3.1.1

- Update `@empathy/jest-utils` to use minor version

## 3.1.0

- Add optional `callbackInfo` object to Promoted, Banner and Result models

## 3.0.0

- Add `checkout` to `ResultTagging` model
- Removed `preselected` property from `Facet`

## 2.0.0

- Removed `entityDetected` and `needParentFilter` properties from `Filter`
