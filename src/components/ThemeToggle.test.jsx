import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import ThemeToggle from './ThemeToggle.jsx'

const root = document.documentElement

afterEach(() => {
  root.classList.remove('dark')
  localStorage.clear()
})

describe('ThemeToggle', () => {
  it('starts with the light theme when no theme is saved', () => {
    render(<ThemeToggle />)
    expect(screen.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute('aria-checked', 'false')
    expect(root).not.toHaveClass('dark')
  })

  it('switches to the dark theme and saves it', () => {
    render(<ThemeToggle />)
    const toggle = screen.getByRole('switch', { name: 'Dark theme' })

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-checked', 'true')
    expect(root).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
  })

  it('switches back to the light theme and saves it', () => {
    render(<ThemeToggle />)
    const toggle = screen.getByRole('switch', { name: 'Dark theme' })

    fireEvent.click(toggle)
    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-checked', 'false')
    expect(root).not.toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('light')
  })

  it('renders switched on when the dark theme was applied before start', () => {
    root.classList.add('dark')
    render(<ThemeToggle />)
    expect(screen.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute('aria-checked', 'true')
  })
})
