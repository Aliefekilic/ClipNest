export interface UrlMetadata {
  url: string
  title?: string
  description?: string
  image?: string
  favicon?: string
  domain: string
}

export async function fetchUrlMetadata(rawUrl: string): Promise<UrlMetadata> {
  let targetUrl = rawUrl.trim()
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    targetUrl = 'https://' + targetUrl
  }

  let domain = ''
  try {
    domain = new URL(targetUrl).hostname
  } catch {
    domain = targetUrl
  }

  const defaultFavicon = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`

  try {
    const res = await fetch(targetUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(4000),
      redirect: 'follow',
    })

    if (!res.ok) {
      return { url: targetUrl, domain, favicon: defaultFavicon }
    }

    const html = await res.text()

    // Title
    const ogTitleMatch = html.match(/<meta\s+[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta\s+[^>]*content=["']([^"']+)["'][^>]*property=["']og:title["']/i)
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    const title = ogTitleMatch?.[1] || titleMatch?.[1]?.trim()

    // Description
    const ogDescMatch = html.match(/<meta\s+[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)
    const description = ogDescMatch?.[1]?.trim()

    // Image
    let image: string | undefined
    const ogImageMatch = html.match(/<meta\s+[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta\s+[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i)
    if (ogImageMatch?.[1]) {
      const rawImg = ogImageMatch[1].trim()
      try {
        image = new URL(rawImg, targetUrl).href
      } catch {
        image = rawImg
      }
    }

    // Favicon from HTML
    let favicon = defaultFavicon
    const iconMatch = html.match(/<link\s+[^>]*rel=["'](?:shortcut\s+)?icon["'][^>]*href=["']([^"']+)["']/i)
    if (iconMatch?.[1]) {
      try {
        favicon = new URL(iconMatch[1].trim(), targetUrl).href
      } catch {
        // fallback to google
      }
    }

    return {
      url: targetUrl,
      title: title ? decodeHtmlEntities(title) : domain,
      description: description ? decodeHtmlEntities(description) : undefined,
      image,
      favicon,
      domain,
    }
  } catch {
    return {
      url: targetUrl,
      domain,
      favicon: defaultFavicon,
    }
  }
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

