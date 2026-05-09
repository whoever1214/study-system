import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { nextTick } from 'vue'

const routes = [
  {
    path: '/',
    component: { template: '<div>home</div>' }
  },
  {
    path: '/reports',
    component: { template: '<div>report center</div>' }
  },
  {
    path: '/reports/:id',
    component: { template: '<div>report detail</div>' }
  },
  {
    path: '/reports/:id/analysis',
    component: { template: '<div>report analysis</div>' }
  },
  {
    path: '/error-book',
    component: { template: '<div>error book</div>' }
  },
  {
    path: '/error-book/:id/retry',
    component: { template: '<div>retry training</div>' }
  },
  {
    path: '/tasks',
    component: { template: '<div>task center</div>' }
  },
  {
    path: '/tasks/:id/execute',
    component: { template: '<div>task execution</div>' }
  },
  {
    path: '/profile',
    component: { template: '<div>profile</div>' }
  }
]

export async function mountWithRouter(component, initialPath) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes
  })

  await router.push(initialPath)
  await router.isReady()

  const wrapper = mount(component, {
    attachTo: document.body,
    global: {
      plugins: [router]
    }
  })

  await flushUi()

  return { wrapper, router }
}

export async function flushUi() {
  await nextTick()
  await Promise.resolve()
  await Promise.resolve()
  await nextTick()
}

export async function flushAsyncWork() {
  await flushUi()
  await flushUi()
  await flushUi()
}

export async function waitForCondition(checker, errorMessage = 'Timed out waiting for condition', attempts = 20) {
  for (let index = 0; index < attempts; index += 1) {
    await flushAsyncWork()
    if (checker()) {
      return
    }
  }

  throw new Error(errorMessage)
}

export async function waitForText(wrapper, text, attempts = 20) {
  await waitForCondition(
    () => wrapper.text().includes(text),
    `Timed out waiting for text: ${text}`,
    attempts
  )
}

export async function waitForRoute(router, fullPath, attempts = 20) {
  await waitForCondition(
    () => router.currentRoute.value.fullPath === fullPath,
    `Timed out waiting for route: ${fullPath}, current: ${router.currentRoute.value.fullPath}`,
    attempts
  )
}
