import type { CSSProperties } from 'react'

export const portalStyle: CSSProperties = {
  position: 'absolute',
  pointerEvents: 'none',
  top: '68%',
  left: '50%',
  transform: 'translate(-50%, -50%) scale(calc(1 / (1 - .98 * var(--journey, 0) * var(--journey, 0))))',
  height: '26%',
  aspectRatio: '1',
  border: '1.5px solid #fffce9',
  borderRadius: '50%',
  boxShadow: '0 0 10px #ffd790, inset 0 0 10px #ffd790',
}
