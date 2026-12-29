import type { AnyXStoreDefinition } from '../store/pinia/define-x-store'
import type { AnyXStoreModule, XStoreModule } from '../store/store.types'
import type { StoreEmitters } from '../store/utils/store-emitters.utils'
import type { Wiring } from '../wiring/wiring.types'
import type { AiChatXModule } from './ai-chat/x-module'
import type { AiXModule } from './ai/x-module'
import type { BrowseXModule } from './browse/x-module'
import type { DeviceXModule } from './device/x-module'
import type { EmpathizeXModule } from './empathize/x-module'
import type { ExperienceControlsXModule } from './experience-controls/x-module'
import type { ExtraParamsXModule } from './extra-params'
import type { FacetsXModule } from './facets/x-module'
import type { HistoryQueriesXModule } from './history-queries/x-module'
import type { IdentifierResultsXModule } from './identifier-results/x-module'
import type { NextQueriesXModule } from './next-queries/x-module'
import type { PopularSearchesXModule } from './popular-searches/x-module'
import type { QueriesPreviewXModule } from './queries-preview/x-module'
import type { QuerySuggestionsXModule } from './query-suggestions/x-module'
import type { RecommendationsXModule } from './recommendations/x-module'
import type { RelatedPromptsXModule } from './related-prompts/x-module'
import type { RelatedTagsXModule } from './related-tags/x-module'
import type { ScrollXModule } from './scroll/x-module'
import type { SearchBoxXModule } from './search-box/x-module'
import type { SearchXModule } from './search/x-module'
import type { SemanticQueriesXModule } from './semantic-queries/x-module'
import type { TaggingXModule } from './tagging'
import type { UrlXModule } from './url'
import type { VendorXModule } from './vendor'

/**
 * Gives each {@link XModule} a name, that can be used to retrieve then its value.
 *
 * @public
 */
export interface XModulesTree {
  device: DeviceXModule
  empathize: EmpathizeXModule
  extraParams: ExtraParamsXModule
  facets: FacetsXModule
  historyQueries: HistoryQueriesXModule
  identifierResults: IdentifierResultsXModule
  nextQueries: NextQueriesXModule
  popularSearches: PopularSearchesXModule
  queriesPreview: QueriesPreviewXModule
  querySuggestions: QuerySuggestionsXModule
  recommendations: RecommendationsXModule
  relatedPrompts: RelatedPromptsXModule
  relatedTags: RelatedTagsXModule
  scroll: ScrollXModule
  search: SearchXModule
  searchBox: SearchBoxXModule
  semanticQueries: SemanticQueriesXModule
  tagging: TaggingXModule
  url: UrlXModule
  experienceControls: ExperienceControlsXModule
  ai: AiXModule
  aiChat: AiChatXModule
  browse: BrowseXModule
  vendor: VendorXModule
}

/**
 * Names of all of the {@link XModule | XModules} available.
 *
 * @public
 */
export type XModuleName = keyof XModulesTree

/**
 * A group of a wiring configuration, a store module, and side effects.
 *
 * @param StoreModule - The store module state type.
 * @public
 */
export interface XModule<StoreModule extends AnyXStoreModule> {
  /** A unique name that identifies this XModule. */
  name: XModuleName
  /** Watchers for the store module that will emit an XEvent when changed. */
  storeEmitters: StoreEmitters<StoreModule>
  /** The Vuex Store module associated to this module. */
  storeModule: StoreModule
  /**
   * The Pinia store of this module.
   *
   * When present, the state of the module is held by Pinia and exposed through Vuex, so the public
   * Vuex API (`XPlugin.store`) keeps working. The Vuex `storeModule` stays as the fallback, used
   * when the host overrides the getters, mutations or actions of the module through
   * `__PRIVATE__xModules`. Registering the module throws if the Pinia instance already has a store
   * with the same id (`x/<module>`). The Vuex `strict` mode is not supported, and the changes made
   * by the wires of the module do not notify `store.subscribe`.
   *
   * TODO: temporary, until the Vuex to Pinia migration is finished (see issue #2210). Then
   * `storeModule` and the bridge will be removed.
   *
   * @internal
   */
  piniaStore?: AnyXStoreDefinition
  /**
   * The wiring associated to this module. It must only access to the store module of this
   * XModule.
   */
  wiring: Partial<Wiring>
}

/**
 * Alias for any XModule. Use with caution.
 *
 * @public
 */
export type AnyXModule = XModule<AnyXStoreModule>

/**
 * Util type for extracting the state type of a module.
 *
 * @param Module - The module name to extract its state type.
 * @public
 */
export type ExtractState<Module extends XModuleName> =
  XModulesTree[Module] extends XModule<XStoreModule<infer State, any, any, any>> ? State : never

/**
 * Util type for extracting the getter type of a module.
 *
 * @param Module - The module name to extract its getters type.
 * @public
 */
export type ExtractGetters<Module extends XModuleName> =
  XModulesTree[Module] extends XModule<XStoreModule<any, infer Getter, any, any>> ? Getter : never
