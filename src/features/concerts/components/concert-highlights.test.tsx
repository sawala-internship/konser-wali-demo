import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ConcertHighlights } from './concert-highlights'

describe('ConcertHighlights setlist', () => {
  it('lists the six songs in order', () => {
    render(<ConcertHighlights />)

    const songs = within(screen.getByRole('list'))
      .getAllByRole('listitem')
      .map((item) => item.children[1]?.textContent)

    expect(songs).toEqual([
      'Cari Jodoh',
      'Baik Baik Sayang',
      'Dik',
      'Yank',
      'Nenekku Pahlawanku',
      'Tomat',
    ])
  })

  it('links each song to a YouTube search in a new tab', () => {
    render(<ConcertHighlights />)

    const link = screen.getByRole('link', {
      name: 'Dengarkan Cari Jodoh di YouTube (membuka tab baru)',
    })

    expect(link).toHaveAttribute(
      'href',
      'https://www.youtube.com/results?search_query=Wali%20Cari%20Jodoh',
    )
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
