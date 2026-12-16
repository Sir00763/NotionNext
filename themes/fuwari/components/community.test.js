import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { siteConfig } from '@/lib/config'
import { getFuwariMenuLinks } from './menu'
import MobileNav from './MobileNav'
import SocialButton from './SocialButton'

jest.mock('@/lib/config', () => ({ siteConfig: jest.fn() }))
jest.mock('@/components/SmartLink', () => {
  return function Link({ children, ...props }) {
    return <a {...props}>{children}</a>
  }
})
jest.mock('@/lib/plugins/mailEncrypt', () => ({ handleEmailClick: jest.fn() }))

beforeEach(() => {
  siteConfig.mockImplementation((key, fallback, config = {}) => {
    if (key === 'CUSTOM_MENU' || key === 'ENABLE_RSS') return true
    return config[key] ?? fallback
  })
})

test('keeps navigation and community available when Notion returns an empty menu', () => {
  const links = getFuwariMenuLinks({ customMenu: [] })
  expect(links.some(link => link.href === '/')).toBe(true)
  expect(links.find(link => link.name === '社群交流').subMenus.map(link => link.href)).toEqual([
    'https://t.me/+H_6vFn23BtRmYjQ1',
    'https://qm.qq.com/q/kQI8hf39kI'
  ])
})

test('shows the community dropdown after five existing menu items on mobile', () => {
  const customMenu = Array.from({ length: 6 }, (_, id) => ({ id, name: `Menu ${id}`, href: `/menu-${id}` }))
  render(<MobileNav customMenu={customMenu} />)
  fireEvent.click(screen.getByRole('button', { name: '打开导航菜单' }))
  fireEvent.click(screen.getByRole('button', { name: '社群交流' }))
  expect(screen.getByRole('link', { name: 'Telegram 交流群' })).toHaveAttribute('href', 'https://t.me/+H_6vFn23BtRmYjQ1')
  expect(screen.getByRole('link', { name: 'QQ 数字游民交流群' })).toHaveAttribute('href', 'https://qm.qq.com/q/kQI8hf39kI')
  expect(screen.getByRole('link', { name: 'Menu 5' })).toBeVisible()
})

test('shows labelled social community links and hides RSS even when feeds are enabled', () => {
  render(<SocialButton />)
  expect(screen.getByRole('link', { name: 'Telegram 交流群' })).toHaveAttribute('target', '_blank')
  expect(screen.getByRole('link', { name: 'QQ 数字游民交流群' })).toHaveAttribute('rel', 'noopener noreferrer')
  expect(screen.queryByRole('link', { name: 'RSS' })).not.toBeInTheDocument()
})

test('uses configured community links and avoids a duplicate community menu', () => {
  siteConfig.mockImplementation((key, fallback) => ({
    CUSTOM_MENU: true,
    CONTACT_TELEGRAM: 'https://t.me/configured',
    CONTACT_QQ: 'https://qm.qq.com/q/configured'
  })[key] ?? fallback)
  const links = getFuwariMenuLinks({ customMenu: [{ name: '社群交流', href: '#' }] })
  expect(links).toHaveLength(1)
  expect(links[0].subMenus.map(link => link.href)).toEqual(['https://t.me/configured', 'https://qm.qq.com/q/configured'])
})
