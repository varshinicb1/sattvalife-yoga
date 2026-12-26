import { addedPage } from '../_page.js'

export const onRequestGet = (context) =>
  addedPage(context, '/blog', '/api/blog', (posts) => {
    const post = posts.find((p) => (p.slug || p.id) === context.params.slug && p.title && !p.hidden)
    return post && { title: `${post.title} | Sattvalife Journal`, text: post.excerpt || post.content, image: post.image }
  })
