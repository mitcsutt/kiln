# Architecture decision records

Each record captures one decision: the context, what was decided, and what follows from it. Records are numbered and never rewritten to change a decision. To change a decision, add a new record that supersedes the old one, and mark the old one `Superseded by NNNN`.

| #                                                       | Decision                                                     | Status                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| [0001](0001-standalone-repo-and-naming.md)              | Standalone repo, `@mitcsutt/kiln-*` naming                   | Accepted                                                   |
| [0002](0002-port-by-copy.md)                            | Port by copy, rename Press to Kiln                           | Accepted                                                   |
| [0003](0003-theming-model.md)                           | Token contract, `paper` default, opt-in presets              | Accepted, amended by 0030                                  |
| [0004](0004-react-18-and-19.md)                         | Support React 18 and 19                                      | Accepted, amended by 0046                                  |
| [0005](0005-library-build.md)                           | Vite library mode for every runtime package                  | Accepted, amended by 0022 and 0046                         |
| [0006](0006-toolchain.md)                               | Monorepo toolchain                                           | Accepted                                                   |
| [0007](0007-shared-config-packages.md)                  | Shared ESLint, Prettier and TS config packages               | Accepted                                                   |
| [0008](0008-versioning-and-release.md)                  | Changesets, independent versions, start at 0.1.0             | Accepted, amended by 0017 and 0032                         |
| [0009](0009-docs-and-storybook.md)                      | Fumadocs for public docs, Storybook as workbench             | Accepted, amended by 0034                                  |
| [0010](0010-information-architecture.md)                | One nested tree for docs and Storybook                       | Accepted, amended by 0036                                  |
| [0011](0011-ai-tooling.md)                              | Agent skills via TanStack Intent, plus llms.txt              | Accepted                                                   |
| [0012](0012-design-standards.md)                        | Carry over the design and authoring standards                | Accepted, amended by 0030 and 0052                         |
| [0013](0013-licence-and-visibility.md)                  | MIT licence, written as public from the start                | Accepted, amended by 0032                                  |
| [0014](0014-config-package-shape.md)                    | Shape of the shared config packages                          | Accepted                                                   |
| [0015](0015-kiln-ui-port.md)                            | How `kiln-ui` was ported: theming, build, tests              | Accepted                                                   |
| [0016](0016-trusted-publishing.md)                      | Trusted publishing, off until switched on                    | Accepted, amended by 0032                                  |
| [0017](0017-kiln-forms-port.md)                         | How `kiln-forms` was ported: names, entries, checks          | Accepted, amended by 0024                                  |
| [0018](0018-storybook-workbench.md)                     | How the Storybook workbench is built and tested              | Accepted, amended by 0026, 0027 and 0031                   |
| [0019](0019-docs-site.md)                               | How the docs site is built: Fumadocs core, Kiln chrome       | Accepted, amended by 0025, 0029, 0033, 0034, 0035 and 0046 |
| [0020](0020-agent-skills.md)                            | How the agent skills are built from the docs                 | Accepted, amended by 0038                                  |
| [0021](0021-forms-context-in-nested-components.md)      | Typed form context for nested components in `kiln-forms`     | Accepted                                                   |
| [0022](0022-linked-consumers.md)                        | Linked consumers resolve built output through `kiln-dist`    | Accepted, amended by 0046                                  |
| [0023](0023-theme-script-entry.md)                      | A React-free `theme-script` entry that plain Node loads      | Accepted, amended by 0046 and 0047                         |
| [0024](0024-kiln-forms-source-layout.md)                | `kiln-forms` source layout: components by group, no `core`   | Accepted                                                   |
| [0025](0025-colocated-examples.md)                      | Docs examples live beside their code, sliced per export      | Superseded by 0028                                         |
| [0026](0026-docs-examples-in-storybook.md)              | Docs examples run as Storybook stories                       | Superseded by 0028                                         |
| [0027](0027-storybook-tests-without-isolation.md)       | Story tests share one page per worker, not one per file      | Accepted                                                   |
| [0028](0028-docs-stories.md)                            | Docs examples are stories tagged `docs`, opted in one by one | Accepted                                                   |
| [0029](0029-generated-reference-pages.md)               | Reference pages are generated from TSDoc and stories         | Accepted, amended by 0046                                  |
| [0030](0030-theme-family-without-ai-tells.md)           | New themes without the second-order AI tells                 | Accepted, amended by 0045 and 0053                         |
| [0031](0031-storybook-theme-matrix-on-theme-changes.md) | Story tests run every theme only when themes change          | Accepted                                                   |
| [0032](0032-public-before-1-0.md)                       | The repository goes public before `1.0.0`                    | Accepted                                                   |
| [0033](0033-docs-sections.md)                           | The docs sidebar shows one package at a time                 | Accepted                                                   |
| [0034](0034-docs-on-cloudflare-workers.md)              | The docs site is a static export on Cloudflare Workers       | Accepted, amended by 0046                                  |
| [0035](0035-code-highlighting.md)                       | CodeBlock highlights code through an opt-in Shiki entry      | Accepted, amended by 0046                                  |
| [0036](0036-ai-tooling-page.md)                         | AI tooling gets a docs page under Tooling                    | Accepted                                                   |
| [0037](0037-app-structure.md)                           | Kiln recommends a structure for React web apps               | Accepted                                                   |
| [0038](0038-variant-blocks.md)                          | Stack-specific docs content goes in variant blocks           | Accepted, amended by 0046                                  |
| [0039](0039-subpath-or-package.md)                      | A small add-on is a subpath entry; a family is a package     | Accepted                                                   |
| [0040](0040-kiln-dnd.md)                                | kiln-dnd: dnd-kit's DOM engine, Kiln's own keyboard model    | Accepted                                                   |
| [0041](0041-kiln-charts.md)                             | How kiln-charts is built: hidden engine, SSR frame           | Accepted                                                   |
| [0042](0042-date-and-time-pickers.md)                   | Date and time pickers are built on `Intl`, with ISO values   | Accepted, amended by 0044                                  |
| [0043](0043-forms-drag-and-drop.md)                     | kiln-forms drags Repeater items through an optional `./dnd`  | Accepted                                                   |
| [0044](0044-opt-in-parts-are-separate-exports.md)       | An opt-in part that brings heavy code is a separate export   | Accepted                                                   |
| [0045](0045-four-themes-each-with-a-goal.md)            | Four built-in themes, each with a goal                       | Accepted                                                   |
| [0046](0046-kiln-docs.md)                               | `kiln-docs`: a publishable docs foundation, kiln first       | Accepted, amended by 0047, 0048 and 0049                   |
| [0047](0047-kiln-docs-frozen-surface.md)                | kiln-docs freezes its public surface before it's published   | Accepted, amended by 0049                                  |
| [0048](0048-kiln-docs-smoke-and-release.md)             | kiln-docs is proven by an outside site before its release    | Accepted, amended by 0049                                  |
| [0049](0049-kiln-docs-pagefind.md)                      | kiln-docs searches with Pagefind by default                  | Accepted                                                   |
| [0050](0050-demo-app.md)                                | A demo app that uses every export                            | Accepted                                                   |
| [0051](0051-grid-items-fit-content.md)                  | Grid items fit their content; drags stay in the grid         | Accepted                                                   |
| [0052](0052-focus-takes-the-themes-hue.md)              | Focus takes the theme's own hue                              | Accepted                                                   |
| [0053](0053-ledger-graphite-and-ruling.md)              | Ledger: graphite and ruling, with ink actions                | Accepted                                                   |
| [0054](0054-bottom-bar-is-fixed.md)                     | AppShell's bottom bar is fixed, not sticky                   | Accepted                                                   |
| [0055](0055-csp-safe-scroll-lock.md)                    | Modal overlays lock scroll without a runtime style element   | Accepted                                                   |

New records use the next number and the same headings: Status, Context, Decision, Consequences.
