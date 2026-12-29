// jsdom has neither of these, and nothing here depends on what they answer.
globalThis.ResizeObserver ??= class {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
};
window.scrollTo = () => undefined;

afterEach(() => localStorage.clear());
