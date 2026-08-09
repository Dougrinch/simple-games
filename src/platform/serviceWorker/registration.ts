export function serviceWorkersSupported(): boolean {
  return 'serviceWorker' in navigator
}

export async function clearAppNotifications(
  registration?: ServiceWorkerRegistration,
): Promise<void> {
  if (!serviceWorkersSupported()) {
    return
  }

  const targetRegistration =
    registration ??
    (typeof navigator.serviceWorker.getRegistration === 'function'
      ? await navigator.serviceWorker.getRegistration(import.meta.env.BASE_URL)
      : undefined)

  if (
    !targetRegistration ||
    typeof targetRegistration.getNotifications !== 'function'
  ) {
    return
  }

  const notifications = await targetRegistration.getNotifications()
  for (const notification of notifications) {
    notification.close()
  }
}

export async function registerAppServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!serviceWorkersSupported()) {
    return null
  }

  const registration = await navigator.serviceWorker.register(
    `${import.meta.env.BASE_URL}sw.js`,
    {
      scope: import.meta.env.BASE_URL,
      updateViaCache: 'none',
    },
  )

  try {
    await clearAppNotifications(registration)
  } catch {
    // Notification cleanup must not break registration or application startup.
  }

  return registration
}
