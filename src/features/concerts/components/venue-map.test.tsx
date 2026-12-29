import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { getConcert } from '../data/concerts'
import { VenueMap } from './venue-map'

function renderCity(slug: string) {
  render(<VenueMap categories={getConcert(slug)!.categories} />)
  return screen.getByRole('img')
}

describe('VenueMap', () => {
  it('draws all three zones for Jakarta and marks the sold out one', () => {
    const map = renderCity('jakarta')

    expect(map).toHaveAccessibleName(
      'Denah posisi panggung dan area tiket: Festival (Berdiri), Tribun VIP (Duduk), Tribun Reguler (Sold out)',
    )
    expect(screen.getAllByText('Reg')).toHaveLength(2)
    expect(screen.getAllByText('Sold out')).toHaveLength(2)
  })

  it('draws only the zones sold in that city', () => {
    renderCity('surabaya')

    expect(screen.getByText('Festival (Berdiri)')).toBeInTheDocument()
    expect(screen.queryByText('Tribun VIP')).not.toBeInTheDocument()
    expect(screen.queryByText('Reg')).not.toBeInTheDocument()
  })

  it('renders nothing without categories', () => {
    const { container } = render(<VenueMap categories={[]} />)

    expect(container).toBeEmptyDOMElement()
  })
})
