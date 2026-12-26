import { Component, createContext, useContext } from 'react'

export const ReadyCtx = createContext(true)
export const useReady = () => useContext(ReadyCtx)

// Keeps a WebGL failure from taking the whole page down.
export class GLBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err) {
    console.warn('WebGL layer disabled:', err?.message)
  }
  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children
  }
}
