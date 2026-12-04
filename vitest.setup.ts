import '@testing-library/jest-dom/vitest'

// jsdom's <dialog> has no showModal() or close(), so we add minimal versions.
// They mimic what a real browser does to the element, so tests exercise our
// component's logic, not a mock of it.
HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '')
}

HTMLDialogElement.prototype.close = function close() {
    if (!this.hasAttribute('open')) return
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
}
