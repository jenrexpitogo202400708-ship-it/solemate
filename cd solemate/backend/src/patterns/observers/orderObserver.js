export function notifyOrderObservers(observers, event) {
  for (const observer of observers) {
    observer.onOrderEvent(event);
  }
}
