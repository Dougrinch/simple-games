import { afterEach, expect, it, vi } from 'vitest'

import { registerAppServiceWorker } from './registration'

afterEach(() => {
  Reflect.deleteProperty(navigator, 'serviceWorker')
  vi.restoreAllMocks()
})

it('closes every existing notification when the application registers', async () => {
  const firstClose = vi.fn()
  const secondClose = vi.fn()
  const registration = {
    getNotifications: vi.fn().mockResolvedValue([
      { close: firstClose },
      { close: secondClose },
    ]),
  } as unknown as ServiceWorkerRegistration
  const register = vi.fn().mockResolvedValue(registration)
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { register },
  })

  await expect(registerAppServiceWorker()).resolves.toBe(registration)

  expect(register).toHaveBeenCalledWith('/sw.js', {
    scope: '/',
    updateViaCache: 'none',
  })
  expect(registration.getNotifications).toHaveBeenCalledOnce()
  expect(firstClose).toHaveBeenCalledOnce()
  expect(secondClose).toHaveBeenCalledOnce()
})
