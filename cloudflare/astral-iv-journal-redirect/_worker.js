const TARGET_ORIGIN = 'https://venus-in-drafts.pages.dev';

export default {
  fetch(request) {
    const incoming = new URL(request.url);
    const target = new URL(incoming.pathname + incoming.search, TARGET_ORIGIN);
    return Response.redirect(target.toString(), 301);
  },
};
