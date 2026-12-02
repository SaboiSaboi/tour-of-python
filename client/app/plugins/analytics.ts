// One page view per route change, after the page has rendered. Started before
// any page, so "new or returning" sees storage as the visit found it.
export default defineNuxtPlugin((nuxtApp) => {
  startAnalytics()
  const router = useRouter()
  nuxtApp.hook('page:finish', () => {
    trackPage(router.currentRoute.value.path)
  })
})
