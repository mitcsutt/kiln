import { apiMarkdown, cell, decisionsMarkdown } from './to-markdown'

describe('decisionsMarkdown', () => {
  it('numbers the two choices and marks the chosen one', () => {
    const page = [
      'Which is clearer?',
      '',
      '<DecisionPair>',
      '<Choice title="A folder per module" chosen={true}>',
      '',
      '```txt',
      'hooks/useSelection/',
      '```',
      '',
      '</Choice>',
      '<Choice title="Flat files">',
      '',
      'Loose files.',
      '',
      '</Choice>',
      '</DecisionPair>',
      '',
      '**Why:** one shape.',
    ].join('\n')
    expect(decisionsMarkdown(page)).toBe(
      [
        'Which is clearer?',
        '',
        '**1. A folder per module** (chosen)',
        '',
        '```txt\nhooks/useSelection/\n```',
        '',
        '**2. Flat files**',
        '',
        'Loose files.',
        '',
        '',
        '**Why:** one shape.',
      ].join('\n'),
    )
  })

  it('dedents the processed Markdown and leaves tags in code alone', () => {
    const processed =
      '<DecisionPair>\n  <Choice title="One" chosen="true">\n    ```ts\n    const a = 1\n    ```\n  </Choice>\n</DecisionPair>\n\n```mdx\n<Choice title="Kept">\n```'
    expect(decisionsMarkdown(processed)).toBe(
      '**1. One** (chosen)\n\n```ts\nconst a = 1\n```\n\n\n```mdx\n<Choice title="Kept">\n```',
    )
  })
})

describe('cell', () => {
  it('escapes backslashes before pipes so a trailing backslash cannot unescape the pipe', () => {
    expect(cell('a|b')).toBe('a\\|b')
    expect(cell('a\\|b')).toBe('a\\\\\\|b')
    expect(cell('C:\\dir\\')).toBe('C:\\\\dir\\\\')
  })

  it('renders backslashes and pipes as one table cell', () => {
    const markdown = apiMarkdown({
      name: 'Thing',
      package: 'x',
      file: 'x',
      kind: 'component',
      description: '',
      props: [{ name: 'p', type: 'string', description: 'a\\|b\nc' }],
    } as never)
    expect(markdown).toContain('| `p` | `string` |  | a\\\\\\|b c |')
  })
})
