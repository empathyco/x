# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [13.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@13.0.0) (2026-12-02)

### Features

* **ai-chat:** add the AI chat models and adapter endpoints (ENG-2770) (#2225)
* **ai-chat:** add the AI chat x-module on top of the AG-UI client (ENG-2772) (#2227)
## 16.0.0 (2026-11-30)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [12.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@12.0.0) (2026-12-02)

### Features

* **ai-chat:** add the AI chat models and adapter endpoints (ENG-2770) (#2225)
* **ai-chat:** add the AI chat x-module on top of the AG-UI client (ENG-2772) (#2227)
## 16.0.0 (2026-11-30)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [11.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@11.0.0) (2026-12-01)

### Features

* **ai-chat:** add the AI chat models and adapter endpoints (ENG-2770) (#2225)
## 16.0.0 (2026-11-30)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [10.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@10.0.0) (2026-12-01)

### Features

* **ai-chat:** add the AI chat models and adapter endpoints (ENG-2770) (#2225)
## 16.0.0 (2026-11-30)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [9.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@9.0.0) (2026-12-01)
## 16.0.0 (2026-11-30)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [8.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@8.0.0) (2026-11-30)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [7.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@7.0.0) (2026-11-30)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [6.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@6.0.0) (2026-11-30)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [5.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@5.0.0) (2026-11-30)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [4.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@4.0.0) (2026-11-26)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [3.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@3.0.0) (2026-11-26)

### ⚠ BREAKING CHANGES

* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now
`MutableZodSchema`s. Overrides written as path based schemas
(`resultSchema.$override({ brand: 'brand' })`) must be migrated to
`resultSchema.$override({ transform: source => ({ brand: source.brand }) })`.
`FacetConfig.schema` is now a `MutableZodSchema`.

* feat(x-adapter-platform)!: document the migration to mutable zod schemas
* **adapter:** the schemas of `@empathyco/x-adapter-platform` are now `MutableZodSchema`s. The modifications written as path based schemas (`resultSchema.$override({ brand: 'brand' })`) must be migrated to `resultSchema.$override({ transform: source => ({ brand: source.brand }) })`. `FacetConfig.schema` is now a `MutableZodSchema`.

* refactor(x-adapter-platform): map the platform schemas without validators

The memory problem of the path based schemas is fixed by the `transform`
functions, not by the validation. So, as a first phase, the platform
schemas do not validate their source:

- Remove the `zod` dependency of `@empathyco/x-adapter-platform`.
- Declare the source of each schema with the new `Platform*Source` types.
  They are the same types that the removed validators inferred, so adding
  the validators back is not a breaking change.

`@empathyco/x-adapter` still supports the optional `source` validator.

* refactor(adapter): rename the new schemas to transform schemas

Zod is not part of the public API: `@empathyco/x-adapter` only knows about
an optional validator with a `safeParse` method. Name the new schemas after
what defines them, the `transform` function:

- `createMutableZodSchema` -> `createTransformSchema`
- `MutableZodSchema` -> `TransformSchema`
- `ZodSchemaDefinition` -> `TransformSchemaDefinition`
- `ZodSchemaOverride` -> `TransformSchemaOverride`
- `isMutableZodSchema` -> `isTransformSchema`
- `zSchemaMapperFactory` -> `transformSchemaMapperFactory`

* fix(adapter): chain source validators and cover schema customization

Each source validator now receives the data accumulated by the previous
ones, so a later validator does not undo the values they coerced.

Add tests for the schemas customization ($override, $extends and the Zod
source) and for the browse and related prompts mappers, and document the
migration in the x-adapter-platform README.
* **adapter:** the schemas exported by `@empathyco/x-adapter-platform`
(`resultSchema`, `facetSchema`, request and response schemas...) are now
`TransformSchema`s instead of path based `MutableSchema`s, and
`FacetConfig.schema` has the same type. The modifications written as path
based schemas (`$override({ name: 'title' })`) must be migrated to a
`transform` function. `$override` shallow merges the returned object, the
properties returned as `undefined` are ignored (use `$replace` to remove
a mapped property) and the mapped objects no longer contain `undefined`
properties. `Schema`, `schemaMapperFactory` and `createMutableSchema` of
`@empathyco/x-adapter` are deprecated.

* docs(adapter): document the Zod 4 requirement and extend the platform skill

### Features

* **adapter:** add transform schemas and deprecate path based schemas (#2162)
* **skills:** ship validated agent skills in every package (#2203)


## [2.9.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.9.0) (2026-11-25)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [2.8.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.8.0) (2026-11-25)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [2.7.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.7.0) (2026-11-25)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [2.6.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.6.0) (2026-11-24)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [2.5.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.5.0) (2026-11-24)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [2.4.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.4.0) (2026-11-23)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [2.3.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.3.0) (2026-11-23)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [2.2.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.2.0) (2026-11-23)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [2.1.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.1.0) (2026-11-23)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [2.0.6](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.0.6) (2026-11-13)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [2.0.5](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.0.5) (2026-11-12)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [2.0.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.0.4) (2026-11-10)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [2.0.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.0.3) (2026-11-09)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [2.0.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.0.2) (2026-11-05)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [2.0.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@2.0.0...@empathyco/x-adapter-platform@2.0.1) (2026-11-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [2.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.12.0...@empathyco/x-adapter-platform@2.0.0) (2026-10-13)

### ⚠ BREAKING CHANGES

* Remove query tagging requests for each query suggestion.
Remove UserClickedAResult and UserClickedResultAddToCart when the user clicks on an ai carousel result.
Remove the tagging field from PlatformAiSuggestionSearch and AiSuggestionSearch types.

### Features

* track query tagging when ai-carousel is displayed in no-results… (#2179)


## [1.12.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.11.1...@empathyco/x-adapter-platform@1.12.0) (2026-10-02)

### Features

* add new Slider facet type (#2168)


## [1.11.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.11.0...@empathyco/x-adapter-platform@1.11.1) (2026-09-28)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.11.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.10.0...@empathyco/x-adapter-platform@1.11.0) (2026-09-04)

### Features

* export stats schema (#2169)


## [1.10.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.9.2...@empathyco/x-adapter-platform@1.10.0) (2026-08-28)

### Features

* **skills:** add basic agent skills (skills-npm convention) to all publishable packages (#2164)


## [1.9.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.9.1...@empathyco/x-adapter-platform@1.9.2) (2026-08-25)

### Bug Fixes

* **facet.schema:** Add missing type to the facet schema (#2160)


## [1.9.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.9.0...@empathyco/x-adapter-platform@1.9.1) (2026-08-25)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.9.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.8.0...@empathyco/x-adapter-platform@1.9.0) (2026-08-25)

### Features

* **facets:** add Boolean facet type (#2157)


## [1.8.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.7.2...@empathyco/x-adapter-platform@1.8.0) (2026-07-21)

### Features

* implement browse tagging (#2129)


## [1.7.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.7.1...@empathyco/x-adapter-platform@1.7.2) (2026-07-17)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.7.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.7.0...@empathyco/x-adapter-platform@1.7.1) (2026-07-13)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.7.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.6.1...@empathyco/x-adapter-platform@1.7.0) (2026-07-07)

### Features

* create browse module (#2128)


## [1.6.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.6.0...@empathyco/x-adapter-platform@1.6.1) (2026-07-01)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.6.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.5.0...@empathyco/x-adapter-platform@1.6.0) (2026-06-30)

### Features

* implement browse endpoint adapter (#2125)


## [1.5.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.4.3...@empathyco/x-adapter-platform@1.5.0) (2026-06-17)

### Features

* **schema:** rename 'facet' label to 'label' in facet schema and upd… (#2120)


## [1.4.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.4.2...@empathyco/x-adapter-platform@1.4.3) (2026-05-29)

### Code Refactoring

* **types:** add "SYNTHETIC" as a `source` option in models and update related tests (#2112)


## [1.4.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.4.1...@empathyco/x-adapter-platform@1.4.2) (2026-05-25)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.4.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.4.0...@empathyco/x-adapter-platform@1.4.1) (2026-05-21)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.4.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.3.0...@empathyco/x-adapter-platform@1.4.0) (2026-05-21)

### Features

* allow empty prices (#2108)


## [1.3.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.2.1...@empathyco/x-adapter-platform@1.3.0) (2026-05-18)

### Features

* replace X-* Custom headers with requests params for all requests


## [1.2.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.2.0...@empathyco/x-adapter-platform@1.2.1) (2026-05-07)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.2.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.4...@empathyco/x-adapter-platform@1.2.0) (2026-05-05)

### Features

* add excluded result IDs support in AI suggestions module

### Bug Fixes

* update suggestion endpoint and remove unused tests for excludeOptions


## [1.1.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.3...@empathyco/x-adapter-platform@1.1.4) (2026-04-20)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.1.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.2...@empathyco/x-adapter-platform@1.1.3) (2026-04-17)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.1.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.1...@empathyco/x-adapter-platform@1.1.2) (2026-04-14)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.1.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0...@empathyco/x-adapter-platform@1.1.1) (2026-04-14)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.1.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.64...@empathyco/x-adapter-platform@1.1.0) (2026-04-13)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.1.0-alpha.64](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.63...@empathyco/x-adapter-platform@1.1.0-alpha.64) (2026-04-06)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## [1.1.0-alpha.63](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.62...@empathyco/x-adapter-platform@1.1.0-alpha.63) (2026-03-25)

### Bug Fixes

* questions endpoint url (#2061)


## [1.1.0-alpha.62](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.61...@empathyco/x-adapter-platform@1.1.0-alpha.62) (2026-03-24)

### Bug Fixes

* **result-price:** make futureValue optional (#1827)


## [1.1.0-alpha.61](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.60...@empathyco/x-adapter-platform@1.1.0-alpha.61) (2026-03-17)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## 1.1.0-alpha.60 (2026-03-17)

* chore(release): publish ([6264e06](https://github.com/empathyco/x/commit/6264e06))
* fix: handle optional tagging query in suggestion search schema ([b5e7bed](https://github.com/empathyco/x/commit/b5e7bed))





## 1.1.0-alpha.59 (2026-03-16)

* fix: handle optional tagging query in suggestion search schema ([b5e7bed](https://github.com/empathyco/x/commit/b5e7bed))





## 1.1.0-alpha.58 (2026-03-16)

**Note:** Version bump only for package @empathyco/x-adapter-platform





## 1.1.0-alpha.57 (2026-03-13)

* Make `eslint-config` & `prettier` great again (#2049) ([6f6ca7e](https://github.com/empathyco/x/commit/6f6ca7e)), closes [#2049](https://github.com/empathyco/x/issues/2049)





## 1.1.0-alpha.56 (2026-03-09)

- feat(deep-merge-storage-service): clean up deep-merge and storage-service deps and side effects (#20 ([668130c](https://github.com/empathyco/x/commit/668130c)), closes [#2048](https://github.com/empathyco/x/issues/2048)

## 1.1.0-alpha.55 (2026-03-05)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.54 (2026-03-04)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.53 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.52 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.51 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.50 (2026-03-03)

- chore: x-adapter-platform update tests to use Vitest (#2030) ([a78c920](https://github.com/empathyco/x/commit/a78c920)), closes [#2030](https://github.com/empathyco/x/issues/2030)

## 1.1.0-alpha.49 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.48 (2026-03-02)

- chore: add `jest-environment-jsdom` as a dev dependency across packages ([eae76f1](https://github.com/empathyco/x/commit/eae76f1))

## 1.1.0-alpha.47 (2026-03-02)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.46 (2026-02-27)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.45 (2026-02-25)

- chore(deps): update all non-major dependencies (#1976) ([1a54734](https://github.com/empathyco/x/commit/1a54734)), closes [#1976](https://github.com/empathyco/x/issues/1976)

## 1.1.0-alpha.44 (2026-02-11)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.43 (2026-02-11)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.42 (2026-01-29)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.41 (2026-01-07)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.40 (2025-12-17)

- chore: upgrade Typescript related deps (#1948) ([19dbdd7](https://github.com/empathyco/x/commit/19dbdd7)), closes [#1948](https://github.com/empathyco/x/issues/1948)

## 1.1.0-alpha.39 (2025-11-20)

- feat: add standalone facets endpoint and module foundation (#1928) ([b3109e5](https://github.com/empathyco/x/commit/b3109e5)), closes [#1928](https://github.com/empathyco/x/issues/1928)

## 1.1.0-alpha.38 (2025-11-03)

- feat(ai): add aiSummarize endpoint and integrate with ai-overview (#1915) ([3423237](https://github.com/empathyco/x/commit/3423237)), closes [#1915](https://github.com/empathyco/x/issues/1915)

## 1.1.0-alpha.37 (2025-10-15)

- fix: minor improvements in implementation ([454fb8c](https://github.com/empathyco/x/commit/454fb8c))
- feat(AiOverview): add selected filters to requests ([2a6a446](https://github.com/empathyco/x/commit/2a6a446))

## 1.1.0-alpha.36 (2025-10-02)

- feat(AiOverview): add origin field to the store module (#1893) ([355ace6](https://github.com/empathyco/x/commit/355ace6)), closes [#1893](https://github.com/empathyco/x/issues/1893)

## 1.1.0-alpha.35 (2025-09-24)

- feat(AiOverview): handle query tagging for suggested queries (#1887) ([8b47df6](https://github.com/empathyco/x/commit/8b47df6)), closes [#1887](https://github.com/empathyco/x/issues/1887)

## 1.1.0-alpha.34 (2025-09-23)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.33 (2025-09-11)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.32 (2025-09-09)

- test: fix unit tests ([9571c05](https://github.com/empathyco/x/commit/9571c05))
- feat(ai): add numFound property to the response of suggestionSearch ([d0118ae](https://github.com/empathyco/x/commit/d0118ae))

## 1.1.0-alpha.31 (2025-09-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## 1.1.0-alpha.30 (2025-09-02)

- chore: core refactor ([5f6c03a](https://github.com/empathyco/x/commit/5f6c03a))
- chore: fix linter issues ([5018b7c](https://github.com/empathyco/x/commit/5018b7c))
- chore: pr review ([8d9dded](https://github.com/empathyco/x/commit/8d9dded))
- chore: pr review ([eacfeeb](https://github.com/empathyco/x/commit/eacfeeb))
- chore(x-adapter): remove unnecessary eslint comment ([e6c611a](https://github.com/empathyco/x/commit/e6c611a))
- tests(request-mapper): add unit test to aiSuggestionsRequestMapper ([e0036dc](https://github.com/empathyco/x/commit/e0036dc))
- feat: add ai suggestions request type ([9d92ae7](https://github.com/empathyco/x/commit/9d92ae7))
- feat(x-adapter): create streamHttpClient function ([991fe3c](https://github.com/empathyco/x/commit/991fe3c))
- feat(x-platform-adapter): overview-suggestions ([55f7dd0](https://github.com/empathyco/x/commit/55f7dd0))

## 1.1.0-alpha.29 (2025-09-01)

- fix: improve schemas ([da24f29](https://github.com/empathyco/x/commit/da24f29))
- fix: make lang as part of the extraParams ([d29499d](https://github.com/empathyco/x/commit/d29499d))
- fix: reorder ([af58e9a](https://github.com/empathyco/x/commit/af58e9a))
- fix: replace items by suggestion in internal model ([10ddccc](https://github.com/empathyco/x/commit/10ddccc))
- fix: unit tests ([3e9755b](https://github.com/empathyco/x/commit/3e9755b))
- fix(e2e): mock adapter ([74ac6a5](https://github.com/empathyco/x/commit/74ac6a5))
- fix(Result): infinite loop regression ([9b4712b](https://github.com/empathyco/x/commit/9b4712b))
- test: rename fixture ([4f31639](https://github.com/empathyco/x/commit/4f31639))
- test(overview-suggestions-search): request mapper & response mapper ([bd1df55](https://github.com/empathyco/x/commit/bd1df55))
- test(overview-suggestions-search): test ([78b60f4](https://github.com/empathyco/x/commit/78b60f4))
- refactor(result): align models ([90023ab](https://github.com/empathyco/x/commit/90023ab))
- refactor(suggestions-search): rename ([3ffe0b0](https://github.com/empathyco/x/commit/3ffe0b0))
- feat(x-platform-adapter): overview-suggestions-search ([ac379da](https://github.com/empathyco/x/commit/ac379da))

## 1.1.0-alpha.28 (2025-08-21)

- docs(ai): schemas ([7ac1b11](https://github.com/empathyco/x/commit/7ac1b11))

## 1.1.0-alpha.27 (2025-08-21)

- fix(ai): export task endpoint adapter ([6697839](https://github.com/empathyco/x/commit/6697839))

## 1.1.0-alpha.26 (2025-08-20)

- chore(ai): fix text ([601f19d](https://github.com/empathyco/x/commit/601f19d))
- feat(ai): wiring, store, emitters for ai module ([48840be](https://github.com/empathyco/x/commit/48840be))

## 1.1.0-alpha.25 (2025-08-19)

- feat(ai): implement tasks endpoint ([082153e](https://github.com/empathyco/x/commit/082153e))
- feat(platform-adapter): add questions v1 endpoint ([63323d3](https://github.com/empathyco/x/commit/63323d3))
- refactor(ai): rename interface for consistent naming ([29a868a](https://github.com/empathyco/x/commit/29a868a))
- refactor(ai): rename interface for consistent naming ([3633c86](https://github.com/empathyco/x/commit/3633c86))
- fix(AIQuestions): fix adapter config ([d364194](https://github.com/empathyco/x/commit/d364194))

## 1.1.0-alpha.24 (2025-08-18)

- fix: platform adapter interface ([359686c](https://github.com/empathyco/x/commit/359686c))
- feat(ai): initial ai overview skeleton ([7cd260b](https://github.com/empathyco/x/commit/7cd260b))

## 1.1.0-alpha.23 (2025-08-12)

- chore: remove the install-build-pack chain ([09e08fb](https://github.com/empathyco/x/commit/09e08fb))

## 1.1.0-alpha.22 (2025-08-06)

- test: fix test ([b580a8e](https://github.com/empathyco/x/commit/b580a8e))
- chore(deps): update jest to 29 ([ad31210](https://github.com/empathyco/x/commit/ad31210))

## 1.1.0-alpha.21 (2025-07-16)

- chore(deps): upgrade typescript to version 5.8.3 ([e334a69](https://github.com/empathyco/x/commit/e334a69))

## 1.1.0-alpha.20 (2025-06-26)

- chore(deps): bump high confidence packages (#1810) ([892f1b2](https://github.com/empathyco/x/commit/892f1b2)), closes [#1810](https://github.com/empathyco/x/issues/1810)

## 1.1.0-alpha.19 (2025-06-06)

- feat(logger): remove x-logger (#1800) ([70d210a](https://github.com/empathyco/x/commit/70d210a)), closes [#1800](https://github.com/empathyco/x/issues/1800)

## [1.1.0-alpha.18](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.17...@empathyco/x-adapter-platform@1.1.0-alpha.18) (2025-05-20)

### Features

- **utils:** ensure `getDefaultHeaders` is SSR-friendly and add tests for browser/non-browser behavior ([1768159](https://github.com/empathyco/x/commit/17681593538b879b9e17b49146e1b949d80c845d))

## [1.1.0-alpha.17](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.16...@empathyco/x-adapter-platform@1.1.0-alpha.17) (2025-05-20)

### Features

- add suggestionImageUrl as new field in the related-prompts response (#1786) ([2be35ac](https://github.com/empathyco/x/commit/2be35acc10ef17ae6a21fa2815506ba077a75a6b))

## [1.1.0-alpha.16](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.15...@empathyco/x-adapter-platform@1.1.0-alpha.16) (2025-05-19)

### Features

- **x-adapter-platform:** add default headers to endpoint adapters ([d112a64](https://github.com/empathyco/x/commit/d112a64f77563c7ed305210baa19820cc1a851ea))

### Testing

- add 'x-empathy-origin' header validation to fetchMock expectations ([ecccdb5](https://github.com/empathyco/x/commit/ecccdb5e6e5828498af7fd5cd96d39c2b4606168))

## [1.1.0-alpha.15](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.14...@empathyco/x-adapter-platform@1.1.0-alpha.15) (2025-04-14)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.1.0-alpha.14](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.13...@empathyco/x-adapter-platform@1.1.0-alpha.14) (2025-03-19)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.1.0-alpha.13](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.12...@empathyco/x-adapter-platform@1.1.0-alpha.13) (2025-02-28)

### Features

- refactor RPs types and send toolingDisplayClick when a prompt is selected (#1715) ([eefb327](https://github.com/empathyco/x/commit/eefb327445a07e1dd63db779d4948f78257ee67b))

## [1.1.0-alpha.12](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.11...@empathyco/x-adapter-platform@1.1.0-alpha.12) (2025-02-26)

### Code Refactoring

- related prompts type (#1714) ([13a1940](https://github.com/empathyco/x/commit/13a1940ddd5d455a64b68d519b9857677b746887))

## [1.1.0-alpha.11](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.10...@empathyco/x-adapter-platform@1.1.0-alpha.11) (2025-02-17)

### Features

- related-prompts tooling tagging (#1703) ([24df720](https://github.com/empathyco/x/commit/24df7200df5de76a7530e24953367dd09f683fdc))

## [1.1.0-alpha.10](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.9...@empathyco/x-adapter-platform@1.1.0-alpha.10) (2025-01-22)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.1.0-alpha.9](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.8...@empathyco/x-adapter-platform@1.1.0-alpha.9) (2024-11-25)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.1.0-alpha.8](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.7...@empathyco/x-adapter-platform@1.1.0-alpha.8) (2024-10-31)

### Features

- add stats to search adapter (#1649) ([14b94ec](https://github.com/empathyco/x/commit/14b94ecf4c4a1f642232c74c22a50f4110976519))

## [1.1.0-alpha.7](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.6...@empathyco/x-adapter-platform@1.1.0-alpha.7) (2024-10-31)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.1.0-alpha.6](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.5...@empathyco/x-adapter-platform@1.1.0-alpha.6) (2024-10-31)

### Bug Fixes

- change related prompts endpoint (#1652) ([61468cd](https://github.com/empathyco/x/commit/61468cd6b7fae02bb37f765490b8680e583de113))

## [1.1.0-alpha.5](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.4...@empathyco/x-adapter-platform@1.1.0-alpha.5) (2024-10-28)

### Features

- add adapter for related prompts (#1641) ([8066983](https://github.com/empathyco/x/commit/80669835142a5e8d3823d42d599adb51ffc5849a))

## [1.1.0-alpha.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.3...@empathyco/x-adapter-platform@1.1.0-alpha.4) (2024-10-28)

### Features

- add types for related prompts (#1640) ([9822c28](https://github.com/empathyco/x/commit/9822c285410f6d308a8a0e43f47e951b052592a2))

## [1.1.0-alpha.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.2...@empathyco/x-adapter-platform@1.1.0-alpha.3) (2024-05-21)

### Features

- **adapter-platform:** support platform test environment (#1477) ([6b433a4](https://github.com/empathyco/x/commit/6b433a45e63d853f24823eccc3db5874e5b7d501))

## [1.1.0-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.1...@empathyco/x-adapter-platform@1.1.0-alpha.2) (2024-05-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.1.0-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.1.0-alpha.0...@empathyco/x-adapter-platform@1.1.0-alpha.1) (2024-02-05)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.1.0-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.3-alpha.2...@empathyco/x-adapter-platform@1.1.0-alpha.0) (2024-01-12)

### Features

- **search:** handle display tagging from search response (#1388) ([b6b5d86](https://github.com/empathyco/x/commit/b6b5d8657947b8510f9d23530d709e757e5e3ecf))

## [1.0.3-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.3-alpha.1...@empathyco/x-adapter-platform@1.0.3-alpha.2) (2024-01-11)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.3-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.3-alpha.0...@empathyco/x-adapter-platform@1.0.3-alpha.1) (2023-12-27)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.3-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.2...@empathyco/x-adapter-platform@1.0.3-alpha.0) (2023-11-29)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.2-alpha.0...@empathyco/x-adapter-platform@1.0.2) (2023-11-24)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.2-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.1-alpha.0...@empathyco/x-adapter-platform@1.0.2-alpha.0) (2023-11-22)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.1-alpha.0...@empathyco/x-adapter-platform@1.0.1) (2023-11-21)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.1-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.88...@empathyco/x-adapter-platform@1.0.1-alpha.0) (2023-10-24)

**Note:** Version bump only for package @empathyco/x-adapter-platform

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.88...@empathyco/x-adapter-platform@1.0.0) (2023-10-23)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.88](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.87...@empathyco/x-adapter-platform@1.0.0-alpha.88) (2023-10-11)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.87](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.86...@empathyco/x-adapter-platform@1.0.0-alpha.87) (2023-10-09)

### Features

- experience controls adapter tests

## [1.0.0-alpha.86](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.85...@empathyco/x-adapter-platform@1.0.0-alpha.86) (2023-10-04)

### Features

- **experience-controls:** experience controls module and adapter [(#1307)](https://github.com/empathyco/x/pull/1307)

## [1.0.0-alpha.85](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.84...@empathyco/x-adapter-platform@1.0.0-alpha.85) (2023-09-18)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.84](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.83...@empathyco/x-adapter-platform@1.0.0-alpha.84) (2023-09-07)

### Features

- update tagging from banners and promoteds [(#1274)](https://github.com/empathyco/x/pull/1274)

## [1.0.0-alpha.83](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.82...@empathyco/x-adapter-platform@1.0.0-alpha.83) (2023-08-02)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.82](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.81...@empathyco/x-adapter-platform@1.0.0-alpha.82) (2023-07-25)

### Bug Fixes

- **filters:** Editable number range filter should be unique [(#1243)](https://github.com/empathyco/x/pull/1243)

## [1.0.0-alpha.81](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.80...@empathyco/x-adapter-platform@1.0.0-alpha.81) (2023-06-27)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.80](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.79...@empathyco/x-adapter-platform@1.0.0-alpha.80) (2023-06-27)

### Features

- **adapter:** add mapping for keywords when there's no title_raw [(#1236)](https://github.com/empathyco/x/pull/1236)

## [1.0.0-alpha.79](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.78...@empathyco/x-adapter-platform@1.0.0-alpha.79) (2023-06-15)

### Features

- **tagging:** add fallback for displayId [(#1235)](https://github.com/empathyco/x/pull/1235)

## [1.0.0-alpha.78](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.77...@empathyco/x-adapter-platform@1.0.0-alpha.78) (2023-06-14)

### Features

- **tagging:** track displayClick properties in result & tagging request [(#1225)](https://github.com/empathyco/x/pull/1225)

## [1.0.0-alpha.77](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.76...@empathyco/x-adapter-platform@1.0.0-alpha.77) (2023-06-08)

### Bug Fixes

- **platform-adapter:** change semantics url path [(#1230)](https://github.com/empathyco/x/pull/1230)

## [1.0.0-alpha.76](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.75...@empathyco/x-adapter-platform@1.0.0-alpha.76) (2023-06-07)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.75](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.74...@empathyco/x-adapter-platform@1.0.0-alpha.75) (2023-06-06)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.74](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.73...@empathyco/x-adapter-platform@1.0.0-alpha.74) (2023-05-30)

### Bug Fixes

- **adapter-platform:** fix objectFilter import in semantic queries schema [(#1216)](https://github.com/empathyco/x/pull/1216)

## [1.0.0-alpha.73](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.72...@empathyco/x-adapter-platform@1.0.0-alpha.73) (2023-05-30)

### Features

- **platform-adapter:** add semantic queries to platform adapter [(#1212)](https://github.com/empathyco/x/pull/1212)

## [1.0.0-alpha.72](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.71...@empathyco/x-adapter-platform@1.0.0-alpha.72) (2023-05-11)

### ⚠ BREAKING CHANGES

- **deps:** minimum node version required is 18.
- **deps:** minimum version required is node v18

### Continuous Integration

- parallelize steps [(#1174)](https://github.com/empathyco/x/pull/1174)
- restore build workflow [(#1194)](https://github.com/empathyco/x/pull/1194)

### Others

- **deps:** update node to 18 [(#1196)](https://github.com/empathyco/x/pull/1196)
- **deps:** update node to v18 [(#1175)](https://github.com/empathyco/x/pull/1175)

## [1.0.0-alpha.71](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.70...@empathyco/x-adapter-platform@1.0.0-alpha.71) (2023-05-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.70](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.69...@empathyco/x-adapter-platform@1.0.0-alpha.70) (2023-05-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.69](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.68...@empathyco/x-adapter-platform@1.0.0-alpha.69) (2023-05-03)

### Features

- Adapt Result mapping according to new API standard [(#1039)](https://github.com/empathyco/x/pull/1039)

## [1.0.0-alpha.68](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.67...@empathyco/x-adapter-platform@1.0.0-alpha.68) (2023-04-12)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.67](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.66...@empathyco/x-adapter-platform@1.0.0-alpha.67) (2023-03-16)

### Documentation

- add missing release-tags and documentation [(#1106)](https://github.com/empathyco/x/pull/1106)

## [1.0.0-alpha.66](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.65...@empathyco/x-adapter-platform@1.0.0-alpha.66) (2023-03-09)

### Build System

- add `report` folder to packed `tarball` [(#1101)](https://github.com/empathyco/x/pull/1101)

## [1.0.0-alpha.65](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.64...@empathyco/x-adapter-platform@1.0.0-alpha.65) (2023-03-07)

### Bug Fixes

- **deps:** remove `only-allow` pnpm [(#1097)](https://github.com/empathyco/x/pull/1097)

## [1.0.0-alpha.64](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.63...@empathyco/x-adapter-platform@1.0.0-alpha.64) (2023-02-27)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.63](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.62...@empathyco/x-adapter-platform@1.0.0-alpha.63) (2023-02-08)

### Continuous Integration

- refactor `lint` command to benefit from `nx parallelisation` [(#1051)](https://github.com/empathyco/x/pull/1051)

## [1.0.0-alpha.62](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.61...@empathyco/x-adapter-platform@1.0.0-alpha.62) (2023-02-07)

### Continuous Integration

- migrate from `npm` & `lerna bootstrap` to `pnpm` [(#1047)](https://github.com/empathyco/x/pull/1047)

## [1.0.0-alpha.61](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.60...@empathyco/x-adapter-platform@1.0.0-alpha.61) (2023-02-03)

### Build System

- **deps:** update deps [(#1062)](https://github.com/empathyco/x/pull/1062)

## [1.0.0-alpha.60](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.59...@empathyco/x-adapter-platform@1.0.0-alpha.60) (2023-01-25)

### Build System

- **dependencies:** update `typescript` to `4.9.4` and its dependencies to their latest version
  [(#993)](https://github.com/empathyco/x/pull/993)

## [1.0.0-alpha.59](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.58...@empathyco/x-adapter-platform@1.0.0-alpha.59) (2023-01-23)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.58](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.57...@empathyco/x-adapter-platform@1.0.0-alpha.58) (2023-01-20)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.57](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.56...@empathyco/x-adapter-platform@1.0.0-alpha.57) (2023-01-18)

### Features

- **endpoint-adapters:** add `internal` field to all `requests` but `tagging` [(#1016)](https://github.com/empathyco/x/pull/1016)

## [1.0.0-alpha.56](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.55...@empathyco/x-adapter-platform@1.0.0-alpha.56) (2023-01-18)

### Documentation

- add `license` and improve `readme` [(#968)](https://github.com/empathyco/x/pull/968)

## [1.0.0-alpha.55](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.54...@empathyco/x-adapter-platform@1.0.0-alpha.55) (2023-01-13)

### Build System

- **deps:** update dependencies [(#1004)](https://github.com/empathyco/x/pull/1004)

## [1.0.0-alpha.54](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.53...@empathyco/x-adapter-platform@1.0.0-alpha.54) (2023-01-10)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.53](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.52...@empathyco/x-adapter-platform@1.0.0-alpha.53) (2023-01-06)

### Build System

- **deps:** update dependencies

## [1.0.0-alpha.52](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.51...@empathyco/x-adapter-platform@1.0.0-alpha.52) (2023-01-04)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.51](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.50...@empathyco/x-adapter-platform@1.0.0-alpha.51) (2023-01-03)

### Build System

- **deps:** update `vue` to version `2.7` [(#971)](https://github.com/empathyco/x/pull/971)

## [1.0.0-alpha.50](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.49...@empathyco/x-adapter-platform@1.0.0-alpha.50) (2022-12-30)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.49](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.48...@empathyco/x-adapter-platform@1.0.0-alpha.49) (2022-12-29)

### ⚠ BREAKING CHANGES

- MutableSchema now receives a Source and a Target object instead of a Schema
- $replace, $extends and $override function types now reflect the allowed operations more correctly.

### Bug Fixes

- mutable schema types [(#960)](https://github.com/empathyco/x/pull/960)

## [1.0.0-alpha.48](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.47...@empathyco/x-adapter-platform@1.0.0-alpha.48) (2022-12-23)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.47](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.46...@empathyco/x-adapter-platform@1.0.0-alpha.47) (2022-12-19)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.46](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.45...@empathyco/x-adapter-platform@1.0.0-alpha.46) (2022-12-16)

### Continuous Integration

- use matrix steps and jest projects [(#919)](https://github.com/empathyco/x/pull/919)

## [1.0.0-alpha.45](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.44...@empathyco/x-adapter-platform@1.0.0-alpha.45) (2022-11-28)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.44](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.43...@empathyco/x-adapter-platform@1.0.0-alpha.44) (2022-11-22)

### Bug Fixes

- number filter schema to map the right values [(#861)](https://github.com/empathyco/x/pull/861)

## [1.0.0-alpha.43](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.42...@empathyco/x-adapter-platform@1.0.0-alpha.43) (2022-11-09)

### Features

- **banners:** add tagging info banners in platform adapter [(#823)](https://github.com/empathyco/x/pull/823)

## [1.0.0-alpha.42](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.41...@empathyco/x-adapter-platform@1.0.0-alpha.42) (2022-11-03)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.41](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.40...@empathyco/x-adapter-platform@1.0.0-alpha.41) (2022-11-02)

### Bug Fixes

- make promoted and banner position optional [(#817)](https://github.com/empathyco/x/pull/817)

## [1.0.0-alpha.40](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.39...@empathyco/x-adapter-platform@1.0.0-alpha.40) (2022-10-31)

### Features

- add position on Banner and Promoted models [(#800)](https://github.com/empathyco/x/pull/800)

## [1.0.0-alpha.39](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.38...@empathyco/x-adapter-platform@1.0.0-alpha.39) (2022-10-24)

### Features

- Add facets type field on Platform adapter [(#784)](https://github.com/empathyco/x/pull/784)

## [1.0.0-alpha.38](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.37...@empathyco/x-adapter-platform@1.0.0-alpha.38) (2022-10-21)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.37](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.36...@empathyco/x-adapter-platform@1.0.0-alpha.37) (2022-10-14)

### Continuous Integration

- update `runners` version [(#740)](https://github.com/empathyco/x/pull/740)

## [1.0.0-alpha.36](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.35...@empathyco/x-adapter-platform@1.0.0-alpha.36) (2022-09-27)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.35](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.34...@empathyco/x-adapter-platform@1.0.0-alpha.35) (2022-09-16)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.34](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.33...@empathyco/x-adapter-platform@1.0.0-alpha.34) (2022-09-13)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.33](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.32...@empathyco/x-adapter-platform@1.0.0-alpha.33) (2022-09-09)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.32](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.31...@empathyco/x-adapter-platform@1.0.0-alpha.32) (2022-08-24)

### Features

- **adapter:** disable cancel http client [(#658)](https://github.com/empathyco/x/pull/658)

## [1.0.0-alpha.31](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.30...@empathyco/x-adapter-platform@1.0.0-alpha.31) (2022-08-19)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.30](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.29...@empathyco/x-adapter-platform@1.0.0-alpha.30) (2022-08-10)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.29](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.28...@empathyco/x-adapter-platform@1.0.0-alpha.29) (2022-08-03)

### ⚠ BREAKING CHANGES

- **facets:** Removed the `setFilter`mutation from `facets` X-Module. Use `mutateFilter` instead.
- **facets:** Modified the `HierarchicalFilter.children` Model type. Now it is an
  `Array<HierarchicalFilter>` instead of an array of ids.

### Features

- **facets:** Move filters flattening from `x-adapter-platform` to `x-components`. [(#626)](https://github.com/empathyco/x/pull/626)

## [1.0.0-alpha.28](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.27...@empathyco/x-adapter-platform@1.0.0-alpha.28) (2022-07-28)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.27](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.26...@empathyco/x-adapter-platform@1.0.0-alpha.27) (2022-07-26)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.26](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.25...@empathyco/x-adapter-platform@1.0.0-alpha.26) (2022-07-22)

### Features

- change endpoint adapter ids in platform adapter [(#616)](https://github.com/empathyco/x/pull/616)

## [1.0.0-alpha.25](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.24...@empathyco/x-adapter-platform@1.0.0-alpha.25) (2022-07-04)

### Features

- **search:** add partial results support [(#580)](https://github.com/empathyco/x/pull/580)

## [1.0.0-alpha.24](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.23...@empathyco/x-adapter-platform@1.0.0-alpha.24) (2022-06-27)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.23](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.22...@empathyco/x-adapter-platform@1.0.0-alpha.23) (2022-06-24)

### Features

- **x-adapter:** Add `sendParamsInBody` option to `RequestOptions` [(#577)](https://github.com/empathyco/x/pull/577)

## [1.0.0-alpha.22](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.21...@empathyco/x-adapter-platform@1.0.0-alpha.22) (2022-06-23)

### Bug Fixes

- Remove `@empathyco/x-platform-adapter` dependency from library code. [(#575)](https://github.com/empathyco/x/pull/575)

## [1.0.0-alpha.21](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.20...@empathyco/x-adapter-platform@1.0.0-alpha.21) (2022-06-21)

### Features

- remove old adapter package and use the new one [(#568)](https://github.com/empathyco/x/pull/568)

## [1.0.0-alpha.20](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.19...@empathyco/x-adapter-platform@1.0.0-alpha.20) (2022-06-21)

### Build System

- sync duplicated dependencies [(#567)](https://github.com/empathyco/x/pull/567)

## [1.0.0-alpha.19](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.18...@empathyco/x-adapter-platform@1.0.0-alpha.19) (2022-06-20)

### Documentation

- **api-extractor:** add API extractor to `x-adapter-platform` [(#563)](https://github.com/empathyco/x/pull/563)

## [1.0.0-alpha.18](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.17...@empathyco/x-adapter-platform@1.0.0-alpha.18) (2022-06-16)

### Code Refactoring

- make extra params optional [(#553)](https://github.com/empathyco/x/pull/553)

## [1.0.0-alpha.17](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.16...@empathyco/x-adapter-platform@1.0.0-alpha.17) (2022-06-16)

### Bug Fixes

- **schemas:** flatten hierarchical filters [(#543)](https://github.com/empathyco/x/pull/543)

## [1.0.0-alpha.16](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.15...@empathyco/x-adapter-platform@1.0.0-alpha.16) (2022-06-13)

### Code Refactoring

- related tags in platform adapter

## [1.0.0-alpha.15](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.14...@empathyco/x-adapter-platform@1.0.0-alpha.15) (2022-06-13)

### Code Refactoring

- search in platform adapter [(#540)](https://github.com/empathyco/x/pull/540)

## [1.0.0-alpha.14](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.13...@empathyco/x-adapter-platform@1.0.0-alpha.14) (2022-06-13)

### Code Refactoring

- recommendations in platform adapter [(#538)](https://github.com/empathyco/x/pull/538)

## [1.0.0-alpha.13](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.12...@empathyco/x-adapter-platform@1.0.0-alpha.13) (2022-06-13)

### Code Refactoring

- tagging in platform adapter [(#539)](https://github.com/empathyco/x/pull/539)

## [1.0.0-alpha.12](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.11...@empathyco/x-adapter-platform@1.0.0-alpha.12) (2022-06-10)

### Code Refactoring

- identifier results in the platform adapter

## [1.0.0-alpha.11](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.10...@empathyco/x-adapter-platform@1.0.0-alpha.11) (2022-06-10)

### Code Refactoring

- next queries platform adapter

## [1.0.0-alpha.10](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.9...@empathyco/x-adapter-platform@1.0.0-alpha.10) (2022-06-10)

### Code Refactoring

- query suggestions in platform adapter [(#528)](https://github.com/empathyco/x/pull/528)

## [1.0.0-alpha.9](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.8...@empathyco/x-adapter-platform@1.0.0-alpha.9) (2022-06-10)

### Code Refactoring

- popular searches in platform adapter [(#531)](https://github.com/empathyco/x/pull/531)

## [1.0.0-alpha.8](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.7...@empathyco/x-adapter-platform@1.0.0-alpha.8) (2022-06-09)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.7](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.6...@empathyco/x-adapter-platform@1.0.0-alpha.7) (2022-06-09)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.6](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.5...@empathyco/x-adapter-platform@1.0.0-alpha.6) (2022-06-09)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.5](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.4...@empathyco/x-adapter-platform@1.0.0-alpha.5) (2022-06-08)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.3...@empathyco/x-adapter-platform@1.0.0-alpha.4) (2022-06-08)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.2...@empathyco/x-adapter-platform@1.0.0-alpha.3) (2022-05-25)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.1...@empathyco/x-adapter-platform@1.0.0-alpha.2) (2022-05-20)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@1.0.0-alpha.0...@empathyco/x-adapter-platform@1.0.0-alpha.1) (2022-05-13)

**Note:** Version bump only for package @empathyco/x-adapter-platform

## [1.0.0-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@0.2.0-alpha.0...@empathyco/x-adapter-platform@1.0.0-alpha.0) (2022-05-11)

### ⚠ BREAKING CHANGES

- Request types moved to `x-types` package. Change the imports from `x-adapter` to `x-type`.
- Removed `TaggingInfo` type. Use `TaggingRequest` from `@empathyco/x-types` instead.

### Features

- move `Request` types to `x-types` package

## [0.2.0-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@0.1.1-alpha.6...@empathyco/x-adapter-platform@0.2.0-alpha.0) (2022-05-06)

### Features

- default implementation

### [0.1.1-alpha.6](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@0.1.1-alpha.5...@empathyco/x-adapter-platform@0.1.1-alpha.6) (2022-04-29)

**Note:** Version bump only for package @empathyco/x-adapter-platform

### [0.1.1-alpha.5](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@0.1.1-alpha.4...@empathyco/x-adapter-platform@0.1.1-alpha.5) (2022-04-29)

**Note:** Version bump only for package @empathyco/x-adapter-platform

### [0.1.1-alpha.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@0.1.1-alpha.3...@empathyco/x-adapter-platform@0.1.1-alpha.4) (2022-04-19)

**Note:** Version bump only for package @empathyco/x-adapter-platform

### [0.1.1-alpha.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@0.1.1-alpha.2...@empathyco/x-adapter-platform@0.1.1-alpha.3) (2022-04-14)

**Note:** Version bump only for package @empathyco/x-adapter-platform

### [0.1.1-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@0.1.1-alpha.1...@empathyco/x-adapter-platform@0.1.1-alpha.2) (2022-04-13)

### Build System

- change `config`

### [0.1.1-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter-platform@0.1.1-alpha.0...@empathyco/x-adapter-platform@0.1.1-alpha.1) (2022-03-31)

**Note:** Version bump only for package @empathyco/x-adapter-platform

### 0.1.1-alpha.0 (2022-02-16)

**Note:** Version bump only for package @empathyco/x-adapter-platform
