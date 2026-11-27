'use client'

import { CodeBlock, type CodeToken } from '@mitcsutt/kiln-ui'
import type { ReactNode } from 'react'
import styles from './Preview.module.css'

/**
 * `padded` (default) for most components, `centered` for a lone control or overlay
 * trigger, `bleed` for compositions that bring their own edges, and `frame` for a
 * full-screen frame (AppShell) shown in a fixed-height window that scrolls. A frame's fixed
 * parts, such as AppShell's bottom bar, pin to that window rather than to the page.
 */
export type PreviewLayout = 'padded' | 'centered' | 'bleed' | 'frame'

/**
 * A live example and the code that renders it. `data-kiln-component` stops Prose from
 * styling the example's insides, as it does for any Kiln component.
 */
export function Preview({
  code,
  tokens,
  layout = 'padded',
  children,
}: {
  code: string
  tokens?: CodeToken[][]
  layout?: PreviewLayout
  children: ReactNode
}) {
  return (
    <figure className={styles.preview} data-kiln-component="preview">
      <div className={styles.stage} data-layout={layout} data-example-stage="">
        {layout === 'frame' ? <div className={styles.window}>{children}</div> : children}
      </div>
      <CodeBlock code={code} language="TSX" tokens={tokens} className={styles.code} />
    </figure>
  )
}
