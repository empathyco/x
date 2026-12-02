# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [19.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@19.0.0) (2026-12-02)

### Features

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


## [18.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@18.0.0) (2026-12-02)

### Features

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


## [17.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@17.0.0) (2026-12-01)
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


## [16.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@16.0.0) (2026-12-01)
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


## [15.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@15.0.0) (2026-12-01)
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


## [14.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@14.0.0) (2026-11-30)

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


## [13.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@13.0.0) (2026-11-30)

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


## [12.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@12.0.0) (2026-11-30)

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


## [11.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@11.0.0) (2026-11-30)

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


## [10.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@10.0.0) (2026-11-26)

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


## [9.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@9.0.0) (2026-11-26)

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


## [8.11.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.11.0) (2026-11-25)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [8.10.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.10.0) (2026-11-25)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [8.9.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.9.0) (2026-11-25)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [8.8.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.8.0) (2026-11-24)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [8.7.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.7.0) (2026-11-24)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [8.6.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.6.0) (2026-11-23)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [8.5.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.5.0) (2026-11-23)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [8.4.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.4.0) (2026-11-23)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [8.3.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.3.0) (2026-11-23)

### Features

* **skills:** ship validated agent skills in every package (#2203)


## [8.2.6](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.2.6) (2026-11-13)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.2.5](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.2.5) (2026-11-12)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.2.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.2.4) (2026-11-10)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.2.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.2.3) (2026-11-09)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.2.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.2.2) (2026-11-05)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.2.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.2.0...@empathyco/x-adapter@8.2.1) (2026-11-03)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.2.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.9...@empathyco/x-adapter@8.2.0) (2026-08-28)

### Features

* **skills:** add basic agent skills (skills-npm convention) to all publishable packages (#2164)


## [8.1.9](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.8...@empathyco/x-adapter@8.1.9) (2026-08-25)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.1.8](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.7...@empathyco/x-adapter@8.1.8) (2026-07-01)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.1.7](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.6...@empathyco/x-adapter@8.1.7) (2026-05-25)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.1.6](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.5...@empathyco/x-adapter@8.1.6) (2026-05-18)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.1.5](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.4...@empathyco/x-adapter@8.1.5) (2026-05-07)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.1.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.3...@empathyco/x-adapter@8.1.4) (2026-04-20)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.1.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.2...@empathyco/x-adapter@8.1.3) (2026-04-17)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.1.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.1...@empathyco/x-adapter@8.1.2) (2026-04-14)

### Bug Fixes

* latest ci changes


## [8.1.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.0...@empathyco/x-adapter@8.1.1) (2026-04-14)

### Bug Fixes

* avoid running CI on prepare release commit


## [8.1.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.0-alpha.23...@empathyco/x-adapter@8.1.0) (2026-04-13)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.1.0-alpha.23](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.0-alpha.22...@empathyco/x-adapter@8.1.0-alpha.23) (2026-04-06)

**Note:** Version bump only for package @empathyco/x-adapter





## [8.1.0-alpha.22](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.0-alpha.21...@empathyco/x-adapter@8.1.0-alpha.22) (2026-03-17)

**Note:** Version bump only for package @empathyco/x-adapter





## 8.1.0-alpha.21 (2026-03-16)

**Note:** Version bump only for package @empathyco/x-adapter





## 8.1.0-alpha.20 (2026-03-13)

* Make `eslint-config` & `prettier` great again (#2049) ([6f6ca7e](https://github.com/empathyco/x/commit/6f6ca7e)), closes [#2049](https://github.com/empathyco/x/issues/2049)





## 8.1.0-alpha.19 (2026-03-09)

- feat(deep-merge-storage-service): clean up deep-merge and storage-service deps and side effects (#20 ([668130c](https://github.com/empathyco/x/commit/668130c)), closes [#2048](https://github.com/empathyco/x/issues/2048)

## 8.1.0-alpha.18 (2026-03-05)

**Note:** Version bump only for package @empathyco/x-adapter

## 8.1.0-alpha.17 (2026-03-04)

**Note:** Version bump only for package @empathyco/x-adapter

## 8.1.0-alpha.16 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-adapter

## 8.1.0-alpha.15 (2026-03-03)

**Note:** Version bump only for package @empathyco/x-adapter

## 8.1.0-alpha.14 (2026-03-03)

- feat: x utils jest to vitest (#2031) ([75b20c0](https://github.com/empathyco/x/commit/75b20c0)), closes [#2031](https://github.com/empathyco/x/issues/2031)

## 8.1.0-alpha.13 (2026-03-03)

- chore: complete migration from Jest to Vitest, remove Jest configs an… (#2029) ([c97bdc0](https://github.com/empathyco/x/commit/c97bdc0)), closes [#2029](https://github.com/empathyco/x/issues/2029)

## 8.1.0-alpha.12 (2026-03-02)

- chore: add `jest-environment-jsdom` as a dev dependency across packages ([eae76f1](https://github.com/empathyco/x/commit/eae76f1))

## 8.1.0-alpha.11 (2026-02-27)

**Note:** Version bump only for package @empathyco/x-adapter

## 8.1.0-alpha.10 (2025-12-17)

- chore: upgrade Typescript related deps (#1948) ([19dbdd7](https://github.com/empathyco/x/commit/19dbdd7)), closes [#1948](https://github.com/empathyco/x/issues/1948)

## 8.1.0-alpha.9 (2025-09-02)

- chore: code improvement ([5d7346d](https://github.com/empathyco/x/commit/5d7346d))
- chore: core refactor ([5f6c03a](https://github.com/empathyco/x/commit/5f6c03a))
- chore: pr review ([eacfeeb](https://github.com/empathyco/x/commit/eacfeeb))
- test(x-adapter): add unit tests for httpClient functions ([f57556f](https://github.com/empathyco/x/commit/f57556f))
- feat(x-adapter): create streamHttpClient function ([991fe3c](https://github.com/empathyco/x/commit/991fe3c))

## 8.1.0-alpha.8 (2025-08-12)

- chore: remove the install-build-pack chain ([09e08fb](https://github.com/empathyco/x/commit/09e08fb))

## 8.1.0-alpha.7 (2025-08-06)

- chore(deps): update jest to 29 ([ad31210](https://github.com/empathyco/x/commit/ad31210))

## 8.1.0-alpha.6 (2025-07-16)

- chore(deps): upgrade typescript to version 5.8.3 ([e334a69](https://github.com/empathyco/x/commit/e334a69))

## 8.1.0-alpha.5 (2025-06-26)

- chore(deps): bump high confidence packages (#1810) ([892f1b2](https://github.com/empathyco/x/commit/892f1b2)), closes [#1810](https://github.com/empathyco/x/issues/1810)

## 8.1.0-alpha.4 (2025-06-06)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.1.0-alpha.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.0-alpha.2...@empathyco/x-adapter@8.1.0-alpha.3) (2025-04-14)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.1.0-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.0-alpha.1...@empathyco/x-adapter@8.1.0-alpha.2) (2025-03-19)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.1.0-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.1.0-alpha.0...@empathyco/x-adapter@8.1.0-alpha.1) (2025-01-22)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.1.0-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.3-alpha.1...@empathyco/x-adapter@8.1.0-alpha.0) (2024-05-03)

### Features

- support empty params on adapter's requests (#1459) ([11a2efc](https://github.com/empathyco/x/commit/11a2efc2d0efe5ef7e34f8feb9e1bcc389bf847a))

## [8.0.3-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.3-alpha.0...@empathyco/x-adapter@8.0.3-alpha.1) (2024-02-05)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.3-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.2...@empathyco/x-adapter@8.0.3-alpha.0) (2023-11-29)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.2-alpha.0...@empathyco/x-adapter@8.0.2) (2023-11-24)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.2-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.1-alpha.0...@empathyco/x-adapter@8.0.2-alpha.0) (2023-11-22)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.1-alpha.0...@empathyco/x-adapter@8.0.1) (2023-11-21)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.1-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.34...@empathyco/x-adapter@8.0.1-alpha.0) (2023-10-24)

**Note:** Version bump only for package @empathyco/x-adapter

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [8.0.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.34...@empathyco/x-adapter@8.0.0) (2023-10-23)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.34](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.33...@empathyco/x-adapter@8.0.0-alpha.34) (2023-09-18)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.33](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.32...@empathyco/x-adapter@8.0.0-alpha.33) (2023-08-02)

### Features

- make empty string point to live env

## [8.0.0-alpha.32](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.31...@empathyco/x-adapter@8.0.0-alpha.32) (2023-06-27)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.31](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.30...@empathyco/x-adapter@8.0.0-alpha.31) (2023-06-07)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.30](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.29...@empathyco/x-adapter@8.0.0-alpha.30) (2023-06-06)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.29](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.28...@empathyco/x-adapter@8.0.0-alpha.29) (2023-05-11)

### ⚠ BREAKING CHANGES

- **deps:** minimum node version required is 18.
- **deps:** minimum version required is node v18

### Continuous Integration

- parallelize steps [(#1174)](https://github.com/empathyco/x/pull/1174)
- restore build workflow [(#1194)](https://github.com/empathyco/x/pull/1194)

### Others

- **deps:** update node to 18 [(#1196)](https://github.com/empathyco/x/pull/1196)
- **deps:** update node to v18 [(#1175)](https://github.com/empathyco/x/pull/1175)

## [8.0.0-alpha.28](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.27...@empathyco/x-adapter@8.0.0-alpha.28) (2023-05-03)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.27](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.26...@empathyco/x-adapter@8.0.0-alpha.27) (2023-04-12)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.26](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.25...@empathyco/x-adapter@8.0.0-alpha.26) (2023-03-07)

### Bug Fixes

- **deps:** remove `only-allow` pnpm [(#1097)](https://github.com/empathyco/x/pull/1097)

## [8.0.0-alpha.25](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.24...@empathyco/x-adapter@8.0.0-alpha.25) (2023-02-08)

### Continuous Integration

- refactor `lint` command to benefit from `nx parallelisation` [(#1051)](https://github.com/empathyco/x/pull/1051)

## [8.0.0-alpha.24](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.23...@empathyco/x-adapter@8.0.0-alpha.24) (2023-02-07)

### Continuous Integration

- migrate from `npm` & `lerna bootstrap` to `pnpm` [(#1047)](https://github.com/empathyco/x/pull/1047)

## [8.0.0-alpha.23](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.22...@empathyco/x-adapter@8.0.0-alpha.23) (2023-01-25)

### Build System

- **dependencies:** update `typescript` to `4.9.4` and its dependencies to their latest version
  [(#993)](https://github.com/empathyco/x/pull/993)

## [8.0.0-alpha.22](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.21...@empathyco/x-adapter@8.0.0-alpha.22) (2023-01-23)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.21](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.20...@empathyco/x-adapter@8.0.0-alpha.21) (2023-01-20)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.20](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.19...@empathyco/x-adapter@8.0.0-alpha.20) (2023-01-18)

### Documentation

- add `license` and improve `readme` [(#968)](https://github.com/empathyco/x/pull/968)

## [8.0.0-alpha.19](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.18...@empathyco/x-adapter@8.0.0-alpha.19) (2023-01-10)

### Documentation

- add mutable schemas examples [(#967)](https://github.com/empathyco/x/pull/967)

## [8.0.0-alpha.18](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.17...@empathyco/x-adapter@8.0.0-alpha.18) (2023-01-06)

### Build System

- **deps:** update dependencies

## [8.0.0-alpha.17](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.16...@empathyco/x-adapter@8.0.0-alpha.17) (2023-01-03)

### Build System

- **deps:** update `vue` to version `2.7` [(#971)](https://github.com/empathyco/x/pull/971)

## [8.0.0-alpha.16](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.15...@empathyco/x-adapter@8.0.0-alpha.16) (2022-12-30)

### Documentation

- create Readme for x-adapter [(#921)](https://github.com/empathyco/x/pull/921)

## [8.0.0-alpha.15](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.14...@empathyco/x-adapter@8.0.0-alpha.15) (2022-12-29)

### ⚠ BREAKING CHANGES

- MutableSchema now receives a Source and a Target object instead of a Schema
- $replace, $extends and $override function types now reflect the allowed operations more correctly.

### Bug Fixes

- mutable schema types [(#960)](https://github.com/empathyco/x/pull/960)

## [8.0.0-alpha.14](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.13...@empathyco/x-adapter@8.0.0-alpha.14) (2022-12-19)

### ⚠ BREAKING CHANGES

- `getSafePropertyChain` moved to `@empathyco/x-utils` package.

### Code Refactoring

- add types to `getSafePropertyChain` and move it to `@empatyco/x-utils` [(#940)](https://github.com/empathyco/x/pull/940)

## [8.0.0-alpha.13](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.12...@empathyco/x-adapter@8.0.0-alpha.13) (2022-12-16)

### Continuous Integration

- use matrix steps and jest projects [(#919)](https://github.com/empathyco/x/pull/919)

## [8.0.0-alpha.12](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.11...@empathyco/x-adapter@8.0.0-alpha.12) (2022-11-28)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.11](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.10...@empathyco/x-adapter@8.0.0-alpha.11) (2022-10-14)

### Continuous Integration

- update `runners` version [(#740)](https://github.com/empathyco/x/pull/740)

## [8.0.0-alpha.10](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.9...@empathyco/x-adapter@8.0.0-alpha.10) (2022-09-27)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.9](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.8...@empathyco/x-adapter@8.0.0-alpha.9) (2022-09-16)

### Features

- **x-adapter:** clean empty params [(#716)](https://github.com/empathyco/x/pull/716)

## [8.0.0-alpha.8](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.7...@empathyco/x-adapter@8.0.0-alpha.8) (2022-09-13)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.7](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.6...@empathyco/x-adapter@8.0.0-alpha.7) (2022-09-09)

### Features

- disable `@typescript-eslint/no-extra-parens` rule [(#715)](https://github.com/empathyco/x/pull/715)

## [8.0.0-alpha.6](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.5...@empathyco/x-adapter@8.0.0-alpha.6) (2022-08-24)

### Features

- **adapter:** disable cancel http client [(#658)](https://github.com/empathyco/x/pull/658)

## [8.0.0-alpha.5](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.4...@empathyco/x-adapter@8.0.0-alpha.5) (2022-08-19)

**Note:** Version bump only for package @empathyco/x-adapter

## [8.0.0-alpha.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.3...@empathyco/x-adapter@8.0.0-alpha.4) (2022-07-26)

### Features

- Do not flatten body params in fetch http client. [(#624)](https://github.com/empathyco/x/pull/624)

## [8.0.0-alpha.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.2...@empathyco/x-adapter@8.0.0-alpha.3) (2022-06-24)

### Features

- **x-adapter:** Add `sendParamsInBody` option to `RequestOptions` [(#577)](https://github.com/empathyco/x/pull/577)

## [8.0.0-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter@8.0.0-alpha.1...@empathyco/x-adapter@8.0.0-alpha.2) (2022-06-23)

### Bug Fixes

- Remove `@empathyco/x-platform-adapter` dependency from library code. [(#575)](https://github.com/empathyco/x/pull/575)

## [8.0.0-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.33...@empathyco/x-adapter@8.0.0-alpha.1) (2022-06-21)

### Features

- remove old adapter package and use the new one [(#568)](https://github.com/empathyco/x/pull/568)

## [8.0.0-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter-next@0.1.1-alpha.0...@empathyco/x-adapter-next@0.2.0-alpha.0) (2022-03-16)

### Features

- add basic types
- **utils:** add `interpolate` function
- add `endpointAdapterFactory` [(#378)](https://github.com/empathyco/x/pull/378)
- **schemas:** add Schema types [(#388)](https://github.com/empathyco/x/pull/388)
- **mappers:** Add `schemaMapperFactory` [(#411)](https://github.com/empathyco/x/pull/411)
- **http-clients:** add `fetchHttpClient`
- **http-clients:** Add `beaconHttpClient` [(#420)](https://github.com/empathyco/x/pull/420)
- **schemas:** add `createMutableSchema` utility
- default implementation
- split adapter interface into `EndpointAdapter` and `ExtendableEndpointAdapter`
- **mappers:** allow passing raw values to `subSchema.$context` using functions
- add support for `object` params in `httpClients`
- **mappers:** add `combineMappers` util.
-

### Build System

- change `config`
- **deps:** update eslint-plugin dependencies [(#447)](https://github.com/empathyco/x/pull/447)
- Add suppport to interpolate deep paramteres in the endpoint. [(#523)](https://github.com/empathyco/x/pull/523)

### Code Refactoring

- restructure folders organisation

## [7.0.0-alpha.33](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.32...@empathyco/x-adapter@7.0.0-alpha.33) (2022-06-16)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.32](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.31...@empathyco/x-adapter@7.0.0-alpha.32) (2022-06-09)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.31](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.30...@empathyco/x-adapter@7.0.0-alpha.31) (2022-06-08)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.30](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.29...@empathyco/x-adapter@7.0.0-alpha.30) (2022-05-13)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.29](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.28...@empathyco/x-adapter@7.0.0-alpha.29) (2022-05-11)

### ⚠ BREAKING CHANGES

- Request types moved to `x-types` package. Change the imports from `x-adapter` to `x-type`.
- Removed `TaggingInfo` type. Use `TaggingRequest` from `@empathyco/x-types` instead.

### Features

- move `Request` types to `x-types` package

## [7.0.0-alpha.28](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.27...@empathyco/x-adapter@7.0.0-alpha.28) (2022-05-06)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.27](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.26...@empathyco/x-adapter@7.0.0-alpha.27) (2022-04-29)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.26](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.25...@empathyco/x-adapter@7.0.0-alpha.26) (2022-04-29)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.24](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.23...@empathyco/x-adapter@7.0.0-alpha.24) (2022-04-14)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.23](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.22...@empathyco/x-adapter@7.0.0-alpha.23) (2022-04-07)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.22](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.21...@empathyco/x-adapter@7.0.0-alpha.22) (2022-04-07)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.21](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.20...@empathyco/x-adapter@7.0.0-alpha.21) (2022-04-05)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.20](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.19...@empathyco/x-adapter@7.0.0-alpha.20) (2022-04-05)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.19](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.18...@empathyco/x-adapter@7.0.0-alpha.19) (2022-04-04)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.18](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.17...@empathyco/x-adapter@7.0.0-alpha.18) (2022-04-01)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.17](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.16...@empathyco/x-adapter@7.0.0-alpha.17) (2022-04-01)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.16](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.15...@empathyco/x-adapter@7.0.0-alpha.16) (2022-03-31)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.15](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.14...@empathyco/x-adapter@7.0.0-alpha.15) (2022-03-11)

### ⚠ BREAKING CHANGES

- Remove `selected` and `previous` logic from related tags.
- Remove `EmpathyRequestRelatedTagsQueryMapper`.

### Features

- move related tags concatenation logic [(#365)](https://github.com/empathyco/x/pull/365)

## [7.0.0-alpha.14](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.13...@empathyco/x-adapter@7.0.0-alpha.14) (2022-03-08)

### Features

- update typescript

## [7.0.0-alpha.13](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.12...@empathyco/x-adapter@7.0.0-alpha.13) (2022-02-28)

## [7.0.0-alpha.12](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.11...@empathyco/x-adapter@7.0.0-alpha.12) (2022-02-17)

## [7.0.0-alpha.11](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.10...@empathyco/x-adapter@7.0.0-alpha.11) (2022-02-10)

### Features

- **search-adapter:** detect adblockers and use fetch instead of beacon for tracking

## [7.0.0-alpha.10](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.9...@empathyco/x-adapter@7.0.0-alpha.10) (2022-02-08)

### Build System

- Fix colors.js dependency issue

## [7.0.0-alpha.9](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.8...@empathyco/x-adapter@7.0.0-alpha.9) (2021-12-29)

### Features

- **next-queries:** add `isCurated` property to `NextQuery` model

## [7.0.0-alpha.8](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.7...@empathyco/x-adapter@7.0.0-alpha.8) (2021-11-30)

### Features

- **related-tags:** add `isCurated` property to related tags

## [7.0.0-alpha.7](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.6...@empathyco/x-adapter@7.0.0-alpha.7) (2021-11-29)

### ⚠ BREAKING CHANGES

- **storage-service:** `StorageService` has been renamed to `BrowserStorageService`.

### Features

- **storage-service:** Rename `StorageService` to `BrowserStorageService`

### Build System

- update jest dependencies

## [7.0.0-alpha.6](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.5...@empathyco/x-adapter@7.0.0-alpha.6) (2021-11-22)

### Features

- update `Tagging` model

## [7.0.0-alpha.5](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.4...@empathyco/x-adapter@7.0.0-alpha.5) (2021-10-25)

### Features

- **plugin:** minimise initial duplicated requests using a debounce
- **related-tags:** change the request mapper logic

### Styling

- add pre-commit hooks to run eslint and prettier

## [7.0.0-alpha.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.3...@empathyco/x-adapter@7.0.0-alpha.4) (2021-09-22)

**Note:** Version bump only for package @empathyco/x-adapter

## [7.0.0-alpha.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.2...@empathyco/x-adapter@7.0.0-alpha.3) (2021-09-15)

### Features

- **search:** save `Redirection`'s entities

## [7.0.0-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.1...@empathyco/x-adapter@7.0.0-alpha.2) (2021-09-10)

### Features

- **adapter:** Add new Extra Params interface to all the current Requests interfaces
- **search:** add origin to the request

## [7.0.0-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter@7.0.0-alpha.0...@empathyco/x-adapter@7.0.0-alpha.1) (2021-08-24)

### Features

- **request:** update search request type to include the new extra params

## [7.0.0-alpha.0](https://github.com/empathyco/x/compare/@empathyco/x-adapter@6.2.0-alpha.8...@empathyco/x-adapter@7.0.0-alpha.0) (2021-08-11)

### ⚠ BREAKING CHANGES

- **facets-next:** Rename `EmpathyFilterMapper` to `EmpathyFacetFilterMapper`. Response filter
  mappers now map the API value in the `id` filters property. `EmpathyHierarchicalFacetMapper` now
  flattens and stores all the filters in the `filter` property. `EmpathyHierarchicalFacetMapper` now
  only maps filters ids in `HierarchicalFilter` children. Bump up `@empathyco/x-types` major version
  in `@empathyco/x-adapter`.

### Features

- **facets-next:** add support for the new search types in search adapter

## [6.2.0-alpha.8](https://github.com/empathyco/x/compare/@empathyco/x-adapter@6.2.0-alpha.7...@empathyco/x-adapter@6.2.0-alpha.8) (2021-08-05)

**Note:** Version bump only for package @empathyco/x-adapter

## [6.2.0-alpha.7](https://github.com/empathyco/x/compare/@empathyco/x-adapter@6.2.0-alpha.6...@empathyco/x-adapter@6.2.0-alpha.7) (2021-08-05)

**Note:** Version bump only for package @empathyco/x-adapter

## [6.2.0-alpha.6](https://github.com/empathyco/x/compare/@empathyco/x-adapter@6.2.0-alpha.5...@empathyco/x-adapter@6.2.0-alpha.6) (2021-08-03)

### Build System

- Update TypeScript to 4.3.5.Update TSLib to 2.3.5.

## [6.2.0-alpha.5](https://github.com/empathyco/x/compare/@empathyco/x-adapter@6.2.0-alpha.4...@empathyco/x-adapter@6.2.0-alpha.5) (2021-07-29)

### Build System

- use 2 different versions of search-types

## [6.2.0-alpha.4](https://github.com/empathyco/x/compare/@empathyco/x-adapter@6.2.0-alpha.3...@empathyco/x-adapter@6.2.0-alpha.4) (2021-07-28)

**Note:** Version bump only for package @empathyco/x-adapter

## [6.2.0-alpha.3](https://github.com/empathyco/x/compare/@empathyco/x-adapter@6.2.0-alpha.1...@empathyco/x-adapter@6.2.0-alpha.3) (2021-07-27)

**Note:** Version bump only for package @empathyco/x-adapter

## [6.2.0-alpha.2](https://github.com/empathyco/x/compare/@empathyco/x-adapter@6.2.0-alpha.1...@empathyco/x-adapter@6.2.0-alpha.2) (2021-07-20)

**Note:** Version bump only for package @empathyco/x-adapter

## [6.2.0-alpha.1](https://github.com/empathyco/x/compare/@empathyco/x-adapter@6.2.0-alpha.0...@empathyco/x-adapter@6.2.0-alpha.1) (2021-07-20)

### Continuous Integration

- Fix publishing in x-components. Normalize build scripts. [(#46)](https://github.com/empathyco/x/pull/46)

## 6.2.0-alpha.0 (2021-07-14)

### Features

- prepare `search-adapter` for the mono-repo
- update `search-adapter` package information [(#33)](https://github.com/empathyco/x/pull/33)

## 6.1.0 (2020/06/03)

- Add support for optional `children` property in `HierarchicalFilters`.
- Update `@empathy/search-types` to version `9.0.0`.

## 6.0.0 (2020/04/16)

- Add new template config inside the `FacetConfig` model.
- Update `@empathy/search-types` to version `8.0.0-alpha.1` and `@empathy/jest-utils` to
- version `1.3.0`.
- Add new facet mapper `EmpathyBooleanFilterMapper` which maps `selected`, `value`,
- `totalResults` properties removed from `EmpathyFilterMapper`.
- Add `EmpathyBooleanFilterMapper` mapper to `DEPENDENCIES.ResponseMappers.simpleFilter`,
- `DEPENDENCIES.ResponseMappers.hierarchicalFilter`,
- `DEPENDENCIES.ResponseMappers.numberRangeFilter` dependencies.
- Modified `EmpathyRequestFiltersSolrSyntaxMapper` to accept `BooleanFilter` and
- `EditableNumberRangeFilter`.
- Renamed `EmpathyNumberRangeFilter` `value` map to `range`.
- Modified `facets` from `SearchResponse` to make it optional.
- Update `SearchRequest` interface removing the unused `SortDirection` parameter.
- Add `EmpathyRequestSortMapper` mapper.

## 5.0.0 (2020/01/07)

- Add new facet mappers `EmpathyFacetMapper`, `EmpathySimpleFacetMapper`,
- `EmpathyHierarchicalFacetMapper`, and `EmpathyNumberRangeFacetMapper`.
- Add new filter mappers `EmpathyFilterMapper`, `EmpathySimpleFilterMapper`,
- `EmpathyHierarchicalFilterMapper`, and `EmpathyNumberRangeFilterMapper`.
- Replace facet mappers in `DEPENDENCIES.ResponseMappers.facets` with the new ones.
- Remove `DEPENDENCIES.ResponseMappers.filter` dependency.
- Add `DEPENDENCIES.ResponseMappers.simpleFilter`,
- `DEPENDENCIES.ResponseMappers.hierarchicalFilter`,
- `DEPENDENCIES.ResponseMappers.numberRangeFilter` with the new filter mappers.
- Remove `filterDeepness` and `facetName` from `FilterValueMapperParams` interface. Now the
- facet name can be got from the `filter` as `facetId` property.
- Add `FacetModelName` and `FilterModelName` types.
- Replace `filterModelName` prop by `modelName` in the `FacetConfig` interface. Now it has
- the `FacetModelName` type.

## 4.1.0 2020/09/21

- Allow passing headers through the request
- Add `sortDirection` optional parameter to `EmpathySearchRequest` and `SearchRequest`
- Add api-extractor and improve build

## 4.0.0 2020/07/30

- Update `@empathy/get-safe-property-chain`, `@empathy/logger`, `@empathy/storage-service`,
- `@empathybroker/deep-merge` dependencies.
- Change StorageService's localStorage access lazy.
- Add ESM build
- Change next query mapper facets to be an array instead of an object.
- Add optional `addConfigChangedListener` and `removeConfigChangedListener` methods to
- subscribe and unsubscribe to config changes.
- Change default search endpoint from
- `api{env}.empathybroker.com/search/v1/query/{instance}/search` to
- `api{env}.empathybroker.com/search/v1/query/{instance}/searchX`
- Update `@empathy/search-types` to version `5.0.0` and mappers accordingly

## 3.2.2 (2020/06/18)

- Check `rawFilter.value` in `EmpathyRangeFilterMapper` to avoid error

## 3.2.1 (2020/04/14)

- Fix `empathy-facet-mapper` not mapping dynamic filters children property.

## 3.2.0 (2020/03/09)

- Remove warnings about tagging events on production

## 3.1.0 (2020/02/04)

- Add `isWishlisted` field mapping to `mapResult`'s
- Externalized in `empathy-search-request.mapper` the logic of appending related tags to the
- query to a new mapper
- Now `empathy-queryable-request.mapper` uses `empathy-request-related-tags-query.mapper` to
- generate the new query with related tags
- Added new request param mapper `empathy-request-related-tags-query.mapper` which
- concatenates related tags with the query
- Now `QueryableRequest` request type allows optionally related tags
- Add the `rawResponse` to `beforeResponseTransformed`'s hook context

## 3.0.1

- Update `@empathy/get-safe-property-chain`, `@empathy/logger`, `@empathy/search-types` and
- `@empathybroker/deep-merge` to use minor version
- Set a fixed `@empathybroker/eb-tslint` version

## 3.0.0

- Add new entity `showTagging` used for tracking when te response of a feature has been
- displayed to the user.
- Remove first filter auto-selection from `empathy-suggestion-facets.mapper`
- Add `checkout` to `TrackingResultConfig` interface
- Removed `preselected` property
- Added discovery wall features: `getClicksRecommendations`, `getQueriesRecommendations`,
- `getSectionRecommendations`, `getUserRecommendations`

## 2.1.0

- Cache API responses with a configurable TTL per feature and invalidation

## 2.0.0

- Remove `needsParentFilter` and `entityDetected` properties

## 1.1.0

- Fixed hierarchical filters not mapping parent selected property correctly
- Removed `toLowerCase` transformation from `rawResult.name` in `empathy-result.mapper`
- `RecommendationsRequest` now also extends `Partial<QueryableRequest>`
- `EmpathyFilterMapper` now maps selected state to ancestors if it is true.
- Now the filters selected state only relies on the previous filter selected state, not on
- the API response.
- Set `entityDetected` filters property to false, before removing it in a future PR.

## 1.0.2

- Made raw filters selected property optional

## 1.0.1

- Fixed feature-requestor not mapping falsy values

## 1.0.0

- First search adapter version
