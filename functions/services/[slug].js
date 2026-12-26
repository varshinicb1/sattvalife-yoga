import { addedPage } from '../_page.js'

export const onRequestGet = (context) =>
  addedPage(context, '/services', '/api/site', (site) => {
    const service = site.content?.SERVICES?.find((s) => s.slug === context.params.slug && s.page)
    return service && { title: `${service.name} | Sattvalife Yoga, Leicester`, text: service.page.intro }
  })
