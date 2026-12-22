import { beforeEach, vi } from 'vitest'

// Some test files run in plain Node, where there is no window at all.
if (typeof window !== 'undefined') {
  // The squad is saved in localStorage: every test starts with none.
  beforeEach(() => localStorage.clear())

  // jsdom has no layout, so it doesn't implement scrolling. The router scrolls on navigation.
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo

  // jsdom knows <dialog> but not its methods. Enough of them for the squad form's tests.
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }
  }
}
