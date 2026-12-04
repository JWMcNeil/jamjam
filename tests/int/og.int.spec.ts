// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { GET } from '@/app/(frontend)/og/route'

describe('/og', () => {
  it('renders a PNG', async () => {
    const res = await GET(new Request('http://localhost/og?title=Test&type=post&slug=test'))
    const bytes = new Uint8Array(await res.arrayBuffer())

    expect(res.headers.get('content-type')).toBe('image/png')
    // PNG signature
    expect([...bytes.slice(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47])
  })
})
