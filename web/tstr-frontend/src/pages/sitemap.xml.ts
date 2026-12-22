import { BASE_URL } from '../lib/config';
import type { APIRoute } from 'astro';
import { supabase } from '../lib/supabase';

export const prerender = true;

export const GET: APIRoute = async () => {
  const baseUrl = BASE_URL;
  const currentDate = new Date().toISOString().split('T')[0];

  // Static pages
  const staticPages = [
    { url: '', priority: '1.0', changefreq: 'daily' },
    { url: '/browse', priority: '0.9', changefreq: 'daily' },
    { url: '/search/standards', priority: '0.9', changefreq: 'weekly' },
    { url: '/hydrogen-testing', priority: '0.9', changefreq: 'weekly' },
    { url: '/standards', priority: '0.9', changefreq: 'weekly' },
    { url: '/submit', priority: '0.8', changefreq: 'monthly' },
    { url: '/pricing', priority: '0.7', changefreq: 'monthly' },
    { url: '/privacy', priority: '0.5', changefreq: 'yearly' },
  ];

  // Fetch all active standards with slugs for dynamic standard pages
  const { data: standards } = await supabase
    .from('standards')
    .select('slug')
    .eq('is_active', true)
    .not('slug', 'is', null);

  const dynamicStandardPages = (standards || []).map((std) => ({
    url: `/standards/${std.slug}`,
    priority: '0.8',
    changefreq: 'weekly',
  }));

  // Fetch categories with active listing counts (exclude empty categories)
  const { data: categoryData } = await supabase.from('categories').select(`
      slug,
      listings:listings!category_id(count)
    `);

  // Filter out categories with 0 listings
  const categories = (categoryData || [])
    .filter((cat) => cat.listings && cat.listings[0]?.count > 0)
    .map((cat) => ({ slug: cat.slug }));

  // Category overview pages (/category)
  const categoryPages = categories.map((cat) => ({
    url: `/${cat.slug}`,
    priority: '0.9',
    changefreq: 'weekly',
  }));

  // Legacy category query param pages
  const categoryBrowsePages = categories.map((cat) => ({
    url: `/browse?category=${encodeURIComponent(cat.slug)}`,
    priority: '0.7',
    changefreq: 'daily',
  }));

  // Fetch all active listings to build category+region pages
  const { data: listings } = await supabase
    .from('listings')
    .select(
      `
      region,
      category:category_id (slug)
    `
    )
    .eq('status', 'active');

  // Build unique category/region combinations
  const categoryRegionPairs = new Set<string>();
  listings?.forEach((listing) => {
    if (listing.category?.slug && listing.region) {
      categoryRegionPairs.add(`${listing.category.slug}/${listing.region.toLowerCase()}`);
    }
  });

  const categoryRegionPages = Array.from(categoryRegionPairs).map((pair) => ({
    url: `/${pair}`,
    priority: '0.8',
    changefreq: 'weekly',
  }));

  // Environmental testing subcategory pages
  const environmentalSubcategories = [
    'air-quality',
    'water-quality',
    'soil-testing',
    'noise-vibration',
    'esg-sustainability',
  ];

  const subcategoryPages = environmentalSubcategories.map((subcat) => ({
    url: `/environmental-testing/${subcat}`,
    priority: '0.8',
    changefreq: 'weekly',
  }));

  // Fetch published blog posts
  const { data: blogPosts } = await supabase
    .from('blog_posts')
    .select('slug, published_at')
    .eq('is_published', true);

  const blogPages = (blogPosts || []).map((post) => ({
    url: `/blog/${post.slug}`,
    priority: '0.7',
    changefreq: 'weekly',
    lastmod: post.published_at ? post.published_at.split('T')[0] : currentDate,
  }));

  // Fetch all active listings with their categories and standards to build PSEO testing pages
  // Route: /testing/[industry]/[standard]-in-[region]
  const { data: pseoData } = await supabase
    .from('listings')
    .select(
      `
      region,
      category:category_id (slug),
      listing_capabilities (
        standard:standard_id (slug)
      )
    `
    )
    .eq('status', 'active');

  const pseoTestingPagesSet = new Set<string>();
  pseoData?.forEach((listing) => {
    const categorySlug = listing.category?.slug;
    const region = listing.region;

    if (categorySlug && region && listing.listing_capabilities) {
      const regionSlug = region.toLowerCase().replace(/\s+/g, '-');
      listing.listing_capabilities.forEach((cap: any) => {
        const standardSlug = cap.standard?.slug;
        if (standardSlug) {
          pseoTestingPagesSet.add(`/testing/${categorySlug}/${standardSlug}-in-${regionSlug}`);
        }
      });
    }
  });

  const pseoTestingPages = Array.from(pseoTestingPagesSet).map((url) => ({
    url,
    priority: '0.8',
    changefreq: 'weekly',
  }));

  // Individual listing pages.
  //
  // These were missing entirely: 793 listings, 0 in the sitemap. They are the
  // pages a lab claims and a buyer lands on, so leaving them out meant Google
  // could only reach them by crawling internal links.
  //
  // Guards: skip blank slugs (one row has an empty name and slug) and dedupe,
  // since 7 business names appear more than once.
  const { data: listingPages } = await supabase
    .from('listings')
    .select('slug, updated_at, verified, claimed')
    .eq('status', 'active')
    .not('slug', 'is', null);

  const seenSlugs = new Set<string>();
  const individualListingPages = (listingPages || [])
    .filter((l) => {
      const slug = (l.slug || '').trim();
      if (!slug || seenSlugs.has(slug)) return false;
      seenSlugs.add(slug);
      return true;
    })
    .map((l) => ({
      url: `/listing/${l.slug}`,
      // A claimed or verified profile carries real information, so it earns a
      // higher priority than an unclaimed stub.
      priority: l.claimed || l.verified ? '0.8' : '0.6',
      changefreq: 'monthly',
      lastmod: l.updated_at ? l.updated_at.split('T')[0] : currentDate,
    }));

  // Combine all pages
  const allPages = [
    ...staticPages,
    { url: '/blog', priority: '0.8', changefreq: 'daily' },
    { url: '/press', priority: '0.8', changefreq: 'weekly' },
    ...blogPages,
    ...dynamicStandardPages,
    ...categoryPages,
    ...categoryRegionPages,
    ...subcategoryPages,
    ...categoryBrowsePages,
    ...pseoTestingPages,
    ...individualListingPages,
  ];

  // Generate XML. Use each page's own lastmod where it has one (blog posts and
  // listings do); fall back to today for pages with no meaningful timestamp.
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (page) => `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${(page as { lastmod?: string }).lastmod || currentDate}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
